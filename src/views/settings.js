import { getDB, save } from '../data/store.js';
import { toast } from '../util.js';
import { t, num } from '../i18n.js';
import { icon } from '../icons.js';
import { speak, getEnglishVoices } from '../services/tts.js';
import { applyAppearance, rerenderShell, refreshStreakChip } from '../app.js';

let container = null;

const ACCENTS = [246, 214, 190, 168, 145, 32, 12, 330, 280];
const FONT_SIZES = ['small', 'medium', 'large'];

export function render(el) {
  container = el;
  const db = getDB();
  const s = db.settings;
  const voices = getEnglishVoices();

  container.innerHTML = `
    <div class="section-head"><h2>${t('settings')}</h2></div>

    <div class="card">
      <h3>${icon('settings', 18)} ${t('appearance')}</h3>

      <div class="field">
        <label>${t('language')}</label>
        <select id="s-lang">
          <option value="en" ${s.lang === 'en' ? 'selected' : ''}>English</option>
          <option value="fa" ${s.lang === 'fa' ? 'selected' : ''}>فارسی</option>
        </select>
      </div>

      <div class="field">
        <label>${t('theme')}</label>
        <div class="btn-row">
          <button class="pill-btn ${s.theme === 'dark' ? 'active' : ''}" data-theme="dark">${icon(
    'moon',
    15
  )} ${t('dark')}</button>
          <button class="pill-btn ${s.theme === 'light' ? 'active' : ''}" data-theme="light">${icon(
    'sun',
    15
  )} ${t('light')}</button>
        </div>
      </div>

      <div class="field">
        <label>${t('accentColor')}</label>
        <div class="swatches" id="swatches">
          ${ACCENTS.map(
            (h) =>
              `<div class="swatch ${s.accentHue === h ? 'active' : ''}" data-h="${h}" style="background:hsl(${h},90%,62%)"></div>`
          ).join('')}
        </div>
      </div>

      <div class="field">
        <label>${t('fontSize')}</label>
        <div class="btn-row">
          ${FONT_SIZES.map(
            (f) => `<button class="pill-btn ${s.fontSize === f ? 'active' : ''}" data-fs="${f}">${t(f)}</button>`
          ).join('')}
        </div>
      </div>

      <div class="field">
        <label>${t('font')}</label>
        <div class="btn-row">
          <button class="pill-btn ${(s.font || 'vazirmatn') === 'vazirmatn' ? 'active' : ''}" data-font="vazirmatn" style="font-family:'Vazirmatn'">${t(
    'fontVazirmatn'
  )}</button>
          <button class="pill-btn ${s.font === 'pelak' ? 'active' : ''}" data-font="pelak" style="font-family:'Pelak'">${t(
    'fontPelak'
  )}</button>
        </div>
      </div>
    </div>

    <div class="card mt">
      <h3>${icon('maximize', 18)} ${t('windowMode')}</h3>
      <div class="btn-row">
        <button class="pill-btn ${s.windowMode !== 'windowed' ? 'active' : ''}" data-wm="fullscreen">${t(
    'fullscreen'
  )}</button>
        <button class="pill-btn ${s.windowMode === 'windowed' ? 'active' : ''}" data-wm="windowed">${t(
    'windowed'
  )}</button>
      </div>
      <div class="divider"></div>
      <div class="toggle-row">
        <div>
          <div>${t('startAtLogin')}</div>
          <div class="muted" style="font-size:13px">${t('startAtLoginDesc')}</div>
        </div>
        <label class="switch">
          <input type="checkbox" id="s-startup" ${s.startAtLogin ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>
    </div>

    <div class="card mt">
      <h3>${icon('volume', 18)} ${t('pronunciationSettings')}</h3>
      <div class="field">
        <label>${t('selectVoice')}</label>
        <select id="s-voice">
          <option value="">${t('systemDefault')}</option>
          ${voices
            .map(
              (v) =>
                `<option value="${v.name}" ${s.voice === v.name ? 'selected' : ''}>${v.name} (${v.lang})</option>`
            )
            .join('')}
        </select>
        ${voices.length === 0 ? `<div class="muted mt">${t('noEnglishVoice')}</div>` : ''}
      </div>
      <div class="field">
        <label>${t('speechRate')}: <span id="rate-val">${num(s.ttsRate || 0.9)}</span></label>
        <input type="range" id="s-rate" min="0.5" max="1.3" step="0.05" value="${s.ttsRate || 0.9}" />
      </div>
      <button class="btn ghost" id="test-voice">${icon('volume', 18)} ${t('testPronunciation')}</button>
    </div>

    <div class="card mt">
      <h3>${icon('languages', 18)} ${t('translatorSettings')}</h3>
      <div class="field">
        <label>${t('translatorProvider')}</label>
        <select id="s-translator">
          <option value="google" ${s.translator === 'google' ? 'selected' : ''}>${t('providerGoogle')}</option>
          <option value="mymemory" ${s.translator === 'mymemory' ? 'selected' : ''}>${t(
    'providerMyMemory'
  )}</option>
        </select>
      </div>
    </div>

    <div class="card mt">
      <h3>${icon('sparkles', 18)} ${t('aiSettings')}</h3>
      <p class="muted">${t('aiHelpText')}</p>
      <div class="field">
        <label>${t('apiBaseUrl')}</label>
        <input type="text" id="ai-url" class="ltr" placeholder="https://openrouter.ai/api/v1" value="${(
          s.ai.baseUrl || ''
        ).replace(/"/g, '&quot;')}" />
      </div>
      <div class="field">
        <label>${t('apiKey')}</label>
        <input type="password" id="ai-key" class="ltr" placeholder="sk-..." value="${(s.ai.apiKey || '').replace(
          /"/g,
          '&quot;'
        )}" />
      </div>
      <div class="field">
        <label>${t('model')}</label>
        <input type="text" id="ai-model" class="ltr" placeholder="e.g. openai/gpt-4o-mini" value="${(
          s.ai.model || ''
        ).replace(/"/g, '&quot;')}" />
      </div>
      <div class="btn-row">
        <button class="btn primary" id="ai-save">${t('saveAiSettings')}</button>
        <button class="btn ghost" id="ai-test">${t('testConnection')}</button>
      </div>
    </div>

    <div class="card mt">
      <h3>${icon('trash', 18)} ${t('data')}</h3>
      <p class="muted">${t('dataDesc')}</p>
      <div class="btn-row">
        <button class="btn ghost" id="export">${t('exportJson')}</button>
        <button class="btn danger" id="reset">${t('deleteAll')}</button>
      </div>
      <textarea id="export-box" class="mt ltr" style="display:none" readonly></textarea>
    </div>

    <div class="card mt">
      <h3>${icon('heart', 18)} ${t('supportDeveloper')}</h3>
      <p class="muted">${t('starOnGithub')}</p>
      <button class="btn ghost" id="gh-link">${icon('github', 18)} ${t('githubProfile')}</button>
    </div>

    <div class="card mt">
      <h3>${t('help')}</h3>
      <p class="muted">${t('helpF11')}<br/>${t('helpTranslateOnline')}<br/>${t('helpFlashcards')}</p>
    </div>`;

  // ----- زبان -----
  container.querySelector('#s-lang').addEventListener('change', (e) => {
    s.lang = e.target.value;
    save();
    applyAppearance();
    rerenderShell();
  });

  // ----- تم -----
  container.querySelectorAll('[data-theme]').forEach((b) =>
    b.addEventListener('click', () => {
      s.theme = b.dataset.theme;
      save();
      applyAppearance();
      rerenderShell();
    })
  );

  // ----- رنگ تاکیدی -----
  container.querySelectorAll('.swatch').forEach((sw) =>
    sw.addEventListener('click', () => {
      s.accentHue = Number(sw.dataset.h);
      save();
      applyAppearance();
      container.querySelectorAll('.swatch').forEach((x) => x.classList.toggle('active', x === sw));
      refreshStreakChip();
    })
  );

  // ----- اندازهٔ فونت -----
  container.querySelectorAll('[data-fs]').forEach((b) =>
    b.addEventListener('click', () => {
      s.fontSize = b.dataset.fs;
      save();
      applyAppearance();
      container.querySelectorAll('[data-fs]').forEach((x) => x.classList.toggle('active', x === b));
    })
  );

  // ----- فونت -----
  container.querySelectorAll('[data-font]').forEach((b) =>
    b.addEventListener('click', () => {
      s.font = b.dataset.font;
      save();
      applyAppearance();
      container.querySelectorAll('[data-font]').forEach((x) => x.classList.toggle('active', x === b));
    })
  );

  // ----- لینک گیت‌هاب -----
  container.querySelector('#gh-link').addEventListener('click', () =>
    window.api.app.openExternal('https://github.com/Alirewa/EnglishLearning')
  );

  // ----- حالت پنجره -----
  container.querySelectorAll('[data-wm]').forEach((b) =>
    b.addEventListener('click', () => {
      s.windowMode = b.dataset.wm;
      save();
      window.api.win.setFullscreen(s.windowMode !== 'windowed');
      container.querySelectorAll('[data-wm]').forEach((x) => x.classList.toggle('active', x === b));
    })
  );

  // ----- اجرا هنگام استارتاپ -----
  container.querySelector('#s-startup').addEventListener('change', async (e) => {
    const on = e.target.checked;
    const real = await window.api.app.setLoginItem(on);
    s.startAtLogin = real;
    e.target.checked = real;
    save();
    toast(t('saved'), 'ok');
  });

  // ----- تلفظ -----
  container.querySelector('#s-voice').addEventListener('change', (e) => {
    s.voice = e.target.value;
    save();
  });
  const rate = container.querySelector('#s-rate');
  rate.addEventListener('input', () => {
    s.ttsRate = Number(rate.value);
    container.querySelector('#rate-val').textContent = num(rate.value);
    save();
  });
  container.querySelector('#test-voice').addEventListener('click', () =>
    speak('Hello, this is a pronunciation test.')
  );

  // ----- مترجم -----
  container.querySelector('#s-translator').addEventListener('change', (e) => {
    s.translator = e.target.value;
    save();
  });

  // ----- هوش مصنوعی -----
  container.querySelector('#ai-save').addEventListener('click', () => {
    s.ai.baseUrl = container.querySelector('#ai-url').value.trim();
    s.ai.apiKey = container.querySelector('#ai-key').value.trim();
    s.ai.model = container.querySelector('#ai-model').value.trim();
    save();
    toast(t('saved'), 'ok');
  });
  container.querySelector('#ai-test').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    s.ai.baseUrl = container.querySelector('#ai-url').value.trim();
    s.ai.apiKey = container.querySelector('#ai-key').value.trim();
    s.ai.model = container.querySelector('#ai-model').value.trim();
    save();
    btn.disabled = true;
    const res = await window.api.aiChat({
      baseUrl: s.ai.baseUrl,
      apiKey: s.ai.apiKey,
      model: s.ai.model,
      messages: [{ role: 'user', content: 'Say "OK" in one word.' }]
    });
    btn.disabled = false;
    toast(res.ok ? t('aiConnected') : t('aiFailed') + ': ' + res.error, res.ok ? 'ok' : 'err');
  });

  // ----- داده -----
  container.querySelector('#export').addEventListener('click', () => {
    const box = container.querySelector('#export-box');
    box.style.display = 'block';
    box.value = JSON.stringify(db, null, 2);
    box.select();
    toast(t('copyHint'), 'ok');
  });
  container.querySelector('#reset').addEventListener('click', () => {
    if (!window.confirm(t('deleteConfirm'))) return;
    db.words = [];
    db.grammar = [];
    db.quizzes = [];
    db.planner = { dailyTasks: [], completions: {} };
    db.classes = [];
    db.stats = { streak: 0, lastActive: null, dailyActivity: {} };
    db.ai = { history: [] };
    save();
    refreshStreakChip();
    toast(t('allDataDeleted'), 'ok');
    render(container);
  });
}
