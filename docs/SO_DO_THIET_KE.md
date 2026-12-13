# SƠ ĐỒ THIẾT KẾ HỆ THỐNG — LOCAL EDU AI+

Các sơ đồ trực quan đã được xuất sẵn thành ảnh **`.png`** (chèn trực tiếp vào Word/PowerPoint) và file vector **`.svg`** ngay trong thư mục `docs/`:
- `docs/so_do_kien_truc_tong_the.png` (`.svg`) — Kiến trúc tổng thể 3 tầng
- `docs/so_do_luong_du_lieu_rag_ai.png` (`.svg`) — Luồng dữ liệu RAG & AI chống ảo giác
- `docs/so_do_csdl_19_bang.png` (`.svg`) — Cơ sở dữ liệu quan hệ SQLite (19 bảng)
- `docs/so_do_phan_quyen_rbac.png` (`.svg`) — Phân quyền & luồng đăng ký – kiểm duyệt 3 vai trò

---

## 1. Sơ đồ kiến trúc tổng thể 3 tầng (System Architecture)

```text
+-----------------------------------------------------------------------------+
|                    TẦNG 1: GIAO DIỆN NGƯỜI DÙNG (FRONTEND SPA)              |
|  React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Leaflet + Web Speech    |
|                                                                             |
|  [Trang chủ & 3 Khối 10·11·12]  [8 Phân hệ học tập]  [8 Trò chơi & Thi]     |
|  [Bản đồ 9 địa danh & Tư liệu]  [LOCAL AI & Voice]   [GV AI]   [Quản trị]   |
+--------------------------------------+--------------------------------------+
                                       | HTTP / JSON REST API (Bearer Token)
                                       v
+-----------------------------------------------------------------------------+
|            TẦNG 2: MÁY CHỦ ỨNG DỤNG & BẢO MẬT (BACKEND - 43 API)            |
|                        Node.js + Express.js (server.ts)                     |
|                                                                             |
|  - Xác thực Token & Băm mật khẩu scrypt + Salt (server/auth.ts)             |
|  - Phân quyền RBAC: student | teacher | admin + Duyệt tài khoản Giáo viên   |
|  - Giới hạn tần suất gọi API (Rate Limiter) & bảo vệ ADMIN_PASSCODE         |
|  - Bộ máy Truy xuất Ngữ cảnh tiếng Việt RAG 99 phân đoạn (src/utils/rag.ts) |
+-----------------------+-----------------------------------+-----------------+
                        |                                   |
                        v                                   v
+---------------------------------------+   +---------------------------------+
|      TẦNG 3A: CSDL SQLITE WAL         |   |  TẦNG 3B: GOOGLE GEMINI API     |
|     better-sqlite3 (19 bảng)          |   |    (@google/genai Proxy)        |
|                                       |   |                                 |
|  - users, roles, classes, enrollments |   |  - Chính: gemini-4-hydrogen     |
|  - topics, lessons, questions, options|   |  - Dự phòng: gemini-3.1-flash-  |
|  - exams, exam_attempts, game_scores  |   |    lite (tự động chuyển khi     |
|  - learning_progress, user_notes      |   |    lỗi 503 / timeout / 429)     |
|  - ai_conversations, ai_usage         |   |  - JSON Schema cho Giáo án 5512 |
|  - teaching_activities, classroom_*   |   |    Slide AI & Sinh câu hỏi      |
|  - system_settings + Sao lưu JSON     |   |  - Ràng buộc A–B–C chống bịa    |
+---------------------------------------+   +---------------------------------+
```

---

## 2. Sơ đồ luồng dữ liệu Trợ lý LOCAL AI & Cơ chế RAG chống ảo giác

