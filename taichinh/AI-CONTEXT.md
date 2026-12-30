# AI-CONTEXT: taichinh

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
- Tên web app: "taichinh" (Quản lý tài chính gia đình).
- Công nghệ: HTML5, TailwindCSS (CDN), Chart.js, Vanilla JavaScript (ES6+).
- Tính năng chính: Quản lý thu/chi, phân loại danh mục, phân quyền theo thành viên, thiết lập hạn mức ngân sách tháng và cảnh báo, đồng bộ dữ liệu qua API với xác thực `X-User`/`X-Key`.

## Kiến trúc và cây thư mục
- `taichinh/index.html`: Giao diện chính chứa các thành phần Dashboard, Form, Bảng dữ liệu và các Modal (Đăng nhập, Hạn mức).
- `taichinh/app.js`: Logic giao diện, quản lý state, xử lý sự kiện DOM, vẽ biểu đồ Chart.js và tính toán thống kê.
- `taichinh/db.js`: Tầng kết nối dữ liệu, gọi API `/api/data` kèm header xác thực `X-User`/`X-Key` và lưu cache LocalStorage.
- `taichinh/style.css`: Tùy chỉnh CSS bổ sung, thanh cuộn, font chữ Inter và hiệu ứng animation.

## Cấu trúc dữ liệu và API
- Giao dịch (`Transaction`):
  - `id`: Định danh duy nhất (string).
  - `type`: Loại giao dịch (`income` hoặc `expense`).
  - `amount`: Số tiền (number).
  - `category`: Danh mục (Ăn uống, Lương, ...).
  - `member`: Thành viên thực hiện (Bố, Mẹ, Con cái, Chung).
  - `date`: Ngày giao dịch (YYYY-MM-DD).
  - `note`: Ghi chú tùy chọn.
  - `owner`: Người tạo bản ghi.
  - `mine`: Cờ xác định quyền chỉnh sửa (boolean).
- API Endpoint: `/api/data`
  - `GET`: Lấy danh sách giao dịch.
  - `POST`: Thêm mới giao dịch.
  - `PUT`: Cập nhật giao dịch (truyền ID qua query param).
- Xác thực: Sử dụng header `X-User` và `X-Key` lưu trong `localStorage`.

## Đã hoàn thành
- Xây dựng giao diện Responsive với TailwindCSS và các biểu đồ thống kê bằng Chart.js.
- Cơ chế đăng nhập bắt buộc, kiểm tra thông tin xác thực qua header `X-User`/`X-Key`.
- CRUD giao dịch (Thêm, Sửa, Xem danh sách) với phân quyền chỉ cho phép sửa bản ghi do chính mình tạo (`mine`).
- Lọc giao dịch theo kỳ báo cáo (Tuần, Tháng, Quý, 6 Tháng, Năm) và theo thành viên.
- Tính toán tổng thu, tổng chi, số dư và tỷ lệ sử dụng ngân sách.
- Tính năng cảnh báo vượt hạn mức ngân sách (trên 80% và trên 100%).
- Đồng bộ dữ liệu cũ từ LocalStorage lên server.

## Cần phát triển (xếp theo ưu tiên)
- Bổ sung tính năng Xóa giao dịch (với phân quyền tương tự tính năng Sửa).
- Mở rộng quản lý danh mục tùy chỉnh thay vì dùng danh mục cứng.
- Thêm tính năng xuất dữ liệu ra file Excel hoặc PDF.
- Hỗ trợ đa ngôn ngữ hoặc tùy chỉnh đơn vị tiền tệ.

## Lưu ý, lỗi đã biết
- Ứng dụng bắt buộc phải đăng nhập (nhập `X-User` và `X-Key`) mới có thể thao tác với dữ liệu trên giao diện chính.
- Chưa xử lý phân trang cho danh sách giao dịch nếu số lượng bản ghi quá lớn.

## Nhật ký bàn giao
- 2026-12-30 | Bot Telegram | Tổng hợp dự án | -
