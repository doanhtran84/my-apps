# TàiChính Family - Ứng dụng Quản lý Tài chính Gia đình

Ứng dụng web quản lý tài chính gia đình giúp theo dõi các khoản thu chi, quản lý hạn mức ngân sách tháng, và trực quan hóa dữ liệu qua biểu đồ. Ứng dụng hỗ trợ lưu trữ đồng bộ qua Cloudflare D1 SQLite API kết hợp chế độ dự phòng cục bộ (LocalStorage).

---

## Kiến trúc
- **Frontend**: Single Page Application sử dụng HTML5, TailwindCSS (CDN), Chart.js cho biểu đồ và FontAwesome cho biểu tượng.
- **Tầng dữ liệu (`db.js`)**: Giao tiếp với API Cloudflare Workers & D1 SQLite (`/api/query`). Tự động chuyển đổi sang `localStorage` nếu không kết nối được backend.
- **Quản lý trạng thái & Giao diện (`app.js`)**: Xử lý logic nghiệp vụ, bộ lọc theo kỳ báo cáo/thành viên, vẽ biểu đồ và kiểm soát cảnh báo hạn mức.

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

Dữ liệu được lưu trữ trong 2 bảng SQLite (hoặc `localStorage` ở chế độ dự phòng):

1. **`transactions` (Bảng giao dịch):**
   - `id` (TEXT, Primary Key): Mã định danh giao dịch (VD: `tx_...`)
   - `type` (TEXT): Loại giao dịch (`income` hoặc `expense`)
   - `amount` (REAL): Số tiền giao dịch
   - `category` (TEXT): Danh mục (VD: Ăn uống, Lương, Mua sắm,...)
   - `member` (TEXT): Thành viên thực hiện (Bố, Mẹ, Con cái, Chung cả gia đình)
   - `date` (TEXT): Ngày giao dịch (YYYY-MM-DD)
   - `note` (TEXT): Ghi chú tùy chọn
   - `createdAt` (TEXT): Thời gian tạo bản ghi (ISO string)

2. **`settings` (Bảng cài đặt):**
   - `key` (TEXT, Primary Key): Khóa cấu hình (VD: `monthlyBudget`)
   - `value` (TEXT): Giá trị cấu hình (Mặc định ngân sách tháng: `20000000`)

---

## Các chức năng chính

- **Quản lý giao dịch**: 
  - Thêm mới khoản thu hoặc khoản chi với đầy đủ thông tin (số tiền, danh mục, thành viên, ngày, ghi chú).
  - Xem danh sách lịch sử giao dịch gần đây.
  - Xóa giao dịch.
- **Thống kê & Báo cáo tổng quan**:
  - Hiển thị tổng thu nhập, tổng chi tiêu, số dư hiện tại và tỷ lệ sử dụng hạn mức tháng.
  - Bộ lọc theo kỳ báo cáo: Tuần, Tháng, Quý, 6 Tháng, Năm.
  - Bộ lọc theo thành viên gia đình (Bố, Mẹ, Con cái, Chung).
- **Trực quan hóa dữ liệu**:
  - Biểu đồ cột so sánh Thu - Chi.
  - Biểu đồ tròn (doughnut) thể hiện tỷ trọng chi tiêu theo từng danh mục.
- **Cảnh báo ngân sách**:
  - Tự động hiển thị cảnh báo khi chi phí trong tháng vượt quá 80% hoặc đạt 100% hạn mức đã cài đặt.
  - Modal cài đặt để tùy chỉnh hạn mức ngân sách tháng.
- **Trạng thái đồng bộ**:
  - Hiển thị trạng thái kết nối/đồng bộ dữ liệu với cơ sở dữ liệu SQLite (Cloudflare D1).

---

## Hướng dẫn cài đặt và chạy

1. **Yêu cầu hệ thống**:
   - Trình duyệt web hiện đại hỗ trợ JavaScript.
   - (Tùy chọn) Máy chủ hỗ trợ Cloudflare Workers & D1 API tại endpoint `/api/query` nếu muốn kết nối cơ sở dữ liệu SQLite từ xa.

2. **Các bước chạy ứng dụng**:
   - Tải toàn bộ mã nguồn vào một thư mục (ví dụ: `taichinh`).
   - Mở file `index.html` trực tiếp trên trình duyệt web, hoặc chạy qua một local server (như Live Server trong VS Code).
   - Ứng dụng sẽ tự động khởi tạo dữ liệu mẫu và sẵn sàng sử dụng (với cơ chế lưu trữ dự phòng qua `localStorage` nếu chưa cấu hình backend Cloudflare).
