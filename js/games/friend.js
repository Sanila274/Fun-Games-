// Know Your Friend: one friend (the Star) picks a question about themselves and answers it in secret.
// Everyone else locks in a guess on their phone, then the answer is revealed on every phone.
// Question types: T this-or-that (+ Both, Neither), M several answers, N yes/no, Y belief scale, B typed answer.
import { DATA } from '../data.js';
import { T, B, Bs, esc, plain, tx } from '../ui.js';
import { shuffle, timerHtml, flash } from '../common.js';

const D = DATA.friend;
const Q = D.questions;
const L = D.lines;
const MAX_TEXT = 80;

const star = (g) => g.order[g.qn % g.order.length];
const guessers = (g) => g.pids.filter((p) => p !== star(g));
const qOf = (g) => (g.cur && g.cur.id != null ? Q[g.cur.id] : null);
const typeOf = (g) => (g.cur ? (g.cur.custom != null ? 'B' : Q[g.cur.id].t) : null);
const cleanText = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
const same = (a, b) => a.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') === b.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** The answer options of a question (empty for typed answers). */
function options(g) { return optsOf(qOf(g)); }

function optsOf(q) {
  if (!q) return [];
  if (q.t === 'T') return [...q.o, ...D.sets.T];
  if (q.t === 'M') return q.o;
  if (q.t === 'N' || q.t === 'Y') return D.sets[q.t];
  return [];
}

function pool(style) {
  return Q.map((q, i) => ({ q, i })).filter(({ q }) => style === 'mix' || q.d === style).map(({ i }) => i);
}

function drawChoices(rs) {
  const g = rs.g;
  const out = [];
  while (out.length < 3) {
    if (!g.deck.length) g.deck = shuffle(pool(rs.settings.style).filter((i) => !out.includes(i)));
    if (!g.deck.length) break;
    out.push(g.deck.pop());
  }
  g.choices = out;
}

function setupPick(rs) {
  const g = rs.g;
  g.phase = 'pick';
  g.cur = null;
  g.ans = null;
  g.guess = {};
  g.right = {};
  g.end = null;
  drawChoices(rs);
}

function startAnswer(rs, now, cur) {
  const g = rs.g;
  g.cur = cur;
  g.phase = 'answer';
  g.end = rs.settings.timer ? now + rs.settings.timer * 1000 : null;
}

function allIn(g) { return g.ans && guessers(g).every((p) => g.guess[p]); }

function reveal(rs, now) {
  const g = rs.g;
  g.phase = 'reveal';
  g.end = null;
  g.right = {};
  const typed = typeOf(g) === 'B';
  guessers(g).forEach((p) => {
    const x = g.guess[p];
    if (!x) return;
    if (typed) g.right[p] = same(x.text, g.ans.text);
    else if (x.i != null && g.ans.i != null) g.right[p] = x.i === g.ans.i;
    else g.right[p] = !!(x.note && g.ans.note && same(x.note, g.ans.note));
  });
  flash(g, now, 'reveal', { big: true });
}

/** Count the points for the question that was just revealed, then move on. */
function finish(rs, now) {
  const g = rs.g;
  const s = star(g);
  g.gains = {};
  guessers(g).forEach((p) => {
    if (!g.guess[p]) return;
    g.asked[s] += 1;
    if (!g.right[p]) return;
    g.scores[p] += 1;
    g.gains[p] = 1;
    g.hits[s] += 1;
    g.know[p][s] = (g.know[p][s] || 0) + 1;
  });
  g.qn += 1;
  g.round = g.qn + 1;
  if (g.qn >= g.total) {
    g.phase = 'over';
    g.end = null;
    flash(g, now, 'over', { big: true });
  } else setupPick(rs);
}

function newGame(rs) {
  const s = rs.settings;
  const pids = rs.players.map((p) => p.id);
  const g = { pids, order: shuffle(pids.slice()), qn: 0, round: 1, scores: {}, hits: {}, asked: {}, know: {}, deck: [], gains: {} };
  g.total = s.turns * pids.length;
  pids.forEach((p) => { g.scores[p] = 0; g.hits[p] = 0; g.asked[p] = 0; g.know[p] = {}; });
  rs.g = g;
  setupPick(rs);
  return g;
}

