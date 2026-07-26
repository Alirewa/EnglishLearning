import { getDB, save } from '../data/store.js';
import { toast, esc } from '../util.js';
import { t, num } from '../i18n.js';
import { icon } from '../icons.js';
import { speak } from '../services/tts.js';

let topics = [];
let container = null;
let openId = null;

async function loadTopics() {
  if (topics.length) return topics;
  try {
    const res = await fetch('data/grammar-content.json');
    topics = await res.json();
  } catch (e) {
    topics = [];
  }
  return topics;
}

export async function render(el) {
  container = el;
  openId = null;
  await loadTopics();
  renderList();
}

function levelClass(l) {
  return (l || 'Basic').toLowerCase();
}
function levelLabel(l) {
  const key = 'level' + (l || 'Basic');
  return t(key);
}

function renderList() {
  container.innerHTML = `
    <div class="section-head">
      <h2>${t('grammarTopics')}</h2>
      <span class="muted">${t('clickToAddContent')}</span>
    </div>
    <div class="gr-grid" id="gr-grid"></div>`;

  const grid = container.querySelector('#gr-grid');
  grid.innerHTML = topics
    .map(
      (tp, i) => `
      <div class="gr-card" data-id="${tp.id}">
        <span class="gr-index">${num(i + 1)}</span>
        <div class="gr-en">${esc(tp.en)}</div>
        <div class="gr-fa rtl-text">${esc(tp.fa || '')}</div>
        <span class="level-badge ${levelClass(tp.level)}">${levelLabel(tp.level)}</span>
      </div>`
    )
    .join('');

  grid.querySelectorAll('[data-id]').forEach((c) =>
    c.addEventListener('click', () => {
      openId = c.dataset.id;
      renderDetail(openId);
    })
  );
}

function noteMeta(type) {
  if (type === 'warn') return { cls: 'warn', ico: 'x', label: t('noteWarn') };
  if (type === 'tip') return { cls: 'tip', ico: 'check', label: t('noteTip') };
  return { cls: 'key', ico: 'sparkles', label: t('noteKey') };
}

function renderDetail(id) {
  const tp = topics.find((x) => x.id === id);
  if (!tp) return renderList();
  const idx = topics.findIndex((x) => x.id === id);

  const db = getDB();
  let personal = db.grammar.find((g) => g.id === id);
  if (!personal) {
    personal = { id, note: '' };
    db.grammar.push(personal);
  }

  container.innerHTML = `
    <div class="gr-detail">
      <button class="btn ghost" id="back" style="margin-bottom:14px">${icon('arrowLeft', 16)} ${t('back')}</button>

      <div class="gr-hero">
        <div>
          <div class="gr-title-en">${num(idx + 1)}. ${esc(tp.en)}</div>
          <div class="gr-title-fa rtl-text">${esc(tp.fa || '')}</div>
        </div>
        <span class="level-badge ${levelClass(tp.level)}">${levelLabel(tp.level)}</span>
      </div>

      <div class="gr-block">
        <div class="gr-h"><span class="sec-num">${num(1)}</span> ${icon('book', 15)} ${t('gDefinition')}</div>
        <div class="gr-def">
          <div class="rtl-text">${esc(tp.def.fa || '')}</div>
          ${tp.def.en ? `<div class="gr-def-en">${esc(tp.def.en)}</div>` : ''}
        </div>
      </div>

      <div class="gr-block">
        <div class="gr-h"><span class="sec-num">${num(2)}</span> ${icon('grammar', 15)} ${t('gFormula')}</div>
        <div class="formula-box">
          ${(tp.formula || []).map((f) => `<div class="f-line">${esc(f)}</div>`).join('')}
        </div>
      </div>

      <div class="gr-block">
        <div class="gr-h"><span class="sec-num">${num(3)}</span> ${icon('sparkles', 15)} ${t('gKeyNotes')}</div>
        ${(tp.notes || [])
          .map((n) => {
            const m = noteMeta(n.type);
            return `<div class="callout ${m.cls}">
              <span class="c-ico">${icon(m.ico, 18)}</span>
              <div class="rtl-text"><span class="c-label">${m.label}</span>${esc(n.text)}</div>
            </div>`;
          })
          .join('')}
      </div>

      <div class="gr-block">
        <div class="gr-h"><span class="sec-num">${num(4)}</span> ${icon('languages', 15)} ${t('gExamples')}</div>
        <div id="ex-list">
          ${(tp.examples || [])
            .map(
              (ex, i) => `
            <div class="ex-row">
              <div class="li-main">
                <div class="ex-en">${num(i + 1)}. ${esc(ex.en)}</div>
                ${ex.fa ? `<div class="ex-fa rtl-text">${esc(ex.fa)}</div>` : ''}
              </div>
              <button class="btn sm ghost icon-only" data-say="${i}">${icon('volume', 16)}</button>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="gr-block">
        <div class="gr-h"><span class="sec-num">${num(5)}</span> ${icon('check', 15)} ${t('gSummary')}</div>
        <div class="gr-summary rtl-text">${esc(tp.summary || '')}</div>
      </div>

      <div class="gr-block">
        <div class="gr-h"><span class="sec-num">${num(6)}</span> ${icon('grammar', 15)} ${t('gPersonalNote')}</div>
        <textarea id="gr-note" dir="auto" placeholder="${t('gPersonalPlaceholder')}">${esc(
    personal.note || ''
  )}</textarea>
        <div class="btn-row mt"><button class="btn primary sm" id="save-note">${t('save')}</button></div>
      </div>
    </div>`;

  container.querySelector('#back').addEventListener('click', () => {
    openId = null;
    renderList();
  });

  container.querySelectorAll('[data-say]').forEach((b) =>
    b.addEventListener('click', () => speak(tp.examples[Number(b.dataset.say)].en))
  );

  const noteArea = container.querySelector('#gr-note');
  noteArea.addEventListener('input', () => {
    personal.note = noteArea.value;
    save();
  });
  container.querySelector('#save-note').addEventListener('click', () => {
    personal.note = noteArea.value;
    save();
    toast(t('saved'), 'ok');
  });
}
