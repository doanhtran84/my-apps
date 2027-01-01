# AI-CONTEXT: ghiChu

## Nguyên tắc
- HTML, TailwindCSS CDN, JavaScript thuần. Code gọn, ít file.
- Chỉ sửa đoạn cần thiết, không làm mất chức năng đã có.
- Không ghi mật khẩu, token, key vào code hay tài liệu.
- Backend (nếu có) nằm ở functions/ tại gốc repo, muốn sửa phải báo chủ dự án.

## Quy trình cho AI tiếp quản
1. Đọc file này và mã nguồn.
2. Làm 1 việc trong "Cần phát triển" hoặc theo yêu cầu của chủ dự án.
3. Trả về đoạn code sửa, ghi rõ file và vị trí.
4. Cập nhật "Đã hoàn thành", "Cần phát triển".
5. Thêm 1 dòng đầu "Nhật ký bàn giao": - ngày | tên AI | việc đã làm | file

## Tổng quan
- Tên ứng dụng: "ghiChu" - Web app quản lý ghi chú cá nhân đơn giản.
- Công nghệ sử dụng: HTML5, JavaScript thuần (Vanilla JS), TailwindCSS (qua CDN).
- Lưu trữ dữ liệu: Sử dụng `localStorage` của trình duyệt.

## Kiến trúc và cây thư mục
```text
ghiChu/
├── index.html  # Giao diện chính (UI) và cấu trúc HTML
└── app.js      # Logic xử lý sự kiện, render, và tương tác LocalStorage
```

## Cấu trúc dữ liệu và API
- Cấu trúc một đối tượng ghi chú (`Note`):
  ```json
  {
    "id": 1680000000000,
    "content": "Nội dung ghi chú..."
  }
  ```
- API / LocalStorage Key:
  - Key: `ghiChu_notes` (lưu trữ mảng chứa các đối tượng ghi chú dưới dạng chuỗi JSON).

## Đã hoàn thành
- Giao diện responsive, hiện đại với TailwindCSS.
- Thêm ghi chú mới (tự động gắn ID bằng timestamp, đưa lên đầu danh sách).
- Hiển thị danh sách ghi chú kèm thời gian tạo định dạng tiếng Việt.
- Xóa ghi chú theo ID.
- Tìm kiếm nhanh ghi chú theo từ khóa trong nội dung.
- Xử lý trạng thái trống (empty state) khi chưa có ghi chú.
- Lưu trữ dữ liệu bền vững trên `localStorage`.

## Cần phát triển (xếp theo ưu tiên)
1. Tính năng chỉnh sửa (sửa nội dung) ghi chú đã có.
2. Thêm phân loại/nhãn (tags) hoặc màu sắc cho ghi chú.
3. Xuất/nhập dữ liệu ghi chú (Backup/Restore JSON).
4. Đồng bộ dữ liệu lên cloud/backend.

## Lưu ý, lỗi đã biết
- Dữ liệu hoàn toàn phụ thuộc vào trình duyệt hiện tại (LocalStorage có thể bị mất nếu người dùng xóa cache trình duyệt).
- Chưa có tính năng phân trang hoặc ảo hóa danh sách (có thể chậm nếu số lượng ghi chú quá lớn).

## Nhật ký bàn giao
- 2027-01-01 | Bot Telegram | Cập nhật | app.js, index.html
