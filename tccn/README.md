# README.md

Ứng dụng web **tccn** (Quản lý tài chính cá nhân và kinh doanh) là một ứng dụng web tĩnh chạy hoàn toàn trên trình duyệt, lưu trữ dữ liệu tại máy cục bộ qua `localStorage` và hỗ trợ đồng bộ hóa dữ liệu 2 chiều với Google Sheets Web App, kèm theo tính năng xuất dữ liệu định dạng SQL.

---

## 1. Mô tả ứng dụng
Ứng dụng được thiết kế theo phong cách giao diện di động trước (`mobile-first`), gọn nhẹ, sử dụng Tailwind CSS qua CDN, hỗ trợ các nghiệp vụ quản lý tài chính và kho hàng thực tế:
- **Quản lý Kho & Bán hàng**: Ghi nhận nhập kho, xuất kho, bán hàng và tự động chốt kho trừ nguyên liệu theo định mức (`BOM`).
- **Quản lý Tài chính**: Theo dõi các giao dịch Thu, Chi, Chuyển khoản phân loại theo lĩnh vực (Kinh doanh, Gia đình, Cá nhân) và theo dõi công nợ khách hàng.
- **Quản lý Danh mục**: Quản lý mặt hàng (Hàng hóa bán, Nguyên liệu, Vật tư), đơn vị tính, giá bán và thiết lập định mức tiêu hao nguyên liệu.
- **Đồng bộ & Xuất dữ liệu**: Đồng bộ dữ liệu 2 chiều với Google Sheets Web App và xuất cơ sở dữ liệu dưới dạng file SQL (`.sql`) tương thích với SQLite.

---

## 2. Kiến trúc
- **Frontend-only**: Chạy trực tiếp trên trình duyệt web, không yêu cầu máy chủ backend phức tạp.
- **Giao diện**: Sử dụng Tailwind CSS, bố cục đáp ứng (`responsive`) với thanh điều hướng nằm ở cạnh dưới trên thiết bị di động.
- **Lưu trữ cục bộ**: Sử dụng `localStorage` của trình duyệt dưới dạng các bảng mô phỏng cơ sở dữ liệu quan hệ.
- **Đồng bộ dữ liệu**: Giao tiếp qua HTTP `POST` request (định dạng JSON chứa `token` và `data`) với Google Apps Script Web App.

---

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

---

## 4. Cấu trúc dữ liệu
Cơ sở dữ liệu của ứng dụng được quản lý qua `localStorage` (`storage.js`) gồm 5 bảng chính tương thích với mô hình dữ liệu trong `db/schema.sql`:

1. **`DanhMuc`** (Mặt hàng, nguyên liệu, vật tư):
   - Trường: `id`, `ten`, `loai` (`HANGHOA`, `NGUYENLIEU`, `VATTU`), `dvt`, `ton_dau`, `gia`, `updated_at`, `deleted`.
2. **`DinhMuc`** (Định mức nguyên liệu cho sản phẩm):
   - Trường: `id`, `sp_id`, `nl_id`, `so_luong`, `updated_at`, `deleted`.
3. **`TaiChinh`** (Tài khoản tài chính / ví / công nợ):
   - Trường: `id`, `ten`, `so_du_dau`, `updated_at`, `deleted`.
4. **`TheKho`** (Thẻ kho - Lịch sử nhập, xuất, bán):
   - Trường: `id`, `ngay`, `loai` (`NHAP`, `XUAT`, `BAN`), `hang_id`, `so_luong`, `da_chot`, `updated_at`, `deleted`.
5. **`GiaoDich`** (Giao dịch tài chính):
   - Trường: `id`, `ngay`, `loai` (`THU`, `CHI`, `CHUYEN`), `loai_hinh` (`KINHDOANH`, `GIADINH`, `CANHAN`), `tai_khoan_id`, `tai_khoan_den`, `so_tien`, `doi_tac`, `ghi_chu`, `updated_at`, `deleted`.

*(Lưu ý: Các tệp `db/schema.sql` và `tccn-kd_2701schema.md` chứa định nghĩa đầy đủ cấu trúc bảng SQLite mở rộng cho các kế hoạch phát triển backend sau này).*

---

## 5. Các chức năng chính (Giao diện ứng dụng)
Ứng dụng được chia thành các tab quản lý chính thông qua thanh điều hướng:
- **Tổng quan (`tongquan`)**: Thống kê chỉ số sức khỏe tài chính (tổng thu, tổng chi, dòng tiền ròng, tỷ lệ tiết kiệm) và biểu đồ trực quan doanh thu/chi phí.
- **Bán & kho (`kho`)**: Ghi nhận bán hàng, nhập kho, theo dõi tồn kho thời gian thực, thực hiện chốt kho tự động trừ nguyên liệu theo định mức và xem lịch sử phiếu kho gần đây.
- **Tiền (`tien`)**: Thêm giao dịch Thu, Chi, Chuyển khoản, thống kê số dư các tài khoản, theo dõi công nợ khách hàng và xem danh sách giao dịch gần đây.
- **Danh mục (`dm`)**: Thêm/sửa mặt hàng (hàng hóa, nguyên liệu, vật tư) và thiết lập định mức tiêu hao nguyên liệu (`BOM`).
- **Cài đặt (`cd`)**: Cấu hình URL Google Sheets Web App cùng Token bảo mật, thực hiện đồng bộ dữ liệu thủ công (`Đồng bộ ngay`) và tải xuống tệp sao lưu dữ liệu SQL (`Tải dữ liệu SQL cho SQLite`).

---

## 6. Hướng dẫn cài đặt và chạy
Vì đây là một ứng dụng web tĩnh (`Static Web App`), bạn không cần cài đặt các môi trường phức tạp như Node.js hay cơ sở dữ liệu ngoài:

1. Tải hoặc clone toàn bộ mã nguồn của thư mục `tccn/` về máy tính.
2. Mở trực tiếp tệp `index.html` bằng bất kỳ trình duyệt web hiện đại nào (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari).
3. **Khuyên dùng**: Chạy ứng dụng thông qua một local server cục bộ (ví dụ: tiện ích mở rộng **Live Server** trên Visual Studio Code) để đảm bảo việc tải các tệp script diễn ra ổn định nhất.
