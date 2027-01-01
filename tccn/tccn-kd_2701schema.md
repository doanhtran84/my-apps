# TCCN-KD: Tài chính cá nhân, gia đình, kinh doanh

## 1. Tổng quan
- Chủ dự án vận hành quán nước nhỏ, không chuyên lập trình, dùng chủ yếu trên điện thoại.
- Chức năng: thu chi, chuyển tiền, nợ/vay, quỹ, kho, định mức, bán hàng nhanh.
- Bản hiện tại: Google Sheet + Apps Script (`Database.gs`, `Code.gs`, `Index.html` dùng TailwindCSS CDN, vanilla JS) + AppSheet.
- Mục tiêu tiếp theo: triển khai trên Cloudflare Pages + Workers.
- Cách làm việc: tiếng Việt, từng giai đoạn, code chạy được, hạn chế code thừa.

## 2. Cấu trúc dữ liệu
Kiểu: T = text, N = số, D = ngày `yyyy-MM-dd`, DT = `yyyy-MM-dd HH:mm:ss`. Mọi bảng có `id` T, khoá chính.

### GiaoDich
| Cột | Kiểu | Ghi chú |
|---|---|---|
| loai | T | Khoản thu / Khoản chi / Chuyển (bắt buộc) |
| soTien | N | > 0 |
| taiKhoanVao, taiKhoanRa | T | → DoiTuong (Nguồn tiền, Nợ/Vay) |
| quyThu, quyChi | T | → DoiTuong (Quỹ) |
| khoanGiaoDich | T | → DoiTuong (Khoản giao dịch) |
| noiDung, ghiChu | T | |
| ngay | D | mặc định hôm nay |
| nguoiThamGia, chuDe | T | nhiều giá trị, cách nhau ` , ` |
| hinhAnh | T | đường dẫn ảnh chứng từ |
| trangThai | T | Hoàn thành / Chờ xử lý / Chưa thanh toán / Nháp / Hủy bỏ |
| ketQuaXuLy | T | dùng khi Chờ xử lý |
| nguonTao, thoiGianTao, capNhatCuoi | T, DT, T | hệ thống ghi |

Không có cột `phamVi`: lấy từ Khoản giao dịch.

### DoiTuong
| Cột | Kiểu | Ghi chú |
|---|---|---|
| loai | T | Nguồn tiền / Quỹ / Nợ/Vay / Khoản giao dịch |
| ten | T | |
| phamVi | T | Kinh doanh / Gia đình / Cá nhân |
| nhom | T | Khoản thu / Khoản chi / Tiền mặt / Ngân hàng |
| giaTriKhoiTao | N | |
| ghiChu, trangThai | T | Đang dùng / Không dùng |
| thoiGianTao | DT | |

### HangHoa
| Cột | Kiểu | Ghi chú |
|---|---|---|
| loai | T | Hàng bán / Thành phẩm / Nguyên vật liệu / Vật tư/dụng cụ |
| ten, nhom | T | |
| giaBan, tonToiThieu, tonDau | N | |
| ghiChu, hinhAnh, nhan | T | |
| trangThai, capNhatCuoi | T | |

### QuyCach
| Cột | Kiểu | Ghi chú |
|---|---|---|
| maHang | T | → HangHoa |
| donViTinh | T | nhập tự do |
| heSoCoSo | N | đơn vị cơ sở = 1 |
| trangThai | T | |

### DinhMuc
| Cột | Kiểu | Ghi chú |
|---|---|---|
| thanhPham | T | → HangHoa (Thành phẩm) |
| nguyenLieu | T | → HangHoa (Nguyên vật liệu) |
| soLuong | N | theo đơn vị cơ sở, cho 1 đơn vị cơ sở thành phẩm |
| ghiChu, trangThai | T | |

### TheKho
| Cột | Kiểu | Ghi chú |
|---|---|---|
| nghiepVu | T | Xuất / Nhập / Kiểm kho / Điều chỉnh |
| hangHoa | T | → HangHoa |
| donViTinh | T | theo QuyCach |
| donGia, soLuong | N | |
| ngay | D | |
| heSoDVT | N | lưu cứng lúc tạo |
| slCoSo | N | soLuong × heSoDVT |
| giaVon | N | trên 1 đơn vị cơ sở |
| tonKiemKe, tonSoSach, chenhLech | N | đơn vị cơ sở |
| trangThai | T | Hoàn tất / Hủy bỏ |
| nguonTao, thoiGianTao, capNhatCuoi | T, DT, T | |

### CaiDat
Cột: `chucNang`, `thongSo`, `moTa`, `khoa` (bool), `trangThai` (Bật/Tắt), `nguoiTao`, `thoiGianTao`.

Nhóm `chucNang`: Loại giao dịch, Trạng thái giao dịch, Loại đối tượng, Phạm vi đối tượng, Nhóm đối tượng, Trạng thái đối tượng, Nghiệp vụ kho, Trạng thái thẻ kho, Loại hàng hoá, Nhóm hàng hoá, Trạng thái dữ liệu, Sao lưu - Tần suất (Tắt/Ngày/Tuần/Tháng), Sao lưu - Giờ, Sao lưu - Số bản giữ.

