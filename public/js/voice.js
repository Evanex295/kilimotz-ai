// ── VOICE SYSTEM — Kiswahili + English ──
window.KilimoVoice = {
  recognition: null,
  synthesis: window.speechSynthesis,
  isListening: false,

  init: function() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) { console.warn('Voice not supported'); return false; }
    this.recognition = new SpeechRec();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = 'sw-TZ'; // Kiswahili Tanzania
    return true;
  },

  listen: function(onResult, onEnd, statusEl) {
    if (!this.recognition && !this.init()) {
      if (statusEl) statusEl.textContent = '❌ Kivinjari chako hakisaidii sauti';
      return;
    }
    if (this.isListening) { this.recognition.stop(); return; }

    this.recognition.lang = 'sw-TZ';
    this.isListening = true;
    if (statusEl) statusEl.innerHTML = '<span class="voice-pulse">🔴 Inasikiliza... (ongea sasa)</span>';

    this.recognition.onresult = function(e) {
      var transcript = Array.from(e.results).map(r => r[0].transcript).join('');
      if (onResult) onResult(transcript, e.results[0].isFinal);
    };

    this.recognition.onerror = function(e) {
      // Try English if Swahili fails
      if (e.error === 'language-not-supported' || e.error === 'no-speech') {
        KilimoVoice.recognition.lang = 'en-US';
        KilimoVoice.recognition.start();
        if (statusEl) statusEl.innerHTML = '<span class="voice-pulse">🔴 Jaribu kwa Kiingereza...</span>';
        return;
      }
      KilimoVoice.isListening = false;
      if (statusEl) statusEl.textContent = '❌ Tatizo la sauti: ' + e.error;
    };

    this.recognition.onend = function() {
      KilimoVoice.isListening = false;
      if (statusEl) statusEl.textContent = '';
      if (onEnd) onEnd();
    };

    try { this.recognition.start(); } catch(e) { this.isListening = false; }
  },

  speak: function(text, lang) {
    if (!this.synthesis) return;
    this.synthesis.cancel();
    var utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang || 'sw-TZ';
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    // Try to find Swahili voice
    var voices = this.synthesis.getVoices();
    var swVoice = voices.find(v => v.lang.includes('sw') || v.lang.includes('SW'));
    if (swVoice) utterance.voice = swVoice;
    this.synthesis.speak(utterance);
  },

  stop: function() {
    if (this.recognition) this.recognition.stop();
    if (this.synthesis) this.synthesis.cancel();
    this.isListening = false;
  }
};

// Initialize on load
window.KilimoVoice.init();
