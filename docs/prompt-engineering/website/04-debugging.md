# 04 – Xử lý lỗi và tối ưu website

Tài liệu ghi lại các tình huống lỗi thật khi triển khai website HANS lên Vercel, và cách nhóm viết prompt để AI tìm nguyên nhân và sửa lỗi an toàn.

## Mục lục

- [Quy ước](#quy-ước)
- [Trường hợp 4.1 – Vercel Build Failed do tên ảnh tiếng Việt](#trường-hợp-41--vercel-build-failed-do-tên-ảnh-tiếng-việt)
- [Trường hợp 4.2 – Trang chủ chạy nhưng trang recap bị 404 trên Vercel](#trường-hợp-42--trang-chủ-chạy-nhưng-trang-recap-bị-404-trên-vercel)
- [Trường hợp 4.3 – Localhost chạy được nhưng Vercel lỗi: khác biệt macOS và Linux](#trường-hợp-43--localhost-chạy-được-nhưng-vercel-lỗi-khác-biệt-macos-và-linux)
- [Bài học chung khi viết prompt sửa lỗi](#bài-học-chung-khi-viết-prompt-sửa-lỗi)
- [Thông tin còn thiếu](#thông-tin-còn-thiếu)

## Quy ước

- Thông báo lỗi Vercel trong Trường hợp 4.1 được giữ **nguyên văn**.
- Các danh sách yêu cầu và ràng buộc là **nội dung tổng hợp từ lịch sử trao đổi**, do người dùng cung cấp ở dạng gạch đầu dòng.
- Bằng chứng ở mục 8 được kiểm tra trực tiếp trong lịch sử Git ngày 30/11/2026.

---

## Trường hợp 4.1 – Vercel Build Failed do tên ảnh tiếng Việt

### 1. Bối cảnh dự án

Bài tin tức "Bữa cơm 2k" dùng một ảnh bìa trong thư mục `thumbnail/`, tên file có dấu tiếng Việt: `Bếp thiện nguyện.jpg`. File `src/data/news.ts` import ảnh này. Website chạy bình thường trên máy local (macOS), nhưng Vercel build thất bại.

### 2. Mục tiêu của câu lệnh

Tìm đúng nguyên nhân lỗi build và sửa với phạm vi nhỏ nhất, không ảnh hưởng phần khác.

### 3. Vấn đề cần giải quyết

Vercel báo không tìm thấy file ảnh, dù file vẫn có trong repository và chạy được ở local.

### 4. Prompt gốc / nội dung yêu cầu được cung cấp

**Thông báo lỗi (nguyên văn):**

```text
[UNRESOLVED_IMPORT] Could not resolve '../../thumbnail/Bếp thiện nguyện.jpg' in src/data/news.ts
```

**Yêu cầu xử lý** (nội dung tổng hợp từ lịch sử trao đổi):

```text
- Kiểm tra sự khác biệt Unicode giữa tên file trên Git và chuỗi import.
- Nếu xác nhận nguyên nhân do tên file tiếng Việt, đổi riêng ảnh `Bếp thiện nguyện.jpg` thành `bep-thien-nguyen.jpg`.
- Sử dụng phương pháp đổi tên an toàn để Git ghi nhận.
- Cập nhật tất cả đường dẫn tham chiếu đến ảnh.
- Kiểm tra ảnh không bị mất hoặc thay đổi nội dung.
- Chạy `npm run build`.
- Kiểm tra `git diff`.
```

**Ràng buộc** (nội dung tổng hợp từ lịch sử trao đổi):

```text
- Không sửa các thành phần không liên quan.
- Không thay đổi ảnh khác.
- Không tự ý commit, push, merge hoặc chuyển branch.
- Không chỉnh cấu hình Vercel.
```

### 5. Phân tích Prompt Engineering

- **Đưa lỗi nguyên văn.** Thông báo lỗi chứa đủ ba thông tin: loại lỗi (`UNRESOLVED_IMPORT`), đường dẫn bị lỗi, file chứa import. AI không phải đoán.
- **Đưa giả thuyết cụ thể để kiểm chứng.** Prompt không hỏi chung "tại sao lỗi", mà chỉ ra hướng: so sánh Unicode giữa tên file trong Git và chuỗi import. Tên tiếng Việt có thể được lưu theo hai cách: dạng dựng sẵn (NFC, ví dụ "ế" là một ký tự) hoặc dạng tổ hợp (NFD, "e" + dấu mũ + dấu sắc). Hai chuỗi nhìn giống hệt nhau nhưng khác byte.
- **Sửa có điều kiện.** "Nếu xác nhận nguyên nhân… thì đổi…". AI phải chứng minh nguyên nhân trước, không sửa theo phỏng đoán.
- **Giới hạn phạm vi rất hẹp.** Chỉ đổi đúng một ảnh, không đổi ảnh khác, không chỉnh Vercel. Tránh tình trạng AI "dọn dẹp" luôn các tên file khác.
- **Đổi tên an toàn.** Yêu cầu đổi tên sao cho Git ghi nhận là rename (ví dụ dùng `git mv`), để giữ lịch sử file và dễ review.
- **Có bước kiểm chứng.** Kiểm tra nội dung ảnh không đổi, chạy `npm run build`, xem `git diff`.
- **Giữ quyền quyết định.** AI không tự commit, push, merge. Người dùng xem kết quả rồi mới quyết định.

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ |
|---|---|
| Debugging Prompting | Đưa thông báo lỗi build nguyên văn |
| Root Cause Analysis | "Kiểm tra sự khác biệt Unicode…", "Nếu xác nhận nguyên nhân…" |
| Task Decomposition | 7 bước theo thứ tự: kiểm tra → đổi tên → cập nhật tham chiếu → kiểm chứng |
| Constraint-based Prompting | 4 ràng buộc về phạm vi và thao tác Git/Vercel |
| Verification-based Prompting | Kiểm tra ảnh, `npm run build`, `git diff` |
| Context Engineering | Cung cấp lỗi, tên file, file chứa import, tên mới mong muốn |

### 7. Các ràng buộc dành cho AI

- Không sửa các thành phần không liên quan.
- Không thay đổi ảnh khác.
- Không tự ý commit, push, merge hoặc chuyển branch.
- Không chỉnh cấu hình Vercel.

### 8. Kết quả

**Kết quả mong muốn:** Vercel build thành công. Chỉ ảnh `Bếp thiện nguyện.jpg` được đổi tên, nội dung ảnh giữ nguyên, mọi tham chiếu được cập nhật.

**Bằng chứng trong repository:**

1. **Nguyên nhân Unicode được xác nhận bằng byte.** Ở phiên bản ngay trước commit sửa lỗi (`47cfad2^`):

   | Nơi | Cách lưu chữ "ế" trong "Bếp" | Dạng |
   |---|---|---|
   | Tên file trong Git | `\341\272\277` (một ký tự dựng sẵn U+1EBF) | NFC |
   | Chuỗi import trong `src/data/news.ts` | `e` + `\314\202` + `\314\201` (e + dấu mũ U+0302 + dấu sắc U+0301) | NFD |

   Hai chuỗi khác byte. Trên Linux, nơi Vercel build, so sánh tên file theo byte nên không tìm thấy file.

2. **Commit sửa lỗi:** `47cfad2` "Fix Vercel build Unicode image filename" (27/10/2026).
   - Git ghi nhận đổi tên `thumbnail/Bếp thiện nguyện.jpg` → `thumbnail/bep-thien-nguyen.jpg` với độ tương đồng **100%**, tức nội dung ảnh không đổi.
   - `src/data/news.ts` chỉ đổi đúng một dòng import.
   - Commit chỉ chạm 2 file, không có ảnh khác hay cấu hình Vercel.

3. **Hiện trạng:** `src/data/news.ts` import `../../thumbnail/bep-thien-nguyen.jpg`. Không còn tham chiếu nào tới tên cũ trong `src/`.

**Chưa có bằng chứng:** log `npm run build`, nội dung `git diff` mà AI báo cáo, và trạng thái build trên Vercel sau commit. Lịch sử Git cũng không cho biết commit do người hay AI thực hiện.

---

## Trường hợp 4.2 – Trang chủ chạy nhưng trang recap bị 404 trên Vercel

### 1. Bối cảnh dự án

Website là ứng dụng một trang (SPA) dùng React Router. Mọi đường dẫn như `/tin-tuc/<slug>` do JavaScript xử lý trong trình duyệt, không có file HTML riêng.

### 2. Mục tiêu của câu lệnh

Tìm lý do trang recap trả về 404 trên Vercel và sửa.

### 3. Vấn đề cần giải quyết

Trang chủ mở bình thường, nhưng mở trực tiếp (hoặc tải lại) đường dẫn trang recap thì bị 404.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.**

```text
- Trang chủ hoạt động nhưng trang recap trên Vercel gặp lỗi 404.
- Kiểm tra React Router và cấu hình Vercel SPA rewrite.
```

### 5. Phân tích Prompt Engineering

- **Mô tả triệu chứng có so sánh.** "Trang chủ hoạt động nhưng trang recap 404" giúp khoanh vùng: website có deploy, lỗi chỉ xảy ra ở đường dẫn con.
- **Chỉ ra hai nơi cần kiểm tra.** React Router (route có khai báo không) và cấu hình rewrite của Vercel (server có trả `index.html` cho mọi đường dẫn không). Đây là hai nguyên nhân phổ biến của lỗi 404 với SPA.

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ |
|---|---|
| Debugging Prompting | Mô tả triệu chứng lỗi 404 cụ thể |
| Root Cause Analysis | Yêu cầu kiểm tra hai nguyên nhân có thể: React Router và SPA rewrite |

### 7. Các ràng buộc dành cho AI

Bản tóm tắt không ghi ràng buộc riêng cho trường hợp này.

### 8. Kết quả

**Kết quả mong muốn:** mở trực tiếp đường dẫn trang recap trên Vercel không còn 404.

**Bằng chứng trong repository:**

- Commit `80e1425` "Fix Vercel SPA routing" (20/10/2026) thêm file `vercel.json`:

  ```json
  {
    "rewrites": [
      { "source": "/(.*)", "destination": "/index.html" }
    ]
  }
  ```

  Cấu hình này cho Vercel trả `index.html` với mọi đường dẫn, để React Router xử lý.
- `src/App.tsx` có route `tin-tuc/:slug` cho trang chi tiết bài viết.

Không đủ dữ liệu để xác nhận commit này là kết quả trực tiếp của prompt trên.

---

## Trường hợp 4.3 – Localhost chạy được nhưng Vercel lỗi: khác biệt macOS và Linux

### 1. Bối cảnh dự án

Thành viên nhóm phát triển trên macOS (và có thành viên dùng Windows). Vercel build trên Linux.

### 2. Mục tiêu của câu lệnh

Hiểu vì sao cùng một mã nguồn chạy được trên máy local nhưng lỗi khi triển khai.

### 3. Vấn đề cần giải quyết

Lỗi không tái hiện được ở local nên khó tìm nguyên nhân.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.**

```text
- Lỗi Vercel Build Failed do không tìm thấy ảnh.
- Kiểm tra sự khác biệt tên file giữa macOS và Linux.
- Kiểm tra localhost và quá trình triển khai website.
```

### 5. Phân tích Prompt Engineering

Prompt hướng AI vào **sự khác biệt môi trường**, không chỉ vào code. Đây là hướng đúng khi lỗi chỉ xảy ra ở một môi trường.

Giải thích kỹ thuật (phân tích của người biên soạn):

| Đặc điểm | macOS (máy local) | Linux (Vercel) |
|---|---|---|
| So sánh tên file Unicode | Coi NFC và NFD là cùng một tên | So sánh theo byte |
| Phân biệt hoa/thường (mặc định) | Không phân biệt | Có phân biệt |

Vì vậy chuỗi import dạng NFD vẫn tìm được file NFC trên macOS, nhưng thất bại trên Vercel. Đây đúng là tình huống ở [Trường hợp 4.1](#trường-hợp-41--vercel-build-failed-do-tên-ảnh-tiếng-việt).

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ |
|---|---|
| Debugging Prompting | Đưa triệu chứng "Build Failed do không tìm thấy ảnh" |
| Root Cause Analysis | Yêu cầu kiểm tra khác biệt macOS/Linux, so sánh localhost với quá trình triển khai |

### 7. Các ràng buộc dành cho AI

Bản tóm tắt không ghi ràng buộc riêng. Ràng buộc của Trường hợp 4.1 áp dụng cho bước sửa lỗi.

### 8. Kết quả

**Kết quả mong muốn:** xác định được lỗi do khác biệt hệ điều hành và có cách đặt tên file tránh lỗi về sau.

**Bằng chứng trong repository:**

- Phân tích byte ở Trường hợp 4.1 cho thấy đúng kiểu lỗi NFC/NFD.
- Một vấn đề tương tự với **Windows**: commit `9984b2e` (18/11/2026) đổi tên 5 thư mục ảnh có dấu `:` và dấu cách thừa, vì Windows không checkout được các tên này.

**Quy ước đặt tên rút ra** (đề xuất của người biên soạn, chưa phải quy định của nhóm): tên file và thư mục ảnh nên dùng chữ thường không dấu, nối bằng gạch ngang, ví dụ `bep-thien-nguyen.jpg`.

---

## Bài học chung khi viết prompt sửa lỗi

1. Dán **thông báo lỗi nguyên văn**, không tóm tắt lại.
2. Nêu **chỗ chạy được và chỗ không chạy được** (local và Vercel, trang chủ và trang con).
3. Yêu cầu AI **xác nhận nguyên nhân trước khi sửa**.
4. Giới hạn **đúng phạm vi** cần sửa và nêu rõ những gì không được đụng tới.
5. Yêu cầu **kiểm chứng**: build, `git diff`, kiểm tra tài nguyên không đổi.
6. Giữ các thao tác Git và cấu hình triển khai cho **người** quyết định.

## Thông tin còn thiếu

- Prompt nguyên văn của cả ba trường hợp (hiện chỉ có thông báo lỗi là nguyên văn).
- Báo cáo AI trả về: kết quả so sánh Unicode, log `npm run build`, nội dung `git diff`.
- Ảnh chụp hoặc log Vercel trước và sau khi sửa.
- Đường dẫn cụ thể của trang recap bị 404.
