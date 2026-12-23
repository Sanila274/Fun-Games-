// Code Names: Red vs Blue. Spymasters see a secret colour map of 25 words and give one-word clues out loud.
import { DATA } from '../data.js';
import { store } from '../net.js';
import { T, B, Bs, esc, plain } from '../ui.js';
import { shuffle, timerHtml, flash, TEAM_COLORS, TEAM_EMOJI } from '../common.js';
import { WORDS, EVERYDAY } from './codenames-words.js';

const L = DATA.codenames.lines;
const NAMES = ['d_red', 'd_blue'];
const NEUTRAL = 2;
const ASSASSIN = 3;
const SIZE = 25;
const REMEMBER = 1000; // words that will not come back yet (40 games)
const NO_LIMIT = -1; // the "∞" clue number
const MARK = ['◆', '●', '', '☠'];
const KEY_CLASS = ['red', 'blue', 'neutral', 'assassin'];

// the people on the cards that get laid over guessed words
const AGENTS = ['🕵️', '🕵️‍♀️', '💂', '👩‍✈️', '🧑‍🚀', '👨‍💼', '👩‍🔬', '🤵', '🧕'];
const FACES = [AGENTS, AGENTS, ['👩‍🌾', '🧑‍🍳', '👵', '👷', '🧑‍🎨', '👴', '👩‍🏫'], ['💀']];
const CARD_NAMES = [L.redAgent, L.blueAgent, L.civilian, L.assassin];

const teamName = (i) => `${TEAM_EMOJI[i]} ${T(NAMES[i])}`;
const teamPlain = (i) => `${TEAM_EMOJI[i]} ${plain(NAMES[i])}`;
const teamOf = (g, p) => g.teams.findIndex((t) => t.pids.includes(p));
const left = (g, team) => g.board.filter((c) => c.k === team && !c.open).length;

// ----- dealing -----

/** Two words clash if they share an English word or two Chinese characters in a row ("dragon" and "dragon dance"). */
function parts(w) {
  const zh = [...w.zh];
  return [...w.en.toLowerCase().split(/[ -]/), ...zh.slice(1).map((c, i) => zh[i] + c)];
}

/** 25 random words, skipping the ones played lately. `recent` runs from oldest to newest. */
export function drawWords(poolSize, recent) {
  const old = new Set(recent);
  const all = Array.from({ length: poolSize }, (_, i) => i);
  // the played ones stay at the end as a reserve, oldest first
  const order = [...shuffle(all.filter((i) => !old.has(i))), ...recent.filter((i) => i < poolSize)];
  const seen = new Set();
  const out = [];
  for (const i of order) {
    const p = parts(WORDS[i]);
    if (p.some((x) => seen.has(x))) continue;
    p.forEach((x) => seen.add(x));
    out.push(i);
    if (out.length === SIZE) break;
  }
  return out;
}

/** Words played lately in this room or on this phone, so a new room does not repeat last week's words. */
function recentWords(rs) {
  let mine = [];
  try { mine = JSON.parse(store.get('cnUsed') || '[]'); } catch (e) { mine = []; }
  if (!Array.isArray(mine)) mine = [];
  return [...new Set([...mine, ...(rs.cnUsed || [])])].filter((i) => Number.isInteger(i) && i >= 0 && i < WORDS.length);
}

/** The card laid over a guessed word: a red agent, a blue agent, a civilian or the assassin. The word shows through, faded. */
function coverCard(g, i, cls = '') {
  const { k, w } = g.board[i];
  const faces = FACES[k];
  return `<span class="cn-card ${KEY_CLASS[k]} ${cls}"><span class="cn-face">${faces[(i + g.round) % faces.length]}</span>
    <span class="cn-role">${B(CARD_NAMES[k])}</span><span class="cn-under">${B(WORDS[w])}</span></span>`;
}

function deal(rs, now) {
  const g = rs.g;
  const recent = recentWords(rs);
  const drawn = drawWords(rs.settings.words === 'easy' ? EVERYDAY : WORDS.length, recent);
  const fresh = new Set(drawn);
  rs.cnUsed = [...recent.filter((i) => !fresh.has(i)), ...drawn].slice(-REMEMBER);
  store.set('cnUsed', JSON.stringify(rs.cnUsed));
  g.first = Math.floor(Math.random() * 2);
  const key = shuffle([...Array(9).fill(g.first), ...Array(8).fill(1 - g.first), ...Array(7).fill(NEUTRAL), ASSASSIN]);
  g.board = drawn.map((w, i) => ({ w, k: key[i], open: false }));
  g.turn = g.first;
  g.turnNo = 1;
  g.log = [];
  g.winner = null;
  g.last = null;
  toClue(rs, now);
  flash(g, now, 'turn', { team: g.turn, big: true });
}

