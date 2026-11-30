import { DATA } from '../data.js';
import { T, B, Bs, esc, tx } from '../ui.js';
import { shuffle, pick, rid, timerHtml, flash } from '../common.js';

const D = DATA.collector;
const RELIC = Object.fromEntries(D.relics.map((r) => [r.id, r]));
const TW = Object.fromEntries(D.twists.map((t) => [t.id, t]));
const OBJ = Object.fromEntries(D.objectives.map((o) => [o.id, o]));
const NEEDS_TARGET = ['saboteur', 'rival', 'thief'];

const tagsOf = (card) => RELIC[card.rid].tags;
const has = (card, t) => tagsOf(card).includes(t);

function neighbours(g, a, b) {
  const n = g.pids.length;
  const i = g.pids.indexOf(a);
  const j = g.pids.indexOf(b);
  return (i + 1) % n === j || (j + 1) % n === i;
}

function revealed(g) { return g.twists.filter((t) => t.shown).map((t) => t.id); }

function newRound(rs, now) {
  const g = rs.g;
  const s = rs.settings;
  const n = g.pids.length;
  const deck = shuffle(D.relics.map((r) => r.id));
  g.hands = {};
  g.trades = {};
  g.offers = {};
  g.shown = {};
  g.ready = {};
  g.liar = undefined;
  g.results = null;
  g.blackUntil = 0;
  g.pids.forEach((p) => {
    g.hands[p] = deck.splice(0, 3).map((r) => ({ iid: rid(), rid: r, origin: p, gave: [] }));
    g.trades[p] = 0;
  });
  // secret objectives: all different, easy mode skips the tricky ones
  let pool = D.objectives.filter((o) => (s.difficulty === 'easy' ? o.easy : true)).map((o) => o.id);
  if (n < 2) pool = pool.filter((o) => !NEEDS_TARGET.includes(o));
  pool = shuffle(pool);
  g.goals = {};
  g.pids.forEach((p, i) => {
    const id = pool[i % pool.length];
    const others = g.pids.filter((x) => x !== p);
    g.goals[p] = { id, target: NEEDS_TARGET.includes(id) ? pick(others) : null };
  });
  // the Curator needs the crown to be somewhere at the table
  if (Object.values(g.goals).some((o) => o.id === 'curator') && !g.pids.some((p) => g.hands[p].some((c) => c.rid === 'crown'))) {
    const holder = pick(g.pids.filter((p) => g.goals[p].id !== 'curator')) || g.pids[0];
    g.hands[holder][0].rid = 'crown';
  }
  let tw = D.twists.map((t) => t.id);
  if (n < 5) tw = tw.filter((t) => t !== 'embargo');
  tw = shuffle(tw).slice(0, s.difficulty === 'hard' ? 2 : 1);
  g.twists = tw.map((id) => ({ id, shown: false }));
  g.phase = 'read';
  g.end = null;
}

function startTrading(rs, now) {
  const g = rs.g;
  const total = rs.settings.tradeTime * 1000;
  g.phase = 'trade';
  g.start = now;
  g.end = now + total;
  const k = g.twists.length;
  g.twists.forEach((t, i) => { t.at = now + Math.round(total * (i + 1) / (k + 1)); });
  flash(g, now, 'trade', { big: true });
}