export default {
  meta: { id: 'friend', emoji: '🫂', color: '#d6336c', min: 2, max: 20, maxPlus: true, minutes: 15 },
  settings: [
    { key: 'players', label: 'sPlayers', kind: 'stepper', min: 2, max: 20 },
    { key: 'style', label: 'f_style', note: 'n_style', kind: 'choice', options: [{ v: 'light', label: 'f_light' }, { v: 'mix', label: 'f_mix' }, { v: 'deep', label: 'f_deep' }] },
    { key: 'turns', label: 'f_turns', kind: 'choice', options: [{ v: 1 }, { v: 2 }, { v: 3 }, { v: 5 }] },
    { key: 'timer', label: 'f_timer', note: 'n_timer', kind: 'choice', options: [{ v: 0, sec: 0 }, { v: 30, sec: 30 }, { v: 60, sec: 60 }, { v: 120, sec: 120 }] },
  ],
  defaults: () => ({ players: 6, style: 'mix', turns: 2, timer: 0 }),

  start(rs) { return newGame(rs); },

  act(rs, a) {
    const g = rs.g;
    const { type, from, d, now } = a;
    if (!g.pids.includes(from) && !a.isHost) return false;
    const isStar = from === star(g);
    const boss = isStar || a.isHost;
    switch (type) {
      case 'pickq': {
        if (g.phase !== 'pick' || !isStar) return false;
        const id = g.choices[d.k | 0];
        if (id == null) return false;
        startAnswer(rs, now, { id });
        return true;
      }
      case 'reroll':
        if (g.phase !== 'pick' || !isStar) return false;
        drawChoices(rs);
        return true;
      case 'custom': {
        const text = cleanText(d.text);
        if (g.phase !== 'pick' || !isStar || !text) return false;
        startAnswer(rs, now, { custom: text });
        return true;
      }
      case 'answer':
      case 'guess': {
        if (g.phase !== 'answer' || !g.pids.includes(from)) return false;
        if ((type === 'answer') !== isStar) return false;
        let x;
        if (typeOf(g) === 'B') {
          const text = cleanText(d.text);
          if (!text) return false;
          x = { text };
        } else {
          // pick an answer, type a note, or both
          const i = Number.isInteger(d.i) ? d.i : -1;
          const note = cleanText(d.text);
          if (i >= options(g).length) return false;
          if (i < 0 && !note) return false;
          x = {};
          if (i >= 0) x.i = i;
          if (note) x.note = note;
        }
        if (isStar) g.ans = x; else g.guess[from] = x;
        if (allIn(g)) reveal(rs, now);
        return true;
      }
      case 'change':
        if (g.phase !== 'answer') return false;
        if (isStar) g.ans = null; else delete g.guess[from];
        return true;
      case 'reveal':
        if (g.phase !== 'answer' || !boss || !g.ans) return false;
        reveal(rs, now);
        return true;
      case 'mark':
        if (g.phase !== 'reveal' || !boss || !canMark(g, d.pid)) return false;
        g.right[d.pid] = !g.right[d.pid];
        return true;
      case 'next':
        if (g.phase !== 'reveal' || !boss) return false;
        finish(rs, now);
        return true;
      case 'again':
        if (g.phase !== 'over' || !a.isHost) return false;
        newGame(rs);
        return true;
      default:
        return false;
    }
  },

  tick(rs, now) {
    const g = rs.g;
    if (g.phase !== 'answer' || !g.end || now < g.end || !g.ans) return false;
    reveal(rs, now);
    return true;
  },

  scoreboard(rs) {
    const g = rs.g;
    return g.pids.map((id) => {
      const p = rs.players.find((x) => x.id === id) || { name: '?', av: '👤', color: '#999' };
      return { label: `${p.av} ${esc(p.name)}`, pts: g.scores[id], color: p.color };
    }).sort((a, b) => b.pts - a.pts);
  },

  flash(f, v) {
    const g = v.g;
    if (f.kind === 'over') return `<div class="fl-emoji">🫂</div><div class="fl-title">${T('f_over')}</div>`;
    if (f.kind === 'reveal' && g.ans) {
      const s = star(g);
      return `<div class="fl-emoji">🥁</div><div class="fl-title">${T('f_answerWas', { name: v.player(s).name })}</div><div class="kf-flash-ans">${answerHtml(g, g.ans)}</div>`;
    }
    return '';
  },

  view(v) {
    const { g, me } = v;
    let html = `<div class="g-top"><span class="pill">🫂 ${T('f_q', { n: Math.min(g.qn + 1, g.total), total: g.total })}</span><span class="pill">⭐ ${g.scores[me] ?? 0} ${T('pts')}</span></div>`;
    if (g.phase === 'over') return html + overView(v);
    if (g.phase === 'pick') return html + pickView(v);
    html += questionCard(v);
    html += g.phase === 'answer' ? answerView(v) : revealView(v);
    return html;
  },
};

