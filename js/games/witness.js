// The Last Witness: everyone holds one clue to a crime. One secret Culprit holds a fake clue.
import { DATA } from '../data.js';
import { T, B, Bs, esc, tx } from '../ui.js';
import { shuffle, pick, timerHtml, flash } from '../common.js';

const D = DATA.witness;
const L = D.lines;
const CATS = Object.keys(D.cats);
const VOTE_TIME = 90;

function newCase(rs, now) {
  const g = rs.g;
  if (!g.deck.length) g.deck = shuffle(D.cases.map((_, k) => k).filter((k) => k !== g.case));
  g.case = g.deck.pop();
  // the culprit rotates fairly: everyone gets a turn before anyone goes twice
  if (!g.culpritBag.length) g.culpritBag = shuffle(g.pids.filter((p) => p !== g.culprit));
  g.culprit = g.culpritBag.pop();
  const innocents = shuffle(g.pids.filter((p) => p !== g.culprit));
  const facts = shuffle([0, 1, 2, 3, 4, 5]);
  g.clue = {};
  innocents.forEach((p, i) => { g.clue[p] = facts[i % 6]; });
  const held = [...new Set(Object.values(g.clue))];
  const free = [0, 1, 2, 3, 4, 5].filter((k) => !held.includes(k));
  const diff = rs.settings.difficulty;
  g.fakeAt = diff === 'easy' ? pick(held) : diff === 'hard' && free.length ? pick(free) : pick([0, 1, 2, 3, 4, 5]);
  g.clue[g.culprit] = g.fakeAt;
  g.order = shuffle(g.pids.slice());
  g.ready = {};
  g.votes = {};
  g.result = null;
  g.phase = 'read';
  g.end = null;
  flash(g, now, 'case', { big: true });
}

function toVote(rs, now) {
  const g = rs.g;
  g.phase = 'vote';
  g.votes = {};
  g.end = now + VOTE_TIME * 1000;
  flash(g, now, 'vote', { big: true });
}

function reveal(rs, now) {
  const g = rs.g;
  const tally = {};
  Object.values(g.votes).forEach((t) => { tally[t] = (tally[t] || 0) + 1; });
  const top = Math.max(0, ...Object.values(tally));
  const leaders = Object.keys(tally).filter((p) => tally[p] === top);
  const caught = top > 0 && leaders.length === 1 && leaders[0] === g.culprit;
  const gains = {};
  g.pids.forEach((p) => { gains[p] = 0; });
  Object.entries(g.votes).forEach(([p, t]) => { if (p !== g.culprit && t === g.culprit) gains[p] += 2; });
  if (!caught) gains[g.culprit] += 3;
  g.pids.forEach((p) => { g.scores[p] += gains[p]; });
  g.result = { tally, caught, gains };
  g.phase = 'reveal';
  g.end = null;
  flash(g, now, 'reveal', { big: true });
}

