# English 6 Quest

Website ôn tập tiếng Anh lớp 6 (Global Success), hiện đóng gói theo dạng static website để có thể triển khai bằng GitHub Pages.

## 1. Chạy thử trên máy tính

1. Tải hoặc clone repository về máy.
2. Sao chép `config.js.example` thành `config.js`.
3. Nếu chưa thiết lập Supabase, có thể mở `index.html` trực tiếp để xem giao diện; đăng nhập giáo viên qua Supabase sẽ chưa hoạt động.
4. Để kiểm tra đầy đủ hơn, chạy một local web server trong thư mục dự án, ví dụ bằng VS Code với tiện ích Live Server.

## 2. Cấu hình Supabase

1. Tạo project tại https://supabase.com/.
2. Mở **Project Settings → API** (hoặc API Keys trong giao diện mới).
3. Lấy Project URL và khóa client công khai (anon/publishable).
4. Điền hai giá trị đó vào `config.js` (tạo từ `config.js.example`).
5. Mở **SQL Editor** trong Supabase, dán và chạy toàn bộ nội dung `supabase/schema.sql`.
6. Tạo tài khoản giáo viên trong **Authentication → Users**.
7. Lấy UUID của tài khoản đó, rồi chạy câu lệnh UPDATE mẫu ở cuối `supabase/schema.sql` để cấp `role = 'teacher'`.

**Bảo mật:** chỉ dùng anon/publishable key ở trình duyệt. Không bao giờ đưa `service_role`, secret key, mật khẩu, hay thông tin đăng nhập cá nhân lên GitHub. `config.js` đã được thêm vào `.gitignore`; không commit file này.

## 3. Đưa website lên GitHub Pages

1. Tạo repository mới trên GitHub, ví dụ `english-6-quest`.
2. Upload toàn bộ nội dung thư mục này lên repository (không upload `config.js`).
3. Mở **Settings → Pages**.
4. Ở phần Build and deployment, chọn **Deploy from a branch**.
5. Chọn branch `main`, folder `/ (root)`, rồi Save.
6. GitHub Pages sẽ cấp URL website sau khi triển khai.

Lưu ý: GitHub Pages là hosting tĩnh. `config.js` không được commit nên sau khi deploy cần cấu hình giá trị client bằng một phương thức triển khai an toàn phù hợp. Với bản hiện tại, cách đơn giản cho người mới là tạo `config.js` ở local rồi upload file đó trực tiếp lên repository là KHÔNG khuyến nghị nếu repository công khai; khóa anon là khóa công khai nhưng việc tách cấu hình vẫn giúp tránh commit nhầm thông tin khác. Tốt hơn là dùng GitHub Actions Secrets để tạo `config.js` khi build/deploy, hoặc dùng một cấu hình public chỉ chứa URL và anon/publishable key.

## 4. Cấu trúc thư mục

```text
english-6-quest/
├── index.html
├── config.js.example
├── .gitignore
├── .nojekyll
├── README.md
├── supabase/
│   └── schema.sql
└── .github/
    └── workflows/
        └── deploy-pages.yml
```

## 5. Trạng thái chức năng và giới hạn hiện tại

- Giao diện, trò chơi và luồng chọn bộ câu hỏi/thi thử nằm trong `index.html`.
- Đăng nhập giáo viên đã gọi Supabase Auth và kiểm tra quyền qua bảng `profiles`.
- Cấu trúc bảng và Row Level Security ban đầu được định nghĩa trong `supabase/schema.sql`.
- Dữ liệu ứng dụng hiện vẫn lưu chủ yếu trong `localStorage` của trình duyệt. Vì vậy, điểm, tiến độ, câu hỏi và phòng tạo trên một máy chưa tự động đồng bộ sang máy khác.
- Các bảng Supabase cho tiến độ, bộ đề, câu hỏi, phòng thi và bài thi đã được chuẩn bị ở mức schema; cần bước lập trình đồng bộ CRUD giữa website và các bảng trước khi có thể coi dữ liệu là đồng bộ trực tuyến hoàn chỉnh.
- Không nên dùng dữ liệu thật của học sinh cho tới khi hoàn thiện đăng nhập học sinh, phân quyền, lưu bài và kiểm thử bảo mật.

## 6. Những tệp có thể bổ sung khi phát triển tiếp

- `assets/`: hình ảnh, âm thanh, biểu tượng do bạn sở hữu hoặc có quyền sử dụng.
- `src/`: tách JavaScript/CSS ra khỏi HTML khi dự án lớn hơn.
- `supabase/migrations/`: các bản cập nhật schema theo từng phiên bản.
- `docs/`: hướng dẫn giáo viên, hướng dẫn học sinh và tài liệu quản trị.
- `tests/`: kiểm thử đăng nhập, lưu điểm, bộ đề, phòng thi và trò chơi.

## 7. Thư viện bên ngoài

Bản hiện tại tải Tailwind CSS, Supabase JS và Google Fonts từ CDN. Khi triển khai cần có kết nối Internet; nếu muốn chạy ổn định ngoại tuyến hoặc kiểm soát phiên bản, nên chuyển sang quy trình build và quản lý dependency riêng.