/** The Star can mark a guess right by hand when it can't be checked automatically. */
function canMark(g, p) {
  const x = g.guess[p];
  if (!x) return false;
  return typeOf(g) === 'B' || x.i == null || g.ans.i == null;
}

/** A chosen answer: a bilingual option and/or the typed note, or the typed text. */
function answerHtml(g, x) {
  if (!x) return '';
  if (x.text != null) return `<span class="kf-typed">“${esc(x.text)}”</span>`;
  const o = x.i != null ? options(g)[x.i] : null;
  return (o ? `<span class="kf-opt">${B(o)}</span>` : '') + (x.note ? `<span class="kf-note">📝 “${esc(x.note)}”</span>` : '');
}

function qText(g) {
  if (g.cur.custom != null) return `<span class="kf-custom">${esc(g.cur.custom)}</span>`;
  return B(Q[g.cur.id].q);
}

function catTag(id) {
  const c = D.cats[Q[id].c];
  return `<span class="cc-cat">${c.e} ${Bs(c.name)}</span>`;
}

function pickView(v) {
  const { g, me } = v;
  const s = star(g);
  if (s !== me) {
    return `<div class="card center kf-wait"><div class="big-chip">🌟 ${v.chip(s)}</div><p class="waiting"><span class="spinner"></span>${T('f_picking', { name: v.player(s).name })}</p></div>` + miniScores(v);
  }
  let html = `<div class="card kf-spot"><div class="fl-emoji">🌟</div><h2>${T('f_youStar')}</h2><p>${T('f_pickQ')}</p></div>`;
  if (v.local.write) {
    html += `<form class="card kf-form" data-form="g" data-act="g:custom" data-clear="1">
      <h3>✍️ ${T('f_writeQ')}</h3>
      <input name="t" data-keep="cq" maxlength="${MAX_TEXT}" autocomplete="off" placeholder="${esc(plain('f_writeQPh'))}" required>
      <p class="muted small">${Bs(L.typeHere)}</p>
      <button class="btn primary big" type="submit">🎤 ${T('f_ask')}</button>
      <button class="btn ghost small" type="button" data-l="write" data-v="false">${T('f_cancel')}</button></form>`;
    return html;
  }
  const k = v.local.pk;
  if (k != null && g.choices[k] != null) {
    // preview: nobody else sees it until you confirm
    const id = g.choices[k];
    html += `<div class="card kf-choice kf-preview">${catTag(id)}<span class="kf-q">${B(Q[id].q)}</span>${typeHint(Q[id].t)}${answersPreview(id, false)}</div>
      <p class="hint">❓ ${T('f_askThis')}</p>
      <div class="sticky-bar kf-confirm"><button class="btn primary big" data-a="g:pickq" data-v='{"k":${k}}' data-clear="1">✅ ${T('f_confirmQ')}</button>
      <button class="btn" data-l="pk" data-v="null">↩️ ${T('f_backList')}</button></div>`;
    return html;
  }
  html += `<button class="btn big kf-own" data-l="write" data-v="true">✍️ ${T('f_writeQ')}</button>
    <p class="kf-or">${T('f_orPick')}</p>`;
  html += `<div class="kf-choices">${g.choices.map((id, i) => `
    <button class="card kf-choice" data-l="pk" data-v="${i}">${catTag(id)}<span class="kf-q">${B(Q[id].q)}</span>${typeHint(Q[id].t)}${answersPreview(id, true)}</button>`).join('')}</div>
    <div class="kf-row"><button class="btn" data-a="g:reroll">🔄 ${T('f_moreQ')}</button></div>`;
  return html;
}

