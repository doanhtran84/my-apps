# ghiChu

Ứng dụng web quản lý ghi chú đơn giản, gọn gàng, giúp người dùng lưu giữ ý tưởng nhanh chóng trực tiếp trên trình duyệt.

## 📋 Mô tả ứng dụng
"ghiChu" là một Single Page Application (SPA) thuần web, cho phép người dùng:
- Viết và thêm ghi chú mới.
- Hiển thị danh sách ghi chú theo thứ tự mới nhất lên đầu.
- Tìm kiếm nhanh nội dung ghi chú theo từ khóa.
- Xóa ghi chú không cần thiết.
- Tự động lưu trữ dữ liệu thông qua `LocalStorage` của trình duyệt.

## 🏗️ Kiến trúc
Ứng dụng được xây dựng theo mô hình Front-end thuần (Vanilla JavaScript + HTML5) kết hợp với thư viện CSS trực tuyến qua CDN:
- **HTML5**: Cấu trúc giao diện người dùng.
- **TailwindCSS**: Thư viện CSS giúp địnhスタイル (styling) giao diện nhanh chóng, hiện đại.
- **JavaScript (ES6+)**: Xử lý logic ứng dụng, thao tác DOM và quản lý trạng thái lưu trữ với `localStorage`.

## 📁 Cây thư mục
```text
ghiChu/
├── index.html
├── app.js
└── README.md
```

## 💾 Cấu trúc dữ liệu
Dữ liệu ghi chú được lưu trữ dưới dạng một mảng các đối tượng (Objects) trong `localStorage` với key là `'ghiChu_notes'`.

Cấu trúc của một đối tượng ghi chú:
```json
{
  "id": 1680000000000,
  "content": "Nội dung ghi chú mẫu..."
}
```
- `id`: Sử dụng timestamp (`Date.now()`) để làm định danh duy nhất và cũng là mốc thời gian tạo ghi chú.
- `content`: Chuỗi văn bản chứa nội dung ghi chú của người dùng.

## ⚡ Các chức năng
1. **Thêm ghi chú**: Nhập nội dung vào khung `textarea` và nhấn nút "Thêm ghi chú". Ghi chú mới sẽ được đưa lên đầu danh sách.
2. **Hiển thị danh sách**: Tự động render danh sách ghi chú, kèm theo thời gian định dạng theo chuẩn Việt Nam (`vi-VN`). Hiển thị trạng thái trống ("Chưa có ghi chú nào") nếu không có dữ liệu.
3. **Tìm kiếm ghi chú**: Nhập từ khóa vào ô tìm kiếm để lọc nhanh các ghi chú có chứa nội dung khớp với từ khóa theo thời gian thực.
4. **Xóa ghi chú**: Nhấn vào biểu tượng thùng rác ở mỗi thẻ ghi chú để xóa nó khỏi danh sách và cập nhật lại giao diện cũng như `localStorage`.
5. **Lưu trữ tự động**: Mọi thao tác thêm/xóa đều được lưu tự động vào trình duyệt thông qua `LocalStorage`.

## 🚀 Hướng dẫn cài đặt và chạy
Vì ứng dụng hoàn toàn sử dụng mã nguồn tĩnh (HTML/JS) và tải TailwindCSS qua CDN, bạn không cần cài đặt các gói phụ thuộc (như Node.js, npm) phức tạp.

1. Tải hoặc clone thư mục chứa mã nguồn (`index.html`, `app.js`).
2. Mở file `index.html` trực tiếp bằng trình duyệt web của bạn (Chrome, Firefox, Edge, Safari...).
3. Hoặc sử dụng tính năng **Live Server** (nếu dùng VS Code) để trải nghiệm tốt nhất.
