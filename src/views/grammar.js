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
    const res = await fetch('data/grammar-topics.json');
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

function getEntry(id) {
  const db = getDB();
  let entry = db.grammar.find((g) => g.id === id);
  if (!entry) {
    const tp = topics.find((x) => x.id === id);
    entry = { id, topic: tp ? tp.topic : id, fa: tp ? tp.fa : '', notes: '', examples: [], exercises: [] };
    db.grammar.push(entry);
  }
  return entry;
}

function renderList() {
  const db = getDB();
  container.innerHTML = `
    <div class="section-head">
      <h2>${t('grammarTopics')}</h2>
      <span class="muted">${t('clickToAddContent')}</span>
    </div>
    <div class="grid cols-2" id="topic-grid"></div>`;

  const grid = container.querySelector('#topic-grid');
  grid.innerHTML = topics
    .map((tp) => {
      const e = db.grammar.find((g) => g.id === tp.id);
      const count = e ? (e.notes ? 1 : 0) + (e.examples?.length || 0) + (e.exercises?.length || 0) : 0;
      return `
        <div class="card" style="cursor:pointer" data-id="${tp.id}">
          <h3 style="margin-bottom:6px" class="ltr">${esc(tp.topic)}</h3>
          <div class="muted">${esc(tp.fa || '')}</div>
          <div class="mt">
            <span class="tag">${
              count ? t('contentCount', { n: num(count) }) : t('emptyClickToAdd')
            }</span>
          </div>
        </div>`;
    })
    .join('');

  grid.querySelectorAll('[data-id]').forEach((c) =>
    c.addEventListener('click', () => {
      openId = c.dataset.id;
      renderDetail(openId);
    })
  );
}

function renderDetail(id) {
  const entry = getEntry(id);
  container.innerHTML = `
    <div class="section-head">
      <h2 class="ltr">${esc(entry.topic)} <span class="muted">${esc(entry.fa || '')}</span></h2>
      <button class="btn ghost" id="back">${icon('arrowLeft', 16)} ${t('back')}</button>
    </div>

    <div class="card">
      <h3>${t('explanationRule')}</h3>
      <textarea id="g-notes" placeholder="${t('writeRulePlaceholder')}">${esc(entry.notes || '')}</textarea>
      <div class="btn-row mt"><button class="btn primary sm" id="save-notes">${t('saveExplanation')}</button></div>
    </div>

    <div class="card mt">
      <h3>${t('examples')}</h3>
      <div class="row">
        <input type="text" id="ex-in" class="ltr" placeholder="${t('exampleInputPlaceholder')}" />
        <button class="btn primary" id="ex-add" style="flex:none">${t('addExample')}</button>
      </div>
      <div class="list mt" id="ex-list"></div>
    </div>

    <div class="card mt">
      <h3>${t('exercises')}</h3>
      <div class="field"><input type="text" id="q-in" placeholder="${t('questionPlaceholder')}" /></div>
      <div class="row">
        <input type="text" id="a-in" class="ltr" placeholder="${t('correctAnswerPlaceholder')}" />
        <button class="btn primary" id="q-add" style="flex:none">${t('addExercise')}</button>
      </div>
      <div class="list mt" id="q-list"></div>
    </div>`;

  container.querySelector('#back').addEventListener('click', () => {
    openId = null;
    renderList();
  });
  container.querySelector('#save-notes').addEventListener('click', () => {
    entry.notes = container.querySelector('#g-notes').value;
    save();
    toast(t('saved'), 'ok');
  });

  const exIn = container.querySelector('#ex-in');
  container.querySelector('#ex-add').addEventListener('click', () => {
    const v = exIn.value.trim();
    if (!v) return;
    entry.examples.push(v);
    exIn.value = '';
    save();
    drawExamples();
  });

  const qIn = container.querySelector('#q-in');
  const aIn = container.querySelector('#a-in');
  container.querySelector('#q-add').addEventListener('click', () => {
    const q = qIn.value.trim();
    if (!q) return;
    entry.exercises.push({ q, a: aIn.value.trim() });
    qIn.value = '';
    aIn.value = '';
    save();
    drawExercises();
  });

  drawExamples();
  drawExercises();

  function drawExamples() {
    const list = container.querySelector('#ex-list');
    if (!entry.examples.length) {
      list.innerHTML = `<div class="muted">${t('noExamplesYet')}</div>`;
      return;
    }
    list.innerHTML = entry.examples
      .map(
        (ex, i) => `
        <div class="list-item">
          <div class="li-en" style="font-weight:400">${esc(ex)}</div>
          <div class="li-actions">
            <button class="btn sm ghost icon-only" data-say="${i}">${icon('volume', 16)}</button>
            <button class="btn sm ghost icon-only" data-del="${i}">${icon('trash', 16)}</button>
          </div>
        </div>`
      )
      .join('');
    list.querySelectorAll('[data-say]').forEach((b) =>
      b.addEventListener('click', () => speak(entry.examples[b.dataset.say]))
    );
    list.querySelectorAll('[data-del]').forEach((b) =>
      b.addEventListener('click', () => {
        entry.examples.splice(Number(b.dataset.del), 1);
        save();
        drawExamples();
      })
    );
  }

  function drawExercises() {
    const list = container.querySelector('#q-list');
    if (!entry.exercises.length) {
      list.innerHTML = `<div class="muted">${t('noExercisesYet')}</div>`;
      return;
    }
    list.innerHTML = entry.exercises
      .map(
        (x, i) => `
        <div class="list-item">
          <div class="li-main">
            <div>${esc(x.q)}</div>
            <div class="li-fa ltr">${t('answerColon')}${esc(x.a || '—')}</div>
          </div>
          <div class="li-actions">
            <button class="btn sm ghost icon-only" data-del="${i}">${icon('trash', 16)}</button>
          </div>
        </div>`
      )
      .join('');
    list.querySelectorAll('[data-del]').forEach((b) =>
      b.addEventListener('click', () => {
        entry.exercises.splice(Number(b.dataset.del), 1);
        save();
        drawExercises();
      })
    );
  }
}
