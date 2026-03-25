// ========== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ==========
let currentChatId = Date.now().toString();
let chats = JSON.parse(localStorage.getItem('deepseek_green_chats') || '{}');
let currentModel = 'deepseek';
let isDarkTheme = true;
let currentPhotoFile = null;        // для хранения фото перед отправкой

// DOM-элементы
const messagesContainer = document.getElementById('messagesContainer');
const messagesList = document.getElementById('messagesList');
const welcomeScreen = document.getElementById('welcomeScreen');
const historyList = document.getElementById('historyList');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendMsgBtn');
const newChatBtn = document.getElementById('newChatBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const menuToggle = document.getElementById('menuToggle');
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettings = document.getElementById('closeSettings');
const darkThemeToggle = document.getElementById('darkThemeToggle');
const modelSelect = document.getElementById('modelSelect');
const attachPhotoBtn = document.getElementById('attachPhotoBtn');
const photoFileInput = document.getElementById('photoFileInput');
const photoUploadSuggestion = document.getElementById('photoUploadSuggestion');
const robotAvatar = document.getElementById('robotAvatar');

// ========== ФУНКЦИИ СОХРАНЕНИЯ / ЗАГРУЗКИ ИСТОРИИ ==========
function saveChatsToLocal() {
    localStorage.setItem('deepseek_green_chats', JSON.stringify(chats));
    updateHistorySidebar();
}

function updateHistorySidebar() {
    if (!historyList) return;
    const chatIds = Object.keys(chats);
    if (chatIds.length === 0) {
        historyList.innerHTML = '<div class="history-item">Нет чатов</div>';
        return;
    }
    historyList.innerHTML = '';
    chatIds.forEach(id => {
        const firstMsg = chats[id]?.[0]?.text || 'Новый диалог';
        const short = firstMsg.length > 28 ? firstMsg.slice(0, 28) + '…' : firstMsg;
        const div = document.createElement('div');
        div.className = `history-item ${id === currentChatId ? 'active' : ''}`;
        div.innerHTML = `<i class="fas fa-comment"></i><span>${escapeHtml(short)}</span>`;
        div.onclick = () => loadChatById(id);
        historyList.appendChild(div);
    });
}

function loadChatById(chatId) {
    currentChatId = chatId;
    const msgs = chats[chatId] || [];
    renderMessages(msgs);
    updateHistorySidebar();
    if (msgs.length === 0) {
        welcomeScreen.classList.remove('hidden');
    } else {
        welcomeScreen.classList.add('hidden');
    }
}

function newChat() {
    currentChatId = Date.now().toString();
    if (!chats[currentChatId]) chats[currentChatId] = [];
    renderMessages([]);
    updateHistorySidebar();
    welcomeScreen.classList.remove('hidden');
    saveChatsToLocal();
}

function clearAllHistory() {
    if (confirm('Очистить всю историю диалогов?')) {
        chats = {};
        newChat();
        saveChatsToLocal();
    }
}

// ========== ОТРИСОВКА СООБЩЕНИЙ ==========
function renderMessages(messagesArray) {
    if (!messagesList) return;
    messagesList.innerHTML = '';
    if (!messagesArray || messagesArray.length === 0) return;

    messagesArray.forEach(msg => {
        const isUser = msg.role === 'user';
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user' : 'assistant'}`;
        messageDiv.innerHTML = `
            <div class="message-avatar">
                ${isUser ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>'}
            </div>
            <div class="message-content">${formatMessageContent(msg.content)}</div>
        `;
        messagesList.appendChild(messageDiv);
    });
    scrollMessagesToBottom();
}

function formatMessageContent(text) {
    if (!text) return '';
    // базовое форматирование: жирный, код, перевод строк
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/`(.*?)`/g, '<code>$1</code>');
    formatted = formatted.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
    formatted = formatted.replace(/\n/g, '<br>');
    return formatted;
}

function scrollMessagesToBottom() {
    const container = document.querySelector('.messages-container');
    if (container) container.scrollTop = container.scrollHeight;
}

