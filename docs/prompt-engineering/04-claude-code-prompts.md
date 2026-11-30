# 04 – Bộ prompt thực tế sử dụng với Claude Code

Tài liệu tập hợp các câu lệnh (prompt) nhóm đã dùng với **Claude Code** để tích hợp n8n vào website HANS: từ phân tích mã nguồn, xây dựng cơ chế bài viết JSON, thao tác Git, cho tới chuẩn bị Pull Request lên production.

## Mục lục

- [Quy ước](#quy-ước)
- [Tổng quan các lệnh](#tổng-quan-các-lệnh)
- [Lệnh 1 – Phân tích mã nguồn và đề xuất tích hợp n8n với GitHub](#lệnh-1--phân-tích-mã-nguồn-và-đề-xuất-tích-hợp-n8n-với-github)
- [Lệnh 2 – Xây dựng hệ thống bài viết JSON và chuẩn hóa dữ liệu](#lệnh-2--xây-dựng-hệ-thống-bài-viết-json-và-chuẩn-hóa-dữ-liệu)
- [Lệnh 3 – Commit, push Lys và tạo branch n8n-test](#lệnh-3--commit-push-lys-và-tạo-branch-n8n-test)
- [Lệnh 4 – Bản trùng của Lệnh 3](#lệnh-4--bản-trùng-của-lệnh-3)
- [Lệnh 5 – Merge Lys vào n8n-test, bảo toàn cập nhật của nhóm](#lệnh-5--merge-lys-vào-n8n-test-bảo-toàn-cập-nhật-của-nhóm)
- [Lệnh 6 – Xuất code JavaScript và hướng dẫn cấu hình node n8n](#lệnh-6--xuất-code-javascript-và-hướng-dẫn-cấu-hình-node-n8n)
- [Lệnh 7A – So sánh main và n8n-test, đề xuất đưa lên production](#lệnh-7a--so-sánh-main-và-n8n-test-đề-xuất-đưa-lên-production)
- [Lệnh 7B – Sửa bài Long Thành, kiểm thử và chuẩn bị Pull Request](#lệnh-7b--sửa-bài-long-thành-kiểm-thử-và-chuẩn-bị-pull-request)
- [Phân tích tổng hợp](#phân-tích-tổng-hợp)
- [Phần còn thiếu thông tin](#phần-còn-thiếu-thông-tin)

## Quy ước

- **Công cụ** dùng cho mọi lệnh: Claude Code (tiện ích VS Code), làm việc trên mã nguồn local của repository `Website-Hans`.
- Mục **"4. Nội dung prompt gốc"** giữ **nguyên văn** câu lệnh đã gửi, đặt trong code block để sao chép.
- Các mục 1–3 và 5–7 là **phân tích của người biên soạn**.
- Các lệnh đi theo trình tự: mỗi lệnh dựa trên báo cáo của lệnh trước.

## Tổng quan các lệnh

| Lệnh | Giai đoạn | Cho phép sửa file | Cho phép thao tác Git ghi |
|---|---|---|---|
| 1 | Phân tích | Không | Không |
| 2 | Xây dựng và kiểm thử local | Có (branch Lys) | Không |
| 3 | Commit / push | Không sửa thêm | Commit và push Lys, tạo n8n-test |
| 4 | *(trùng Lệnh 3)* | – | – |
| 5 | Merge thử nghiệm | Không sửa thêm | Merge Lys vào n8n-test, push |
| 6 | Hướng dẫn cấu hình | Không | Không |
| 7A | Phân tích trước production | Không | Không |
| 7B | Sửa dữ liệu và chuẩn bị PR | Chỉ sửa file JSON bài viết | Commit và push n8n-test; không push main, không merge |

---

## Lệnh 1 – Phân tích mã nguồn và đề xuất tích hợp n8n với GitHub

**1. Mục đích sử dụng.** Tìm cách để node GitHub "Create a file" trên n8n đăng bài lên website. Cụ thể là xác định ba trường còn thiếu: File Path, File Content và Branch.

**2. Bối cảnh và vấn đề.** n8n đã kết nối được repository nhưng nhóm chưa biết website lưu bài viết ở đâu, theo cấu trúc nào. Trước thời điểm này, bài viết được viết tay trong một mảng TypeScript, nên không có chỗ nào để "tạo file mới" cho một bài.

**3. Công cụ sử dụng.** Claude Code đọc mã nguồn local; n8n (node GitHub); Google Sheets (cấu trúc cột dữ liệu).

**4. Nội dung prompt gốc**

````text
Nhóm tôi đã kết nối n8n với GitHub repository ChiNg-02/Website-Hans bằng Personal Access Token.

Hiện tại tôi đang cấu hình node GitHub – Create a file trên n8n, còn thiếu File Path, File Content và Branch.

Dữ liệu đầu vào từ Google Sheets gồm: row_number, Link_FB, Noi_dung_goc, Link_anh, Trang_thai, Tieu_de_AI, Noi_dung_AI, Anh_demo, Gio_duyet, Link_bai_dang, Can_kiem_tra.

Hãy kiểm tra trực tiếp mã nguồn local của website để:

1. Xác định chính xác cấu trúc và vị trí lưu trữ bài viết hiện tại.
2. Xác định việc đăng bài mới cần tạo file mới hay cập nhật file có sẵn.
3. Đề xuất phương án tích hợp n8n ít ảnh hưởng nhất đến website.
4. Viết code cho node JavaScript trên n8n để chuẩn hóa dữ liệu bài viết.
5. Hướng dẫn điền chính xác các trường trong node GitHub để tự động đăng bài.

Không cần truy cập GitHub API. Chỉ phân tích mã nguồn local, chưa chỉnh sửa code, chưa commit hay push khi chưa được tôi đồng ý.
````

**5. Kỹ thuật Prompt Engineering áp dụng**

- **Context Provision:** nêu sẵn trạng thái hiện tại (đã kết nối PAT, đang thiếu 3 trường) và danh sách đầy đủ 11 cột dữ liệu.
- **Grounding vào mã nguồn thật:** "kiểm tra trực tiếp mã nguồn local", để câu trả lời dựa trên code thực tế thay vì phỏng đoán.
- **Task Decomposition:** chia thành 5 câu hỏi có thứ tự logic: hiện trạng → quyết định tạo hay sửa file → phương án → code → cấu hình.
- **Optimization Criterion:** "ít ảnh hưởng nhất đến website" là tiêu chí để chọn giữa các phương án.
- **Scope Restriction:** giới hạn nguồn thông tin ("Không cần truy cập GitHub API") và giới hạn hành động (chỉ phân tích).

**6. Kết quả mong muốn.** Một báo cáo phân tích gồm: vị trí và cấu trúc bài viết hiện tại, quyết định tạo hay sửa file, phương án tích hợp, code JavaScript cho n8n, và bảng cấu hình node GitHub.

**7. Ràng buộc và kiểm soát AI**

- Không truy cập GitHub API.
- Không chỉnh sửa code.
- Không commit, không push khi chưa được đồng ý.

---

## Lệnh 2 – Xây dựng hệ thống bài viết JSON và chuẩn hóa dữ liệu

**1. Mục đích sử dụng.** Triển khai phương án "mỗi bài viết là một file JSON" trên local, kiểm thử, và sửa lại code n8n cho khớp với dữ liệu thực tế của nhóm.

**2. Bối cảnh và vấn đề.** Báo cáo của Lệnh 1 có một số điểm chưa khớp thực tế, nhóm đã phát hiện và liệt kê lại:
- Trạng thái trong Sheet là `Da_duyet`, có dấu gạch dưới.
- Nhóm đã có sẵn node lọc theo thời gian duyệt.
- Không muốn có CTA kêu gọi quyên góp.
- Không được dùng nội dung gốc thay cho nội dung AI.

Ngoài ra, thư mục làm việc khi đó đang có lỗi: file `useNews.ts` rỗng nhưng vẫn được import.

**3. Công cụ sử dụng.** Claude Code: sửa mã nguồn, chạy `npm run build`, kiểm thử bằng file JSON mẫu.

**4. Nội dung prompt gốc**

````text
Tôi đồng ý với phương án mỗi bài viết là một file JSON riêng trong src/data/news-posts/.

Hãy tiến hành chỉnh sửa mã nguồn local trên branch Lys, nhưng cần đảm bảo các yêu cầu sau:

**A. Chỉnh sửa website**

- Áp dụng cơ chế import.meta.glob để tự động nhận diện bài viết JSON mới.
- Giữ nguyên toàn bộ bài viết cũ, giao diện, URL và các chức năng hiện tại.
- Xử lý lỗi useNews.ts rỗng và các import liên quan.
- Đảm bảo Home, NewsListing và NewsDetail cùng sử dụng nguồn dữ liệu thống nhất.
- Kiểm tra hàm toArticle() có được export và tương thích với cấu trúc NewsArticle hay không.
- Kiểm tra khả năng đọc đường dẫn ảnh nội bộ /news/... và CTA nội bộ /hoat-dong, vì hiện tại bạn mô tả toArticle() chỉ chấp nhận HTTPS.
- Không để bài viết tự động ghi đè bài viết cũ khi trùng slug.

**B. Kiểm tra lại code dành cho n8n**

Đoạn JavaScript bạn cung cấp có một số vấn đề cần xử lý:

- Trạng thái thực tế trong Google Sheets là Da_duyet. Hàm norm() hiện tại không chuyển dấu gạch dưới thành dấu cách, nên APPROVED có thể không nhận diện được bài đã duyệt.
- Nhóm đã có node Code in JavaScript1 để lọc bài có trạng thái Da_duyet và đã qua 30 phút kể từ Gio_duyet. Giữ nguyên node này, chỉ bổ sung node chuẩn hóa dữ liệu phía sau.
- Kiểm tra Can_kiem_tra và Link_bai_dang để tránh đăng bài chưa đạt yêu cầu hoặc đăng trùng.
- Không tự động thêm CTA kêu gọi quyên góp. Nội dung chủ yếu là thông báo và recap hoạt động.
- Không tự động sử dụng Noi_dung_goc thay cho Noi_dung_AI nếu nội dung AI chưa hoàn thiện.
- Kiểm tra cấu trúc blocks, cover, gallery và ctas theo đúng kiểu dữ liệu thực tế của website.
- Đề xuất cơ chế chống trùng ổn định dựa trên nguồn bài viết, không chỉ dựa vào tiêu đề.
- Tách phương án thử nghiệm đơn giản bằng ảnh HTTPS ổn định và phương án hoàn chỉnh có tải ảnh về repository.
- Chưa cập nhật trạng thái Da_dang khi mới chỉ tạo file trên GitHub mà chưa xác nhận Vercel triển khai thành công.

**C. Kiểm thử**

- Tạo một file JSON mẫu để kiểm tra khả năng tự động nhận diện bài viết.
- Kiểm tra bài viết có hiển thị trên trang chủ, danh sách tin tức và trang chi tiết không.
- Chạy npm run build và kiểm tra lỗi.
- Không giữ bài viết thử nghiệm trong bản triển khai chính thức.

**D. Báo cáo kết quả**

Sau khi hoàn thành, cung cấp:
1. Danh sách các file đã thay đổi.
2. Kết quả kiểm thử và build.
3. Schema JSON chính thức cho bài viết.
4. Đoạn JavaScript hoàn chỉnh đã sửa để tôi copy vào node Code mới trên n8n.
5. Hướng dẫn cấu hình chính xác node GitHub và các node bổ sung.

Chỉ chỉnh sửa và kiểm thử trên local. Chưa commit, chưa push, chưa merge vào main và chưa deploy khi chưa có sự đồng ý của tôi.
````

**5. Kỹ thuật Prompt Engineering áp dụng**

- **Explicit Approval Gate:** câu mở đầu xác nhận đồng ý đúng một phương án, nên AI không được tự đổi hướng.
- **Structured Sections (A/B/C/D):** tách riêng yêu cầu sửa website, sửa code n8n, kiểm thử và báo cáo.
- **Critique and Correction Feedback:** chỉ ra lỗi cụ thể trong câu trả lời trước, kèm lý do. Ví dụ: `norm()` không xử lý dấu `_`; mô tả sai rằng `toArticle()` chỉ chấp nhận HTTPS.
- **Domain Constraints:** đưa vào quy tắc nghiệp vụ mà AI không thể tự biết: tính chất nội dung (thông báo, recap), không kêu gọi quyên góp, node lọc 30 phút đã có sẵn.
- **Negative Instructions:** các câu "không…" ngăn những hành vi AI có xu hướng tự làm, như dùng nội dung gốc thay thế hay thêm CTA.
- **Verification Requirements:** yêu cầu kiểm thử cụ thể trên 3 trang và chạy build.
- **Output Specification:** liệt kê đúng 5 hạng mục báo cáo.

**6. Kết quả mong muốn.** Website tự nhận bài JSON mà không thay đổi giao diện và bài cũ; code n8n đã sửa đúng các vấn đề nêu trên; schema JSON chính thức; hướng dẫn cấu hình node.

**7. Ràng buộc và kiểm soát AI**

- Chỉ làm trên local, branch `Lys`.
- Không commit, push, merge vào `main` hay deploy khi chưa có đồng ý.
- Không giữ bài thử nghiệm trong bản triển khai chính thức.
- Giữ nguyên bài viết cũ, giao diện, URL và chức năng hiện có.

---

## Lệnh 3 – Commit, push Lys và tạo branch n8n-test

**1. Mục đích sử dụng.** Lưu kết quả Lệnh 2 lên GitHub và tạo branch riêng để thử nghiệm workflow n8n mà không ảnh hưởng production.

**2. Bối cảnh và vấn đề.** Repository có nhiều thành viên cùng làm. Cần commit đúng phạm vi thay đổi và không làm mất công việc chưa commit của người khác.

**3. Công cụ sử dụng.** Claude Code thực thi Git (status, diff, commit, push, branch) và chạy build.

**4. Nội dung prompt gốc**

````text
Tôi đồng ý với các thay đổi mã nguồn vừa thực hiện.

Hãy thực hiện các bước tiếp theo:

1. Kiểm tra git status và git diff, đảm bảo chỉ commit những thay đổi liên quan đến tích hợp n8n và hệ thống bài viết. Không làm mất các thay đổi khác của thành viên trong nhóm.
2. Commit các thay đổi lên branch Lys.
3. Push branch Lys lên GitHub.
4. Tạo branch n8n-test từ phiên bản Lys vừa hoàn thiện và push branch này lên GitHub.
5. Kiểm tra lại mã nguồn và khả năng build của branch n8n-test.

Lưu ý:
- Không merge vào main.
- Không force push.
- Không thay đổi domain hoặc cấu hình production trên Vercel.
- Không đưa API token vào mã nguồn.
- Nếu có xung đột Git hoặc lỗi khi push, hãy báo lại trước khi xử lý.

Sau khi hoàn thành, cung cấp link branch n8n-test trên GitHub và xác nhận tôi có thể bắt đầu cấu hình workflow n8n trên branch này.
````

**5. Kỹ thuật Prompt Engineering áp dụng**

- **Sequential Steps:** 5 bước đánh số theo đúng thứ tự thực hiện.
- **Pre-action Inspection:** yêu cầu xem `git status` và `git diff` trước khi commit.
- **Guardrails:** danh sách "Lưu ý" liệt kê các hành động bị cấm.
- **Escalation Rule:** "Nếu có xung đột Git hoặc lỗi khi push, hãy báo lại trước khi xử lý". AI phải dừng lại thay vì tự xử lý.
- **Definition of Done:** kết thúc bằng link branch và xác nhận sẵn sàng.

**6. Kết quả mong muốn.** Commit trên `Lys` chỉ chứa thay đổi liên quan; `Lys` và `n8n-test` có trên GitHub; `n8n-test` build được.

**7. Ràng buộc và kiểm soát AI**

- Không merge vào `main`, không force push.
- Không thay đổi domain hay cấu hình Vercel.
- Không đưa token vào mã nguồn.
- Báo lại trước khi xử lý xung đột hoặc lỗi push.

**Ghi nhận thực tế.** Khi thực hiện, branch `n8n-test` đã tồn tại sẵn trên GitHub (trỏ vào `main`). Tạo lại từ `Lys` sẽ phải force push. Theo đúng quy tắc báo lại, Claude Code dừng ở bước 4 và đưa ra các lựa chọn để người dùng quyết định.

---

## Lệnh 4 – Bản trùng của Lệnh 3

Nội dung giống hoàn toàn Lệnh 3. Lệnh được gửi lại sau khi người dùng từ chối hộp thoại chọn phương án mà Claude Code hiển thị. Tài liệu không chép lại nội dung.

Với lần gửi này, Claude Code kiểm tra lại GitHub, xác nhận `n8n-test` vẫn tồn tại, rồi báo lại bằng văn bản các phương án A, B và C thay vì tự xử lý.

---

## Lệnh 5 – Merge Lys vào n8n-test, bảo toàn cập nhật của nhóm

**1. Mục đích sử dụng.** Đưa code tính năng vào branch `n8n-test` có sẵn mà không ghi đè lịch sử.

**2. Bối cảnh và vấn đề.** `n8n-test` đã có các cập nhật mới của nhóm từ `main` (Google Analytics, đổi tên thư mục ảnh, AI Skills) mà `Lys` chưa có. Merge `Lys` vào `n8n-test` giữ được cả hai phía mà không cần force push.

Trước lệnh này, người dùng có trả lời ngắn "A nhé" để chọn phương án. Câu trả lời đó là xác nhận lựa chọn, không phải một prompt hoàn chỉnh, nên không được tính là một lệnh riêng.

**3. Công cụ sử dụng.** Claude Code: fetch, merge, build, kiểm thử hiển thị, push.

**4. Nội dung prompt gốc**

````text
Tôi chọn phương án A.

Hãy merge branch Lys vào branch n8n-test hiện có trên GitHub.

Yêu cầu:

- Fetch phiên bản mới nhất của các branch trước khi thực hiện.
- Kiểm tra n8n-test vẫn là branch thử nghiệm và không có thay đổi mới của thành viên khác ngoài những gì bạn vừa báo cáo. Nếu có, hãy dừng và báo lại.
- Giữ nguyên toàn bộ các cập nhật của nhóm đã có trên n8n-test, bao gồm Google Analytics, sửa tên thư mục ảnh và bộ AI Skills.
- Không force push, không ghi đè lịch sử commit.
- Không merge hoặc push bất kỳ thay đổi nào vào main.
- Chạy npm run build sau khi merge.
- Kiểm tra lại khả năng tự động đọc file JSON trong src/data/news-posts/ và hiển thị bài viết trên cả 3 trang.
- Push n8n-test lên GitHub sau khi kiểm thử thành công.
- Không để lại dữ liệu bài viết test trong commit.
- Không thay đổi cấu hình Vercel hoặc domain production.

Sau khi hoàn thành, cung cấp cho tôi:
1. Kết quả merge và build.
2. Link branch n8n-test trên GitHub.
3. Commit SHA mới nhất của n8n-test.
4. Xác nhận branch đã sẵn sàng để thử nghiệm đăng bài bằng n8n.
5. Link Vercel Preview nếu có.
````

**5. Kỹ thuật Prompt Engineering áp dụng**

- **State Verification before Action:** fetch và xác minh trạng thái remote không đổi so với báo cáo trước; nếu khác thì dừng lại.
- **Explicit Preservation List:** nêu tên cụ thể các cập nhật của nhóm phải giữ, giúp việc kiểm tra sau merge có tiêu chí rõ ràng.
- **Test-before-Push Ordering:** chỉ push "sau khi kiểm thử thành công".
- **Clean-up Requirement:** không để lại dữ liệu test trong commit.
- **Conditional Output:** "Link Vercel Preview nếu có" cho phép AI báo là không có thông tin thay vì phải bịa ra link.

**6. Kết quả mong muốn.** `n8n-test` = cập nhật của nhóm + code tính năng; build thành công; bài JSON hiển thị trên 3 trang; push không force.

**7. Ràng buộc và kiểm soát AI**

- Không force push, không ghi đè lịch sử.
- Không đụng tới `main`.
- Không thay đổi Vercel hay domain.
- Dừng và báo lại nếu remote có thay đổi lạ.

**Ghi nhận thực tế.** Đã push merge commit `db92abb` lên `n8n-test`. Claude Code không lấy được link Vercel Preview vì máy chưa cài `gh` và không có quyền truy cập Vercel, và đã báo rõ điều này.

---

## Lệnh 6 – Xuất code JavaScript và hướng dẫn cấu hình node n8n

**1. Mục đích sử dụng.** Lấy toàn bộ code node chuẩn hóa và cấu hình chính xác của các node để dựng workflow thử nghiệm.

**2. Bối cảnh và vấn đề.** Code n8n được lưu trong thư mục tạm của phiên làm việc, không nằm trong repository, nên người dùng cần nhận được nội dung đầy đủ để copy.

**3. Công cụ sử dụng.** Claude Code (đọc file và trình bày); n8n (nơi dán code và cấu hình node).

**4. Nội dung prompt gốc**

````text
Hãy hiển thị toàn bộ nội dung file n8n-chuan-hoa-bai-viet.js mà bạn vừa tạo để tôi có thể copy trực tiếp vào node Code trên n8n.

Đồng thời cung cấp cấu hình chính xác của node GitHub "Danh sách bài đã đăng", node IF và node GitHub "Create a file", bao gồm các Expression cần điền.

Sử dụng branch n8n-test và IMAGE_MODE = 'https'. Không chỉnh sửa mã nguồn, không commit hay push thêm.
````

**5. Kỹ thuật Prompt Engineering áp dụng**

- **Exact Artifact Request:** yêu cầu "toàn bộ nội dung", dạng "copy trực tiếp", tránh việc AI tóm tắt hay cắt bớt code.
- **Parameter Pinning:** cố định trước các tham số (`n8n-test`, `IMAGE_MODE = 'https'`) để câu trả lời không mơ hồ.
- **Named Targets:** nêu đúng tên 3 node cần cấu hình.
- **Read-only Constraint:** không sửa mã nguồn, không commit hay push.

**6. Kết quả mong muốn.** Code hoàn chỉnh để dán vào node Code, và bảng cấu hình kèm Expression cho từng node.

**7. Ràng buộc và kiểm soát AI**

- Không chỉnh sửa mã nguồn.
- Không commit, không push.

**Ghi nhận thực tế.** Khi trả lời, Claude Code đã báo rằng node GitHub List có thể không có ô chọn branch, và đề xuất dùng node HTTP Request với `?ref=n8n-test` để chắc chắn đọc đúng branch.

---

## Lệnh 7A – So sánh main và n8n-test, đề xuất đưa lên production

**1. Mục đích sử dụng.** Sau khi thử nghiệm thành công trên `n8n-test`, đánh giá cách đưa tính năng lên `main` một cách an toàn.

**2. Bối cảnh và vấn đề.** Trên `n8n-test` đã có bài viết thật do n8n tạo (bài Long Thành). Cần biết khả năng xung đột với `main`, và cách xử lý bài thử nghiệm để không bị đăng trùng khi chuyển n8n sang production.

**3. Công cụ sử dụng.** Claude Code: `git fetch`, `git log`, `git diff`, `git merge-tree` (chỉ đọc).

**4. Nội dung prompt gốc**

````text
Hiện tại tôi đã kiểm thử thành công workflow n8n tự động đăng bài lên website HANS trên branch n8n-test.

n8n đã tạo file JSON trong src/data/news-posts/ và Vercel Preview đã hiển thị đúng bài viết trên trang chủ và trang chi tiết, bao gồm ảnh lấy từ Google Drive.

Bây giờ tôi muốn triển khai tính năng này lên branch main để sử dụng trên website chính thức.

Hãy thực hiện các việc sau:

1. Fetch dữ liệu mới nhất từ GitHub và kiểm tra sự khác biệt giữa main và n8n-test.
2. Xác định chính xác các file và commit liên quan đến tính năng tự động đăng bài từ n8n.
3. Kiểm tra các thay đổi mới của những thành viên khác trên main và nguy cơ xung đột.
4. Đề xuất phương án tích hợp tính năng vào main mà không làm mất hoặc ghi đè code của các thành viên khác.
5. Kiểm tra file JSON bài viết thử nghiệm đã được n8n tạo và đề xuất cách xử lý khi chuyển sang production để tránh đăng trùng.

Chỉ kiểm tra và báo cáo phương án trước. Chưa merge, commit, push hoặc thay đổi bất kỳ file nào cho đến khi tôi xác nhận.
````

**5. Kỹ thuật Prompt Engineering áp dụng**

- **Status Report as Context:** nêu kết quả đã kiểm chứng (Preview hiển thị đúng, ảnh Google Drive chạy được), để AI không phải kiểm tra lại những gì đã xác nhận.
- **Risk-focused Analysis:** các yêu cầu 3–5 tập trung vào rủi ro: xung đột, mất code của người khác, đăng trùng.
- **Plan-then-Execute:** "Chỉ kiểm tra và báo cáo phương án trước". Tách hẳn bước phân tích khỏi bước thực thi.

**6. Kết quả mong muốn.** Báo cáo khác biệt giữa hai branch, danh sách commit và file của tính năng, đánh giá xung đột, các phương án tích hợp kèm khuyến nghị, cách xử lý bài thử nghiệm.

**7. Ràng buộc và kiểm soát AI**

- Không merge, commit, push.
- Không thay đổi bất kỳ file nào cho tới khi được xác nhận.

**Ghi nhận thực tế.** Báo cáo đưa ra hai phương án: PR 1 (`n8n-test` → `main`, gồm cả bài Long Thành) và PR 2 (`Lys` → `main`, chỉ code). Báo cáo cũng phát hiện lỗi AI viết "Hồi Ấm" thay vì "Hơi Ấm" trong bài Long Thành.

---

## Lệnh 7B – Sửa bài Long Thành, kiểm thử và chuẩn bị Pull Request

**1. Mục đích sử dụng.** Thực hiện phương án PR 1: sửa lỗi nội dung, kiểm thử, push lên `n8n-test` và chuẩn bị nội dung Pull Request để người dùng tự tạo.

**2. Bối cảnh và vấn đề.** Bài Long Thành là thông báo thật cho sự kiện sắp diễn ra nhưng có lỗi tên CLB do AI sinh ra. Việc merge vào `main` phải do con người thực hiện qua Pull Request.

**3. Công cụ sử dụng.** Claude Code: sửa file JSON, kiểm tra ảnh Google Drive, chạy build, commit, push `n8n-test`, kiểm tra xung đột lần cuối.

**4. Nội dung prompt gốc**

````text
Tôi chọn phương án PR 1: n8n-test → main, bao gồm cả code tính năng và bài viết Long Thành.

Hãy thực hiện các công việc sau:

1. Sửa lỗi chính tả "Hồi Ấm Nhân Sinh" thành "Hơi Ấm Nhân Sinh" trong toàn bộ file JSON bài viết Long Thành.
2. Kiểm tra lại nội dung bài viết, cấu trúc JSON và link ảnh Google Drive. Không tự ý bổ sung thông tin ngoài nguồn gốc.
3. Chạy npm run build để đảm bảo website không phát sinh lỗi.
4. Commit và push bản sửa lên branch n8n-test.
5. Fetch lại main và kiểm tra nguy cơ xung đột lần cuối.
6. Cung cấp đường dẫn tạo Pull Request từ n8n-test vào main, kèm tiêu đề và mô tả PR để tôi tự tạo trên GitHub.

Không push trực tiếp lên main, không force push, không thay đổi code ngoài phạm vi cần thiết và không tự merge PR.

Hiện tại tôi muốn tiếp tục sử dụng Google Drive để lưu trữ ảnh, chưa chuyển sang phương án lưu ảnh trong repository.
````

**5. Kỹ thuật Prompt Engineering áp dụng**

- **Precise Edit Instruction:** chỉ ra chính xác chuỗi cần thay và chuỗi thay thế, cùng phạm vi ("toàn bộ file JSON bài viết Long Thành").
- **Content Fidelity Constraint:** "Không tự ý bổ sung thông tin ngoài nguồn gốc", cùng nguyên tắc grounding với prompt Gemini ở [01-ai-content-editor.md](01-ai-content-editor.md).
- **Human-in-the-loop for Irreversible Steps:** AI chỉ chuẩn bị link, tiêu đề và mô tả PR; con người tự tạo và merge PR.
- **Explicit Non-goal:** giữ Google Drive, chưa chuyển sang lưu ảnh trong repository. Điều này ngăn AI tự mở rộng phạm vi công việc.

**6. Kết quả mong muốn.** File JSON đã sửa đúng hai chỗ, build thành công, commit trên `n8n-test`, xác nhận không xung đột với `main`, cùng link, tiêu đề và mô tả PR.

**7. Ràng buộc và kiểm soát AI**

- Không push trực tiếp lên `main`, không force push.
- Không thay đổi code ngoài phạm vi cần thiết.
- Không tự merge PR.
- Không bổ sung thông tin ngoài nguồn gốc.

**Ghi nhận thực tế.** Đã sửa 2 chỗ (đoạn mở đầu và excerpt), commit `c23b368` lên `n8n-test`. `git merge-tree` với `main` không phát hiện xung đột.

---

## Phân tích tổng hợp

> Nhận xét của người biên soạn về các mẫu prompt lặp lại trong cả bộ lệnh.

### Mẫu cấu trúc chung

```text
[Xác nhận quyết định trước]  →  [Danh sách việc cần làm, đánh số]
→  [Ràng buộc / điều cấm]     →  [Quy tắc dừng và báo lại]  →  [Danh sách mục cần báo cáo]
```

### Các nhóm ràng buộc bảo vệ dữ liệu và Git xuất hiện trong bộ lệnh

| Nhóm | Ví dụ trong prompt gốc | Lệnh |
|---|---|---|
| Chỉ đọc / chưa thực thi | "Chỉ phân tích mã nguồn local, chưa chỉnh sửa code" · "Chỉ kiểm tra và báo cáo phương án trước" | 1, 6, 7A |
| Bảo toàn công việc của người khác | "Không làm mất các thay đổi khác của thành viên trong nhóm" · "Giữ nguyên toàn bộ các cập nhật của nhóm" | 3, 5, 7A |
| Bảo vệ lịch sử Git | "Không force push" · "không ghi đè lịch sử commit" | 3, 5, 7B |
| Bảo vệ production | "Không merge vào main" · "Không thay đổi domain hoặc cấu hình production trên Vercel" · "không tự merge PR" | 2, 3, 5, 7B |
| Bảo mật | "Không đưa API token vào mã nguồn" · "Không cần truy cập GitHub API" | 1, 3 |
| Dừng và báo cáo | "Nếu có xung đột Git hoặc lỗi khi push, hãy báo lại trước khi xử lý" · "Nếu có, hãy dừng và báo lại" | 3, 5 |
| Dữ liệu thử nghiệm | "Không giữ bài viết thử nghiệm trong bản triển khai chính thức" · "Không để lại dữ liệu bài viết test trong commit" | 2, 5 |

### Nhận xét

- **Mỗi lệnh chỉ mở thêm một mức quyền.** Phân tích → sửa local → commit/push branch phụ → chuẩn bị PR. Thao tác merge vào production luôn do con người làm.
- **Prompt sau sửa lỗi của câu trả lời trước.** Lệnh 2 chỉ ra cụ thể các điểm sai của Lệnh 1, kèm lý do. Đây là vòng phản hồi lặp (iterative refinement) thay vì viết lại yêu cầu từ đầu.
- **Quy tắc dừng đã thực sự có tác dụng.** Ở Lệnh 3, việc `n8n-test` đã tồn tại khiến Claude Code dừng lại hỏi thay vì force push. Từ đó mới có Lệnh 5 với phương án merge an toàn.

## Phần còn thiếu thông tin

- **Lệnh 1–7B:** đã có đủ nguyên văn, không thiếu nội dung prompt gốc.
- **Câu trả lời "A nhé"** (giữa Lệnh 4 và Lệnh 5) được ghi nhận là xác nhận lựa chọn, không chép như một prompt riêng.
- **Prompt tạo bộ tài liệu này** không nằm trong danh sách Lệnh 1–7B nên không được đưa vào.
- **Ngoài phạm vi:** các prompt nhóm dùng khi xây dựng giao diện website trước giai đoạn tích hợp n8n chưa được cung cấp cho người biên soạn, nên tài liệu này không có.
