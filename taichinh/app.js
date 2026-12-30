// app.js - Logic giao diện, quản lý trạng thái, biểu đồ và cảnh báo hạn mức

const AppState = {
    transactions: [],
    monthlyBudget: 20000000,
    currentPeriod: 'month',
    selectedMember: 'all',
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
    doughnutChartCategory: document.getElementById('doughnutChartCategory')
};

const formatCurrency = (val) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN');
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

const initApp = async () => {
    DOM.txDate.valueAsDate = new Date();
    
    if (window.DB && typeof window.DB.init === 'function') {
        try {
            await window.DB.init();
        } catch (e) {
            console.warn('DB initialization notice:', e);
        }
    }

    await loadSettings();
    await fetchTransactions();
    setupEventListeners();
    updateUI();
};

const loadSettings = async () => {
    if (window.DB && typeof window.DB.getBudget === 'function') {
        try {
            const budget = await window.DB.getBudget();
            if (budget) AppState.monthlyBudget = Number(budget);
        } catch (e) {
            console.error('Error fetching budget:', e);
        }
    } else {
        const saved = localStorage.getItem('taichinh_budget');
        if (saved) AppState.monthlyBudget = Number(saved);
    }
    DOM.inputTotalLimit.value = AppState.monthlyBudget;
};

const fetchTransactions = async () => {
    setSyncStatus(true);
    try {
        if (window.DB && typeof window.DB.getTransactions === 'function') {
            AppState.transactions = await window.DB.getTransactions();
        } else {
            const saved = localStorage.getItem('taichinh_txs');
            AppState.transactions = saved ? JSON.parse(saved) : [];
        }
    } catch (e) {
        console.error('Failed to load transactions:', e);
    } finally {
        setSyncStatus(false);
    }
};

const setSyncStatus = (isSyncing) => {
    if (isSyncing) {
        DOM.syncStatus.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200';
        DOM.syncStatus.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-500 animate-spin"></span> Đang đồng bộ...';
    } else {
        DOM.syncStatus.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200';
        DOM.syncStatus.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Đã đồng bộ SQLite';
    }
};

const checkBudgetAlert = () => {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const monthlyExpense = AppState.transactions
        .filter(t => {
            const d = new Date(t.date);
            return t.type === 'expense' && d >= currentMonthStart && d <= currentMonthEnd;
        })
        .reduce((sum, t) => sum + Number(t.amount), 0);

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
                        ${isExceeded ? 'Cảnh báo: Bạn đã vượt quá hạn mức ngân sách tháng!' : 'Cảnh báo: Đã sử dụng trên 80% ngân sách tháng!'}
                    </div>
                    <div class="text-xs mt-1 leading-relaxed ${isExceeded ? 'text-rose-700' : 'text-amber-700'}">
                        Tổng chi trong tháng: <strong>${formatCurrency(monthlyExpense)}</strong> / Hạn mức: <strong>${formatCurrency(AppState.monthlyBudget)}</strong> (${percentUsed.toFixed(1)}%).
                        ${isExceeded ? 'Vui lòng kiểm soát các chi tiêu thiết yếu.' : 'Hãy chú ý kiểm soát các khoản chi sắp tới trong tháng.'}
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
    const filtered = getFilteredTransactions();

    let totalIncome = 0;
    let totalExpense = 0;

    filtered.forEach(t => {
        if (t.type === 'income') totalIncome += Number(t.amount);
        else totalExpense += Number(t.amount);
    });

    DOM.statTotalIncome.textContent = formatCurrency(totalIncome);
    DOM.statTotalExpense.textContent = formatCurrency(totalExpense);
    
    const balance = totalIncome - totalExpense;
    DOM.statBalance.textContent = formatCurrency(balance);
    if (balance < 0) {
        DOM.statBalance.className = 'text-2xl font-bold text-rose-600 mt-1';
    } else {
        DOM.statBalance.className = 'text-2xl font-bold text-indigo-600 mt-1';
    }

    renderTable(filtered);
    renderCharts(filtered);
    checkBudgetAlert();
};

