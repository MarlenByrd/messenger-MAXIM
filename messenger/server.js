const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Путь к файлу с историей сообщений
const MESSAGE_HISTORY_FILE = './messages.json';

// Читаем историю из файла при старте
let messageHistory = [];
if (fs.existsSync(MESSAGE_HISTORY_FILE)) {
  const data = fs.readFileSync(MESSAGE_HISTORY_FILE, 'utf8');
  try {
    messageHistory = JSON.parse(data);
  } catch (e) {
    console.error("Ошибка чтения истории:", e);
  }
}

// Раздача статики
app.use(express.static('public'));

// Обработка WebSocket-подключений
wss.on('connection', (ws) => {
  // Отправляем всю историю новому пользователю
  ws.send(JSON.stringify({ type: 'history', messages: messageHistory }));

  ws.on('message', (data) => {
    const message = JSON.parse(data);

    // Сохраняем сообщение
    messageHistory.push(message);
    fs.writeFileSync(MESSAGE_HISTORY_FILE, JSON.stringify(messageHistory, null, 2));

    // Рассылаем всем пользователям
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});
