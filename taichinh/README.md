# TàiChính Family - Ứng dụng Quản lý Tài chính Gia đình

Ứng dụng web quản lý tài chính gia đình giúp theo dõi các khoản thu chi, quản lý hạn mức ngân sách tháng, và trực quan hóa dữ liệu qua biểu đồ. Ứng dụng tích hợp xác thực qua headers `X-User` và `X-Key` kết hợp kết nối API backend (`/api/data`) và lưu trữ cục bộ (`LocalStorage`).

---

## Kiến trúc
- **Frontend**: Single Page Application sử dụng HTML5, TailwindCSS (CDN), Chart.js cho biểu đồ và FontAwesome cho biểu tượng (`index.html`, `style.css`).
- **Tầng dữ liệu (`db.js`)**: Giao tiếp với API backend tại `/api/data` kèm header xác thực `X-User` và `X-Key`, kết hợp lưu trữ và dự phòng dữ liệu qua `LocalStorage`.
- **Quản lý trạng thái & Giao diện (`app.js`)**: Xử lý logic nghiệp vụ, bộ lọc theo kỳ báo cáo/thành viên, vẽ biểu đồ, kiểm soát cảnh báo hạn mức và xác thực người dùng.

---

## Cây thư mục
```text
taichinh/
├── index.html
├── style.css
├── app.js
├── db.js
└── README.md
```

---

## Cấu trúc dữ liệu

1. **Giao dịch (`transaction`):**
   - `id` (TEXT): Mã định danh giao dịch (VD: `tx_...`)
   - `type` (TEXT): Loại giao dịch (`income` hoặc `expense`)
   - `amount` (REAL): Số tiền giao dịch
   - `category` (TEXT): Danh mục (Ăn uống, Lương, Mua sắm & Giải trí,...)
   - `member` (TEXT): Thành viên thực hiện (`Bố`, `Mẹ`, `Con cái`, `Chung cả gia đình`)
   - `date` (TEXT): Ngày giao dịch (YYYY-MM-DD)
   - `note` (TEXT): Ghi chú tùy chọn
   - `owner` (TEXT): Người tạo giao dịch (`X-User`)
   - `mine` (BOOLEAN): Đánh dấu bản ghi do chính user hiện tại tạo
   - `createdAt` (TEXT): Thời gian tạo bản ghi (ISO string)

2. **Cài đặt & Xác thực (`LocalStorage`):**
   - `taichinh_budget`: Lưu hạn mức ngân sách tháng (Mặc định: `20000000`)
   - `taichinh_user`: Tên người dùng (`X-User`)
   - `taichinh_key`: Mật khẩu / Khóa bảo mật (`X-Key`)
   - `taichinh_txs`: Bản cache dữ liệu giao dịch cục bộ

---

## Các chức năng chính

- **Xác thực người dùng**: Đăng nhập/Đăng xuất bằng `X-User` và `X-Key`. Ứng dụng yêu cầu đăng nhập bắt buộc khi khởi tạo.
- **Quản lý giao dịch**: 
  - Thêm mới hoặc chỉnh sửa khoản thu/chi (chỉ cho phép sửa bản ghi do chính user hiện tại tạo).
  - Xem danh sách lịch sử giao dịch.
  - Đồng bộ dữ liệu cũ từ LocalStorage lên server (`Đồng bộ máy lên Server`).
- **Thống kê & Báo cáo tổng quan**:
  - Hiển thị tổng thu nhập, tổng chi tiêu, số dư hiện tại và tỷ lệ sử dụng hạn mức tháng.
  - Bộ lọc theo kỳ báo cáo: Tuần (`week`), Tháng (`month`), Quý (`quarter`), 6 Tháng (`halfYear`), Năm (`year`).
  - Bộ lọc theo thành viên gia đình (Bố, Mẹ, Con cái, Chung cả gia đình).
- **Trực quan hóa dữ liệu**:
  - Biểu đồ cột so sánh Thu - Chi sử dụng Chart.js.
  - Biểu đồ tròn (doughnut) thể hiện tỷ trọng chi tiêu theo từng danh mục.
- **Cảnh báo ngân sách**:
  - Tự động hiển thị cảnh báo khi chi phí trong tháng đạt trên 80% hoặc vượt quá 100% hạn mức.
  - Modal cài đặt để tùy chỉnh hạn mức ngân sách tháng.

---

## Hướng dẫn cài đặt và chạy

1. **Yêu cầu hệ thống**:
   - Trình duyệt web hiện đại hỗ trợ JavaScript.
   - Backend server cung cấp API endpoint tại `/api/data` hỗ trợ xác thực qua headers `X-User` và `X-Key`.

2. **Các bước chạy ứng dụng**:
   - Tải toàn bộ mã nguồn vào một thư mục (ví dụ: `taichinh`).
   - Mở file `index.html` trực tiếp trên trình duyệt web, hoặc chạy qua một local server (như Live Server trong VS Code).
   - Nhập thông tin tài khoản (`X-User` và `X-Key`) tại modal đăng nhập bắt buộc để bắt đầu sử dụng.