function revealTwist(g, now) {
  const t = g.twists.find((x) => !x.shown);
  if (!t) return false;
  t.shown = true;
  if (t.id === 'black') g.blackUntil = now + 60000;
  if (t.id === 'spread') {
    const n = g.pids.length;
    const moves = [];
    g.pids.forEach((p, i) => {
      const cursed = g.hands[p].filter((c) => has(c, 'cursed'));
      if (cursed.length) moves.push({ from: p, to: g.pids[(i + 1) % n], card: pick(cursed) });
    });
    // everyone passes at once: we keep hands at 3 by passing back a random non-moved card when needed
    moves.forEach((m) => {
      g.hands[m.from] = g.hands[m.from].filter((c) => c !== m.card);
      m.card.gave.push(m.from);
      g.hands[m.to].push(m.card);
    });
    // anyone with 4 cards gives their newest non-cursed card back to whoever lost one, to keep 1-for-1 hands of 3
    const over = g.pids.filter((p) => g.hands[p].length > 3);
    const under = g.pids.filter((p) => g.hands[p].length < 3);
    over.forEach((p) => {
      while (g.hands[p].length > 3 && under.length) {
        const u = under[0];
        const card = g.hands[p].find((c) => !has(c, 'cursed') && !moves.some((m) => m.card === c)) || g.hands[p][0];
        g.hands[p] = g.hands[p].filter((c) => c !== card);
        g.hands[u].push(card);
        if (g.hands[u].length >= 3) under.shift();
      }
    });
    g.offers = {};
  }
  flash(g, now, 'twist', { tw: t.id, big: true });
  return true;
}

function evalGoal(g, p, broken) {
  const goal = g.goals[p];
  const hand = g.hands[p];
  const cnt = (h, t) => h.filter((c) => has(c, t)).length;
  const tr = g.trades[p];
  const tgt = goal.target ? g.hands[goal.target] || [] : [];
  switch (goal.id) {
    case 'purist': return cnt(hand, 'antique') >= 2 && cnt(hand, 'cursed') === 0;
    case 'occultist': return cnt(hand, 'cursed') >= 2;
    case 'hoarder': return cnt(hand, 'royal') >= 2;
    case 'anarchist': return cnt(hand, 'royal') === 0;
    case 'gossip': return cnt(hand, 'secret') >= 2;
    case 'exorcist': return cnt(hand, 'cursed') === 0 && cnt(hand, 'secret') === 0;
    case 'glass': return hand.filter((c) => has(c, 'fragile') && !broken.has(c.iid)).length >= 2;
    case 'bull': return cnt(hand, 'fragile') === 0 && tr >= 3;
    case 'dealer': return tr >= 4;
    case 'statue': return tr <= 1;
    case 'curator': return hand.some((c) => c.rid === 'crown');
    case 'saboteur': return cnt(tgt, 'cursed') >= 2;
    case 'rival': return cnt(hand, 'royal') > cnt(tgt, 'royal');
    case 'thief': return hand.some((c) => c.origin === goal.target);
    case 'rainbow': return new Set(hand.flatMap((c) => tagsOf(c))).size >= 4;
    case 'twin': {
      const keys = hand.filter((c) => tagsOf(c).length === 2).map((c) => tagsOf(c).slice().sort().join('+'));
      return new Set(keys).size < keys.length;
    }
    case 'ghost': return g.pids.some((q) => q !== p && g.hands[q].some((c) => has(c, 'cursed') && c.gave.includes(p)));
    case 'snob': return hand.length === 3 && hand.every((c) => has(c, 'antique'));
    default: return false;
  }
}

