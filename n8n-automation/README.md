# HANS — Hệ thống tự động hóa tin tức bằng n8n

Thư mục này chứa toàn bộ phần **tự động hóa truyền thông** của website Hơi Ấm Nhân Sinh (HANS).
Nó **độc lập với website**: website (React + Vite, deploy trên Vercel) không đọc gì trong thư mục
này, và việc build website không bị ảnh hưởng.

> **Muốn xem nhanh?** Cài Docker Desktop → bấm đúp `START.bat` → tạo tài khoản quản trị →
> mở workflow **"HANS - DEMO an toàn (dữ liệu giả lập)"** → bấm **Execute workflow**.
> Không cần API key, không ảnh hưởng website thật.

---

## 1. Hệ thống làm gì?

Quy trình đăng tin: ban truyền thông dán bài Facebook vào Google Sheet, **AI viết lại thành bài
báo**, con người **duyệt**, sau đó n8n **tự đăng lên website**.

```
 Google Sheet "Bài viết"                         Repo GitHub website            Vercel
 ┌──────────────────────┐   Luồng 1 (AI)         ┌──────────────────────┐      ┌─────────────┐
 │ Trang_thai = Moi     │ ──Gemini viết bài──►   │                      │      │             │
 │ Trang_thai=Cho_duyet │ ◄─ghi tiêu đề/nội dung │                      │      │             │
 │   (người duyệt sửa   │                        │                      │      │             │
 │    thành Da_duyet)   │   Luồng 2 (đăng bài)   │ src/data/news-posts/ │ auto │ /tin-tuc/.. │
 │ Trang_thai=Da_duyet  │ ──tạo file JSON──────► │   <slug>.json        │ ───► │ trên website│
 │ Trang_thai=Da_dang   │ ◄─kiểm tra web OK──────│                      │deploy│             │
 │ (hoặc Cho_deploy)    │   Luồng 3 (kiểm tra    │                      │      │             │
 │                      │    lại bài chờ deploy) │                      │      │             │
 └──────────────────────┘                        └──────────────────────┘      └─────────────┘
```

| Luồng | Kích hoạt | Các bước chính |
|---|---|---|
| **1. AI tổng hợp bài** | Schedule Trigger | Đọc Sheet → lọc dòng `Moi` → lấy dòng mới nhất, gộp nhiều nguồn Facebook → **Gemini** viết bài theo prompt biên tập (không bịa số liệu, ghi chỗ mâu thuẫn vào `Can_kiem_tra`) → Structured Output Parser → ghi lại Sheet, trạng thái `Cho_duyet` |
| **2. Đăng bài đã duyệt** | Schedule Trigger1 | Đọc dòng `Da_duyet` → lấy danh sách bài đã có trên GitHub (chống trùng) → **Chuẩn hóa bài viết** (HTML → khối nội dung lead/heading/list/gallery, slug, ảnh ổn định, chống trùng nguồn, tối đa 1 bài/lượt) → tạo file JSON trong repo website → chờ Vercel 2 phút → kiểm tra trang bài viết + trạng thái commit → `Da_dang` hoặc `Cho_deploy` |
| **3. Kiểm tra lại bài chờ deploy** | Schedule Trigger2 | Đọc dòng `Cho_deploy` → kiểm tra trạng thái deploy và trang bài viết → nếu OK cập nhật `Da_dang` |

Các cơ chế an toàn có sẵn trong code: bắt buộc qua bước người duyệt; bỏ qua bài thiếu tiêu
đề, nội dung quá ngắn, còn placeholder (`{{ }}`, `TODO`, `[chèn…]`); bỏ ảnh Facebook có link hết
hạn; chống đăng trùng bằng mã nguồn bài (`sourceId`); dừng hẳn nếu không đọc được danh sách
file trên GitHub.

## 2. Công nghệ

| Thành phần | Vai trò |
|---|---|
| **n8n Community Edition 2.49.9** (miễn phí, tự host) | Chạy workflow |
| **Docker Desktop + Docker Compose** | Đóng gói n8n, chạy giống nhau trên mọi máy |
| **SQLite** (trong volume Docker `hans_n8n_data`) | Lưu tài khoản, workflow, credentials (đã mã hóa), lịch sử chạy |
| **Google Sheets** | "Bảng điều khiển" nhập bài và duyệt bài |
| **Google Gemini** (qua node LangChain của n8n) | Viết lại bài từ nhiều nguồn |
| **GitHub API** | Tạo file bài viết trong repo website |
| **Vercel** | Tự deploy website khi repo có commit mới (n8n không gọi Vercel trực tiếp) |

