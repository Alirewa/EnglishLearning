import { getDB, save, uid, touchActivity } from '../data/store.js';
import { toast, esc, bindDraft, clearDraft } from '../util.js';
import { t, num } from '../i18n.js';
import { icon } from '../icons.js';
import { speak } from '../services/tts.js';
import { translate, dictionary } from '../services/translate.js';
import { newCardState, review, isDue, isLearned } from '../services/srs.js';
import { refreshStreakChip } from '../app.js';

let mode = 'list';
let container = null;

export function render(el) {
  container = el;
  mode = 'list';
  renderList();
}

function renderList() {
  const db = getDB();
  const words = db.words;
  const due = words.filter((w) => isDue(w.srs)).length;

  container.innerHTML = `
    <div class="section-head">
      <h2>${t('myWords')} <span class="muted">(${num(words.length)})</span></h2>
      <button class="btn primary" id="start-review">${icon('cards', 18)} ${t('reviewWithCount', {
    n: num(due)
  })}</button>
    </div>

    <div class="card">
      <h3>${icon('plus', 18)} ${t('addNewWord')}</h3>
      <div class="row">
        <div>
          <label>${t('englishWord')}</label>
          <input type="text" id="w-en" class="ltr" placeholder="e.g. improve" />
        </div>
        <div>
          <label>${t('persianMeaning')}</label>
          <input type="text" id="w-fa" dir="auto" placeholder="…" />
        </div>
      </div>
      <div class="field">
        <label>${t('exampleOptional')}</label>
        <input type="text" id="w-ex" class="ltr" placeholder="I want to improve my English." />
      </div>
      <div class="field">
        <label>${t('tagOptional')}</label>
        <input type="text" id="w-tag" dir="auto" placeholder="${t('tagPlaceholder')}" />
      </div>
      <div class="btn-row">
        <button class="btn primary" id="w-add">${icon('plus', 18)} ${t('add')}</button>
        <button class="btn ghost" id="w-auto">${icon('globe', 18)} ${t('autoTranslate')}</button>
        <button class="btn ghost" id="w-dict">${icon('dictionary', 18)} ${t('dictionaryBtn')}</button>
        <button class="btn ghost" id="w-speak">${icon('volume', 18)} ${t('pronounce')}</button>
      </div>
      <div id="dict-out" class="muted mt ltr"></div>
    </div>

    <div class="divider"></div>
    <div class="field" style="max-width:340px">
      <input type="text" id="w-search" placeholder="${t('searchWords')}" />
    </div>
    <div class="list" id="w-list"></div>`;

  const enI = container.querySelector('#w-en');
  const faI = container.querySelector('#w-fa');
  const exI = container.querySelector('#w-ex');
  const tagI = container.querySelector('#w-tag');

  // حفظ ورودی‌های ذخیره‌نشدهٔ فرم بین جابه‌جایی صفحات
  bindDraft(enI, 'vocab.en');
  bindDraft(faI, 'vocab.fa');
  bindDraft(exI, 'vocab.ex');
  bindDraft(tagI, 'vocab.tag');

  container.querySelector('#start-review').addEventListener('click', () => {
    mode = 'review';
    renderReview();
  });

  container.querySelector('#w-add').addEventListener('click', () => {
    const en = enI.value.trim();
    if (!en) return toast(t('enterEnglishWord'), 'err');
    db.words.unshift({
      id: uid(),
      en,
      fa: faI.value.trim(),
      example: exI.value.trim(),
      tags: tagI.value.trim(),
      created: Date.now(),
      srs: newCardState()
    });
    save();
    clearDraft('vocab.en', 'vocab.fa', 'vocab.ex', 'vocab.tag');
    toast(t('wordAdded'), 'ok');
    renderList();
  });

  container.querySelector('#w-auto').addEventListener('click', async (e) => {
    const en = enI.value.trim();
    if (!en) return toast(t('enterEnglishFirst'), 'err');
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.innerHTML = t('translating');
    const res = await translate(en, 'en|fa');
    btn.disabled = false;
    btn.innerHTML = `${icon('globe', 18)} ${t('autoTranslate')}`;
    if (res.ok) {
      faI.value = res.text;
      faI.dispatchEvent(new Event('input'));
    } else toast(t('translateFailed'), 'err');
  });

  container.querySelector('#w-dict').addEventListener('click', async () => {
    const en = enI.value.trim();
    if (!en) return toast(t('enterEnglishFirst'), 'err');
    const out = container.querySelector('#dict-out');
    out.textContent = t('searching');
    const res = await dictionary(en);
    if (!res.ok) return (out.textContent = t('notFound'));
    let html = res.phonetic ? `<b>${esc(res.phonetic)}</b><br/>` : '';
    (res.meanings || []).forEach((m) => {
      html += `<div style="margin-top:6px"><i>${esc(m.partOfSpeech)}</i>: ${esc(
        (m.definitions || []).join(' • ')
      )}</div>`;
    });
    out.innerHTML = html || t('noDefinition');
  });

  container.querySelector('#w-speak').addEventListener('click', () => {
    const en = enI.value.trim();
    if (en) speak(en);
  });

  const searchI = container.querySelector('#w-search');
  searchI.addEventListener('input', () => drawList(searchI.value.trim().toLowerCase()));
  drawList('');
}

