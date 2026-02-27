const messagesDiv = document.getElementById('messages');
const form = document.getElementById('send-form');
const input = document.getElementById('message-input');

// Просто используем ws:// для локальной сети
const socket = new WebSocket(`ws://${window.location.host}`);

socket.onopen = function() {
  console.log('🟢 Подключение к серверу установлено');
  hideConnectionMessage();
};

socket.onerror = function(error) {
  console.error('🔴 Ошибка WebSocket:', error);
  showConnectionMessage('❌ Ошибка подключения к серверу');
};

socket.onmessage = function(event) {
  try {
    const data = JSON.parse(event.data);
    
    if (data.type === 'history') {
      messagesDiv.innerHTML = '';
      data.messages.forEach(msg => addMessage(msg.text));
    } else {
      addMessage(data.text);
    }
  } catch (e) {
    console.error('Ошибка обработки сообщения:', e);
  }
};

function addMessage(text) {
  const div = document.createElement('div');
  div.className = 'message';
  div.textContent = text;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function showConnectionMessage(text) {
  const div = document.createElement('div');
  div.className = 'message';
  div.style.backgroundColor = '#ffebee';
  div.style.color = '#c62828';
  div.textContent = text;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function hideConnectionMessage() {
  // Убираем сообщения об ошибках подключения
  const errorMessages = document.querySelectorAll('.message');
  errorMessages.forEach(msg => {
    if (msg.textContent.includes('Ошибка') || msg.textContent.includes('соединение')) {
      msg.remove();
    }
  });
}

function showMessage(text, isError = false) {
  const div = document.createElement('div');
  div.className = 'message';
  if (isError) {
    div.style.backgroundColor = '#ffebee';
    div.style.color = '#c62828';
  }
  div.textContent = text;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

form.addEventListener('submit', function(e) {
  e.preventDefault();
  if (input.value.trim() !== '') {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ text: input.value }));
      input.value = '';
    } else {
      showMessage('⚠️ Нет подключения к серверу', true);
    }
  }
});

// Обработка потери соединения
socket.onclose = function() {
  console.log('🟡 Соединение закрыто');
  showConnectionMessage('🟡 Потеряно соединение с сервером');
};

// Проверка соединения каждые 5 секунд
setInterval(() => {
  if (socket.readyState !== WebSocket.OPEN) {
    showConnectionMessage('🟡 Пытаюсь переподключиться...');
  }
}, 5000);
