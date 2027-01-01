PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS DoiTuong (
  id TEXT PRIMARY KEY,
  loai TEXT NOT NULL,
  ten TEXT NOT NULL,
  phamVi TEXT,
  nhom TEXT,
  giaTriKhoiTao REAL NOT NULL DEFAULT 0,
  ghiChu TEXT,
  trangThai TEXT NOT NULL DEFAULT 'Đang dùng',
  thoiGianTao TEXT
);

CREATE TABLE IF NOT EXISTS HangHoa (
  id TEXT PRIMARY KEY,
  loai TEXT NOT NULL,
  ten TEXT NOT NULL,
  nhom TEXT,
  giaBan REAL NOT NULL DEFAULT 0,
  tonToiThieu REAL NOT NULL DEFAULT 0,
  tonDau REAL NOT NULL DEFAULT 0,
  ghiChu TEXT,
  hinhAnh TEXT,
  nhan TEXT,
  trangThai TEXT NOT NULL DEFAULT 'Đang dùng',
  capNhatCuoi TEXT
);

CREATE TABLE IF NOT EXISTS QuyCach (
  id TEXT PRIMARY KEY,
  maHang TEXT NOT NULL REFERENCES HangHoa(id),
  donViTinh TEXT NOT NULL,
  heSoCoSo REAL NOT NULL DEFAULT 1,
  trangThai TEXT NOT NULL DEFAULT 'Đang dùng'
);

CREATE TABLE IF NOT EXISTS DinhMuc (
  id TEXT PRIMARY KEY,
  thanhPham TEXT NOT NULL REFERENCES HangHoa(id),
  nguyenLieu TEXT NOT NULL REFERENCES HangHoa(id),
  soLuong REAL NOT NULL DEFAULT 0,
  ghiChu TEXT,
  trangThai TEXT NOT NULL DEFAULT 'Đang dùng'
);

CREATE TABLE IF NOT EXISTS TheKho (
  id TEXT PRIMARY KEY,
  nghiepVu TEXT NOT NULL,
  hangHoa TEXT NOT NULL REFERENCES HangHoa(id),
  donViTinh TEXT,
  donGia REAL NOT NULL DEFAULT 0,
  soLuong REAL NOT NULL DEFAULT 0,
  ngay TEXT NOT NULL,
  heSoDVT REAL NOT NULL DEFAULT 1,
  slCoSo REAL NOT NULL DEFAULT 0,
  giaVon REAL NOT NULL DEFAULT 0,
  tonKiemKe REAL,
  tonSoSach REAL,
  chenhLech REAL,
  trangThai TEXT NOT NULL DEFAULT 'Hoàn tất',
  nguonTao TEXT,
  thoiGianTao TEXT,
  capNhatCuoi TEXT
);

CREATE TABLE IF NOT EXISTS GiaoDich (
  id TEXT PRIMARY KEY,
  loai TEXT NOT NULL,
  soTien REAL NOT NULL DEFAULT 0,
  taiKhoanVao TEXT REFERENCES DoiTuong(id),
  taiKhoanRa TEXT REFERENCES DoiTuong(id),
  quyThu TEXT REFERENCES DoiTuong(id),
  quyChi TEXT REFERENCES DoiTuong(id),
  khoanGiaoDich TEXT REFERENCES DoiTuong(id),
  noiDung TEXT,
  ghiChu TEXT,
  ngay TEXT NOT NULL,
  nguoiThamGia TEXT,
  chuDe TEXT,
  hinhAnh TEXT,
  trangThai TEXT NOT NULL DEFAULT 'Hoàn thành',
  ketQuaXuLy TEXT,
  nguonTao TEXT,
  thoiGianTao TEXT,
  capNhatCuoi TEXT
);

CREATE TABLE IF NOT EXISTS CaiDat (
  id TEXT PRIMARY KEY,
  chucNang TEXT NOT NULL,
  thongSo TEXT NOT NULL,
  moTa TEXT,
  khoa INTEGER NOT NULL DEFAULT 0,
  trangThai TEXT NOT NULL DEFAULT 'Bật',
  nguoiTao TEXT,
  thoiGianTao TEXT
);
