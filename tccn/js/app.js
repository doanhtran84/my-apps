const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => Number(n || 0).toLocaleString('vi-VN') + ' đ';
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const find = (t, id) => DB[t].find(r => r.id === id) || {};
const opts = list => list.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');
const items = f => rows('DanhMuc').filter(f || (() => true)).map(r => [r.id, `${r.ten} (${r.dvt})`]);
const accounts = () => rows('TaiChinh').map(r => [r.id, r.ten]);
const sel = (name, list) => `<select name="${name}" required>${opts(list)}</select>`;
const num = (name, label, extra = 'required') => `<input name="${name}" type="number" step="any" min="0" inputmode="decimal" placeholder="${label}" ${extra}>`;
const txt = (name, label, extra = '') => `<input name="${name}" placeholder="${label}" ${extra}>`;
const form = (id, title, body, button) => `<form class="card" data-form="${id}"><h2>${title}</h2>${body}<button class="btn">${button}</button></form>`;
const card = (title, body) => `<section class="card"><h2>${title}</h2>${body || '<p class="text-sm text-stone-500">Chưa có dữ liệu. Nhập ở biểu mẫu để bắt đầu.</p>'}</section>`;
const line = (a, b, table, id) => `<div class="row"><span>${esc(a)}</span><span class="shrink-0">${esc(b)}${table ? ` <button type="button" class="p-2 text-red-700" data-del="${table}:${esc(id)}">Xóa</button>` : ''}</span></div>`;

const stock = id => rows('TheKho').filter(r => r.hang_id === id)
  .reduce((s, r) => s + (r.loai === 'NHAP' ? r.so_luong : r.loai === 'XUAT' ? -r.so_luong : 0), find('DanhMuc', id).ton_dau || 0);
const balance = id => rows('GiaoDich').reduce((s, r) => {
  if (r.tai_khoan_id === id) s += r.loai === 'THU' ? r.so_tien : -r.so_tien;
  if (r.tai_khoan_den === id) s += r.so_tien;
  return s;
}, find('TaiChinh', id).so_du_dau || 0);

// Sinh phiếu xuất cho các phiếu bán chưa chốt. ID cố định nên chạy lại không bị trừ đôi.
function chotKho() {
  const pending = rows('TheKho').filter(r => r.loai === 'BAN' && !r.da_chot);
  for (const s of pending) {
    let bom = rows('DinhMuc').filter(d => d.sp_id === s.hang_id);
    if (!bom.length) bom = [{ nl_id: s.hang_id, so_luong: 1 }];
    bom.forEach(d => put('TheKho', { id: `X_${s.id}_${d.nl_id}`, ngay: s.ngay, loai: 'XUAT', hang_id: d.nl_id, so_luong: d.so_luong * s.so_luong, da_chot: 1 }));
    put('TheKho', { id: s.id, da_chot: 1 });
  }
  return pending.length;
}

const money_tx = d => put('GiaoDich', { ngay: today(), loai_hinh: 'KINHDOANH', tai_khoan_den: null, doi_tac: '', ghi_chu: '', ...d });
const stockLine = r => line(`${r.ngay} ${r.loai} ${find('DanhMuc', r.hang_id).ten}`, r.so_luong, r.loai === 'XUAT' ? null : 'TheKho', r.id);

