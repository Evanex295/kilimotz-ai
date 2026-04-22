const TAARIFA_KEY = 'kilimotz_taarifa';
const MIKOA_COORDS = {
  'Mbeya':{lat:-8.9,lon:33.46},'Iringa':{lat:-7.77,lon:35.74},
  'Njombe':{lat:-9.33,lon:34.77},'Morogoro':{lat:-6.82,lon:37.68},
  'Arusha':{lat:-3.39,lon:36.68},'Dodoma':{lat:-6.17,lon:35.74},
  'Mwanza':{lat:-2.52,lon:32.9},'Dar es Salaam':{lat:-6.79,lon:39.21},
  'Tanga':{lat:-5.07,lon:39.1},'Ruvuma':{lat:-10.68,lon:35.65}
};

const WEEK_DAYS = ['Jumapili','Jumatatu','Jumanne','Jumatano','Alhamisi','Ijumaa','Jumamosi'];

function saveTaarifa() {
  const jina = document.getElementById('t_jina').value.trim();
  const mkoa = document.getElementById('t_mkoa').value;
  if (!jina) { alert('Tafadhali weka jina lako.'); return; }

  const settings = {
    jina, mkoa,
    zao: document.getElementById('t_zao').value,
    wakati_asubuhi: document.getElementById('t_wakati_asubuhi').value,
    wakati_jioni: document.getElementById('t_wakati_jioni').value,
    types: {
      hewa: document.getElementById('tc_hewa').checked,
      mvua: document.getElementById('tc_mvua').checked,
      ugonjwa: document.getElementById('tc_ugonjwa').checked,
      majukumu: document.getElementById('tc_majukumu').checked,
      soko: document.getElementById('tc_soko').checked,
      tishio: document.getElementById('tc_tishio').checked,
      mkopo: document.getElementById('tc_mkopo').checked,
    },
    channels: {
      browser: document.getElementById('tm_browser').checked,
      whatsapp: document.getElementById('tm_whatsapp').checked,
      sms: document.getElementById('tm_sms').checked,
    },
    saved_at: new Date().toISOString()
  };

  localStorage.setItem(TAARIFA_KEY, JSON.stringify(settings));

  // Request browser notification permission
  if (settings.channels.browser && 'Notification' in window) {
    Notification.requestPermission().then(perm => {
      if (perm === 'granted') {
        new Notification('🌿 KilimoTZ AI', {
          body: `Habari ${jina}! Mfumo wako wa taarifa umewashwa. Utapata taarifa za ${mkoa} kila siku.`,
          icon: '/favicon.ico'
        });
      }
    });
  }

  renderDashboard(settings);
  loadTodayNotifications(settings);
  renderWeekSchedule(settings);
  document.getElementById('weekSchedule').style.display = 'block';

  // Success feedback
  const btn = document.querySelector('[onclick="saveTaarifa()"]');
  btn.textContent = '✅ Imewashwa!';
  btn.style.background = '#38a169';
  setTimeout(() => {
    btn.textContent = '🔔 Sasisha Mipangilio';
    btn.style.background = '';
  }, 2500);
}

function renderDashboard(s) {
  const status = document.getElementById('tpStatus');
  status.innerHTML = '<span class="tp-dot active"></span> Umewashwa · ' + s.mkoa;
  status.style.color = '#4caf50';
}