export default {
  meta: { id: 'witness', emoji: '🔎', color: '#7048e8', min: 4, max: 10, minutes: 6, perRound: true },
  settings: [
    { key: 'players', label: 'sPlayers', kind: 'stepper', min: 4, max: 10 },
    { key: 'talkTime', label: 's_talkTime', kind: 'choice', options: [{ v: 120, sec: 120 }, { v: 180, sec: 180 }, { v: 240, sec: 240 }, { v: 300, sec: 300 }] },
    { key: 'rounds', label: 's_cases', kind: 'choice', options: [{ v: 3 }, { v: 5 }, { v: 7 }] },
    { key: 'difficulty', label: 'sDifficulty', note: 'n_witness', kind: 'choice', options: [{ v: 'easy', label: 'easy' }, { v: 'normal', label: 'normal' }, { v: 'hard', label: 'hard' }] },
  ],
  defaults: () => ({ players: 6, talkTime: 180, rounds: 5, difficulty: 'normal' }),

  start(rs, { now }) {
    const g = { pids: rs.players.map((p) => p.id), round: 1, scores: {}, deck: shuffle(D.cases.map((_, k) => k)), culpritBag: [], culprit: null, case: null };
    g.pids.forEach((p) => { g.scores[p] = 0; });
    rs.g = g;
    newCase(rs, now);
    return g;
  },

  act(rs, a) {
    const g = rs.g;
    const { type, from, d, now } = a;
    const inGame = g.pids.includes(from);
    switch (type) {
      case 'ready':
        if (g.phase !== 'read' || !inGame) return false;
        g.ready[from] = true;
        if (g.pids.every((p) => g.ready[p])) { g.phase = 'talk'; g.end = now + rs.settings.talkTime * 1000; }
        return true;
      case 'begin':
        if (g.phase !== 'read' || !a.isHost) return false;
        g.phase = 'talk';
        g.end = now + rs.settings.talkTime * 1000;
        return true;
      case 'tovote':
        if (g.phase !== 'talk' || !inGame) return false;
        toVote(rs, now);
        return true;
      case 'vote':
        if (g.phase !== 'vote' || !inGame || g.votes[from]) return false;
        if (!g.pids.includes(d.target) || d.target === from) return false;
        g.votes[from] = d.target;
        if (g.pids.every((p) => g.votes[p])) reveal(rs, now);
        return true;
      case 'reveal':
        if (g.phase !== 'vote' || !a.isHost) return false;
        reveal(rs, now);
        return true;
      case 'next':
        if (g.phase !== 'reveal' || !inGame) return false;
        if (g.round >= rs.settings.rounds) {
          const top = Math.max(...Object.values(g.scores));
          g.champs = g.pids.filter((p) => g.scores[p] === top);
          g.phase = 'over';
          flash(g, now, 'over', { big: true });
          return true;
        }
        g.round += 1;
        newCase(rs, now);
        return true;
      case 'again':
        if (g.phase !== 'over' || !a.isHost) return false;
        this.start(rs, { now });
        return true;
      default:
        return false;
    }
  },

  tick(rs, now) {
    const g = rs.g;
    if (!g.end || now < g.end) return false;
    if (g.phase === 'talk') { toVote(rs, now); return true; }
    if (g.phase === 'vote') { reveal(rs, now); return true; }
    return false;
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
    if (f.kind === 'case') {
      const c = D.cases[g.case];
      return `<div class="fl-emoji">${c.e}</div><div class="fl-title">${B(c.title)}</div><p>${T('w_caseOf', { n: g.round, m: v.rs.settings.rounds })}</p>`;
    }
    if (f.kind === 'vote') return `<div class="fl-emoji">🗳️</div><div class="fl-title">${T('w_toVote')}</div>`;
    if (f.kind === 'reveal') {
      return `<div class="fl-emoji">${g.result.caught ? '🚔' : '🏃'}</div><div class="fl-title">${T('w_culpritIs', { name: v.player(g.culprit).name })}</div>`;
    }
    if (f.kind === 'over') return `<div class="fl-emoji">🏆</div><div class="fl-title">${T('gameOver')}</div>`;
    return '';
  },

  view(v) {
    const { g, me, rs } = v;
    const s = rs.settings;
    const c = D.cases[g.case];
    let html = `<div class="g-top"><span class="pill">🔎 ${T('w_caseOf', { n: g.round, m: s.rounds })}</span><span class="pill">⭐ ${g.scores[me] ?? 0} ${T('pts')}</span></div>`;
    if (g.phase === 'over') return html + overView(v);

    html += `<div class="card case-card"><div class="crime-label">🚨 ${Bs(L.theCase)}</div>
      <div class="crime-emoji">${c.e}</div><div class="case-title">${B(c.title)}</div><div class="crime-text">${B(c.intro)}</div></div>`;

    if (g.phase === 'reveal') return html + revealView(v);

    if (g.clue[me] !== undefined) html += clueCard(v, g.phase !== 'read' && !v.local.peek);

    if (g.phase === 'read') {
      const waiting = g.pids.filter((p) => !g.ready[p]);
      html += g.ready[me]
        ? `<p class="waiting">⏳ ${T('w_waitRead')} (${waiting.map((p) => esc(v.player(p).name)).join(', ')})</p>`
        : `<div class="sticky-bar"><button class="btn primary big" data-a="g:ready">👍 ${T('w_ready')}</button></div>`;
      if (v.isHost && waiting.length) html += `<button class="btn small ghost" data-a="g:begin">⏭️ ${T('w_startNow')}</button>`;
      return html;
    }

    if (g.phase === 'talk') {
      html += `<div class="card talk-card">${timerHtml(g.end, s.talkTime * 1000)}
        <h3>🗣️ ${T('w_order')}</h3>
        <ol class="speak-order">${g.order.map((p) => `<li class="${p === me ? 'me' : ''}">${v.chip(p)}</li>`).join('')}</ol>
        <p class="hint">${T('w_talk')}</p></div>`;
      html += boardHtml();
      html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:tovote">🗳️ ${T('w_toVote')}</button></div>`;
      return html;
    }

    if (g.phase === 'vote') {
      const n = Object.keys(g.votes).length;
      html += `<div class="card vote">${timerHtml(g.end, VOTE_TIME * 1000)}<h3>🗳️ ${T('w_vote')}</h3><p class="muted">${T('w_votedCount', { n, m: g.pids.length })}</p>`;
      if (!g.votes[me] && g.pids.includes(me)) {
        html += `<div class="target-list">${g.pids.filter((p) => p !== me).map((p) => `<button class="btn target" data-a="g:vote" data-v='${JSON.stringify({ target: p })}'>${v.chip(p)}</button>`).join('')}</div>`;
      } else html += `<p class="waiting">✅ ${T('w_voted')}</p>`;
      html += '</div>';
      if (v.isHost) html += `<button class="btn small ghost" data-a="g:reveal">⏭️ ${T('w_reveal')}</button>`;
      return html;
    }
    return html;
  },
};

