# 03 – Kiến trúc AI Workflow

Dự án dùng **hai workflow n8n độc lập**. Hai workflow nối với nhau qua Google Sheets và bước duyệt thủ công của con người, không phải một quy trình liền mạch.

| | Workflow 1 – AI biên tập nội dung | Workflow 2 – Tự động đăng bài lên website |
|---|---|---|
| Đầu vào | Dòng Sheet có `Trang_thai = Moi` | Dòng Sheet có `Trang_thai = Da_duyet` |
| Có dùng mô hình ngôn ngữ | Có (Gemini qua Basic LLM Chain) | Không |
| Đầu ra | Tiêu đề, nội dung, điểm cần kiểm tra ghi vào Sheet; `Trang_thai = Cho_duyet` | File JSON bài viết trên GitHub → website |
| Tài liệu chi tiết | [01](01-ai-content-editor.md), [02](02-data-processing.md) | Mục 3 của tài liệu này |

## Mục lục

1. [Vòng đời trạng thái bài viết](#1-vòng-đời-trạng-thái-bài-viết)
2. [Workflow 1 – AI biên tập nội dung](#2-workflow-1--ai-biên-tập-nội-dung)
3. [Workflow 2 – Tự động đăng bài lên website](#3-workflow-2--tự-động-đăng-bài-lên-website)
4. [Phân tích: điểm nối giữa hai workflow](#4-phân-tích-điểm-nối-giữa-hai-workflow)

## 1. Vòng đời trạng thái bài viết

```mermaid
flowchart LR
    A[Moi] -->|Workflow 1| B[Cho_duyet]
    B -->|Người duyệt| C[Da_duyet]
    C -->|Workflow 2| D[Đã tạo file trên GitHub]
    D -->|Vercel triển khai + kiểm tra| E[Da_dang]
```

Các giá trị `Moi`, `Cho_duyet` và `Da_duyet` có trong cấu hình và code đã cung cấp. Giá trị `Da_dang` và tên của trạng thái trung gian (sau khi tạo file, trước khi xác nhận triển khai) mới ở mức đề xuất. Xem mục 3.3.

## 2. Workflow 1 – AI biên tập nội dung

```mermaid
flowchart LR
    T[Schedule Trigger] --> G["Get row(s) in sheet"] --> F[Filter] --> C[Code in JavaScript]
    C --> L[Basic LLM Chain]
    M[Google Gemini Chat Model] -. model .-> L
    P[Structured Output Parser] -. output parser .-> L
    L --> U[Update row in sheet]
```

| # | Node | Loại | Vai trò |
|---|---|---|---|
| 1 | Schedule Trigger | Tự động hóa | Kích hoạt workflow theo lịch |
| 2 | Get row(s) in sheet | Tự động hóa (Google Sheets) | Đọc các dòng dữ liệu từ Sheet |
| 3 | Filter | Tự động hóa | Lọc dòng trước khi xử lý. *Chưa có thông tin về điều kiện lọc cụ thể* |
| 4 | Code in JavaScript | Tự động hóa (code) | Chọn 1 dòng `Moi` mới nhất, gắn nhãn các nguồn và tạo trường `combined`. Xem [02](02-data-processing.md) |
| 5 | Basic LLM Chain | **Xử lý ngôn ngữ** | Gửi System Prompt và `combined` tới mô hình, nhận kết quả biên tập. Xem [01](01-ai-content-editor.md) |
| 6 | Google Gemini Chat Model | **Mô hình ngôn ngữ** (sub-node) | Cung cấp model Gemini 3 Flash Preview cho chain |
| 7 | Structured Output Parser | **Xử lý ngôn ngữ** (sub-node) | Buộc kết quả theo cấu trúc JSON `title` / `content_html` / `can_kiem_tra` |
| 8 | Update row in sheet | Tự động hóa (Google Sheets) | Ghi kết quả vào đúng dòng và đặt `Trang_thai = Cho_duyet` |

**Về thuật ngữ:** Basic LLM Chain là một chuỗi xử lý một lượt: nhận prompt, gọi mô hình một lần, trả kết quả. Đây **không phải AI Agent node**. Chain không tự chọn công cụ, không tự lặp nhiều bước và không tự quyết định bước tiếp theo. Mọi bước điều phối đều do các node tự động hóa đảm nhiệm.

Cấu hình chi tiết của Schedule Trigger (lịch chạy), Get row(s) in sheet (file, sheet) và Filter (điều kiện) chưa được cung cấp, nên tài liệu không mô tả.

## 3. Workflow 2 – Tự động đăng bài lên website

Workflow này không gọi mô hình ngôn ngữ. Nó lấy nội dung đã được người duyệt chấp nhận, chuyển thành file JSON theo đúng cấu trúc website cần, rồi tạo file trên GitHub.

### 3.1 Các bước

```mermaid
flowchart TB
    S1[1. Đọc bài đã duyệt] --> S3[3. Kiểm tra danh sách bài đã đăng]
    S3 --> S2[2. Chuẩn hóa dữ liệu bài viết]
    S2 --> S4{4. Kiểm tra điều kiện đăng bài}
    S4 -->|Đạt| S5[5. Tạo file JSON trên GitHub]
    S4 -->|Không đạt| X[Bỏ qua / ghi lý do]
    S5 --> S6[6. Chờ Vercel triển khai] --> S7[7. Kiểm tra website] --> S8[8. Cập nhật trạng thái trong Google Sheets]
```

Theo cấu hình đã hướng dẫn, node liệt kê bài đã đăng chạy **trước** node chuẩn hóa. Node chuẩn hóa dùng danh sách này để chống đăng trùng. Sơ đồ trên vẽ theo đúng thứ tự thực thi đó.

| Bước | Node (tên theo hướng dẫn cấu hình) | Vai trò |
|---|---|---|
| 1. Đọc bài đã duyệt | `Code in JavaScript1` | Lọc dòng `Da_duyet` đã qua 30 phút kể từ `Gio_duyet` (node có sẵn của nhóm) |
| 3. Kiểm tra danh sách bài đã đăng | `Danh sách bài đã đăng` (GitHub List hoặc HTTP Request) | Liệt kê các file trong `src/data/news-posts/` của branch đích |
| 2. Chuẩn hóa dữ liệu bài viết | `Chuẩn hóa bài viết` (Code) | Kiểm tra trạng thái, `Can_kiem_tra`, `Link_bai_dang` và nội dung AI; tạo slug và `sourceId` chống trùng; chuyển nội dung thành `blocks`; xuất `filePath`, `fileContent`, `commitMessage` |
| 4. Kiểm tra điều kiện đăng bài | `Sẵn sàng?` (IF) | `{{ $json.ready }}` is true thì đi tiếp |
| 5. Tạo file JSON trên GitHub | `Create a file` (GitHub) | Tạo `src/data/news-posts/<slug>.json`. Không ghi đè nếu file đã tồn tại |
| 6–8 | *(đề xuất)* | Xem 3.3 |

### 3.2 Cấu hình node GitHub `Create a file`

| Trường | Giá trị |
|---|---|
| Resource / Operation | File / Create |
| Repository Owner / Name | `ChiNg-02` / `Website-Hans` |
| File Path | `{{ $json.filePath }}` |
| Binary File | Tắt |
| File Content | `{{ $json.fileContent }}` |
| Commit Message | `{{ $json.commitMessage }}` |
| Additional Parameters → Branch | Branch đích theo giai đoạn: đã thử nghiệm trên `n8n-test`. Production dùng `main` sau khi tính năng được merge |

Xác thực dùng credential GitHub lưu trong n8n. Tài liệu không ghi token.

### 3.3 Các bước 6–8: trạng thái triển khai chưa xác nhận

Bước 6 (chờ Vercel), bước 7 (kiểm tra) và bước 8 (cập nhật Sheet) đã được **đề xuất** trong quá trình làm việc với Claude Code, theo các nguyên tắc sau:

- Chỉ ghi `Da_dang` và `Link_bai_dang` khi đã xác nhận Vercel triển khai thành công, không ghi ngay sau khi tạo file.
- Không kiểm tra bằng cách gọi URL bài viết, vì website là SPA với rewrite về `index.html`, nên mọi đường dẫn đều trả HTTP 200.

Người biên soạn chưa có thông tin xác nhận các bước này đã được dựng trong n8n và đang chạy như thế nào.

## 4. Phân tích: điểm nối giữa hai workflow

> Nhận xét của người biên soạn.

- **Con người là điểm nối.** Workflow 1 dừng ở `Cho_duyet`. Workflow 2 chỉ nhận `Da_duyet`. Bài do AI viết không thể tự lên website khi chưa có người duyệt.
- **`Can_kiem_tra` là cơ chế an toàn xuyên suốt.** Gemini ghi các điểm mâu thuẫn vào cột này ở Workflow 1. Ở Workflow 2, bài có `Can_kiem_tra` khác rỗng (trừ các giá trị được coi là "không cần kiểm tra") sẽ bị chặn. Người duyệt cần xóa hoặc xác nhận cột này trước khi bài được đăng.
- **Định dạng nội dung cần khớp nhau.** Workflow 1 ghi HTML (`content_html`) vào `Noi_dung_AI`. Phiên bản code "Chuẩn hóa bài viết" do Claude Code cung cấp tách nội dung theo từng dòng văn bản và không có bước chuyển HTML thành văn bản. File JSON bài Long Thành trên repository không chứa thẻ HTML, nên phiên bản nhóm đang chạy có thể đã xử lý khác. Điều này chưa được kiểm tra trực tiếp trên n8n.
- **Chống trùng dựa trên nguồn, không dựa trên tiêu đề.** `sourceId` được tính từ `Link_FB`. Với link dạng chia sẻ (`/share/p/…`), cùng một bài viết có thể sinh ra nhiều link khác nhau. Nên lưu link gốc của bài viết vào Sheet.