/** The answer choices of a question, shown small under it while the Star picks. */
function answersPreview(id, small) {
  const q = Q[id];
  const opts = optsOf(q);
  const own = `<span class="kf-ochip own">✍️ ${small ? tx(L.ownAnswer) : Bs(L.ownAnswer)}</span>`;
  if (!opts.length) return `<span class="kf-opts">${own}</span>`;
  return `<span class="kf-opts">${opts.map((o) => `<span class="kf-ochip">${small ? tx(o) : Bs(o)}</span>`).join('')}${own}</span>`;
}

function typeHint(t) {
  const icon = { T: '⚖️', M: '🔢', N: '👍👎', Y: '🤔', B: '✍️' }[t];
  return `<span class="kf-type">${icon}</span>`;
}

function questionCard(v) {
  const { g, rs } = v;
  const s = star(g);
  return `<div class="card clue-card kf-qcard">
    <span class="kf-star">🌟 ${v.chip(s)}</span>
    ${g.cur.custom != null ? `<span class="cc-cat">✍️ ${Bs(L.ownQ)}</span>` : catTag(g.cur.id)}
    <span class="kf-q">${qText(g)}</span>
    ${g.phase === 'answer' ? timerHtml(g.end, rs.settings.timer * 1000) : ''}</div>`;
}

function answerView(v) {
  const { g, me } = v;
  const s = star(g);
  const isStar = me === s;
  const inGame = g.pids.includes(me);
  const mine = isStar ? g.ans : g.guess[me];
  let html = '';
  if (inGame) {
    html += `<p class="hint">${isStar ? '🤫 ' + T('f_readOut') : '🤔 ' + T('f_guessNow', { name: v.player(s).name })}</p>`;
    const label = isStar ? Bs(L.starHead) : Bs(L.guessHead, { name: v.player(s).name });
    if (mine) {
      html += `<div class="card kf-locked"><span class="rc-label">🔒 ${T('f_locked')} · ${T(isStar ? 'f_yourAnswer' : 'f_yourGuess')}</span>
        <div class="kf-mine">${answerHtml(g, mine)}</div>
        <button class="btn small ghost" data-a="g:change">✏️ ${T('f_change')}</button></div>`;
    } else if (typeOf(g) === 'B') {
      html += `<form class="card kf-form" data-form="g" data-act="g:${isStar ? 'answer' : 'guess'}">
        <span class="rc-label">${label}</span>
        <input name="t" data-keep="ans" maxlength="${MAX_TEXT}" autocomplete="off" placeholder="${esc(plain('f_yourAnswer'))}…" required>
        <button class="btn primary big" type="submit">🔒 ${T('f_lock')}</button></form>`;
    } else {
      const sel = v.local.sel;
      html += `<form class="card kf-pick kf-form" data-form="g" data-act="g:${isStar ? 'answer' : 'guess'}" data-v='${JSON.stringify({ i: sel ?? -1 })}' ${sel != null ? 'data-empty-ok="1"' : ''} data-clear="1">
        <span class="rc-label">${label}</span><div class="opt-grid">${options(g).map((o, i) => `
        <button type="button" class="btn opt ${sel === i ? 'on' : ''}" data-l="sel" data-toggle data-v="${i}">${B(o)}</button>`).join('')}</div>
        <label class="kf-notelab">✍️ ${Bs(L.notePrompt)}</label>
        <input name="t" data-keep="note" maxlength="${MAX_TEXT}" autocomplete="off" placeholder="${esc(plain('f_notePh'))}">
        <button class="btn primary big" type="submit">🔒 ${T('f_lock')}</button></form>`;
    }
  }
  html += statusCard(v);
  if (isStar || v.isHost) {
    html += g.ans
      ? `<button class="btn ${isStar ? '' : 'small ghost'}" data-a="g:reveal">🥁 ${T('f_revealNow')}</button>`
      : (!isStar ? `<p class="muted small">${T('f_needStar', { name: v.player(s).name })}</p>` : '');
  }
  return html;
}