/** Score one player's hand for this round. Returns {cards:[{card,pts,note}], goal, tax, liar, total} */
export function scorePlayer(g, p) {
  const tw = new Set(revealed(g));
  const hand = g.hands[p];
  const broken = new Set();
  if (tw.has('fragile')) g.pids.forEach((q) => { if (g.trades[q] > 2) g.hands[q].forEach((c) => { if (has(c, 'fragile')) broken.add(c.iid); }); });
  const occult = g.goals[p].id === 'occultist';
  const zero = new Set();
  if (tw.has('scandal')) {
    const roy = hand.filter((c) => has(c, 'royal'));
    const sec = hand.filter((c) => has(c, 'secret'));
    const used = new Set();
    roy.forEach((r) => {
      const s = sec.find((x) => x !== r && !used.has(x.iid) && !used.has(r.iid));
      if (s && !used.has(r.iid)) { used.add(r.iid); used.add(s.iid); }
    });
    used.forEach((id) => zero.add(id));
  }
  const cards = hand.map((c) => {
    let pts;
    let note = '';
    if (broken.has(c.iid)) { pts = 0; note = 'broken'; }
    else if (zero.has(c.iid)) { pts = 0; note = 'scandal'; }
    else if (has(c, 'cursed')) pts = occult ? 0 : -2;
    else pts = 1;
    if (pts && tw.has('roadshow') && has(c, 'antique')) { pts *= 2; note = 'double'; }
    return { iid: c.iid, rid: c.rid, pts, note };
  });
  const tax = tw.has('tax') && hand.some((c) => has(c, 'royal')) && !hand.some((c) => has(c, 'secret')) ? -2 : 0;
  const goal = evalGoal(g, p, broken);
  const liar = g.liar === p ? 2 : 0;
  const total = cards.reduce((a, c) => a + c.pts, 0) + tax + (goal ? 5 : 0) + liar;
  return { cards, goal, tax, liar, total };
}

function finishRound(rs, now) {
  const g = rs.g;
  g.results = {};
  g.pids.forEach((p) => {
    const r = scorePlayer(g, p);
    g.results[p] = r;
    g.totals[p] = (g.totals[p] || 0) + r.total;
  });
  g.phase = 'results';
  flash(g, now, 'results');
}

