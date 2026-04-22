require('dotenv').config();
const express = require('express');
const multer = require('multer');
const Groq = require('groq-sdk');
const path = require('path');

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// KURASA
app.get('/', (req, res) => res.render('index'));
app.get('/chat', (req, res) => res.render('chat'));
app.get('/ugonjwa', (req, res) => res.render('ugonjwa'));
app.get('/ripoti', (req, res) => res.render('ripoti'));
app.get('/about', (req, res) => res.render('about'));
app.get('/taarifa', (req, res) => res.render('taarifa'));
app.get('/shamba', (req, res) => res.render('shamba'));
app.get('/hewa', (req, res) => res.render('hewa'));

// API: HALI YA HEWA (proxy ili kuepuka CORS)
app.get('/api/hewa', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    const latitude = lat || '-7.7676';
    const longitude = lon || '35.7395';
    
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code,apparent_temperature,cloud_cover&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code&timezone=Africa%2FDar_es_Salaam&forecast_days=7`;
    
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(url);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error('Hewa error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// API: MAZUNGUMZO
app.post('/api/chat', async (req, res) => {
  const { messages, shambaData } = req.body;
  try {
    const systemPrompt = shambaData 
      ? `Wewe ni KilimoTZ AI mshauri mkuu wa kilimo kwa wakulima wa Tanzania. Jibu KWA KISWAHILI TU. 
Data za shamba la mtumiaji: Jina: ${shambaData.jina}, Zao: ${shambaData.zao}, Ekari: ${shambaData.ekari}, Mkoa: ${shambaData.mkoa}, pH ya udongo: ${shambaData.ph}, Aina ya udongo: ${shambaData.udongo}, Umwagiliaji: ${shambaData.umwagiliaji}, Mavuno ya mwaka uliopita: ${shambaData.mavuno_iliyopita} tani/ekari.
Tumia data hizi kutoa ushauri mahususi kwa shamba lake. Toa nambari halisi za Tanzania. Usijibu kwa Kiingereza.`
      : `Wewe ni KilimoTZ AI mshauri mkuu wa kilimo kwa wakulima wa Tanzania. Jibu KWA KISWAHILI TU. Toa ushauri wa vitendo wenye nambari halisi za Tanzania. Usijibu kwa Kiingereza.`;

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1024,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
    });
    res.json({ text: response.choices[0].message.content });
  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// API: UTAMBUZI WA UGONJWA
app.post('/api/ugonjwa', upload.single('picha'), async (req, res) => {
  try {
    const { zao, mkoa, dalili } = req.body;
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1000,
      messages: [
        { role: 'system', content: `Wewe ni daktari mkuu wa mimea wa Tanzania. Jibu KWA KISWAHILI TU. Toa ripoti yenye sehemu: UGUNDUZI, UKALI, TIBA na vipimo halisi vya TZS, RATIBA, KUZUIA. Tumia nambari halisi za Tanzania.` },
        { role: 'user', content: `Zao: ${zao}. Mkoa: ${mkoa}. Dalili: ${dalili}.` }
      ],
    });
    res.json({ matokeo: response.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API: RIPOTI YA MKOPO
app.post('/api/ripoti', async (req, res) => {
  try {
    const data = req.body;
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1500,
      messages: [
        { role: 'system', content: `Wewe ni mchambuzi wa kiuchumi wa kilimo Tanzania. Jibu KWA KISWAHILI TU. Tengeneza Ripoti ya Kiuchumi ya Shamba inayokubaliwa na CRDB na NMB. Sehemu: MUHTASARI, GHARAMA kwa TZS, UTABIRI WA MAVUNO, MAPATO, FAIDA, MAPENDEKEZO YA MKOPO, TATHMINI YA HATARI. Tumia nambari halisi 2025/2026.` },
        { role: 'user', content: `Tengeneza ripoti: ${JSON.stringify(data)}` }
      ],
    });
    res.json({ ripoti: response.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API: USHAURI WA AI KWA HALI YA HEWA
app.post('/api/hewa-ushauri', async (req, res) => {
  try {
    const { hewa, shamba } = req.body;
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 600,
      messages: [
        { role: 'system', content: `Wewe ni mshauri wa kilimo Tanzania. Jibu KWA KISWAHILI TU kwa maneno mafupi. Toa ushauri wa vitendo kulingana na hali ya hewa iliyotolewa.` },
        { role: 'user', content: `Hali ya hewa sasa: Joto ${hewa.temp}°C, Unyevu ${hewa.humidity}%, Mvua ${hewa.rain}mm. Zao: ${shamba || 'mahindi'}. Ushauri wa leo kwa mkulima ni nini?` }
      ],
    });
    res.json({ ushauri: response.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log('\n🌿 ================================');
  console.log('   KilimoTZ AI Imewashwa!');
  console.log('   Fungua: http://localhost:3000');
  console.log('🌿 ================================\n');
});