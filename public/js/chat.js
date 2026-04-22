let conversationHistory = [];
let isStreaming = false;

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function quickAsk(text) {
  document.getElementById('userInput').value = text;
  sendMessage();
}

function clearChat() {
  conversationHistory = [];
  document.getElementById('messages').innerHTML = `
    <div class="msg ai">
      <div class="msg-avatar">🌱</div>
      <div class="msg-bubble">
        Habari! Mimi ni <strong>KilimoTZ AI</strong> — mshauri wako wa kilimo Tanzania.<br><br>
        Niambie kuhusu shamba lako na nitakusaidia kufanya maamuzi sahihi.
      </div>
    </div>`;
}

async function sendMessage() {
  if (isStreaming) return;
  const input = document.getElementById('userInput');
  const text = input.value.trim();
  if (!text) return;

  appendMessage('user', text, '👤');
  input.value = '';
  input.style.height = 'auto';
  conversationHistory.push({ role: 'user', content: text });
  setStreaming(true);

  const aiMsgId = 'msg-' + Date.now();
  appendLoadingMessage(aiMsgId);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: conversationHistory }),
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    updateMessage(aiMsgId, data.text);
    conversationHistory.push({ role: 'assistant', content: data.text });
  } catch (err) {
    updateMessage(aiMsgId, 'Samahani, kuna tatizo: ' + err.message + '. Tafadhali jaribu tena.');
  }

  setStreaming(false);
  scrollMessages();
}

function appendMessage(role, text, avatar) {
  const messages = document.getElementById('messages');
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  div.innerHTML = '<div class="msg-avatar">' + avatar + '</div><div class="msg-bubble">' + escapeHtml(text) + '</div>';
  messages.appendChild(div);
  scrollMessages();
}

function appendLoadingMessage(id) {
  const messages = document.getElementById('messages');
  const div = document.createElement('div');
  div.className = 'msg ai';
  div.id = id;
  div.innerHTML = '<div class="msg-avatar">🌱</div><div class="msg-bubble" id="' + id + '-text"><span class="typing-dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></span></div>';
  messages.appendChild(div);
  scrollMessages();
}

function updateMessage(id, text) {
  const el = document.getElementById(id + '-text');
  if (el) {
    el.innerHTML = formatMessage(text);
    scrollMessages();
  }
}

function formatMessage(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function setStreaming(val) {
  isStreaming = val;
  document.getElementById('sendBtn').disabled = val;
  document.getElementById('chatStatus').textContent = val ? '⏳ Inajibu...' : '● Tayari kukusaidia';
}

function scrollMessages() {
  const m = document.getElementById('messages');
  m.scrollTop = m.scrollHeight;
}

// ── VOICE IN CHAT ──
function startVoiceChat() {
  var btn = document.getElementById('voiceChatBtn');
  var input = document.getElementById('userInput');
  var status = document.getElementById('voiceChatStatus');

  KilimoVoice.listen(
    function(text, isFinal) {
      input.value = text;
      autoResize(input);
      if (isFinal) { sendMessage(); }
    },
    function() { if(btn) btn.textContent = '🎤'; },
    status
  );

  if (KilimoVoice.isListening && btn) btn.textContent = '⏹️';
}