async function loadTodayNotifications(settings) {
  const list = document.getElementById('notifList');
  list.innerHTML = '<div style="text-align:center;padding:1rem"><div class="spinner" style="width:24px;height:24px;border-width:2px;margin:0 auto"></div><div style="color:rgba(255,255,255,0.5);margin-top:0.5rem;font-size:0.8rem">Inapakia taarifa za leo...</div></div>';

  try {
    const coords = MIKOA_COORDS[settings.mkoa] || MIKOA_COORDS['Mbeya'];
    const res = await fetch(`/api/hewa?lat=${coords.lat}&lon=${coords.lon}`);
    const hewa = await res.json();
    const c = hewa.current;
    const daily = hewa.daily;

    const notifs = [];
    const temp = Math.round(c.temperature_2m);
    const rain = (daily.precipitation_sum[0] || 0).toFixed(1);
    const rainTomorrow = (daily.precipitation_sum[1] || 0).toFixed(1);
    const rainProb = daily.precipitation_probability_max[0] || 0;

    if (settings.types.hewa) {
      notifs.push({ icon:'☀️', color:'green', title:'Hali ya Hewa — ' + settings.mkoa,
        body:`Joto: ${temp}°C · Unyevu: ${c.relative_humidity_2m}% · Mvua: ${rain}mm · Uwezekano: ${rainProb}%`,
        time:'Asubuhi ya Leo' });
    }
    if (settings.types.mvua && parseFloat(rainTomorrow) > 10) {
      notifs.push({ icon:'⚠️', color:'red', title:'Tahadhari: Mvua Kubwa Kesho!',
        body:`Mvua ${rainTomorrow}mm inatarajiwa kesho. Usipulizie dawa leo jioni. Angalia mifereji ya maji.`,
        time:'Tahadhari' });
    }
    if (settings.types.ugonjwa) {
      notifs.push({ icon:'🔬', color:'orange', title:'Angalia Mazao — ' + settings.zao,
        body:`Hali ya unyevu (${c.relative_humidity_2m}%) inaweza kusababisha magonjwa ya ukungu. Angalia majani mapya leo.`,
        time:'Tahadhari ya Wiki' });
    }
    if (settings.types.majukumu) {
      const shamba = JSON.parse(localStorage.getItem('kilimotz_shamba') || '{}');
      notifs.push({ icon:'📅', color:'blue', title:'Majukumu ya Shamba Lako',
        body: shamba.zao ? `${shamba.zao} shamba lako: angalia kalenda ya shamba kwa majukumu ya sasa.` : `Jaza data za shamba lako kwa ushauri mahususi wa majukumu.`,
        time:'Ratiba ya Leo' });
    }

    list.innerHTML = notifs.length ? notifs.map(n => `
      <div class="notif-item ${n.color}">
        <div class="ni-icon">${n.icon}</div>
        <div class="ni-body">
          <div class="ni-time">${n.time}</div>
          <div class="ni-title">${n.title}</div>
          <div class="ni-text">${n.body}</div>
        </div>
      </div>`).join('') : '<div style="color:rgba(255,255,255,0.4);padding:1rem;text-align:center">Hakuna tahadhari za sasa — hali nzuri! ✅</div>';
  } catch(e) {
    list.innerHTML = '<div style="color:rgba(255,255,255,0.4);padding:1rem;font-size:0.82rem">Kuna tatizo la kupakia taarifa za sasa. Jaribu tena.</div>';
  }
}

function renderWeekSchedule(s) {
  const grid = document.getElementById('wsGrid');
  const today = new Date().getDay();
  let html = '';
  for (let i = 0; i < 7; i++) {
    const isToday = i === today;
    const tasks = [];
    if (s.types.hewa) tasks.push('🌡️ Hewa');
    if (i % 3 === 0 && s.types.majukumu) tasks.push('🧪 Mbolea');
    if (i % 2 === 0 && s.types.ugonjwa) tasks.push('🔬 Angalia');
    if (i === 5 && s.types.soko) tasks.push('💰 Soko');
    html += `<div class="ws-day ${isToday?'today':''}">
      <div class="ws-day-name">${WEEK_DAYS[i].substring(0,3)}</div>
      <div class="ws-tasks">${tasks.map(t=>`<span class="ws-task">${t}</span>`).join('')}</div>
    </div>`;
  }
  grid.innerHTML = html;
}

function loadSaved() {
  const saved = localStorage.getItem(TAARIFA_KEY);
  if (!saved) return;
  const s = JSON.parse(saved);
  document.getElementById('t_jina').value = s.jina || '';
  document.getElementById('t_mkoa').value = s.mkoa || 'Mbeya';
  document.getElementById('t_zao').value = s.zao || 'Mahindi';
  if (s.types) {
    Object.keys(s.types).forEach(k => {
      const el = document.getElementById('tc_' + k);
      if (el) el.checked = s.types[k];
    });
  }
  if (s.channels) {
    Object.keys(s.channels).forEach(k => {
      const el = document.getElementById('tm_' + k);
      if (el) el.checked = s.channels[k];
    });
  }
  renderDashboard(s);
  loadTodayNotifications(s);
  renderWeekSchedule(s);
  document.getElementById('weekSchedule').style.display = 'block';
}

loadSaved();
