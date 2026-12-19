// Secret Sticker: everyone gets a secret word, number or famous person.
// "Everyone but you": your phone hides your own secret and shows everyone else's; you ask questions to find yours.
// "Only you": you see your own secret; in the hot seat the others ask you questions until someone guesses it.
import { DATA } from '../data.js';
import { T, B, Bs, esc, tx } from '../ui.js';
import { shuffle, timerHtml, flash } from '../common.js';

const D = DATA.sticker;
const L = D.lines;

function entry(g, pid) {
  const v = g.secret[pid];
  if (g.mode === 'numbers') return null;
  return g.mode === 'people' ? D.people[v] : D.words[v];
}

function deal(rs, now) {
  const g = rs.g;
  g.secret = {};
  if (g.mode === 'numbers') {
    const max = rs.settings.range;
    let bag = [];
    g.pids.forEach((p) => {
      if (!bag.length) bag = shuffle(Array.from({ length: max }, (_, i) => i + 1));
      g.secret[p] = bag.pop();
    });
  } else {
    const list = g.mode === 'people' ? D.people : D.words;
    g.pids.forEach((p) => {
      if (!g.deck.length) g.deck = shuffle(list.map((_, i) => i));
      g.secret[p] = g.deck.pop();
    });
  }
  g.order = shuffle(g.pids.slice());
  g.turn = 0;
  g.done = {};
  g.places = 0;
  g.gains = {};
  g.pids.forEach((p) => { g.gains[p] = 0; });
  g.phase = 'play';
  g.end = turnEnd(rs, now);
  flash(g, now, 'deal', { big: true });
}

function turnEnd(rs, now) {
  const t = rs.settings.turnTime;
  return t ? now + t * 1000 : null;
}

function addPts(g, p, n) { g.scores[p] += n; g.gains[p] += n; }

/** Move to the next player who is still playing. Ends the round when nobody is left. */
function advance(rs, now, fromCurrent = true) {
  const g = rs.g;
  const n = g.order.length;
  for (let k = fromCurrent ? 1 : 0; k <= n; k++) {
    const i = (g.turn + k) % n;
    if (!g.done[g.order[i]]) { g.turn = i; g.end = turnEnd(rs, now); return; }
  }
  roundOver(rs, now);
}

function roundOver(rs, now) {
  const g = rs.g;
  g.phase = 'reveal';
  g.end = null;
  flash(g, now, 'over', { big: true });
}

const current = (g) => g.order[g.turn];

