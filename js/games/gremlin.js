import { DATA } from '../data.js';
import { T, B, Bs, esc } from '../ui.js';
import { shuffle, pick, timerHtml, flash, fillBlanks } from '../common.js';

const D = DATA.gremlin;
const HAND = 7;

function drawCards(g, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    if (!g.deck.length) g.deck = shuffle(g.discard.splice(0));
    if (!g.deck.length) break;
    out.push(g.deck.pop());
  }
  return out;
}

function need(g) { return g.chaos === 'double' ? 2 : D.charges[g.charge].n; }
function players(g) { return g.chaos === 'mutiny' ? g.pids : g.pids.filter((p) => p !== g.judge); }

function newRound(rs, now) {
  const g = rs.g;
  const s = rs.settings;
  const n = g.pids.length;
  g.judge = g.pids[(g.round - 1) % n];
  g.chaos = null;
  if (s.chaos === 'on' && g.round >= 3 && g.round % 3 === 0) {
    const opts = Object.keys(D.chaos).filter((k) => !(k === 'straight' && n < 3));
    g.chaos = pick(opts);
  }
  if (g.chaos === 'possessed') {
    const hands = g.pids.map((p) => g.hands[p]);
    g.pids.forEach((p, i) => { g.hands[p] = hands[(i - 1 + n) % n]; });
  }
  if (!g.chargeDeck.length) g.chargeDeck = shuffle(g.chargePool);
  g.charge = g.chargeDeck.pop();
  g.voice = Math.floor(Math.random() * D.voices.length);
  g.phase = 'play';
  g.plays = {};
  g.order = [];
  g.finalists = [];
  g.winner = null;
  g.second = null;
  g.objection = null;
  g.def = null;
  g.end = s.playTime ? now + s.playTime * 1000 : null;
  if (g.chaos) flash(g, now, 'chaos', { chaos: g.chaos, big: true });
}

function toRead(g, now) {
  g.phase = 'read';
  g.end = null;
  g.order = shuffle(Object.keys(g.plays));
  flash(g, now, 'read');
}

function autoPlay(g) {
  for (const p of players(g)) {
    if (g.plays[p]) continue;
    const hand = g.hands[p];
    const k = Math.min(need(g), hand.length);
    const idx = shuffle(hand.map((_, i) => i)).slice(0, k).sort((a, b) => b - a);
    const cards = idx.map((i) => hand[i]);
    idx.forEach((i) => hand.splice(i, 1));
    g.plays[p] = cards.reverse();
  }
}

