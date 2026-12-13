# LOCAL EDU AI+ — Nền tảng Giáo dục Địa phương TP Đà Nẵng (THPT Lớp 10, 11, 12) tích hợp AI & Bản đồ số

Nền tảng EdTech Full-stack tích hợp trí tuệ nhân tạo (**Google Gemini API + RAG chống ảo giác**), bản đồ di sản số 3 chế độ, 8 trò chơi tương tác và hệ thống quản lí học tập (LMS) chuyên biệt cho môn **Giáo dục địa phương thành phố Đà Nẵng cấp THPT (Lớp 10, 11, 12)**.

---

## 1. Cấu trúc mã nguồn & Tài liệu nộp thi (`Source Code & Docs`)

```text
local-edu-ai-plus/
├── index.html                           # Điểm vào HTML, phông chữ tiếng Việt (Be Vietnam Pro, Plus Jakarta Sans)
├── package.json                         # Khai báo thư viện, lệnh phát triển (dev) & triển khai (build / start)
├── server.ts                            # Máy chủ Express (43 REST API endpoints), RBAC, phục vụ Vite / dist/
├── vite.config.ts                       # Cấu hình Vite 8 & đóng gói tài nguyên hình ảnh tĩnh
├── tsconfig.json                        # Cấu hình TypeScript
├── .env.example                         # Mẫu biến môi trường (GEMINI_API_KEY, APP_URL, ADMIN_PASSCODE, TEACHER_INVITE_CODE)
├── server/
│   ├── db.ts                            # Khởi tạo SQLite WAL (better-sqlite3), 19 bảng dữ liệu & dữ liệu chuẩn
│   ├── auth.ts                          # Xác thực token, băm mật khẩu scrypt, phân quyền RBAC & giới hạn tần suất
│   ├── gemini.ts                        # Tích hợp Gemini API, mô hình dự phòng & RAG trích dẫn tài liệu
│   └── geminiHelpers.ts                 # Chuẩn hoá phản hồi AI và xử lí lỗi kết nối tiếng Việt
├── src/
│   ├── App.tsx                          # Điều hướng chính 8 phân hệ & 3 không gian (Học sinh – Giáo viên – Quản trị)
│   ├── index.css                        # Giao diện Tailwind CSS v4 & định dạng bản đồ Leaflet
│   ├── assets/images/                   # Kho ảnh tư liệu Đà Nẵng & 9 địa danh lịch sử – văn hoá
│   ├── types/edu.ts                     # Định nghĩa kiểu dữ liệu TypeScript cho toàn hệ thống
│   ├── data/
│   │   ├── curriculum.ts                # Hợp nhất 16 chủ đề, 33 bài học (Lớp 10·11·12) & 99 phân đoạn chỉ mục RAG
│   │   ├── topics1to3.ts                # Học liệu Lớp 11 (Chủ đề 1–3) bám sát trang PDF gốc
│   │   ├── topics4to6.ts                # Học liệu Lớp 11 (Chủ đề 4–6) bám sát trang PDF gốc
│   │   ├── grade10And12Curriculum.ts    # Học liệu chính thức Khối 10 & Khối 12
│   │   ├── questionBank.ts              # Ngân hàng 58 câu hỏi chuẩn (6 dạng, 4 mức độ nhận thức)
│   │   ├── gamesData.ts                 # Dữ liệu 8 trò chơi học tập tương tác
│   │   └── discoveryAndArchive.ts       # 9 địa danh bản đồ Đà Nẵng & 12 tư liệu số hoá
│   ├── utils/
│   │   ├── rag.ts                       # Thuật toán truy xuất ngữ cảnh tiếng Việt có/không dấu (Bigram + Anti-hallucination)
│   │   ├── quiz.ts                      # Bộ sinh đề kiểm tra, chấm điểm tự động & huy hiệu
│   │   ├── api.ts                       # Giao tiếp REST API phía trình duyệt
│   │   └── edu.test.ts                  # Bộ kiểm thử đơn vị (node:test – 9/9 PASS)
│   └── components/
│       ├── HeaderFooter.tsx             # Thanh điều hướng & chân trang
│       ├── AuthModal.tsx                # Đăng nhập / Đăng ký Học sinh / Đăng ký Giáo viên / Thiết lập Quản trị
│       ├── HomeView.tsx                 # Trang chủ tổng quan 3 khối lớp & 8 phân hệ
│       ├── StudentSpace.tsx             # Không gian Học sinh (học liệu, flashcard, mindmap, ghi chú)
│       ├── GamesHub.tsx                 # 8 trò chơi học tập tương tác
│       ├── AssessmentCenter.tsx         # Kiểm tra trực tuyến, bấm giờ & chấm tự luận gợi ý bằng AI
│       ├── DiscoveryAndArchive.tsx      # Bản đồ khám phá 3 chế độ (OSM, Vệ tinh, SVG) & Kho tư liệu
│       ├── LocalAiHub.tsx               # Trợ lý LOCAL AI & AI Voice tiếng Việt
│       ├── TeacherSpace.tsx             # Không gian Giáo viên (soạn giáo án 5512, slide, sinh câu hỏi, lớp học)
│       └── AdminSpace.tsx               # Không gian Quản trị (duyệt giáo viên/câu hỏi, lớp học, cấu hình AI, sao lưu)
├── public/assets/aistudio/              # Tệp PDF tài liệu gốc GDĐP Lớp 11 (70 trang)
└── docs/
    ├── HUONG_DAN_CAI_DAT_BO_CAI_DAT.md  # Hướng dẫn cài đặt & đóng gói bộ sản phẩm cho Ban giám khảo
    ├── SO_DO_THIET_KE.md                # Thuyết minh 4 sơ đồ thiết kế hệ thống
    ├── so_do_kien_truc_tong_the.png     # Ảnh sơ đồ kiến trúc 3 tầng (.png & .svg)
    ├── so_do_luong_du_lieu_rag_ai.png   # Ảnh sơ đồ luồng xử lý RAG + AI (.png & .svg)
    ├── so_do_csdl_19_bang.png           # Ảnh sơ đồ CSDL SQLite 19 bảng (.png & .svg)
    ├── so_do_phan_quyen_rbac.png        # Ảnh sơ đồ phân quyền 3 vai trò (.png & .svg)
    ├── DU_LIEU_MINH_CHUNG_VA_KIEM_THU.md# Số liệu xác thực & kết quả kiểm thử tự động
    └── TAI_LIEU_HUONG_DAN_SU_DUNG.md    # Tài liệu hướng dẫn sử dụng chi tiết theo từng vai trò
```

