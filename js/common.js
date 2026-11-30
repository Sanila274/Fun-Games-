// Shared helpers for the games.
export const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const rid = () => Math.random().toString(36).slice(2, 9);

export const TEAM_COLORS = ['#ff6b6b', '#4dabf7', '#40c057', '#f59f00'];
export const TEAM_EMOJI = ['🔴', '🔵', '🟢', '🟡'];
export const TEAM_LETTERS = ['A', 'B', 'C', 'D'];

/** A countdown that every phone shows in sync. end and total are in ms. */
export function timerHtml(end, total) {
  if (!end) return '';
  return `<div class="timer-wrap"><span class="timer-ico">⏱️</span><span class="timer" data-end="${end}" data-total="${total}"></span><div class="timer-bar"><i></i></div></div>`;
}

/** Make a flash (big pop-up shown once on every phone). */
export function flash(g, now, kind, data = {}) {
  g.flash = { id: rid(), t: now, kind, ...data };
}

/** Put answers into the blanks of a {en, zh, py} card, keeping pinyin aligned. */
const HAN = /\p{Script=Han}/u;
export function fillBlanks(card, answers) {
  const strip = (s) => s.replace(/[.。！!？?]+$/u, '');
  const enParts = card.en.split('____');
  let en = enParts[0];
  answers.forEach((a, i) => { en += '«' + strip(a.en) + '»' + (enParts[i + 1] ?? ''); });
  const zhParts = card.zh.split('____');
  const syl = (card.py || '').split(' ');
  let si = 0;
  const take = (s) => { const n = [...s].filter((c) => HAN.test(c)).length; const out = syl.slice(si, si + n); si += n; return out; };
  let zh = zhParts[0];
  let py = take(zhParts[0]);
  answers.forEach((a, i) => {
    const az = strip(a.zh);
    const ap = (a.py || '').split(' ').slice(0, [...az].filter((c) => HAN.test(c)).length);
    zh += '「' + az + '」' + (zhParts[i + 1] ?? '');
    py = py.concat(ap, take(zhParts[i + 1] ?? ''));
  });
  return { en, zh, py: py.join(' ') };
}