// ----- turns -----
const timerEnd = (rs, now) => (rs.settings.turnTime ? now + rs.settings.turnTime * 1000 : null);

function toClue(rs, now) {
  const g = rs.g;
  g.phase = 'clue';
  g.clue = null;
  g.timeUp = false;
  g.end = timerEnd(rs, now);
}

function endTurn(rs, now, why) {
  const g = rs.g;
  const from = g.turn;
  g.turn = 1 - g.turn;
  g.turnNo += 1;
  toClue(rs, now);
  // show the card that ended the turn, big, before the next team starts
  const card = ['neutral', 'theirs', 'done'].includes(why) ? g.last.i : null;
  flash(g, now, 'turn', { team: g.turn, from, why, card, big: true });
}

function finish(g, now, winner, boom) {
  g.phase = 'over';
  g.winner = winner;
  g.boom = boom;
  g.end = null;
  g.wins[winner] += 1;
  flash(g, now, 'over', { big: true });
}

function open(rs, i, now) {
  const g = rs.g;
  const cell = g.board[i];
  cell.open = true;
  g.last = { i, t: now };
  g.log[g.log.length - 1].hits.push(cell.k);
  if (cell.k === ASSASSIN) { finish(g, now, 1 - g.turn, true); return; }
  if (cell.k !== NEUTRAL && !left(g, cell.k)) { finish(g, now, cell.k, false); return; }
  if (cell.k !== g.turn) { endTurn(rs, now, cell.k === NEUTRAL ? 'neutral' : 'theirs'); return; }
  g.clue.guessed += 1;
  if (g.clue.max && g.clue.guessed >= g.clue.max) endTurn(rs, now, 'done');
}