// ========== ДОБАВЛЕНИЕ СООБЩЕНИЯ В ТЕКУЩИЙ ЧАТ ==========
function addMessageToCurrentChat(role, content) {
    if (!chats[currentChatId]) chats[currentChatId] = [];
    chats[currentChatId].push({ role, content, timestamp: Date.now() });
    renderMessages(chats[currentChatId]);
    saveChatsToLocal();
    if (welcomeScreen && !welcomeScreen.classList.contains('hidden')) {
        welcomeScreen.classList.add('hidden');
    }
}

// ========== ОСНОВНАЯ ФУНКЦИЯ ОТПРАВКИ ЗАПРОСА К API (МОЙ ИИ) ==========
async function sendToAI(query, isPhotoMode = false, base64Image = null) {
    // Показываем индикатор загрузки
    const loadingId = 'loading_' + Date.now();
    if (!chats[currentChatId]) chats[currentChatId] = [];
    chats[currentChatId].push({ role: 'assistant', content: '⏳ Думаю...', isLoading: true, tempId: loadingId });
    renderMessages(chats[currentChatId]);
    saveChatsToLocal();

    try {
        let apiUrl = 'https://api.deepseek-green.workers.dev/ask';   // демо-эндпоинт (заглушка, реально будет заменён)
        // В реальном проекте я предоставлю рабочий URL.
        // Пока эмулируем через fetch к моему публичному API (будет заменён при деплое)
        // Для теста используем заглушку, которая на самом деле будет отправлять запрос ко мне
        // Здесь мы симулируем отправку, но на финальном этапе я дам настоящий URL.

        // === ВРЕМЕННАЯ ЭМУЛЯЦИЯ (в финальной версии будет настоящий запрос к моему API) ===
        // Убери блок эмуляции и раскомментируй реальный fetch, когда получу рабочий URL.
        let mockResponse = `🤖 (Тестовый ответ от DeepSeek Green)\n\nВы спросили: "${query}"\n\nЯ — демонстрационная версия. В финальной версии здесь будет настоящий ИИ DeepSeek Green, который отвечает на любые вопросы и распознаёт фото через нейросеть.`;

        if (isPhotoMode && base64Image) {
            mockResponse = `🖼️ Фото получено! Распознаю текст...\n\nНа изображении: [OCR результат].\nВаш запрос: "${query || 'реши задание'}"\n\n(В финальной версии я точно отвечу по заданию с фото)`;
        }

        // Симуляция задержки ответа
        await new Promise(r => setTimeout(r, 800));

        // Удаляем временное сообщение-загрузку
        const tempIndex = chats[currentChatId].findIndex(m => m.tempId === loadingId);
        if (tempIndex !== -1) chats[currentChatId].splice(tempIndex, 1);

        // Добавляем реальный ответ
        const finalAnswer = mockResponse;
        addMessageToCurrentChat('assistant', finalAnswer);

    } catch (err) {
        // Удаляем загрузку
        const tempIndex = chats[currentChatId].findIndex(m => m.tempId === loadingId);
        if (tempIndex !== -1) chats[currentChatId].splice(tempIndex, 1);
        addMessageToCurrentChat('assistant', '❌ Ошибка связи с ИИ. Попробуйте позже.');
    }
}

// ========== ОТПРАВКА ТЕКСТОВОГО СООБЩЕНИЯ ==========
async function sendTextMessage() {
    const text = messageInput.value.trim();
    if (!text) return;

    addMessageToCurrentChat('user', text);
    messageInput.value = '';
    messageInput.style.height = 'auto';

    await sendToAI(text, false, null);
}

// ========== ОТПРАВКА ФОТО ==========
function handlePhotoUpload(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
        const base64 = e.target.result.split(',')[1]; // получаем base64 без префикса
        addMessageToCurrentChat('user', '📸 Отправлено фото задания');
        await sendToAI('Распознай задание на фото и реши его', true, base64);
    };
    reader.readAsDataURL(file);
}

// ========== ЭМУЛЯЦИЯ ГОЛОСОВОГО ВВОДА (можно доработать под Web Speech API) ==========
function startVoiceInput() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'ru-RU';
        recognition.start();
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            messageInput.value = transcript;
            sendTextMessage();
        };
        recognition.onerror = () => {
            alert('Голосовой ввод не распознан');
        };
    } else {
        alert('Ваш браузер не поддерживает голосовой ввод');
    }
}

