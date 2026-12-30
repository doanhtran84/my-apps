// app.js - Logic giao diện, xác thực X-User/X-Key, quản lý giao dịch và đồng bộ dữ liệu

const AppState = {
    transactions: [],
    monthlyBudget: 20000000,
    currentPeriod: 'month',
    selectedMember: 'all',
    editingId: null,
    currentUser: '',
    charts: {
        bar: null,
        doughnut: null
    }
};

const DOM = {
    syncStatus: document.getElementById('syncStatus'),
    btnOpenLimitModal: document.getElementById('btnOpenLimitModal'),
    btnCloseLimitModal: document.getElementById('btnCloseLimitModal'),
    btnCancelLimitModal: document.getElementById('btnCancelLimitModal'),
    limitModal: document.getElementById('limitModal'),
    limitForm: document.getElementById('limitForm'),
    inputTotalLimit: document.getElementById('inputTotalLimit'),
    budgetAlertsContainer: document.getElementById('budgetAlertsContainer'),
    statTotalIncome: document.getElementById('statTotalIncome'),
    statTotalExpense: document.getElementById('statTotalExpense'),
    statBalance: document.getElementById('statBalance'),
    statBudgetUsed: document.getElementById('statBudgetUsed'),
    transactionForm: document.getElementById('transactionForm'),
    formTitle: document.getElementById('formTitle'),
    btnSubmitTx: document.getElementById('btnSubmitTx'),
    btnCancelEdit: document.getElementById('btnCancelEdit'),
    txAmount: document.getElementById('txAmount'),
    txCategory: document.getElementById('txCategory'),
    txMember: document.getElementById('txMember'),
    txDate: document.getElementById('txDate'),
    txNote: document.getElementById('txNote'),
    periodTabs: document.getElementById('periodTabs'),
    filterMember: document.getElementById('filterMember'),
    txTableBody: document.getElementById('txTableBody'),
    txCountBadge: document.getElementById('txCountBadge'),
    barChartComparison: document.getElementById('barChartComparison'),
    doughnutChartCategory: document.getElementById('doughnutChartCategory'),
    btnSyncLocal: document.getElementById('btnSyncLocal'),
    btnLogin: document.getElementById('btnLogin'),
    userBadge: document.getElementById('userBadge'),
    loginModal: document.getElementById('loginModal'),
    loginForm: document.getElementById('loginForm'),
    loginUser: document.getElementById('loginUser'),
    loginKey: document.getElementById('loginKey'),
    btnCloseLoginModal: document.getElementById('btnCloseLoginModal')
};

const formatCurrency = (val) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN');
};

const escapeHtml = (text) => {
    if (!text) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};

