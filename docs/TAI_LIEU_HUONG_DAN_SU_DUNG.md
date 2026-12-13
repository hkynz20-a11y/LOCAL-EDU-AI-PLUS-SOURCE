# TÀI LIỆU HƯỚNG DẪN SỬ DỤNG — LOCAL EDU AI+

Ứng dụng hỗ trợ dạy và học môn **Giáo dục địa phương thành phố Đà Nẵng – Lớp 11** dành cho Học sinh THPT, Giáo viên THPT và Quản trị viên nhà trường.

---

## 1. Đăng nhập và phân quyền tài khoản

Nhấn nút **Đăng nhập** ở góc trên bên phải màn hình:
- **Tài khoản Học sinh dùng thử (DEMO):** `hocsinh@localedu.vn` / `HocSinh@11` (hoặc học sinh tự nhấn tab **Đăng ký** với mã lớp `GD11-A1` / `GD11-A2`).
- **Tài khoản Giáo viên dùng thử (DEMO):** `giaovien@localedu.vn` / `GiaoVien@11`.
- **Thiết lập Quản trị viên lần đầu:** Khi chưa có tài khoản quản trị, tab **Quản trị** trong hộp thoại Đăng nhập cho phép tạo tài khoản Quản trị viên đầu tiên (hoặc dùng biến môi trường `ADMIN_PASSCODE`).

---

## 2. Hướng dẫn dành cho Học sinh THPT

### 2.1. Học tập 6 chủ đề & Ôn tập thông minh (`Học tập`)
1. Chọn một trong **6 chủ đề chính thức** lớp 11 (giữ nguyên tên và thứ tự theo tài liệu GDĐP TP Đà Nẵng).
2. Đọc chi tiết từng bài học kèm **số trang tài liệu gốc** và **số trang PDF**, hoặc nhấn mở toàn văn tệp PDF 70 trang.
3. Sử dụng các công cụ học tập ngay trong bài:
   - **Đánh dấu hoàn thành bài học** để cập nhật tiến độ và huy hiệu thành tích.
   - **Thẻ ghi nhớ (Flashcard)** và **Sơ đồ tư duy** giúp hệ thống hoá nhân vật, sự kiện, khái niệm.
   - **Ghi chú cá nhân** lưu trực tiếp theo từng bài học.
4. Truy cập **Sân chơi 8 trò chơi học tập** (Giải mã nhân vật, Ô chữ địa phương, Ghép cặp sự kiện, Khám phá Tuồng, Vòng quay kiến thức...) để củng cố kiến thức.

### 2.2. Kiểm tra trực tuyến (`Kiểm tra`)
1. Chọn chế độ **Luyện tập theo chủ đề**, **Kiểm tra tổng hợp** hoặc **Bài kiểm tra giáo viên giao**.
2. Hoàn thành đủ 6 dạng câu hỏi (Trắc nghiệm, Đúng/Sai, Điền khuyết, Trả lời ngắn, Tự luận ngắn, Tình huống thực tiễn) với đồng hồ đếm ngược.
3. Sau khi nộp bài: xem ngay điểm số phần tự động chấm, giải thích đáp án kèm số trang tài liệu; với câu tự luận có thể nhấn **Xin nhận xét gợi ý từ AI**.

### 2.3. Khám phá Bản đồ Đà Nẵng & Kho tư liệu số (`Khám phá`)
1. Chuyển đổi linh hoạt 3 lớp bản đồ: **Bản đồ phố** (OpenStreetMap), **Vệ tinh** (Esri World Imagery) và **Bản đồ số Đà Nẵng** (vector tích hợp).
2. Nhấn chọn 1 trong **9 địa danh tiêu biểu** (Thành Điện Hải, Cầu Rồng, Sông Hàn, Biển Mỹ Khê, Ngũ Hành Sơn, Cầu Vàng, Bảo tàng Điêu khắc Chăm, Phố cổ Hội An, Thánh địa Mỹ Sơn) để xem thông tin chi tiết, phóng to ảnh tư liệu, mở vị trí trên **Google Maps** hoặc nhảy trực tiếp về bài học liên quan.
3. Mở tab **Kho tư liệu số** để lọc tư liệu hình ảnh, văn học, nghệ thuật Tuồng, chính sách an sinh theo chủ đề.

### 2.4. Trợ lý LOCAL AI & AI Voice (`LOCAL AI`)
1. Chọn phạm vi tra cứu (**Toàn bộ 6 chủ đề** hoặc lọc riêng 1 chủ đề) rồi nhập câu hỏi hoặc chọn câu hỏi gợi ý.
2. Câu trả lời luôn tách rõ 3 phần: **(A) Kiến thức chính thức từ PDF**, **(B) Kiến thức mở rộng tham khảo**, **(C) Liên hệ thực tiễn**, kèm nút trích dẫn dẫn về đúng bài học.
3. Chuyển sang tab **AI Voice Tiếng Việt** để đặt câu hỏi bằng giọng nói và nghe AI đọc to câu trả lời. Nếu gặp thông báo bận tạm thời (503/429), nhấn **Thử lại ngay**.

---

## 3. Hướng dẫn dành cho Giáo viên THPT (`Góc Giáo viên`)

Sau khi đăng nhập bằng tài khoản Giáo viên:
1. **Soạn giáo án bằng AI (Công văn 5512):** Chọn chủ đề, nhập tên bài dạy, thời lượng (phút) và ghi chú trọng tâm -> nhấn tạo giáo án, chỉnh sửa trực tiếp nếu cần và lưu vào kho hoạt động.
2. **Tạo bài trình chiếu (Slide AI):** Nhập tiêu đề và số lượng slide mong muốn -> hệ thống sinh dàn ý từng slide kèm ghi chú thuyết trình và tham chiếu trang PDF.
3. **Sinh & duyệt câu hỏi AI:** Yêu cầu AI gợi ý câu hỏi mới theo chủ đề, dạng câu hỏi và mức độ nhận thức. Mọi câu hỏi AI sinh ra ở trạng thái **Chờ duyệt (`pending`)** để giáo viên chỉnh sửa trước khi nhấn **Duyệt vào ngân hàng**.
4. **Giao đề kiểm tra & Tương tác lớp học trực tiếp:** Tạo đề giao cho lớp theo mã lớp; mở phiên bình chọn / hỏi đáp nhanh (mã lớp mặc định mẫu `DN11A1`) để học sinh tham gia phản hồi trực tiếp trên lớp.
5. **Theo dõi tiến độ lớp:** Xem tỉ lệ hoàn thành bài học của từng học sinh và thống kê những câu hỏi học sinh hay làm sai.

---

## 4. Hướng dẫn dành cho Quản trị viên (`Quản trị`)

Sau khi đăng nhập tài khoản Quản trị:
1. **Quản lí người dùng & lớp học:** Thêm/xoá tài khoản học sinh, giáo viên; tạo mã lớp học mới cho các chi đoàn.
2. **Kiểm duyệt học liệu & câu hỏi:** Duyệt hoặc xoá các câu hỏi chờ kiểm duyệt trong toàn hệ thống.
3. **Cấu hình dịch vụ AI & Giám sát:** Chọn mô hình AI ưu tiên (`gemini-4-hydrogen` hoặc `gemini-3.1-flash-lite`), điều chỉnh giới hạn lượt gọi/phút và xem nhật kí trạng thái, độ trễ gọi AI.
4. **Sao lưu & Khôi phục:** Tải về tệp sao lưu JSON toàn bộ dữ liệu hoặc khôi phục cấu hình hệ thống khi chuyển máy chủ.