## 3. Cấu trúc thư mục

```
n8n-automation/
├── START.bat / STOP.bat           Bấm đúp để bật / tắt n8n (Windows)
├── docker-compose.yml             Cấu hình n8n: cổng 5679, múi giờ VN, tự khởi động lại, volume riêng
├── .env.example                   Mẫu cấu hình (START.bat tự tạo .env)
├── workflows/
│   ├── hans-news-automation.json  Workflow THẬT (đã gỡ thông tin nhạy cảm, đang TẮT)
│   └── hans-news-demo.json        Workflow DEMO an toàn, dữ liệu giả lập
├── demo/mau-google-sheet.csv      Mẫu cột Google Sheet để tự tạo Sheet thử nghiệm
└── scripts/build-workflows.mjs    Script làm sạch file export n8n → tạo 2 file workflow ở trên
```

Tên riêng để không đụng hệ thống khác: project Docker `hans-n8n`, container `hans-n8n`,
volume `hans_n8n_data`, cổng `5679` (chỉ mở cho máy cá nhân, `127.0.0.1`).

## 4. Cài đặt môi trường

1. Cài **Docker Desktop** (miễn phí cho cá nhân/học tập): <https://www.docker.com/products/docker-desktop/>
   — chọn cài đặt mặc định, khởi động lại máy nếu được yêu cầu.
2. Mở Docker Desktop một lần và chờ biểu tượng cá voi báo *Engine running*.

Không cần cài Node.js hay n8n riêng.

## 5. Khởi động và chạy

| Việc | Cách làm |
|---|---|
| Bật n8n | Bấm đúp **`START.bat`**. Lần đầu tải image n8n (~vài trăm MB), sau đó trình duyệt tự mở <http://localhost:5679> |
| Lần đầu vào | Tạo tài khoản **Owner** (email + mật khẩu, chỉ lưu trên máy này) |
| Tắt n8n | Bấm đúp **`STOP.bat`**. Dữ liệu vẫn được giữ |
| Xem log khi lỗi | `docker compose logs hans-n8n` (chạy trong thư mục này) |
| Xóa sạch làm lại từ đầu | `docker compose down -v` (**mất** tài khoản, credentials, lịch sử) |

Ở lần khởi động đầu tiên, container `hans-n8n-import` tự import 2 workflow vào n8n, sau đó các
lần sau bỏ qua (không ghi đè chỉnh sửa của bạn). Workflow được import ở trạng thái **TẮT**:
Schedule Trigger **không tự chạy** cho đến khi bạn cấu hình xong và bật công tắc *Active*.

Lệnh tương đương không dùng .bat (macOS/Linux): `docker compose up -d` / `docker compose down`.

## 6. Chạy thử an toàn (DEMO) — dành cho giảng viên

1. Mở workflow **HANS - DEMO an toàn (dữ liệu giả lập)**.
2. Bấm **Execute workflow**.
3. Bấm vào từng node để xem dữ liệu vào/ra:
   - **Dữ liệu Sheet giả lập**: 3 dòng mẫu (1 bài `Moi`, 1 bài `Da_duyet` hợp lệ, 1 bài `Da_duyet` chỉ có ảnh Facebook hết hạn).
   - **AI giả lập (thay Gemini)**: kết quả có cùng cấu trúc với AI thật.
   - **Chuẩn hóa bài viết**: code nghiệp vụ **chép nguyên văn** từ workflow thật.
   - **Xem trước bài sẽ đăng (DEMO)**: nội dung file JSON *sẽ* được tạo trên website, nhưng **không đẩy đi đâu**.
   - **Bài bị bỏ qua**: dòng bị loại kèm lý do (ví dụ *Chưa có ảnh HTTPS ổn định*).

Bản demo không dùng credentials, không ghi Google Sheet, không gọi AI, không chạm GitHub/Vercel.

## 7. Cấu hình Credentials cho workflow thật

Mở workflow **HANS - Tự động tổng hợp & đăng tin tức**. Các node có dấu ⚠ cần chọn credential.
Tạo credential tại menu **Overview → Credentials → Create credential**.

### 7.1 Google Sheets (OAuth2)
1. Vào <https://console.cloud.google.com/> → tạo project (miễn phí, không cần bật thanh toán) →
   *APIs & Services* → bật **Google Sheets API** và **Google Drive API**.
2. *OAuth consent screen* → External → thêm email của bạn vào *Test users*.
3. *Credentials* → *Create OAuth client ID* → loại **Web application** → *Authorized redirect URI*:
   `http://localhost:5679/rest/oauth2-credential/callback`
