import { getDB, save, uid } from '../data/store.js';
import { toast, esc, bindDraft } from '../util.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { speak } from '../services/tts.js';
import { translate, dictionary } from '../services/translate.js';
import { newCardState } from '../services/srs.js';

let dir = 'en|fa';
let container = null;

export function render(el) {
  container = el;
  draw();
}

function draw() {
  container.innerHTML = `
    <div class="section-head"><h2>${t('translate')}</h2></div>
    <div class="card">
      <div class="btn-row" style="margin-bottom:14px">
        <button class="pill-btn ${dir === 'en|fa' ? 'active' : ''}" id="dir-enfa">${t('enToFa')}</button>
        <button class="pill-btn ${dir === 'fa|en' ? 'active' : ''}" id="dir-faen">${t('faToEn')}</button>
      </div>
      <div class="field">
        <label>${t('inputText')}</label>
        <textarea id="t-in" dir="${dir === 'fa|en' ? 'rtl' : 'ltr'}" placeholder="${t(
    'inputPlaceholder'
  )}"></textarea>
      </div>
      <div class="btn-row">
        <button class="btn primary" id="t-go">${icon('globe', 18)} ${t('translateBtn')}</button>
        <button class="btn ghost" id="t-say-in">${icon('volume', 18)} ${t('pronounceInput')}</button>
      </div>
      <div class="divider"></div>
      <label>${t('translationResult')}</label>
      <div class="card" id="t-out" style="background:var(--bg-3); min-height:54px" dir="auto">—</div>
      <div class="btn-row mt">
        <button class="btn ghost" id="t-say-out">${icon('volume', 18)} ${t('pronounceResult')}</button>
        <button class="btn accent" id="t-add">${icon('plus', 18)} ${t('addToVocab')}</button>
      </div>
      <div id="t-dict" class="muted mt ltr"></div>
    </div>`;

  const inI = container.querySelector('#t-in');
  const outEl = container.querySelector('#t-out');
  bindDraft(inI, 'translate.in');
  let lastEn = '';
  let lastFa = '';

  container.querySelector('#dir-enfa').addEventListener('click', () => {
    dir = 'en|fa';
    draw();
  });
  container.querySelector('#dir-faen').addEventListener('click', () => {
    dir = 'fa|en';
    draw();
  });

  container.querySelector('#t-go').addEventListener('click', async () => {
    const text = inI.value.trim();
    if (!text) return toast(t('enterText'), 'err');
    outEl.textContent = t('translating');
    const res = await translate(text, dir);
    if (!res.ok) {
      outEl.textContent = '—';
      return toast(t('translateFailed'), 'err');
    }
    outEl.textContent = res.text;
    if (dir === 'en|fa') {
      lastEn = text;
      lastFa = res.text;
      if (/^[a-zA-Z-]+$/.test(text)) showDict(text);
    } else {
      lastEn = res.text;
      lastFa = text;
    }
  });

  container.querySelector('#t-say-in').addEventListener('click', () => {
    const text = inI.value.trim();
    if (text && dir === 'en|fa') speak(text);
    else if (text) toast(t('pronounceEnglishOnly'));
  });

  container.querySelector('#t-say-out').addEventListener('click', () => {
    const text = outEl.textContent.trim();
    if (text && text !== '—' && dir === 'fa|en') speak(text);
    else toast(t('pronounceEnglishOnly'));
  });

  container.querySelector('#t-add').addEventListener('click', () => {
    if (!lastEn || !lastFa) return toast(t('translateFirst'), 'err');
    const db = getDB();
    db.words.unshift({
      id: uid(),
      en: lastEn.trim(),
      fa: lastFa.trim(),
      example: '',
      tags: '',
      created: Date.now(),
      srs: newCardState()
    });
    save();
    toast(t('addedToVocab'), 'ok');
  });

  async function showDict(word) {
    const box = container.querySelector('#t-dict');
    box.textContent = '';
    const res = await dictionary(word);
    if (!res.ok) return;
    let html = res.phonetic ? `<b>${esc(res.phonetic)}</b> ` : '';
    (res.meanings || []).slice(0, 2).forEach((m) => {
      html += `<div><i>${esc(m.partOfSpeech)}</i>: ${esc((m.definitions || []).join(' • '))}</div>`;
    });
    box.innerHTML = html;
  }
}
