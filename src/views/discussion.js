import { getDB, save, uid, touchActivity } from '../data/store.js';
import { toast, esc, bindDraft } from '../util.js';
import { t, num } from '../i18n.js';
import { icon } from '../icons.js';
import { speak } from '../services/tts.js';
import { newCardState } from '../services/srs.js';
import { refreshStreakChip } from '../app.js';

let container = null;
let data = null;
let topic = null;
let qIndex = 0;

// وضعیت زمان‌سنج
let timer = null;
let duration = 60;
let remaining = 60;
let running = false;
let counted = false;

function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  running = false;
}

async function loadData() {
  if (data) return data;
  try {
    const res = await fetch('data/discussion-content.json');
    data = await res.json();
  } catch (e) {
    data = null;
  }
  return data;
}

export async function render(el) {
  container = el;
  stopTimer();
  topic = null;
  await loadData();
  renderList();
}

function renderList() {
  stopTimer();
  if (!data || !data.topics || !data.topics.length) {
    container.innerHTML = `<div class="empty"><span class="empty-ico">${icon(
      'chat',
      44
    )}</span>${t('discussionUnavailable')}</div>`;
    return;
  }

  container.innerHTML = `
    <div class="section-head">
      <h2>${t('discussionTopics')}</h2>
      <span class="muted">${t('discussionIntro')}</span>
    </div>
    <div class="gr-grid" id="dc-grid"></div>
    <div class="muted" style="margin-top:16px;font-size:12.5px">${esc(data.source || '')}</div>`;

  const grid = container.querySelector('#dc-grid');
  grid.innerHTML = data.topics
    .map(
      (tp, i) => `
      <div class="gr-card" data-id="${tp.id}">
        <span class="gr-index">${num(i + 1)}</span>
        <div class="gr-en">${esc(tp.title)}</div>
        <div class="gr-fa rtl-text">${esc(tp.fa || '')}</div>
        <span class="level-badge basic">${esc(tp.level || 'B1')} · ${num(tp.prompts.length)} ${t(
        'quiz'
      )}</span>
      </div>`
    )
    .join('');

  grid.querySelectorAll('[data-id]').forEach((c) =>
    c.addEventListener('click', () => {
      topic = data.topics.find((x) => x.id === c.dataset.id);
      qIndex = 0;
      renderLesson();
    })
  );
}

// ---------------- گام ۱: آموزش (مکالمهٔ نمونه + واژگان) ----------------
let playingAll = false;
let playIndex = 0;

