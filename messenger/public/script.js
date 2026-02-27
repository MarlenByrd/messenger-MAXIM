const socket = new WebSocket('ws://localhost:3000');
const messagesDiv = document.getElementById('messages');
const form = document.getElementById('send-form');
const input = document.getElementById('message-input');

socket.onmessage = function(event) {
  const data = JSON.parse(event.data);

  if (data.type === 'history') {
    data.messages.forEach(msg => addMessage(msg.text));
  } else {
    addMessage(data.text);
  }
};

function addMessage(text) {
  const div = document.createElement('div');
  div.className = 'message';
  div.textContent = text;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

form.addEventListener('submit', function(e) {
  e.preventDefault();
  if (input.value.trim() !== '') {
    socket.send(JSON.stringify({ text: input.value }));
    input.value = '';
  }
});