```text
[1. Câu hỏi Chat / Giọng nói hoặc Yêu cầu Giáo án / Slide]
        │
        ▼
[2. Chuẩn hoá tiếng Việt: có dấu + không dấu, lọc stopwords, ghép Bigram]
        │
        ▼
[3. Chấm điểm 99 phân đoạn học liệu chuẩn (Lớp 10, 11, 12)]
        │
        ├──► Score < 10 (Ngoài kho tài liệu GDĐP TP Đà Nẵng):
        │       Chặn suy diễn (Anti-Hallucination) & thông báo minh bạch cho người dùng
        │
        └──► Score >= 10 (Đạt ngưỡng tin cậy):
                [5. Đóng gói Top 4–5 đoạn + Số trang tài liệu/PDF + System Instruction]
                        │
                        ▼
                [6. Gọi Google Gemini API qua Server Proxy (Timeout 15s + Fallback)]
                        │
                        ▼
                [7. Trả về kết quả tách 3 tầng rõ ràng:]
                      A. Kiến thức chính thức (bám sát tài liệu gốc + nút nhảy tới trang)
                      B. Kiến thức mở rộng tham khảo
                      C. Liên hệ thực tiễn Đà Nẵng (hoặc bản nháp chờ GV duyệt)
                        │
                        ▼
                [8. Lưu vết ai_conversations, nhật ký ai_usage & câu hỏi pending]
```

---

## 3. Sơ đồ phân quyền & Luồng kiểm duyệt 3 vai trò (RBAC)

```text
                             [Hệ thống LOCAL EDU AI+]
                                        │
        ┌───────────────────────────────┼───────────────────────────────┐
        ▼                               ▼                               ▼
[HỌC SINH THPT (student)]    [GIÁO VIÊN THPT (teacher)]      [QUẢN TRỊ VIÊN (admin)]
- Tự đăng ký theo mã lớp     - 2 cách tạo tài khoản:         - Đăng nhập bảo mật /
  (hoặc nút Demo 1 chạm)       1) Nhập Mã mời → active ngay    ADMIN_PASSCODE khôi phục
- Học 16 chủ đề – 33 bài       2) Không có mã → pending      - Phê duyệt / từ chối GV
- Hỏi đáp LOCAL AI & Voice     (chờ Quản trị viên duyệt)       đăng ký mới
- Làm đề 58+ câu & Tự luận   - Tạo/sửa Giáo án 5512 bằng AI  - Cấp Mã mời Giáo viên
- Chơi 8 trò chơi & Lưu điểm - Tạo & trình chiếu Slide AI    - Quản lý Lớp 10·11·12
- Bản đồ 9 địa danh & PDF    - Sinh câu hỏi (pending → duyệt)- Duyệt học liệu & ngân hàng
- Tham gia Lớp học trực tiếp - Mở lớp trực tiếp & Giao đề    - Cấu hình AI & Sao lưu JSON
```

---

## 4. Mô hình thực thể dữ liệu (SQLite WAL — 19 bảng)

| Nhóm dữ liệu | Số bảng | Tên bảng trong SQLite | Vai trò chính |
| --- | :---: | --- | --- |
| Tài khoản & Lớp học | 4 | `roles`, `classes`, `users`, `enrollments` | Phân quyền `student`/`teacher`/`admin`, trạng thái `approval_status`, quản lí mã lớp |
| Học liệu & Ngân hàng đề | 4 | `topics`, `lessons`, `questions`, `question_options` | Lưu 16 chủ đề, 33 bài học (Lớp 10–12) và 58+ câu hỏi kèm trạng thái kiểm duyệt |
| Kiểm tra & Tiến độ học | 5 | `exams`, `exam_attempts`, `learning_progress`, `user_notes`, `game_scores` | Lưu bài giao, điểm thi chi tiết JSON, tiến độ hoàn thành bài, ghi chú, điểm 8 trò chơi |
| Trợ lý AI & Lớp trực tiếp | 5 | `ai_conversations`, `ai_usage`, `teaching_activities`, `classroom_sessions`, `classroom_responses` | Lưu lịch sử hỏi đáp AI, thống kê độ trễ mô hình, giáo án 5512/slide, tương tác lớp học |
| Cấu hình & Sao lưu | 1 | `system_settings` | Lưu model AI mặc định, giới hạn gọi/phút, `teacher_invite_code` và chính sách dữ liệu |