function renderLesson() {
  stopTimer();
  playingAll = false;

  const idx = data.topics.findIndex((x) => x.id === topic.id);

  container.innerHTML = `
    <div class="section-head">
      <h2>${icon('chat', 18)} ${num(idx + 1)}. ${esc(topic.title)} <span class="muted rtl-text" style="font-size:14px">${esc(
    topic.fa || ''
  )}</span></h2>
      <button class="btn ghost" id="back">${icon('arrowLeft', 16)} ${t('back')}</button>
    </div>

    <div class="dc-lesson">
      ${topic.intro ? `<div class="dc-intro rtl-text">${esc(topic.intro)}</div>` : ''}

      <div class="gr-block">
        <div class="gr-h"><span class="sec-num">${num(1)}</span> ${icon('chat', 15)} ${t('dcModelConversation')}</div>
        <div class="btn-row" style="margin-bottom:12px">
          <button class="btn sm ghost" id="play-all">${icon('play', 15)} ${t('dcPlayAll')}</button>
        </div>
        <div class="dc-convo" id="dc-convo">
          ${(topic.conversation || [])
            .map(
              (line, i) => `
            <div class="dc-line spk-${line.s.toLowerCase()}" data-i="${i}">
              <span class="dc-speaker">${esc(line.s)}</span>
              <span>${esc(line.en)}</span>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="gr-block">
        <div class="gr-h"><span class="sec-num">${num(2)}</span> ${icon('languages', 15)} ${t('dcWordBank')}</div>
        <div class="btn-row" style="margin-bottom:12px">
          <button class="btn sm accent" id="add-vocab">${icon('plus', 15)} ${t('dcAddWordsToVocab')}</button>
        </div>
        <div class="dc-vocab-grid">
          ${(topic.words || [])
            .map(
              (w, i) => `
            <div class="dc-vocab-card" data-w="${esc(w.en)}">
              <div class="dv-en">${num(i + 1)}. ${esc(w.en)}</div>
              ${w.ph ? `<div class="dv-ph">${esc(w.ph)}</div>` : ''}
              <div class="dv-fa rtl-text">${esc(w.fa)}</div>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="btn-row" style="justify-content:center;margin-top:8px">
        <button class="btn primary" id="go-practice">${icon('target', 18)} ${t('dcGoToPractice')}</button>
      </div>
    </div>`;

  container.querySelector('#back').addEventListener('click', () => {
    topic = null;
    renderList();
  });

  container.querySelectorAll('.dc-line').forEach((el2) =>
    el2.addEventListener('click', () => speak(topic.conversation[Number(el2.dataset.i)].en))
  );
  container.querySelectorAll('.dc-vocab-card').forEach((el2) =>
    el2.addEventListener('click', () => speak(el2.dataset.w))
  );

  container.querySelector('#add-vocab').addEventListener('click', () => {
    const db = getDB();
    const existing = new Set(db.words.map((w) => w.en.toLowerCase()));
    let added = 0;
    (topic.words || []).forEach((w) => {
      if (existing.has(w.en.toLowerCase())) return;
      db.words.unshift({
        id: uid(),
        en: w.en,
        fa: w.fa,
        example: '',
        tags: topic.title,
        created: Date.now(),
        srs: newCardState()
      });
      existing.add(w.en.toLowerCase());
      added += 1;
    });
    if (added > 0) {
      save();
      toast(t('dcWordsAdded', { n: num(added) }), 'ok');
    } else {
      toast(t('dcWordsAlreadyAdded'), 'ok');
    }
  });

  const playBtn = container.querySelector('#play-all');
  playBtn.addEventListener('click', () => {
    if (playingAll) {
      playingAll = false;
      playBtn.innerHTML = `${icon('play', 15)} ${t('dcPlayAll')}`;
    } else {
      playingAll = true;
      playIndex = 0;
      playBtn.innerHTML = `${icon('pause', 15)} ${t('dcStop')}`;
      playNextLine();
    }
  });

  container.querySelector('#go-practice').addEventListener('click', () => {
    qIndex = 0;
    renderPractice();
  });
}

function playNextLine() {
  if (!playingAll || !topic) return;
  const lines = topic.conversation || [];
  if (playIndex >= lines.length) {
    playingAll = false;
    const btn = container.querySelector('#play-all');
    if (btn) btn.innerHTML = `${icon('play', 15)} ${t('dcPlayAll')}`;
    return;
  }
  const lineEl = container.querySelector(`.dc-line[data-i="${playIndex}"]`);
  container.querySelectorAll('.dc-line').forEach((x) => x.style.outline = '');
  if (lineEl) {
    lineEl.style.outline = '2px solid var(--primary)';
    lineEl.scrollIntoView({ block: 'nearest' });
  }
  speak(lines[playIndex].en);
  const words = lines[playIndex].en.split(' ').length;
  const delay = Math.max(1400, words * 340);
  playIndex += 1;
  setTimeout(playNextLine, delay);
}

// ---------------- گام ۲: تمرین با تایمر ----------------
function renderPractice() {
  stopTimer();
  const prompt = topic.prompts[qIndex];

  container.innerHTML = `
    <div class="section-head">
      <h2>${icon('chat', 18)} ${esc(topic.title)}</h2>
      <button class="btn ghost" id="back-lesson">${icon('arrowLeft', 16)} ${t('dcBackToLesson')}</button>
    </div>

    <div class="dc-practice">
      <div class="dc-progress">${t('dcQuestionXofY', {
        a: num(qIndex + 1),
        b: num(topic.prompts.length)
      })}</div>

      <div class="dc-stage">
        <div class="dc-timer">
          ${icon('clock', 18)}
          <span class="dc-time" id="dc-time">00:60</span>
        </div>
        <div class="btn-row" style="justify-content:center;margin-bottom:8px">
          <button class="btn sm ghost" id="t-start">${icon('play', 15)} ${t('dcStart')}</button>
          <button class="btn sm ghost" id="t-reset">${icon('again', 15)} ${t('dcReset')}</button>
          <button class="pill-btn ${duration === 30 ? 'active' : ''}" data-dur="30">30s</button>
          <button class="pill-btn ${duration === 60 ? 'active' : ''}" data-dur="60">60s</button>
          <button class="pill-btn ${duration === 90 ? 'active' : ''}" data-dur="90">90s</button>
        </div>

        <div class="dc-q">${esc(prompt.q)}</div>
        <button class="btn sm ghost" id="say-q">${icon('volume', 15)} ${t('dcSpeakQuestion')}</button>

        <div class="muted" style="margin-top:16px">${t('dcUseTheseWords')}</div>
        <div class="dc-words" id="dc-words">
          ${prompt.words
            .map(
              (w) => `
            <span class="dc-chip" data-w="${esc(w)}">
              <span class="dc-chip-en">${esc(w)}</span>
              <span class="dc-chip-fa rtl-text">${esc(wordMeaning(w))}</span>
            </span>`
            )
            .join('')}
        </div>
      </div>

      <div class="card mt">
        <label>${t('dcYourAnswer')}</label>
        <textarea id="dc-answer" class="ltr" style="min-height:110px" placeholder="${t(
          'dcAnswerPlaceholder'
        )}"></textarea>
        <div class="dc-feedback" id="dc-feedback"></div>
        <div class="btn-row mt">
          <button class="btn primary" id="dc-check">${icon('check', 16)} ${t('dcCheck')}</button>
          <button class="btn ghost" id="dc-prev" ${qIndex === 0 ? 'disabled' : ''}>${t('dcPrev')}</button>
          <button class="btn ghost" id="dc-next">${t('dcNext')} ${icon('arrowRight', 16)}</button>
          <button class="btn ghost" id="dc-shuffle">${icon('shuffle', 16)} ${t('dcShuffle')}</button>
        </div>
      </div>
    </div>`;

  // ---- زمان‌سنج ----
  duration = duration || 60;
  remaining = duration;
  counted = false;
  updateTime();

  container.querySelector('#back-lesson').addEventListener('click', () => {
    stopTimer();
    renderLesson();
  });
  container.querySelector('#say-q').addEventListener('click', () => speak(prompt.q));

  container.querySelector('#t-start').addEventListener('click', (e) => {
    if (running) {
      stopTimer();
      e.currentTarget.innerHTML = `${icon('play', 15)} ${t('dcStart')}`;
    } else {
      startTimer();
      e.currentTarget.innerHTML = `${icon('pause', 15)} ${t('dcPause')}`;
    }
  });
  container.querySelector('#t-reset').addEventListener('click', () => {
    stopTimer();
    remaining = duration;
    updateTime();
    const b = container.querySelector('#t-start');
    if (b) b.innerHTML = `${icon('play', 15)} ${t('dcStart')}`;
  });
  container.querySelectorAll('[data-dur]').forEach((b) =>
    b.addEventListener('click', () => {
      duration = Number(b.dataset.dur);
      stopTimer();
      remaining = duration;
      updateTime();
      container.querySelectorAll('[data-dur]').forEach((x) => x.classList.toggle('active', x === b));
      const s = container.querySelector('#t-start');
      if (s) s.innerHTML = `${icon('play', 15)} ${t('dcStart')}`;
    })
  );

  // چیپ‌ها را با کلیک تلفظ کن
  container.querySelectorAll('.dc-chip').forEach((c) =>
    c.addEventListener('click', () => speak(c.dataset.w))
  );

  const answer = container.querySelector('#dc-answer');
  bindDraft(answer, `dc.${topic.id}.${qIndex}`);
  answer.addEventListener('input', () => reflectUsage(prompt));
  reflectUsage(prompt);
  answer.focus();

  container.querySelector('#dc-check').addEventListener('click', () => check(prompt));
  container.querySelector('#dc-prev').addEventListener('click', () => {
    if (qIndex > 0) {
      qIndex--;
      renderPractice();
    }
  });
  container.querySelector('#dc-next').addEventListener('click', () => {
    qIndex = (qIndex + 1) % topic.prompts.length;
    renderPractice();
  });
  container.querySelector('#dc-shuffle').addEventListener('click', () => {
    qIndex = Math.floor(Math.random() * topic.prompts.length);
    renderPractice();
  });
}

function wordMeaning(w) {
  const found = (topic.words || []).find((x) => x.en.toLowerCase() === w.toLowerCase());
  return found ? found.fa : '';
}

function usedWords(prompt, text) {
  const t2 = (text || '').toLowerCase();
  return prompt.words.filter((w) => t2.includes(w.toLowerCase()));
}

function reflectUsage(prompt) {
  const answer = container.querySelector('#dc-answer');
  const used = usedWords(prompt, answer.value);
  container.querySelectorAll('.dc-chip').forEach((c) => {
    c.classList.toggle('used', used.includes(c.dataset.w));
  });
  return used;
}

function check(prompt) {
  const used = reflectUsage(prompt);
  const fb = container.querySelector('#dc-feedback');
  if (used.length === prompt.words.length) {
    fb.className = 'dc-feedback ok';
    fb.textContent = t('dcAllUsed');
    if (!counted) {
      counted = true;
      touchActivity('discussion');
      refreshStreakChip();
    }
  } else {
    const missing = prompt.words.filter((w) => !used.includes(w));
    fb.className = 'dc-feedback miss';
    fb.textContent = t('dcMissing') + missing.join('، ');
  }
}

// ---- توابع زمان‌سنج ----
function fmt(s) {
  const m = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
function updateTime() {
  const el = container.querySelector('#dc-time');
  if (!el) return;
  el.textContent = fmt(Math.max(0, remaining));
  el.classList.toggle('warn', remaining <= 15 && remaining > 5);
  el.classList.toggle('danger', remaining <= 5);
}
function startTimer() {
  if (running) return;
  running = true;
  timer = setInterval(() => {
    remaining -= 1;
    updateTime();
    if (remaining <= 0) {
      stopTimer();
      const fb = container.querySelector('#dc-feedback');
      if (fb) {
        fb.className = 'dc-feedback miss';
        fb.textContent = t('dcTimeUp');
      }
      const b = container.querySelector('#t-start');
      if (b) b.innerHTML = `${icon('play', 15)} ${t('dcStart')}`;
    }
  }, 1000);
}
