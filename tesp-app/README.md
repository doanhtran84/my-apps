# Tesp App - Ứng dụng ghi chú đơn giản

Tesp App là một ứng dụng web đơn giản giúp người dùng quản lý ghi chú trực tiếp trên trình duyệt web.

---

## 1. Mô tả ứng dụng
Ứng dụng cho phép người dùng thực hiện các thao tác CRUD cơ bản đối với ghi chú:
- Tạo ghi chú mới (tiêu đề và nội dung).
- Xem danh sách ghi chú, được sắp xếp theo thời gian cập nhật mới nhất.
- Chỉnh sửa ghi chú đã có.
- Xóa ghi chú.
- Hỗ trợ chuyển đổi giao diện sáng / tối (Light/Dark mode) và tự động lưu trạng thái giao diện.
- Dữ liệu được lưu trữ trực tiếp trên trình duyệt thông qua `localStorage`.

---

## 2. Kiến trúc
Ứng dụng được xây dựng theo mô hình Single-Page Application (SPA) thuần túy chạy hoàn toàn ở phía client (Client-side), không sử dụng server backend riêng biệt.

- **HTML5**: Cấu trúc giao diện trang web.
- **Tailwind CSS (CDN)**: Thư viện CSS giúp thiết kế giao diện linh hoạt, hỗ trợ responsive và Dark mode.
- **FontAwesome (CDN)**: Cung cấp các biểu tượng (icons).
- **Vanilla JavaScript**: Xử lý logic ứng dụng, thao tác DOM, quản lý state và lưu trữ dữ liệu với `localStorage`.

---

## 3. Cây thư mục
```text
tesp-app/
├── index.html
└── README.md
```

---

## 4. Cấu trúc dữ liệu
Dữ liệu ghi chú được lưu trữ trong `localStorage` dưới dạng một mảng JSON với key là `'tesp_notes'`. Trạng thái giao diện được lưu với key `'theme'`.

Mỗi đối tượng ghi chú (Note object) có cấu trúc như sau:
```json
{
  "id": "1698745678901",
  "title": "Tiêu đề ghi chú",
  "content": "Nội dung chi tiết của ghi chú...",
  "updatedAt": "2023-10-31T08:00:00.000Z"
}
```

- `id`: Chuỗi định danh duy nhất (được tạo dựa trên `Date.now()`).
- `title`: Tiêu đề của ghi chú (chuỗi).
- `content`: Nội dung của ghi chú (chuỗi).
- `updatedAt`: Thời gian tạo hoặc cập nhật gần nhất dưới định dạng ISO string.

---

## 5. Các chức năng
- **Thêm ghi chú**: Nhập tiêu đề và nội dung vào form phía trên, sau đó bấm "Lưu ghi chú".
- **Hiển thị danh sách**: Tự động hiển thị danh sách dạng lưới, sắp xếp theo thời gian mới nhất, kèm theo số lượng ghi chú hiện có. Hiển thị trạng thái trống nếu chưa có ghi chú nào.
- **Sửa ghi chú**: Nhấn vào biểu tượng cây bút trên thẻ ghi chú để đưa dữ liệu lên form, chỉnh sửa và bấm "Cập nhật". Có thể bấm "Hủy" để dừng quá trình sửa.
- **Xóa ghi chú**: Nhấn vào biểu tượng thùng rác trên thẻ ghi chú (có hộp thoại xác nhận trước khi xóa).
- **Chế độ sáng/tối**: Nhấn vào biểu tượng mặt trăng/mặt trời ở góc trên bên phải để chuyển đổi qua lại giữa Dark mode và Light mode.

---

## 6. Hướng dẫn cài đặt và chạy
Vì ứng dụng hoàn toàn chạy trên client-side (HTML/JS thuần qua CDN), bạn không cần cài đặt môi trường phức tạp như Node.js hay cơ sở dữ liệu.

1. Tải hoặc clone mã nguồn vào máy tính của bạn.
2. Đảm bảo cấu trúc thư mục chứa file `index.html`.
3. Mở file `index.html` trực tiếp bằng bất kỳ trình duyệt web nào hiện đại (Chrome, Firefox, Edge, Safari) để sử dụng ứng dụng.