export default {
  meta: { id: 'gremlin', emoji: '👹', color: '#7cc832', min: 3, max: 10, maxPlus: true, minutes: 2, perRound: true, adult: true },
  settings: [
    { key: 'players', label: 'sPlayers', kind: 'stepper', min: 3, max: 12 },
    { key: 'target', label: 'sTarget', kind: 'choice', options: [{ v: 5 }, { v: 7 }, { v: 10 }] },
    { key: 'playTime', label: 'sPlayTimer', kind: 'choice', options: [{ v: 0, sec: 0 }, { v: 45, sec: 45 }, { v: 60, sec: 60 }, { v: 90, sec: 90 }] },
    { key: 'defence', label: 'sDefence', kind: 'choice', options: [{ v: 10, sec: 10 }, { v: 15, sec: 15 }, { v: 20, sec: 20 }] },
    { key: 'spice', label: 'sSpice', note: 'n_spice', kind: 'choice', options: [{ v: 'mild', label: 'mild' }, { v: 'spicy', label: 'spicy' }] },
    { key: 'chaos', label: 'sChaos', kind: 'choice', options: [{ v: 'on', label: 'on' }, { v: 'off', label: 'off' }] },
  ],
  defaults: () => ({ players: 6, target: 7, playTime: 60, defence: 10, spice: 'spicy', chaos: 'on' }),

  start(rs, { now }) {
    const mild = rs.settings.spice === 'mild';
    const answerPool = D.answers.map((a, i) => i).filter((i) => !mild || !D.answers[i].s);
    const chargePool = D.charges.map((c, i) => i).filter((i) => !mild || !D.charges[i].s);
    const g = {
      pids: rs.players.map((p) => p.id),
      round: 1,
      scores: {},
      deck: shuffle(answerPool),
      discard: [],
      chargePool,
      chargeDeck: shuffle(chargePool),
      hands: {},
      dumped: {},
      objected: {},
    };
    g.pids.forEach((p) => { g.scores[p] = 0; });
    rs.g = g;
    g.pids.forEach((p) => { g.hands[p] = drawCards(g, HAND); });
    newRound(rs, now);
    return g;
  },

  act(rs, a) {
    const g = rs.g;
    const { type, from, d, now } = a;
    const isJudge = from === g.judge;
    const mutiny = g.chaos === 'mutiny';
    switch (type) {
      case 'play': {
        if (g.phase !== 'play' || g.plays[from] || !players(g).includes(from)) return false;
        const hand = g.hands[from];
        const idx = (d.cards || []).map(Number);
        if (idx.length !== need(g) || new Set(idx).size !== idx.length || idx.some((i) => !(i >= 0 && i < hand.length))) return false;
        g.plays[from] = idx.map((i) => hand[i]);
        idx.slice().sort((x, y) => y - x).forEach((i) => hand.splice(i, 1));
        if (players(g).every((p) => g.plays[p])) toRead(g, now);
        return true;
      }
      case 'dump': {
        if (g.phase !== 'play' || g.dumped[from] || g.plays[from] || !g.hands[from]) return false;
        g.discard.push(...g.hands[from]);
        g.hands[from] = drawCards(g, HAND);
        g.dumped[from] = true;
        return true;
      }
      case 'skipwait': {
        if (g.phase !== 'play' || !(isJudge || a.isHost)) return false;
        autoPlay(g);
        toRead(g, now);
        return true;
      }
      case 'final': {
        if (g.phase !== 'read' || !isJudge || mutiny) return false;
        const ids = (d.ids || []).filter((p) => g.plays[p]);
        if (ids.length !== Math.min(2, g.order.length) || new Set(ids).size !== ids.length) return false;
        g.finalists = ids;
        g.phase = 'trial';
        flash(g, now, 'trial');
        return true;
      }
      case 'defend': {
        if (g.phase !== 'trial' || !g.finalists.includes(d.pid)) return false;
        if (!(isJudge || from === d.pid)) return false;
        g.def = { pid: d.pid, end: now + rs.settings.defence * 1000 };
        return true;
      }
      case 'object': {
        if (g.phase !== 'trial' || isJudge || g.finalists.includes(from) || g.objected[from]) return false;
        g.objected[from] = true;
        g.objection = { pid: from, end: now + 5000, sustained: false };
        flash(g, now, 'objection', { pid: from, big: true });
        return true;
      }
      case 'sustain': {
        if (!isJudge || !g.objection || g.objection.sustained) return false;
        g.objection.sustained = true;
        g.scores[g.objection.pid] += 1;
        return true;
      }
      case 'win': {
        const ok = (g.phase === 'trial' && isJudge) || (g.phase === 'read' && mutiny && (isJudge || a.isHost));
        if (!ok || !g.plays[d.pid]) return false;
        if (g.phase === 'trial' && !g.finalists.includes(d.pid)) return false;
        g.winner = d.pid;
        g.second = g.finalists.find((p) => p !== d.pid) || null;
        g.scores[d.pid] += 1;
        g.phase = 'verdict';
        flash(g, now, 'guilty', { pid: d.pid, big: true });
        return true;
      }
      case 'laughed': {
        if (g.phase !== 'verdict' || !isJudge || g.chaos !== 'straight' || g.laughDone) return false;
        g.scores[g.winner] -= 1;
        if (g.second) g.scores[g.second] += 1;
        g.laughDone = true;
        return true;
      }
      case 'gaveback': {
        if (g.phase !== 'verdict' || !isJudge || g.chaos !== 'confession' || g.laughDone) return false;
        g.scores[g.winner] -= 1;
        g.laughDone = true;
        return true;
      }
      case 'next': {
        if (g.phase !== 'verdict' || !(isJudge || a.isHost)) return false;
        Object.values(g.plays).forEach((cards) => g.discard.push(...cards));
        const top = Math.max(...Object.values(g.scores));
        if (top >= rs.settings.target) {
          g.phase = 'over';
          g.champs = g.pids.filter((p) => g.scores[p] === top);
          flash(g, now, 'over', { big: true });
          return true;
        }
        g.round += 1;
        g.laughDone = false;
        g.pids.forEach((p) => { const h = g.hands[p]; h.push(...drawCards(g, HAND - h.length)); });
        newRound(rs, now);
        return true;
      }
      case 'again': {
        if (g.phase !== 'over' || !a.isHost) return false;
        this.start(rs, { now });
        return true;
      }
      default:
        return false;
    }
  },

  tick(rs, now) {
    const g = rs.g;
    if (g.phase === 'play' && g.end && now >= g.end) {
      autoPlay(g);
      toRead(g, now);
      return true;
    }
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
    if (f.kind === 'chaos') { const c = D.chaos[f.chaos]; return `<div class="fl-emoji">${c.e}</div><div class="fl-title">${B(c.name)}</div>`; }
    if (f.kind === 'objection') return `<div class="fl-emoji">✋</div><div class="fl-title">${T('g_objection').replace(/\s*[（(].*$/, '')}</div><p>${v.chip(f.pid)}</p>`;
    if (f.kind === 'guilty') return `<div class="fl-emoji">🔨</div><div class="fl-title">${B(D.lines.guilty)}</div><p>${v.chip(f.pid)} +1</p>`;
    if (f.kind === 'over') return `<div class="fl-emoji">🏆</div><div class="fl-title">${T('gameOver')}</div>`;
    return '';
  },

  view(v) {
    const { g, me, rs } = v;
    const s = rs.settings;
    const isJudge = me === g.judge;
    const charge = D.charges[g.charge];
    const mutiny = g.chaos === 'mutiny';
    const judgeP = v.player(g.judge);
    let html = `<div class="g-top">
      <span class="pill">${T('round', { n: g.round })}</span>
      <span class="pill">🏁 ${T('g_firstTo', { n: s.target })}</span>
      <span class="pill">⭐ ${g.scores[me] ?? 0} ${T('pts')}</span>
    </div>`;

    if (g.phase === 'over') return html + overView(v);

    html += isJudge
      ? `<div class="role-banner judge">${T('g_youGremlin')}</div>`
      : `<div class="role-banner">${T('g_gremlinIs', { name: judgeP.name })} ${judgeP.av}</div>`;

    if (g.chaos) {
      const c = D.chaos[g.chaos];
      html += `<div class="card chaos-card"><div class="cc-head">${c.e} ${B(c.name)}</div>${B(c.text)}</div>`;
    }

    const blackCard = (text) => `<div class="black-card"><div class="bc-label">${Bs(D.lines.charge)}</div><div class="bc-text">${B(text)}</div>${charge.n === 2 || g.chaos === 'double' ? '<div class="bc-pick">✌️ ×2</div>' : ''}</div>`;

    if (g.phase === 'play') {
      html += blackCard(charge);
      if (isJudge) {
        const vc = D.voices[g.voice];
        html += `<div class="card voice-card"><div class="vc-label">🎙️ ${Bs(D.lines.voice)}</div><div class="vc-name">${vc.e} ${B(vc.name)}</div></div>`;
        html += `<p class="hint">${T('g_readCharge')}</p>`;
      }
      html += timerHtml(g.end, s.playTime * 1000);
      const waiting = players(g).filter((p) => !g.plays[p]);
      if (players(g).includes(me) && !g.plays[me]) {
        html += handView(v);
      } else if (g.plays[me]) {
        html += `<div class="card done-card">✅ ${T('g_played')}<div class="mini-white">${g.plays[me].map((c) => B(D.answers[c])).join('<hr>')}</div></div>`;
      }
      html += `<p class="waiting">⏳ ${T('waitingFor', { list: waiting.map((p) => v.player(p).name).join(', ') || '…' })}</p>`;
      if ((isJudge || v.isHost) && waiting.length) html += `<button class="btn small ghost" data-a="g:skipwait">⏭️ ${T('skip')}</button>`;
      html += `<p class="hint">💸 ${T('g_bribes')}</p>`;
      return html;
    }

    // read / trial / verdict: show the filled-in answers
    const filled = (pid) => fillBlanks(charge, (g.plays[pid] || []).map((c) => D.answers[c]));
    const letter = (i) => String.fromCharCode(65 + i);

    if (g.phase === 'read') {
      html += `<h3 class="sec-title">${T('g_answers')}</h3>`;
      if (isJudge && !mutiny) html += `<p class="hint">${T('g_readAll')}</p>`;
      if (mutiny) html += `<p class="hint">${T('g_mutinyPick')}</p><button class="btn" data-a="count">🫵 ${T('start321')}</button>`;
      const sel = v.local.fin || [];
      html += `<div class="answers">${g.order.map((pid, i) => {
        const on = sel.includes(pid);
        const canTap = (isJudge && !mutiny) || (mutiny && (isJudge || v.isHost));
        const attrs = canTap ? (mutiny ? `data-a="g:win" data-v='{"pid":"${pid}"}'` : `data-l="fin" data-v='${JSON.stringify(toggle(sel, pid))}'`) : '';
        return `<button class="white-card answer ${on ? 'on' : ''}" ${attrs} ${canTap ? '' : 'disabled'}><span class="ans-letter">${letter(i)}</span>${B(filled(pid))}</button>`;
      }).join('')}</div>`;
      if (isJudge && !mutiny) {
        const ready = sel.length === Math.min(2, g.order.length);
        html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:final" data-v='${JSON.stringify({ ids: sel })}' data-clear="1" ${ready ? '' : 'disabled'}>⚖️ ${T('g_toTrial')} (${sel.length}/2)</button></div>`;
      }
      return html;
    }

    if (g.phase === 'trial') {
      html += `<h3 class="sec-title">⚖️ ${T('g_trial')}</h3>`;
      html += `<p class="hint">${T('g_confess')}</p>`;
      html += g.finalists.map((pid, i) => {
        const mine = pid === me;
        const defending = g.def && g.def.pid === pid;
        return `<div class="trial ${mine ? 'mine' : ''}">
          <div class="white-card big"><span class="ans-letter">${letter(i)}</span>${B(filled(pid))}</div>
          ${defending ? timerHtml(g.def.end, s.defence * 1000) : ''}
          <div class="trial-actions">
            ${(isJudge || mine) ? `<button class="btn small" data-a="g:defend" data-v='{"pid":"${pid}"}'>🗣️ ${T('g_defend', { n: s.defence })}</button>` : ''}
            ${isJudge ? `<button class="btn primary small" data-a="g:win" data-v='{"pid":"${pid}"}'>🔨 ${T('g_thisWins')}</button>` : ''}
          </div>
        </div>`;
      }).join('');
      if (g.objection) {
        const op = v.player(g.objection.pid);
        html += `<div class="card objection">✋ ${T('g_objected', { name: op.name })}${timerHtml(g.objection.end, 5000)}
          ${isJudge && !g.objection.sustained ? `<button class="btn small" data-a="g:sustain">${T('g_sustain', { name: op.name })}</button>` : ''}
          ${g.objection.sustained ? `<p>✅ +1 ${esc(op.name)}</p>` : ''}</div>`;
      }
      if (!isJudge && !g.finalists.includes(me) && !g.objected[me]) {
        html += `<button class="btn warn" data-a="g:object">✋ ${T('g_objection')}</button>`;
      }
      if (isJudge) html += `<p class="hint">${T('g_pickWinner')}</p>`;
      return html;
    }

    if (g.phase === 'verdict') {
      const w = v.player(g.winner);
      html += `<div class="verdict"><div class="fl-emoji">🔨</div><h2>${T('g_winnerIs', { name: w.name })}</h2>
        <div class="white-card big win">${B(filled(g.winner))}</div></div>`;
      if (isJudge && g.chaos === 'straight' && !g.laughDone) html += `<button class="btn" data-a="g:laughed">😂 ${T('g_laughed')}</button>`;
      if (isJudge && g.chaos === 'confession' && !g.laughDone) html += `<button class="btn" data-a="g:gaveback">🙊 ${T('g_gaveBack')}</button>`;
      html += `<details class="card"><summary>🃏 ${T('g_answers')}</summary>${g.order.map((pid) => `<div class="who-played">${v.chip(pid)}<div>${B(filled(pid))}</div></div>`).join('')}</details>`;
      html += scoreList(v);
      if (isJudge || v.isHost) html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:next">➡️ ${T('nextRound')}</button></div>`;
      else html += `<p class="waiting">⏳ ${T('waitHost', { name: v.player(g.judge).name })}</p>`;
      return html;
    }
    return html;
  },
};

