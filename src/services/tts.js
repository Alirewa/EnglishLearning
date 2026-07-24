// تلفظ با موتور صدای ویندوز از طریق Web Speech API (آفلاین و رایگان).
import { getDB } from '../data/store.js';

let voices = [];

function refreshVoices() {
  voices = window.speechSynthesis.getVoices();
}
refreshVoices();
if (typeof window.speechSynthesis !== 'undefined') {
  window.speechSynthesis.onvoiceschanged = refreshVoices;
}

export function getEnglishVoices() {
  if (!voices.length) refreshVoices();
  return voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
}

export function speak(text, lang = 'en-US') {
  if (!text || typeof window.speechSynthesis === 'undefined') return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  const db = getDB();
  const rate = (db && db.settings && db.settings.ttsRate) || 0.9;
  u.rate = rate;

  const wanted = db && db.settings && db.settings.voice;
  if (wanted) {
    const v = voices.find((x) => x.name === wanted);
    if (v) u.voice = v;
  }
  if (!u.voice) {
    const en = getEnglishVoices();
    if (en.length) u.voice = en[0];
  }
  window.speechSynthesis.speak(u);
}
