const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const MESSAGE_HISTORY_FILE = path.join(__dirname, 'messages.json');

// Загружаем историю сообщений
let messageHistory = [];
if (fs.existsSync(MESSAGE_HISTORY_FILE)) {
  try {
    const data = fs.readFileSync(MESSAGE_HISTORY_FILE, 'utf8');
    messageHistory = JSON.parse(data);
    console.log(`📥 Загружено ${messageHistory.length} сообщений из истории`);
  } catch (e) {
    console.error("⚠️ Ошибка загрузки истории:", e);
  }
}

// Статика
app.use(express.static(path.join(__dirname, 'public')));

// WebSocket обработка
wss.on('connection', (ws, req) => {
  console.log(`🔗 Новое соединение с ${req.socket.remoteAddress}`);
  
  // Отправляем историю новому пользователю
  ws.send(JSON.stringify({ type: 'history', messages: messageHistory }));

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);
      console.log(`📥 Сообщение: ${message.text}`);
      
      // Сохраняем сообщение
      messageHistory.push(message);
      fs.writeFileSync(MESSAGE_HISTORY_FILE, JSON.stringify(messageHistory, null, 2));
      
      // Рассылаем всем
      wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(message));
        }
      });
    } catch (err) {
      console.error("❌ Ошибка обработки сообщения:", err);
    }
  });

  ws.on('close', () => {
    console.log("🔚 Соединение закрыто");
  });
});

// Запуск сервера - только один раз!
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n✅ Сервер запущен на порту ${PORT}`);
  console.log(`📱 Для других устройств: http://192.168.0.112:${PORT}`);
  console.log(`💻 Для этого устройства: http://localhost:${PORT}\n`);
  
  // Показываем локальный IP
  const os = require('os');
  const interfaces = os.networkInterfaces();
  console.log('🌐 Возможные IP адреса:');
  Object.keys(interfaces).forEach(iface => {
    interfaces[iface].forEach(detail => {
      if (detail.family === 'IPv4' && !detail.internal) {
        console.log(`   http://${detail.address}:${PORT}`);
      }
    });
  });
});
