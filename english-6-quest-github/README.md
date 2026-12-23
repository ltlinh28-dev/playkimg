# English 6 Quest

Website ôn tập tiếng Anh lớp 6 (Global Success), triển khai dạng static website bằng GitHub Pages.

## Chạy thử
- Mở `index.html` bằng trình duyệt hoặc dùng VS Code Live Server.
- Cần Internet để tải Tailwind CSS, Google Fonts và trình phát YouTube.

## Đăng nhập giáo viên
Tài khoản mặc định hiện được kiểm tra trong JavaScript của `index.html`.
**Cảnh báo:** vì đây là website tĩnh, thông tin đăng nhập có thể được xem bằng cách mở mã nguồn hoặc Developer Tools. Cách này chỉ phù hợp demo/nội bộ, không bảo vệ Teacher Dashboard thực sự khi website công khai. Không dùng cùng mật khẩu cho tài khoản khác.

## Nhạc nền
Nhấn nút **🎵 Nhạc nền** trên thanh đầu trang để mở trình phát YouTube. Trình duyệt thường chặn autoplay khi chưa có thao tác của người dùng, vì vậy nhạc chỉ bắt đầu sau khi nhấn nút.

## Triển khai GitHub Pages
1. Tạo repository GitHub và upload toàn bộ nội dung thư mục này.
2. Vào **Settings → Pages**.
3. Chọn **Source: GitHub Actions**.
4. Workflow `.github/workflows/deploy-pages.yml` sẽ tự động triển khai khi push lên nhánh `main`.
5. Chờ workflow hoàn tất, mở URL GitHub Pages được cung cấp.

## Cấu trúc
```text
english-6-quest/
├── index.html
├── README.md
├── .gitignore
├── .nojekyll
├── GITHUB_PAGES_SETUP.txt
└── .github/
    └── workflows/
        └── deploy-pages.yml
```

## Lưu trữ dữ liệu – giới hạn quan trọng
Phiên bản không dùng Supabase lưu dữ liệu bằng `localStorage` của trình duyệt. Vì vậy:
- Dữ liệu chỉ có trên trình duyệt/máy tính đã tạo ra dữ liệu.
- Dùng máy khác hoặc trình duyệt khác sẽ không tự thấy cùng tài khoản học sinh, điểm và tiến độ.
- Xóa dữ liệu trình duyệt có thể làm mất dữ liệu.
- GitHub Pages chỉ host website, không phải cơ sở dữ liệu.

Nếu cần đồng bộ dữ liệu học sinh giữa nhiều máy tính mà không dùng Supabase, cần một backend/cơ sở dữ liệu khác (ví dụ Firebase hoặc dịch vụ server riêng). Không thể giải quyết đồng bộ an toàn chỉ bằng cách thêm file tĩnh vào GitHub.
