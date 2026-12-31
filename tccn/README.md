# TCCN-KD (Quản lý tài chính & kho hàng cá nhân/kinh doanh)

Ứng dụng web (Single Page Application) quản lý kho hàng, định mức sản phẩm và tài chính cá nhân/kinh doanh, sử dụng lưu trữ cục bộ (`localStorage`) và hỗ trợ đồng bộ dữ liệu với Google Sheets cùng khả năng xuất dữ liệu SQL.

## 1. Mô tả ứng dụng
- **Quản lý Kho & Bán hàng**: Ghi nhận nhập kho, xuất kho, bán hàng, chốt kho tự động dựa trên định mức sản phẩm (`BOM`).
- **Quản lý Tài chính**: Theo dõi các giao dịch Thu, Chi, Chuyển khoản (chia theo loại hình: Cá nhân, Gia đình, Kinh doanh) và quản lý công nợ khách hàng.
- **Quản lý Danh mục**: Quản lý danh mục mặt hàng (Hàng hóa bán, Nguyên liệu, Vật tư), đơn vị tính và định mức nguyên liệu cho sản phẩm.
- **Đồng bộ & Xuất dữ liệu**: Hỗ trợ đồng bộ dữ liệu với Google Sheets Web App và xuất file SQL (`.sql`) để nạp vào SQLite.

## 2. Kiến trúc
- **Frontend-only**: Chạy trực tiếp trên trình duyệt, không cần máy chủ backend riêng.
- **UI Framework**: Tailwind CSS (tải qua CDN).
- **Lưu trữ dữ liệu**: Sử dụng `localStorage` của trình duyệt làm cơ sở dữ liệu cục bộ.
- **Giao tiếp dữ liệu**: Hỗ trợ API (fetch) để đồng bộ JSON với Google Apps Script Web App.

## 3. Cây thư mục
```text
tccn/
├── db/
│   └── schema.sql
├── js/
│   ├── app.js
│   └── storage.js
├── index.html
└── README.md
```

## 4. Cấu trúc dữ liệu (Cơ sở dữ liệu SQLite / LocalStorage)
Ứng dụng gồm 5 bảng chính được định nghĩa trong `db/schema.sql` và `js/storage.js`:

1. **`DanhMuc`** (Danh mục hàng hóa/nguyên liệu/vật tư):
   - `id` (TEXT, PK): Mã định danh.
   - `ten` (TEXT): Tên mặt hàng.
   - `loai` (TEXT): Phân loại (`HANGHOA`, `NGUYENLIEU`, `VATTU`).
   - `dvt` (TEXT): Đơn vị tính.
   - `ton_dau` (REAL): Số lượng tồn đầu kỳ.
   - `gia` (INTEGER): Giá bán.
   - `updated_at` (TEXT): Thời gian cập nhật gần nhất.
   - `deleted` (INTEGER): Cờ đánh dấu xóa mềm (0 hoặc 1).

2. **`DinhMuc`** (Định mức nguyên liệu cho sản phẩm):
   - `id` (TEXT, PK): Mã định danh.
   - `sp_id` (TEXT, FK -> `DanhMuc.id`): Mã sản phẩm.
   - `nl_id` (TEXT, FK -> `DanhMuc.id`): Mã nguyên liệu/vật tư.
   - `so_luong` (REAL): Số lượng tiêu hao.
   - `updated_at`, `deleted`.

3. **`TaiChinh`** (Tài khoản tài chính):
   - `id` (TEXT, PK): Mã tài khoản (Ví dụ: `TM` - Tiền mặt, `NH` - Ngân hàng, `VI` - Ví điện tử, `NO` - Khách nợ).
   - `ten` (TEXT): Tên tài khoản.
   - `so_du_dau` (INTEGER): Số dư ban đầu.
   - `updated_at`, `deleted`.

4. **`TheKho`** (Thẻ kho - Nhập/Xuất/Bán):
   - `id` (TEXT, PK): Mã phiếu.
   - `ngay` (TEXT): Ngày giao dịch (`YYYY-MM-DD`).
   - `loai` (TEXT): Loại giao dịch (`NHAP`, `XUAT`, `BAN`).
   - `hang_id` (TEXT, FK -> `DanhMuc.id`): Mã hàng hóa.
   - `so_luong` (REAL): Số lượng.
   - `da_chot` (INTEGER): Trạng thái chốt kho (0 hoặc 1).
   - `updated_at`, `deleted`.

5. **`GiaoDich`** (Giao dịch tài chính):
   - `id` (TEXT, PK): Mã giao dịch.
   - `ngay` (TEXT): Ngày giao dịch.
   - `loai` (TEXT): Loại giao dịch (`THU`, `CHI`, `CHUYEN`).
   - `loai_hinh` (TEXT): Lĩnh vực (`CANHAN`, `GIADINH`, `KINHDOANH`).
   - `tai_khoan_id` (TEXT, FK -> `TaiChinh.id`): Tài khoản nguồn / tài khoản nhận (khi thu).
   - `tai_khoan_den` (TEXT, FK -> `TaiChinh.id`, tùy chọn): Tài khoản đích (khi chuyển khoản).
   - `so_tien` (INTEGER): Số tiền.
   - `doi_tac` (TEXT): Tên khách hàng / đối tác.
   - `ghi_chu` (TEXT): Ghi chú giao dịch.
   - `updated_at`, `deleted`.

## 5. Các chức năng chính
- **Tab Bán & Kho (`kho`)**:
  - Ghi nhận bán hàng (tạo phiếu bán chưa chốt, tự động ghi nhận tiền thu nếu có).
  - Nhập kho hàng hóa/nguyên liệu (tự động chốt kho chờ, ghi nhận chi phí nếu có).
  - Xem danh sách tồn kho tính toán theo thời gian thực và thực hiện "Chốt kho".
  - Xem lịch sử các phiếu kho gần đây.
- **Tab Tiền (`tien`)**:
  - Thêm giao dịch Thu, Chi, Chuyển khoản / khách trả nợ.
  - Theo dõi số dư các tài khoản (Tiền mặt, Ngân hàng, Ví, v.v.).
  - Thống kê công nợ khách hàng (`Khách còn nợ`).
  - Xem lịch sử giao dịch tài chính gần đây.
- **Tab Danh mục (`dm`)**:
  - Thêm / sửa mặt hàng (Hàng hóa bán, Nguyên liệu, Vật tư).
  - Thiết lập định mức (`BOM`) nguyên liệu cho 1 đơn vị sản phẩm.
  - Xóa hoặc quản lý danh sách mặt hàng và định mức.
- **Tab Cài đặt (`cd`)**:
  - Cấu hình URL Google Sheets Web App và Token bảo mật để đồng bộ dữ liệu.
  - Thực hiện đồng bộ dữ liệu thủ công (`Đồng bộ ngay`).
  - Tải xuống toàn bộ dữ liệu dưới định dạng file SQL (`Tải dữ liệu SQL cho SQLite`).

## 6. Hướng dẫn cài đặt và chạy
Vì đây là ứng dụng Web thuần tĩnh (Frontend-only), bạn không cần cài đặt môi trường phức tạp (Node.js, Python, v.v.).

1. **Clone hoặc tải mã nguồn** về máy tính.
2. **Mở ứng dụng**:
   - Mở trực tiếp file `index.html` bằng trình duyệt web bất kỳ (Chrome, Firefox, Edge, Safari).
   - Hoặc sử dụng các công cụ hỗ trợ chạy Local Server (như extension **Live Server** trong VS Code) để trải nghiệm tốt hơn.
