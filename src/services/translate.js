import { getDB } from '../data/store.js';

export async function translate(text, direction = 'en|fa') {
  const clean = (text || '').trim();
  if (!clean) return { ok: false, error: 'empty' };
  const db = getDB();
  const provider = (db.settings && db.settings.translator) || 'google';
  return window.api.translate(clean, direction, provider);
}

export async function dictionary(word) {
  const clean = (word || '').trim();
  if (!clean) return { ok: false, error: 'empty' };
  return window.api.dictionary(clean);
}