## 3. Nghiệp vụ
- **Số dư** = giaTriKhoiTao + tổng vào − tổng ra, chỉ tính `Hoàn thành`. Quỹ dùng quyThu/quyChi, loại khác dùng taiKhoanVao/Ra.
- **Nợ/Vay:** đi vay = Chuyển từ khoản nợ sang nguồn tiền. Số dư âm là mình nợ, dương là người khác nợ mình.
- **Kiểm tra giao dịch:** thu cần tài khoản vào, chi cần tài khoản ra, chuyển cần cả hai và khác nhau.
- **Tồn** = tonDau + Nhập + Điều chỉnh − Xuất (slCoSo, chỉ `Hoàn tất`). Cảnh báo khi tồn ≤ tonToiThieu.
- **Kiểm kho:** chỉ ghi chenhLech = tonKiemKe − tonSoSach, không đổi tồn. Sửa tồn bằng Điều chỉnh (±).
- **Giá vốn:** Nhập = donGia / heSoDVT. Nghiệp vụ khác = tổng (donGia × soLuong) / tổng slCoSo của các lần Nhập.
- **Định mức:** Xuất Thành phẩm tự tạo dòng Xuất nguyên liệu, số lượng = soLuong định mức × slCoSo, id `{idCha}_DM_{idNguyenLieu}`.
- **Bán hàng nhanh:** 1 Khoản thu (id `BH...`) + mỗi món 1 dòng Xuất id `{idGiaoDich}_{idHang}`. Giá lấy từ máy chủ. Món cần quy cách hệ số 1.
- **Xoá:** không xoá thật, chỉ đổi trạng thái. Huỷ đơn bán thì huỷ luôn thẻ kho và dòng định mức.
- **CaiDat** có `khoa = true` thì không sửa được.

## 4. Chức năng
| Màn hình | Nội dung |
|---|---|
| 🛒 Bán hàng | Chọn món, số lượng, tài khoản, khoản thu, thu tiền |
| 📊 Tổng quan | Lọc phạm vi, tài sản ròng, thu chi tháng, 4 chỉ số, biểu đồ 6 tháng, dòng tiền ròng, cơ cấu chi, số dư |
| 💸 Giao dịch | Form nút chạm, thêm chi tiết, 30 dòng gần nhất, sửa, huỷ |
| 📦 Kho | Tồn, cảnh báo, thẻ kho |
| 🗂️ Danh mục | Tab Đối tượng, Hàng hoá, Quy cách, Định mức |
| ⚙️ Cài đặt | Sao lưu, sửa/thêm giá trị cấu hình |

Chỉ số (3 tháng gần nhất): tỷ lệ tiết kiệm (tốt ≥ 20%), chi/thu (≤ 80%), quỹ dự phòng (≥ 6 tháng), nợ/tài sản (≤ 30%).

Giao diện: tối, ưu tiên điện thoại, navbar dưới, ô nhập lớn, ít thao tác.

Quản trị: tạo cấu trúc, nạp/xoá dữ liệu mẫu (id `MAU_`), sao lưu tay và theo lịch, xoá dòng trống, xem trạng thái.

Hàm máy chủ: `layDuLieu()`, `luu(bang, obj)`, `xoa(bang, id)`, `banHang(gio, taiKhoan, khoan)`, `saoLuu()`, `caiLichSaoLuu()`.

## 5. Định hướng Cloudflare (đề xuất, chưa triển khai)
| Hiện tại | Thay bằng |
|---|---|
| Google Sheet | D1 (SQLite), giữ nguyên tên bảng và cột |
| Code.gs | Worker API (hoặc Pages Functions) |
| Index.html | Cloudflare Pages |
| google.script.run | fetch JSON |
| Ảnh chứng từ | R2 |
| Trigger sao lưu | Cron Trigger, xuất dữ liệu ra R2 |
| Đăng nhập Google | Cloudflare Access (bắt buộc, bảo vệ cả trang và API) |

API đề xuất:
- `GET /api/du-lieu`
- `POST /api/:bang` (thêm/sửa)
- `DELETE /api/:bang/:id` (đổi trạng thái)
- `POST /api/ban-hang`

Lưu ý khi chuyển:
- Đơn bán và định mức phải ghi trong một `db.batch()` để không ghi dở dang.
- Chỉ nhận tên bảng, cột trong danh sách cho phép; dùng tham số bind.
- Ngày tính theo giờ `Asia/Ho_Chi_Minh` (Worker chạy UTC).
- AppSheet không đọc trực tiếp D1. Cần quyết định bỏ AppSheet hay đồng bộ.
- Chuyển dữ liệu: xuất từng tab ra CSV, đổi thành SQL, nạp vào D1.

## 6. Lộ trình
1. Tạo D1 schema và nạp dữ liệu.
2. Viết Worker API.
3. Chuyển giao diện lên Pages.
4. Bật Access, sao lưu, kiểm tra số dư và tồn khớp với bản Sheet.

Ý tưởng sau đó: báo cáo lãi theo món, lọc/tìm giao dịch, nhắc việc qua Telegram, nhập bằng ảnh/giọng nói.
