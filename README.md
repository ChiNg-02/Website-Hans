# Hơi Ấm Nhân Sinh (HANS) — Website

Website cho CLB thiện nguyện Hơi Ấm Nhân Sinh. React + TypeScript + Vite + Tailwind CSS v4 +
React Router.

## Chạy dự án

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build production vào dist/
```

## Cấu trúc chính

- `src/types/activity.ts` — định nghĩa `Activity` và các `EngagementMode` (`volunteer`,
  `donate_money`, `donate_goods`).
- `src/data/activities.ts` — dữ liệu hoạt động. **Thêm hoạt động mới chỉ cần thêm một object
  vào mảng này** và khai báo `engagementModes` mà nó hỗ trợ — không cần sửa logic hiển thị.
- `src/components/engagement/EngagementCTA.tsx` — đọc `activity.engagementModes` và tự động
  render đúng các nút CTA (Đồng Hành / Ủng Hộ) cùng modal tương ứng (form tình nguyện viên,
  thông tin chuyển khoản, hoặc hướng dẫn ủng hộ hiện vật). Hoạt động không khai báo mode nào sẽ
  không hiển thị CTA nào.
- `src/pages/activities/ActivityListing.tsx` — hệ thống danh sách hoạt động **duy nhất**, được
  cả mục "Đồng hành cùng HANS" trên Header và mục "Dự án/Hoạt động nổi bật" trỏ tới (qua query
  param `?filter=featured`), cũng như section "Hoạt động sắp/đang diễn ra" trên trang chủ.
- `src/pages/activities/ActivityDetail.tsx` — trang chi tiết hoạt động, nơi `EngagementCTA`
  được render.

## Thêm một hoạt động mới

Thêm vào mảng `activities` trong `src/data/activities.ts`, chỉ khai báo những `engagementModes`
mà hoạt động đó thực sự hỗ trợ. Ví dụ hoạt động chỉ nhận tình nguyện viên:

```ts
{
  // ...các field khác
  engagementModes: [
    { type: "volunteer", roles: ["Hậu cần"] },
  ],
}
```

Trang chi tiết và các thẻ hoạt động sẽ tự động hiển thị đúng CTA tương ứng.

## Hệ thống tự động hóa tin tức (n8n)

Các bài trong mục **Tin tức** có thể được đăng tự động bằng **n8n**: bài Facebook được nhập vào
Google Sheet, AI (Gemini) viết lại thành bài báo, người phụ trách duyệt, sau đó n8n tạo file
`src/data/news-posts/<slug>.json` trong repo này và Vercel tự deploy.

Toàn bộ phần n8n nằm trong thư mục riêng [`n8n-automation/`](n8n-automation/), độc lập với mã
nguồn website và không ảnh hưởng tới việc build/deploy. Hướng dẫn chạy bằng Docker
(`START.bat` / `STOP.bat`), cấu hình credentials và chế độ **demo an toàn** (dữ liệu giả lập,
không đăng bài thật): xem [`n8n-automation/README.md`](n8n-automation/README.md).
