# BỘ CÀI ĐẶT & HƯỚNG DẪN TRIỂN KHAI — LOCAL EDU AI+

Tài liệu này hướng dẫn cách sử dụng trực tiếp phiên bản trực tuyến và cách cài đặt, chạy bộ mã nguồn **LOCAL EDU AI+** trên máy tính cá nhân phục vụ kiểm tra sản phẩm dự thi.

---

## PHẦN A: TRUY CẬP NGAY KHÔNG CẦN CÀI ĐẶT (KHUYÊN DÙNG CHO BAN GIÁM KHẢO)

Hệ thống đã được đóng gói và vận hành đầy đủ trên nền tảng đám mây với dữ liệu thật (16 chủ đề, 33 bài học Lớp 10–11–12, 58 câu hỏi chuẩn hoá, 8 trò chơi, bản đồ 9 địa danh và Trợ lý AI):

- **Đường dẫn sử dụng sản phẩm:** dùng **Shared App URL** của dự án trên Google AI Studio.
- **Tài khoản trải nghiệm nhanh (nút Demo 1 chạm trong hộp thoại Đăng nhập):**
  - `[DEMO] Học sinh 11` — trải nghiệm học tập, thi thử, bản đồ, trò chơi, hỏi đáp AI.
  - `[DEMO] Giáo viên` — trải nghiệm soạn giáo án 5512, tạo Slide AI, sinh câu hỏi AI, lớp học trực tiếp.
  - Ngoài ra hỗ trợ **Tự đăng ký Học sinh**, **Tự đăng ký Giáo viên** (nhập mã mời hoặc gửi chờ Quản trị duyệt) và **Không gian Quản trị viên**.

---

## PHẦN B: BỘ CÀI ĐẶT CHẠY CỤC BỘ (OFFLINE / LOCALHOST)

### 1. Thành phần trong gói cài đặt (tải file `.zip` từ dự án)
Khi tải dự án về máy và giải nén, bộ cài đặt bao gồm:
- `package.json`, `package-lock.json` / `bun.lock`: khai báo toàn bộ thư viện Frontend và Backend.
- `server.ts` và thư mục `server/`: máy chủ Node.js + Express + SQLite (`better-sqlite3`) + Google Gemini Proxy.
- `src/` và `public/`: giao diện React 19, kho học liệu Lớp 10–11–12, bản đồ số và tệp PDF gốc 70 trang.
- `.env.example`: tệp mẫu cấu hình biến môi trường bảo mật.
- `docs/`: bộ sơ đồ thiết kế (`.png` + `.svg`), tài liệu hướng dẫn sử dụng và minh chứng kiểm thử.

### 2. Yêu cầu hệ thống tối thiểu
- Hệ điều hành: **Windows 10/11**, **macOS**, hoặc **Linux**.
- **Node.js** phiên bản **20 LTS** trở lên (khuyên dùng **Node.js 22 LTS**, tải tại `https://nodejs.org`).
- Kết nối Internet (chỉ cần khi gọi **Gemini API** hoặc tải lớp nền bản đồ OpenStreetMap/Esri; các học liệu, câu hỏi, trò chơi và bản đồ Vector SVG vẫn hoạt động khi ngoại tuyến).
- **Gemini API Key** (tạo tại `https://aistudio.google.com/apikey`).

### 3. Các bước cài đặt trên Windows / macOS / Linux

**Bước 1 — Giải nén gói cài đặt**
Giải nén tệp `.zip` của dự án vào một thư mục trên máy (ví dụ: `D:\LOCAL-EDU-AI-PLUS`).

**Bước 2 — Mở Terminal / Command Prompt tại thư mục dự án**
- Trên Windows: mở thư mục vừa giải nén → gõ `cmd` vào thanh địa chỉ thư mục rồi nhấn `Enter`.
- Trên macOS / Linux: mở Terminal và chạy `cd /duong/dan/toi/thu-muc-du-an`.

**Bước 3 — Cài đặt các gói thư viện**
```bash
npm install
```
*(Hệ thống tự động tải và biên dịch thư viện `react`, `express`, `better-sqlite3`, `@google/genai`, `leaflet`, `vite`...)*

**Bước 4 — Cấu hình biến môi trường (`.env`)**
- Trên Windows: `copy .env.example .env`
- Trên macOS / Linux: `cp .env.example .env`
- Mở tệp `.env` bằng Notepad / VS Code và điền khoá API của bạn:
```env
GEMINI_API_KEY="DAN_KHOA_GEMINI_API_CUA_BAN_VAO_DAY"
APP_URL="http://localhost:3000"
ADMIN_PASSCODE="123456"
TEACHER_INVITE_CODE="GV-LHP-2026"
```
*(Trong đó: `ADMIN_PASSCODE` là mã khôi phục Quản trị viên; `TEACHER_INVITE_CODE` là mã mời kích hoạt ngay tài khoản Giáo viên).*

**Bước 5 — Khởi chạy hệ thống**
- **Cách 1 (Chế độ phát triển nhanh):**
```bash
npm run dev
```
- **Cách 2 (Đóng gói bản sản phẩm hoàn chỉnh để vận hành ổn định):**
```bash
npm run build
npm start
```

**Bước 6 — Truy cập ứng dụng**
Mở trình duyệt Chrome / Edge tại địa chỉ: **`http://localhost:3000`**

---

## PHẦN C: KIỂM TRA TÌNH TRẠNG BỘ CÀI ĐẶT

Để xác minh toàn bộ hệ thống hoạt động chính xác trước khi trình diễn/chấm thi, chạy 2 lệnh sau:

```bash
# 1. Kiểm tra tính đúng đắn của kiểu dữ liệu TypeScript
npm run lint

# 2. Chạy 9 bộ kiểm thử tự động (chương trình 3 khối, RAG, chấm thi, bảo mật)
npx tsx --test src/utils/edu.test.ts
```

Kết quả mong đợi: **`# tests 9`, `# pass 9`, `# fail 0`**. Cơ sở dữ liệu SQLite sẽ tự động khởi tạo tại `workspace/local_edu_ai.db` trong lần chạy đầu tiên mà không cần cài đặt thêm phần mềm quản trị CSDL rời nào khác.