function drawList(q) {
  const db = getDB();
  const listEl = container.querySelector('#w-list');
  const words = db.words.filter(
    (w) =>
      !q ||
      w.en.toLowerCase().includes(q) ||
      (w.fa || '').includes(q) ||
      (w.tags || '').toLowerCase().includes(q)
  );

  if (!words.length) {
    listEl.innerHTML = `<div class="empty"><span class="empty-ico">${icon(
      'inbox',
      44
    )}</span>${t('noWordsYet')}</div>`;
    return;
  }

  listEl.innerHTML = words
    .map(
      (w) => `
      <div class="list-item" data-id="${w.id}">
        <div class="li-main">
          <div class="li-en">${esc(w.en)}${
        isLearned(w.srs) ? ` <span class="tag learned">${t('learnedTag')}</span>` : ''
      }${w.tags ? `<span class="tag">${esc(w.tags)}</span>` : ''}</div>
          <div class="li-fa rtl-text">${esc(w.fa || '—')}</div>
          ${w.example ? `<div class="li-fa ltr">${esc(w.example)}</div>` : ''}
        </div>
        <div class="li-actions">
          <button class="btn sm ghost icon-only" data-act="speak">${icon('volume', 16)}</button>
          <button class="btn sm ghost icon-only" data-act="del">${icon('trash', 16)}</button>
        </div>
      </div>`
    )
    .join('');

  listEl.querySelectorAll('.list-item').forEach((item) => {
    const id = item.dataset.id;
    item.querySelector('[data-act="speak"]').addEventListener('click', () => {
      const w = db.words.find((x) => x.id === id);
      if (w) speak(w.en);
    });
    item.querySelector('[data-act="del"]').addEventListener('click', () => {
      db.words = db.words.filter((x) => x.id !== id);
      save();
      drawList(q);
    });
  });
}

// ---------------- مرور فلش‌کارت ----------------
let queue = [];
let idx = 0;
let flipped = false;

function renderReview() {
  const db = getDB();
  queue = db.words.filter((w) => isDue(w.srs));
  idx = 0;
  flipped = false;

  if (!queue.length) {
    container.innerHTML = `
      <div class="section-head"><h2>${t('reviewFlashcards')}</h2>
        <button class="btn ghost" id="back">${icon('arrowLeft', 16)} ${t('back')}</button></div>
      <div class="empty"><span class="empty-ico">${icon('party', 44)}</span>${t('noCardsToday')}</div>`;
    container.querySelector('#back').addEventListener('click', () => {
      mode = 'list';
      renderList();
    });
    return;
  }
  drawCard();
}

function drawCard() {
  if (idx >= queue.length) {
    container.innerHTML = `
      <div class="section-head"><h2>${t('reviewFlashcards')}</h2></div>
      <div class="empty"><span class="empty-ico">${icon('check', 44)}</span>${t('reviewDone', {
      n: num(queue.length)
    })}</div>
      <div style="text-align:center">
        <button class="btn primary" id="back">${t('backToWords')}</button></div>`;
    container.querySelector('#back').addEventListener('click', () => {
      mode = 'list';
      renderList();
    });
    return;
  }

  const w = queue[idx];
  container.innerHTML = `
    <div class="section-head">
      <h2>${t('reviewFlashcards')}</h2>
      <button class="btn ghost" id="exit-review">${icon('x', 16)} ${t('exit')}</button>
    </div>
    <div class="flash-wrap">
      <div class="flash-progress">${t('cardXofY', { a: num(idx + 1), b: num(queue.length) })}</div>
      <div class="flashcard" id="card">
        ${
          !flipped
            ? `<div><div class="fc-en">${esc(w.en)}</div>
                 <div class="muted mt">${t('clickToSeeMeaning')}</div></div>`
            : `<div><div class="fc-fa">${esc(w.fa || '—')}</div>
                 ${w.example ? `<div class="fc-ex">${esc(w.example)}</div>` : ''}</div>`
        }
      </div>
      <div class="btn-row mt" style="justify-content:center">
        <button class="btn ghost" id="say">${icon('volume', 18)} ${t('pronounce')}</button>
      </div>
      <div id="grade-row" class="btn-row mt" style="justify-content:center; ${
        flipped ? '' : 'display:none'
      }">
        <button class="btn danger" data-g="again">${t('gAgain')}</button>
        <button class="btn ghost" data-g="hard">${t('gHard')}</button>
        <button class="btn primary" data-g="good">${t('gGood')}</button>
        <button class="btn accent" data-g="easy">${t('gEasy')}</button>
      </div>
    </div>`;

  container.querySelector('#exit-review').addEventListener('click', () => {
    mode = 'list';
    renderList();
  });
  container.querySelector('#say').addEventListener('click', () => speak(w.en));
  container.querySelector('#card').addEventListener('click', () => {
    flipped = !flipped;
    drawCard();
  });
  container.querySelectorAll('[data-g]').forEach((b) =>
    b.addEventListener('click', () => grade(b.dataset.g))
  );
}

function grade(g) {
  const db = getDB();
  const w = queue[idx];
  const real = db.words.find((x) => x.id === w.id);
  if (real) real.srs = review(real.srs, g);
  touchActivity('review');
  refreshStreakChip();
  save();
  idx += 1;
  flipped = false;
  drawCard();
}
