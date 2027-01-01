document.addEventListener('DOMContentLoaded', () => {
    const noteForm = document.getElementById('noteForm');
    const noteInput = document.getElementById('noteInput');
    const notesList = document.getElementById('notesList');
    const emptyState = document.getElementById('emptyState');
    const searchInput = document.getElementById('searchInput');

    // Lấy danh sách ghi chú từ LocalStorage hoặc mảng rỗng
    let notes = JSON.parse(localStorage.getItem('ghiChu_notes')) || [];

    // Hàm lưu ghi chú vào LocalStorage
    function saveNotes() {
        localStorage.setItem('ghiChu_notes', JSON.stringify(notes));
    }

    // Hàm định dạng thời gian hiển thị
    function formatDate(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }

    // Hàm hiển thị danh sách ghi chú
    function renderNotes(notesToRender = notes) {
        notesList.innerHTML = '';

        if (notesToRender.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');

            notesToRender.forEach((note) => {
                const noteCard = document.createElement('div');
                noteCard.className = 'bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between transition hover:shadow-md';

                // Nội dung ghi chú (giữ khoảng trắng và xuống dòng)
                const contentDiv = document.createElement('div');
                contentDiv.className = 'text-slate-700 whitespace-pre-wrap break-words mb-4';
                contentDiv.textContent = note.content;

                // Footer của card (Thời gian và nút xóa)
                const footerDiv = document.createElement('div');
                footerDiv.className = 'flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-400';

                const timeSpan = document.createElement('span');
                timeSpan.textContent = formatDate(note.id);

                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'text-slate-400 hover:text-rose-600 transition p-1 rounded-lg hover:bg-rose-50';
                deleteBtn.innerHTML = `
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                `;
                deleteBtn.title = 'Xóa ghi chú';
                deleteBtn.addEventListener('click', () => deleteNote(note.id));

                footerDiv.appendChild(timeSpan);
                footerDiv.appendChild(deleteBtn);

                noteCard.appendChild(contentDiv);
                noteCard.appendChild(footerDiv);

                notesList.appendChild(noteCard);
            });
        }
    }

    // Hàm thêm ghi chú mới
    noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const content = noteInput.value.trim();

        if (content) {
            const newNote = {
                id: Date.now(), // Dùng timestamp làm ID và thời gian tạo
                content: content
            };

            // Thêm vào đầu mảng (hiển thị theo thứ tự thời gian mới nhất lên đầu)
            notes.unshift(newNote);
            saveNotes();
            renderNotes();

            // Reset form
            noteInput.value = '';
            searchInput.value = '';
        }
    });

    // Hàm xóa ghi chú
    window.deleteNote = function(id) {
        notes = notes.filter(note => note.id !== id);
        saveNotes();
        renderNotes(notes.filter(note => 
            note.content.toLowerCase().includes(searchInput.value.toLowerCase().trim())
        ));
    };

    // Hàm tìm kiếm nhanh ghi chú
    searchInput.addEventListener('input', (e) => {
        const keyword = e.target.value.toLowerCase().trim();
        const filteredNotes = notes.filter(note => 
            note.content.toLowerCase().includes(keyword)
        );
        renderNotes(filteredNotes);
    });

    // Khởi chạy lần đầu
    renderNotes();
});