export default {
  meta: { id: 'sticker', emoji: '🏷️', color: '#e8590c', min: 2, max: 20, maxPlus: true, minutes: 5, perRound: true },
  settings: [
    { key: 'players', label: 'sPlayers', kind: 'stepper', min: 2, max: 20 },
    { key: 'mode', label: 'k_mode', kind: 'choice', options: [{ v: 'words', label: 'k_words' }, { v: 'numbers', label: 'k_numbers' }, { v: 'people', label: 'k_people' }] },
    { key: 'see', label: 'k_see', note: 'n_see', kind: 'choice', options: [{ v: 'others', label: 'k_seeOthers' }, { v: 'me', label: 'k_seeMe' }] },
    { key: 'range', label: 'k_range', note: 'n_range', kind: 'choice', options: [{ v: 20, label: 'k_r20' }, { v: 100, label: 'k_r100' }, { v: 1000, label: 'k_r1000' }] },
    { key: 'hint', label: 'k_hint', kind: 'choice', options: [{ v: 'on', label: 'on' }, { v: 'off', label: 'off' }] },
    { key: 'turnTime', label: 'k_turnTime', note: 'n_turnTime', kind: 'choice', options: [{ v: 0, sec: 0 }, { v: 30, sec: 30 }, { v: 60, sec: 60 }, { v: 120, sec: 120 }] },
  ],
  defaults: () => ({ players: 6, mode: 'words', see: 'others', range: 100, hint: 'on', turnTime: 0 }),

  start(rs, { now }) {
    const s = rs.settings;
    const g = { pids: rs.players.map((p) => p.id), round: 1, scores: {}, mode: s.mode, see: s.see, deck: [] };
    g.pids.forEach((p) => { g.scores[p] = 0; });
    rs.g = g;
    deal(rs, now);
    return g;
  },

  act(rs, a) {
    const g = rs.g;
    const { type, from, d, now } = a;
    const inGame = g.pids.includes(from);
    if (!inGame && !a.isHost) return false;
    const play = g.phase === 'play';
    switch (type) {
      // ----- Everyone but you -----
      case 'next':
        if (!play || g.see !== 'others') return false;
        advance(rs, now);
        return true;
      case 'got':
      case 'giveup': {
        if (!play || g.see !== 'others' || !inGame || g.done[from]) return false;
        const ok = type === 'got';
        g.done[from] = { ok, place: ok ? ++g.places : 0 };
        if (ok) addPts(g, from, g.places === 1 ? 2 : 1);
        flash(g, now, ok ? 'got' : 'gave', { pid: from });
        if (current(g) === from) advance(rs, now);
        else if (g.pids.every((p) => g.done[p])) roundOver(rs, now);
        return true;
      }
      // ----- Only you -----
      case 'guessed':
      case 'nobody': {
        if (!play || g.see !== 'me') return false;
        const hot = current(g);
        if (from !== hot && !a.isHost) return false;
        if (type === 'guessed') {
          if (!g.pids.includes(d.by) || d.by === hot) return false;
          g.done[hot] = { ok: true, by: d.by };
          addPts(g, d.by, 1);
        } else g.done[hot] = { ok: false };
        flash(g, now, 'shown', { pid: hot });
        advance(rs, now);
        return true;
      }
      // ----- both -----
      case 'end':
        if (!play || !a.isHost) return false;
        roundOver(rs, now);
        return true;
      case 'newround':
        if (g.phase !== 'reveal') return false;
        g.round += 1;
        deal(rs, now);
        return true;
      default:
        return false;
    }
  },

  tick(rs, now) {
    const g = rs.g;
    if (g.phase !== 'play' || !g.end || now < g.end) return false;
    if (g.see === 'me') {
      const hot = current(g);
      g.done[hot] = { ok: false };
      flash(g, now, 'shown', { pid: hot });
    }
    advance(rs, now);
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
    if (f.kind === 'deal') return `<div class="fl-emoji">🏷️</div><div class="fl-title">${T('k_round', { n: g.round })}</div><p>${T('k_nextRound')}</p>`;
    if (f.kind === 'over') return `<div class="fl-emoji">🎉</div><div class="fl-title">${T('k_roundOver')}</div>`;
    const name = v.player(f.pid).name;
    if (f.kind === 'got') return `<div class="fl-emoji">✅</div><div class="fl-title">${esc(name)}: ${T('k_gotPlace', { n: g.done[f.pid] ? g.done[f.pid].place : '' })}</div><div class="sk-flash-secret">${secretHtml(g, f.pid)}</div>`;
    if (f.kind === 'gave') return `<div class="fl-emoji">🏳️</div><div class="fl-title">${esc(name)}: ${T('k_gaveUp')}</div><div class="sk-flash-secret">${secretHtml(g, f.pid)}</div>`;
    if (f.kind === 'shown') {
      const r = g.done[f.pid];
      const who = r && r.ok ? T('k_guessedBy', { name: v.player(r.by).name }) : T('k_nobodyGot');
      return `<div class="fl-emoji">${r && r.ok ? '🎉' : '🙈'}</div><div class="fl-title">${esc(name)}</div><div class="sk-flash-secret">${secretHtml(g, f.pid)}</div><p>${who}</p>`;
    }
    return '';
  },

  view(v) {
    const { g, me, rs } = v;
    let html = `<div class="g-top"><span class="pill">🏷️ ${T('k_round', { n: g.round })}</span><span class="pill">${modeLabel(g, rs)}</span><span class="pill">⭐ ${g.scores[me] ?? 0} ${T('pts')}</span></div>`;
    if (g.phase === 'reveal') return html + revealView(v);
    html += g.see === 'others' ? othersView(v) : meView(v);
    if (v.isHost) html += `<button class="btn small ghost" data-a="g:end">⏭️ ${T('k_endRound')}</button>`;
    return html;
  },
};