function clueText(g, p) {
  const f = D.cases[g.case].facts[g.clue[p]];
  return { cat: D.cats[f.cat], text: p === g.culprit ? f.f : f.t };
}

function clueCard(v, hidden) {
  const { g, me } = v;
  const culprit = me === g.culprit;
  if (hidden) {
    return `<button class="card clue-card hidden" data-l="peek" data-toggle data-v="true">
      <span class="rc-label">🤫 ${Bs(L.yourClue)} <small>👆</small></span><span class="rc-hidden">❓</span><span class="rc-text">${T('m_tapPeek')}</span></button>`;
  }
  const { cat, text } = clueText(g, me);
  return `<button class="card clue-card ${culprit ? 'culprit' : ''}" data-l="peek" data-toggle data-v="true">
    <span class="cc-role">${culprit ? '🔪' : '👀'} ${B(culprit ? L.culprit : L.witness)}</span>
    <span class="cc-help">${Bs(culprit ? L.culpritHelp : L.witnessHelp)}</span>
    <span class="cc-clue"><span class="cc-cat">${cat.e} ${Bs(cat.name)}</span>${B(text)}</span>
  </button>`;
}

function boardHtml() {
  return `<details class="card board"><summary>🧩 ${T('w_board')}</summary><div class="board-grid">${CATS.map((k) => `<span class="board-slot">${D.cats[k].e} ${tx(D.cats[k].name)}</span>`).join('')}</div></details>`;
}

function revealView(v) {
  const { g } = v;
  const c = D.cases[g.case];
  const r = g.result;
  const fake = c.facts[g.fakeAt];
  let html = `<div class="card reveal ${r.caught ? 'good' : 'bad'}"><div class="fl-emoji">${r.caught ? '🚔' : '🏃'}</div>
    <h2>${T('w_culpritIs', { name: v.player(g.culprit).name })}</h2><p>${B(r.caught ? L.caught : L.escaped)}</p>
    <div class="fake-clue"><span class="muted">${Bs(L.fakeWas)}</span> ${D.cats[fake.cat].e} <s>${B(fake.f)}</s></div></div>`;
  html += `<div class="card"><h3>📜 ${tx(L.trueStory)}</h3><ul class="story">${c.facts.map((f, i) => `<li class="${i === g.fakeAt ? 'hit' : ''}"><span class="cc-cat">${D.cats[f.cat].e}</span> ${B(f.t)}</li>`).join('')}</ul></div>`;
  const rows = Object.entries(r.tally).sort((a, b) => b[1] - a[1]);
  html += `<div class="card"><h3>🗳️ ${T('w_votesFor')}</h3>${rows.map(([p, n]) => `<div class="res-card"><span>${v.chip(p)}${p === g.culprit ? ' 🔪' : ''}</span><b>${n}</b></div>`).join('') || '<p class="muted">—</p>'}</div>`;
  html += scoreList(v, r.gains);
  const last = g.round >= v.rs.settings.rounds;
  html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:next">${last ? '🏆 ' + T('w_finalCase') : '➡️ ' + T('w_next')}</button></div>`;
  return html;
}

function scoreList(v, gains) {
  const { g } = v;
  const rows = g.pids.slice().sort((a, b) => g.scores[b] - g.scores[a]);
  return `<div class="card scores"><h3>🏆 ${T('scores')}</h3><ol class="score-list">${rows.map((p) => `<li style="--pc:${v.player(p).color}"><span>${v.chip(p)}</span><b>${gains && gains[p] ? `<small class="gain">+${gains[p]}</small> ` : ''}${g.scores[p]}</b></li>`).join('')}</ol></div>`;
}

function overView(v) {
  const { g } = v;
  return `<div class="over"><div class="fl-emoji">🏆</div><h2>${g.champs.map((p) => T('wins', { name: v.player(p).name })).join(' ')}</h2></div>
    ${scoreList(v)}
    ${v.isHost ? `<button class="btn primary big" data-a="g:again">🔁 ${T('playAgain')}</button> <button class="btn" data-a="lobby">🏠 ${T('toLobby')}</button>` : ''}`;
}
