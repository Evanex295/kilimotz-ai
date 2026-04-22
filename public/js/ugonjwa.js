function previewImage(event) {
  var file = event.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(e) {
    document.getElementById('previewImg').src = e.target.result;
    document.getElementById('imagePreview').style.display = 'block';
    document.getElementById('uploadZone').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function clearImage() {
  document.getElementById('fileInput').value = '';
  document.getElementById('imagePreview').style.display = 'none';
  document.getElementById('uploadZone').style.display = 'block';
}

// Fill form from sample card
function fillDisease(zao, name, dalili) {
  document.getElementById('zao').value = zao;
  document.getElementById('dalili').value = dalili;
  document.querySelector('.disease-form-card').scrollIntoView({behavior:'smooth', block:'start'});
  // Highlight
  document.getElementById('dalili').style.borderColor = '#4caf50';
  setTimeout(function(){ document.getElementById('dalili').style.borderColor = ''; }, 2000);
}

// Voice input for dalili
function startVoiceDalili() {
  var btn = document.getElementById('voiceDaliliBtn');
  var status = document.getElementById('voiceDaliliStatus');
  var dalili = document.getElementById('dalili');

  KilimoVoice.listen(
    function(text, isFinal) {
      dalili.value = text;
      if (isFinal) btn.textContent = '🎤 Ongea Tena';
    },
    function() { btn.textContent = '🎤 Ongea Badala ya Kuandika'; },
    status
  );

  if (KilimoVoice.isListening) {
    btn.textContent = '⏹️ Simama';
  }
}

// Speak result
function speakResult() {
  var text = document.getElementById('resultBody').innerText;
  if (text) KilimoVoice.speak(text, 'sw-TZ');
}

function formatResult(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

document.getElementById('diseaseForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  var btn = document.getElementById('analyzeBtn');
  var zao = document.getElementById('zao').value;
  var dalili = document.getElementById('dalili').value;
  var fileInput = document.getElementById('fileInput');

  if (!zao) { alert('Tafadhali chagua aina ya zao.'); return; }
  if (!dalili && !fileInput.files[0]) { alert('Tafadhali eleza dalili au pakia picha.'); return; }

  btn.disabled = true;
  btn.textContent = '⏳ Inachunguza...';
  document.getElementById('resultPlaceholder').style.display = 'none';
  document.getElementById('resultContent').style.display = 'none';
  document.getElementById('resultLoading').style.display = 'block';

  try {
    var formData = new FormData(e.target);
    var response = await fetch('/api/ugonjwa', { method: 'POST', body: formData });
    var data = await response.json();
    if (data.error) throw new Error(data.error);

    document.getElementById('resultLoading').style.display = 'none';
    document.getElementById('resultZao').textContent = 'Zao: ' + zao;
    document.getElementById('resultBody').innerHTML = formatResult(data.matokeo);
    document.getElementById('resultContent').style.display = 'block';
    // Auto-speak result
    KilimoVoice.speak('Uchambuzi umekamilika. ' + data.matokeo.replace(/\*\*/g,'').substring(0, 300), 'sw-TZ');
  } catch (err) {
    document.getElementById('resultLoading').style.display = 'none';
    document.getElementById('resultBody').innerHTML = '<span style="color:#ff6b6b">Kuna tatizo: ' + err.message + '</span>';
    document.getElementById('resultContent').style.display = 'block';
  }

  btn.disabled = false;
  btn.textContent = '🔬 Chunguza Tena';
});