const VIEWS = {
  tongquan: ['Tổng quan', () => {
    const tx = rows('GiaoDich');
    const thu = tx.filter(r => r.loai === 'THU').reduce((s, r) => s + r.soTien, 0);
    const chi = tx.filter(r => r.loai === 'CHI').reduce((s, r) => s + r.soTien, 0);
    const du = thu - chi;
    return card('Chỉ số sức khỏe tài chính', `<div class="grid grid-cols-2 gap-3">
      <div class="p-3 bg-slate-800/50 rounded-xl"><div class="text-xs text-slate-400">Tổng thu</div><div class="text-lg font-bold text-emerald-400">${money(thu)}</div></div>
      <div class="p-3 bg-slate-800/50 rounded-xl"><div class="text-xs text-slate-400">Tổng chi</div><div class="text-lg font-bold text-rose-400">${money(chi)}</div></div>
      <div class="p-3 bg-slate-800/50 rounded-xl"><div class="text-xs text-slate-400">Dòng tiền ròng</div><div class="text-lg font-bold ${du >= 0 ? 'text-emerald-400' : 'text-rose-400'}">${money(du)}</div></div>
      <div class="p-3 bg-slate-800/50 rounded-xl"><div class="text-xs text-slate-400">Tỷ lệ tiết kiệm</div><div class="text-lg font-bold text-teal-400">${thu > 0 ? Math.max(0, ((thu - chi) / thu * 100)).toFixed(1) : 0}%</div></div>
    </div>`) +
    card('Biểu đồ doanh thu / chi phí', `<div class="h-40 flex items-end gap-2 pt-4 px-2 justify-around border-b border-slate-800">
      <div class="w-1/3 flex flex-col items-center h-full justify-end"><div class="w-full bg-emerald-500 rounded-t" style="height: ${Math.min(100, (thu / (Math.max(thu, chi, 1))) * 100)}%"></div><span class="text-[10px] mt-1 text-slate-400">Thu</span></div>
      <div class="w-1/3 flex flex-col items-center h-full justify-end"><div class="w-full bg-rose-500 rounded-t" style="height: ${Math.min(100, (chi / (Math.max(thu, chi, 1))) * 100)}%"></div><span class="text-[10px] mt-1 text-slate-400">Chi</span></div>
    </div>`);
  }],
  kho: ['Bán & kho', () =>
    form('ban', 'Bán hàng', sel('hang_id', items(r => r.loai === 'HANGHOA')) + num('so_luong', 'Số lượng') + sel('tai_khoan_id', accounts()) + txt('doi_tac', 'Tên khách (nếu ghi nợ)'), 'Ghi bán') +
    form('nhap', 'Nhập kho', sel('hang_id', items()) + num('so_luong', 'Số lượng') + num('so_tien', 'Tiền trả (nếu có)', '') + sel('tai_khoan_id', accounts()), 'Ghi nhập') +
    card('Tồn kho', rows('DanhMuc').map(r => line(r.ten, `${+stock(r.id).toFixed(3)} ${r.dvt}`)).join('') + '<button class="btn" data-act="chot">Chốt kho</button>') +
    card('Phiếu gần đây', rows('TheKho').slice(-15).reverse().map(stockLine).join(''))],
  tien: ['Tiền', () =>
    form('tien', 'Thu, chi, chuyển', sel('loai', [['THU','Thu'],['CHI','Chi'],['CHUYEN','Chuyển / khách trả nợ']]) + sel('loai_hinh', [['KINHDOANH','Kinh doanh'],['GIADINH','Gia đình'],['CANHAN','Cá nhân']]) + num('so_tien', 'Số tiền') + '<label class="block text-sm">Từ tài khoản (thu: vào tài khoản)' + sel('tai_khoan_id', accounts()) + '</label><label class="block text-sm">Đến (chỉ khi chuyển)' + sel('tai_khoan_den', accounts()) + '</label>' + txt('doi_tac', 'Tên khách / đối tác') + txt('ghi_chu', 'Ghi chú'), 'Lưu giao dịch') +
    card('Số dư', rows('TaiChinh').map(r => line(r.ten, money(balance(r.id)))).join('')) +
    card('Khách còn nợ', (() => {
      const debt = {};
      rows('GiaoDich').forEach(r => {
        const k = r.doi_tac || 'Không tên';
        if (r.tai_khoan_id === 'NO') debt[k] = (debt[k] || 0) + (r.loai === 'THU' ? r.so_tien : -r.so_tien);
        if (r.tai_khoan_den === 'NO') debt[k] = (debt[k] || 0) + r.so_tien;
      });
      return Object.entries(debt).filter(([, v]) => v).map(([k, v]) => line(k, money(v))).join('');
    })()) +
    card('Giao dịch gần đây', rows('GiaoDich').slice(-15).reverse().map(r => line(`${r.ngay} ${r.loai} ${r.ghi_chu || r.doi_tac || ''}`, money(r.so_tien), 'GiaoDich', r.id)).join(''))],
  dm: ['Danh mục', () =>
    form('hang', 'Thêm hoặc sửa mặt hàng', txt('ten', 'Tên (trùng tên sẽ cập nhật)', 'required') + sel('loai', [['HANGHOA','Hàng hóa bán'],['NGUYENLIEU','Nguyên liệu'],['VATTU','Vật tư']]) + txt('dvt', 'Đơn vị tính', 'required') + num('ton_dau', 'Tồn đầu') + num('gia', 'Giá bán', ''), 'Lưu mặt hàng') +
    form('dm', 'Định mức cho 1 đơn vị bán', sel('sp_id', items(r => r.loai === 'HANGHOA')) + sel('nl_id', items(r => r.loai !== 'HANGHOA')) + num('so_luong', 'Số lượng cần'), 'Lưu định mức') +
    card('Mặt hàng', rows('DanhMuc').map(r => line(r.ten, money(r.gia), 'DanhMuc', r.id)).join('')) +
    card('Định mức', rows('DinhMuc').map(r => line(`${find('DanhMuc', r.sp_id).ten}: ${find('DanhMuc', r.nl_id).ten}`, r.so_luong, 'DinhMuc', r.id)).join(''))],
  cd: ['Cài đặt', () =>
    form('cd', 'Đồng bộ Google Sheets', txt('url', 'URL Web App (/exec)', `required value="${esc(localStorage.getItem('tccn_url'))}"`) + txt('token', 'Token', `required type="password" value="${esc(localStorage.getItem('tccn_token'))}"`), 'Lưu cài đặt') +
    card('Dữ liệu', '<button class="btn" data-act="sync">Đồng bộ ngay</button><button class="btn" data-act="sql">Tải dữ liệu SQL cho SQLite</button>')]
};

