# Hướng dẫn sử dụng & Tài liệu kỹ thuật: Ứng dụng Web Bán Hàng (ban-hang)

Ứng dụng web đơn trang (SPA) quản lý quán cà phê & nước ép, tối ưu cho giao diện thiết bị di động, được xây dựng bằng HTML, Tailwind CSS và JavaScript thuần.

---

## 1. Mô tả ứng dụng
Ứng dụng phục vụ cho mô hình kinh doanh đơn phiên bản (single-user), gồm các tính năng thực tế có sẵn trong mã nguồn:
- **Đăng nhập hệ thống**: Xác thực tài khoản quản trị viên cố định (`admin` / `123456`) và lưu phiên đăng nhập thông qua `localStorage`. Tự động đăng xuất khi gặp lỗi xác thực API (401/403).
- **Quản lý thực đơn**: Thêm mới, chỉnh sửa thông tin món ăn/đồ uống, phân loại theo nhóm (Cà phê, Nước ép, Đá xay, Khác) và bật/tắt trạng thái kinh doanh (`active`).
- **Bán hàng (POS)**: Chọn nhanh các món đang kinh doanh vào giỏ hàng, tùy chỉnh số lượng, chọn phương thức thanh toán (Tiền mặt hoặc Chuyển khoản) và lưu đơn hàng lên hệ thống.
- **Lịch sử đơn hàng**: Hiển thị danh sách các đơn hàng theo thời gian mới nhất (theo múi giờ Việt Nam), hỗ trợ thao tác hủy đơn hàng.
- **Báo cáo doanh thu**: Thống kê tổng doanh thu, tổng số đơn hàng hợp lệ (loại trừ đơn hủy), phân loại doanh thu theo phương thức thanh toán và danh sách top 5 món bán chạy nhất.

---

## 2. Kiến trúc
- **Frontend**: HTML5, Tailwind CSS (qua CDN), FontAwesome Icons, JavaScript thuần (Vanilla JS) xử lý DOM và State trực tiếp.
- **Backend / API**: Giao tiếp qua endpoint duy nhất `/api/data?app=ban-hang` sử dụng các phương thức `GET`, `POST`, `PUT` (kèm theo tham số `&id=...` khi cập nhật món) kèm theo thông tin xác thực đặt tại header (`X-User`, `X-Key`, `Content-Type: application/json`).

---

## 3. Cây thư mục
Dựa trên cấu trúc thực tế của mã nguồn:
```text
ban-hang/
├── AI-CONTEXT.md
├── README.md
├── index.html
├── app.js
└── ban-hang/
    ├── AI-CONTEXT.md
    └── app.js
```

---

## 4. Cấu trúc dữ liệu
Ứng dụng sử dụng cấu trúc dữ liệu JSON để lưu trữ thông qua API:

### Bản ghi Món (`type: 'mon'`)
```json
{
  "id": "string_or_number",
  "type": "mon",
  "ten": "Cà phê sữa đá",
  "gia": 25000,
  "nhom": "Cà phê",
  "active": true
}
```
*(Các nhóm hợp lệ: `"Cà phê"`, `"Nước ép"`, `"Đá xay"`, `"Khác"`. Thuộc tính `active` quyết định món có hiển thị trên màn hình bán hàng hay không).*

### Bản ghi Đơn hàng (`type: 'don'`)
```json
{
  "id": "string_or_number",
  "type": "don",
  "items": [
    {
      "ten": "Cà phê sữa đá",
      "gia": 25000,
      "sl": 2
    }
  ],
  "tong": 50000,
  "thanhToan": "Tiền mặt",
  "ngay": "2026-12-31T00:00:00.000Z",
  "trangThai": "xong"
}
```
*(Trạng thái đơn hàng hỗ trợ: `"xong"` hoặc `"huy"`).*

---

## 5. Các chức năng chính
1. **Đăng nhập / Đăng xuất**:
   - Tài khoản mặc định cố định trong mã nguồn: `admin` / `123456`.
   - Thông tin phiên được lưu giữ tại `localStorage` (`ban_hang_user`, `ban_hang_key`).
2. **Quản lý món**:
   - Lọc danh sách món theo danh mục (Tất cả, Cà phê, Nước ép, Đá xay, Khác).
   - Thêm món mới hoặc chỉnh sửa thông tin (Tên, Giá, Nhóm, Trạng thái kinh doanh `active`).
3. **Bán hàng (POS)**:
   - Hiển thị danh sách các món đang mở bán (`active !== false`).
   - Thêm món vào giỏ hàng, tăng/giảm số lượng sản phẩm.
   - Chọn hình thức thanh toán (Tiền mặt / Chuyển khoản) và gửi đơn hàng lên hệ thống.
4. **Lịch sử đơn hàng**:
   - Xem danh sách đơn hàng đã thực hiện, sắp xếp theo thời gian mới nhất.
   - Cho phép hủy đơn hàng trực tiếp từ giao diện (`trangThai` chuyển thành `'huy'`).
5. **Báo cáo doanh thu**:
   - Tổng hợp doanh thu và số lượng đơn hàng hợp lệ (không tính đơn hủy).
   - Thống kê tỷ trọng thanh toán theo Tiền mặt và Chuyển khoản.
   - Liệt kê top 5 món bán chạy nhất dựa trên số lượng tiêu thụ theo múi giờ Việt Nam.

---

## 6. Hướng dẫn cài đặt và chạy
Do ứng dụng gọi API trực tiếp qua đường dẫn tương đối `/api/data?app=ban-hang`, bạn cần chạy ứng dụng thông qua một máy chủ web cục bộ (Local Server) hoặc môi trường backend hỗ trợ sẵn endpoint API tương ứng:

1. Đặt mã nguồn vào thư mục của máy chủ web cục bộ.
2. Mở trình duyệt và truy cập vào tệp `index.html` thông qua server.
3. Đăng nhập bằng tài khoản mặc định:
   - **Tên đăng nhập**: `admin`
   - **Mật khẩu**: `123456`