export default {
  meta: { id: 'codenames', emoji: '🔐', color: '#7048e8', min: 4, max: 20, maxPlus: true, minutes: 15, perRound: false, team: true, teamNames: NAMES },
  settings: [
    { key: 'perTeam', label: 'sPerTeam', kind: 'stepper', min: 2, max: 10 },
    { key: 'words', label: 's_cWords', note: 'n_cWords', noteVars: { easy: rough(EVERYDAY), all: rough(WORDS.length) }, kind: 'choice', options: [{ v: 'easy', label: 'c_easy' }, { v: 'all', label: 'c_all' }] },
    { key: 'turnTime', label: 's_cTimer', kind: 'choice', options: [{ v: 0, sec: 0 }, { v: 60, sec: 60 }, { v: 120, sec: 120 }, { v: 180, sec: 180 }] },
  ],
  defaults: () => ({ teams: 2, perTeam: 3, words: 'all', turnTime: 0 }),

  start(rs) {
    const before = rs.g; // set when a new game follows straight on
    let groups = [0, 1].map((i) => rs.players.filter((p) => p.team === i).map((p) => p.id));
    if (groups.some((x) => x.length < 2)) {
      groups = [[], []];
      shuffle(rs.players.map((p) => p.id)).forEach((id, i) => groups[i % 2].push(id));
      rs.players.forEach((p) => { p.team = groups[0].includes(p.id) ? 0 : 1; });
    }
    const g = {
      pids: rs.players.map((p) => p.id),
      // the spymaster job moves to the next person each game
      teams: groups.map((pids, i) => {
        const at = before ? pids.indexOf(before.teams[i].spy) : Math.floor(Math.random() * pids.length) - 1;
        return { pids, spy: pids[(at + 1) % pids.length] };
      }),
      round: before ? before.round + 1 : 1,
      wins: before ? before.wins : [0, 0],
      phase: 'setup',
    };
    rs.g = g;
    return g;
  },

  act(rs, a) {
    const g = rs.g;
    const { type, from, d, now } = a;
    const my = teamOf(g, from);
    const isSpy = my >= 0 && g.teams[my].spy === from;
    const myTurn = my >= 0 && my === g.turn;
    switch (type) {
      case 'spy':
        if (g.phase !== 'setup' || my < 0) return false;
        g.teams[my].spy = from;
        return true;
      case 'deal':
        if (g.phase !== 'setup' || !(isSpy || a.isHost)) return false;
        deal(rs, now);
        return true;
      case 'redeal':
        if (g.phase !== 'clue' || !a.isHost || g.turnNo !== 1) return false;
        deal(rs, now);
        return true;
      case 'clue': {
        if (g.phase !== 'clue' || !isSpy || !myTurn) return false;
        const { n } = d;
        if (!Number.isInteger(n) || n < NO_LIMIT || n > 9) return false;
        const text = String(d.text || '').trim().slice(0, 24);
        // official rule: the number plus one extra guess; 0 and ∞ have no limit
        g.clue = { n, text, max: n > 0 ? n + 1 : 0, guessed: 0 };
        g.log.push({ team: my, n, text, hits: [] });
        g.phase = 'guess';
        g.end = timerEnd(rs, now);
        flash(g, now, 'clue', { team: my, big: true });
        return true;
      }
      case 'guess': {
        if (g.phase !== 'guess' || !myTurn || isSpy) return false;
        const cell = g.board[d.i];
        // d.turn stops a late tap from an earlier turn
        if (!cell || cell.open || d.turn !== g.turnNo) return false;
        open(rs, d.i, now);
        return true;
      }
      case 'stop':
        if (g.phase !== 'guess' || !myTurn || isSpy || !g.clue.guessed || d.turn !== g.turnNo) return false;
        endTurn(rs, now, 'stop');
        return true;
      case 'skip':
        if (!a.isHost || !['clue', 'guess'].includes(g.phase) || d.turn !== g.turnNo) return false;
        endTurn(rs, now, 'stop');
        return true;
      case 'again':
        if (g.phase !== 'over' || !a.isHost) return false;
        this.start(rs);
        return true;
      default:
        return false;
    }
  },

  tick(rs, now) {
    const g = rs.g;
    if (!g.end || now < g.end) return false;
    if (g.phase === 'guess') { endTurn(rs, now, 'time'); return true; }
    if (g.phase === 'clue' && !g.timeUp) {
      g.timeUp = true; // the spymaster still has to give a clue, so only nudge them
      flash(g, now, 'time');
      return true;
    }
    return false;
  },

  scoreboard(rs) {
    return rs.g.wins.map((n, i) => ({ label: teamName(i), pts: n, color: TEAM_COLORS[i] }));
  },

  flash(f, v) {
    const g = v.g;
    if (f.kind === 'clue' && g.clue) {
      return `<div class="fl-emoji">${TEAM_EMOJI[f.team]}</div><div class="fl-title">${clueHtml(g.clue)}</div>`;
    }
    if (f.kind === 'time') return `<div class="fl-emoji">⏰</div><div class="fl-title">${T('c_timeUp')}</div>`;
    if (f.kind === 'turn') {
      const why = { neutral: T('c_neutral'), theirs: T('c_theirs', { team: teamPlain(f.team) }), time: T('c_timeUp') }[f.why];
      const top = Number.isInteger(f.card) ? coverCard(g, f.card, 'big') : `<div class="fl-emoji">${TEAM_EMOJI[f.team]}</div>`;
      return `${top}${why ? `<p>${why}</p>` : ''}<div class="fl-title">${T('c_turnOf', { team: teamPlain(f.team) })}</div>`;
    }
    if (f.kind === 'over') return `${coverCard(g, g.last.i, 'big')}${g.boom ? `<p>${T('c_boom')}</p>` : ''}<div class="fl-title">${T('c_wins', { team: teamPlain(g.winner) })}</div>`;
    return '';
  },

  view(v) {
    const { g } = v;
    if (g.phase === 'setup') return setupView(v);
    const my = teamOf(g, v.me);
    const isSpy = my >= 0 && g.teams[my].spy === v.me;
    let html = `<div class="cn-score">${[0, 1].map((i) => `<div class="cn-team ${g.phase !== 'over' && g.turn === i ? 'now' : ''}" style="--tc:${TEAM_COLORS[i]}" title="${esc(plain('c_wordsLeft'))}">
      <span>${teamName(i)}${my === i ? ` <small>(${T('you')})</small>` : ''}</span><b>${left(g, i)}</b></div>`).join('')}</div>`;
    html += g.phase === 'over' ? overHead(v) : statusHtml(v, my, isSpy);
    html += boardHtml(v, my, isSpy);
    if (g.phase === 'over') {
      if (v.isHost) html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:again">🔁 ${T('c_again')}</button></div><button class="btn small ghost" data-a="lobby">🏠 ${T('toLobby')}</button>`;
    } else {
      html += actionsHtml(v, my, isSpy);
    }
    html += logHtml(g) + teamsHtml(v);
    if (v.isHost && g.phase !== 'over') {
      html += `<div class="cn-host">${g.phase === 'clue' && g.turnNo === 1 ? `<button class="btn small ghost" data-a="g:redeal">🔀 ${T('c_redeal')}</button>` : ''}
        <button class="btn small ghost" data-a="g:skip" data-v='{"turn":${g.turnNo}}'>⏭️ ${T('c_skip')}</button></div>`;
    }
    return html;
  },
};