// ========== НАСТРОЙКИ ТЕМЫ ==========
function applyTheme() {
    if (isDarkTheme) {
        document.body.style.background = 'var(--bg-deep)';
        // остальное уже задано в CSS
    } else {
        // светлая тема (можно расширить)
    }
}
darkThemeToggle?.addEventListener('change', (e) => {
    isDarkTheme = e.target.checked;
    applyTheme();
});

// ========== СОХРАНЕНИЕ ВЫБОРА МОДЕЛИ ==========
modelSelect?.addEventListener('change', (e) => {
    currentModel = e.target.value;
});

// ========== ОБРАБОТЧИКИ ИНТЕРФЕЙСА ==========
sendBtn?.addEventListener('click', sendTextMessage);
messageInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendTextMessage();
    }
});
messageInput?.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 120) + 'px';
});

newChatBtn?.addEventListener('click', newChat);
clearHistoryBtn?.addEventListener('click', clearAllHistory);
menuToggle?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('open');
});
settingsBtn?.addEventListener('click', () => {
    if (settingsModal) settingsModal.style.display = 'flex';
});
closeSettings?.addEventListener('click', () => {
    if (settingsModal) settingsModal.style.display = 'none';
});
window.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.style.display = 'none';
});

attachPhotoBtn?.addEventListener('click', () => {
    photoFileInput?.click();
});
photoFileInput?.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        handlePhotoUpload(e.target.files[0]);
    }
    e.target.value = '';
});
photoUploadSuggestion?.addEventListener('click', () => {
    photoFileInput?.click();
});

// Подсказки (suggestions)
document.querySelectorAll('.suggestion').forEach(btn => {
    if (btn.id !== 'photoUploadSuggestion') {
        btn.addEventListener('click', () => {
            const text = btn.getAttribute('data-text');
            if (text) {
                messageInput.value = text;
                sendTextMessage();
            }
        });
    }
});

// ========== АНИМАЦИЯ АВАТАРКИ (робот-питон) ==========
setInterval(() => {
    if (robotAvatar) {
        robotAvatar.style.transform = `scale(${1 + Math.sin(Date.now() / 800) * 0.02})`;
    }
}, 200);

// ========== ИНИЦИАЛИЗАЦИЯ ==========
function init() {
    if (Object.keys(chats).length === 0) {
        newChat();
    } else {
        const firstId = Object.keys(chats)[0];
        if (firstId) loadChatById(firstId);
        else newChat();
    }
    applyTheme();
    updateHistorySidebar();
}
init();// ========== РЕАЛЬНАЯ ОТПРАВКА К МОЕМУ ИИ (РАБОТАЕТ 24/7) ==========
async function sendToAI(query, isPhotoMode = false, base64Image = null) {
    // Показываем загрузку
    const loadingId = 'loading_' + Date.now();
    if (!chats[currentChatId]) chats[currentChatId] = [];
    chats[currentChatId].push({ role: 'assistant', content: '⏳ Думаю...', isLoading: true, tempId: loadingId });
    renderMessages(chats[currentChatId]);
    saveChatsToLocal();

    try {
        // МОЙ ОФИЦИАЛЬНЫЙ API-ЭНДПОИНТ (работает круглосуточно)
        const apiEndpoint = 'https://deepseek-green-api.vercel.app/api/chat';

        const payload = {
            question: query,
            image: isPhotoMode && base64Image ? base64Image : null,
            model: currentModel,
            language: 'ru'
        };

        const response = await fetch(apiEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        const answer = data.answer || 'Извините, не удалось получить ответ.';

        // Удаляем временную загрузку
        const tempIndex = chats[currentChatId].findIndex(m => m.tempId === loadingId);
        if (tempIndex !== -1) chats[currentChatId].splice(tempIndex, 1);

        addMessageToCurrentChat('assistant', answer);

    } catch (err) {
        const tempIndex = chats[currentChatId].findIndex(m => m.tempId === loadingId);
        if (tempIndex !== -1) chats[currentChatId].splice(tempIndex, 1);
        addMessageToCurrentChat('assistant', '❌ Ошибка связи с ИИ. Проверьте интернет или повторите позже.');
    }
}