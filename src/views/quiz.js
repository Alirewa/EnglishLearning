import { getDB, save, uid, todayKey, touchActivity } from '../data/store.js';
import { toast, esc } from '../util.js';
import { t, num } from '../i18n.js';
import { icon } from '../icons.js';
import { speak } from '../services/tts.js';
import { refreshStreakChip } from '../app.js';

let container = null;
let quiz = null;

export function render(el) {
  container = el;
  quiz = null;
  renderSetup();
}

function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function renderSetup() {
  const db = getDB();
  const n = db.words.length;
  container.innerHTML = `
    <div class="section-head"><h2>${t('quiz')}</h2></div>
    <div class="card">
      <h3>${t('buildFromWords')}</h3>
      <p class="muted">${t('wordsAvailable', { n: num(n) })}${n < 4 ? t('needFourWords') : ''}</p>
      <div class="field">
        <label>${t('quizType')}</label>
        <select id="q-type">
          <option value="en2fa">${t('mcEnToFa')}</option>
          <option value="fa2en">${t('mcFaToEn')}</option>
          <option value="typing">${t('typing')}</option>
        </select>
      </div>
      <div class="field" style="max-width:200px">
        <label>${t('questionCount')}</label>
        <input type="number" id="q-count" value="10" min="1" max="50" />
      </div>
      <button class="btn primary" id="q-start" ${n < 1 ? 'disabled' : ''}>${icon('target', 18)} ${t(
    'startQuiz'
  )}</button>
    </div>`;

  container.querySelector('#q-start').addEventListener('click', () => {
    const type = container.querySelector('#q-type').value;
    const count = Math.max(1, Math.min(50, Number(container.querySelector('#q-count').value) || 10));
    startQuiz(type, count);
  });
}

function startQuiz(type, count) {
  const db = getDB();
  let pool = db.words.filter((w) => w.fa && w.en);
  if ((type === 'en2fa' || type === 'fa2en') && pool.length < 4) return toast(t('needFourToast'), 'err');
  if (!pool.length) return toast(t('noWordsWithMeaning'), 'err');

  pool = shuffle(pool).slice(0, count);
  const questions = pool.map((w) => {
    if (type === 'typing') return { w, prompt: w.fa, answer: w.en, type: 'typing' };
    const askEn = type === 'en2fa';
    const prompt = askEn ? w.en : w.fa;
    const answer = askEn ? w.fa : w.en;
    const others = shuffle(db.words.filter((x) => x.id !== w.id && (askEn ? x.fa : x.en)))
      .slice(0, 3)
      .map((x) => (askEn ? x.fa : x.en));
    return { w, prompt, answer, options: shuffle([answer, ...others]), type: 'mc', askEn };
  });

  quiz = { type, questions, idx: 0, correct: 0 };
  drawQuestion();
}

function drawQuestion() {
  if (quiz.idx >= quiz.questions.length) return finishQuiz();
  const q = quiz.questions[quiz.idx];
  const speakBtn =
    (q.type === 'mc' && q.askEn) || q.type === 'typing'
      ? `<button class="btn ghost sm" id="q-say">${icon('volume', 16)} ${t('pronounce')}</button>`
      : '';

  container.innerHTML = `
    <div class="section-head">
      <h2>${t('quiz')}</h2>
      <span class="muted">${t('questionXofY', { a: num(quiz.idx + 1), b: num(quiz.questions.length) })}</span>
    </div>
    <div class="card">
      <div class="quiz-q ${q.type === 'mc' && q.askEn ? 'ltr' : 'rtl-text'}">${esc(q.prompt)}</div>
      <div style="margin-bottom:10px">${speakBtn}</div>
      <div id="q-body"></div>
    </div>`;

  const body = container.querySelector('#q-body');
  if (q.type === 'mc') {
    body.innerHTML = q.options
      .map(
        (o, i) =>
          `<button class="quiz-opt ${!q.askEn ? 'ltr' : 'rtl-text'}" data-i="${i}">${esc(o)}</button>`
      )
      .join('');
    body.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = q.options[Number(btn.dataset.i)];
        body.querySelectorAll('.quiz-opt').forEach((b) => {
          b.style.pointerEvents = 'none';
          const val = q.options[Number(b.dataset.i)];
          if (val === q.answer) b.classList.add('correct');
          else if (b === btn) b.classList.add('wrong');
        });
        if (chosen === q.answer) quiz.correct++;
        next();
      });
    });
  } else {
    body.innerHTML = `
      <input type="text" id="typed" class="ltr" placeholder="${t('typeAnswerPlaceholder')}" />
      <div class="btn-row mt"><button class="btn primary" id="check">${t('check')}</button></div>
      <div id="tfeed" class="mt"></div>`;
    const input = body.querySelector('#typed');
    input.focus();
    const submit = () => {
      const val = input.value.trim().toLowerCase();
      if (!val) return;
      const ok = val === q.answer.trim().toLowerCase();
      if (ok) quiz.correct++;
      body.querySelector('#tfeed').innerHTML = ok
        ? `<span style="color:var(--accent)">${t('correct')}</span>`
        : `<span style="color:var(--danger)">${t('incorrect')}<b class="ltr">${esc(q.answer)}</b></span>`;
      input.disabled = true;
      body.querySelector('#check').disabled = true;
      next();
    };
    body.querySelector('#check').addEventListener('click', submit);
    input.addEventListener('keydown', (e) => e.key === 'Enter' && submit());
  }

  const say = container.querySelector('#q-say');
  if (say) say.addEventListener('click', () => speak(q.type === 'typing' ? q.answer : q.w.en));
}

function next() {
  setTimeout(() => {
    quiz.idx++;
    drawQuestion();
  }, 900);
}

function finishQuiz() {
  const db = getDB();
  const total = quiz.questions.length;
  const score = quiz.correct;
  const pct = Math.round((score / total) * 100);

  db.quizzes.push({ id: uid(), date: todayKey(), type: quiz.type, score, total });
  touchActivity('quiz');
  refreshStreakChip();
  save();

  container.innerHTML = `
    <div class="section-head"><h2>${t('quizResult')}</h2></div>
    <div class="card" style="text-align:center">
      <div style="color:var(--primary)">${icon(pct >= 70 ? 'trophy' : 'target', 52)}</div>
      <div class="stat-num" style="font-size:38px">${num(score)} / ${num(total)}</div>
      <div class="muted">${t('accuracy')}: ${num(pct)}%</div>
      <div class="btn-row mt" style="justify-content:center">
        <button class="btn primary" id="again">${t('quizAgain')}</button>
      </div>
    </div>`;
  container.querySelector('#again').addEventListener('click', renderSetup);
}