let tab = 'tongquan';
function render() {
  $('#nav').innerHTML = Object.entries(VIEWS).map(([k, [n]]) => `<button data-tab="${k}" class="p-4 text-sm ${k === tab ? 'font-bold text-teal-800 border-t-4 border-teal-800' : ''}">${n}</button>`).join('');
  $('#view').innerHTML = VIEWS[tab][1]();
}
const say = m => { $('#msg').textContent = m; };

const SUBMIT = {
  ban(f) {
    put('TheKho', { ngay: today(), loai: 'BAN', hang_id: f.hang_id, so_luong: +f.so_luong, da_chot: 0 });
    const total = Math.round(f.so_luong * (find('DanhMuc', f.hang_id).gia || 0));
    if (total) money_tx({ loai: 'THU', tai_khoan_id: f.tai_khoan_id, so_tien: total, doi_tac: f.doi_tac.trim() });
  },
  nhap(f) {
    chotKho();
    put('TheKho', { ngay: today(), loai: 'NHAP', hang_id: f.hang_id, so_luong: +f.so_luong, da_chot: 1 });
    if (+f.so_tien) money_tx({ loai: 'CHI', tai_khoan_id: f.tai_khoan_id, so_tien: Math.round(f.so_tien), ghi_chu: 'Nhập kho' });
  },
  tien(f) {
    if (f.loai === 'CHUYEN' && f.tai_khoan_id === f.tai_khoan_den) throw new Error('Chọn 2 tài khoản khác nhau');
    money_tx({ ...f, so_tien: Math.round(f.so_tien), tai_khoan_den: f.loai === 'CHUYEN' ? f.tai_khoan_den : null });
  },
  hang(f) {
    const ten = f.ten.trim(), old = rows('DanhMuc').find(r => r.ten.toLowerCase() === ten.toLowerCase());
    put('DanhMuc', { ...f, id: old?.id, ten, ton_dau: +f.ton_dau, gia: Math.round(f.gia) });
  },
  dm(f) { put('DinhMuc', { ...f, id: `${f.sp_id}_${f.nl_id}`, so_luong: +f.so_luong }); },
  cd(f) { localStorage.setItem('tccn_url', f.url.trim()); localStorage.setItem('tccn_token', f.token.trim()); }
};

document.addEventListener('submit', e => {
  e.preventDefault();
  try {
    SUBMIT[e.target.dataset.form](Object.fromEntries(new FormData(e.target)));
    render(); say('Đã lưu');
  } catch (err) { say(err.message); }
});

document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  const { tab: t, del, act } = b.dataset;
  if (t) { tab = t; render(); }
  if (del && confirm('Xóa dòng này?')) {
    const [table, id] = del.split(':');
    put(table, { id, deleted: 1 });
    if (table === 'TheKho') rows('TheKho').filter(r => r.id.startsWith(`X_${id}_`)).forEach(r => put('TheKho', { id: r.id, deleted: 1 }));
    render();
  }
  if (act === 'chot') { const n = chotKho(); render(); say(`Đã chốt ${n} phiếu bán`); }
  if (act === 'sql') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([toSQL()], { type: 'text/plain' }));
    a.download = 'tccn-data.sql';
    a.click();
  }
  if (act === 'sync') {
    b.disabled = true; say('Đang đồng bộ...');
    try { await sync(); render(); say('Đã đồng bộ'); }
    catch (err) { b.disabled = false; say('Lỗi: ' + err.message); }
  }
});
render();