function statusCard(v) {
  const { g } = v;
  const s = star(g);
  const row = (p, done) => `<span class="kf-st ${done ? 'ok' : ''}">${v.chip(p)} <small>${done ? '✅ ' + T('f_ready') : '💭 ' + T('f_thinking')}</small></span>`;
  return `<div class="card"><h3>📋 ${T('f_waitingFor')}</h3><div class="kf-status">${row(s, !!g.ans)}${guessers(g).map((p) => row(p, !!g.guess[p])).join('')}</div></div>`;
}

function revealView(v) {
  const { g, me } = v;
  const s = star(g);
  const name = v.player(s).name;
  const gs = guessers(g);
  const total = gs.filter((p) => g.guess[p]).length;
  const n = gs.filter((p) => g.right[p]).length;
  const boss = me === s || v.isHost;
  const verdict = total && n === total ? T('f_allKnew') : n ? T('f_knew', { n, total }) : T('f_nobodyKnew');
  let html = `<div class="card reveal ${n ? 'good' : 'bad'}"><h3>${T('f_answerWas', { name })}</h3>
    <div class="kf-answer">${answerHtml(g, g.ans)}</div><p><b>${verdict}</b></p></div>`;
  html += `<div class="card kf-story"><span class="fl-emoji">🗣️</span>${Bs(L.tellStory, { name })}</div>`;
  if (typeOf(g) === 'B') {
    html += `<div class="card"><h3>📝 ${T('f_guesses')}</h3>${boss ? `<p class="muted small">👆 ${T('f_markRight')}</p>` : ''}<div class="kf-guesses">${gs.map((p) => {
      const x = g.guess[p];
      const ok = g.right[p];
      const inner = `${v.chip(p)} <span class="kf-gtext">${x ? answerHtml(g, x) : `<i class="muted">${T('f_noGuess')}</i>`}</span><b class="kf-mark">${x ? (ok ? '✅' : '❌') : ''}</b>`;
      return boss && x
        ? `<button class="kf-g ${ok ? 'ok' : 'no'}" data-a="g:mark" data-v='${JSON.stringify({ pid: p })}'>${inner}</button>`
        : `<div class="kf-g ${ok ? 'ok' : 'no'}">${inner}</div>`;
    }).join('')}</div></div>`;
  } else {
    html += `<div class="card"><div class="kf-tally">${options(g).map((o, i) => {
      const who = gs.filter((p) => g.guess[p] && g.guess[p].i === i);
      const isAns = g.ans.i === i;
      if (!who.length && !isAns) return '';
      return `<div class="kf-trow ${isAns ? 'ans' : ''}"><div class="kf-tlab">${isAns ? '✅ ' : ''}${Bs(o)}</div><div class="kf-twho">${who.map((p) => v.chip(p)).join('') || '<span class="muted">—</span>'}</div></div>`;
    }).join('')}</div>${notesHtml(v, boss)}${gs.some((p) => !g.guess[p]) ? `<p class="muted small">${T('f_noGuess')}: ${gs.filter((p) => !g.guess[p]).map((p) => v.chip(p)).join(' ')}</p>` : ''}</div>`;
  }
  const last = g.qn + 1 >= g.total;
  if (boss) html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:next">${last ? '🏁 ' + T('f_finish') : '➡️ ' + T('f_next')}</button></div>`;
  else html += `<p class="waiting">${T('f_starNext', { name })}</p>`;
  return html;
}

