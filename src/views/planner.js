import { getDB, save, uid, todayKey, touchActivity } from '../data/store.js';
import { toast, esc, bindDraft, clearDraft } from '../util.js';
import { t, num, WEEKDAYS, weekdayLabel } from '../i18n.js';
import { icon } from '../icons.js';
import { refreshStreakChip } from '../app.js';

let container = null;
let openClassId = null;
let selectedDate = null;

export function render(el) {
  container = el;
  openClassId = null;
  draw();
}

function ensureNotes(db) {
  if (!db.classNotes || typeof db.classNotes !== 'object') db.classNotes = {};
}

function draw() {
  const db = getDB();
  ensureNotes(db);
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
          <div><label>${t('note')}</label><input type="text" id="cls-note" dir="auto" placeholder="${t(
    'classNotePlaceholder'
  )}" /></div>
        </div>
        <div class="btn-row mt"><button class="btn primary" id="cls-add">${t('addClass')}</button></div>
        <div class="divider"></div>
        <div class="list" id="cls-list"></div>
      </div>
    </div>`;

  const taskIn = container.querySelector('#task-in');
  bindDraft(taskIn, 'planner.task');
  bindDraft(container.querySelector('#cls-note'), 'planner.clsnote');
  container.querySelector('#task-add').addEventListener('click', () => {
    const v = taskIn.value.trim();
    if (!v) return;
    db.planner.dailyTasks.push({ id: uid(), label: v });
    taskIn.value = '';
    clearDraft('planner.task');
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
          <span class="task-label" dir="auto">${esc(tk.label)}</span>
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
    clearDraft('planner.clsnote');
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
      .map((c) => {
        const count = Object.keys(db.classNotes[c.id] || {}).length;
        return `
        <div class="list-item">
          <div class="li-main">
            <div class="li-en" style="font-weight:700">${weekdayLabel(c.weekday)} — ${esc(c.time)}</div>
            ${c.note ? `<div class="li-fa" dir="auto">${esc(c.note)}</div>` : ''}
          </div>
          <div class="li-actions">
            <button class="btn sm ghost" data-notes="${c.id}">${icon('grammar', 15)} ${t('takeNotes')}${
          count ? ` (${num(count)})` : ''
        }</button>
            <button class="btn sm ghost icon-only" data-del="${c.id}">${icon('trash', 16)}</button>
          </div>
        </div>`;
      })
      .join('');
    list.querySelectorAll('[data-notes]').forEach((b) =>
      b.addEventListener('click', () => {
        openClassId = b.dataset.notes;
        selectedDate = todayKey();
        renderClassNotes();
      })
    );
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

// ---------------- یادداشت جلسات یک کلاس ----------------
function renderClassNotes() {
  const db = getDB();
  ensureNotes(db);
  const cls = db.classes.find((c) => c.id === openClassId);
  if (!cls) {
    openClassId = null;
    return draw();
  }
  if (!db.classNotes[cls.id]) db.classNotes[cls.id] = {};
  const notes = db.classNotes[cls.id];
  const today = todayKey();
  if (!selectedDate) selectedDate = today;

  container.innerHTML = `
    <div class="section-head">
      <h2>${icon('grammar', 18)} ${t('classNotesTitle')}</h2>
      <button class="btn ghost" id="back">${icon('arrowLeft', 16)} ${t('back')}</button>
    </div>

    <div class="gr-hero" style="margin-bottom:16px">
      <div>
        <div class="gr-title-en" style="font-size:20px">${weekdayLabel(cls.weekday)} — ${esc(cls.time)}</div>
        ${cls.note ? `<div class="gr-title-fa">${esc(cls.note)}</div>` : ''}
      </div>
      <span class="level-badge basic">${icon('calendar', 14)} ${t('weeklyClasses')}</span>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <h3>${icon('grammar', 18)} ${t('noteForSession')}</h3>
        <div class="field">
          <label>${t('sessionDate')}</label>
          <input type="date" id="sn-date" value="${selectedDate}" />
        </div>
        <textarea id="sn-text" dir="auto" style="min-height:220px" placeholder="${t('sessionPlaceholder')}">${esc(
    notes[selectedDate] || ''
  )}</textarea>
        <div class="btn-row mt">
          <button class="btn primary" id="sn-save">${t('saveSession')}</button>
          <button class="btn ghost" id="sn-new">${icon('plus', 16)} ${t('newSession')}</button>
        </div>
      </div>

      <div class="card">
        <h3>${icon('calendar', 18)} ${t('pastSessions')}</h3>
        <div class="list" id="sn-list"></div>
      </div>
    </div>`;

  const dateInput = container.querySelector('#sn-date');
  const textInput = container.querySelector('#sn-text');

  container.querySelector('#back').addEventListener('click', () => {
    openClassId = null;
    draw();
  });

  dateInput.addEventListener('change', () => {
    selectedDate = dateInput.value || today;
    textInput.value = notes[selectedDate] || '';
  });

  // ذخیرهٔ خودکار حین تایپ تا یادداشت جلسه هرگز از دست نرود
  textInput.addEventListener('input', () => {
    const d = dateInput.value || today;
    const txt = textInput.value;
    if (txt.trim()) notes[d] = txt;
    else delete notes[d];
    save();
  });

  container.querySelector('#sn-new').addEventListener('click', () => {
    selectedDate = today;
    dateInput.value = today;
    textInput.value = notes[today] || '';
    textInput.focus();
  });

  container.querySelector('#sn-save').addEventListener('click', () => {
    const d = dateInput.value || today;
    const txt = textInput.value.trim();
    if (!txt) {
      delete notes[d];
    } else {
      notes[d] = txt;
      touchActivity('classnote');
      refreshStreakChip();
    }
    save();
    toast(t('sessionSaved'), 'ok');
    drawSessions();
  });

  function drawSessions() {
    const list = container.querySelector('#sn-list');
    const dates = Object.keys(notes).sort((a, b) => b.localeCompare(a));
    if (!dates.length) {
      list.innerHTML = `<div class="muted">${t('noSessions')}</div>`;
      return;
    }
    list.innerHTML = dates
      .map((d) => {
        const wd = weekdayLabel(new Date(d + 'T00:00:00').getDay());
        const preview = notes[d].length > 80 ? notes[d].slice(0, 80) + '…' : notes[d];
        return `
        <div class="session-note" data-d="${d}" style="cursor:pointer">
          <div class="sn-date">
            <span>${icon('calendar', 14)} ${esc(d)} · ${wd} ${
          d === today ? `<span class="today-badge">${t('today')}</span>` : ''
        }</span>
            <button class="btn sm ghost icon-only" data-del="${d}">${icon('trash', 15)}</button>
          </div>
          <div class="sn-text" dir="auto">${esc(preview)}</div>
        </div>`;
      })
      .join('');

    list.querySelectorAll('.session-note').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-del]')) return;
        selectedDate = row.dataset.d;
        dateInput.value = selectedDate;
        textInput.value = notes[selectedDate] || '';
        textInput.focus();
      });
    });
    list.querySelectorAll('[data-del]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!window.confirm(t('deleteSessionConfirm'))) return;
        delete notes[b.dataset.del];
        save();
        drawSessions();
      })
    );
  }

  drawSessions();
}