export default {
  meta: { id: 'collector', emoji: '👑', color: '#c8962e', min: 3, max: 8, minutes: 8, perRound: true },
  settings: [
    { key: 'players', label: 'sPlayers', kind: 'stepper', min: 3, max: 8 },
    { key: 'tradeTime', label: 'sTradeTimer', kind: 'choice', options: [{ v: 240, sec: 240 }, { v: 300, sec: 300 }, { v: 360, sec: 360 }, { v: 420, sec: 420 }] },
    { key: 'rounds', label: 'sRounds', kind: 'choice', options: [{ v: 1 }, { v: 2 }, { v: 3 }] },
    { key: 'difficulty', label: 'sDifficulty', note: 'n_collector', kind: 'choice', options: [{ v: 'easy', label: 'easy' }, { v: 'normal', label: 'normal' }, { v: 'hard', label: 'hard' }] },
  ],
  defaults: () => ({ players: 5, tradeTime: 360, rounds: 3, difficulty: 'normal' }),

  start(rs, { now }) {
    const g = { pids: rs.players.map((p) => p.id), round: 1, totals: {} };
    g.pids.forEach((p) => { g.totals[p] = 0; });
    rs.g = g;
    newRound(rs, now);
    return g;
  },

  act(rs, a) {
    const g = rs.g;
    const { type, from, d, now } = a;
    const inGame = g.pids.includes(from);
    switch (type) {
      case 'ready': {
        if (g.phase !== 'read' || !inGame) return false;
        g.ready[from] = true;
        if (g.pids.every((p) => g.ready[p])) startTrading(rs, now);
        return true;
      }
      case 'begin': {
        if (g.phase !== 'read' || !a.isHost) return false;
        startTrading(rs, now);
        return true;
      }
      case 'offer': {
        if (g.phase !== 'trade' || !inGame || d.to === from || !g.pids.includes(d.to)) return false;
        if (!g.hands[from].some((c) => c.iid === d.iid)) return false;
        if (revealed(g).includes('embargo') && neighbours(g, from, d.to)) return false;
        g.offers[from] = { to: d.to, iid: d.iid, t: now };
        return true;
      }
      case 'cancel': {
        if (!g.offers[from]) return false;
        delete g.offers[from];
        return true;
      }
      case 'decline': {
        const o = g.offers[d.from];
        if (!o || o.to !== from) return false;
        delete g.offers[d.from];
        return true;
      }
      case 'accept': {
        if (g.phase !== 'trade') return false;
        const o = g.offers[d.from];
        if (!o || o.to !== from) return false;
        const giver = d.from;
        const gCard = g.hands[giver].find((c) => c.iid === o.iid);
        const mCard = g.hands[from].find((c) => c.iid === d.iid);
        if (!gCard || !mCard) { delete g.offers[d.from]; return true; }
        g.hands[giver] = g.hands[giver].filter((c) => c !== gCard).concat(mCard);
        g.hands[from] = g.hands[from].filter((c) => c !== mCard).concat(gCard);
        gCard.gave.push(giver);
        mCard.gave.push(from);
        g.trades[giver] += 1;
        g.trades[from] += 1;
        delete g.offers[giver];
        // drop other offers that used a card which just moved
        for (const [k, x] of Object.entries(g.offers)) {
          if (!g.hands[k].some((c) => c.iid === x.iid)) delete g.offers[k];
        }
        flash(g, now, 'swap', { a: giver, b: from });
        return true;
      }
      case 'twist': {
        if (g.phase !== 'trade') return false;
        const t = g.twists.find((x) => !x.shown);
        if (!t || now < t.at - 1500) return false;
        return revealTwist(g, now);
      }
      case 'show': {
        if (!revealed(g).includes('open') || g.shown[from] || !g.hands[from].some((c) => c.iid === d.iid)) return false;
        g.shown[from] = d.iid;
        return true;
      }
      case 'end': {
        if (g.phase !== 'trade' || !a.isHost) return false;
        g.twists.forEach((t) => { if (!t.shown) revealTwist(g, now); });
        g.phase = 'liar';
        g.offers = {};
        flash(g, now, 'timeup', { big: true });
        return true;
      }
      case 'liar': {
        if (g.phase !== 'liar') return false;
        g.liar = d.pid && g.pids.includes(d.pid) ? d.pid : null;
        finishRound(rs, now);
        return true;
      }
      case 'next': {
        if (g.phase !== 'results' || !a.isHost) return false;
        if (g.round >= rs.settings.rounds) {
          g.phase = 'over';
          const top = Math.max(...Object.values(g.totals));
          g.champs = g.pids.filter((p) => g.totals[p] === top);
          flash(g, now, 'over', { big: true });
          return true;
        }
        g.round += 1;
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
    if (g.phase !== 'trade') return false;
    if (now >= g.end) {
      g.twists.forEach((t) => { if (!t.shown) revealTwist(g, now); });
      g.phase = 'liar';
      g.offers = {};
      flash(g, now, 'timeup', { big: true });
      return true;
    }
    // reveal a forgotten twist automatically, 45 s after it unlocked
    const t = g.twists.find((x) => !x.shown);
    if (t && now > t.at + 45000) return revealTwist(g, now);
    return false;
  },

  scoreboard(rs) {
    const g = rs.g;
    return g.pids.map((id) => {
      const p = rs.players.find((x) => x.id === id) || { name: '?', av: '👤', color: '#999' };
      return { label: `${p.av} ${esc(p.name)}`, pts: g.totals[id], color: p.color };
    }).sort((a, b) => b.pts - a.pts);
  },

  flash(f, v) {
    if (f.kind === 'trade') return `<div class="fl-emoji">🤝</div><div class="fl-title">${T('c_trade')}</div>`;
    if (f.kind === 'twist') { const t = TW[f.tw]; return `<div class="fl-emoji">${t.e}</div><div class="fl-sub">${B(D.lines.twist)}</div><div class="fl-title">${B(t.name)}</div>`; }
    if (f.kind === 'swap') {
      if (f.a !== v.me && f.b !== v.me) return '';
      const other = f.a === v.me ? f.b : f.a;
      return `<div class="fl-emoji">🔄</div><div class="fl-title">${T('c_swapped', { name: v.player(other).name })}</div>`;
    }
    if (f.kind === 'timeup') return `<div class="fl-emoji">⏰</div><div class="fl-title">${T('c_timeUp')}</div>`;
    if (f.kind === 'over') return `<div class="fl-emoji">🏆</div><div class="fl-title">${T('gameOver')}</div>`;
    return '';
  },

  view(v) {
    const { g, me, rs } = v;
    let html = `<div class="g-top"><span class="pill">${T('round', { n: g.round })} / ${rs.settings.rounds}</span><span class="pill">⭐ ${g.totals[me] ?? 0} ${T('pts')}</span>
      ${g.phase === 'trade' ? `<span class="pill">🔄 ${T('c_trades', { n: g.trades[me] })}</span>` : ''}</div>`;
    if (g.phase === 'over') return html + overView(v);
    if (g.phase === 'results') return html + resultsView(v);

    if (g.phase === 'read') {
      html += `<div class="role-banner">${T('c_dealt')}</div>`;
      html += goalCard(v) + handCards(v, {});
      html += `<div class="card seat"><h3>🪑 ${T('c_seat')}</h3><div class="seat-row">${g.pids.map((p) => v.chip(p)).join('<span class="arrow">→</span>')}<span class="arrow">↩</span></div></div>`;
      const waiting = g.pids.filter((p) => !g.ready[p]);
      html += g.ready[me]
        ? `<p class="waiting">⏳ ${T('waitingFor', { list: waiting.map((p) => v.player(p).name).join(', ') })}</p>`
        : `<div class="sticky-bar"><button class="btn primary big" data-a="g:ready">👍 ${T('c_ready')}</button></div>`;
      html += `<p class="hint">${T('c_readyWait')}</p>`;
      if (v.isHost && waiting.length) html += `<button class="btn small ghost" data-a="g:begin">⏭️ ${T('c_startNow')}</button>`;
      return html;
    }

    if (g.phase === 'trade') {
      html += timerHtml(g.end, rs.settings.tradeTime * 1000);
      html += twistArea(v);
      // incoming offers first: they need a quick answer
      const incoming = Object.entries(g.offers).filter(([, o]) => o.to === me);
      html += incoming.map(([fromId]) => `<div class="card incoming">
          <p class="inc-title">🔔 ${T('c_incoming', { name: v.player(fromId).name })}</p>
          <p class="hint">${T('c_pickBack')}</p>
          <div class="mini-hand">${g.hands[me].map((c) => `<button class="relic mini" data-a="g:accept" data-v='${JSON.stringify({ from: fromId, iid: c.iid })}'>${relicFace(c)}</button>`).join('')}</div>
          <button class="btn small ghost" data-a="g:decline" data-v='${JSON.stringify({ from: fromId })}'>✕ ${T('c_decline')}</button>
        </div>`).join('');
      const mine = g.offers[me];
      if (mine) {
        html += `<div class="card outgoing">⏳ ${T('c_offered', { name: v.player(mine.to).name })} <button class="btn small ghost" data-a="g:cancel">${T('c_cancelOffer')}</button></div>`;
      }
      html += `<p class="hint">${T('c_tradeHelp')}</p>`;
      const sel = v.local.sel && g.hands[me].some((c) => c.iid === v.local.sel) ? v.local.sel : null;
      html += handCards(v, { selectable: true, sel });
      if (sel) {
        const emb = revealed(g).includes('embargo');
        html += `<div class="card give-to"><h3>${T('c_giveTo')}</h3><div class="give-list">${g.pids.filter((p) => p !== me).map((p) => {
          const blocked = emb && neighbours(g, me, p);
          return `<button class="btn" data-a="g:offer" data-v='${JSON.stringify({ iid: sel, to: p })}' data-clear="1" ${blocked ? 'disabled' : ''}>${v.chip(p)}${blocked ? ' 🚧' : ''}</button>`;
        }).join('')}</div>${emb ? `<p class="hint">🚧 ${T('c_embargoNo')}</p>` : ''}</div>`;
      }
      html += goalCard(v);
      const shownList = Object.entries(g.shown);
      if (revealed(g).includes('open')) {
        if (!g.shown[me]) html += `<div class="card"><p>🪟 ${T('c_pickShow')}</p><div class="mini-hand">${g.hands[me].map((c) => `<button class="relic mini" data-a="g:show" data-v='${JSON.stringify({ iid: c.iid })}'>${relicFace(c)}</button>`).join('')}</div></div>`;
        if (shownList.length) {
          html += `<div class="card"><h3>🪟 ${T('c_shown')}</h3>${shownList.map(([p, iid]) => {
            const c = g.hands[p].find((x) => x.iid === iid);
            return `<div class="shown-row">${v.chip(p)} ${c ? relicFace(c, true) : '—'}</div>`;
          }).join('')}</div>`;
        }
      }
      html += `<div class="card seat"><h3>🪑 ${T('c_seat')}</h3><div class="seat-row">${g.pids.map((p) => v.chip(p)).join('<span class="arrow">→</span>')}<span class="arrow">↩</span></div></div>`;
      if (v.isHost) html += `<button class="btn small ghost" data-a="g:end">⏹️ ${T('c_endTrading')}</button>`;
      return html;
    }

    if (g.phase === 'liar') {
      html += `<div class="role-banner">⏰ ${T('c_timeUp')}</div>`;
      html += `<div class="card"><h3>🤥 ${T('c_liar')}</h3><p>${T('c_liarHelp')}</p>
        <button class="btn" data-a="count">🫵 ${T('start321')}</button>
        <div class="give-list">${g.pids.map((p) => `<button class="btn" data-a="g:liar" data-v='${JSON.stringify({ pid: p })}'>${v.chip(p)}</button>`).join('')}
        <button class="btn ghost" data-a="g:liar" data-v='{"pid":null}'>${T('c_noLiar')}</button></div></div>`;
      html += handCards(v, {}) + goalCard(v);
      return html;
    }
    return html;
  },
};

function relicFace(c, small) {
  const r = RELIC[c.rid];
  return `<span class="relic-emoji">${r.e}</span><span class="relic-name">${small ? Bs(r.name) : B(r.name)}</span>
    <span class="tags">${r.tags.map((t) => tagChip(t)).join('')}</span>`;
}

function tagChip(t) {
  const tg = D.tags[t];
  return `<span class="rtag" style="--tg:${tg.color}">${tg.e} ${Bs(tg.name)}</span>`;
}

function handCards(v, { selectable, sel }) {
  const { g, me } = v;
  return `<h3 class="sec-title">${B(D.lines.yourHand)}</h3><div class="relics">${g.hands[me].map((c) => {
    const r = RELIC[c.rid];
    const on = sel === c.iid;
    const attrs = selectable ? `data-l="sel" data-toggle data-v='${JSON.stringify(c.iid)}'` : '';
    const cursed = r.tags.includes('cursed');
    return `<${selectable ? 'button' : 'div'} class="relic ${on ? 'on' : ''} ${cursed ? 'cursed' : ''}" ${attrs}>
      <span class="relic-emoji">${r.e}</span>
      <span class="relic-name">${B(r.name)}</span>
      <span class="relic-story">${Bs(r.story)}</span>
      <span class="tags">${r.tags.map((t) => tagChip(t)).join('')}</span>
    </${selectable ? 'button' : 'div'}>`;
  }).join('')}</div>`;
}

function goalCard(v) {
  const { g, me } = v;
  const goal = g.goals[me];
  const o = OBJ[goal.id];
  const vars = goal.target ? { P: v.player(goal.target).name } : undefined;
  return `<div class="card goal"><div class="goal-label">🎯 ${Bs(D.lines.yourGoal)}</div><div class="goal-name">${B(o.name)}</div><div class="goal-text">${B(o.text, vars)}</div></div>`;
}

function twistArea(v) {
  const { g } = v;
  const now = v.now();
  let html = '';
  g.twists.filter((t) => t.shown).forEach((t) => {
    const tw = TW[t.id];
    html += `<div class="card twist"><div class="tw-head">${tw.e} ${Bs(D.lines.twist)}: ${B(tw.name)}</div>${B(tw.text)}
      ${t.id === 'black' && g.blackUntil > now ? timerHtml(g.blackUntil, 60000) : ''}</div>`;
  });
  const next = g.twists.find((t) => !t.shown);
  if (next) {
    html += now >= next.at - 1500
      ? `<button class="btn twist-btn" data-a="g:twist">🎲 ${T('c_revealTwist')}</button>`
      : `<p class="hint">🔒 ${T('c_twistSoon')}</p>`;
  }
  return html;
}

function resultsView(v) {
  const { g, me, rs } = v;
  const order = g.pids.slice().sort((a, b) => g.results[b].total - g.results[a].total);
  const tw = revealed(g).map((id) => `<span class="tag">${TW[id].e} ${tx(TW[id].name)}</span>`).join(' ');
  let html = `<h2 class="sec-title">📊 ${T('c_results')}</h2><p>${tw}</p>`;
  html += order.map((p) => {
    const r = g.results[p];
    const goal = OBJ[g.goals[p].id];
    const vars = g.goals[p].target ? { P: v.player(g.goals[p].target).name } : undefined;
    return `<div class="card result ${p === me ? 'mine' : ''}">
      <div class="res-head">${v.chip(p)}<b class="res-total">${r.total > 0 ? '+' : ''}${r.total}</b></div>
      <div class="res-cards">${r.cards.map((c) => `<div class="res-card"><span>${RELIC[c.rid].e} ${tx(RELIC[c.rid].name)}${c.note === 'broken' ? ' 💥' : ''}${c.note === 'scandal' ? ' 📰' : ''}${c.note === 'double' ? ' ×2' : ''}</span><b>${c.pts > 0 ? '+' : ''}${c.pts}</b></div>`).join('')}
      ${r.tax ? `<div class="res-card"><span>💰 ${tx(TW.tax.name)}</span><b>${r.tax}</b></div>` : ''}
      <div class="res-card ${r.goal ? 'good' : 'bad'}"><span>🎯 ${tx(goal.name)}: ${tx(goal.text, vars)}</span><b>${r.goal ? '+5' : '✗'}</b></div>
      ${r.liar ? `<div class="res-card good"><span>🤥 ${T('c_liar')}</span><b>+2</b></div>` : ''}</div>
      <p class="muted">${T('c_trades', { n: g.trades[p] })} · ${T('scores')}: ${g.totals[p]}</p>
    </div>`;
  }).join('');
  if (v.isHost) html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:next">${g.round >= rs.settings.rounds ? '🏆' : '➡️'} ${g.round >= rs.settings.rounds ? T('gameOver') : T('nextRound')}</button></div>`;
  else html += `<p class="waiting">⏳ ${T('waitHost', { name: v.player(rs.hostId).name })}</p>`;
  return html;
}

function overView(v) {
  const { g, rs } = v;
  const rows = g.pids.slice().sort((a, b) => g.totals[b] - g.totals[a]);
  return `<div class="over"><div class="fl-emoji">🏆</div><h2>${g.champs.map((p) => T('wins', { name: v.player(p).name })).join(' ')}</h2></div>
    <div class="card scores"><ol class="score-list">${rows.map((p) => `<li style="--pc:${v.player(p).color}"><span>${v.chip(p)}</span><b>${g.totals[p]}</b></li>`).join('')}</ol></div>
    ${v.isHost ? `<button class="btn primary big" data-a="g:again">🔁 ${T('playAgain')}</button> <button class="btn" data-a="lobby">🏠 ${T('toLobby')}</button>` : ''}`;
  void rs;
}
