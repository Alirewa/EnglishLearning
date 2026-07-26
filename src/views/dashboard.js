import { getDB, save, todayKey, touchActivity } from '../data/store.js';
import { esc } from '../util.js';
import { t, num, weekdayLabel } from '../i18n.js';
import { icon } from '../icons.js';
import { isDue } from '../services/srs.js';
import { navigate } from '../router.js';
import { refreshStreakChip } from '../app.js';

let container = null;

function nextClass(classes) {
  if (!classes.length) return null;
  const now = new Date();
  let best = null;
  let bestDelta = Infinity;
  classes.forEach((c) => {
    const [h, m] = (c.time || '00:00').split(':').map(Number);
    for (let add = 0; add < 8; add++) {
      const d = new Date(now);
      d.setDate(now.getDate() + add);
      if (d.getDay() !== Number(c.weekday)) continue;
      d.setHours(h, m, 0, 0);
      const delta = d - now;
      if (delta >= -60000 && delta < bestDelta) {
        bestDelta = delta;
        best = { c, when: d };
      }
      break;
    }
  });
  return best;
}

export function render(el) {
  container = el;
  draw();
}

function draw() {
  const db = getDB();
  const dueCount = db.words.filter((w) => isDue(w.srs)).length;
  const key = todayKey();
  const doneToday = db.planner.completions[key] || [];
  const tasks = db.planner.dailyTasks;
  const nc = nextClass(db.classes);

  container.innerHTML = `
    <div class="grid cols-4">
      ${miniStat('flame', num((db.stats && db.stats.streak) || 0), t('streak'))}
      ${miniStat('cards', num(dueCount), t('cardsToReview'))}
      ${miniStat('book', num(db.words.length), t('totalWords'))}
      ${miniStat('check', `${num(doneToday.length)}/${num(tasks.length)}`, t('todayPractice'))}
    </div>

    <div class="grid cols-2 mt">
      <div class="card">
        <h3>${icon('check', 18)} ${t('todayTasks')}</h3>
        <div class="list" id="dash-tasks"></div>
      </div>
      <div class="card">
        <h3>${icon('calendar', 18)} ${t('nextClass')}</h3>
        <div id="dash-class"></div>
        <div class="divider"></div>
        <h3>${icon('target', 18)} ${t('quickStart')}</h3>
        <div class="btn-row">
          <button class="btn primary" id="go-review">${t('reviewFlashcards')}</button>
          <button class="btn ghost" id="go-quiz">${t('quiz')}</button>
          <button class="btn ghost" id="go-ai">${t('ai')}</button>
        </div>
      </div>
    </div>`;

  const tl = container.querySelector('#dash-tasks');
  if (!tasks.length) {
    tl.innerHTML = `<div class="muted">${t('noTasksDefined')}</div>`;
  } else {
    tl.innerHTML = tasks
      .map((tk) => {
        const checked = doneToday.includes(tk.id);
        return `
        <label class="task-check ${checked ? 'done' : ''}" data-id="${tk.id}">
          <input type="checkbox" ${checked ? 'checked' : ''} />
          <span class="task-label" dir="auto">${esc(tk.label)}</span>
        </label>`;
      })
      .join('');
    tl.querySelectorAll('.task-check').forEach((row) => {
      row.querySelector('input').addEventListener('change', () => {
        if (!db.planner.completions[key]) db.planner.completions[key] = [];
        const arr = db.planner.completions[key];
        const id = row.dataset.id;
        const i = arr.indexOf(id);
        if (i >= 0) arr.splice(i, 1);
        else {
          arr.push(id);
          touchActivity('task');
          refreshStreakChip();
        }
        save();
        draw();
      });
    });
  }

  const cl = container.querySelector('#dash-class');
  if (!nc) {
    cl.innerHTML = `<div class="muted">${t('noClassDash')}</div>`;
  } else {
    const daysLeft = Math.floor((nc.when - new Date()) / 86400000);
    const rel = daysLeft <= 0 ? t('today') : daysLeft === 1 ? t('tomorrow') : t('daysLater', { n: num(daysLeft) });
    cl.innerHTML = `
      <div class="stat-num" style="font-size:21px">${weekdayLabel(nc.c.weekday)} — ${esc(nc.c.time)}</div>
      <div class="muted">${rel}${
      nc.c.note ? ' • <span dir="auto">' + esc(nc.c.note) + '</span>' : ''
    }</div>`;
  }

  container.querySelector('#go-review').addEventListener('click', () => navigate('vocabulary'));
  container.querySelector('#go-quiz').addEventListener('click', () => navigate('quiz'));
  container.querySelector('#go-ai').addEventListener('click', () => navigate('ai'));
}

function miniStat(ic, val, label) {
  return `
    <div class="card stat-card">
      <span class="stat-ico">${icon(ic, 22)}</span>
      <span class="stat-num">${val}</span>
      <span class="stat-label">${label}</span>
    </div>`;
}
