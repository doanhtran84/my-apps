# TàiChính Family - Ứng dụng Quản lý Tài chính Gia đình

Ứng dụng web quản lý tài chính gia đình giúp theo dõi các khoản thu chi, quản lý hạn mức ngân sách tháng, và trực quan hóa dữ liệu qua biểu đồ. Ứng dụng hỗ trợ đồng bộ dữ liệu thông qua API (`/api/data`) kết hợp xác thực `X-User` / `X-Key` và cơ chế dự phòng cục bộ (`LocalStorage`).

---

## Kiến trúc
- **Frontend**: Single Page Application sử dụng HTML5, TailwindCSS (CDN), Chart.js cho biểu đồ và FontAwesome cho biểu tượng.
- **Tầng dữ liệu (`db.js`)**: Giao tiếp với API backend tại `/api/data` kèm header xác thực `X-User` và `X-Key`. Tự động chuyển đổi sang `localStorage` nếu kết nối gặp lỗi.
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

Dữ liệu giao dịch được lưu trữ dưới dạng mảng các đối tượng (đồng bộ qua API hoặc `LocalStorage` ở chế độ dự phòng):

1. **Giao dịch (`transaction`):**
   - `id` (TEXT): Mã định danh giao dịch (VD: `tx_...`)
   - `type` (TEXT): Loại giao dịch (`income` hoặc `expense`)
   - `amount` (REAL): Số tiền giao dịch
   - `category` (TEXT): Danh mục (VD: Ăn uống, Lương, Mua sắm,...)
   - `member` (TEXT): Thành viên thực hiện (Bố, Mẹ, Con cái, Chung cả gia đình)
   - `date` (TEXT): Ngày giao dịch (YYYY-MM-DD)
   - `note` (TEXT): Ghi chú tùy chọn
   - `owner` (TEXT): Người tạo giao dịch (X-User)
   - `mine` (BOOLEAN): Đánh dấu bản ghi do chính user hiện tại tạo
   - `createdAt` (TEXT): Thời gian tạo bản ghi (ISO string)

2. **Cài đặt & Xác thực (`LocalStorage`):**
   - `taichinh_budget`: Lưu hạn mức ngân sách tháng (Mặc định: `20000000`)
   - `taichinh_user`: Tên người dùng (`X-User`)
   - `taichinh_key`: Mật khẩu / Khóa bảo mật (`X-Key`)
   - `taichinh_txs`: Bản cache dữ liệu giao dịch cục bộ

---

## Các chức năng chính

- **Quản lý giao dịch**: 
  - Thêm mới hoặc chỉnh sửa/cập nhật khoản thu/chi (hỗ trợ phân quyền chỉ cho phép sửa bản ghi do chính user tạo).
  - Xem danh sách lịch sử giao dịch.
  - Xóa/đồng bộ dữ liệu cũ từ máy lên server.
- **Thống kê & Báo cáo tổng quan**:
  - Hiển thị tổng thu nhập, tổng chi tiêu, số dư hiện tại và tỷ lệ sử dụng hạn mức tháng.
  - Bộ lọc theo kỳ báo cáo: Tuần, Tháng, Quý, 6 Tháng, Năm.
  - Bộ lọc theo thành viên gia đình (Bố, Mẹ, Con cái, Chung).
- **Trực quan hóa dữ liệu**:
  - Biểu đồ cột so sánh Thu - Chi (Chart.js).
  - Biểu đồ tròn (doughnut) thể hiện tỷ trọng chi tiêu theo từng danh mục.
- **Cảnh báo ngân sách**:
  - Tự động hiển thị cảnh báo khi chi phí trong tháng vượt quá 80% hoặc đạt 100% hạn mức đã cài đặt.
  - Modal cài đặt để tùy chỉnh hạn mức ngân sách tháng.
- **Xác thực & Trạng thái đồng bộ**:
  - Đăng nhập/Đăng xuất với thông tin `X-User` và `X-Key`.
  - Hiển thị trạng thái kết nối và đồng bộ dữ liệu.

---

## Hướng dẫn cài đặt và chạy

1. **Yêu cầu hệ thống**:
   - Trình duyệt web hiện đại hỗ trợ JavaScript.
   - (Tùy chọn) Backend server cung cấp API endpoint tại `/api/data` hỗ trợ xác thực `X-User` và `X-Key`.

2. **Các bước chạy ứng dụng**:
   - Tải toàn bộ mã nguồn vào một thư mục (ví dụ: `taichinh`).
   - Mở file `index.html` trực tiếp trên trình duyệt web, hoặc chạy qua một local server (như Live Server trong VS Code).
   - Ứng dụng sẽ sử dụng `localStorage` làm kho lưu trữ dự phòng nếu chưa kết nối tới API backend.
