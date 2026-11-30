# 02 – Xử lý dữ liệu đầu vào và đầu ra của AI biên tập

Tài liệu mô tả cách **Workflow 1 – AI biên tập nội dung** chuẩn bị dữ liệu cho Gemini (node Code in JavaScript) và ghi kết quả về Google Sheets (node Update row in sheet).

> **Lưu ý về phiên bản:** đoạn JavaScript dưới đây là code đã được cung cấp cho người biên soạn. Người biên soạn chưa đối chiếu trực tiếp với workflow đang chạy trên n8n, nên không khẳng định đây là phiên bản mới nhất.

## Mục lục

1. [Vị trí trong workflow](#1-vị-trí-trong-workflow)
2. [Code gốc – node Code in JavaScript](#2-code-gốc--node-code-in-javascript)
3. [Lọc dữ liệu theo trạng thái Moi](#3-lọc-dữ-liệu-theo-trạng-thái-moi)
4. [Sắp xếp theo row_number](#4-sắp-xếp-theo-row_number)
5. [Tách link, nội dung và ảnh của nhiều nguồn](#5-tách-link-nội-dung-và-ảnh-của-nhiều-nguồn)
6. [Tạo trường combined làm đầu vào cho Gemini](#6-tạo-trường-combined-làm-đầu-vào-cho-gemini)
7. [Giữ images, total_sources và pairedItem](#7-giữ-images-total_sources-và-paireditem)
8. [Cấu hình node Update row in sheet](#8-cấu-hình-node-update-row-in-sheet)
9. [Luồng ánh xạ dữ liệu Gemini → Google Sheets](#9-luồng-ánh-xạ-dữ-liệu-gemini--google-sheets)

## 1. Vị trí trong workflow

```text
Get row(s) in sheet → Filter → [Code in JavaScript] → Basic LLM Chain → [Update row in sheet]
                                 chuẩn bị đầu vào                          ghi kết quả
```

Không nhầm node **Code in JavaScript** này với node **Code in JavaScript1** của Workflow 2. Node của Workflow 2 lọc bài có trạng thái `Da_duyet`. Xem [03-ai-workflow.md](03-ai-workflow.md).

## 2. Code gốc – node Code in JavaScript

> Nguyên văn, không chỉnh sửa.

```javascript
const items = $input.all()
  .filter(item => 
    String(item.json.Trang_thai).trim() === 'Moi'
  )
  .sort((a, b) => 
    Number(b.json.row_number) - Number(a.json.row_number)
  );

if (items.length === 0) return [];

const j = items[0].json;

const links = String(j.Link_FB || '')
  .split('\n').map(s => s.trim()).filter(Boolean);

const texts = String(j.Noi_dung_goc || '')
  .split(/\n=====\n?/)
  .map(s => s.trim()).filter(Boolean);

const images = String(j.Link_anh || '')
  .split('\n').map(s => s.trim()).filter(Boolean);

const combined = texts
  .map((t, i) => `--- NGUỒN ${i + 1} (${links[i] || 'không có link'}) ---\n${t}`)
  .join('\n\n');

return [{
  json: {
    row_number: j.row_number,
    combined,
    images,
    total_sources: texts.length
  },
  pairedItem: {
    item: $input.all().indexOf(items[0])
  }
}];
```

Các mục 3–7 dưới đây là **phân tích của người biên soạn**.

## 3. Lọc dữ liệu theo trạng thái Moi

```javascript
.filter(item => String(item.json.Trang_thai).trim() === 'Moi')
```

- `String(...)` xử lý được trường hợp ô trống (`undefined` thành chuỗi `"undefined"`, không gây lỗi).
- `.trim()` bỏ khoảng trắng thừa do nhập tay.
- Phép so sánh phân biệt hoa thường và có dấu. Chỉ chuỗi `Moi` khớp; `moi`, `Mới` hay `MOI` đều không khớp.
- Nếu không còn dòng nào ở trạng thái `Moi`, code trả về `[]` và workflow dừng ở node này, không gọi Gemini.

## 4. Sắp xếp theo row_number

```javascript
.sort((a, b) => Number(b.json.row_number) - Number(a.json.row_number))
```

- Sắp xếp giảm dần, nên `items[0]` là dòng có `row_number` lớn nhất, tức dòng được thêm vào Sheet gần nhất.
- Code chỉ dùng `items[0]`, nên **mỗi lần chạy chỉ xử lý một dòng**. Các dòng `Moi` còn lại sẽ được xử lý ở những lần chạy sau của Schedule Trigger.
- `Number(...)` đảm bảo so sánh theo số, kể cả khi `row_number` có dạng chuỗi.

## 5. Tách link, nội dung và ảnh của nhiều nguồn

Một dòng Sheet có thể chứa nhiều bài Facebook về cùng một sự kiện:

| Cột | Cách tách | Quy ước nhập liệu |
|---|---|---|
| `Link_FB` | `.split('\n')` | Mỗi link một dòng |
| `Noi_dung_goc` | `.split(/\n=====\n?/)` | Các bài cách nhau bằng một dòng chỉ có `=====` |
| `Link_anh` | `.split('\n')` | Mỗi link ảnh một dòng |

Sau khi tách, mỗi phần tử được `.trim()` và lọc bỏ phần tử rỗng bằng `.filter(Boolean)`. Biểu thức `\n=====\n?` yêu cầu `=====` phải đứng ngay sau một dấu xuống dòng.

## 6. Tạo trường combined làm đầu vào cho Gemini

```javascript
const combined = texts
  .map((t, i) => `--- NGUỒN ${i + 1} (${links[i] || 'không có link'}) ---\n${t}`)
  .join('\n\n');
```

Ví dụ minh họa cấu trúc của `combined` với 2 nguồn:

```text
--- NGUỒN 1 (https://www.facebook.com/...) ---
<nội dung bài thứ nhất>

--- NGUỒN 2 (không có link) ---
<nội dung bài thứ hai>
```

- Mỗi nguồn có nhãn số thứ tự kèm link. Nhờ nhãn này, System Prompt có thể yêu cầu mô hình ghi "theo nguồn A... trong khi nguồn B..." khi các nguồn mâu thuẫn. Xem [01-ai-content-editor.md](01-ai-content-editor.md#2-system-prompt-gốc).
- Nội dung thứ `i` được ghép với link thứ `i`. Thứ tự trong `Link_FB` và `Noi_dung_goc` vì vậy phải khớp nhau. Nếu thiếu link, nhãn ghi `không có link`.
- `combined` được truyền vào Basic LLM Chain qua User Message `{{ $json.combined }}`.

## 7. Giữ images, total_sources và pairedItem

| Trường đầu ra | Ý nghĩa |
|---|---|
| `row_number` | Số dòng trong Sheet, dùng để ghi kết quả về đúng dòng |
| `combined` | Đầu vào văn bản cho Gemini |
| `images` | Mảng link ảnh, giữ lại để các bước sau dùng nếu cần. Không được gửi cho Gemini |
| `total_sources` | Số nguồn nội dung đã tách được |

Theo cấu hình Update row in sheet đã cung cấp ở mục 8, `images` và `total_sources` **không** được ghi trở lại Sheet.

**pairedItem:**

```javascript
pairedItem: { item: $input.all().indexOf(items[0]) }
```

- Code ở chế độ xử lý toàn bộ item trả về 1 item từ N item đầu vào. `pairedItem` khai báo rõ item đầu ra này đến từ item đầu vào nào, để n8n giữ được liên kết giữa các item qua các node.
- `indexOf(items[0])` tìm đúng vị trí ban đầu vì `filter` và `sort` vẫn giữ nguyên tham chiếu tới các object item gốc.
- Nhờ liên kết này, các node phía sau có thể dùng biểu thức dạng `$('Tên node').item` để lấy dữ liệu của đúng dòng đang xử lý.

## 8. Cấu hình node Update row in sheet

> Cấu hình thực tế đã cung cấp.

| Trường | Cấu hình |
|---|---|
| Column to match on | `row_number` |
| row_number | `{{ $('Code in JavaScript').item.json.row_number }}` |
| Trang_thai | `Cho_duyet` |
| Tieu_de_AI | `{{ $json.output.title }}` |
| Noi_dung_AI | `{{ $json.output.content_html }}` |
| Can_kiem_tra | `{{ $json.output.can_kiem_tra }}` |

## 9. Luồng ánh xạ dữ liệu Gemini → Google Sheets

> Phân tích của người biên soạn.

```mermaid
flowchart LR
    C["Code in JavaScript<br/>row_number, combined"] --> L["Basic LLM Chain<br/>+ Structured Output Parser"]
    L --> O["$json.output<br/>title · content_html · can_kiem_tra"]
    C -. "$('Code in JavaScript').item" .-> U
    O --> U["Update row in sheet<br/>match theo row_number"]
```

- Đầu ra của Basic LLM Chain chỉ có `output` và không chứa `row_number`. Vì vậy `row_number` phải được lấy ngược từ node Code bằng `$('Code in JavaScript').item`.
- Ba trường của `output` lần lượt ghi vào `Tieu_de_AI`, `Noi_dung_AI` và `Can_kiem_tra`.
- `Trang_thai` được đặt thành `Cho_duyet`, nên dòng này không còn khớp bộ lọc `Moi` và sẽ không bị biên tập lại. Sau đó người duyệt chuyển trạng thái sang `Da_duyet` để Workflow 2 đăng bài.
- `Noi_dung_AI` chứa **HTML** (`content_html`). Bước chuẩn hóa ở Workflow 2 phải xử lý được định dạng này. Xem [03-ai-workflow.md](03-ai-workflow.md#4-phân-tích-điểm-nối-giữa-hai-workflow).
