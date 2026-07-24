import { getDB, save, uid, todayKey, touchActivity } from '../data/store.js';
import { toast, esc } from '../util.js';
import { t, num, WEEKDAYS, weekdayLabel } from '../i18n.js';
import { icon } from '../icons.js';
import { refreshStreakChip } from '../app.js';

let container = null;

export function render(el) {
  container = el;
  draw();
}

function draw() {
  const db = getDB();
  const key = todayKey();

  container.innerHTML = `
    <div class="section-head"><h2>${t('planner')}</h2></div>
    <div class="grid cols-2">
      <div class="card">
        <h3>${icon('check', 18)} ${t('todayTasks')}</h3>
        <div class="row" style="margin-bottom:14px">
          <input type="text" id="task-in" placeholder="${t('taskPlaceholder')}" />
          <button class="btn primary" id="task-add" style="flex:none">${t('add')}</button>
        </div>
        <div class="list" id="task-list"></div>
      </div>

      <div class="card">
        <h3>${icon('calendar', 18)} ${t('weeklyClasses')}</h3>
        <div class="field">
          <label>${t('weekday')}</label>
          <select id="cls-day">
            ${WEEKDAYS.map((d) => `<option value="${d.v}">${weekdayLabel(d.v)}</option>`).join('')}
          </select>
        </div>
        <div class="row">
          <div><label>${t('time')}</label><input type="time" id="cls-time" value="18:00" /></div>
          <div><label>${t('note')}</label><input type="text" id="cls-note" placeholder="${t(
    'classNotePlaceholder'
  )}" /></div>
        </div>
        <div class="btn-row mt"><button class="btn primary" id="cls-add">${t('addClass')}</button></div>
        <div class="divider"></div>
        <div class="list" id="cls-list"></div>
      </div>
    </div>`;

  const taskIn = container.querySelector('#task-in');
  container.querySelector('#task-add').addEventListener('click', () => {
    const v = taskIn.value.trim();
    if (!v) return;
    db.planner.dailyTasks.push({ id: uid(), label: v });
    taskIn.value = '';
    save();
    drawTasks();
  });

  function drawTasks() {
    const list = container.querySelector('#task-list');
    const doneNow = db.planner.completions[key] || [];
    if (!db.planner.dailyTasks.length) {
      list.innerHTML = `<div class="muted">${t('noTaskDefined')}</div>`;
      return;
    }
    list.innerHTML = db.planner.dailyTasks
      .map((tk) => {
        const checked = doneNow.includes(tk.id);
        return `
        <label class="task-check ${checked ? 'done' : ''}" data-id="${tk.id}">
          <input type="checkbox" ${checked ? 'checked' : ''} />
          <span class="task-label">${esc(tk.label)}</span>
          <button class="btn sm ghost icon-only" data-del="${tk.id}">${icon('trash', 15)}</button>
        </label>`;
      })
      .join('');

    list.querySelectorAll('.task-check').forEach((row) => {
      const id = row.dataset.id;
      row.querySelector('input').addEventListener('change', (e) => {
        e.stopPropagation();
        toggleTask(id);
      });
      row.querySelector('[data-del]').addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        db.planner.dailyTasks = db.planner.dailyTasks.filter((x) => x.id !== id);
        save();
        drawTasks();
      });
    });
  }

  function toggleTask(id) {
    if (!db.planner.completions[key]) db.planner.completions[key] = [];
    const arr = db.planner.completions[key];
    const i = arr.indexOf(id);
    if (i >= 0) arr.splice(i, 1);
    else {
      arr.push(id);
      touchActivity('task');
      refreshStreakChip();
    }
    save();
    drawTasks();
  }

  container.querySelector('#cls-add').addEventListener('click', () => {
    const weekday = Number(container.querySelector('#cls-day').value);
    const time = container.querySelector('#cls-time').value;
    const note = container.querySelector('#cls-note').value.trim();
    db.classes.push({ id: uid(), weekday, time, note });
    save();
    container.querySelector('#cls-note').value = '';
    toast(t('classAdded'), 'ok');
    drawClasses();
  });

  function drawClasses() {
    const list = container.querySelector('#cls-list');
    if (!db.classes.length) {
      list.innerHTML = `<div class="muted">${t('noClassYet')}</div>`;
      return;
    }
    const sorted = db.classes.slice().sort((a, b) => a.weekday - b.weekday || a.time.localeCompare(b.time));
    list.innerHTML = sorted
      .map(
        (c) => `
        <div class="list-item">
          <div class="li-main">
            <div class="li-en" style="font-weight:700">${weekdayLabel(c.weekday)} — ${esc(c.time)}</div>
            ${c.note ? `<div class="li-fa">${esc(c.note)}</div>` : ''}
          </div>
          <div class="li-actions">
            <button class="btn sm ghost icon-only" data-del="${c.id}">${icon('trash', 16)}</button>
          </div>
        </div>`
      )
      .join('');
    list.querySelectorAll('[data-del]').forEach((b) =>
      b.addEventListener('click', () => {
        db.classes = db.classes.filter((x) => x.id !== b.dataset.del);
        save();
        drawClasses();
      })
    );
  }

  drawTasks();
  drawClasses();
}
