# 01 – Xây dựng và phát triển website

Tài liệu ghi lại cách nhóm dùng AI để phát triển **trang Giới thiệu** trên website HANS đã có sẵn. Phần thiết kế giao diện chi tiết của trang này nằm ở [02-ui-ux-design.md](02-ui-ux-design.md).

## Mục lục

- [Quy ước](#quy-ước)
- [Trường hợp 1.1 – Phát triển trang Giới thiệu trên website đang chạy](#trường-hợp-11--phát-triển-trang-giới-thiệu-trên-website-đang-chạy)
- [Thông tin còn thiếu](#thông-tin-còn-thiếu)

## Quy ước

- Mục 4 của trường hợp này là **nội dung tổng hợp từ lịch sử trao đổi**, không phải prompt nguyên văn.
- Mục 8 tách **kết quả mong muốn** và **bằng chứng trong repository** (kiểm tra ngày 30/11/2026 trên branch `Lys`).

---

## Trường hợp 1.1 – Phát triển trang Giới thiệu trên website đang chạy

### 1. Bối cảnh dự án

Website HANS đã chạy với Header, trang chủ, hoạt động, tin tức. Mục giới thiệu về CLB còn sơ sài. Nhóm muốn có một trang Giới thiệu đầy đủ: lịch sử, khu vực hoạt động, cơ cấu tổ chức, giá trị cốt lõi và thành tích.

### 2. Mục tiêu của câu lệnh

Bổ sung một trang Giới thiệu hoàn chỉnh vào website **mà không ảnh hưởng tới phần đang hoạt động**.

### 3. Vấn đề cần giải quyết

- Có nhiều khối nội dung cần thêm cùng lúc.
- Nội dung có dữ kiện cụ thể (ngày thành lập, địa bàn) phải đưa vào chính xác.
- Nguy cơ AI viết lại cả website, hoặc sửa Header và làm hỏng điều hướng hiện có.

### 4. Nội dung yêu cầu được cung cấp

> **Nội dung tổng hợp từ lịch sử trao đổi.** Đây là danh sách ý yêu cầu do người dùng tóm tắt lại, không phải câu lệnh nguyên văn. Prompt gốc sẽ được bổ sung khi có ảnh chụp lịch sử VS Code.

```text
- Chuyển mục Về HANS thành Giới thiệu.
- Bổ sung nội dung tổng quan về CLB.
- Giới thiệu ngày thành lập 7/7/2019.
- Trình bày khu vực hoạt động Biên Hòa – Long Thành – Sài Gòn.
- Bổ sung cơ cấu tổ chức.
- Bổ sung giá trị cốt lõi.
- Bổ sung thành tích khen thưởng.
- Thiết kế lịch sử theo bố cục hai cột.
- Thiết kế card khu vực hoạt động và các card giá trị cốt lõi.
- Tham khảo hình ảnh giao diện được cung cấp.
- Giữ nguyên Header và các chức năng đang hoạt động.
- Không tạo lại website từ đầu.
- Đảm bảo responsive trên các thiết bị.
```

Các ý về bố cục, card, ảnh mẫu và responsive được phân tích riêng trong [02-ui-ux-design.md](02-ui-ux-design.md).

### 5. Phân tích Prompt Engineering

- **Đưa dữ kiện thật vào prompt.** Ngày 7/7/2019 và ba địa bàn được ghi rõ. AI không phải tự nghĩ ra thông tin về CLB, nên giảm nguy cơ bịa nội dung.
- **Liệt kê từng khối nội dung.** Mỗi khối (tổng quan, lịch sử, khu vực, cơ cấu, giá trị, thành tích) là một hạng mục riêng. AI có thể làm và kiểm tra theo từng hạng mục.
- **Ràng buộc bảo toàn đặt cạnh yêu cầu thêm mới.** "Giữ nguyên Header", "không tạo lại website từ đầu" giới hạn phạm vi sửa. Đây là điểm quan trọng nhất khi làm việc trên website đang chạy.
- **Điểm chưa rõ trong yêu cầu.** "Chuyển mục Về HANS thành Giới thiệu" có thể hiểu là đổi tên menu, hoặc đổi trang đích. Bản tóm tắt chưa nói rõ. Hiện tại Header vẫn có nhóm menu "Về HANS", bên trong có mục "Giới thiệu" (xem mục 8).

### 6. Kỹ thuật được áp dụng

| Kỹ thuật | Căn cứ trong yêu cầu |
|---|---|
| Context Engineering | Cung cấp dữ kiện về CLB: ngày thành lập, khu vực hoạt động |
| Task Decomposition | Tách trang thành các khối: tổng quan, lịch sử, khu vực, cơ cấu, giá trị, thành tích |
| Constraint-based Prompting | "Giữ nguyên Header và các chức năng đang hoạt động", "Không tạo lại website từ đầu" |
| Reference-based Prompting | "Tham khảo hình ảnh giao diện được cung cấp" (phân tích ở [02](02-ui-ux-design.md)) |

### 7. Các ràng buộc dành cho AI

- Không tạo lại website từ đầu.
- Giữ nguyên Header.
- Giữ nguyên các chức năng đang hoạt động.
- Đảm bảo responsive.

### 8. Kết quả

**Kết quả mong muốn:** trang Giới thiệu có đủ các khối nội dung trên, Header và các trang khác không bị ảnh hưởng.

**Bằng chứng trong repository** (chỉ cho thấy trạng thái code hiện tại, không chứng minh code do đúng prompt này tạo ra):

| Hạng mục | Trạng thái quan sát được | Vị trí |
|---|---|---|
| Trang Giới thiệu | Có, đường dẫn `/ve-hans/gioi-thieu` | `src/App.tsx`, `src/pages/about/Introduction.tsx` |
| Menu | Header có nhóm "Về HANS", trong đó có mục "Giới thiệu"; Footer có liên kết "Giới thiệu" | `src/components/layout/Header.tsx`, `Footer.tsx` |
| Ngày thành lập | Có câu "Ra đời vào ngày 7/7/2019" | `Introduction.tsx` |
| Khu vực hoạt động | Có: Long Thành, Biên Hòa, Sài Gòn | hằng `REGIONS` trong `Introduction.tsx` |
| Cơ cấu tổ chức | Có khối "Cơ cấu tổ chức" | `Introduction.tsx` |
| Thành tích khen thưởng | Có trang riêng `/ve-hans/thanh-tich`; ảnh giấy khen ghi "sẽ được cập nhật" | `src/pages/about/Achievements.tsx` |
| Giá trị cốt lõi | **Không còn** trong mã nguồn hiện tại. Khối "Giá trị cốt lõi" từng có trong `Introduction.tsx`, sau đó bị gỡ ở commit `8cfe765` "Hoàn thiện sửa nội dung" (14/09/2026). Một số branch cũ trên remote vẫn còn khối này | Git log |
| Lịch sử commit | Commit `da76d62` "Hoàn thành trang giới thiệu" (14/09/2026) sửa `Introduction.tsx` và thêm `public/about/team.jpg` | Git log |

Ghi chú: phần "Dự án/Hoạt động nổi bật" hiện cũng nằm trong trang Giới thiệu (anchor `#du-an-noi-bat`). Đường dẫn cũ `/du-an-noi-bat` được chuyển hướng về đây. Thay đổi này không có trong danh sách yêu cầu được cung cấp.

---

## Thông tin còn thiếu

- Prompt nguyên văn và số lượt trao đổi để làm trang Giới thiệu.
- Ảnh giao diện mẫu đã đưa cho AI.
- Khối "Giá trị cốt lõi": Git cho thấy khối này đã được làm rồi bị gỡ ở commit `8cfe765`. Chưa rõ lý do gỡ, và việc gỡ có xuất phát từ một prompt hay không.
- Ý định chính xác của yêu cầu "Chuyển mục Về HANS thành Giới thiệu".
