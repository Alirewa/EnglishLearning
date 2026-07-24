// کمکی‌های عمومی رابط کاربری
export function toast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast show ' + type;
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.className = 'toast ' + type), 2400);
}

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function confirmDialog(message) {
  return window.confirm(message);
}

// ---------- پیش‌نویس فرم‌ها (حفظ ورودی‌های ذخیره‌نشده بین صفحات) ----------
const DRAFT_PREFIX = 'ehub:draft:';

export function getDraft(key) {
  try {
    return localStorage.getItem(DRAFT_PREFIX + key) || '';
  } catch (e) {
    return '';
  }
}
export function setDraft(key, val) {
  try {
    if (val) localStorage.setItem(DRAFT_PREFIX + key, val);
    else localStorage.removeItem(DRAFT_PREFIX + key);
  } catch (e) {}
}
export function clearDraft(...keys) {
  keys.forEach((k) => {
    try {
      localStorage.removeItem(DRAFT_PREFIX + k);
    } catch (e) {}
  });
}

// اتصال یک input/textarea به پیش‌نویس: هنگام رندر بازیابی و هنگام تایپ ذخیره می‌شود
export function bindDraft(el, key) {
  if (!el) return;
  const saved = getDraft(key);
  if (saved && !el.value) el.value = saved;
  el.addEventListener('input', () => setDraft(key, el.value));
}
