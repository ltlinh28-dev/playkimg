# English 6 Quest – bản nâng cấp Firebase

Website ôn tập tiếng Anh lớp 6 (Global Success), giữ giao diện và các trò chơi hiện có, bổ sung phòng chơi trực tuyến có giáo viên duyệt, quản lý học liệu theo thư mục, bộ đề từ ngân hàng câu hỏi và nhạc nền từ tệp M4A.

## 1. Các tệp cần đưa lên GitHub

Upload toàn bộ nội dung thư mục này lên repository (không upload file ZIP nguyên cục):

```text
english-6-quest/
├── index.html
├── firebase-config.js
├── FIREBASE_DATABASE_RULES.json
├── FIREBASE_STORAGE_RULES.txt
├── README.md
├── .gitignore
├── .nojekyll
├── GITHUB_PAGES_SETUP.txt
├── assets/
│   ├── music/background.m4a
│   └── resources/Unit 7.pdf
└── .github/workflows/deploy-pages.yml
```

## 2. Cấu hình Firebase (bắt buộc để dùng phòng trực tuyến)

1. Tạo project tại https://console.firebase.google.com/ và đăng ký một Web App.
2. Bật **Authentication → Sign-in method → Email/Password** và **Anonymous**. Trong **Authentication → Settings → Authorized domains**, thêm domain GitHub Pages của website (ví dụ `ten-tai-khoan.github.io`).
3. Tạo tài khoản giáo viên trong Authentication (Email/Password). Dùng email này trong `firebase-config.js`. Tên đăng nhập giáo viên mặc định ở giao diện là `giaovien123`; mật khẩu là mật khẩu mạnh bạn tự đặt cho tài khoản Firebase. Khi Firebase chưa cấu hình, bản chạy cục bộ còn hỗ trợ tài khoản demo `giaovien123` / `giaovien123`; không dùng chế độ demo trên website công khai.
4. Tạo **Realtime Database** (chọn khu vực gần Việt Nam, ví dụ Singapore nếu có). Copy `databaseURL` chính xác từ Firebase Console.
5. Bật **Storage** nếu muốn giáo viên tải PDF/Word/ảnh/âm thanh trực tiếp từ Teacher Dashboard. Nếu chưa bật Storage, phòng chơi và học liệu dạng chữ vẫn hoạt động; chức năng đính kèm tệp trực tuyến chưa dùng được.
6. Điền các giá trị Firebase Web App vào `firebase-config.js`. Không điền mật khẩu vào file này.
7. Mở Realtime Database → Rules, dán nội dung `FIREBASE_DATABASE_RULES.json`, thay mọi `REPLACE_WITH_TEACHER_EMAIL` bằng email giáo viên thật. Publish.
8. Nếu bật Storage, mở Storage → Rules, dán `FIREBASE_STORAGE_RULES.txt` và thay email tương tự.

**Quan trọng:** `firebase-config.js` chứa web app config (không phải mật khẩu). Bảo mật dữ liệu phụ thuộc vào Authentication và Rules; tuyệt đối không đặt mật khẩu giáo viên trong JavaScript.

## 3. Phòng chơi trực tuyến

- Học sinh đăng nhập/đăng ký như trước, chọn trò chơi muốn chơi và gửi yêu cầu mở phòng.
- Giáo viên đăng nhập Firebase, vào tab **Tạo phòng Game**, duyệt hoặc từ chối yêu cầu.
- Khi duyệt, hệ thống tạo mã phòng. Học sinh nhập mã để vào phòng.
- Các thành viên trong phòng nhận cùng chế độ và cùng thứ tự câu hỏi; tiến độ trả lời của từng học sinh vẫn độc lập.
- Giáo viên có thể đưa từng học sinh ra khỏi phòng hoặc đóng phòng.
- Phòng thi thử do giáo viên tạo được phê duyệt ngay khi tạo.

## 4. Dữ liệu và tài khoản học sinh

Học liệu (câu hỏi, bộ đề, thư mục và tài liệu) được đồng bộ qua Realtime Database sau khi giáo viên đăng nhập Firebase. Hồ sơ, PIN, điểm và lịch sử học sinh của phiên bản gốc vẫn còn lưu cục bộ trong trình duyệt; để đồng bộ toàn bộ hồ sơ học sinh giữa nhiều thiết bị cần thêm bước chuyển tài khoản học sinh sang cơ chế xác thực và lưu trữ cloud chuyên biệt. Không xóa dữ liệu trình duyệt cũ trước khi sao lưu.

## 5. Bộ câu hỏi Unit 7

`Unit 7.pdf` được lưu tại `assets/resources/Unit 7.pdf`; 25 câu trắc nghiệm hiện có trong tài liệu (câu 1–16 và 22–30) được nhập sẵn vào ngân hàng câu hỏi và bộ đề **Unit 7 – Television (PDF)**. Số thứ tự gốc được giữ trong dữ liệu; các câu 17–21 không có trong PDF nên không được tự tạo.

## 6. Nhạc nền

Tệp do giáo viên cung cấp được lưu tại `assets/music/background.m4a`. Học sinh nhấn nút **Nhạc nền** để phát; trình duyệt có thể chặn tự động phát.

## 7. GitHub Pages

1. Upload toàn bộ file/thư mục trên lên nhánh `main`.
2. Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy-pages.yml` sẽ deploy khi push lên `main`.
4. Đợi workflow thành công rồi mở URL GitHub Pages.

## 8. Chạy thử cục bộ

Mở bằng Live Server hoặc host local (không nên mở trực tiếp bằng `file://` vì Firebase Auth và một số API cần origin). Cần Internet để tải Firebase SDK, Tailwind và Google Fonts.
