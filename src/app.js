import { loadDB, getDB, save } from './data/store.js';
import { ROUTES, navigate, currentRoute } from './router.js';
import { setLang, t, num } from './i18n.js';
import { icon } from './icons.js';

const ZOOM = { small: 0.9, medium: 1.0, large: 1.12 };

function buildNav() {
  const nav = document.getElementById('nav');
  nav.innerHTML = '';
  ROUTES.forEach((r) => {
    const btn = document.createElement('button');
    btn.className = 'nav-item';
    btn.dataset.route = r.id;
    btn.title = t(r.id);
    btn.innerHTML = `<span class="nav-ico">${icon(r.icon, 20)}</span><span>${t(r.id)}</span>`;
    btn.addEventListener('click', () => navigate(r.id));
    nav.appendChild(btn);
  });
}

function buildTopbar() {
  const bar = document.getElementById('topbar-actions');
  bar.innerHTML = `
    <button class="icon-btn" id="theme-toggle" title="${t('theme')}"></button>
    <button class="icon-btn" id="fs-toggle" title="${t('toggleFullscreen')}">${icon('maximize', 18)}</button>
    <button class="icon-btn" id="win-min" title="${t('minimize')}">${icon('minus', 18)}</button>
    <button class="icon-btn danger-hover" id="win-close" title="${t('exit')}">${icon('x', 18)}</button>`;

  updateThemeIcon();
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const db = getDB();
    db.settings.theme = db.settings.theme === 'dark' ? 'light' : 'dark';
    applyAppearance();
    updateThemeIcon();
    save();
  });
  document.getElementById('fs-toggle').addEventListener('click', () => window.api.win.toggleFullscreen());
  document.getElementById('win-min').addEventListener('click', () => window.api.win.minimize());
  document.getElementById('win-close').addEventListener('click', () => window.api.win.close());
}

function updateThemeIcon() {
  const db = getDB();
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.innerHTML = icon(db.settings.theme === 'dark' ? 'sun' : 'moon', 18);
}

// اعمال ظاهر: تم، رنگ تاکیدی، اندازهٔ فونت (زوم)، زبان و جهت
export function applyAppearance() {
  const db = getDB();
  const s = db.settings;
  const root = document.documentElement;
  root.dataset.theme = s.theme || 'dark';
  root.dataset.font = s.font || 'vazirmatn';
  root.style.setProperty('--accent-h', s.accentHue != null ? s.accentHue : 246);
  window.api.win.setZoom(ZOOM[s.fontSize] || 1.0);
  setLang(s.lang || 'en');
}

export function refreshStreakChip() {
  const db = getDB();
  const chip = document.getElementById('streak-chip');
  if (chip)
    chip.innerHTML = `${icon('flame', 16)} <b>${num((db.stats && db.stats.streak) || 0)}</b> <span>${t(
      'streak'
    )}</span>`;
}

const GITHUB_URL = 'https://github.com/Alirewa/EnglishLearning';
function buildFooter() {
  const footer = document.querySelector('.sidebar-footer');
  footer.innerHTML = `
    <span id="streak-chip" class="streak-chip"></span>
    <button id="github-support" class="nav-item" style="margin-top:8px" title="${t('starOnGithub')}">
      <span class="nav-ico">${icon('github', 20)}</span><span>${t('supportDeveloper')}</span>
    </button>`;
  refreshStreakChip();
  document
    .getElementById('github-support')
    .addEventListener('click', () => window.api.app.openExternal(GITHUB_URL));
}

// بازسازی کامل رابط پس از تغییر زبان/تنظیمات
export function rerenderShell() {
  buildNav();
  buildTopbar();
  buildFooter();
  navigate(currentRoute());
}

async function init() {
  await loadDB();
  applyAppearance();
  // همگام‌سازی وضعیت اجرا هنگام استارتاپ ویندوز
  try {
    const real = await window.api.app.getLoginItem();
    getDB().settings.startAtLogin = real;
  } catch (e) {}
  buildNav();
  buildTopbar();
  buildFooter();
  navigate('vocabulary');
}

init();
