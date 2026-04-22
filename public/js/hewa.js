const MIKOA = {
  'Mbeya':    { lat: -8.9000, lon: 33.4600, name: 'Mbeya, Tanzania' },
  'Iringa':   { lat: -7.7676, lon: 35.7395, name: 'Iringa, Tanzania' },
  'Njombe':   { lat: -9.3333, lon: 34.7667, name: 'Njombe, Tanzania' },
  'Morogoro': { lat: -6.8160, lon: 37.6833, name: 'Morogoro, Tanzania' },
  'Arusha':   { lat: -3.3869, lon: 36.6830, name: 'Arusha, Tanzania' },
  'Dodoma':   { lat: -6.1730, lon: 35.7395, name: 'Dodoma, Tanzania' },
  'Dar es Salaam': { lat: -6.7924, lon: 39.2083, name: 'Dar es Salaam' },
  'Mwanza':   { lat: -2.5167, lon: 32.9000, name: 'Mwanza, Tanzania' },
  'Tanga':    { lat: -5.0693, lon: 39.0987, name: 'Tanga, Tanzania' },
  'Ruvuma':   { lat: -10.6833, lon: 35.6500, name: 'Ruvuma, Tanzania' },
};

const weatherCodes = {
  0:'☀️ Wazi Kabisa', 1:'🌤️ Karibu Wazi', 2:'⛅ Nusu Mawingu', 3:'☁️ Mawingu Mengi',
  45:'🌫️ Ukungu', 48:'🌫️ Ukungu Mzito', 51:'🌦️ Mvua Ndogo', 53:'🌦️ Mvua ya Wastani',
  55:'🌧️ Mvua Nzito', 61:'🌧️ Mvua', 63:'🌧️ Mvua Nzito', 65:'⛈️ Mvua Kubwa',
  80:'🌦️ Mvua Ghafla', 81:'🌧️ Mvua Ghafla Nzito', 82:'⛈️ Mvua Kubwa Sana',
  95:'⛈️ Dhoruba', 99:'⛈️ Dhoruba Kubwa'
};

const DAYS = ['Jumapili','Jumatatu','Jumanne','Jumatano','Alhamisi','Ijumaa','Jumamosi'];
const MONTHS_SW = ['Januari','Februari','Machi','Aprili','Mei','Juni','Julai','Agosti','Septemba','Oktoba','Novemba','Desemba'];

let currentCoords = MIKOA['Mbeya'];
let currentLocationName = 'Mbeya, Tanzania';

// ── MAIN SLIDESHOW ──
let slideIdx = 0;
const slides = document.querySelectorAll('.slide');
const dotsWrap = document.getElementById('slideDots');

function initSlideshow() {
  slides.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'slide-dot' + (i === 0 ? ' active' : '');
    dot.onclick = () => goToSlide(i);
    dotsWrap.appendChild(dot);
  });
  setInterval(nextSlide, 4000);
}

function goToSlide(n) {
  slides[slideIdx].classList.remove('active');
  document.querySelectorAll('.slide-dot')[slideIdx].classList.remove('active');
  slideIdx = n;
  slides[slideIdx].classList.add('active');
  document.querySelectorAll('.slide-dot')[slideIdx].classList.add('active');
}

function nextSlide() {
  goToSlide((slideIdx + 1) % slides.length);
}

// ── MAZAO SLIDER ──
let mazaoIdx = 0;
const mslides = document.querySelectorAll('.mslide');

function initMazaoSlider() {
  setInterval(() => {
    mslides[mazaoIdx].classList.remove('active');
    mazaoIdx = (mazaoIdx + 1) % mslides.length;
    mslides[mazaoIdx].classList.add('active');
  }, 3000);
}

// ── WEATHER ──
function getWeatherDesc(code) { return weatherCodes[code] || '🌤️ Kawaida'; }

function getFarmCondition(temp, humidity, rain) {
  if (rain > 15) return { text: '⚠️ Mvua Nyingi — Epuka kulima', color: '#e53e3e' };
  if (temp > 35) return { text: '🌡️ Joto Sana — Mwagilia asubuhi', color: '#dd6b20' };
  if (temp < 12) return { text: '❄️ Baridi Sana — Linda mimea', color: '#3182ce' };
  if (humidity > 85) return { text: '💧 Unyevu Mwingi — Angalia ukungu', color: '#805ad5' };
  if (temp >= 18 && temp <= 30 && humidity >= 40 && humidity <= 75)
    return { text: '✅ Hali Nzuri Sana kwa Kilimo', color: '#38a169' };
  return { text: '⚠️ Hali ya Wastani', color: '#d69e2e' };
}

async function loadWeather(lat, lon) {
  document.getElementById('currentWeather').innerHTML = `
    <div style="text-align:center;padding:2rem">
      <div class="spinner" style="border-color:rgba(255,255,255,0.3);border-top-color:white;width:36px;height:36px;margin:0 auto"></div>
      <p style="color:rgba(255,255,255,0.8);margin-top:1rem;font-size:0.9rem">Inapakia ${currentLocationName}...</p>
    </div>`;
  try {
    const res = await fetch('/api/hewa?lat=' + lat + '&lon=' + lon);
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    renderCurrentWeather(data);
    renderForecast(data);
    renderDetails(data);
    loadAIAdvice(data);
  } catch (err) {
    document.getElementById('currentWeather').innerHTML = '<p style="color:#fca5a5;padding:1rem">❌ ' + err.message + '</p>';
  }
}

