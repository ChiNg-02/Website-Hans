# 02 – Thiết kế và chỉnh sửa giao diện

Tài liệu phân tích các yêu cầu giao diện cho trang Giới thiệu của website HANS. Phần nội dung và phạm vi phát triển của trang nằm ở [01-website-development.md](01-website-development.md).

## Mục lục

- [Quy ước](#quy-ước)
- [Trường hợp 2.1 – Bố cục hai cột cho phần lịch sử](#trường-hợp-21--bố-cục-hai-cột-cho-phần-lịch-sử)
- [Trường hợp 2.2 – Card khu vực hoạt động và card giá trị cốt lõi](#trường-hợp-22--card-khu-vực-hoạt-động-và-card-giá-trị-cốt-lõi)
- [Trường hợp 2.3 – Thiết kế theo ảnh mẫu, giữ Header, responsive](#trường-hợp-23--thiết-kế-theo-ảnh-mẫu-giữ-header-responsive)
- [Thông tin còn thiếu](#thông-tin-còn-thiếu)

## Quy ước

- Mục 4 của mọi trường hợp là **nội dung tổng hợp từ lịch sử trao đổi**, không phải prompt nguyên văn.
- Bằng chứng ở mục 8 chỉ mô tả code hiện tại trên branch `Lys` (30/11/2026). Nó không chứng minh code do đúng prompt được nêu tạo ra.

---

## Trường hợp 2.1 – Bố cục hai cột cho phần lịch sử

### 1. Bối cảnh dự án

Trang Giới thiệu cần kể lại quá trình ra đời của CLB từ ngày 7/7/2019. Nếu chỉ có một khối chữ dài, người đọc dễ bỏ qua.

### 2. Mục tiêu của câu lệnh

Trình bày phần lịch sử theo bố cục hai cột.

### 3. Vấn đề cần giải quyết

- Đặt chữ và hình cạnh nhau trên màn hình rộng.
- Trên điện thoại, hai cột phải xếp lại cho dễ đọc.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.**

```text
- Thiết kế lịch sử theo bố cục hai cột.
- Đảm bảo responsive trên các thiết bị.
```

### 5. Phân tích Prompt Engineering

Yêu cầu nêu **kiểu bố cục** ("hai cột") thay vì mô tả chung chung như "làm đẹp hơn". AI có một tiêu chí cụ thể để làm và người duyệt có tiêu chí để kiểm tra. Khi đi kèm yêu cầu responsive, AI cần xử lý cả trường hợp màn hình hẹp.

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ |
|---|---|
| Constraint-based Prompting | Ràng buộc bố cục cụ thể (hai cột) và ràng buộc responsive |

### 7. Các ràng buộc dành cho AI

- Bố cục hai cột.
- Hiển thị tốt trên các thiết bị.

### 8. Kết quả

**Kết quả mong muốn:** phần lịch sử chia hai cột trên màn hình rộng, xếp một cột trên điện thoại.

**Bằng chứng trong repository:** khối "Ra đời từ năm 2019" trong `src/pages/about/Introduction.tsx` dùng lớp `grid gap-10 md:grid-cols-2`. Nghĩa là một cột trên màn hình nhỏ, hai cột từ mốc `md` trở lên.

---

## Trường hợp 2.2 – Card khu vực hoạt động và card giá trị cốt lõi

### 1. Bối cảnh dự án

CLB hoạt động ở ba địa bàn: Biên Hòa, Long Thành, Sài Gòn. Nhóm cũng muốn giới thiệu các giá trị cốt lõi của CLB.

### 2. Mục tiêu của câu lệnh

Trình bày khu vực hoạt động và giá trị cốt lõi dưới dạng card.

### 3. Vấn đề cần giải quyết

Các mục ngắn, ngang hàng nhau (địa bàn, giá trị) nếu viết thành danh sách gạch đầu dòng thì khó nổi bật.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.**

```text
- Trình bày khu vực hoạt động Biên Hòa – Long Thành – Sài Gòn.
- Bổ sung giá trị cốt lõi.
- Thiết kế card khu vực hoạt động và các card giá trị cốt lõi.
```

### 5. Phân tích Prompt Engineering

- Yêu cầu chỉ định **thành phần giao diện** (card) cho từng loại nội dung. Đây là cách hữu ích khi người yêu cầu đã hình dung được giao diện.
- Dữ liệu khu vực được nêu đầy đủ trong yêu cầu. Dữ liệu giá trị cốt lõi **không có** trong bản tóm tắt. Nếu prompt gốc cũng không có, AI sẽ phải tự viết nội dung giá trị cốt lõi, và nội dung đó cần được CLB duyệt lại.

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ |
|---|---|
| Context Engineering | Cung cấp danh sách ba khu vực hoạt động |
| Task Decomposition | Tách thành hai nhóm card: khu vực và giá trị cốt lõi |

### 7. Các ràng buộc dành cho AI

- Dùng dạng card cho cả hai nhóm nội dung.
- Đúng ba khu vực đã nêu.

### 8. Kết quả

**Kết quả mong muốn:** một nhóm card khu vực và một nhóm card giá trị cốt lõi.

**Bằng chứng trong repository:**

- **Card khu vực:** có. `Introduction.tsx` duyệt hằng `REGIONS = ["Long Thành", "Biên Hòa", "Sài Gòn"]`, mỗi khu vực là một card (nền trắng, bo góc, biểu tượng 📍), lưới `sm:grid-cols-3`.
- **Card giá trị cốt lõi:** không còn trong code hiện tại. Khối "Giá trị cốt lõi" từng có rồi bị gỡ ở commit `8cfe765` (xem [01](01-website-development.md#8-kết-quả)).

---

## Trường hợp 2.3 – Thiết kế theo ảnh mẫu, giữ Header, responsive

### 1. Bối cảnh dự án

Người yêu cầu có sẵn hình ảnh giao diện mong muốn. Website đã có Header và điều hướng đang chạy ổn.

### 2. Mục tiêu của câu lệnh

Làm giao diện trang Giới thiệu gần với ảnh mẫu, nhưng không phá phần giao diện chung của website.

### 3. Vấn đề cần giải quyết

- Mô tả giao diện bằng lời thường thiếu chính xác.
- Khi bám theo ảnh mẫu, AI có thể sửa luôn cả Header hoặc style dùng chung.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.** Ảnh mẫu không có trong dữ liệu được cung cấp cho tài liệu này.

```text
- Tham khảo hình ảnh giao diện được cung cấp.
- Giữ nguyên Header và các chức năng đang hoạt động.
- Không tạo lại website từ đầu.
- Đảm bảo responsive trên các thiết bị.
```

### 5. Phân tích Prompt Engineering

- **Ảnh mẫu thay cho mô tả dài.** Ảnh truyền đạt bố cục, khoảng cách, màu sắc tốt hơn lời mô tả.
- **"Tham khảo" chứ không phải "sao chép".** Cách dùng từ cho phép AI điều chỉnh để hợp với design system sẵn có của website.
- **Ràng buộc đi kèm ảnh mẫu.** "Giữ nguyên Header" ngăn AI mở rộng phạm vi khi cố làm giống ảnh.

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ |
|---|---|
| Reference-based Prompting | "Tham khảo hình ảnh giao diện được cung cấp" |
| Constraint-based Prompting | "Giữ nguyên Header…", "Không tạo lại website từ đầu", "Đảm bảo responsive" |

### 7. Các ràng buộc dành cho AI

- Không sửa Header.
- Không làm hỏng các chức năng đang hoạt động.
- Không tạo lại website từ đầu.
- Responsive trên các thiết bị.

### 8. Kết quả

**Kết quả mong muốn:** trang Giới thiệu gần với ảnh mẫu, Header và các trang khác giữ nguyên, hiển thị tốt trên điện thoại.

**Bằng chứng trong repository:** các khối trong `Introduction.tsx` dùng lớp responsive của Tailwind (`sm:`, `md:`, `lg:`). Không thể đối chiếu với ảnh mẫu vì chưa có ảnh. Chưa có bằng chứng kiểm thử trên thiết bị thật.

---

## Thông tin còn thiếu

- Ảnh giao diện mẫu đã đưa cho AI.
- Prompt nguyên văn của các lượt chỉnh giao diện.
- Nội dung các giá trị cốt lõi và lý do gỡ khối này.
- Kết quả kiểm tra responsive (ảnh chụp màn hình, thiết bị đã thử).
