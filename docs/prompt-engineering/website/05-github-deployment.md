# 05 – Quản lý GitHub và triển khai Vercel

Tài liệu tổng hợp các yêu cầu nhóm đặt cho AI khi làm việc với repository `ChiNg-02/Website-Hans` và triển khai website lên Vercel. Các lệnh Git cụ thể dùng trong tích hợp n8n đã có ở [04-claude-code-prompts.md](../04-claude-code-prompts.md) của bộ AI Agent.

## Mục lục

- [Quy ước](#quy-ước)
- [Mô hình branch hiện tại](#mô-hình-branch-hiện-tại)
- [Trường hợp 5.1 – Làm việc với branch và đồng bộ main mà không ghi đè](#trường-hợp-51--làm-việc-với-branch-và-đồng-bộ-main-mà-không-ghi-đè)
- [Trường hợp 5.2 – Kiểm tra trước khi đưa code lên](#trường-hợp-52--kiểm-tra-trước-khi-đưa-code-lên)
- [Trường hợp 5.3 – Triển khai Vercel, tách thử nghiệm và production](#trường-hợp-53--triển-khai-vercel-tách-thử-nghiệm-và-production)
- [Thông tin còn thiếu](#thông-tin-còn-thiếu)

## Quy ước

- Mục 4 của mọi trường hợp là **nội dung tổng hợp từ lịch sử trao đổi**, không phải prompt nguyên văn.
- Bằng chứng ở mục 8 lấy từ lịch sử Git local ngày 30/11/2026 (không chạy `git fetch`, nên có thể chưa phản ánh thay đổi mới nhất trên GitHub).

## Mô hình branch hiện tại

| Branch | Vai trò quan sát được |
|---|---|
| `main` | Branch production, nhận code qua Pull Request |
| `Lys` | Branch làm việc của một thành viên; các PR #8–#15, #17, #18 từ `Lys` vào `main` |
| `n8n-test` | Branch thử nghiệm tích hợp n8n; merge vào `main` qua PR #20 |
| Các branch khác trên remote | `Chi`, `ha-ly` (PR #4–#7), `Dong-hanh-cung-hans`, `fix-ten-thu-muc-windows`, `anh-bia-bep-an-thien-nguyen`, `anh-dau-moc-tu-hao`, `build-noi-dung-cho-bep-an`, `cap-nhat-anh-thanh-tich`, `sua-nut-filter` |

> Branch `huong-hans` được nhắc trong yêu cầu nhưng **không có** trong danh sách branch local và remote lúc biên soạn. Có thể branch đã bị xóa, đổi tên, hoặc chưa được fetch.

---

## Trường hợp 5.1 – Làm việc với branch và đồng bộ main mà không ghi đè

### 1. Bối cảnh dự án

Nhiều thành viên cùng sửa website trên các branch riêng. Các thay đổi đều đổ về `main`.

### 2. Mục tiêu của câu lệnh

Để AI thao tác Git trên branch được chỉ định, lấy code mới nhất từ `main`, mà không làm mất thay đổi của người khác.

### 3. Vấn đề cần giải quyết

- AI có thể chạy lệnh làm mất thay đổi (ví dụ reset, checkout đè file, force push).
- Khi đồng bộ với `main`, xung đột có thể bị giải quyết sai và ghi đè code của thành viên khác.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.**

```text
- Làm việc với repository Website-Hans.
- Quản lý các branch main, huong-hans, Lys và các branch liên quan.
- Lấy dữ liệu mới nhất từ main.
- Bảo toàn thay đổi của các thành viên khác.
- Không ghi đè code hoặc lịch sử commit.
```

### 5. Phân tích Prompt Engineering

- **Nêu tên repository và branch.** AI biết chính xác đang làm việc ở đâu, tránh thao tác nhầm branch.
- **Ràng buộc về dữ liệu của người khác.** "Bảo toàn thay đổi của các thành viên khác" và "không ghi đè lịch sử commit" loại bỏ các lệnh nguy hiểm như force push hay reset.
- **Tách "lấy mới" khỏi "ghi đè".** Lấy dữ liệu mới nhất từ `main` là cần thiết, nhưng phải đi kèm điều kiện không ghi đè.

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ |
|---|---|
| Context Engineering | Nêu repository và tên các branch |
| Constraint-based Prompting | "Bảo toàn thay đổi…", "Không ghi đè code hoặc lịch sử commit" |

### 7. Các ràng buộc dành cho AI

- Không ghi đè code của thành viên khác.
- Không ghi đè lịch sử commit.

### 8. Kết quả

**Kết quả mong muốn:** branch làm việc có code mới nhất từ `main`, không mất thay đổi của ai.

**Bằng chứng trong repository:**

- Commit `5158892` "Merge origin/main: giữ trang Liên hệ mới (bỏ FundReport), giữ bản Bếp ăn đã xóa QR thu chi". Nội dung commit ghi rõ phần nào được giữ từ mỗi bên khi giải quyết xung đột.
- Commit `db92abb` "Merge branch 'Lys' into n8n-test" và `a15a7bc` merge `main` vào branch local: các lần đồng bộ dùng merge, không viết lại lịch sử.

---

## Trường hợp 5.2 – Kiểm tra trước khi đưa code lên

### 1. Bối cảnh dự án

Mỗi lần code vào `main`, Vercel tự build lại website production. Một lỗi build sẽ chặn việc cập nhật website.

### 2. Mục tiêu của câu lệnh

Yêu cầu AI kiểm tra trạng thái và build trước khi người dùng quyết định đưa code lên.

### 3. Vấn đề cần giải quyết

- Thay đổi ngoài ý muốn có thể lẫn vào commit.
- Lỗi build có thể chỉ phát hiện sau khi đã đẩy lên.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.**

```text
- Kiểm tra git status và git diff.
- Kiểm tra npm run build.
```

### 5. Phân tích Prompt Engineering

Đây là các bước **kiểm chứng** được đặt sẵn trong prompt. `git status` và `git diff` cho người dùng thấy chính xác AI đã sửa gì. `npm run build` (gồm `tsc -b` và `vite build` theo `package.json`) bắt lỗi kiểu dữ liệu và lỗi import trước khi lên Vercel.

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ |
|---|---|
| Verification-based Prompting | Yêu cầu chạy `git status`, `git diff`, `npm run build` |

### 7. Các ràng buộc dành cho AI

Bản tóm tắt không ghi ràng buộc riêng. Trong Trường hợp 4.1 ([04-debugging.md](04-debugging.md)), nhóm còn yêu cầu AI **không tự commit, push, merge hoặc chuyển branch**.

### 8. Kết quả

**Kết quả mong muốn:** người dùng nhận báo cáo thay đổi và kết quả build trước khi quyết định commit.

**Bằng chứng trong repository:** không có. Kết quả của `git status`, `git diff`, `npm run build` không được lưu trong Git.

---

## Trường hợp 5.3 – Triển khai Vercel, tách thử nghiệm và production

### 1. Bối cảnh dự án

Website production chạy tại https://www.thiennguyenhoiamnhansinh.site, được Vercel build từ repository GitHub. Một số tính năng (ví dụ tích hợp n8n) cần thử trước khi lên production.

### 2. Mục tiêu của câu lệnh

Triển khai có kiểm soát: thử nghiệm ở môi trường riêng, chỉ đưa lên production khi đã ổn.

### 3. Vấn đề cần giải quyết

Đẩy thẳng thay đổi chưa kiểm thử vào `main` sẽ ảnh hưởng ngay tới website đang phục vụ người dùng.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.**

```text
- Quản lý việc triển khai qua Vercel.
- Phân biệt môi trường thử nghiệm và production.
```

### 5. Phân tích Prompt Engineering

Yêu cầu "phân biệt môi trường thử nghiệm và production" buộc AI phải xác định thay đổi đang đi vào đâu trước khi đề xuất thao tác. Ở Trường hợp 4.1, nhóm còn cấm AI chỉnh cấu hình Vercel. Phần cấu hình triển khai luôn do người quản lý.

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ |
|---|---|
| Context Engineering | Phân biệt rõ hai môi trường thử nghiệm và production |

### 7. Các ràng buộc dành cho AI

- Không chỉnh cấu hình Vercel (từ Trường hợp 4.1).
- Không thay đổi domain production (theo yêu cầu bảo vệ repository khi biên soạn tài liệu này).

### 8. Kết quả

**Kết quả mong muốn:** thay đổi được thử trên branch thử nghiệm, chỉ vào `main` qua Pull Request sau khi kiểm tra.

**Bằng chứng trong repository:**

- Branch `n8n-test` được dùng để thử nghiệm, sau đó vào `main` qua Pull Request #20 (commit `1429d4e`).
- `vercel.json` chỉ chứa cấu hình SPA rewrite.

Không xác nhận được từ repository: Vercel có tạo Preview Deployment cho từng branch hay không, và cấu hình domain. Các thông tin này nằm trên bảng điều khiển Vercel.

---

## Thông tin còn thiếu

- Prompt nguyên văn về thao tác Git và triển khai.
- Thông tin về branch `huong-hans`.
- Cách nhóm kiểm tra bản thử nghiệm trên Vercel (Preview URL hay chạy local).
- Kết quả `npm run build` và `git diff` mà AI báo cáo ở từng lần.
