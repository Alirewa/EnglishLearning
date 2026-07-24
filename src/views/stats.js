import { getDB, todayKey } from '../data/store.js';
import { t, num, getLang } from '../i18n.js';
import { icon } from '../icons.js';
import { isLearned } from '../services/srs.js';

let container = null;

export function render(el) {
  container = el;
  const db = getDB();

  const totalWords = db.words.length;
  const learned = db.words.filter((w) => isLearned(w.srs)).length;
  const streak = (db.stats && db.stats.streak) || 0;

  let qScore = 0;
  let qTotal = 0;
  db.quizzes.forEach((q) => {
    qScore += q.score;
    qTotal += q.total;
  });
  const accuracy = qTotal ? Math.round((qScore / qTotal) * 100) : 0;

  const enLabels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const faLabels = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'];
  const labels = getLang() === 'fa' ? faLabels : enLabels;

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = todayKey(d);
    const act = db.stats.dailyActivity[key] || {};
    const count = Object.values(act).reduce((a, b) => a + b, 0);
    days.push({ count, label: labels[d.getDay()] });
  }
  const max = Math.max(1, ...days.map((d) => d.count));

  container.innerHTML = `
    <div class="section-head"><h2>${t('stats')}</h2></div>
    <div class="grid cols-4">
      ${statCard('book', totalWords, t('totalWords'))}
      ${statCard('check', learned, t('learnedWords'))}
      ${statCard('flame', streak, t('streakDays'))}
      ${statCard('target', accuracy + '%', t('quizAccuracy'))}
    </div>
    <div class="card mt">
      <h3>${t('activity7days')}</h3>
      <div class="bars">
        ${days
          .map(
            (d) => `
          <div class="bar-col">
            <div class="bar" style="height:${(d.count / max) * 100}%"></div>
            <div class="bar-label">${d.label}</div>
            <div class="bar-label">${num(d.count)}</div>
          </div>`
          )
          .join('')}
      </div>
    </div>
    <div class="card mt">
      <h3>${t('quizSummary')}</h3>
      <p class="muted">${t('quizzesDone', { n: num(db.quizzes.length) })}</p>
    </div>`;
}

function statCard(ic, val, label) {
  return `
    <div class="card stat-card">
      <span class="stat-ico">${icon(ic, 22)}</span>
      <span class="stat-num">${typeof val === 'number' ? num(val) : val}</span>
      <span class="stat-label">${label}</span>
    </div>`;
}
