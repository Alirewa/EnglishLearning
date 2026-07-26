import { getDB, save } from '../data/store.js';
import { esc, bindDraft, clearDraft } from '../util.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { navigate } from '../router.js';

let container = null;
let busy = false;

const SYSTEM_PROMPT =
  'You are a friendly, patient English tutor for a Persian-speaking learner. ' +
  'Explain clearly and concisely. When helpful, give short examples. ' +
  'If the user writes in Persian, you may answer in Persian but always include the English.';

export function render(el) {
  container = el;
  const db = getDB();
  const cfg = db.settings.ai || {};

  if (!cfg.baseUrl || !cfg.apiKey || !cfg.model) {
    container.innerHTML = `
      <div class="section-head"><h2>${t('ai')}</h2></div>
      <div class="empty">
        <span class="empty-ico">${icon('sparkles', 44)}</span>
        <p>${t('aiNotConfigured')}</p>
        <p class="muted">${t('configureInSettings')}</p>
        <button class="btn primary mt" id="go-settings">${t('goToSettings')}</button>
      </div>`;
    container.querySelector('#go-settings').addEventListener('click', () => navigate('settings'));
    return;
  }

  container.innerHTML = `
    <div class="section-head">
      <h2>${t('ai')}</h2>
      <button class="btn ghost sm" id="clear">${icon('trash', 15)} ${t('clearChat')}</button>
    </div>
    <div class="chat-wrap">
      <div class="btn-row">
        <button class="pill-btn" data-qa="qaExplainGrammar">${t('qaExplainGrammar')}</button>
        <button class="pill-btn" data-qa="qaExamples">${t('qaExamples')}</button>
        <button class="pill-btn" data-qa="qaCorrect">${t('qaCorrect')}</button>
        <button class="pill-btn" data-qa="qaConversation">${t('qaConversation')}</button>
      </div>
      <div class="chat-log" id="log"></div>
      <div class="chat-input-row">
        <textarea id="chat-in" dir="auto" placeholder="${t('chatPlaceholder')}"></textarea>
        <button class="btn primary" id="send">${icon('send', 18)} ${t('send')}</button>
      </div>
    </div>`;

  drawLog();

  container.querySelector('#clear').addEventListener('click', () => {
    db.ai.history = [];
    save();
    drawLog();
  });

  const input = container.querySelector('#chat-in');
  bindDraft(input, 'ai.chatin');
  container.querySelector('#send').addEventListener('click', () => sendMsg(input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMsg(input.value);
    }
  });

  container.querySelectorAll('[data-qa]').forEach((b) =>
    b.addEventListener('click', () => {
      const key = b.dataset.qa;
      if (key === 'qaConversation') {
        sendMsg(t('aiPromptConversation'));
      } else {
        const prefixKey =
          key === 'qaExplainGrammar'
            ? 'aiPromptGrammar'
            : key === 'qaExamples'
            ? 'aiPromptExamples'
            : 'aiPromptCorrect';
        input.value = t(prefixKey);
        input.focus();
      }
    })
  );
}

function drawLog() {
  const db = getDB();
  const log = container.querySelector('#log');
  if (!log) return;
  const hist = db.ai.history || [];
  if (!hist.length) {
    log.innerHTML = `<div class="muted" style="text-align:center;padding:20px">${t('chatPlaceholder')}</div>`;
    return;
  }
  log.innerHTML = hist
    .map(
      (m) => `<div class="msg ${m.role === 'user' ? 'user' : 'bot'}" dir="auto">${esc(m.content)}</div>`
    )
    .join('');
  log.scrollTop = log.scrollHeight;
}

async function sendMsg(text) {
  const msg = (text || '').trim();
  if (!msg || busy) return;
  const db = getDB();
  const cfg = db.settings.ai;

  db.ai.history.push({ role: 'user', content: msg });
  save();
  const input = container.querySelector('#chat-in');
  if (input) input.value = '';
  clearDraft('ai.chatin');
  drawLog();

  busy = true;
  const log = container.querySelector('#log');
  const thinking = document.createElement('div');
  thinking.className = 'msg bot';
  thinking.textContent = t('thinking');
  log.appendChild(thinking);
  log.scrollTop = log.scrollHeight;

  const messages = [{ role: 'system', content: SYSTEM_PROMPT }].concat(
    db.ai.history.slice(-12).map((m) => ({ role: m.role, content: m.content }))
  );

  const res = await window.api.aiChat({
    baseUrl: cfg.baseUrl,
    apiKey: cfg.apiKey,
    model: cfg.model,
    messages
  });

  busy = false;
  if (res.ok) {
    db.ai.history.push({ role: 'assistant', content: res.text });
  } else {
    db.ai.history.push({ role: 'assistant', content: '⚠️ ' + t('aiError') + ': ' + res.error });
  }
  save();
  drawLog();
}