const renderTable = (items) => {
    DOM.txCountBadge.textContent = `${items.length} bản ghi`;
    if (items.length === 0) {
        DOM.txTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-8 text-xs text-slate-400">
                    Không có giao dịch nào trong kỳ lựa chọn
                </td>
            </tr>
        `;
        return;
    }

    DOM.txTableBody.innerHTML = items.map(tx => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="px-4 py-3 whitespace-nowrap text-slate-600">${formatDate(tx.date)}</td>
            <td class="px-4 py-3">
                <div class="font-medium text-slate-800">${escapeHtml(tx.category)}</div>
                ${tx.note ? `<div class="text-xs text-slate-400 truncate max-w-xs">${escapeHtml(tx.note)}</div>` : ''}
            </td>
            <td class="px-4 py-3 whitespace-nowrap">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                    ${escapeHtml(tx.member)}
                </span>
            </td>
            <td class="px-4 py-3 whitespace-nowrap text-right font-medium ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}">
                ${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}
            </td>
            <td class="px-4 py-3 whitespace-nowrap text-center">
                <button onclick="handleDeleteTx('${tx.id}')" class="text-slate-400 hover:text-rose-600 p-1 transition-colors" title="Xóa giao dịch">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </td>
        </tr>
    `).join('');
};

const renderCharts = (items) => {
    let incomeSum = 0;
    let expenseSum = 0;
    const categoryExpenses = {};

    items.forEach(t => {
        const amt = Number(t.amount);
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

const setupEventListeners = () => {
    DOM.transactionForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const type = DOM.transactionForm.elements['type'].value;
        const amount = parseFloat(DOM.txAmount.value);
        const category = DOM.txCategory.value;
        const member = DOM.txMember.value;
        const date = DOM.txDate.value;
        const note = DOM.txNote.value.trim();

        if (!amount || amount <= 0 || !category || !date) return;

        const newTx = {
            id: 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            type,
            amount,
            category,
            member,
            date,
            note,
            createdAt: new Date().toISOString()
        };

        setSyncStatus(true);
        if (window.DB && typeof window.DB.addTransaction === 'function') {
            try {
                await window.DB.addTransaction(newTx);
            } catch (err) {
                console.error(err);
            }
        }
        AppState.transactions.unshift(newTx);
        localStorage.setItem('taichinh_txs', JSON.stringify(AppState.transactions));
        setSyncStatus(false);

        DOM.transactionForm.reset();
        DOM.txDate.valueAsDate = new Date();
        DOM.transactionForm.elements['type'].value = 'expense';
        updateUI();
    });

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

    DOM.filterMember.addEventListener('change', (e) => {
        AppState.selectedMember = e.target.value;
        updateUI();
    });

    DOM.btnOpenLimitModal.addEventListener('click', () => {
        DOM.limitModal.classList.remove('hidden');
    });

    const closeLimitModal = () => {
        DOM.limitModal.classList.add('hidden');
    };

    DOM.btnCloseLimitModal.addEventListener('click', closeLimitModal);
    DOM.btnCancelLimitModal.addEventListener('click', closeLimitModal);

    DOM.limitForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const limitVal = parseFloat(DOM.inputTotalLimit.value);
        if (limitVal && limitVal > 0) {
            AppState.monthlyBudget = limitVal;
            setSyncStatus(true);
            if (window.DB && typeof window.DB.saveBudget === 'function') {
                try {
                    await window.DB.saveBudget(limitVal);
                } catch (err) {
                    console.error(err);
                }
            } else {
                localStorage.setItem('taichinh_budget', limitVal.toString());
            }
            setSyncStatus(false);
            closeLimitModal();
            updateUI();
        }
    });
};

window.handleDeleteTx = async (id) => {
    if (!confirm('Bạn có chắc chắn muốn xóa giao dịch này?')) return;
    setSyncStatus(true);
    if (window.DB && typeof window.DB.deleteTransaction === 'function') {
        try {
            await window.DB.deleteTransaction(id);
        } catch (err) {
            console.error(err);
        }
    }
    AppState.transactions = AppState.transactions.filter(t => t.id !== id);
    localStorage.setItem('taichinh_txs', JSON.stringify(AppState.transactions));
    setSyncStatus(false);
    updateUI();
};

const escapeHtml = (text) => {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};

document.addEventListener('DOMContentLoaded', initApp);
