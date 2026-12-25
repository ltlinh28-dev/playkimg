# Hướng dẫn đưa web lên GitHub

1. Giải nén, tải **toàn bộ nội dung** thư mục lên repository (ghi đè file cũ), gồm cả thư mục `.github`.
2. Nếu repository đã có `firebase-config.js` điền sẵn thì giữ file đó, đừng ghi đè.
3. Firebase: bật Authentication (Email/Password và Anonymous), tạo tài khoản giáo viên, bật Realtime Database.
4. Điền `firebase-config.js`. Trong `FIREBASE_DATABASE_RULES.json`, thay mọi `REPLACE_WITH_TEACHER_EMAIL` rồi dán vào tab Rules và Publish.
5. Đăng nhập giáo viên > Ngân hàng đề > Mở đề Unit 7 > kiểm tra đáp án > Duyệt và lưu.
6. Tạo mã đề, gửi học sinh. Học sinh đăng nhập, bấm "Nhập mã đề".
7. Bảng trắng: nút "Bảng trắng" ở góc dưới bên trái.
