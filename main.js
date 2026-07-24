const { app, BrowserWindow, ipcMain, Menu, globalShortcut, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');

let mainWindow = null;

// ---------- لایه ذخیره داده (JSON محلی در userData) ----------
function dataFilePath() {
  return path.join(app.getPath('userData'), 'englishhub-data.json');
}
function defaultData() {
  return {
    words: [],
    grammar: [],
    quizzes: [],
    planner: { dailyTasks: [], completions: {} },
    classes: [],
    classNotes: {},
    stats: { streak: 0, lastActive: null, dailyActivity: {} },
    ai: { history: [] },
    settings: {
      theme: 'dark',
      accentHue: 246,
      fontSize: 'medium',
      font: 'vazirmatn',
      lang: 'en',
      windowMode: 'fullscreen',
      startAtLogin: false,
      voice: '',
      ttsRate: 0.9,
      translator: 'google',
      ai: { baseUrl: 'https://openrouter.ai/api/v1', apiKey: '', model: '' }
    }
  };
}
function loadData() {
  try {
    const file = dataFilePath();
    if (!fs.existsSync(file)) {
      const d = defaultData();
      fs.writeFileSync(file, JSON.stringify(d, null, 2), 'utf8');
      return d;
    }
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    const def = defaultData();
    const settings = Object.assign({}, def.settings, parsed.settings || {});
    settings.ai = Object.assign({}, def.settings.ai, (parsed.settings && parsed.settings.ai) || {});
    const merged = Object.assign({}, def, parsed);
    merged.settings = settings;
    if (!merged.ai || typeof merged.ai !== 'object') merged.ai = { history: [] };
    // نگه‌داشتن فایل روی دیسک هم‌راستا با اسکیمای جدید (مهاجرت)
    fs.writeFileSync(file, JSON.stringify(merged, null, 2), 'utf8');
    return merged;
  } catch (err) {
    console.error('loadData error:', err);
    return defaultData();
  }
}
function saveData(data) {
  try {
    fs.writeFileSync(dataFilePath(), JSON.stringify(data, null, 2), 'utf8');
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

// ---------- درخواست HTTP عمومی (GET/POST، http/https) ----------
function request(urlStr, { method = 'GET', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    let u;
    try {
      u = new URL(urlStr);
    } catch (e) {
      return reject(new Error('آدرس نامعتبر'));
    }
    const lib = u.protocol === 'http:' ? http : https;
    const opts = {
      method,
      headers: Object.assign({ 'User-Agent': 'EnglishHub/1.0' }, headers)
    };
    const req = lib.request(u, opts, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

// ---------- ترجمه ----------
async function translateGoogle(text, langpair) {
  const [sl, tl] = langpair.split('|');
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(
    text
  )}`;
  const res = await request(url);
  const json = JSON.parse(res.body);
  const out = (json[0] || []).map((seg) => seg[0]).join('');
  if (out) return { ok: true, text: out };
  return { ok: false, error: 'ترجمه ناموفق بود' };
}
async function translateMyMemory(text, langpair) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    text
  )}&langpair=${encodeURIComponent(langpair)}`;
  const res = await request(url);
  const json = JSON.parse(res.body);
  if (json && json.responseData && json.responseData.translatedText) {
    return { ok: true, text: json.responseData.translatedText };
  }
  return { ok: false, error: (json && json.responseDetails) || 'ترجمه ناموفق بود' };
}
async function translateText(text, langpair, provider) {
  try {
    if (provider === 'mymemory') return await translateMyMemory(text, langpair);
    return await translateGoogle(text, langpair);
  } catch (err) {
    // در صورت خطای گوگل به MyMemory برگرد
    try {
      return await translateMyMemory(text, langpair);
    } catch (e) {
      return { ok: false, error: 'اتصال به سرویس ترجمه برقرار نشد' };
    }
  }
}

// ---------- دیکشنری ----------
async function lookupDictionary(word) {
  try {
    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim())}`;
    const res = await request(url);
    const json = JSON.parse(res.body);
    if (Array.isArray(json) && json[0]) {
      const entry = json[0];
      const phonetic =
        entry.phonetic || ((entry.phonetics || []).find((p) => p.text) || {}).text || '';
      const meanings = (entry.meanings || []).map((m) => ({
        partOfSpeech: m.partOfSpeech,
        definitions: (m.definitions || []).slice(0, 3).map((d) => d.definition)
      }));
      return { ok: true, phonetic, meanings };
    }
    return { ok: false, error: 'واژه یافت نشد' };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

// ---------- هوش مصنوعی (سازگار با OpenAI) ----------
async function aiChat({ baseUrl, apiKey, model, messages }) {
  if (!baseUrl || !apiKey || !model) {
    return { ok: false, error: 'AI is not configured' };
  }
  try {
    const url = baseUrl.replace(/\/+$/, '') + '/chat/completions';
    const res = await request(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + apiKey,
        'HTTP-Referer': 'https://englishhub.local',
        'X-Title': 'EnglishHub'
      },
      body: JSON.stringify({ model, messages, temperature: 0.7 })
    });
    const json = JSON.parse(res.body);
    if (res.status >= 400) {
      return { ok: false, error: (json.error && json.error.message) || `HTTP ${res.status}` };
    }
    const content = json.choices && json.choices[0] && json.choices[0].message.content;
    if (content) return { ok: true, text: content };
    return { ok: false, error: 'پاسخی دریافت نشد' };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

// ---------- IPC ----------
ipcMain.handle('db:load', () => loadData());
ipcMain.handle('db:save', (_e, data) => saveData(data));
ipcMain.handle('translate', async (_e, { text, langpair, provider }) => {
  try {
    return await translateText(text, langpair, provider);
  } catch (err) {
    return { ok: false, error: 'اتصال به اینترنت برقرار نشد' };
  }
});
ipcMain.handle('dictionary', (_e, { word }) => lookupDictionary(word));
ipcMain.handle('ai:chat', (_e, payload) => aiChat(payload));

ipcMain.handle('win:minimize', () => mainWindow && mainWindow.minimize());
ipcMain.handle('win:close', () => mainWindow && mainWindow.close());
ipcMain.handle('win:toggleFullscreen', () => {
  if (!mainWindow) return false;
  mainWindow.setFullScreen(!mainWindow.isFullScreen());
  return mainWindow.isFullScreen();
});
ipcMain.handle('win:setFullscreen', (_e, on) => {
  if (mainWindow) mainWindow.setFullScreen(!!on);
});
ipcMain.handle('win:isFullscreen', () => (mainWindow ? mainWindow.isFullScreen() : false));
ipcMain.handle('win:setZoom', (_e, factor) => {
  if (mainWindow) mainWindow.webContents.setZoomFactor(factor);
});
ipcMain.handle('app:setLoginItem', (_e, open) => {
  app.setLoginItemSettings({ openAtLogin: !!open });
  return app.getLoginItemSettings().openAtLogin;
});
ipcMain.handle('app:getLoginItem', () => app.getLoginItemSettings().openAtLogin);
ipcMain.handle('app:openExternal', (_e, url) => {
  if (typeof url === 'string' && /^https:\/\//i.test(url)) shell.openExternal(url);
});

// ---------- پنجره ----------
function createWindow() {
  const data = loadData();
  const startFullscreen = (data.settings && data.settings.windowMode) !== 'windowed';

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 940,
    minHeight: 640,
    frame: false,
    fullscreen: startFullscreen,
    show: false,
    backgroundColor: '#0f1220',
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false
    }
  });

  Menu.setApplicationMenu(null);
  mainWindow.loadFile('index.html');
  mainWindow.once('ready-to-show', () => {
    if (!startFullscreen) mainWindow.maximize();
    mainWindow.show();
  });
  mainWindow.on('closed', () => (mainWindow = null));
}

app.whenReady().then(() => {
  createWindow();
  globalShortcut.register('F11', () => {
    if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
  });
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
