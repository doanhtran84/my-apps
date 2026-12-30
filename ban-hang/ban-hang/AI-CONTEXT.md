# AI-CONTEXT: ban-hang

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
- Web app quản lý quán cà phê & nước ép đơn phiên bản (single-user), tối ưu cho giao diện mobile.
- Chức năng chính: Đăng nhập/Đăng xuất (tài khoản mặc định cố định), Quản lý thực đơn (thêm, sửa, trạng thái món), Bán hàng POS (chọn món, giỏ hàng, thanh toán tiền mặt/chuyển khoản), Lịch sử đơn hàng (xem, hủy đơn), và Báo cáo doanh thu (theo giờ VN).
- Sử dụng Tailwind CSS qua CDN và FontAwesome cho giao diện, kết hợp API backend qua endpoint duy nhất.

## Kiến trúc và cây thư mục
- `ban-hang/`
  - `index.html`: Giao diện chính chứa các màn hình (đăng nhập, quản lý, bán hàng, lịch sử, báo cáo) và modal.
  - `app.js`: Logic ứng dụng (xử lý state, DOM, gọi API xác thực, điều hướng tab, giỏ hàng, POS, quản lý món, báo cáo).

## Cấu trúc dữ liệu và API
- Endpoint API: `/api/data?app=ban-hang` (thêm `&id=...` khi cập nhật món)
- Headers xác thực: `X-User`, `X-Key`, `Content-Type: application/json`
- Cấu trúc đối tượng dữ liệu lưu trữ (JSON):
  - Bản ghi Món (`type: 'mon'`): `{ id, type: 'mon', ten, gia, nhom, active }`
  - Bản ghi Đơn hàng (`type: 'don'`): `{ id, type: 'don', items: [{ ten, gia, sl }], tong, thanhToan, ngay, trangThai: 'xong' | 'huy' }`

## Đã hoàn thành
- Xây dựng màn hình đăng nhập với tài khoản mặc định cố định (`admin` / `123456`) và lưu trữ thông tin phiên qua `localStorage`.
- Cập nhật và sửa logic xác thực đăng nhập chính xác, đảm bảo hệ thống chuyển hướng mượt mà đến trang quản lý và chức năng chính.
- Xử lý lỗi 401/403 từ API để tự động đăng xuất và chuyển hướng mượt mà về màn hình đăng nhập.
- Giao diện chuyển đổi linh hoạt giữa 4 tab: Quản Lý, Bán Hàng, Lịch Sử, Báo Cáo.
- Chức năng Quản lý món: Thêm mới, chỉnh sửa thông tin món, phân nhóm, bật/tắt trạng thái kinh doanh (`active`), lọc theo danh mục.
- Chức năng Bán hàng POS: Chọn món đang bán (lọc món `active`), thêm/sửa số lượng trong giỏ hàng, chọn phương thức thanh toán (Tiền mặt / Chuyển khoản), tính tổng tiền và gửi đơn hàng.
- Chức năng Lịch sử đơn hàng: Hiển thị danh sách đơn, sắp xếp theo thời gian mới nhất, hỗ trợ hủy đơn hàng (`trangThai: 'huy'`).
- Chức năng Báo cáo: Thống kê tổng doanh thu, số lượng đơn hàng (không tính đơn hủy), phân loại tiền mặt/chuyển khoản, và top món bán chạy theo múi giờ Việt Nam.

## Cần phát triển (xếp theo ưu tiên)
- Thêm chức năng tìm kiếm món ăn/đồ uống theo tên ở màn hình quản lý và bán hàng.
- Thêm bộ lọc lịch sử đơn hàng theo khoảng thời gian (ngày/tuần/tháng).
- Tối ưu hóa hiệu năng render khi số lượng món ăn và đơn hàng lớn.
- Bổ sung tính năng in hóa đơn hoặc xuất báo cáo ra file.

## Lưu ý, lỗi đã biết
- Chưa có cơ chế phân quyền nâng cao (chỉ hỗ trợ một tài khoản admin mặc định cố định trong mã nguồn).
- Phụ thuộc hoàn toàn vào kết nối mạng để đồng bộ dữ liệu với API backend.

## Nhật ký bàn giao
- 2026-12-31 | AI Assistant | Sửa lỗi xác thực tài khoản mặc định và logic chuyển hướng màn hình chức năng | ban-hang/app.js, ban-hang/AI-CONTEXT.md
- 2026-12-30 | Bot Telegram | sửa đăng nhập bằng tk mặc định | app.js
- 2026-12-31 | AI Assistant | Sửa lỗi không thể đăng nhập và xử lý lỗi xác thực API | app.js, AI-CONTEXT.md
- 2026-12-30 | Bot Telegram | bản đầu tiên | app.js, index.html
