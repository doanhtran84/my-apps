document.addEventListener('DOMContentLoaded', () => {
    const API_URL = '/api/data?app=ban-hang';
    
    // State
    let currentUser = localStorage.getItem('ban_hang_user') || null;
    let currentKey = localStorage.getItem('ban_hang_key') || null;
    let menuItems = [];
    let currentCategory = 'Tất cả';

    // DOM Elements
    const loginScreen = document.getElementById('login-screen');
    const mainScreen = document.getElementById('main-screen');
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginError = document.getElementById('login-error');
    const btnLogout = document.getElementById('btn-logout');
    
    const tabQuanLy = document.getElementById('tab-quan-ly');
    const tabBanHang = document.getElementById('tab-ban-hang');
    const tabLichSu = document.getElementById('tab-lich-su');
    const tabBaoCao = document.getElementById('tab-bao-cao');
    const viewQuanLy = document.getElementById('view-quan-ly');
    const viewBanHang = document.getElementById('view-ban-hang');
    const viewLichSu = document.getElementById('view-lich-su');
    const viewBaoCao = document.getElementById('view-bao-cao');
    const historyList = document.getElementById('history-list');
    const btnRefreshHistory = document.getElementById('btn-refresh-history');
    const btnRefreshReport = document.getElementById('btn-refresh-report');
    
    const menuList = document.getElementById('menu-list');
    const posMenuList = document.getElementById('pos-menu-list');
    const cartList = document.getElementById('cart-list');
    const posTotal = document.getElementById('pos-total');
    const btnCheckout = document.getElementById('btn-checkout');
    const payMethodBtns = document.querySelectorAll('.pay-method-btn');

    let cart = [];
    let selectedPayment = 'Tiền mặt';
    const categoryFilters = document.getElementById('category-filters');
    
    const itemModal = document.getElementById('item-modal');
    const btnOpenAddModal = document.getElementById('btn-open-add-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const itemForm = document.getElementById('item-form');
    const modalTitle = document.getElementById('modal-title');
    
    const itemIdInput = document.getElementById('item-id');
    const itemNameInput = document.getElementById('item-name');
    const itemPriceInput = document.getElementById('item-price');
    const itemGroupSelect = document.getElementById('item-group');
    const itemActiveCheckbox = document.getElementById('item-active');

    // Init App
    function init() {
        if (currentUser && currentKey) {
            showMainScreen();
            fetchMenuItems();
        } else {
            showLoginScreen();
        }
    }

    function showLoginScreen() {
        loginScreen.classList.remove('hidden');
        mainScreen.classList.add('hidden');
    }

    function showMainScreen() {
        loginScreen.classList.add('hidden');
        mainScreen.classList.remove('hidden');
    }

     // Login Handler
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const user = usernameInput.value.trim();
        const pass = passwordInput.value.trim();
        loginError.classList.add('hidden');

        try {
            const res = await fetch(API_URL, { headers: { 'X-User': user, 'X-Key': pass } });
            if (res.status === 401) throw new Error('Sai tên đăng nhập hoặc mật khẩu!');
            if (!res.ok) throw new Error(`Lỗi API ${res.status}: ${(await res.text()).slice(0, 200)}`);

            currentUser = user;
            currentKey = pass;
            localStorage.setItem('ban_hang_user', user);
            localStorage.setItem('ban_hang_key', pass);
            loginForm.reset();
            showMainScreen();
            fetchMenuItems();
        } catch (error) {
            loginError.textContent = error.message;
            loginError.classList.remove('hidden');
        }
    });

    // Logout Handler
    btnLogout.addEventListener('click', () => {
        currentUser = null;
        currentKey = null;
        localStorage.removeItem('ban_hang_user');
        localStorage.removeItem('ban_hang_key');
        showLoginScreen();
    });

    // Tab Switching
    tabQuanLy.addEventListener('click', () => {
        tabQuanLy.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-amber-600 border-b-2 border-amber-600 transition whitespace-nowrap';
        tabBanHang.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
        if(tabLichSu) tabLichSu.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
        if(tabBaoCao) tabBaoCao.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
        viewQuanLy.classList.remove('hidden');
        viewBanHang.classList.add('hidden');
        if(viewLichSu) viewLichSu.classList.add('hidden');
        if(viewBaoCao) viewBaoCao.classList.add('hidden');
    });

    tabBanHang.addEventListener('click', () => {
        tabBanHang.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-amber-600 border-b-2 border-amber-600 transition whitespace-nowrap';
        tabQuanLy.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
        if(tabLichSu) tabLichSu.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
        if(tabBaoCao) tabBaoCao.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
        viewBanHang.classList.remove('hidden');
        viewQuanLy.classList.add('hidden');
        if(viewLichSu) viewLichSu.classList.add('hidden');
        if(viewBaoCao) viewBaoCao.classList.add('hidden');
        renderPosMenu();
    });

    if(tabLichSu) {
        tabLichSu.addEventListener('click', () => {
            tabLichSu.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-amber-600 border-b-2 border-amber-600 transition whitespace-nowrap';
            tabQuanLy.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
            tabBanHang.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
            if(tabBaoCao) tabBaoCao.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
            viewLichSu.classList.remove('hidden');
            viewQuanLy.classList.add('hidden');
            viewBanHang.classList.add('hidden');
            if(viewBaoCao) viewBaoCao.classList.add('hidden');
            fetchHistory();
        });
    }

    if(tabBaoCao) {
        tabBaoCao.addEventListener('click', () => {
            tabBaoCao.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-amber-600 border-b-2 border-amber-600 transition whitespace-nowrap';
            tabQuanLy.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
            tabBanHang.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
            if(tabLichSu) tabLichSu.className = 'flex-1 py-3 px-2 text-xs sm:text-sm font-semibold text-gray-500 border-b-2 border-transparent transition whitespace-nowrap';
            viewBaoCao.classList.remove('hidden');
            viewQuanLy.classList.add('hidden');
            viewBanHang.classList.add('hidden');
            if(viewLichSu) viewLichSu.classList.add('hidden');
            renderReport();
        });
    }

    // Payment Method Selection
    payMethodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            payMethodBtns.forEach(b => {
                b.className = 'pay-method-btn py-2.5 px-4 rounded-xl border border-gray-200 bg-white text-gray-600 text-xs font-semibold transition flex items-center justify-center space-x-2';
            });
            btn.className = 'pay-method-btn py-2.5 px-4 rounded-xl border border-amber-600 bg-amber-50 text-amber-700 text-xs font-semibold transition flex items-center justify-center space-x-2';
            selectedPayment = btn.getAttribute('data-pay');
        });
    });

    // API Helpers
    async function apiRequest(method, url, data = null) {
        const headers = {
            'X-User': currentUser,
            'X-Key': currentKey,
            'Content-Type': 'application/json'
        };

        const options = {
            method,
            headers
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            if (response.status === 401 || response.status === 403) {
                // Unauthorized
                btnLogout.click();
                throw new Error('Phiên đăng nhập hết hạn');
            }
            if (!response.ok) {
                throw new Error('Lỗi kết nối API');
            }
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    async function fetchHistory() {
        if (!historyList) return;
        historyList.innerHTML = `<div class="text-center py-10 text-gray-400 text-sm"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Đang tải lịch sử...</div>`;
        try {
            const res = await apiRequest('GET', API_URL);
            const allData = Array.isArray(res) ? res : (res.data || []);
            const orders = allData.filter(i => i.type === 'don');
            
            if (orders.length === 0) {
                historyList.innerHTML = `<div class="text-center py-10 text-gray-400 text-sm">Chưa có đơn hàng nào</div>`;
                return;
            }

            orders.sort((a, b) => new Date(b.ngay) - new Date(a.ngay));

            historyList.innerHTML = orders.map(ord => {
                const isHuy = ord.trangThai === 'huy';
                const dateStr = new Date(ord.ngay).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
                const itemsStr = Array.isArray(ord.items) ? ord.items.map(i => `${escapeHtml(i.ten)} x${i.sl}`).join(', ') : '';
                return `
                    <div class="bg-white p-4 rounded-2xl shadow-sm border ${isHuy ? 'border-red-100 bg-red-50/30' : 'border-gray-100'} space-y-2">
                        <div class="flex justify-between items-start">
                            <div>
                                <span class="text-xs font-bold ${isHuy ? 'text-red-600 bg-red-100' : 'text-amber-700 bg-amber-50'} px-2 py-0.5 rounded-full">${isHuy ? 'Đã Hủy' : (ord.thanhToan || 'Tiền mặt')}</span>
                                <div class="text-xs text-gray-400 mt-1">${dateStr}</div>
                            </div>
                            <div class="text-right">
                                <div class="font-bold ${isHuy ? 'line-through text-gray-400' : 'text-amber-600'} text-sm">${Number(ord.tong || 0).toLocaleString('vi-VN')} đ</div>
                            </div>
                        </div>
                        <div class="text-xs text-gray-700 font-medium">${itemsStr}</div>
                        ${!isHuy ? `<div class="flex justify-end pt-1"><button onclick="cancelOrder('${ord.id}')" class="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1 rounded-lg font-medium transition"><i class="fa-solid fa-ban mr-1"></i>Hủy đơn</button></div>` : ''}
                    </div>
                `;
            }).join('');
        } catch (error) {
            historyList.innerHTML = `<div class="text-center py-10 text-red-400 text-sm">Không thể tải lịch sử!</div>`;
        }
    }

    window.cancelOrder = async function(id) {
        if (!confirm('Bạn có chắc chắn muốn hủy đơn hàng này?')) return;
        try {
            const res = await apiRequest('GET', API_URL);
            const allData = Array.isArray(res) ? res : (res.data || []);
            const order = allData.find(i => String(i.id) === String(id));
            if (!order) {
                alert('Không tìm thấy đơn hàng!');
                return;
            }
            order.trangThai = 'huy';
            await apiRequest('PUT', `${API_URL}&id=${id}`, order);
            alert('Đã hủy đơn hàng thành công!');
            fetchHistory();
        } catch (error) {
            alert('Lỗi khi hủy đơn hàng!');
        }
    };

    if (btnRefreshHistory) {
        btnRefreshHistory.addEventListener('click', fetchHistory);
    }

    async function renderReport() {
        try {
            const res = await apiRequest('GET', API_URL);
            const allData = Array.isArray(res) ? res : (res.data || []);
            const orders = allData.filter(i => i.type === 'don' && i.trangThai !== 'huy');

            let totalDoanhThu = 0;
            let totalTienMat = 0;
            let totalChuyenKhoan = 0;
            let itemCountMap = {};

            orders.forEach(ord => {
                const tong = Number(ord.tong || 0);
                totalDoanhThu += tong;
                if (ord.thanhToan === 'Chuyển khoản') {
                    totalChuyenKhoan += tong;
                } else {
                    totalTienMat += tong;
                }

                if (Array.isArray(ord.items)) {
                    ord.items.forEach(it => {
                        const name = it.ten;
                        const sl = Number(it.sl || 0);
                        itemCountMap[name] = (itemCountMap[name] || 0) + sl;
                    });
                }
            });

            document.getElementById('report-doanh-thu').textContent = totalDoanhThu.toLocaleString('vi-VN') + ' đ';
            document.getElementById('report-so-don').textContent = orders.length;
            document.getElementById('report-tien-mat').textContent = totalTienMat.toLocaleString('vi-VN') + ' đ';
            document.getElementById('report-chuyen-khoan').textContent = totalChuyenKhoan.toLocaleString('vi-VN') + ' đ';

            const sortedItems = Object.entries(itemCountMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
            const topItemsContainer = document.getElementById('report-top-items');
            
            if (sortedItems.length === 0) {
                topItemsContainer.innerHTML = `<div class="text-center py-4 text-gray-400 text-xs">Chưa có dữ liệu</div>`;
            } else {
                topItemsContainer.innerHTML = sortedItems.map(([name, sl], idx) => `
                    <div class="flex justify-between items-center text-sm py-1 border-b border-gray-50">
                        <span class="text-gray-600">${idx + 1}. ${escapeHtml(name)}</span>
                        <span class="font-bold text-amber-600">${sl} món</span>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Report error:', error);
        }
    }

    if (btnRefreshReport) {
        btnRefreshReport.addEventListener('click', renderReport);
    }

    // Fetch Menu Items
    async function fetchMenuItems() {
        menuList.innerHTML = `<div class="text-center py-10 text-gray-400 text-sm"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Đang tải dữ liệu...</div>`;
        try {
            const res = await apiRequest('GET', API_URL);
            // API trả về danh sách, đảm bảo res là mảng
            menuItems = Array.isArray(res) ? res : (res.data || []);
            renderMenuItems();
        } catch (error) {
            menuList.innerHTML = `<div class="text-center py-10 text-red-400 text-sm">Không thể tải danh sách món. Vui lòng thử lại!</div>`;
        }
    }

    // Render POS Menu (Active items)
    function renderPosMenu() {
        const activeItems = menuItems.filter(item => item.type === 'mon' && item.active !== false && item.active !== 'false');
        if (activeItems.length === 0) {
            posMenuList.innerHTML = `<div class="col-span-2 text-center py-6 text-gray-400 text-xs">Không có món đang bán</div>`;
            return;
        }

        posMenuList.innerHTML = activeItems.map(item => `
            <button onclick="addToCart('${item.id}')" class="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-left transition hover:border-amber-600 hover:shadow-md flex flex-col justify-between">
                <div class="font-bold text-gray-900 text-sm truncate w-full">${escapeHtml(item.ten)}</div>
                <div class="text-amber-600 font-semibold text-xs mt-2">${Number(item.gia).toLocaleString('vi-VN')} đ</div>
            </button>
        `).join('');
    }

    window.addToCart = function(id) {
        const item = menuItems.find(i => String(i.id) === String(id));
        if (!item) return;
        const existing = cart.find(c => String(c.id) === String(id));
        if (existing) {
            existing.sl += 1;
        } else {
            cart.push({
                id: item.id,
                ten: item.ten,
                gia: Number(item.gia),
                sl: 1
            });
        }
        renderCart();
    };

    window.updateQty = function(id, delta) {
        const index = cart.findIndex(c => String(c.id) === String(id));
        if (index > -1) {
            cart[index].sl += delta;
            if (cart[index].sl <= 0) {
                cart.splice(index, 1);
            }
        }
        renderCart();
    };

    function renderCart() {
        if (cart.length === 0) {
            cartList.innerHTML = `<div class="text-center py-6 text-gray-400 text-xs">Chưa có món nào trong giỏ</div>`;
            posTotal.textContent = '0 đ';
            return;
        }

        cartList.innerHTML = cart.map(item => `
            <div class="py-2.5 flex justify-between items-center">
                <div class="flex-1 pr-2">
                    <div class="font-bold text-gray-900 text-sm">${escapeHtml(item.ten)}</div>
                    <div class="text-xs text-amber-600 font-medium">${(item.gia * item.sl).toLocaleString('vi-VN')} đ</div>
                </div>
                <div class="flex items-center space-x-2">
                    <button onclick="updateQty('${item.id}', -1)" class="w-7 h-7 bg-gray-100 text-gray-600 rounded-lg flex items-center justify-center font-bold text-xs hover:bg-gray-200 transition">-</button>
                    <span class="text-xs font-bold w-5 text-center">${item.sl}</span>
                    <button onclick="updateQty('${item.id}', 1)" class="w-7 h-7 bg-amber-100 text-amber-700 rounded-lg flex items-center justify-center font-bold text-xs hover:bg-amber-200 transition">+</button>
                </div>
            </div>
        `).join('');

        const total = cart.reduce((sum, i) => sum + (i.gia * i.sl), 0);
        posTotal.textContent = total.toLocaleString('vi-VN') + ' đ';
    }

    btnCheckout.addEventListener('click', async () => {
        if (cart.length === 0) {
            alert('Giỏ hàng đang trống!');
            return;
        }

        const total = cart.reduce((sum, i) => sum + (i.gia * i.sl), 0);
        const payload = {
            type: 'don',
            items: cart.map(i => ({ ten: i.ten, gia: i.gia, sl: i.sl })),
            tong: total,
            thanhToan: selectedPayment,
            ngay: new Date().toISOString(),
            trangThai: 'xong'
        };

        btnCheckout.disabled = true;
        const originalHTML = btnCheckout.innerHTML;
        btnCheckout.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Đang lưu đơn...</span>';

        try {
            await apiRequest('POST', API_URL, payload);
            alert('Thanh toán và lưu đơn hàng thành công!');
            cart = [];
            renderCart();
        } catch (error) {
            alert('Lỗi khi lưu đơn hàng. Vui lòng thử lại!');
        } finally {
            btnCheckout.disabled = false;
            btnCheckout.innerHTML = originalHTML;
        }
    });

    // Render Menu Items
    function renderMenuItems() {
        // Lọc theo nhóm và ẩn món active = false (theo yêu cầu: "ẩn các món ngừng bán")
        const filtered = menuItems.filter(item => {
            // Chỉ lấy type === 'mon'
            if (item.type !== 'mon') return false;
            // Ẩn món ngừng bán
            if (item.active === false || item.active === 'false') return false;
            // Lọc theo danh mục
            if (currentCategory !== 'Tất cả' && item.nhom !== currentCategory) return false;
            return true;
        });

        if (filtered.length === 0) {
            menuList.innerHTML = `<div class="text-center py-12 text-gray-400 text-sm">Không có món nào trong nhóm này.</div>`;
            return;
        }

        menuList.innerHTML = filtered.map(item => `
            <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center transition hover:shadow-md">
                <div class="flex-1 pr-3">
                    <div class="flex items-center space-x-2 mb-1">
                        <span class="text-xs px-2.5 py-0.5 bg-amber-50 text-amber-700 rounded-full font-medium">${item.nhom || 'Khác'}</span>
                    </div>
                    <h4 class="font-bold text-gray-900 text-base">${escapeHtml(item.ten)}</h4>
                    <p class="text-amber-600 font-semibold text-sm mt-0.5">${Number(item.gia).toLocaleString('vi-VN')} đ</p>
                </div>
                <button onclick="editItem('${item.id}')" class="w-10 h-10 bg-gray-50 hover:bg-amber-50 text-gray-500 hover:text-amber-600 rounded-xl flex items-center justify-center transition">
                    <i class="fa-solid fa-pen text-sm"></i>
                </button>
            </div>
        `).join('');
    }

    // Category Filtering
    categoryFilters.addEventListener('click', (e) => {
        const btn = e.target.closest('.category-btn');
        if (!btn) return;

        categoryFilters.querySelectorAll('.category-btn').forEach(b => {
            b.classList.remove('bg-amber-600', 'text-white', 'shadow-sm');
            b.classList.add('bg-gray-100', 'text-gray-600');
        });

        btn.classList.remove('bg-gray-100', 'text-gray-600');
        btn.classList.add('bg-amber-600', 'text-white', 'shadow-sm');

        currentCategory = btn.getAttribute('data-group');
        renderMenuItems();
    });

    // Modal Controls
    function openModal(isEdit = false, item = null) {
        itemModal.classList.remove('hidden');
        if (isEdit && item) {
            modalTitle.textContent = 'Sửa Thông Tin Món';
            itemIdInput.value = item.id;
            itemNameInput.value = item.ten;
            itemPriceInput.value = item.gia;
            itemGroupSelect.value = item.nhom || 'Cà phê';
            itemActiveCheckbox.checked = item.active !== false && item.active !== 'false';
        } else {
            modalTitle.textContent = 'Thêm Món Mới';
            itemForm.reset();
            itemIdInput.value = '';
            itemActiveCheckbox.checked = true;
        }
    }

    function closeModalFunc() {
        itemModal.classList.add('hidden');
    }

    btnOpenAddModal.addEventListener('click', () => openModal(false));
    btnCloseModal.addEventListener('click', closeModalFunc);
    itemModal.addEventListener('click', (e) => {
        if (e.target === itemModal) closeModalFunc();
    });

    // Expose editItem to global scope for inline onclick
    window.editItem = function(id) {
        const item = menuItems.find(i => String(i.id) === String(id));
        if (item) {
            openModal(true, item);
        }
    };

    // Form Submit (Add / Edit)
    itemForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = itemIdInput.value;
        const ten = itemNameInput.value.trim();
        const gia = Number(itemPriceInput.value);
        const nhom = itemGroupSelect.value;
        const active = itemActiveCheckbox.checked;

        const payload = {
            type: 'mon',
            ten,
            gia,
            nhom,
            active
        };

        const submitBtn = itemForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Đang lưu...';

        try {
            if (id) {
                // PUT &id= sửa (gửi đủ bản ghi)
                // Theo yêu cầu: PUT &id= sửa (gửi đủ bản ghi) -> URL: /api/data?app=ban-hang&id=...
                await apiRequest('PUT', `${API_URL}&id=${id}`, payload);
            } else {
                // POST thêm
                await apiRequest('POST', API_URL, payload);
            }
            closeModalFunc();
            await fetchMenuItems();
        } catch (error) {
            alert('Có lỗi xảy ra khi lưu món. Vui lòng thử lại!');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });

    // Helper escape HTML
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>'"]/g, 
            tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
        );
    }

    // Run
    init();
});