function modeLabel(g, rs) {
  if (g.mode === 'numbers') return `🔢 1–${rs.settings.range}`;
  return g.mode === 'people' ? `🧑 ${T('k_people')}` : `🔤 ${T('k_words')}`;
}

/** The secret itself: a bilingual card (words, people) or a big number. */
function secretHtml(g, pid) {
  if (g.mode === 'numbers') return `<span class="sk-num">${g.secret[pid]}</span>`;
  const e = entry(g, pid);
  const cat = D.cats[e.c];
  return `<span class="cc-cat">${cat.e} ${Bs(cat.name)}</span><span class="sk-word">${B(e)}</span>`;
}

/** What the guesser is allowed to know: the category, or the number range. */
function hintHtml(v, pid) {
  const { g, rs } = v;
  if (g.mode === 'numbers') return `<p class="sk-hint">🔢 ${Bs(L.between, { a: 1, b: rs.settings.range })}</p>`;
  if (rs.settings.hint !== 'on') return '';
  const c = D.cats[entry(g, pid).c];
  const cat = D.broad[c.h] || c; // broad group only, so the hint does not give too much away
  return `<p class="sk-hint">${Bs(L.category)}: <b>${cat.e}</b> ${Bs(cat.name)}</p>`;
}

function statusTag(v, p) {
  const r = v.g.done[p];
  if (!r) return '';
  if (v.g.see === 'me') return r.ok ? `<span class="ptag">🎉 ${T('k_guessedBy', { name: v.player(r.by).name })}</span>` : `<span class="ptag away">🙈 ${T('k_nobodyGot')}</span>`;
  return r.ok ? `<span class="ptag you">✅ ${T('k_gotPlace', { n: r.place })}</span>` : `<span class="ptag away">🏳️ ${T('k_gaveUp')}</span>`;
}

function myLabel(g) {
  return g.mode === 'numbers' ? L.yourNumber : g.mode === 'people' ? L.yourPerson : L.yourWord;
}

// ----- Everyone but you -----
function othersView(v) {
  const { g, me, rs } = v;
  let html = '';
  const mine = g.done[me];
  if (g.pids.includes(me)) {
    if (mine) {
      html += `<div class="card clue-card sk-mine"><span class="rc-label">${Bs(myLabel(g))} ${statusTag(v, me)}</span><span class="cc-clue">${secretHtml(g, me)}</span></div>`;
    } else {
      html += `<div class="card clue-card hidden sk-mine"><span class="rc-label">🙈 ${Bs(myLabel(g))}</span><span class="rc-hidden">❓</span>
        <span class="cc-help">${Bs(L.hiddenHelp)}</span>${hintHtml(v, me)}</div>`;
    }
  }
  const asker = current(g);
  html += `<div class="card sk-turn">${timerHtml(g.end, rs.settings.turnTime * 1000)}
    <h3>🎤 ${T('k_asking')}: ${v.chip(asker)}</h3>
    ${asker === me ? `<p class="sk-you">👉 ${T('k_yourTurn')}</p>` : ''}
    <button class="btn" data-a="g:next">➡️ ${T('k_next')}</button></div>`;
  if (g.pids.includes(me) && !mine) {
    if (v.local.sure) {
      html += `<div class="card sk-sure"><p><b>${T('k_sure')}</b></p>
        <button class="btn primary" data-a="g:got" data-clear="1">✅ ${T('k_yesRight')}</button>
        <button class="btn ghost" data-l="sure" data-v="false">${T('k_cancel')}</button></div>`;
    } else {
      html += `<div class="sticky-bar sk-actions"><button class="btn primary big" data-l="sure" data-v="true">🎯 ${T('k_gotIt')}</button>
        <button class="btn ghost small" data-a="g:giveup">🏳️ ${T('k_giveUp')}</button></div>`;
    }
  }
  const others = g.order.filter((p) => p !== me);
  html += `<div class="card"><h3>👀 ${tx(L.theirs)}</h3><div class="sk-list">${others.map((p) => `
    <div class="sk-row ${p === asker ? 'now' : ''} ${g.done[p] ? 'done' : ''}">
      <div class="sk-who">${v.chip(p)} ${p === asker ? '🎤' : ''} ${statusTag(v, p)}</div>
      <div class="sk-secret">${secretHtml(g, p)}</div>
    </div>`).join('')}</div></div>`;
  return html;
}