---

## 2. Yêu cầu môi trường & Bộ cài đặt / Triển khai

### Yêu cầu phần mềm
- **Node.js** phiên bản `>= 20.x` (khuyên dùng `Node.js 22 LTS`) và **npm** `>= 10.x`.
- Khoá **Gemini API Key** (tạo miễn phí tại Google AI Studio) cấu hình trong biến môi trường `GEMINI_API_KEY`.

### Các bước cài đặt và chạy cục bộ (Local)
```bash
# Bước 1: Giải nén mã nguồn và di chuyển vào thư mục dự án
cd local-edu-ai-plus

# Bước 2: Cài đặt đầy đủ các gói phụ thuộc
npm install

# Bước 3: Tạo tệp biến môi trường .env từ mẫu .env.example
cp .env.example .env
# Mở tệp .env và điền GEMINI_API_KEY="YOUR_API_KEY"
# (Tuỳ chọn) Đặt ADMIN_PASSCODE và TEACHER_INVITE_CODE nếu triển khai toàn trường

# Bước 4: Chạy ở chế độ phát triển (cổng 3000)
npm run dev
```
Sau khi chạy thành công, mở trình duyệt tại địa chỉ: `http://localhost:3000`.

### Đóng gói bộ triển khai sản phẩm (Production Build)
```bash
# Kiểm tra kiểu dữ liệu TypeScript và bộ kiểm thử tự động
npm run lint
npx tsx --test src/utils/edu.test.ts

# Đóng gói giao diện tĩnh vào thư mục dist/
npm run build

# Khởi chạy máy chủ sản phẩm (Full-stack Express + dist/)
npm start
```
Tệp triển khai sản phẩm sau lệnh `npm run build` gồm: thư mục `dist/` (HTML/CSS/JS tối ưu + tài sản ảnh/PDF), tệp máy chủ `server.ts`, thư mục `server/`, `package.json` và cơ sở dữ liệu SQLite tự động khởi tạo tại `workspace/local_edu_ai.db`.
