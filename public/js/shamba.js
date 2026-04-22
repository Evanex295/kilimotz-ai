const MONTHS = ['Januari','Februari','Machi','Aprili','Mei','Juni','Julai','Agosti','Septemba','Oktoba','Novemba','Desemba'];
const SHAMBA_KEY = 'kilimotz_shamba';

const ZAO_IMAGES = {
  'Mahindi': 'https://images.unsplash.com/photo-1601472544769-327c14a24a73?w=400&q=80',
  'Mpunga': 'https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=400&q=80',
  'Nyanya': 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&q=80',
  'Maharage': 'https://images.unsplash.com/photo-1611441672820-5d6a35b9b88a?w=400&q=80',
  'Viazi': 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=80',
  'Ndizi': 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80',
  'Kahawa': 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=400&q=80',
  'Alizeti': 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=400&q=80',
};

// Build monthly calendar grid
function buildMonthlyGrid() {
  const grid = document.getElementById('monthlyGrid');
  let html = '';
  MONTHS.forEach((month, i) => {
    html += `
      <div class="month-card">
        <div class="month-name">${month}</div>
        <select class="month-activity" id="m_${i}">
          <option value="">-- Shughuli --</option>
          <option>Kulima ardhi</option>
          <option>Kupanda mbegu</option>
          <option>Kuweka mbolea (kwanza)</option>
          <option>Kuweka mbolea (pili)</option>
          <option>Kupalilia</option>
          <option>Kupulizia dawa</option>
          <option>Kumwagilia</option>
          <option>Kuvuna</option>
          <option>Kupumzika (hakuna shughuli)</option>
        </select>
        <input type="number" class="month-mvua" id="mvua_${i}" placeholder="Mvua (mm)" step="10" min="0">
      </div>`;
  });
  grid.innerHTML = html;
}

function getFormData() {
  const calendar = {};
  MONTHS.forEach((_, i) => {
    calendar[MONTHS[i]] = {
      shughuli: document.getElementById('m_' + i)?.value || '',
      mvua: document.getElementById('mvua_' + i)?.value || ''
    };
  });

  return {
    jina: document.getElementById('s_jina').value,
    shamba_jina: document.getElementById('s_shamba_jina').value,
    mkoa: document.getElementById('s_mkoa').value,
    wilaya: document.getElementById('s_wilaya').value,
    zao: document.getElementById('s_zao').value,
    mbegu: document.getElementById('s_mbegu').value,
    ekari: document.getElementById('s_ekari').value,
    msimu: document.getElementById('s_msimu').value,
    ph: document.getElementById('s_ph').value,
    udongo: document.getElementById('s_udongo').value,
    nitrojeni: document.getElementById('s_nitrojeni').value,
    fosforasi: document.getElementById('s_fosforasi').value,
    potasiamu: document.getElementById('s_potasiamu').value,
    maji: document.getElementById('s_maji').value,
    umwagiliaji: document.getElementById('s_umwagiliaji').value,
    mbolea: document.getElementById('s_mbolea').value,
    mavuno_2023: document.getElementById('s_mv1').value,
    mavuno_2024: document.getElementById('s_mv2').value,
    gharama: document.getElementById('s_gharama').value,
    mapato: document.getElementById('s_mapato').value,
    calendar: calendar,
    saved_at: new Date().toISOString()
  };
}

function updatePreview() {
  const d = getFormData();
  if (!d.jina && !d.zao) return;

  document.getElementById('shambaEmpty').style.display = 'none';
  document.getElementById('shambaSummary').style.display = 'block';

  document.getElementById('sum_jina').textContent = d.jina || '--';
  document.getElementById('sum_shamba').textContent = d.shamba_jina || '--';
  document.getElementById('sum_mkoa').textContent = d.mkoa || '--';
  document.getElementById('sum_zao').textContent = d.zao || '--';
  document.getElementById('sum_ekari').textContent = d.ekari ? d.ekari + ' ekari' : '--';
  document.getElementById('sum_ph').textContent = d.ph || '--';
  document.getElementById('sum_udongo').textContent = d.udongo || '--';
  document.getElementById('sum_umwagiliaji').textContent = d.umwagiliaji || '--';

  // Zao image
  const img = ZAO_IMAGES[d.zao];
  if (img) document.getElementById('shambaImg').src = img;

  // pH meter
  if (d.ph) {
    const ph = parseFloat(d.ph);
    const pct = ((ph - 4) / 5) * 100;
    document.getElementById('phFill').style.width = pct + '%';
    document.getElementById('phMarker').style.left = pct + '%';
    document.getElementById('phFill').style.background = ph < 5.5 ? '#e53e3e' : ph > 7.5 ? '#805ad5' : '#48bb78';
  }

  // Mavuno chart
  const mv1 = parseFloat(d.mavuno_2023) || 0;
  const mv2 = parseFloat(d.mavuno_2024) || 0;
  const maxMv = Math.max(mv1, mv2, 1);
  document.getElementById('mavunoChart').innerHTML = `
    <div class="bar-row-chart">
      <span class="bar-label-ch">2023/24</span>
      <div class="bar-track-ch"><div class="bar-fill-ch" style="width:${(mv1/maxMv)*100}%"></div></div>
      <span class="bar-val-ch">${mv1} t/ekari</span>
    </div>
    <div class="bar-row-chart">
      <span class="bar-label-ch">2024/25</span>
      <div class="bar-track-ch"><div class="bar-fill-ch" style="width:${(mv2/maxMv)*100}%"></div></div>
      <span class="bar-val-ch">${mv2} t/ekari</span>
    </div>`;
}

