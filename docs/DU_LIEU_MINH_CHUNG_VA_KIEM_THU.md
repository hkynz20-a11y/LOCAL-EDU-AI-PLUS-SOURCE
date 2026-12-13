# DỮ LIỆU MINH CHỨNG KỸ THUẬT & KIỂM THỬ — LOCAL EDU AI+

Tài liệu này tổng hợp đầy đủ số liệu xác thực trực tiếp từ mã nguồn, cơ sở dữ liệu và kết quả chạy kiểm thử thực tế của hệ thống **LOCAL EDU AI+** phục vụ hồ sơ *Cuộc thi Khoa học Công nghệ, Đổi mới sáng tạo và Chuyển đổi số năm 2026*.

---

## 1. Dữ liệu Học liệu & Tài nguyên thực tế trong hệ thống

- **Chương trình Giáo dục địa phương THPT Đà Nẵng:** **16 chủ đề**, **33 bài học**
  - **Khối 10:** 5 chủ đề, 10 bài học (Vị trí địa lí phát triển KT; Tín ngưỡng và tôn giáo; Giá trị văn hoá truyền thống; Ngành nghề phổ biến; Đa dạng sinh học TP Đà Nẵng).
  - **Khối 11:** 6 chủ đề, 13 bài học — giữ nguyên tên, thứ tự và số trang PDF gốc 70 trang (Truyền thống yêu nước và cách mạng đất Quảng; Truyền thống hiếu học đất Quảng; Sơ lược văn học viết đất Quảng từ đầu TK XX đến 1945; Nghệ thuật Tuồng đất Quảng; Chính sách an sinh xã hội TP Đà Nẵng; Định hướng phát triển KT–XH TP Đà Nẵng).
  - **Khối 12:** 5 chủ đề, 10 bài học (Danh nhân lịch sử tiêu biểu Đất Quảng; Văn học viết từ 1945 đến nay; Văn nghệ sĩ tiêu biểu; Đô thị hoá ở Đà Nẵng; Lao động, việc làm & định hướng nghề nghiệp).
- **Kho ngữ liệu RAG chuẩn hoá (`SOURCE_PAGE_CHUNKS`):** **99 phân đoạn ngữ liệu** gắn khối lớp, bài học, từ khoá nhân vật/sự kiện và số trang gốc.
- **Ngân hàng câu hỏi chuẩn hoá (`OFFICIAL_QUESTION_BANK`):** **58 câu hỏi** (11 câu Lớp 10 · 37 câu Lớp 11 · 10 câu Lớp 12), gồm 6 dạng câu hỏi (*Trắc nghiệm 4 lựa chọn, Đúng/Sai, Điền khuyết, Trả lời ngắn, Tự luận ngắn, Tình huống thực tiễn*) theo 4 mức độ nhận thức (*Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao*).
- **Trò chơi học tập tương tác:** **8 trò chơi** (Vượt thử thách tri thức, Giải mã nhân vật lịch sử, Ô chữ kiến thức địa phương, Ghép cặp sự kiện – nhân vật, Khám phá nghệ thuật Tuồng, Đúng hay sai?, Vòng quay kiến thức, Đấu trường trắc nghiệm).
- **Bản đồ số Đà Nẵng & Kho tư liệu:** **9 địa danh** trên bản đồ 3 chế độ (Bản đồ phố OpenStreetMap, Ảnh vệ tinh Esri, Bản đồ Vector SVG tích hợp nội bộ) và **12 tư liệu lịch sử – văn hoá** có phóng to kiểm chứng.
- **Hệ thống Backend & Lưu trữ:** **43 REST API endpoints** trên Express + **19 bảng quan hệ** trong SQLite WAL (`local_edu_ai.db`).

---

## 2. Kết quả chạy Kiểm thử đơn vị tự động (Unit Tests)

- **Lệnh kiểm thử:** `npx --yes tsx --test src/utils/edu.test.ts`
- **Kết quả:** **9 / 9 bộ kiểm thử đạt (PASS 100%)**, 0 lỗi:
  1. `ok 1` — Bảo toàn đúng 6 chủ đề chính thức Lớp 11 theo thứ tự PDF gốc, không phát sinh chủ đề thứ 7.
  2. `ok 2` — Tích hợp liên thông chương trình Lớp 10 và Lớp 12 cùng Lớp 11 (đủ 16 chủ đề, 33 bài học).
  3. `ok 3` — Thuật toán RAG truy xuất đúng nguồn tài liệu và số trang PDF/tài liệu cho truy vấn Lớp 10, 11 và 12.
  4. `ok 4` — Ngân hàng câu hỏi phủ đủ 3 khối lớp và bộ lọc/chấm điểm thi chính xác.
  5. `ok 5` — Chuẩn hoá từ khoá tiếng Việt trong trò chơi ô chữ (có dấu và không dấu tương đương).
  6. `ok 6` — Bản đồ khám phá Đà Nẵng đủ 9 địa danh kèm ảnh và ghi chú di sản.
  7. `ok 7` — Ánh xạ lỗi Gemini 503 sang thông báo tiếng Việt thân thiện, không lộ JSON thô.
  8. `ok 8` — Chuẩn hoá cấu trúc Giáo án 5512 và dàn ý Slide AI cho giáo viên chỉnh sửa.
  9. `ok 9` — Hàm băm mật khẩu `scrypt` và so sánh passcode an toàn thời gian hoạt động chính xác.

---

## 3. Kiểm thử Biên dịch, Kiểu dữ liệu & Giao diện thực tế

- **Biên dịch sản phẩm (`npm run build` / Vite):** Thành công, 0 lỗi.
- **Kiểm tra kiểu dữ liệu TypeScript (`npm run lint` / `tsc --noEmit`):** Thành công, 0 lỗi.
- **Kiểm thử trình duyệt thực tế (`Playwright`):**
  - Màn hình máy tính (`1440×900`): Thanh điều hướng ngang hiển thị gọn 1 dòng, đầy đủ 8 phân hệ, 3 khối lớp, bản đồ 9 địa danh hiển thị đầy đủ không lỗi ảnh hay lỗi console.
  - Màn hình điện thoại (`390×844`): Menu thu gọn và hộp thoại Đăng nhập 3 thẻ (`Đăng nhập`, `Đăng ký Học sinh`, `Đăng ký Giáo viên`) hiển thị cân đối, không tràn màn hình ngang.
  - Luồng xác thực phân quyền: Kiểm tra thực tế tài khoản Giáo viên đăng ký không kèm mã mời bị chặn đăng nhập (`HTTP 403`) cho tới khi được Quản trị viên phê duyệt.