function renderCurrentWeather(data) {
  const c = data.current;
  const temp = Math.round(c.temperature_2m);
  const feelsLike = Math.round(c.apparent_temperature);
  const desc = getWeatherDesc(c.weather_code);
  const farm = getFarmCondition(c.temperature_2m, c.relative_humidity_2m, c.precipitation || 0);
  const now = new Date();

  document.getElementById('currentWeather').innerHTML = `
    <div class="weather-overlay-content">
      <div class="woc-location">${currentLocationName}</div>
      <div class="woc-temp">${temp}°C</div>
      <div class="woc-desc">${desc}</div>
      <div class="woc-feels">Hali ya Joto: ${feelsLike}°C</div>
      <div class="woc-badge" style="background:${farm.color}30;border:1px solid ${farm.color}60;color:white">${farm.text}</div>
      <div class="woc-time">${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS_SW[now.getMonth()]} ${now.getFullYear()}</div>
    </div>`;
}

function renderForecast(data) {
  const daily = data.daily;
  let html = '';
  for (let i = 0; i < 7; i++) {
    const date = new Date(daily.time[i]);
    const dayName = i === 0 ? 'Leo' : i === 1 ? 'Kesho' : DAYS[date.getDay()];
    const maxT = Math.round(daily.temperature_2m_max[i]);
    const minT = Math.round(daily.temperature_2m_min[i]);
    const rain = (daily.precipitation_sum[i] || 0).toFixed(1);
    const rainProb = daily.precipitation_probability_max[i] || 0;
    const desc = getWeatherDesc(daily.weather_code[i]);
    const emoji = desc.split(' ')[0];
    const isRainy = parseFloat(rain) > 5;

    html += `<div class="forecast-card ${isRainy ? 'rainy' : ''}">
      <div class="fc-day">${dayName}</div>
      <div class="fc-icon-big">${emoji}</div>
      <div class="fc-desc-small">${desc.split(' ').slice(1).join(' ')}</div>
      <div class="fc-temps"><span class="fc-max">${maxT}°</span> / <span class="fc-min">${minT}°</span></div>
      <div class="fc-rain">🌧️ ${rain}mm · ${rainProb}%</div>
    </div>`;
  }
  document.getElementById('forecastGrid').innerHTML = html;
}

function renderDetails(data) {
  const c = data.current;
  const daily = data.daily;
  const farm = getFarmCondition(c.temperature_2m, c.relative_humidity_2m, c.precipitation || 0);
  document.getElementById('humidityVal').textContent = c.relative_humidity_2m + '%';
  document.getElementById('windVal').textContent = (c.wind_speed_10m || 0).toFixed(1) + ' km/h';
  document.getElementById('rainVal').textContent = ((daily.precipitation_sum && daily.precipitation_sum[0]) || 0).toFixed(1) + ' mm';
  document.getElementById('cloudVal').textContent = (c.cloud_cover || 0) + '%';
  document.getElementById('feelsVal').textContent = Math.round(c.apparent_temperature) + '°C';
  document.getElementById('farmVal').textContent = farm.text;
  document.getElementById('farmVal').style.color = farm.color;
}

async function loadAIAdvice(data) {
  document.getElementById('aiWeatherBody').innerHTML = '<div class="spinner" style="width:24px;height:24px;border-width:2px;margin:1rem auto"></div>';
  try {
    const shamba = JSON.parse(localStorage.getItem('kilimotz_shamba') || '{}');
    const c = data.current;
    const daily = data.daily;
    const rainTomorrow = (daily.precipitation_sum && daily.precipitation_sum[1]) || 0;
    const res = await fetch('/api/hewa-ushauri', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hewa: { temp: Math.round(c.temperature_2m), humidity: c.relative_humidity_2m, rain: c.precipitation || 0, rainTomorrow, location: currentLocationName },
        shamba: shamba.zao || 'mahindi na mazao mchanganyiko'
      })
    });
    const result = await res.json();
    document.getElementById('aiWeatherBody').innerHTML = result.ushauri
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  } catch (err) {
    document.getElementById('aiWeatherBody').innerHTML = 'Kuna tatizo la kupakia ushauri.';
  }
}

function changeMkoa(mkoa) {
  if (!MIKOA[mkoa]) return;
  currentCoords = MIKOA[mkoa];
  currentLocationName = MIKOA[mkoa].name;
  document.getElementById('locationName').textContent = currentLocationName;
  loadWeather(currentCoords.lat, currentCoords.lon);
}

function detectLocation() {
  if (!navigator.geolocation) { alert('GPS haisaidiwi na kivinjari hiki.'); return; }
  document.getElementById('locationName').textContent = '⏳ Inagundua...';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      currentCoords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      currentLocationName = 'Mahali Pako (' + pos.coords.latitude.toFixed(3) + '°, ' + pos.coords.longitude.toFixed(3) + '°)';
      document.getElementById('locationName').textContent = currentLocationName;
      document.getElementById('mkoa-select').value = '';
      loadWeather(currentCoords.lat, currentCoords.lon);
    },
    () => {
      document.getElementById('locationName').textContent = currentLocationName;
      alert('Haikuweza kugundua mahali pako. Ruhusu GPS kwenye kivinjari chako.');
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

initSlideshow();
initMazaoSlider();
loadWeather(currentCoords.lat, currentCoords.lon);