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
        if (!user && !key) {
            localStorage.removeItem('taichinh_user');
            localStorage.removeItem('taichinh_key');
        } else {
            localStorage.setItem('taichinh_user', user);
            localStorage.setItem('taichinh_key', key);
        }
    },

    triggerLoginModal(message) {
        const loginModal = document.getElementById('loginModal');
        if (loginModal) {
            loginModal.classList.remove('hidden');
        }
        const errorAlert = document.getElementById('loginErrorMessage');
        if (errorAlert) {
            errorAlert.textContent = message || 'Sai tên đăng nhập hoặc mật khẩu. Vui lòng thử lại!';
            errorAlert.classList.remove('hidden');
        }
    },

    async request(method, endpoint = '', data = null, queryParams = {}) {
        const { user, key } = this.getUserCredentials();

        if (!user || !key) {
            this.triggerLoginModal('Vui lòng đăng nhập để sử dụng tính năng.');
            throw new Error('Yêu cầu đăng nhập trước khi thao tác.');
        }

        const headers = {
            'Content-Type': 'application/json',
            'X-User': user,
            'X-Key': key
        };

        let url = endpoint || API_ENDPOINT;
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

            if (response.status === 401) {
                this.setUserCredentials('', '');
                this.triggerLoginModal('Sai tên đăng nhập hoặc mật khẩu! Vui lòng đăng nhập lại.');
                throw new Error('Sai thông tin xác thực (HTTP 401 Unauthorized).');
            }

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const text = await response.text();
            return text ? JSON.parse(text) : null;
        } catch (error) {
            if (error.message && (error.message.includes('401') || error.message.includes('xác thực'))) {
                this.triggerLoginModal('Sai tên đăng nhập hoặc mật khẩu! Vui lòng kiểm tra lại.');
            }
            throw error;
        }
    },

    async init() {
        const { user, key } = this.getUserCredentials();
        if (!user || !key) {
            this.triggerLoginModal();
        }
    },

    async getTransactions() {
        const result = await this.request('GET', API_ENDPOINT);
        if (Array.isArray(result)) {
            return result;
        }
        if (result && Array.isArray(result.data)) {
            return result.data;
        }
        return [];
    },

    async addTransaction(tx) {
        return await this.request('POST', API_ENDPOINT, tx);
    },

    async updateTransaction(id, tx) {
        return await this.request('PUT', API_ENDPOINT, tx, { id });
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
