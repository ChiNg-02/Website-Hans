#!/usr/bin/env node
/**
 * Tạo 2 workflow "sạch" để đưa lên GitHub từ file export gốc của n8n Cloud.
 *
 *   node scripts/build-workflows.mjs <duong-dan-file-export.json>
 *   (mặc định: ./Web.json — file này nằm trong .gitignore, KHÔNG commit)
 *
 * Kết quả:
 *   workflows/hans-news-automation.json  Workflow thật, đã gỡ thông tin nhạy cảm:
 *       - bỏ ID credentials (giữ tên để n8n gợi ý chọn lại)
 *       - thay ID Google Sheet thật bằng YOUR_GOOGLE_SHEET_ID
 *       - bỏ instanceId của n8n Cloud, gỡ credential "AI Gateway" chỉ có trên n8n Cloud
 *       - luôn ở trạng thái TẮT (active: false)
 *     Logic nghiệp vụ (các node, code, điều kiện, kết nối) giữ nguyên 100%.
 *
 *   workflows/hans-news-demo.json  Workflow DEMO an toàn: dữ liệu giả lập, không cần
 *     credentials, không ghi Google Sheet, không gọi AI, không đẩy file lên GitHub.
 *     Các node code nghiệp vụ được chép NGUYÊN VĂN từ workflow thật.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const input = resolve(process.argv[2] ?? join(ROOT, "Web.json"));
const src = JSON.parse(readFileSync(input, "utf8"));

const SHEET_PLACEHOLDER = "YOUR_GOOGLE_SHEET_ID";
const PROD_ID = "hansNewsProd0001";
const DEMO_ID = "hansNewsDemo0001";

const clone = (o) => JSON.parse(JSON.stringify(o));
const byName = (name) => {
  const n = src.nodes.find((x) => x.name === name);
  if (!n) throw new Error(`Không tìm thấy node "${name}" trong ${input}`);
  return clone(n);
};

// ---------- 1. Workflow thật (đã làm sạch) ----------
const prod = clone(src);
let realSheetIds = new Set();

for (const node of prod.nodes) {
  if (node.credentials) {
    for (const [type, cred] of Object.entries(node.credentials)) {
      if (cred.__aiGatewayManaged) {
        // Credential AI Gateway chỉ tồn tại trên n8n Cloud -> cần tạo Gemini API key riêng.
        node.credentials[type] = { name: "Google Gemini (PaLM) API account" };
      } else {
        node.credentials[type] = { name: cred.name };
      }
    }
  }
  const doc = node.parameters?.documentId;
  if (doc?.__rl) {
    realSheetIds.add(doc.value);
    node.parameters.documentId = { __rl: true, value: SHEET_PLACEHOLDER, mode: "id" };
  }
  const sheet = node.parameters?.sheetName;
  if (sheet?.__rl) {
    // gid=0 là trang tính đầu tiên — không nhạy cảm, chỉ bỏ URL đã cache.
    node.parameters.sheetName = { __rl: true, value: sheet.value, mode: "list", cachedResultName: sheet.cachedResultName };
  }
}

prod.id = PROD_ID;
prod.name = "HANS - Tự động tổng hợp & đăng tin tức";
prod.active = false;
prod.pinData = {};
delete prod.meta;
delete prod.versionId;
delete prod.shared;
prod.tags = [];

// Kiểm tra chắc chắn không còn ID Sheet thật hay instanceId.
const prodText = JSON.stringify(prod);
for (const id of [...realSheetIds, src.meta?.instanceId].filter(Boolean)) {
  if (prodText.includes(id)) throw new Error("Vẫn còn thông tin nhạy cảm trong workflow đã làm sạch!");
}
for (const n of src.nodes) {
  for (const cred of Object.values(n.credentials ?? {})) {
    if (cred.id && prodText.includes(cred.id)) throw new Error("Vẫn còn ID credential!");
  }
}

// ---------- 2. Workflow DEMO ----------
const DEMO_ROWS = `// DỮ LIỆU GIẢ LẬP — mô phỏng các dòng trong Google Sheet "Bài viết".
// Không có dữ liệu thật nào ở đây. Có thể sửa thoải mái để thử các trường hợp khác.
const rows = [
  {
    row_number: 2,
    Link_FB: 'https://www.facebook.com/demo.hans/posts/1000000000000001',
    Noi_dung_goc: 'DEMO: Sáng chủ nhật, CLB phát 150 suất cơm tại cổng bệnh viện A. Cảm ơn 20 tình nguyện viên!\\n=====\\nDEMO: Hôm nay đội bếp nấu 150 phần cơm gà gửi bà con nuôi bệnh.',
    Link_anh: 'https://picsum.photos/seed/hans-demo-1/1600/1200',
    Trang_thai: 'Moi'
  },
  {
    row_number: 3,
    Link_FB: 'https://www.facebook.com/demo.hans/posts/1000000000000002',
    Noi_dung_goc: 'DEMO: Trao 50 phần quà Trung thu cho các em nhỏ vùng cao.',
    Link_anh: 'https://picsum.photos/seed/hans-demo-2/1600/1200\\nhttps://picsum.photos/seed/hans-demo-3/1200/1600',
    Trang_thai: 'Da_duyet',
    Tieu_de_AI: '[DEMO] CLB trao 50 phần quà Trung thu cho trẻ em vùng cao',
    Noi_dung_AI: '<p>Đây là bài viết DEMO do workflow giả lập tạo ra để kiểm tra luồng xử lý, không phải tin thật.</p><p>Trong chuyến đi, các tình nguyện viên đã trao 50 phần quà gồm bánh, đèn lồng và sách vở cho các em nhỏ.</p><h2>Hoạt động chính</h2><ul><li>Trao quà Trung thu</li><li>Tổ chức trò chơi cho các em</li></ul><p>Chương trình kết thúc trong không khí vui tươi.</p>',
    Can_kiem_tra: '',
    Gio_duyet: '15/09/2026',
    Link_bai_dang: ''
  },
  {
    row_number: 4,
    Link_FB: 'https://www.facebook.com/demo.hans/posts/1000000000000003',
    Noi_dung_goc: 'DEMO: bài chỉ có ảnh Facebook (link hết hạn) — sẽ bị bỏ qua.',
    Link_anh: 'https://scontent.fbcdn.net/demo.jpg?oe=ABCDEF',
    Trang_thai: 'Da_duyet',
    Tieu_de_AI: '[DEMO] Bài thiếu ảnh ổn định',
    Noi_dung_AI: '<p>' + 'Nội dung demo đủ dài để vượt qua kiểm tra độ dài tối thiểu của workflow. '.repeat(4) + '</p>',
    Link_bai_dang: ''
  }
];
return rows.map(r => ({ json: r }));`;

const FAKE_AI = `// THAY CHO GEMINI trong bản demo: trả về kết quả có cùng cấu trúc với
// "Structured Output Parser" (title, content_html, can_kiem_tra) mà KHÔNG gọi API.
return $input.all().map(item => ({
  json: {
    row_number: item.json.row_number,
    output: {
      title: '[DEMO] Bài tổng hợp từ ' + item.json.total_sources + ' nguồn',
      content_html: '<p>(Nội dung AI giả lập)</p><pre>' + item.json.combined.slice(0, 300) + '</pre>',
      can_kiem_tra: ''
    },
    ghi_chu: 'Bản thật sẽ ghi vào Sheet: Trang_thai = Cho_duyet, Tieu_de_AI, Noi_dung_AI, Can_kiem_tra'
  }
}));`;

const FAKE_GITHUB_LIST = `// THAY CHO lời gọi GitHub API: giả lập danh sách file đã có trong
// src/data/news-posts (để workflow kiểm tra trùng bài). Không truy cập GitHub thật.
return [
  { json: { name: 'bai-demo-da-dang-truoc-0000001.json', path: 'src/data/news-posts/bai-demo-da-dang-truoc-0000001.json' } }
];`;

const PREVIEW = `// THAY CHO "Create a file" (đẩy lên GitHub -> Vercel deploy website).
// Bản demo CHỈ hiển thị nội dung file JSON sẽ được tạo, KHÔNG đẩy đi đâu cả.
return $input.all().map(item => ({
  json: {
    CHE_DO: 'DEMO - không đăng bài thật',
    se_tao_file: item.json.filePath,
    commit_message: item.json.commitMessage,
    link_du_kien: item.json.postUrl,
    bai_viet: JSON.parse(item.json.fileContent)
  }
}));`;

const SKIPPED = `return $input.all().map(i => ({ json: { bo_qua_dong: i.json.row_number, ly_do: i.json.skipReason } }));`;

const code = (id, name, jsCode, position) => ({
  parameters: { jsCode },
  type: "n8n-nodes-base.code",
  typeVersion: 2,
  position,
  id,
  name,
});
const sticky = (id, name, content, position, width, height, color) => ({
  parameters: { content, width, height, color },
  type: "n8n-nodes-base.stickyNote",
  typeVersion: 1,
  position,
  id,
  name,
});

// Node nghiệp vụ chép nguyên văn từ workflow thật (giữ nguyên tên vì code tham chiếu theo tên).
const filter = byName("Filter");
const pick = byName("Code in JavaScript");
const pickApproved = byName("Code in JavaScript1");
const normalize = byName("Chuẩn hóa bài viết");
const ready = byName("Kiểm tra bài đủ điều kiện");
filter.position = [460, 0];
pick.position = [680, 0];
pickApproved.position = [460, 400];
normalize.position = [900, 400];
ready.position = [1120, 400];

const demo = {
  id: DEMO_ID,
  name: "HANS - DEMO an toàn (dữ liệu giả lập)",
  active: false,
  nodes: [
    sticky("d0000000-0000-4000-8000-000000000001", "Hướng dẫn",
      "## DEMO an toàn — không cần cấu hình\nBấm **Execute workflow** để chạy.\n\n- Dữ liệu là giả lập (không đọc Google Sheet thật)\n- Không gọi AI, không ghi Sheet, không đẩy GitHub, không deploy website\n- Node màu xanh lá là code nghiệp vụ **chép nguyên văn** từ workflow thật\n\nBấm vào từng node để xem dữ liệu vào/ra.",
      [-260, -300], 520, 260, 4),
    sticky("d0000000-0000-4000-8000-000000000002", "Luồng 1",
      "### Luồng 1: Bài mới (Moi) -> AI tổng hợp\nBản thật: Gemini viết bài rồi ghi lại vào Sheet với trạng thái **Cho_duyet**.",
      [420, -200], 700, 160, 5),
    sticky("d0000000-0000-4000-8000-000000000003", "Luồng 2",
      "### Luồng 2: Bài đã duyệt (Da_duyet) -> chuẩn hóa -> đăng\nBản thật: tạo file JSON trong repo website trên GitHub, Vercel tự deploy, rồi cập nhật Sheet **Da_dang**.",
      [420, 220], 1100, 160, 5),
    {
      parameters: {},
      type: "n8n-nodes-base.manualTrigger",
      typeVersion: 1,
      position: [0, 200],
      id: "d0000000-0000-4000-8000-000000000010",
      name: "Bấm để chạy demo",
    },
    code("d0000000-0000-4000-8000-000000000011", "Dữ liệu Sheet giả lập", DEMO_ROWS, [220, 200]),
    filter,
    pick,
    code("d0000000-0000-4000-8000-000000000012", "AI giả lập (thay Gemini)", FAKE_AI, [900, 0]),
    code("d0000000-0000-4000-8000-000000000013", "Danh sách bài đã đăng", FAKE_GITHUB_LIST, [680, 400]),
    pickApproved,
    normalize,
    ready,
    code("d0000000-0000-4000-8000-000000000014", "Xem trước bài sẽ đăng (DEMO)", PREVIEW, [1340, 320]),
    code("d0000000-0000-4000-8000-000000000015", "Bài bị bỏ qua", SKIPPED, [1340, 500]),
  ],
  connections: {
    "Bấm để chạy demo": { main: [[{ node: "Dữ liệu Sheet giả lập", type: "main", index: 0 }]] },
    "Dữ liệu Sheet giả lập": {
      main: [[
        { node: "Filter", type: "main", index: 0 },
        { node: "Code in JavaScript1", type: "main", index: 0 },
      ]],
    },
    Filter: { main: [[{ node: "Code in JavaScript", type: "main", index: 0 }]] },
    "Code in JavaScript": { main: [[{ node: "AI giả lập (thay Gemini)", type: "main", index: 0 }]] },
    "Code in JavaScript1": { main: [[{ node: "Danh sách bài đã đăng", type: "main", index: 0 }]] },
    "Danh sách bài đã đăng": { main: [[{ node: "Chuẩn hóa bài viết", type: "main", index: 0 }]] },
    "Chuẩn hóa bài viết": { main: [[{ node: "Kiểm tra bài đủ điều kiện", type: "main", index: 0 }]] },
    "Kiểm tra bài đủ điều kiện": {
      main: [
        [{ node: "Xem trước bài sẽ đăng (DEMO)", type: "main", index: 0 }],
        [{ node: "Bài bị bỏ qua", type: "main", index: 0 }],
      ],
    },
  },
  settings: { executionOrder: "v1" },
  pinData: {},
  tags: [],
};

mkdirSync(join(ROOT, "workflows"), { recursive: true });
writeFileSync(join(ROOT, "workflows", "hans-news-automation.json"), JSON.stringify(prod, null, 2) + "\n");
writeFileSync(join(ROOT, "workflows", "hans-news-demo.json"), JSON.stringify(demo, null, 2) + "\n");
console.log("Đã tạo workflows/hans-news-automation.json và workflows/hans-news-demo.json");
