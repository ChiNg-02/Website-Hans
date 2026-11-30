# 01 – AI biên tập nội dung (Gemini trong n8n)

Tài liệu ghi lại cấu hình thực tế của bước AI biên tập trong **Workflow 1 – AI biên tập nội dung** (xem [03-ai-workflow.md](03-ai-workflow.md)), kèm phân tích các kỹ thuật Prompt Engineering được dùng.

## Mục lục

1. [Cấu hình thực tế](#1-cấu-hình-thực-tế)
2. [System Prompt gốc](#2-system-prompt-gốc)
3. [Structured Output Parser](#3-structured-output-parser)
4. [Phân tích kỹ thuật Prompt Engineering](#4-phân-tích-kỹ-thuật-prompt-engineering)
5. [Phân tích: giới hạn và lưu ý](#5-phân-tích-giới-hạn-và-lưu-ý)

## 1. Cấu hình thực tế

| Thành phần | Cấu hình |
|---|---|
| Nền tảng | n8n |
| Node xử lý | Basic LLM Chain |
| Mô hình (sub-node) | Google Gemini Chat Model |
| Model | Gemini 3 Flash Preview |
| User Message | `{{ $json.combined }}` |
| Output Parser | Structured Output Parser |

Trường `combined` do node **Code in JavaScript** đứng trước tạo ra. Đó là nội dung của tất cả các nguồn Facebook đã được gắn nhãn. Xem [02-data-processing.md](02-data-processing.md#6-tạo-trường-combined-làm-đầu-vào-cho-gemini).

## 2. System Prompt gốc

> Nội dung nguyên văn đang dùng, không chỉnh sửa.

```text
Bạn là biên tập viên tin tức. Bạn nhận nội dung từ nhiều bài đăng Facebook về cùng một sự kiện. Hãy tổng hợp thành MỘT bài báo tiếng Việt:
- Tiêu đề tối đa 70 ký tự, không giật tít
- Sapo 2-3 câu, thân bài 3-5 đoạn, kết bài ngắn
- Loại bỏ thông tin trùng lặp giữa các nguồn
- Nếu các nguồn mâu thuẫn về số liệu, thời gian, tên riêng: không tự chọn, ghi rõ "theo nguồn A... trong khi nguồn B..." và liệt kê vào can_kiem_tra
- Chỉ dùng thông tin có trong nguồn. KHÔNG bịa số liệu, tên người, trích dẫn
- Bỏ emoji và lời kêu gọi quyên góp/quảng cáo của bài gốc nếu không liên quan tin tức
```

## 3. Structured Output Parser

| Thiết lập | Giá trị |
|---|---|
| Schema Type | Generate From JSON Example |

JSON Example (nguyên văn):

```json
{
  "title": "Tiêu đề bài báo",
  "content_html": "<p>Nội dung bài báo...</p>",
  "can_kiem_tra": "Các điểm cần xác minh giữa các nguồn, hoặc để trống"
}
```

Kết quả của chain nằm trong `$json.output`, gồm `output.title`, `output.content_html` và `output.can_kiem_tra`. Các trường này được ghi vào Google Sheets như mô tả trong [02-data-processing.md](02-data-processing.md#8-cấu-hình-node-update-row-in-sheet).

## 4. Phân tích kỹ thuật Prompt Engineering

> Phần này là phân tích của người biên soạn, không thuộc prompt gốc. Mỗi kỹ thuật đều dẫn câu cụ thể trong prompt hoặc cấu hình làm bằng chứng.

| Kỹ thuật | Bằng chứng trong prompt / cấu hình | Tác dụng |
|---|---|---|
| **Role Prompting** | "Bạn là biên tập viên tin tức." | Đặt giọng văn và tiêu chuẩn nghề nghiệp của người viết tin |
| **Context Provision** | "Bạn nhận nội dung từ nhiều bài đăng Facebook về cùng một sự kiện." và User Message `{{ $json.combined }}` | Cho mô hình biết dạng và nguồn của dữ liệu đầu vào |
| **Task Specification** | "Hãy tổng hợp thành MỘT bài báo tiếng Việt" | Xác định rõ nhiệm vụ: gộp nhiều nguồn thành một bài, viết tiếng Việt. Chữ "MỘT" viết hoa để nhấn mạnh |
| **Output Constraint** | "Tiêu đề tối đa 70 ký tự, không giật tít"; "Sapo 2-3 câu, thân bài 3-5 đoạn, kết bài ngắn" | Giới hạn độ dài và bố cục bài viết |
| **Grounding** | "Chỉ dùng thông tin có trong nguồn." | Giới hạn nội dung trong dữ liệu đầu vào |
| **Hallucination Control** | "KHÔNG bịa số liệu, tên người, trích dẫn" | Cấm đúng các loại thông tin dễ bị bịa và gây hại nhất trong tin tức thiện nguyện |
| **Conflict Handling** | "Nếu các nguồn mâu thuẫn… không tự chọn, ghi rõ "theo nguồn A... trong khi nguồn B..." và liệt kê vào can_kiem_tra" | Không để mô hình tự chọn giữa các nguồn mâu thuẫn; đẩy điểm mâu thuẫn ra cho người duyệt |
| **Structured Output** | Structured Output Parser với JSON Example `title` / `content_html` / `can_kiem_tra` | Chuẩn hóa đầu ra để workflow ánh xạ trực tiếp vào cột Sheets |

Hai ràng buộc khác cũng có trong prompt:

- **Khử trùng lặp:** "Loại bỏ thông tin trùng lặp giữa các nguồn". Chỉ dẫn này cần thiết vì nhiều bài Facebook thường kể lại cùng một sự kiện.
- **Lọc nội dung không phải tin tức:** "Bỏ emoji và lời kêu gọi quyên góp/quảng cáo của bài gốc nếu không liên quan tin tức".

Prompt và Output Parser liên kết với nhau qua tên trường `can_kiem_tra`. Prompt dùng đúng tên trường này để chỉ chỗ ghi các điểm mâu thuẫn.

## 5. Phân tích: giới hạn và lưu ý

> Nhận xét của người biên soạn, dựa trên cấu hình và dữ liệu thực tế đã quan sát. Không phải đề xuất đã được áp dụng.

- **Không có ví dụ mẫu (few-shot).** Prompt chỉ có chỉ dẫn, không kèm bài mẫu đầu vào và đầu ra.
- **Định dạng HTML chỉ được gợi ý qua JSON Example** (`"<p>Nội dung bài báo...</p>"`). System Prompt không quy định thẻ HTML nào được phép dùng.
- **Sapo, thân bài và kết bài đều nằm chung trong `content_html`.** Đầu ra không có trường riêng cho sapo.
- **Tên riêng của CLB không được nêu trong prompt.** Bài "Bếp Thiện nguyện Long Thành…" do AI tạo đã viết sai thành "Hồi Ấm Nhân Sinh" và phải sửa tay trước khi đưa lên production. Prompt có cấm bịa tên người, nhưng không có chỉ dẫn về cách viết đúng tên tổ chức.
- **`can_kiem_tra` có thể không rỗng.** Ở Workflow 2, bài có `Can_kiem_tra` khác rỗng sẽ bị chặn đăng cho tới khi người duyệt xử lý. Xem [03-ai-workflow.md](03-ai-workflow.md#3-workflow-2--tự-động-đăng-bài-lên-website).
