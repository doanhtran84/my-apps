// Mỗi bảng = 1 bảng SQLite = 1 sheet. Không lưu mảng hay object lồng nhau.
const SCHEMA = {
  DanhMuc: ['id','ten','loai','dvt','ton_dau','gia','updated_at','deleted'],
  DinhMuc: ['id','sp_id','nl_id','so_luong','updated_at','deleted'],
  TaiChinh: ['id','ten','so_du_dau','updated_at','deleted'],
  TheKho: ['id','ngay','loai','hang_id','so_luong','da_chot','updated_at','deleted'],
  GiaoDich: ['id','ngay','loai','loai_hinh','tai_khoan_id','tai_khoan_den','so_tien','doi_tac','ghi_chu','updated_at','deleted']
};
const KEY = 'tccn_db';
const now = () => new Date().toISOString();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

let DB = JSON.parse(localStorage.getItem(KEY) || 'null');
if (!DB) {
  DB = Object.fromEntries(Object.keys(SCHEMA).map(t => [t, []]));
  DB.TaiChinh = [['TM','Tiền mặt'],['NH','Ngân hàng'],['VI','Ví điện tử'],['NO','Khách nợ']]
    .map(([id, ten]) => ({ id, ten, so_du_dau: 0, updated_at: '1970-01-01T00:00:00.000Z', deleted: 0 }));
}
const persist = () => localStorage.setItem(KEY, JSON.stringify(DB));
const rows = t => DB[t].filter(r => !r.deleted);

function put(table, data) {
  const i = DB[table].findIndex(r => r.id === data.id);
  const base = i >= 0 ? DB[table][i] : { id: data.id || uid() };
  const row = { ...base, ...data, id: base.id, updated_at: now(), deleted: data.deleted || 0 };
  if (i >= 0) DB[table][i] = row; else DB[table].push(row);
  persist();
  return row;
}

async function sync() {
  const url = localStorage.getItem('tccn_url'), token = localStorage.getItem('tccn_token');
  if (!url || !token) throw new Error('Chưa nhập URL và token');
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ token, data: DB }) });
  const out = await res.json();
  if (!out.ok) throw new Error(out.error);
  // Gộp lại, không ghi đè: giữ các thay đổi phát sinh trong lúc đang đồng bộ
  for (const t in SCHEMA) {
    const map = new Map(DB[t].map(r => [r.id, r]));
    for (const r of out.data[t]) {
      if (!map.has(r.id) || r.updated_at >= map.get(r.id).updated_at) map.set(r.id, r);
    }
    DB[t] = [...map.values()];
  }
  persist();
}

function toSQL() {
  const q = v => v === null || v === undefined || v === '' ? 'NULL' : typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`;
  const lines = Object.entries(SCHEMA).flatMap(([t, cols]) =>
    DB[t].map(r => `INSERT OR REPLACE INTO ${t} (${cols.join(',')}) VALUES (${cols.map(c => q(r[c])).join(',')});`));
  return ['BEGIN;', ...lines, 'COMMIT;'].join('\n');
}
