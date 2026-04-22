function formatReport(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/#{1,3} (.*)/g, '<h4 style="color:#1a3a1f;margin:1rem 0 0.4rem;font-family:Playfair Display,serif">$1</h4>')
    .replace(/\n/g, '<br>');
}

document.getElementById('reportForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const btn = document.getElementById('reportBtn');
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData.entries());

  if (!data.jina || !data.mkoa || !data.zao || !data.ekari) {
    alert('Tafadhali jaza sehemu zote zilizowekwa alama *');
    return;
  }

  btn.disabled = true;
  btn.textContent = '⏳ Inatengeneza ripoti...';
  document.getElementById('reportPlaceholder').style.display = 'none';
  document.getElementById('reportContent').style.display = 'none';
  document.getElementById('reportLoading').style.display = 'block';

  try {
    const response = await fetch('/api/ripoti', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    if (result.error) throw new Error(result.error);

    document.getElementById('reportLoading').style.display = 'none';
    document.getElementById('reportDocBody').innerHTML = formatReport(result.ripoti);
    document.getElementById('reportContent').style.display = 'flex';
    document.getElementById('reportContent').style.flexDirection = 'column';
  } catch (err) {
    document.getElementById('reportLoading').style.display = 'none';
    document.getElementById('reportDocBody').innerHTML = '<span style="color:red">Kuna tatizo: ' + err.message + '. Tafadhali jaribu tena.</span>';
    document.getElementById('reportContent').style.display = 'block';
  }

  btn.disabled = false;
  btn.textContent = '📊 Tengeneza Ripoti ya Mkopo';
});