/** 2853 → "2,800" */
function rough(n) { return (Math.floor(n / 100) * 100).toLocaleString('en-US'); }

const numLabel = (n) => (n === NO_LIMIT ? '∞' : String(n));
const clueHtml = (c) => `${c.text ? `“${esc(c.text)}”` : `<span class="muted">${T('c_noWord')}</span>`} <b class="cn-num">${numLabel(c.n)}</b>`;

// ----- views -----
function setupView(v) {
  const { g, me } = v;
  const my = teamOf(g, me);
  const isSpy = my >= 0 && g.teams[my].spy === me;
  let html = `<div class="g-top"><span class="pill">🎯 ${T('c_board', { n: g.round })}</span>${g.wins.map((n, i) => `<span class="pill">${teamName(i)} <b>${n}</b></span>`).join('')}</div>
    <div class="card"><h3>🔐 ${T('c_chooseSpy')}</h3><p class="hint">${T('c_chooseHelp')}</p>${teamRows(v)}
    ${my < 0 ? '' : isSpy ? `<p class="waiting">⭐ ${T('c_youSpy')}</p>` : `<button class="btn" data-a="g:spy">⭐ ${T('c_beSpy')}</button>`}</div>`;
  html += isSpy || v.isHost
    ? `<div class="sticky-bar"><button class="btn primary big" data-a="g:deal">🃏 ${T('c_deal')}</button></div>`
    : `<p class="waiting">⏳ ${T('c_waitDeal')}</p>`;
  return html;
}

function teamRows(v) {
  return `<div class="teams-mini">${v.g.teams.map((t, i) => `<div class="tm" style="--tc:${TEAM_COLORS[i]}"><b>${teamName(i)}</b>
    ${[t.spy, ...t.pids.filter((p) => p !== t.spy)].map((p) => `<span>${v.chip(p)}${p === t.spy ? ` <small>⭐ ${T('c_spy')}</small>` : ''}</span>`).join('')}</div>`).join('')}</div>`;
}

const teamsHtml = (v) => `<div class="card roster">${teamRows(v)}</div>`;

function statusHtml(v, my, isSpy) {
  const { g, rs } = v;
  const mine = my === g.turn;
  let main;
  let sub = '';
  if (g.phase === 'clue') {
    main = mine && isSpy ? T('c_yourClue') : T('c_waitClue', { team: teamPlain(g.turn), name: v.player(g.teams[g.turn].spy).name });
  } else {
    const c = g.clue;
    main = `${T('c_clue')}: ${clueHtml(c)}`;
    sub = mine && !isSpy
      ? `${T('c_tap')} ${c.max ? T('c_left', { n: c.max - c.guessed }) : T('c_noLimit')}`
      : mine ? T('c_spyQuiet') : T('c_listen', { team: teamPlain(g.turn) });
  }
  return `<div class="cn-status" style="--tc:${TEAM_COLORS[g.turn]}"><div class="cn-main">${main}</div>${sub ? `<div class="cn-sub">${sub}</div>` : ''}
    ${g.end ? timerHtml(g.end, rs.settings.turnTime * 1000) : ''}</div>`;
}

