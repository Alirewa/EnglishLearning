// لایه دادهٔ سمت renderer: کل دیتابیس را در حافظه نگه می‌دارد و روی هر تغییر ذخیره می‌کند.
let db = null;

export async function loadDB() {
  db = await window.api.db.load();
  return db;
}

export function getDB() {
  return db;
}

// ذخیره با تأخیر کوتاه تا نوشتن‌های پیاپی ادغام شوند
let saveTimer = null;
export function save() {
  if (!db) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    window.api.db.save(JSON.parse(JSON.stringify(db)));
  }, 150);
}

// ---------- کمکی‌های عمومی ----------
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function todayKey(d = new Date()) {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

// ثبت فعالیت روز جاری و به‌روزرسانی استریک
export function touchActivity(kind) {
  const key = todayKey();
  const stats = db.stats;
  if (!stats.dailyActivity[key]) stats.dailyActivity[key] = {};
  stats.dailyActivity[key][kind] = (stats.dailyActivity[key][kind] || 0) + 1;

  // به‌روزرسانی استریک
  if (stats.lastActive !== key) {
    const yesterday = todayKey(new Date(Date.now() - 86400000));
    if (stats.lastActive === yesterday) stats.streak = (stats.streak || 0) + 1;
    else stats.streak = 1;
    stats.lastActive = key;
  }
  save();
}
