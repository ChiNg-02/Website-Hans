# Bộ tài liệu AI Prompt Engineering – Dự án Website HANS

Tài liệu hệ thống hóa các câu lệnh (prompt) và cấu hình AI mà nhóm đã sử dụng thực tế khi xây dựng website **Hơi Ấm Nhân Sinh (HANS)**, xây dựng luồng AI biên tập nội dung và tích hợp tự động đăng bài bằng **n8n**.

## Mục lục

1. [Giới thiệu dự án](#1-giới-thiệu-dự-án)
2. [Mục đích của hệ thống AI](#2-mục-đích-của-hệ-thống-ai)
3. [Vai trò của Prompt Engineering](#3-vai-trò-của-prompt-engineering)
4. [Công cụ sử dụng](#4-công-cụ-sử-dụng)
5. [Cấu trúc tài liệu](#5-cấu-trúc-tài-liệu)
6. [Prompt Engineering và AI Workflow Automation](#6-prompt-engineering-và-ai-workflow-automation)
7. [Quy ước trình bày](#7-quy-ước-trình-bày)

## 1. Giới thiệu dự án

Hơi Ấm Nhân Sinh (HANS) là câu lạc bộ thiện nguyện. Website của CLB giới thiệu các hoạt động, dự án nổi bật và tin tức. Mã nguồn là ứng dụng React + TypeScript (Vite), được triển khai trên Vercel từ repository GitHub `ChiNg-02/Website-Hans`.

Trang Tin tức (`/tin-tuc`) đọc bài viết từ hai nguồn:

- Bài viết tay trong `src/data/news.ts`.
- Bài viết tự động: mỗi bài là một file JSON trong `src/data/news-posts/<slug>.json`, do n8n tạo trên GitHub.

## 2. Mục đích của hệ thống AI

Các hoạt động của CLB được đăng trước trên Facebook. Hệ thống AI và tự động hóa giúp:

1. Gom nội dung từ một hoặc nhiều bài Facebook về cùng một sự kiện.
2. Dùng mô hình ngôn ngữ biên tập thành một bài tin tức tiếng Việt, kèm danh sách điểm cần kiểm tra.
3. Cho người duyệt kiểm tra trên Google Sheets trước khi đăng.
4. Tự động đăng bài đã duyệt lên website mà không phải sửa code.

## 3. Vai trò của Prompt Engineering

Trong dự án, Prompt Engineering được áp dụng ở hai cấp độ:

| Cấp độ | Đối tượng nhận prompt | Mục tiêu | Tài liệu |
|---|---|---|---|
| Prompt vận hành | Mô hình Gemini trong n8n | Biên tập nội dung bám sát nguồn, không bịa thông tin, trả về JSON có cấu trúc | [01-ai-content-editor.md](01-ai-content-editor.md) |
| Prompt phát triển | Claude Code (trợ lý lập trình) | Phân tích mã nguồn, xây dựng tính năng, thao tác Git an toàn | [04-claude-code-prompts.md](04-claude-code-prompts.md) |

## 4. Công cụ sử dụng

| Công cụ | Vai trò trong dự án |
|---|---|
| **Claude Code** | Trợ lý lập trình: phân tích mã nguồn, xây dựng cơ chế bài viết JSON, viết code n8n, kiểm thử, thao tác Git theo lệnh |
| **n8n** | Nền tảng tự động hóa, chạy hai workflow: AI biên tập và tự động đăng bài |
| **Google Gemini** | Mô hình ngôn ngữ dùng trong node Basic LLM Chain để biên tập bài viết |
| **Google Sheets** | Nơi lưu dữ liệu đầu vào, kết quả AI và trạng thái duyệt/đăng bài |
| **GitHub** | Lưu mã nguồn và các file bài viết JSON; n8n tạo file qua node GitHub |

Ngoài ra, Vercel tự động build và triển khai website khi repository có commit mới.

## 5. Cấu trúc tài liệu

```text
docs/prompt-engineering/
├── README.md                    Tổng quan (tài liệu này)
├── 01-ai-content-editor.md      Prompt và cấu hình AI biên tập nội dung (Gemini)
├── 02-data-processing.md        Xử lý dữ liệu đầu vào/đầu ra của AI biên tập
├── 03-ai-workflow.md            Kiến trúc hai workflow n8n
└── 04-claude-code-prompts.md    Các prompt thực tế dùng với Claude Code
```

## 6. Prompt Engineering và AI Workflow Automation

Prompt quyết định **chất lượng** của bước xử lý ngôn ngữ. Workflow quyết định **dữ liệu nào** đi vào prompt và **kết quả** được kiểm tra, lưu trữ, đăng tải như thế nào.

```mermaid
flowchart LR
    FB[Bài đăng Facebook] --> S1[(Google Sheets<br/>Trang_thai = Moi)]
    S1 --> W1[Workflow 1: AI biên tập<br/>Code → Gemini → JSON]
    W1 --> S2[(Google Sheets<br/>Trang_thai = Cho_duyet)]
    S2 --> H{Người duyệt}
    H -->|Da_duyet| W2[Workflow 2: Tự động đăng bài<br/>Chuẩn hóa → GitHub]
    W2 --> GH[(GitHub<br/>src/data/news-posts/*.json)]
    GH --> V[Vercel build] --> WEB[Website HANS /tin-tuc]
```

Mối liên hệ giữa hai phần:

- **Prompt cần dữ liệu đầu vào được chuẩn hóa.** Node Code gắn nhãn từng nguồn (`--- NGUỒN 1 (link) ---`), nhờ đó prompt có thể yêu cầu ghi rõ "theo nguồn A… trong khi nguồn B…". Xem [02-data-processing.md](02-data-processing.md).
- **Workflow cần đầu ra có cấu trúc.** Structured Output Parser buộc Gemini trả về `title`, `content_html` và `can_kiem_tra`, để node Google Sheets ánh xạ thẳng vào các cột.
- **Kiểm soát rủi ro được chia cho cả hai phía.** Prompt yêu cầu không bịa thông tin. Workflow giữ bước người duyệt và các điều kiện chặn đăng bài (trường `Can_kiem_tra`, chống trùng). Xem [03-ai-workflow.md](03-ai-workflow.md).

## 7. Quy ước trình bày

- **Prompt gốc / cấu hình gốc:** nội dung thực tế, giữ nguyên văn, đặt trong code block.
- **Phân tích:** nhận xét của người biên soạn, luôn đặt dưới tiêu đề có chữ "Phân tích".
- Tài liệu không chứa API key, Personal Access Token, mật khẩu hay thông tin xác thực.
- Tài liệu không đưa ra số liệu hiệu quả hay KPI vì chưa có dữ liệu đo lường.