const getDateRange = (period) => {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    let start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

    switch (period) {
        case 'week': {
            const day = start.getDay();
            const diff = start.getDate() - day + (day === 0 ? -6 : 1);
            start.setDate(diff);
            break;
        }
        case 'month': {
            start = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        }
        case 'quarter': {
            const currentQuarter = Math.floor(now.getMonth() / 3);
            start = new Date(now.getFullYear(), currentQuarter * 3, 1);
            break;
        }
        case 'halfYear': {
            const half = now.getMonth() < 6 ? 0 : 6;
            start = new Date(now.getFullYear(), half, 1);
            break;
        }
        case 'year': {
            start = new Date(now.getFullYear(), 0, 1);
            break;
        }
        default:
            start = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    return { start, end };
};

const setSyncStatus = (isSyncing, message) => {
    if (!DOM.syncStatus) return;
    if (isSyncing) {
        DOM.syncStatus.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200';
        DOM.syncStatus.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-500 animate-spin"></span> ' + (message || 'Đang đồng bộ...');
    } else {
        DOM.syncStatus.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200';
        DOM.syncStatus.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500"></span> ' + (message || 'Đã đồng bộ');
    }
};

const updateUserUI = () => {
    const creds = window.DB ? window.DB.getUserCredentials() : { user: '', key: '' };
    AppState.currentUser = creds.user || '';
    if (DOM.userBadge) {
        if (AppState.currentUser) {
            DOM.userBadge.textContent = AppState.currentUser;
            DOM.userBadge.classList.remove('hidden');
            if (DOM.btnLogin) DOM.btnLogin.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i> Đăng xuất';
        } else {
            DOM.userBadge.classList.add('hidden');
            if (DOM.btnLogin) DOM.btnLogin.innerHTML = '<i class="fa-solid fa-user"></i> Đăng nhập';
        }
    }
};

// Kiểm tra trạng thái xác thực và khóa/mở khóa tính năng
const checkAuthAndControlUI = () => {
    const creds = window.DB ? window.DB.getUserCredentials() : { user: '', key: '' };
    const isAuthenticated = Boolean(creds.user && creds.key);

    const mainContent = document.querySelector('main');
    if (mainContent) {
        if (!isAuthenticated) {
            mainContent.classList.add('filter', 'blur-sm', 'pointer-events-none', 'select-none');
            if (DOM.loginModal) {
                DOM.loginModal.classList.remove('hidden');
            }
        } else {
            mainContent.classList.remove('filter', 'blur-sm', 'pointer-events-none', 'select-none');
            if (DOM.loginModal) {
                DOM.loginModal.classList.add('hidden');
            }
        }
    }
    return isAuthenticated;
};

const initApp = async () => {
    if (DOM.txDate) DOM.txDate.valueAsDate = new Date();

    // Điền sẵn tài khoản test mặc định
    if (DOM.loginUser) DOM.loginUser.value = 'test';
    if (DOM.loginKey) DOM.loginKey.value = '123456';

    updateUserUI();
    setupEventListeners();

    // Kiểm tra bắt buộc đăng nhập khi khởi tạo ứng dụng
    if (!checkAuthAndControlUI()) {
        return;
    }

    if (window.DB && typeof window.DB.init === 'function') {
        try {
            await window.DB.init();
        } catch (e) {
            console.warn('DB initialization notice:', e);
        }
    }

    await loadSettings();
    await fetchTransactions();
    updateUI();
};

const loadSettings = async () => {
    if (!checkAuthAndControlUI()) return;
    if (window.DB && typeof window.DB.getBudget === 'function') {
        try {
            const budget = await window.DB.getBudget();
            if (budget) AppState.monthlyBudget = Number(budget);
        } catch (e) {
            console.error('Lỗi khi đọc ngân sách:', e);
        }
    }
    if (DOM.inputTotalLimit) {
        DOM.inputTotalLimit.value = AppState.monthlyBudget;
    }
};

const fetchTransactions = async () => {
    if (!checkAuthAndControlUI()) return;
    setSyncStatus(true, 'Đang tải dữ liệu...');
    try {
        if (window.DB && typeof window.DB.getTransactions === 'function') {
            const raw = await window.DB.getTransactions();
            const { user } = window.DB.getUserCredentials();
            AppState.transactions = (raw || []).map(item => {
                const isMine = item.mine !== undefined ? Boolean(item.mine) : (user && item.owner === user);
                return {
                    ...item,
                    type: item.type || 'expense',
                    owner: item.owner || 'Chung',
                    mine: isMine
                };
            });
        }
    } catch (e) {
        console.error('Không thể tải dữ liệu:', e);
    } finally {
        setSyncStatus(false, 'Đã đồng bộ');
    }
};

const checkBudgetAlert = () => {
    if (!DOM.budgetAlertsContainer || !DOM.statBudgetUsed) return;
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const monthlyExpense = AppState.transactions
        .filter(t => {
            const d = new Date(t.date);
            return t.type === 'expense' && d >= currentMonthStart && d <= currentMonthEnd;
        })
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const percentUsed = AppState.monthlyBudget > 0 ? (monthlyExpense / AppState.monthlyBudget) * 100 : 0;
    DOM.statBudgetUsed.textContent = `${Math.round(percentUsed)}%`;

    DOM.budgetAlertsContainer.innerHTML = '';

    if (percentUsed >= 80) {
        DOM.budgetAlertsContainer.classList.remove('hidden');
        const isExceeded = percentUsed >= 100;
        const alertHtml = `
            <div class="p-4 rounded-xl border flex items-start gap-3 transition-all ${
                isExceeded ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-amber-50 border-amber-200 text-amber-800'
            }">
                <div class="mt-0.5 text-lg">
                    <i class="fa-solid ${isExceeded ? 'fa-triangle-exclamation text-rose-600' : 'fa-circle-exclamation text-amber-600'}"></i>
                </div>
                <div class="flex-1 text-sm">
                    <div class="font-bold">
                        ${isExceeded ? 'Cảnh báo: Đã vượt quá hạn mức ngân sách tháng!' : 'Cảnh báo: Đã dùng trên 80% ngân sách tháng!'}
                    </div>
                    <div class="text-xs mt-1 leading-relaxed ${isExceeded ? 'text-rose-700' : 'text-amber-700'}">
                        Tổng chi: <strong>${formatCurrency(monthlyExpense)}</strong> / Hạn mức: <strong>${formatCurrency(AppState.monthlyBudget)}</strong> (${percentUsed.toFixed(1)}%).
                    </div>
                </div>
            </div>
        `;
        DOM.budgetAlertsContainer.innerHTML = alertHtml;
    } else {
        DOM.budgetAlertsContainer.classList.add('hidden');
    }
};

const getFilteredTransactions = () => {
    const { start, end } = getDateRange(AppState.currentPeriod);
    return AppState.transactions.filter(t => {
        const d = new Date(t.date);
        const matchPeriod = d >= start && d <= end;
        const matchMember = AppState.selectedMember === 'all' || t.member === AppState.selectedMember;
        return matchPeriod && matchMember;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
};

const updateUI = () => {
    if (!checkAuthAndControlUI()) return;
    const filtered = getFilteredTransactions();

    let totalIncome = 0;
    let totalExpense = 0;

    filtered.forEach(t => {
        const amt = Number(t.amount || 0);
        if (t.type === 'income') totalIncome += amt;
        else totalExpense += amt;
    });

    if (DOM.statTotalIncome) DOM.statTotalIncome.textContent = formatCurrency(totalIncome);
    if (DOM.statTotalExpense) DOM.statTotalExpense.textContent = formatCurrency(totalExpense);

    const balance = totalIncome - totalExpense;
    if (DOM.statBalance) {
        DOM.statBalance.textContent = formatCurrency(balance);
        DOM.statBalance.className = balance < 0
            ? 'text-2xl font-bold text-rose-600 mt-1'
            : 'text-2xl font-bold text-indigo-600 mt-1';
    }

    renderTable(filtered);
    renderCharts(filtered);
    checkBudgetAlert();
};

const renderTable = (items) => {
    if (!DOM.txTableBody || !DOM.txCountBadge) return;
    DOM.txCountBadge.textContent = `${items.length} bản ghi`;

    if (items.length === 0) {
        DOM.txTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-8 text-xs text-slate-400">
                    Không có giao dịch nào trong kỳ lựa chọn
                </td>
            </tr>
        `;
        return;
    }

    DOM.txTableBody.innerHTML = items.map(tx => {
        const isMine = Boolean(tx.mine);
        const editBtnHtml = isMine
            ? `<button onclick="handleEditTx('${tx.id}')" class="px-2 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded transition-colors" title="Sửa bản ghi">
                   <i class="fa-solid fa-pen-to-square mr-1"></i>Sửa
               </button>`
            : '<span class="text-xs text-slate-300">-</span>';

        return `
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="px-4 py-3 whitespace-nowrap text-slate-600">${formatDate(tx.date)}</td>
                <td class="px-4 py-3">
                    <div class="font-medium text-slate-800">${escapeHtml(tx.category)}</div>
                    ${tx.note ? `<div class="text-xs text-slate-400 truncate max-w-xs">${escapeHtml(tx.note)}</div>` : ''}
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                        ${escapeHtml(tx.member || 'Chung')}
                    </span>
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${isMine ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'bg-slate-100 text-slate-600'}">
                        <i class="fa-solid fa-user text-[10px] mr-1"></i>${escapeHtml(tx.owner || 'Chưa rõ')}
                    </span>
                </td>
                <td class="px-4 py-3 whitespace-nowrap text-right font-medium ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}">
                    ${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}
                </td>
                <td class="px-4 py-3 whitespace-nowrap text-center">
                    ${editBtnHtml}
                </td>
            </tr>
        `;
    }).join('');
};

const renderCharts = (items) => {
    if (!DOM.barChartComparison || !DOM.doughnutChartCategory) return;

    let incomeSum = 0;
    let expenseSum = 0;
    const categoryExpenses = {};

    items.forEach(t => {
        const amt = Number(t.amount || 0);
        if (t.type === 'income') {
            incomeSum += amt;
        } else {
            expenseSum += amt;
            categoryExpenses[t.category] = (categoryExpenses[t.category] || 0) + amt;
        }
    });

    if (AppState.charts.bar) {
        AppState.charts.bar.destroy();
    }
    const barCtx = DOM.barChartComparison.getContext('2d');
    AppState.charts.bar = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: ['Thu Nhập', 'Chi Tiêu'],
            datasets: [{
                data: [incomeSum, expenseSum],
                backgroundColor: ['#10b981', '#f43f5e'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (v) => v >= 1000000 ? `${v / 1000000}M` : `${v / 1000}k`
                    }
                }
            }
        }
    });

    if (AppState.charts.doughnut) {
        AppState.charts.doughnut.destroy();
    }
    const pieCtx = DOM.doughnutChartCategory.getContext('2d');
    const categories = Object.keys(categoryExpenses);
    const categoryValues = Object.values(categoryExpenses);
    const defaultColors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#8b5cf6', '#64748b'];

    AppState.charts.doughnut = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
            labels: categories.length ? categories : ['Chưa có dữ liệu'],
            datasets: [{
                data: categories.length ? categoryValues : [1],
                backgroundColor: categories.length ? defaultColors.slice(0, categories.length) : ['#e2e8f0']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { boxWidth: 12, font: { size: 10 } }
                }
            },
            cutout: '68%'
        }
    });
};

const resetTransactionForm = () => {
    AppState.editingId = null;
    DOM.transactionForm.reset();
    if (DOM.txDate) DOM.txDate.valueAsDate = new Date();
    DOM.transactionForm.elements['type'].value = 'expense';
    if (DOM.formTitle) {
        DOM.formTitle.innerHTML = '<i class="fa-solid fa-plus-circle text-indigo-600"></i> Thêm Giao Dịch Mới';
    }
    if (DOM.btnSubmitTx) {
        DOM.btnSubmitTx.textContent = 'Lưu giao dịch';
    }
    if (DOM.btnCancelEdit) {
        DOM.btnCancelEdit.classList.add('hidden');
    }
};

window.handleEditTx = (id) => {
    if (!checkAuthAndControlUI()) return;
    const tx = AppState.transactions.find(t => String(t.id) === String(id));
    if (!tx) return;

    if (!tx.mine) {
        alert('Bạn chỉ có thể chỉnh sửa bản ghi do chính mình tạo!');
        return;
    }

    AppState.editingId = tx.id;
    DOM.transactionForm.elements['type'].value = tx.type || 'expense';
    DOM.txAmount.value = tx.amount;
    DOM.txCategory.value = tx.category;
    DOM.txMember.value = tx.member;
    DOM.txDate.value = tx.date;
    DOM.txNote.value = tx.note || '';

    if (DOM.formTitle) {
        DOM.formTitle.innerHTML = '<i class="fa-solid fa-pen-to-square text-indigo-600"></i> Sửa Giao Dịch';
    }
    if (DOM.btnSubmitTx) {
        DOM.btnSubmitTx.textContent = 'Cập nhật giao dịch';
    }
    if (DOM.btnCancelEdit) {
        DOM.btnCancelEdit.classList.remove('hidden');
    }

    DOM.transactionForm.scrollIntoView({ behavior: 'smooth' });
};

const setupEventListeners = () => {
    // Form tạo mới / chỉnh sửa giao dịch
    DOM.transactionForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!checkAuthAndControlUI()) {
            alert('Vui lòng đăng nhập để thực hiện hành động này!');
            return;
        }

        const type = DOM.transactionForm.elements['type'].value;
        const amount = parseFloat(DOM.txAmount.value);
        const category = DOM.txCategory.value;
        const member = DOM.txMember.value;
        const date = DOM.txDate.value;
        const note = DOM.txNote.value.trim();

        if (!amount || amount <= 0 || !category || !date) {
            alert('Vui lòng nhập đầy đủ các thông tin bắt buộc.');
            return;
        }

        const creds = window.DB ? window.DB.getUserCredentials() : { user: '' };
        let owner = creds.user || 'Chung';

        setSyncStatus(true, 'Đang gửi dữ liệu...');

        try {
            if (AppState.editingId) {
                const updatedPayload = {
                    id: AppState.editingId,
                    type,
                    amount,
                    category,
                    member,
                    date,
                    note,
                    owner
                };
                if (window.DB && typeof window.DB.updateTransaction === 'function') {
                    await window.DB.updateTransaction(AppState.editingId, updatedPayload);
                }
                const idx = AppState.transactions.findIndex(t => String(t.id) === String(AppState.editingId));
                if (idx !== -1) {
                    AppState.transactions[idx] = {
                        ...AppState.transactions[idx],
                        ...updatedPayload,
                        mine: true
                    };
                }
            } else {
                const newTx = {
                    id: 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
                    type,
                    amount,
                    category,
                    member,
                    date,
                    note,
                    owner,
                    mine: true,
                    createdAt: new Date().toISOString()
                };

                if (window.DB && typeof window.DB.addTransaction === 'function') {
                    const res = await window.DB.addTransaction(newTx);
                    if (res && res.id) newTx.id = res.id;
                }
                AppState.transactions.unshift(newTx);
            }

            localStorage.setItem('taichinh_txs', JSON.stringify(AppState.transactions));
            resetTransactionForm();
            updateUI();
        } catch (err) {
            console.error('Lỗi khi gửi giao dịch:', err);
            if (err.message && (err.message.includes('401') || err.message.toLowerCase().includes('sai tên đăng nhập'))) {
                if (DOM.loginModal) {
                    DOM.loginModal.classList.remove('hidden');
                }
                alert('Xác thực thất bại! Vui lòng kiểm tra lại tên đăng nhập hoặc mật khẩu.');
            } else {
                alert('Lỗi thao tác dữ liệu: ' + err.message);
            }
        } finally {
            setSyncStatus(false, 'Đã đồng bộ');
        }
    });

    // Nút hủy chỉnh sửa
    if (DOM.btnCancelEdit) {
        DOM.btnCancelEdit.addEventListener('click', () => {
            resetTransactionForm();
        });
    }

    // Nút đẩy dữ liệu cũ từ máy lên server
    if (DOM.btnSyncLocal) {
        DOM.btnSyncLocal.addEventListener('click', async () => {
            if (!checkAuthAndControlUI()) return;
            const localRaw = localStorage.getItem('taichinh_txs');
            const localTxs = localRaw ? JSON.parse(localRaw) : [];
            if (!localTxs.length) {
                alert('Không có dữ liệu cũ nào trong máy cần tải lên!');
                return;
            }

            if (!confirm(`Bạn có muốn tải ${localTxs.length} bản ghi lưu trong máy lên server?`)) {
                return;
            }

            setSyncStatus(true, 'Đang đẩy dữ liệu cũ...');
            try {
                if (window.DB && typeof window.DB.syncLocalToServer === 'function') {
                    const count = await window.DB.syncLocalToServer();
                    alert(`Đã tải lên thành công ${count} bản ghi lên server!`);
                    await fetchTransactions();
                    updateUI();
                }
            } catch (err) {
                alert('Đồng bộ thất bại: ' + err.message);
            } finally {
                setSyncStatus(false, 'Đã đồng bộ');
            }
        });
    }

    // Modal đăng nhập
    if (DOM.btnLogin) {
        DOM.btnLogin.addEventListener('click', () => {
            const { user } = window.DB ? window.DB.getUserCredentials() : { user: '' };
            if (user) {
                if (confirm(`Bạn đang đăng nhập là "${user}". Bạn có muốn đăng xuất không?`)) {
                    if (window.DB) window.DB.setUserCredentials('', '');
                    updateUserUI();
                    checkAuthAndControlUI();
                }
            } else {
                if (DOM.loginModal) DOM.loginModal.classList.remove('hidden');
            }
        });
    }

    if (DOM.btnCloseLoginModal) {
        DOM.btnCloseLoginModal.addEventListener('click', () => {
            const { user, key } = window.DB ? window.DB.getUserCredentials() : { user: '', key: '' };
            if (!user || !key) {
                alert('Bạn bắt buộc phải đăng nhập để sử dụng ứng dụng!');
                return;
            }
            if (DOM.loginModal) DOM.loginModal.classList.add('hidden');
        });
    }

    if (DOM.loginForm) {
        DOM.loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const user = DOM.loginUser.value.trim();
            const key = DOM.loginKey.value.trim();

            if (!user || !key) {
                alert('Vui lòng nhập tên người dùng và mật khẩu!');
                return;
            }

            if (window.DB) {
                window.DB.setUserCredentials(user, key);
            }

            setSyncStatus(true, 'Đang xác thực...');
            try {
                // Test thử gọi API để kiểm tra thông tin đăng nhập có chính xác không
                if (window.DB && typeof window.DB.getTransactions === 'function') {
                    await window.DB.getTransactions();
                }

                if (DOM.loginModal) DOM.loginModal.classList.add('hidden');
                DOM.loginForm.reset();
                updateUserUI();
                checkAuthAndControlUI();

                await loadSettings();
                await fetchTransactions();
                updateUI();
                setSyncStatus(false, 'Đã đồng bộ');
            } catch (err) {
                console.error('Đăng nhập thất bại:', err);
                if (window.DB) window.DB.setUserCredentials('', '');
                updateUserUI();
                checkAuthAndControlUI();
                alert('Tên đăng nhập hoặc mật khẩu không chính xác! Vui lòng thử lại.');
                setSyncStatus(false, 'Đăng nhập thất bại');
            }
        });
    }

    // Chuyển tab thời gian
    if (DOM.periodTabs) {
        DOM.periodTabs.addEventListener('click', (e) => {
            const btn = e.target.closest('.period-btn');
            if (!btn) return;
            DOM.periodTabs.querySelectorAll('.period-btn').forEach(b => {
                b.classList.remove('bg-indigo-600', 'text-white', 'shadow-sm', 'active');
                b.classList.add('text-slate-600');
            });
            btn.classList.add('bg-indigo-600', 'text-white', 'shadow-sm', 'active');
            btn.classList.remove('text-slate-600');

            AppState.currentPeriod = btn.getAttribute('data-period');
            updateUI();
        });
    }

    // Lọc theo thành viên
    if (DOM.filterMember) {
        DOM.filterMember.addEventListener('change', (e) => {
            AppState.selectedMember = e.target.value;
            updateUI();
        });
    }

    // Cài đặt hạn mức modal
    if (DOM.btnOpenLimitModal) {
        DOM.btnOpenLimitModal.addEventListener('click', () => {
            if (!checkAuthAndControlUI()) return;
            DOM.limitModal.classList.remove('hidden');
        });
    }

    const closeLimitModal = () => {
        DOM.limitModal.classList.add('hidden');
    };

    if (DOM.btnCloseLimitModal) DOM.btnCloseLimitModal.addEventListener('click', closeLimitModal);
    if (DOM.btnCancelLimitModal) DOM.btnCancelLimitModal.addEventListener('click', closeLimitModal);

    if (DOM.limitForm) {
        DOM.limitForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!checkAuthAndControlUI()) return;
            const limitVal = parseFloat(DOM.inputTotalLimit.value);
            if (limitVal && limitVal > 0) {
                AppState.monthlyBudget = limitVal;
                setSyncStatus(true, 'Đang lưu hạn mức...');
                if (window.DB && typeof window.DB.saveBudget === 'function') {
                    try {
                        await window.DB.saveBudget(limitVal);
                    } catch (err) {
                        console.error(err);
                    }
                }
                setSyncStatus(false, 'Đã đồng bộ');
                closeLimitModal();
                updateUI();
            }
        });
    }
};

document.addEventListener('DOMContentLoaded', initApp);