// ----- Only you -----
function meView(v) {
  const { g, me, rs } = v;
  const hot = current(g);
  let html = '';
  if (hot === me) {
    html += `<div class="card clue-card sk-hot"><span class="cc-role">🔥 ${T('k_youHot')}</span>
      <span class="cc-help">${Bs(L.hotHelp)}</span>
      <span class="cc-clue">${secretHtml(g, me)}</span>${timerHtml(g.end, rs.settings.turnTime * 1000)}</div>`;
    if (v.local.who) {
      html += `<div class="card"><h3>🎉 ${T('k_whoGot')}</h3><div class="target-list">${g.pids.filter((p) => p !== me).map((p) => `<button class="btn target" data-a="g:guessed" data-clear="1" data-v='${JSON.stringify({ by: p })}'>${v.chip(p)}</button>`).join('')}</div>
        <button class="btn ghost small" data-l="who" data-v="false">${T('k_cancel')}</button></div>`;
    } else {
      html += `<div class="sticky-bar sk-actions"><button class="btn primary big" data-l="who" data-v="true">🎉 ${T('k_whoGot')}</button>
        <button class="btn ghost small" data-a="g:nobody">🙈 ${T('k_nobody')}</button></div>`;
    }
  } else {
    html += `<div class="card sk-turn">${timerHtml(g.end, rs.settings.turnTime * 1000)}
      <h3>🔥 ${T('k_hotSeat')}: ${v.chip(hot)}</h3>
      <p class="sk-you">❓ ${T('k_askThem', { name: v.player(hot).name })}</p>${hintHtml(v, hot)}
      ${v.isHost ? `<button class="btn small ghost" data-a="g:nobody">🙈 ${T('k_nobody')}</button>` : ''}</div>`;
    if (g.pids.includes(me)) {
      const peek = v.local.peek;
      html += `<button class="card clue-card ${peek || g.done[me] ? '' : 'hidden'} sk-mine" data-l="peek" data-toggle data-v="true">
        <span class="rc-label">🤫 ${Bs(myLabel(g))} ${statusTag(v, me)}</span>
        ${peek || g.done[me] ? `<span class="cc-clue">${secretHtml(g, me)}</span>` : `<span class="rc-hidden">❓</span><span class="rc-text">👆 ${T('k_peek')}</span>`}
        <span class="cc-help">${Bs(L.keepHelp)}</span></button>`;
    }
  }
  const shown = g.order.filter((p) => g.done[p]);
  if (shown.length) {
    html += `<div class="card"><h3>📜 ${T('k_allSecrets')}</h3><div class="sk-list">${shown.map((p) => `
      <div class="sk-row done"><div class="sk-who">${v.chip(p)} ${statusTag(v, p)}</div><div class="sk-secret">${secretHtml(g, p)}</div></div>`).join('')}</div></div>`;
  }
  return html;
}

function revealView(v) {
  const { g } = v;
  let html = `<div class="card reveal good"><div class="fl-emoji">🎉</div><h2>${T('k_roundOver')}</h2></div>`;
  html += `<div class="card"><h3>📜 ${T('k_allSecrets')}</h3><div class="sk-list">${g.order.map((p) => `
    <div class="sk-row"><div class="sk-who">${v.chip(p)} ${statusTag(v, p) || `<span class="ptag away">${T('k_notYet')}</span>`}</div><div class="sk-secret">${secretHtml(g, p)}</div></div>`).join('')}</div></div>`;
  const rows = g.pids.slice().sort((a, b) => g.scores[b] - g.scores[a]);
  html += `<div class="card scores"><h3>🏆 ${T('scores')}</h3><ol class="score-list">${rows.map((p) => `<li style="--pc:${v.player(p).color}"><span>${v.chip(p)}</span><b>${g.gains[p] ? `<small class="gain">+${g.gains[p]}</small> ` : ''}${g.scores[p]}</b></li>`).join('')}</ol></div>`;
  html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:newround">🔁 ${T('k_nextRound')}</button></div>`;
  if (v.isHost) html += `<button class="btn small ghost" data-a="lobby">🏠 ${T('toLobby')}</button>`;
  return html;
}
