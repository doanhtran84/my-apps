# README.md

Ứng dụng web quản lý tài chính cá nhân và kinh doanh (`tccn`) chạy hoàn toàn trên trình duyệt, lưu trữ dữ liệu tại máy cục bộ qua `localStorage` và hỗ trợ đồng bộ với Google Sheets Web App cùng tính năng xuất dữ liệu định dạng SQL.

## 1. Mô tả ứng dụng
Ứng dụng được thiết kế theo phong cách mobile-first, gọn nhẹ với Tailwind CSS, phục vụ các nghiệp vụ:
- **Quản lý Kho & Bán hàng**: Ghi nhận nhập kho, xuất kho, bán hàng và chốt kho tự động trừ nguyên liệu theo định mức (`BOM`).
- **Quản lý Tài chính**: Theo dõi các giao dịch Thu, Chi, Chuyển khoản phân theo lĩnh vực (Kinh doanh, Gia đình, Cá nhân) và quản lý công nợ khách hàng.
- **Quản lý Danh mục**: Quản lý mặt hàng (Hàng hóa bán, Nguyên liệu, Vật tư), đơn vị tính, giá bán và định mức tiêu hao nguyên liệu.
- **Đồng bộ & Xuất dữ liệu**: Đồng bộ dữ liệu 2 chiều với Google Sheets Web App và xuất cơ sở dữ liệu dưới dạng file SQL (`.sql`).

## 2. Kiến trúc
- **Frontend-only**: Chạy trực tiếp trên trình duyệt, không yêu cầu máy chủ backend riêng biệt.
- **Giao diện**: Sử dụng Tailwind CSS qua CDN, thiết kế đáp ứng (responsive) với thanh điều hướng ở cạnh dưới trên thiết bị di động.
- **Lưu trữ cục bộ**: Sử dụng `localStorage` của trình duyệt.
- **Đồng bộ dữ liệu**: Giao tiếp qua HTTP `POST` request (định dạng JSON) với Google Apps Script Web App.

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
Cơ sở dữ liệu gồm 5 bảng chính được quản lý trong `localStorage` (tương thích cấu trúc SQLite):

1. **`DanhMuc`** (Mặt hàng, nguyên liệu, vật tư):
   - `id`, `ten`, `loai` (`HANGHOA`, `NGUYENLIEU`, `VATTU`), `dvt`, `ton_dau`, `gia`, `updated_at`, `deleted`.
2. **`DinhMuc`** (Định mức nguyên liệu cho sản phẩm):
   - `id`, `sp_id`, `nl_id`, `so_luong`, `updated_at`, `deleted`.
3. **`TaiChinh`** (Tài khoản tài chính / ví / công nợ):
   - `id`, `ten`, `so_du_dau`, `updated_at`, `deleted`.
4. **`TheKho`** (Thẻ kho - Lịch sử nhập, xuất, bán):
   - `id`, `ngay`, `loai` (`NHAP`, `XUAT`, `BAN`), `hang_id`, `so_luong`, `da_chot`, `updated_at`, `deleted`.
5. **`GiaoDich`** (Giao dịch tài chính):
   - `id`, `ngay`, `loai` (`THU`, `CHI`, `CHUYEN`), `loai_hinh` (`CANHAN`, `GIADINH`, `KINHDOANH`), `tai_khoan_id`, `tai_khoan_den`, `so_tien`, `doi_tac`, `ghi_chu`, `updated_at`, `deleted`.

## 5. Các chức năng chính
- **Tab Bán & kho (`kho`)**: Ghi nhận bán hàng, nhập kho, theo dõi tồn kho thời gian thực, thực hiện chốt kho tự động trừ nguyên liệu và xem lịch sử phiếu kho.
- **Tab Tiền (`tien`)**: Thêm giao dịch Thu, Chi, Chuyển khoản, thống kê số dư các tài khoản, theo dõi công nợ khách hàng và xem lịch sử giao dịch tài chính.
- **Tab Danh mục (`dm`)**: Thêm/sửa mặt hàng (hàng hóa, nguyên liệu, vật tư) và thiết lập định mức tiêu hao nguyên liệu (`BOM`).
- **Tab Cài đặt (`cd`)**: Cấu hình URL Google Sheets Web App cùng Token, thực hiện đồng bộ dữ liệu thủ công và tải xuống file SQL (`tccn-data.sql`).

## 6. Hướng dẫn cài đặt và chạy
Vì là ứng dụng web tĩnh, bạn không cần cài đặt môi trường phức tạp:
1. Tải hoặc clone mã nguồn của thư mục `tccn/` về máy.
2. Mở trực tiếp file `index.html` bằng bất kỳ trình duyệt web hiện đại nào (Chrome, Firefox, Edge, Safari).
3. (Tùy chọn) Chạy qua một local server (ví dụ: tiện ích **Live Server** trên VS Code) để có trải nghiệm tốt nhất.
