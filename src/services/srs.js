// الگوریتم تکرار فاصله‌دار (نسخهٔ سادهٔ SM-2).
// grade: 'again' (بلد نبودم) | 'hard' (سخت) | 'good' (بلد بودم) | 'easy' (آسان)
import { todayKey } from '../data/store.js';

const DAY = 86400000;

export function newCardState() {
  return { interval: 0, ease: 2.5, reps: 0, due: todayKey() };
}

export function review(srs, grade) {
  const s = srs || newCardState();
  let { interval, ease, reps } = s;

  if (grade === 'again') {
    reps = 0;
    interval = 0; // امروز دوباره
    ease = Math.max(1.3, ease - 0.2);
  } else {
    reps += 1;
    if (grade === 'hard') {
      ease = Math.max(1.3, ease - 0.15);
      interval = interval <= 1 ? 1 : Math.round(interval * 1.2);
    } else if (grade === 'easy') {
      ease = ease + 0.15;
      interval = interval < 1 ? 3 : Math.round(interval * ease * 1.3);
    } else {
      // good
      if (reps === 1) interval = 1;
      else if (reps === 2) interval = 3;
      else interval = Math.round(interval * ease);
    }
  }

  const dueDate = new Date(Date.now() + Math.max(0, interval) * DAY);
  return { interval, ease, reps, due: todayKey(dueDate) };
}

export function isDue(srs) {
  if (!srs || !srs.due) return true;
  return srs.due <= todayKey();
}

// آیا کارت «یادگرفته‌شده» محسوب می‌شود؟ (فاصلهٔ مرور ۷ روز یا بیشتر)
export function isLearned(srs) {
  return !!srs && srs.interval >= 7;
}
