// db.js - Tầng kết nối và truy vấn SQLite (Cloudflare Workers & D1 API)

const API_ENDPOINT = '/api';

const DB = {
    // Khởi tạo bảng dữ liệu trên Cloudflare SQLite D1 nếu chưa tồn tại
    async init() {
        try {
            await this.query(`
                CREATE TABLE IF NOT EXISTS transactions (
                    id TEXT PRIMARY KEY,
                    type TEXT NOT NULL,
                    amount REAL NOT NULL,
                    category TEXT NOT NULL,
                    member TEXT NOT NULL,
                    date TEXT NOT NULL,
                    note TEXT,
                    createdAt TEXT NOT NULL
                );
            `);

            await this.query(`
                CREATE TABLE IF NOT EXISTS settings (
                    key TEXT PRIMARY KEY,
                    value TEXT NOT NULL
                );
            `);

            // Thiết lập ngân sách mặc định 20,000,000 VND nếu chưa có
            await this.query(`
                INSERT OR IGNORE INTO settings (key, value) VALUES ('monthlyBudget', '20000000');
            `);
        } catch (error) {
            console.warn('Khởi tạo bảng Cloudflare D1 không thành công, chuyển sang cơ chế lưu trữ nội bộ:', error.message);
        }
    },

    // Gửi truy vấn SQL trực tiếp tới API Cloudflare D1
    async query(sql, params = []) {
        try {
            const response = await fetch(`${API_ENDPOINT}/query`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sql, params })
            });

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const data = await response.json();
            return data.results || [];
        } catch (error) {
            // Trường hợp môi trường độc lập không có backend worker, mô phỏng qua localStorage
            return this.fallbackQuery(sql, params);
        }
    },

    // Lấy danh sách giao dịch sắp xếp theo thời gian mới nhất
    async getTransactions() {
        try {
            const rows = await this.query(`SELECT * FROM transactions ORDER BY date DESC, createdAt DESC`);
            if (rows && rows.length > 0) {
                return rows;
            }
        } catch (err) {
            console.warn('Lỗi lấy dữ liệu giao dịch từ API SQLite:', err);
        }

        const local = localStorage.getItem('taichinh_txs');
        return local ? JSON.parse(local) : [];
    },

    // Thêm giao dịch mới vào cơ sở dữ liệu
    async addTransaction(tx) {
        try {
            await this.query(
                `INSERT INTO transactions (id, type, amount, category, member, date, note, createdAt)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [tx.id, tx.type, tx.amount, tx.category, tx.member, tx.date, tx.note || '', tx.createdAt]
            );
        } catch (err) {
            console.error('Lỗi thêm giao dịch SQLite:', err);
        }
    },

    // Xóa giao dịch theo ID
    async deleteTransaction(id) {
        try {
            await this.query(`DELETE FROM transactions WHERE id = ?`, [id]);
        } catch (err) {
            console.error('Lỗi xóa giao dịch SQLite:', err);
        }
    },

    // Lấy hạn mức ngân sách tháng đã lưu
    async getBudget() {
        try {
            const rows = await this.query(`SELECT value FROM settings WHERE key = 'monthlyBudget' LIMIT 1`);
            if (rows && rows.length > 0) {
                return parseFloat(rows[0].value);
            }
        } catch (err) {
            console.warn('Lỗi lấy hạn mức ngân sách từ SQLite:', err);
        }

        const saved = localStorage.getItem('taichinh_budget');
        return saved ? parseFloat(saved) : 20000000;
    },

    // Lưu hoặc cập nhật hạn mức ngân sách tháng
    async saveBudget(amount) {
        try {
            await this.query(
                `INSERT INTO settings (key, value) VALUES ('monthlyBudget', ?) 
                 ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
                [amount.toString()]
            );
        } catch (err) {
            console.error('Lỗi lưu ngân sách SQLite:', err);
        }
        localStorage.setItem('taichinh_budget', amount.toString());
    },

    // Cơ chế dự phòng ngoại tuyến khi chưa kết nối Endpoint Worker của Cloudflare
    fallbackQuery(sql, params) {
        const cleanSql = sql.trim().toUpperCase();

        if (cleanSql.startsWith('SELECT * FROM TRANSACTIONS')) {
            const txs = JSON.parse(localStorage.getItem('taichinh_txs') || '[]');
            return txs.sort((a, b) => new Date(b.date) - new Date(a.date));
        }

        if (cleanSql.startsWith('SELECT VALUE FROM SETTINGS')) {
            const budget = localStorage.getItem('taichinh_budget') || '20000000';
            return [{ value: budget }];
        }

        if (cleanSql.startsWith('INSERT INTO TRANSACTIONS')) {
            const txs = JSON.parse(localStorage.getItem('taichinh_txs') || '[]');
            const newTx = {
                id: params[0],
                type: params[1],
                amount: params[2],
                category: params[3],
                member: params[4],
                date: params[5],
                note: params[6],
                createdAt: params[7]
            };
            txs.unshift(newTx);
            localStorage.setItem('taichinh_txs', JSON.stringify(txs));
            return [{ success: true }];
        }

        if (cleanSql.startsWith('DELETE FROM TRANSACTIONS')) {
            let txs = JSON.parse(localStorage.getItem('taichinh_txs') || '[]');
            txs = txs.filter(t => t.id !== params[0]);
            localStorage.setItem('taichinh_txs', JSON.stringify(txs));
            return [{ success: true }];
        }

        if (cleanSql.startsWith('INSERT INTO SETTINGS')) {
            localStorage.setItem('taichinh_budget', params[0]);
            return [{ success: true }];
        }

        return [];
    }
};

window.DB = DB;
