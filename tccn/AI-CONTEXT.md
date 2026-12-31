# AI-CONTEXT: tccn

## Nguyên tắc
- HTML, TailwindCSS CDN, JavaScript thuần. Code gọn, ít file.
- Chỉ sửa đoạn cần thiết, không làm mất chức năng đã có.
- Không ghi mật khẩu, token, key vào code hay tài liệu.
- Backend (nếu có) nằm ở functions/ tại gốc repo, muốn sửa phải báo chủ dự án.

## Quy trình cho AI tiếp quản
1. Đọc file này và mã nguồn.
2. Làm 1 việc trong "Cần phát triển" hoặc theo yêu cầu của chủ dự án.
3. Trả về đoạn code sửa, ghi rõ file và vị trí.
4. Cập nhật "Đã hoàn thành", "Cần phát triển".
5. Thêm 1 dòng đầu "Nhật ký bàn giao": - ngày | tên AI | việc đã làm | file

## Tổng quan
- Web app quản lý tài chính cá nhân và kinh doanh (TCCN-KD) chạy trên trình duyệt.
- Giao diện đơn giản, dùng Tailwind CSS, thiết kế mobile-first với thanh điều hướng dưới.
- Lưu trữ chính ở `localStorage` của trình duyệt, hỗ trợ đồng bộ dữ liệu với Google Sheets qua Web App và xuất file SQL.

## Kiến trúc và cây thư mục
- `tccn/`
  - `index.html`: Khung HTML, cấu hình Tailwind CSS, bố cục giao diện (Header, Nav, Main view).
  - `js/app.js`: Logic giao diện, điều hướng tab, xử lý biểu mẫu (submit), tính toán kho, tài chính và hiển thị dữ liệu.
  - `js/storage.js`: Quản lý cơ sở dữ liệu cục bộ (`localStorage`), đồng bộ (`sync`), và xuất file SQL (`toSQL`).
  - `db/schema.sql`: Định nghĩa cấu trúc các bảng SQLite (dùng làm tài liệu thiết kế cơ sở dữ liệu).

## Cấu trúc dữ liệu và API
- Cấu trúc cơ sở dữ liệu gồm 5 bảng chính (tương ứng với schema SQLite):
  - `DanhMuc`: Quản lý mặt hàng, nguyên liệu, vật tư (`id`, `ten`, `loai`, `dvt`, `ton_dau`, `gia`, `updated_at`, `deleted`).
  - `DinhMuc`: Định mức nguyên liệu cho sản phẩm (`id`, `sp_id`, `nl_id`, `so_luong`, `updated_at`, `deleted`).
  - `TaiChinh`: Quản lý tài khoản tiền tệ, ví, khoản nợ (`id`, `ten`, `so_du_dau`, `updated_at`, `deleted`).
  - `TheKho`: Quản lý lịch sử nhập, xuất, bán hàng (`id`, `ngay`, `loai`, `hang_id`, `so_luong`, `da_chot`, `updated_at`, `deleted`).
  - `GiaoDich`: Quản lý thu, chi, chuyển khoản (`id`, `ngay`, `loai`, `loai_hinh`, `tai_khoan_id`, `tai_khoan_den`, `so_tien`, `doi_tac`, `ghi_chu`, `updated_at`, `deleted`).
- API giao tiếp: Gửi request `POST` dạng chuỗi JSON (`token`, `data`) đến Google Apps Script Web App URL đã lưu trong `localStorage`.

## Đã hoàn thành
- Khung giao diện HTML cơ bản và responsive với Tailwind CSS.
- Quản lý trạng thái và lưu trữ cục bộ qua `localStorage` (`storage.js`).
- Các chức năng quản lý kho: Bán hàng, nhập kho, chốt kho tự động trừ định mức nguyên liệu, hiển thị tồn kho và lịch sử kho.
- Các chức năng tài chính: Thu, chi, chuyển tiền, thống kê số dư tài khoản và quản lý công nợ khách hàng.
- Quản lý danh mục mặt hàng (hàng hóa, nguyên liệu, vật tư) và định mức sản xuất.
- Tính năng cài đặt, đồng bộ dữ liệu với Google Sheets và xuất file SQL (`toSQL`).

## Cần phát triển (xếp theo ưu tiên)
1. Bổ sung tính năng phân trang hoặc cuộn vô tận (infinite scroll) cho danh sách lịch sử kho và giao dịch khi dữ liệu lớn.
2. Nâng cấp bộ lọc và tìm kiếm cho danh mục, giao dịch và thẻ kho.
3. Thêm biểu đồ thống kê trực quan (thu/chi, lãi/lỗ theo tháng).
4. Xử lý xung đột dữ liệu thông minh hơn khi đồng bộ với Google Sheets.

## Lưu ý, lỗi đã biết
- Dữ liệu hoàn toàn lưu trên trình duyệt (`localStorage`), người dùng có thể mất dữ liệu nếu xóa cache trình duyệt (cần khuyến khích đồng bộ hoặc tải file SQL thường xuyên).
- Chưa có cơ chế mã hóa token hoặc dữ liệu nhạy cảm lưu trong `localStorage`.

## Nhật ký bàn giao
- 2026-12-31 | Bot Telegram | Cập nhật | db/schema.sql, index.html, js/app.js, js/storage.js