function toggle(arr, x) {
  if (arr.includes(x)) return arr.filter((y) => y !== x);
  return arr.length >= 2 ? [arr[1], x] : [...arr, x];
}

function handView(v) {
  const { g, me } = v;
  const hand = g.hands[me] || [];
  const n = need(g);
  const sel = (v.local.sel || []).filter((i) => i < hand.length);
  const cards = hand.map((c, i) => {
    const k = sel.indexOf(i);
    const nextSel = k >= 0 ? sel.filter((x) => x !== i) : (n === 1 ? [i] : (sel.length >= n ? [...sel.slice(1), i] : [...sel, i]));
    return `<button class="white-card ${k >= 0 ? 'on' : ''}" data-l="sel" data-v='${JSON.stringify(nextSel)}'>${k >= 0 && n > 1 ? `<span class="ans-letter">${k + 1}</span>` : ''}${B(D.answers[c])}</button>`;
  }).join('');
  return `<h3 class="sec-title">${B(D.lines.yourHand)}</h3>
    <p class="hint">${n > 1 ? T('g_pick2') : T('g_pick')}</p>
    <div class="hand">${cards}</div>
    <div class="sticky-bar"><button class="btn primary big" data-a="g:play" data-v='${JSON.stringify({ cards: sel })}' data-clear="1" ${sel.length === n ? '' : 'disabled'}>🃏 ${T('g_play')}</button></div>
    ${g.dumped[me] ? '' : `<button class="btn small ghost" data-a="g:dump" data-clear="1">♻️ ${T('g_dump')}</button>`}`;
}

function scoreList(v) {
  const { g, rs } = v;
  const rows = g.pids.map((id) => ({ id, pts: g.scores[id] })).sort((a, b) => b.pts - a.pts);
  return `<div class="card scores"><h3>🏆 ${T('scores')}</h3><ol class="score-list">${rows.map((r) => `<li style="--pc:${v.player(r.id).color}"><span>${v.chip(r.id)}</span><b>${r.pts}</b></li>`).join('')}</ol><p class="muted">🏁 ${T('g_firstTo', { n: rs.settings.target })}</p></div>`;
}

function overView(v) {
  const { g } = v;
  return `<div class="over"><div class="fl-emoji">🏆</div><h2>${g.champs.map((p) => T('wins', { name: v.player(p).name })).join(' ')}</h2></div>
    ${scoreList(v)}
    ${v.isHost ? `<button class="btn primary big" data-a="g:again">🔁 ${T('playAgain')}</button> <button class="btn" data-a="lobby">🏠 ${T('toLobby')}</button>` : ''}`;
}
