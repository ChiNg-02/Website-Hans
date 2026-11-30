# Website Prompt Engineering – Dự án HANS

Bộ tài liệu ghi lại cách nhóm dùng AI hỗ trợ lập trình trong VS Code để xây dựng, chỉnh sửa, sửa lỗi và triển khai website **Hơi Ấm Nhân Sinh (HANS)**.

Bộ này bổ sung cho [bộ tài liệu AI Agent / n8n](../README.md) đã có. Bộ n8n nói về prompt **vận hành** (AI biên tập bài viết). Bộ này nói về prompt **phát triển website**.

## Mục lục

1. [Thông tin dự án](#1-thông-tin-dự-án)
2. [Cấu trúc tài liệu](#2-cấu-trúc-tài-liệu)
3. [Quy ước về nguồn dữ liệu](#3-quy-ước-về-nguồn-dữ-liệu)
4. [Khung trình bày mỗi trường hợp](#4-khung-trình-bày-mỗi-trường-hợp)
5. [Kỹ thuật Prompt Engineering được dùng](#5-kỹ-thuật-prompt-engineering-được-dùng)
6. [Các nguyên tắc chung rút ra](#6-các-nguyên-tắc-chung-rút-ra)
7. [Thông tin còn thiếu](#7-thông-tin-còn-thiếu)

## 1. Thông tin dự án

| Mục | Nội dung |
|---|---|
| Tên dự án | Website Hơi Ấm Nhân Sinh (HANS) |
| Repository | `ChiNg-02/Website-Hans` |
| Công nghệ | React 19, TypeScript, Vite, React Router, Tailwind CSS v4 (theo `package.json`) |
| Website production | https://www.thiennguyenhoiamnhansinh.site |
| Công cụ AI | Trợ lý AI lập trình chạy trong VS Code |
| Lưu mã nguồn | GitHub |
| Triển khai | Vercel (cấu hình SPA rewrite trong `vercel.json`) |

## 2. Cấu trúc tài liệu

```text
docs/prompt-engineering/website/
├── README.md                    Tổng quan (tài liệu này)
├── 01-website-development.md    Xây dựng và phát triển website (trang Giới thiệu)
├── 02-ui-ux-design.md           Thiết kế và chỉnh sửa giao diện
├── 03-content-management.md     Quản lý nội dung và dữ liệu bài viết
├── 04-debugging.md              Xử lý lỗi và tối ưu website
└── 05-github-deployment.md      Quản lý GitHub và triển khai Vercel
```

| File | Nội dung chính | Số trường hợp |
|---|---|---|
| [01](01-website-development.md) | Phát triển trang Giới thiệu trên website đã có, không làm lại từ đầu | 1 |
| [02](02-ui-ux-design.md) | Bố cục hai cột, card khu vực, card giá trị cốt lõi, thiết kế theo ảnh mẫu, responsive | 3 |
| [03](03-content-management.md) | Trang chủ, tin tức, chi tiết bài viết, recap, điều hướng, đường dẫn ảnh, bảo toàn dữ liệu cũ | 3 |
| [04](04-debugging.md) | Lỗi build do tên ảnh tiếng Việt, lỗi 404 trang recap, khác biệt macOS/Linux | 3 |
| [05](05-github-deployment.md) | Làm việc với branch, đồng bộ main, kiểm tra trước khi đưa lên, Vercel | 3 |

## 3. Quy ước về nguồn dữ liệu

Bộ tài liệu tách rõ ba loại nội dung:

| Nhãn | Ý nghĩa |
|---|---|
| **Prompt gốc (nguyên văn)** | Câu lệnh được giữ đúng từng chữ. Chỉ dùng khi có bản đầy đủ (ví dụ ảnh chụp lịch sử VS Code). |
| **Nội dung yêu cầu (tổng hợp từ lịch sử trao đổi)** | Các ý yêu cầu được người dùng tóm tắt lại. **Không phải** câu lệnh nguyên văn đã gửi cho AI. |
| **Bằng chứng trong repository** | Những gì kiểm chứng được trong mã nguồn hoặc lịch sử Git ở thời điểm biên soạn. |

Ngoài ra:

- **Kết quả mong muốn** là điều prompt yêu cầu. **Kết quả xác nhận** chỉ ghi khi có bằng chứng trong repository.
- Một thay đổi có trong code **không chứng minh** thay đổi đó do đúng prompt được nêu tạo ra. Tài liệu chỉ ghi "phù hợp với yêu cầu", không ghi "do prompt tạo ra".
- Chỉ ghi nhãn kỹ thuật khi nội dung yêu cầu có căn cứ cho kỹ thuật đó.
- Tài liệu không chứa token, mật khẩu, khóa API hay thông tin xác thực.

> **Trạng thái hiện tại:** chưa nhận được ảnh chụp lịch sử VS Code. Mọi mục "Nội dung yêu cầu" trong bộ này đều là **nội dung tổng hợp**, trừ thông báo lỗi Vercel trong [04-debugging.md](04-debugging.md) được giữ nguyên văn. Khi có ảnh chụp, prompt nguyên văn sẽ được bổ sung vào ô "Prompt gốc" của từng trường hợp.

## 4. Khung trình bày mỗi trường hợp

Mỗi trường hợp trong các file 01–05 gồm 8 mục:

1. Bối cảnh dự án
2. Mục tiêu của câu lệnh
3. Vấn đề cần giải quyết
4. Prompt gốc hoặc nội dung yêu cầu được cung cấp
5. Phân tích Prompt Engineering
6. Kỹ thuật được áp dụng
7. Các ràng buộc dành cho AI
8. Kết quả mong muốn / kết quả đã được xác nhận

## 5. Kỹ thuật Prompt Engineering được dùng

| Kỹ thuật | Ý nghĩa trong dự án | Xuất hiện ở |
|---|---|---|
| Context Engineering | Cho AI biết dự án, dữ kiện, trạng thái hiện tại trước khi giao việc | 01, 02, 04, 05 |
| Task Decomposition | Chia yêu cầu lớn thành các bước hoặc hạng mục rõ ràng | 01, 02, 04 |
| Reference-based Prompting | Đưa ảnh giao diện mẫu để AI bám theo | 01, 02 |
| Constraint-based Prompting | Nêu rõ điều AI phải giữ hoặc **không** được làm | 01, 02, 03, 04, 05 |
| Debugging Prompting | Đưa thông báo lỗi thật và yêu cầu tìm nguyên nhân | 04 |
| Root Cause Analysis | Yêu cầu xác nhận nguyên nhân trước khi sửa | 04 |
| Verification-based Prompting | Yêu cầu chạy build, xem `git diff`, kiểm tra kết quả | 04, 05 |

Hai kỹ thuật **chưa được gắn nhãn** ở trường hợp nào vì chưa đủ căn cứ:

- **Role Prompting:** các nội dung yêu cầu hiện có không giao vai trò cụ thể cho AI.
- **Iterative Prompting:** bản tóm tắt cho biết yêu cầu "từng được trao đổi" trong nhiều cuộc trò chuyện, nhưng chưa có trình tự các lượt prompt để xác nhận việc tinh chỉnh dần.

Nếu ảnh chụp lịch sử VS Code cho thấy có các yếu tố này, nhãn sẽ được bổ sung vào đúng trường hợp.

## 6. Các nguyên tắc chung rút ra

Qua các trường hợp, các prompt của nhóm lặp lại một số nguyên tắc:

1. **Sửa trên cái đang có, không làm lại.** "Không tạo lại website từ đầu", "giữ nguyên Header và các chức năng đang hoạt động".
2. **Thu hẹp phạm vi thay đổi.** "Đổi riêng ảnh `Bếp thiện nguyện.jpg`", "không thay đổi ảnh khác", "không sửa các thành phần không liên quan".
3. **Xác nhận nguyên nhân trước khi sửa.** "Nếu xác nhận nguyên nhân do tên file tiếng Việt, đổi…".
4. **Kiểm chứng sau khi sửa.** Chạy `npm run build`, xem `git diff`, kiểm tra ảnh không đổi nội dung.
5. **Giữ quyền quyết định cho con người.** AI không tự commit, push, merge, chuyển branch hay chỉnh Vercel.

## 7. Thông tin còn thiếu

- Ảnh chụp lịch sử VS Code chứa prompt nguyên văn (chưa nhận được).
- Tên và phiên bản chính xác của công cụ AI trong VS Code tại từng thời điểm.
- Ngày gửi từng prompt.
- Ảnh giao diện mẫu đã dùng để tham chiếu khi thiết kế trang Giới thiệu.
- Kết quả thực tế mà AI báo cáo sau mỗi lệnh (log build, nội dung `git diff`).
- Branch `huong-hans` được nhắc tới trong yêu cầu nhưng **không có** trong danh sách branch local và remote lúc biên soạn (xem [05](05-github-deployment.md)).
