# TCCN-KD (Quản lý tài chính & kho hàng cá nhân/kinh doanh)

Ứng dụng web (Single Page Application) chạy trực tiếp trên trình duyệt, giúp quản lý kho hàng, định mức sản phẩm và tài chính cá nhân/kinh doanh. Ứng dụng lưu trữ dữ liệu chính trên `localStorage` và hỗ trợ đồng bộ với Google Sheets Web App cùng tính năng xuất dữ liệu SQL.

## 1. Mô tả ứng dụng
- **Quản lý Kho & Bán hàng**: Ghi nhận nhập kho, xuất kho, bán hàng, và chốt kho tự động trừ nguyên liệu dựa trên định mức (`BOM`).
- **Quản lý Tài chính**: Theo dõi các giao dịch Thu, Chi, Chuyển khoản (phân theo lĩnh vực Cá nhân, Gia đình, Kinh doanh) và quản lý công nợ khách hàng.
- **Quản lý Danh mục**: Quản lý mặt hàng (Hàng hóa bán, Nguyên liệu, Vật tư), đơn vị tính, giá bán và định mức nguyên liệu cấu thành sản phẩm.
- **Đồng bộ & Xuất dữ liệu**: Hỗ trợ đồng bộ dữ liệu qua Google Sheets Web App và xuất file cơ sở dữ liệu định dạng SQL (`.sql`).

## 2. Kiến trúc
- **Frontend-only**: Chạy hoàn toàn trên trình duyệt web, không yêu cầu máy chủ backend riêng biệt.
- **Giao diện**: Tailwind CSS (tải qua CDN), thiết kế dạng mobile-first với thanh điều hướng ở cạnh dưới.
- **Lưu trữ**: Sử dụng `localStorage` của trình duyệt làm cơ sở dữ liệu cục bộ.
- **Đồng bộ**: Gửi request `POST` dạng JSON đến Google Apps Script Web App URL.

## 3. Cây thư mục
```text
tccn/
├── AI-CONTEXT.md
├── README.md
├── db/
│   └── schema.sql
├── index.html
├── js/
│   ├── app.js
│   └── storage.js
└── tccn-kd_2701schema.md
```

## 4. Cấu trúc dữ liệu
Cơ sở dữ liệu gồm 5 bảng chính (tương ứng với mô hình SQLite trong `db/schema.sql` và `js/storage.js`):

1. **`DanhMuc`** (Mặt hàng, nguyên liệu, vật tư):
   - `id` (TEXT, PK): Mã định danh.
   - `ten` (TEXT): Tên mặt hàng.
   - `loai` (TEXT): Phân loại (`HANGHOA`, `NGUYENLIEU`, `VATTU`).
   - `dvt` (TEXT): Đơn vị tính.
   - `ton_dau` (REAL): Số lượng tồn đầu kỳ.
   - `gia` (INTEGER): Giá bán.
   - `updated_at` (TEXT): Thời gian cập nhật.
   - `deleted` (INTEGER): Cờ xóa mềm (0 hoặc 1).

2. **`DinhMuc`** (Định mức nguyên liệu cho sản phẩm):
   - `id` (TEXT, PK): Mã định danh (`sp_id_nl_id`).
   - `sp_id` (TEXT, FK -> `DanhMuc.id`): Mã sản phẩm.
   - `nl_id` (TEXT, FK -> `DanhMuc.id`): Mã nguyên liệu/vật tư.
   - `so_luong` (REAL): Số lượng tiêu hao.
   - `updated_at`, `deleted`.

3. **`TaiChinh`** (Tài khoản tài chính / ví / công nợ):
   - `id` (TEXT, PK): Mã tài khoản (VD: `TM`, `NH`, `VI`, `NO`).
   - `ten` (TEXT): Tên tài khoản.
   - `so_du_dau` (INTEGER): Số dư ban đầu.
   - `updated_at`, `deleted`.

4. **`TheKho`** (Thẻ kho - Lịch sử nhập, xuất, bán):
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
   - `tai_khoan_id` (TEXT, FK -> `TaiChinh.id`): Tài khoản nguồn / tài khoản nhận.
   - `tai_khoan_den` (TEXT, FK -> `TaiChinh.id`, tùy chọn): Tài khoản đích khi chuyển khoản.
   - `so_tien` (INTEGER): Số tiền giao dịch.
   - `doi_tac` (TEXT): Tên khách hàng / đối tác.
   - `ghi_chu` (TEXT): Ghi chú.
   - `updated_at`, `deleted`.

## 5. Các chức năng chính
- **Tab Bán & kho (`kho`)**:
  - Ghi nhận bán hàng (tạo phiếu bán chưa chốt, tự động ghi nhận tiền thu nếu có).
  - Ghi nhận nhập kho hàng hóa hoặc nguyên liệu.
  - Theo dõi tồn kho thời gian thực và thực hiện "Chốt kho" (tự động trừ nguyên liệu theo định mức).
  - Xem danh sách các phiếu kho gần đây.
- **Tab Tiền (`tien`)**:
  - Thêm giao dịch Thu, Chi, Chuyển khoản / khách trả nợ.
  - Thống kê số dư của các tài khoản (Tiền mặt, Ngân hàng, Ví, v.v.).
  - Theo dõi công nợ khách hàng (`Khách còn nợ`).
  - Xem lịch sử giao dịch tài chính gần đây.
- **Tab Danh mục (`dm`)**:
  - Thêm và sửa thông tin mặt hàng (Hàng hóa, Nguyên liệu, Vật tư).
  - Thiết lập định mức tiêu hao nguyên liệu (`BOM`) cho sản phẩm.
  - Xóa hoặc quản lý danh sách mặt hàng và định mức.
- **Tab Cài đặt (`cd`)**:
  - Cấu hình URL Google Sheets Web App và Token bảo mật.
  - Thực hiện đồng bộ dữ liệu thủ công (`Đồng bộ ngay`).
  - Tải xuống toàn bộ cơ sở dữ liệu dưới định dạng file SQL (`Tải dữ liệu SQL cho SQLite`).

## 6. Hướng dẫn cài đặt và chạy
Vì đây là ứng dụng web tĩnh, bạn không cần cài đặt môi trường phức tạp (Node.js, Python,...):

1. Tải hoặc clone mã nguồn về máy tính.
2. Mở file `index.html` trực tiếp bằng trình duyệt web bất kỳ (Chrome, Firefox, Edge, Safari).
3. (Khuyến nghị) Sử dụng tiện ích mở rộng **Live Server** trên VS Code để chạy ứng dụng qua một local server nhỏ nếu cần.
