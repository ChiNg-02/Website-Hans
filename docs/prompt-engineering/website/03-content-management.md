# 03 – Quản lý nội dung và dữ liệu bài viết

Tài liệu tổng hợp các yêu cầu về nội dung website HANS: trang chủ, trang tin tức, trang chi tiết bài viết, bài recap hoạt động, điều hướng, đường dẫn ảnh và việc bảo toàn dữ liệu cũ.

Phần tự động đăng bài bằng n8n đã có trong [bộ tài liệu AI Agent](../README.md), không lặp lại ở đây.

## Mục lục

- [Quy ước](#quy-ước)
- [Cách website đang tổ chức nội dung](#cách-website-đang-tổ-chức-nội-dung)
- [Trường hợp 3.1 – Trang chủ, tin tức và chi tiết bài viết](#trường-hợp-31--trang-chủ-tin-tức-và-chi-tiết-bài-viết)
- [Trường hợp 3.2 – Đăng bài recap hoạt động và đường dẫn ảnh nội bộ](#trường-hợp-32--đăng-bài-recap-hoạt-động-và-đường-dẫn-ảnh-nội-bộ)
- [Trường hợp 3.3 – Điều hướng và bảo toàn dữ liệu cũ khi cập nhật](#trường-hợp-33--điều-hướng-và-bảo-toàn-dữ-liệu-cũ-khi-cập-nhật)
- [Thông tin còn thiếu](#thông-tin-còn-thiếu)

## Quy ước

- Mục 4 của mọi trường hợp là **nội dung tổng hợp từ lịch sử trao đổi**. Bản tóm tắt chỉ liệt kê **chủ đề** yêu cầu, không có câu chữ cụ thể. Vì vậy mục 4 ghi lại chủ đề, không dựng lại câu lệnh.
- Mục 5 và 6 chỉ phân tích những gì suy ra được từ chủ đề yêu cầu.
- Bằng chứng ở mục 8 mô tả code hiện tại trên branch `Lys` (30/11/2026).

## Cách website đang tổ chức nội dung

Phần này mô tả hiện trạng mã nguồn, giúp hiểu bối cảnh của các yêu cầu bên dưới.

| Thành phần | Vị trí | Ghi chú |
|---|---|---|
| Trang chủ | `src/pages/Home.tsx` | Hiển thị 3 tin mới nhất qua `getLatestNews(3)` |
| Danh sách tin tức | `/tin-tuc` → `src/pages/news/NewsListing.tsx` | |
| Chi tiết bài viết | `/tin-tuc/:slug` → `src/pages/news/NewsDetail.tsx` | Nội dung hiển thị bằng `src/components/news/NewsArticleBody.tsx` |
| Bài viết tay | `src/data/news.ts` | Ví dụ: `bep-com-trua-2-nghin-10-2026`, `tuoi-tho-cho-em-hanh-phuc-cho-ta-lan-08-2026` |
| Bài viết tự động | `src/data/news-posts/*.json` | Do n8n tạo, được nạp bằng `import.meta.glob` |
| Kiểu khối nội dung | `src/types/news.ts` | Các khối như `lead`, `gallery`… |
| Ảnh tin tức | `public/news/<thư-mục-bài>/` | Ví dụ `public/news/bep-com-trua-2026/` |
| Ảnh import trong code | `thumbnail/` | Ví dụ `thumbnail/bep-thien-nguyen.jpg` được import trong `news.ts` |

---

## Trường hợp 3.1 – Trang chủ, tin tức và chi tiết bài viết

### 1. Bối cảnh dự án

Website có ba nơi hiển thị tin: trang chủ (tin mới nhất), trang danh sách tin, trang chi tiết bài. Ba nơi này dùng chung một nguồn dữ liệu bài viết.

### 2. Mục tiêu của câu lệnh

Phát triển và chỉnh sửa cách hiển thị nội dung ở trang chủ, trang tin tức và trang chi tiết bài viết.

### 3. Vấn đề cần giải quyết

- Nội dung phải hiển thị nhất quán ở cả ba nơi.
- Thay đổi ở một trang có thể ảnh hưởng tới trang khác vì dùng chung dữ liệu và component.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.** Chỉ có chủ đề, chưa có câu lệnh cụ thể.

```text
Chủ đề yêu cầu:
- Trang chủ.
- Trang tin tức.
- Trang chi tiết bài viết.
- Cách tổ chức và hiển thị nội dung.
```

### 5. Phân tích Prompt Engineering

Chưa đủ dữ liệu để phân tích cách viết prompt. Chỉ có thể nhận xét: các yêu cầu được nhóm theo **từng trang**, phù hợp với cấu trúc route của website (`/`, `/tin-tuc`, `/tin-tuc/:slug`).

### 6. Kỹ thuật được áp dụng

Chưa gắn nhãn. Cần prompt nguyên văn để xác định kỹ thuật.

### 7. Các ràng buộc dành cho AI

Chưa có thông tin ràng buộc riêng cho trường hợp này. Ràng buộc chung về bảo toàn dữ liệu nằm ở [Trường hợp 3.3](#trường-hợp-33--điều-hướng-và-bảo-toàn-dữ-liệu-cũ-khi-cập-nhật).

### 8. Kết quả

**Kết quả mong muốn:** ba trang hiển thị nội dung đúng và nhất quán.

**Bằng chứng trong repository:** ba trang tồn tại với các route nêu trên. Trang chủ lấy tin từ cùng nguồn với trang tin tức (`getLatestNews` trong `src/data/news.ts`).

---

## Trường hợp 3.2 – Đăng bài recap hoạt động và đường dẫn ảnh nội bộ

### 1. Bối cảnh dự án

Sau mỗi hoạt động thiện nguyện, CLB đăng bài recap kèm nhiều ảnh. Ảnh được lưu ngay trong repository.

### 2. Mục tiêu của câu lệnh

Đưa các bài recap lên trang tin tức, với ảnh hiển thị đúng.

### 3. Vấn đề cần giải quyết

- Đường dẫn ảnh phải đúng cả khi chạy local lẫn khi build trên Vercel.
- Tên file và thư mục ảnh có thể chứa tiếng Việt, dấu cách, ký tự đặc biệt. Điều này đã gây lỗi thật (xem [04-debugging.md](04-debugging.md)).

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.** Chỉ có chủ đề.

```text
Chủ đề yêu cầu:
- Các bài recap hoạt động thiện nguyện.
- Đường dẫn ảnh và tài nguyên nội bộ.
```

### 5. Phân tích Prompt Engineering

Chưa có prompt nguyên văn. Điểm đáng chú ý là chủ đề "đường dẫn ảnh" được tách thành một mối quan tâm riêng. Điều này khớp với các sự cố thật về tên ảnh trong lịch sử Git (xem mục 8).

### 6. Kỹ thuật được áp dụng

Chưa gắn nhãn. Cần prompt nguyên văn.

### 7. Các ràng buộc dành cho AI

Chưa có thông tin cụ thể.

### 8. Kết quả

**Kết quả mong muốn:** bài recap hiển thị đủ nội dung và ảnh trên website production.

**Bằng chứng trong repository:**

- Commit `24feb7a` "Lý up bài tin tức Bữa cơm 2k" (thêm bài recap).
- Ảnh hiển thị của bài Bữa cơm 2k nằm ở `public/news/bep-com-trua-2026/`.
- Commit `47cfad2`: đổi tên ảnh bìa tiếng Việt để sửa lỗi build (chi tiết ở [04](04-debugging.md#trường-hợp-41--vercel-build-failed-do-tên-ảnh-tiếng-việt)).
- Commit `9984b2e` (18/11/2026): đổi tên 5 thư mục ảnh gốc của bài Bữa cơm 2k để Windows checkout được. Theo nội dung commit, chỉ đổi tên, nội dung 15 ảnh giữ nguyên, và website không tham chiếu các thư mục này.

---

## Trường hợp 3.3 – Điều hướng và bảo toàn dữ liệu cũ khi cập nhật

### 1. Bối cảnh dự án

Website liên tục được thêm trang và gộp trang. Các bài viết cũ và liên kết cũ có thể đã được chia sẻ ra ngoài (ví dụ trên Facebook).

### 2. Mục tiêu của câu lệnh

Cập nhật website mà không làm mất bài viết, dữ liệu cũ hay làm hỏng điều hướng.

### 3. Vấn đề cần giải quyết

- Khi AI sửa file dữ liệu bài viết, có thể vô tình xóa hoặc ghi đè bài cũ.
- Khi gộp hoặc đổi đường dẫn trang, liên kết cũ có thể thành 404.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.** Chỉ có chủ đề.

```text
Chủ đề yêu cầu:
- Điều hướng giữa các trang.
- Bảo toàn bài viết và dữ liệu cũ khi cập nhật website.
```

### 5. Phân tích Prompt Engineering

"Bảo toàn bài viết và dữ liệu cũ" là một **ràng buộc**, không phải một tính năng. Đặt ràng buộc này cho AI là cần thiết vì AI thường viết lại cả file khi sửa. Với file dữ liệu như `news.ts`, viết lại cả file có thể làm mất bài cũ.

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ |
|---|---|
| Constraint-based Prompting | "Bảo toàn bài viết và dữ liệu cũ khi cập nhật website" |

### 7. Các ràng buộc dành cho AI

- Không làm mất bài viết cũ.
- Không làm mất dữ liệu cũ khi cập nhật.

### 8. Kết quả

**Kết quả mong muốn:** bài viết cũ còn nguyên, liên kết cũ vẫn mở được.

**Bằng chứng trong repository:** `src/App.tsx` có các chuyển hướng giữ liên kết cũ hoạt động:

- `/du-an-noi-bat` → `/ve-hans/gioi-thieu#du-an-noi-bat`
- `/bao-cao-quy` → `/lien-he#bao-cao-quy`

Không đủ dữ liệu để xác nhận các chuyển hướng này được tạo theo đúng prompt nào.

---

## Thông tin còn thiếu

- Prompt nguyên văn cho cả ba trường hợp. Đây là file thiếu dữ liệu nhiều nhất trong bộ tài liệu.
- Danh sách bài recap được tạo với sự hỗ trợ của AI.
- Các yêu cầu cụ thể về bố cục trang chủ và trang tin tức.