/** Typed notes on choice questions. The Star taps a note-only guess to count it as right. */
function notesHtml(v, boss) {
  const { g } = v;
  const s = star(g);
  const rows = [s, ...guessers(g)].filter((p) => (p === s ? !!g.ans.note : !!g.guess[p] && (!!g.guess[p].note || canMark(g, p))));
  if (!rows.length) return '';
  const markable = boss && guessers(g).some((p) => canMark(g, p));
  return `<h3 class="kf-notes-h">📝 ${T('f_notes')}</h3>${markable ? `<p class="muted small">👆 ${T('f_markRight')}</p>` : ''}<div class="kf-guesses">${rows.map((p) => {
    const x = p === s ? g.ans : g.guess[p];
    const mark = p !== s && canMark(g, p);
    const ok = g.right[p];
    const o = x.i != null ? options(g)[x.i] : null;
    const inner = `${v.chip(p)}${p === s ? ' 🌟' : ''} <span class="kf-gtext">${o ? `<small>${tx(o)}</small> ` : ''}${x.note ? `“${esc(x.note)}”` : ''}</span><b class="kf-mark">${p === s ? '' : ok ? '✅' : mark ? '❌' : ''}</b>`;
    return boss && mark
      ? `<button class="kf-g ${ok ? 'ok' : 'no'}" data-a="g:mark" data-v='${JSON.stringify({ pid: p })}'>${inner}</button>`
      : `<div class="kf-g ${p === s ? 'star' : ok ? 'ok' : ''}">${inner}</div>`;
  }).join('')}</div>`;
}

function miniScores(v, gains = true) {
  const { g } = v;
  const rows = g.pids.slice().sort((a, b) => g.scores[b] - g.scores[a]);
  return `<div class="card scores"><h3>🏆 ${T('scores')}</h3><ol class="score-list">${rows.map((p) => `<li style="--pc:${v.player(p).color}"><span>${v.chip(p)}</span><b>${gains && g.gains[p] ? `<small class="gain">+${g.gains[p]}</small> ` : ''}${g.scores[p]}</b></li>`).join('')}</ol></div>`;
}

function overView(v) {
  const { g } = v;
  const top = (vals) => { const m = Math.max(...vals.map((x) => x[1])); return vals.filter((x) => x[1] === m).map((x) => x[0]); };
  let html = `<div class="over"><div class="fl-emoji">🫂</div><h2>${T('f_over')}</h2></div><div class="kf-awards">`;
  const best = top(g.pids.map((p) => [p, g.scores[p]]));
  html += award('🏅', 'f_bestFriend', 'f_bestFriendTxt', best, v);
  const rated = g.pids.filter((p) => g.asked[p]).map((p) => [p, g.hits[p] / g.asked[p]]);
  if (g.pids.length >= 3 && rated.length >= 2) {
    const open = top(rated);
    const myst = top(rated.map(([p, r]) => [p, -r]));
    if (open.join() !== myst.join()) {
      html += award('📖', 'f_openBook', 'f_openBookTxt', open, v);
      html += award('🕵️', 'f_mystery', 'f_mysteryTxt', myst, v);
    }
  }
  html += '</div>';
  const pairs = [];
  g.pids.forEach((a) => Object.entries(g.know[a] || {}).forEach(([b, n]) => pairs.push([a, b, n])));
  pairs.sort((x, y) => y[2] - x[2]);
  if (pairs.length) {
    html += `<div class="card"><h3>🫂 ${T('f_pairs')}</h3>${pairs.slice(0, 5).map(([a, b, n]) => `<div class="res-card"><span>${v.chip(a)} ${T('f_knowsYou', { name: v.player(b).name })}</span><b>×${n}</b></div>`).join('')}</div>`;
  }
  html += miniScores(v, false);
  if (v.isHost) html += `<button class="btn primary big" data-a="g:again">🔁 ${T('f_again')}</button> <button class="btn" data-a="lobby">🏠 ${T('toLobby')}</button>`;
  return html;
}

function award(icon, title, sub, pids, v) {
  return `<div class="card kf-award"><div class="kf-aicon">${icon}</div><div><b>${T(title)}</b><div>${pids.map((p) => v.chip(p)).join(' ')}</div><small class="muted">${T(sub)}</small></div></div>`;
}