function boardHtml(v, my, isSpy) {
  const { g, local } = v;
  const over = g.phase === 'over';
  const showKey = over || (isSpy && !local.hideMap);
  const canTap = g.phase === 'guess' && my === g.turn && !isSpy;
  const sel = selected(v);
  const cells = g.board.map((c, i) => {
    const w = WORDS[c.w];
    const cls = ['cn-cell'];
    if (showKey && !c.open) cls.push(KEY_CLASS[c.k]);
    if (c.open) cls.push('open');
    if (canTap && sel === i) cls.push('on');
    if (c.open && g.last && g.last.i === i && v.now() - g.last.t < 1500) cls.push('just');
    // English size depends on the longest part, Chinese on the number of characters
    const n = Math.max(5, ...w.en.split(/[ -]/).map((x) => x.length));
    const size = `--n:${n};--z:${[...w.zh].length}`;
    if (c.open) return `<div class="${cls.join(' ')}" style="${size}">${coverCard(g, i)}</div>`;
    const mark = showKey ? MARK[c.k] : '';
    const tap = canTap ? `data-l="sel${g.turnNo}" data-toggle data-v="${i}"` : 'disabled';
    return `<button class="${cls.join(' ')}" style="${size}" ${tap}>${mark ? `<i class="cn-mark">${mark}</i>` : ''}${B(w)}</button>`;
  }).join('');
  return `${isSpy && !over ? `<div class="cn-spybar"><span>⭐ ${Bs(L.spyTitle)}</span><button class="btn small" data-l="hideMap" data-toggle data-v="true">${local.hideMap ? '👁️ ' + T('c_showMap') : '🙈 ' + T('c_hideMap')}</button></div>` : ''}
    <div class="cn-board">${cells}</div>${showKey ? `<p class="muted small center">${T('c_legend')}</p>` : ''}`;
}

/** The word I tapped this turn, if nobody has turned it over yet. */
function selected(v) {
  const i = v.local['sel' + v.g.turnNo];
  return Number.isInteger(i) && !v.g.board[i].open ? i : null;
}

function actionsHtml(v, my, isSpy) {
  const { g, local } = v;
  if (my !== g.turn) return '';
  if (g.phase === 'clue' && isSpy) {
    const key = 'num' + g.turnNo;
    const n = local[key];
    const picked = Number.isInteger(n);
    return `<div class="card cn-clue"><p class="hint">${T('c_say')}</p>
      <form data-form="g" data-act="g:clue" data-empty-ok="1" data-v='${JSON.stringify({ n: picked ? n : null })}'>
        <input name="t" maxlength="24" autocomplete="off" data-keep="clue${g.turnNo}" placeholder="${esc(plain('c_word'))}" aria-label="${esc(plain('c_word'))}">
        <p class="cn-q">${T('c_howMany')}</p>
        <div class="cn-nums">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0, NO_LIMIT].map((k) => `<button type="button" class="${n === k ? 'on' : ''}" data-l="${key}" data-v="${k}">${numLabel(k)}</button>`).join('')}</div>
        <button class="btn primary big" type="submit" ${picked ? '' : 'disabled'}>📣 ${T('c_give')}</button>
      </form></div>`;
  }
  if (g.phase === 'guess' && !isSpy) {
    const sel = selected(v);
    return `<div class="sticky-bar cn-act">
      ${sel === null ? '' : `<button class="btn primary big" data-a="g:guess" data-v='${JSON.stringify({ i: sel, turn: g.turnNo })}'>👉 ${T('c_reveal')}: ${esc(WORDS[g.board[sel].w].en)} · ${esc(WORDS[g.board[sel].w].zh)}</button>`}
      ${g.clue.guessed ? `<button class="btn" data-a="g:stop" data-v='{"turn":${g.turnNo}}'>✋ ${T('c_stop')}</button>` : ''}</div>`;
  }
  return '';
}

function logHtml(g) {
  if (!g.log.length) return '';
  return `<div class="card"><h3>📜 ${T('c_log')}</h3>${g.log.map((l) => `<div class="cn-log" style="--tc:${TEAM_COLORS[l.team]}"><span>${TEAM_EMOJI[l.team]} ${clueHtml(l)}</span>
    <span class="cn-hits">${l.hits.map((k) => `<i class="${KEY_CLASS[k]}">${MARK[k] || '–'}</i>`).join('')}</span></div>`).join('')}</div>`;
}

function overHead(v) {
  const { g } = v;
  return `<div class="over"><div class="fl-emoji">${g.boom ? '☠️' : '🏆'}</div><h2>${T('c_wins', { team: teamPlain(g.winner) })}</h2>
    <p>${g.boom ? T('c_boomWhy', { team: teamPlain(1 - g.winner) }) : T('c_allFound', { team: teamPlain(g.winner) })}</p>
    <p class="muted">${T('scores')}: ${teamName(0)} <b>${g.wins[0]}</b> – <b>${g.wins[1]}</b> ${teamName(1)}</p></div>`;
}
