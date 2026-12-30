// db.js - Tầng kết nối và truy vấn API /api/data với xác thực X-User, X-Key

const API_ENDPOINT = '/api/data';

const DB = {
    getUserCredentials() {
        try {
            const user = localStorage.getItem('taichinh_user') || '';
            const key = localStorage.getItem('taichinh_key') || '';
            return { user, key };
        } catch (e) {
            return { user: '', key: '' };
        }
    },

    setUserCredentials(user, key) {
        localStorage.setItem('taichinh_user', user);
        localStorage.setItem('taichinh_key', key);
    },

    async request(method, endpoint = '', data = null, queryParams = {}) {
        const { user, key } = this.getUserCredentials();
        const headers = {
            'Content-Type': 'application/json',
            'X-User': user,
            'X-Key': key
        };

        let url = endpoint;
        const urlParams = new URLSearchParams(queryParams).toString();
        if (urlParams) {
            url += `?${urlParams}`;
        }

        const options = {
            method,
            headers
        };

        if (data && (method === 'POST' || method === 'PUT')) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Xác thực thất bại (Sai tên hoặc mật khẩu).');
                }
                throw new Error(`HTTP Error: ${response.status}`);
            }
            const text = await response.text();
            return text ? JSON.parse(text) : null;
        } catch (error) {
            console.warn('API Request failed, fallback to localStorage:', error.message);
            throw error;
        }
    },

    async init() {
        // Kiểm tra kết nối hoặc khởi tạo dữ liệu cục bộ nếu cần
        if (!localStorage.getItem('taichinh_txs')) {
            localStorage.setItem('taichinh_txs', JSON.stringify([]));
        }
    },

    async getTransactions() {
        try {
            const result = await this.request('GET', API_ENDPOINT);
            if (Array.isArray(result)) {
                return result;
            }
            if (result && Array.isArray(result.data)) {
                return result.data;
            }
        } catch (err) {
            console.warn('Không thể tải dữ liệu từ API, sử dụng LocalStorage:', err);
        }

        const local = localStorage.getItem('taichinh_txs');
        return local ? JSON.parse(local) : [];
    },

    async addTransaction(tx) {
        try {
            const res = await this.request('POST', API_ENDPOINT, tx);
            return res;
        } catch (err) {
            console.error('Lỗi POST giao dịch lên server:', err);
            throw err;
        }
    },

    async updateTransaction(id, tx) {
        try {
            const res = await this.request('PUT', API_ENDPOINT, tx, { id });
            return res;
        } catch (err) {
            console.error('Lỗi PUT cập nhật giao dịch:', err);
            throw err;
        }
    },

    async getBudget() {
        const local = localStorage.getItem('taichinh_budget');
        return local ? parseFloat(local) : 20000000;
    },

    async saveBudget(amount) {
        localStorage.setItem('taichinh_budget', amount.toString());
    },

    async syncLocalToServer() {
        const localTxs = JSON.parse(localStorage.getItem('taichinh_txs') || '[]');
        let successCount = 0;
        for (const tx of localTxs) {
            try {
                await this.addTransaction(tx);
                successCount++;
            } catch (e) {
                console.warn(`Không thể đồng bộ bản ghi ${tx.id}:`, e.message);
            }
        }
        return successCount;
    }
};

window.DB = DB;