async function saveShamba() {
  const d = getFormData();
  if (!d.jina || !d.zao || !d.ekari) {
    alert('Tafadhali jaza angalau: Jina la Mkulima, Zao, na Ekari.');
    return;
  }

  localStorage.setItem(SHAMBA_KEY, JSON.stringify(d));
  document.getElementById('previewBadge').textContent = '✅ Imehifadhiwa';
  document.getElementById('previewBadge').style.background = 'rgba(76,175,80,0.2)';
  document.getElementById('previewBadge').style.color = '#4caf50';
  updatePreview();

  // Get AI advice for this farm
  document.getElementById('aiShambaText').textContent = '⏳ AI inachakata data za shamba lako...';
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: `Niambie ushauri mfupi wa kilimo kwa shamba hili: Zao: ${d.zao}, Ekari: ${d.ekari}, pH: ${d.ph}, Udongo: ${d.udongo}, Mkoa: ${d.mkoa}, Mbolea inayotumiwa: ${d.mbolea}, Umwagiliaji: ${d.umwagiliaji}. Toa ushauri mfupi wa vitendo 3-4 tu.` }],
        shambaData: d
      })
    });
    const result = await res.json();
    document.getElementById('aiShambaText').innerHTML = result.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  } catch (err) {
    document.getElementById('aiShambaText').textContent = 'Kuna tatizo la kupata ushauri. Jaribu tena.';
  }
}

function loadSavedData() {
  const saved = localStorage.getItem(SHAMBA_KEY);
  if (!saved) return;
  const d = JSON.parse(saved);

  document.getElementById('s_jina').value = d.jina || '';
  document.getElementById('s_shamba_jina').value = d.shamba_jina || '';
  document.getElementById('s_mkoa').value = d.mkoa || 'Iringa';
  document.getElementById('s_wilaya').value = d.wilaya || '';
  document.getElementById('s_zao').value = d.zao || 'Mahindi';
  document.getElementById('s_mbegu').value = d.mbegu || '';
  document.getElementById('s_ekari').value = d.ekari || '';
  document.getElementById('s_ph').value = d.ph || '';
  document.getElementById('s_udongo').value = d.udongo || 'Tifutifu (Loam)';
  document.getElementById('s_umwagiliaji').value = d.umwagiliaji || 'Mvua ya asili tu';
  document.getElementById('s_mbolea').value = d.mbolea || '';
  document.getElementById('s_mv1').value = d.mavuno_2023 || '';
  document.getElementById('s_mv2').value = d.mavuno_2024 || '';
  document.getElementById('s_gharama').value = d.gharama || '';
  document.getElementById('s_mapato').value = d.mapato || '';

  if (d.calendar) {
    MONTHS.forEach((_, i) => {
      const el = document.getElementById('m_' + i);
      const mv = document.getElementById('mvua_' + i);
      if (el && d.calendar[MONTHS[i]]) el.value = d.calendar[MONTHS[i]].shughuli || '';
      if (mv && d.calendar[MONTHS[i]]) mv.value = d.calendar[MONTHS[i]].mvua || '';
    });
  }

  document.getElementById('previewBadge').textContent = '✅ Imehifadhiwa';
  updatePreview();
}

// Live preview on input change
document.addEventListener('input', updatePreview);
document.addEventListener('change', updatePreview);

buildMonthlyGrid();
loadSavedData();
