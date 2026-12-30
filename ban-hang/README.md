# Ứng dụng Web Bán Hàng (Quản Lý Quán Cà Phê & Nước Ép)

Ứng dụng web đơn trang (SPA) hỗ trợ quản lý thực đơn, bán hàng (POS), xem lịch sử đơn hàng và báo cáo doanh thu tối ưu cho thiết bị di động.

## 1. Mô tả ứng dụng
- **Xác thực**: Đăng nhập bằng tài khoản quản trị cục bộ (lưu phiên trong `localStorage`).
- **Quản lý thực đơn**: Thêm, sửa món ăn/đồ uống, phân loại theo nhóm (Cà phê, Nước ép, Đá xay, Khác), và bật/tắt trạng thái kinh doanh.
- **Bán hàng (POS)**: Chọn món đang bán từ thực đơn vào giỏ hàng, tùy chỉnh số lượng, chọn phương thức thanh toán (Tiền mặt / Chuyển khoản) và lưu đơn hàng.
- **Lịch sử đơn hàng**: Xem danh sách các đơn hàng đã tạo, hiển thị thông tin chi tiết và hỗ trợ hủy đơn hàng.
- **Báo cáo doanh thu**: Thống kê tổng doanh thu, tổng số đơn hàng (không tính đơn hủy), phân loại hình thức thanh toán và danh sách món bán chạy.

## 2. Kiến trúc
- **Frontend**: HTML5, Tailwind CSS (qua CDN), FontAwesome icons, Vanilla JavaScript (DOM manipulation).
- **Backend/API**: Giao tiếp với API bên ngoài qua endpoint `/api/data?app=ban-hang` sử dụng các phương thức `GET`, `POST`, `PUT` kèm header xác thực (`X-User`, `X-Key`).

## 3. Cây thư mục
```text
ban-hang/
├── index.html
├── app.js
└── README.md
```

## 4. Cấu trúc dữ liệu
Ứng dụng làm việc với các đối tượng dữ liệu lưu trữ qua API với cấu trúc:

- **Bản ghi Món (`type: 'mon'`)**:
  ```json
  {
    "id": "string_or_number",
    "type": "mon",
    "ten": "Tên món",
    "gia": 25000,
    "nhom": "Cà phê", 
    "active": true
  }
  ```
  *(Các nhóm hợp lệ: "Cà phê", "Nước ép", "Đá xay", "Khác". `active` xác định món còn bán hay ngừng bán).*

- **Bản ghi Đơn hàng (`type: 'don'`)**:
  ```json
  {
    "id": "string_or_number",
    "type": "don",
    "items": [
      {
        "ten": "Tên món",
        "gia": 25000,
        "sl": 2
      }
    ],
    "tong": 50000,
    "thanhToan": "Tiền mặt",
    "ngay": "2023-10-25T10:00:00.000Z",
    "trangThai": "xong"
  }
  ```
  *(Trạng thái đơn hàng: `"xong"` hoặc `"huy"`).*

## 5. Các chức năng chi tiết
1. **Đăng nhập / Đăng xuất**:
   - Tài khoản mặc định: `admin` / `123456`.
   - Lưu thông tin xác thực vào `localStorage` (`ban_hang_user`, `ban_hang_key`).
2. **Tab Quản lý**:
   - Lọc món theo danh mục (Tất cả, Cà phê, Nước ép, Đá xay, Khác).
   - Thêm món mới hoặc chỉnh sửa thông tin món hiện có (Tên, Giá, Nhóm, Trạng thái hoạt động).
3. **Tab Bán hàng (POS)**:
   - Hiển thị danh sách các món đang kinh doanh (`active !== false`).
   - Thêm món vào giỏ hàng, tăng/giảm số lượng hoặc xóa món.
   - Chọn phương thức thanh toán (Tiền mặt hoặc Chuyển khoản).
   - Gửi đơn hàng lên hệ thống và làm trống giỏ hàng sau khi thanh toán thành công.
4. **Tab Lịch sử**:
   - Hiển thị danh sách đơn hàng đã thực hiện, sắp xếp theo thời gian mới nhất.
   - Cung cấp tính năng hủy đơn hàng.
5. **Tab Báo cáo**:
   - Thống kê tổng doanh thu, số lượng đơn hàng hợp lệ.
   - Tổng hợp doanh thu theo phương thức thanh toán.
   - Thống kê top 5 món bán chạy nhất.

## 6. Hướng dẫn cài đặt và chạy
Vì ứng dụng sử dụng các tệp tĩnh và gọi API qua đường dẫn tương đối (`/api/data?app=ban-hang`), bạn cần chạy ứng dụng thông qua một Local Server có hỗ trợ định tuyến API hoặc chạy trong môi trường tích hợp sẵn endpoint tương ứng.

1. Đặt thư mục `ban-hang` vào máy chủ web cục bộ của bạn (hoặc môi trường backend hỗ trợ API endpoint `/api/data`).
2. Mở trình duyệt và truy cập đến file `index.html` thông qua server.
3. Đăng nhập bằng thông tin mặc định:
   - **Tên đăng nhập**: `admin`
   - **Mật khẩu**: `123456`