4. Trong n8n tạo credential **Google Sheets OAuth2 API**, dán Client ID / Client Secret → **Sign in with Google**.
5. Ở 6 node Google Sheets: chọn credential vừa tạo, và ở ô **Document** chọn Sheet của bạn
   (thay cho `YOUR_GOOGLE_SHEET_ID`). Sheet cần đúng các cột như `demo/mau-google-sheet.csv`.

### 7.2 Google Gemini
Workflow gốc dùng "AI credits" có sẵn của n8n Cloud — bản tự host **không có**, cần API key riêng:
1. Lấy key miễn phí tại <https://aistudio.google.com/apikey>.
2. Tạo credential **Google Gemini(PaLM) Api** → dán key → chọn ở node *Google Gemini Chat Model*.

### 7.3 GitHub
1. <https://github.com/settings/personal-access-tokens/new> → **Fine-grained token**.
2. *Repository access*: **Only select repositories** → chỉ chọn repo website.
3. *Permissions → Contents*: **Read and write**; *Commit statuses*: **Read-only**. Đặt hạn dùng.
4. Tạo credential **GitHub API** → dán token → chọn ở node *Create a file* và 3 node HTTP Request
   có xác thực GitHub.

### 7.4 Vercel
Không cần credential. Vercel đã kết nối với repo GitHub và tự deploy mỗi khi có commit mới
(từ n8n hoặc từ người).

> **Bảo mật:** credentials được n8n mã hóa và chỉ lưu trong volume Docker trên máy bạn.
> Không bao giờ dán key/token vào file workflow, `.env.example` hay commit lên GitHub.

## 8. Chạy thử workflow thật một cách an toàn

Workflow thật **ghi vào Google Sheet và tạo commit trên repo website (→ Vercel deploy)**. Trước
khi bật:

1. Dùng **Google Sheet thử nghiệm riêng** (tạo từ `demo/mau-google-sheet.csv`), không dùng Sheet thật.
2. Muốn thử Luồng 2 mà không đụng website: tạm sửa node *Create a file* và các URL GitHub trỏ sang
   một **repo GitHub thử nghiệm riêng** (fork hoặc repo trống có thư mục `src/data/news-posts`).
3. Chạy tay từng luồng bằng nút **Execute step / Execute workflow** thay vì bật *Active*.
4. Chỉ bật **Active** khi đã kiểm tra xong, và chỉ trên **một** máy/n8n (tránh hai nơi cùng đăng).

## 9. Các điểm cần lưu ý trong workflow gốc

Khi đóng gói, logic nghiệp vụ được **giữ nguyên**, kể cả những điểm dưới đây (phát hiện khi
phân tích, nên xem lại trước khi dùng thật):

| Vị trí | Hiện trạng | Ảnh hưởng |
|---|---|---|
| Node *Xác nhận triển khai lại thành công* (Luồng 3) | So sánh `state` với `"\tsuccess"` (có ký tự Tab ở đầu) | Điều kiện không bao giờ đúng → Luồng 3 không chuyển bài sang `Da_dang` |
| Node *Lấy bài chờ triển khai* (Luồng 3) | Lọc `Trang_thai` = `"Cho_deploy "` (thừa dấu cách) trong khi Luồng 2 ghi `"Cho_deploy"` | Có thể không tìm thấy bài nào |
| Node *Cập nhật trạng thái chờ triển khai* | Giá trị `Commit_SHA`, `Link_cho_deploy` có dấu cách thừa ở cuối | Link lưu trong Sheet có dấu cách thừa |
| Luồng 3 | Kiểm tra trạng thái commit mới nhất của `main`, không phải commit của bài | Có thể xác nhận nhầm |
| 3 Schedule Trigger | Chu kỳ theo phút | Nên đặt 5–15 phút khi chạy thật để tiết kiệm quota Gemini/GitHub |

## 10. Cập nhật workflow từ n8n Cloud

Khi sửa workflow trên n8n và export ra file mới (ví dụ `Web.json`, file này **không** được commit):

```bash
node scripts/build-workflows.mjs Web.json
```

Script tạo lại 2 file trong `workflows/` và **báo lỗi nếu còn sót** ID Google Sheet, ID credential
hoặc instanceId. Để n8n đang chạy nhận bản mới: import tay qua menu **Workflow → Import from File**.

## 11. Triển khai Cloud

**Trạng thái hiện tại:** chưa triển khai Cloud. Hệ thống chạy Local bằng Docker theo hướng dẫn trên.
