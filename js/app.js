import { DATA } from './data.js';
import { Room, uid, store } from './net.js';
import { L, T, tx, B, esc, plain } from './ui.js';
import qrcode from './vendor/qrcode.mjs';
import rescue from './games/rescue.js';
import alibi from './games/alibi.js';
import collector from './games/collector.js';
import gremlin from './games/gremlin.js';
import mafia from './games/mafia.js';
import werewolf from './games/werewolf.js';
import witness from './games/witness.js';
import agent from './games/agent.js';
import sticker from './games/sticker.js';
import friend from './games/friend.js';
import codenames from './games/codenames.js';
import number from './games/number.js';
import phacking from './games/phacking.js';
import guandan from './games/guandan.js';
import { shuffle, pick, TEAM_COLORS, TEAM_EMOJI, TEAM_LETTERS } from './common.js';

const GAMES = { rescue, alibi, collector, gremlin, mafia, werewolf, witness, agent, sticker, friend, codenames, number, phacking, guandan };
const PICK_ORDER = ['codenames', 'number', 'friend', 'sticker', 'alibi', 'witness', 'rescue', 'agent', 'werewolf', 'mafia', 'gremlin', 'collector', 'phacking', 'guandan'];
// Avatar pool: each player picks one, first come first served (no two players share one).
const AVATARS = [
  '🦊', '🐼', '🐸', '🐙', '🦄', '🐯', '🐵', '🐧', '🦉', '🐨', '🐷', '🐰', '🦁', '🐻', '🐶', '🐱',
  '🐺', '🐮', '🐭', '🐹', '🐗', '🐴', '🦓', '🦒', '🐘', '🦏', '🦛', '🐪', '🦘', '🦥', '🦦', '🦨',
  '🦡', '🦔', '🐿️', '🦇', '🐻‍❄️', '🐔', '🐣', '🦆', '🦅', '🦜', '🦚', '🦩', '🦢', '🕊️', '🦤', '🐢',
  '🐊', '🦎', '🐍', '🐉', '🐲', '🦕', '🦖', '🐳', '🐬', '🦭', '🐠', '🐡', '🦈', '🦑', '🦀', '🦞',
  '🐌', '🦋', '🐝', '🐞', '🦗', '🕷️', '🦂', '🦠', '👻', '👽', '🤖', '👾', '🎃', '🐦', '🐏', '🦙',
];
// Games where computer players can take a seat, and how many seats there are.
const AI_SEATS = { guandan: 4, number: 10 };
const COLORS = ['#ff6b6b', '#4dabf7', '#40c057', '#f59f00', '#9775fa', '#ff922b', '#12b886', '#f06595', '#5c7cfa', '#82c91e', '#15aabf', '#cc5de8'];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

const $ = (s, el = document) => el.querySelector(s);
const main = () => $('#main');

const app = {
  screen: 'home',
  gameId: null,
  draft: null,
  sort: store.get('sort') || 'pick',
  net: null,
  rs: null,
  code: null,
  local: {},
  status: 0,
  pendingCreate: null,
  notFoundTimer: null,
  lastFlash: null,
  me: store.get('pid') || (() => { const id = uid(10); store.set('pid', id); return id; })(),
};
window.__app = app; // handy for debugging and tests

// ---------- small helpers ----------

function toast(html, ms = 2200) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = html;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, ms);
}

function buzz(ms = 60) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

function newCode() {
  let s = '';
  const r = crypto.getRandomValues(new Uint8Array(5));
  for (const x of r) s += CODE_CHARS[x % CODE_CHARS.length];
  return s;
}

function shareUrl(code) {
  const u = new URL(location.href);
  u.hash = '';
  u.search = '';
  const broker = new URLSearchParams(location.search).get('broker');
  if (broker) u.searchParams.set('broker', broker);
  u.searchParams.set('room', code);
  return u.toString();
}

// ---------- routing ----------
function go(hash) { if (location.hash !== hash) location.hash = hash; else route(); }

function route() {
  const params = new URLSearchParams(location.search);
  const qRoom = params.get('room');
  if (qRoom) {
    // turn ?room=CODE into #/r/CODE so refreshes keep working
    params.delete('room');
    const q = params.toString();
    history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + '#/r/' + qRoom.toUpperCase());
  }
  const h = location.hash.replace(/^#\/?/, '');
  const [kind, arg] = h.split('/');
  if (kind === 'g' && GAMES[arg]) {
    leaveRoom(false);
    app.screen = 'game';
    if (app.gameId !== arg || !app.draft) { app.gameId = arg; app.draft = GAMES[arg].defaults(); }
  } else if (kind === 'r' && arg) {
    enterRoom(arg.toUpperCase());
    return;
  } else {
    leaveRoom(false);
    app.screen = 'home';
  }
  render();
  window.scrollTo(0, 0);
}

// ---------- room ----------
function enterRoom(code) {
  if (app.code === code && app.net) { app.screen = 'room'; render(); return; }
  leaveRoom(false);
  app.code = code;
  app.screen = 'room';
  app.local = {};
  const name = store.get('name');
  app.net = new Room(code, app.me, {
    reduce: roomReduce,
    tick: roomTick,
    onState: onState,
    onStatus: (n) => { app.status = n; renderStatus(); },
  });
  app.net.connect();
  if (app.pendingCreate && app.pendingCreate.code === code) {
    app.net.create(app.pendingCreate.state);
    if (app.pendingCreate.start) app.net.send('start');
    app.pendingCreate = null;
  } else if (name) {
    app.net.send('join', { name });
  }
  app.pickAv = null;
  clearTimeout(app.notFoundTimer);
  app.notFoundTimer = setTimeout(() => { if (!app.rs && app.code === code) { app.notFound = true; render(); } }, 9000);
  keepAwake();
  render();
}

function leaveRoom(announce) {
  if (!app.net) return;
  if (announce) app.net.send('leave');
  const n = app.net;
  setTimeout(() => n.close(), announce ? 800 : 0);
  app.net = null;
  app.rs = null;
  app.code = null;
  app.notFound = false;
  app.local = {};
}

function onState(rs) {
  const prev = app.rs;
  app.rs = rs;
  app.notFound = false;
  if (prev && prev.hostId !== rs.hostId && rs.hostId) {
    const p = rs.players.find((x) => x.id === rs.hostId);
    if (p) toast(T('newHost', { name: p.name }));
  }
  // if I am not in the room yet (e.g. name entered later) nothing else to do
  if (prev && prev.phase !== rs.phase) app.local = {};
  if (prev && prev.g && rs.g && prev.g.round !== rs.g.round) app.local = {};
  render();
}

function myPlayer() { return app.rs && app.rs.players.find((p) => p.id === app.me); }

function roomReduce(rs, a, now) {
  const d = a.data || {};
  const P = rs.players;
  const isHost = a.from === rs.hostId;
  const game = GAMES[rs.game];
  switch (a.type) {
    case 'join': {
      const name = String(d.name || '').trim().slice(0, 16) || '?';
      let p = P.find((x) => x.id === a.from);
      const used = new Set(P.filter((x) => x !== p).map((x) => x.av));
      const want = AVATARS.includes(d.av) && !used.has(d.av) ? d.av : null;
      if (p) { p.name = name; if (want && rs.phase === 'lobby') p.av = want; return true; }
      if ((rs.game === 'phacking' && P.length >= 2) || (rs.game === 'guandan' && P.length >= 4)) return false;
      const av = want || AVATARS.find((x) => !used.has(x)) || pick(AVATARS);
      const color = COLORS[P.length % COLORS.length];
      p = { id: a.from, name, av, color, team: 0 };
      if (game.meta.team) p.team = smallestTeam(rs);
      P.push(p);
      return true;
    }
    case 'leave': {
      const i = P.findIndex((x) => x.id === a.from);
      if (i < 0) return false;
      if (rs.phase === 'lobby' || !(rs.g && ((rs.g.pids && rs.g.pids.includes(a.from)) || rs.g.gm === a.from || rs.g.phase === 'pickHost'))) P.splice(i, 1);
      if (rs.hostId === a.from && P.length) rs.hostId = (P.find((p) => !p.ai) || P[0]).id;
      return true;
    }
    case 'avatar': {
      // first come first served: refuse an avatar someone else already has
      const p = P.find((x) => x.id === a.from);
      if (!p || rs.phase !== 'lobby' || !AVATARS.includes(d.av)) return false;
      if (P.some((x) => x !== p && x.av === d.av)) return false;
      p.av = d.av;
      return true;
    }
    case 'kick': {
      if (!isHost || rs.phase !== 'lobby') return false;
      const i = P.findIndex((x) => x.id === d.id);
      if (i >= 0 && d.id !== rs.hostId) P.splice(i, 1);
      return true;
    }
    case 'addAi': {
      if (!isHost || rs.phase !== 'lobby' || !AI_SEATS[rs.game] || P.length >= AI_SEATS[rs.game]) return false;
      P.push(aiPlayer(P));
      return true;
    }
    case 'team': {
      const p = P.find((x) => x.id === a.from);
      if (!p || rs.phase !== 'lobby') return false;
      p.team = Math.max(0, Math.min((rs.settings.teams || 2) - 1, d.team | 0));
      return true;
    }
    case 'shuffle': {
      if (!isHost) return false;
      const t = rs.settings.teams || 2;
      shuffle(P).forEach((p, i) => { p.team = i % t; });
      return true;
    }
    case 'settings': {
      if (!isHost || rs.phase !== 'lobby') return false;
      rs.settings = { ...rs.settings, ...d };
      if (game.meta.team) P.forEach((p) => { if (p.team >= rs.settings.teams) p.team = smallestTeam(rs, p); });
      return true;
    }
    case 'setgame': {
      if (!isHost || rs.phase !== 'lobby' || !GAMES[d.game]) return false;
      if (P.some((p) => p.ai) && !AI_SEATS[d.game]) return false;
      if ((d.game === 'phacking' && P.length > 2) || (d.game === 'guandan' && P.length > 4)) return false;
      rs.game = d.game;
      rs.settings = GAMES[d.game].defaults();
      if (GAMES[d.game].meta.team) { const t = rs.settings.teams; P.forEach((p, i) => { p.team = i % t; }); }
      return true;
    }
    case 'start': {
      if (!isHost || rs.phase !== 'lobby') return false;
      if (P.length < game.meta.min) return false;
      if (rs.game === 'phacking' && P.length !== 2) return false;
      if (rs.game === 'guandan' && P.length !== 4) return false;
      rs.g = game.start(rs, { now });
      rs.phase = 'game';
      rs.gameNo = (rs.gameNo || 0) + 1;
      rs.count = null;
      return true;
    }
    case 'lobby': {
      if (!isHost) return false;
      rs.phase = 'lobby';
      rs.g = null;
      rs.count = null;
      return true;
    }
    case 'count': {
      rs.count = { at: now + 700, id: uid(6) };
      return true;
    }
    default:
      if (a.type.startsWith('g:') && rs.phase === 'game' && rs.g) {
        return game.act(rs, { type: a.type.slice(2), from: a.from, d, now, isHost });
      }
      return false;
  }
}

function aiPlayer(P) {
  const used = new Set(P.filter((p) => p.ai).map((p) => p.name));
  let n = 1;
  while (used.has(`AI ${n}`)) n++;
  return { id: 'gd-ai-' + uid(10), name: `AI ${n}`, av: '🤖', color: COLORS[P.length % COLORS.length], team: 0, ai: true };
}

function smallestTeam(rs, except) {
  const t = rs.settings.teams || 2;
  const counts = Array(t).fill(0);
  rs.players.forEach((p) => { if (p !== except && p.team < t) counts[p.team]++; });
  return counts.indexOf(Math.min(...counts));
}

function roomTick(rs, now) {
  if (rs.phase !== 'game' || !rs.g) return false;
  const game = GAMES[rs.game];
  return game.tick ? game.tick(rs, now) : false;
}

// ---------- wake lock ----------
let wakeLock = null;
async function keepAwake() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
  } catch (e) { wakeLock = null; }
}
document.addEventListener('visibilitychange', () => { if (app.net) keepAwake(); });

// ---------- rendering ----------
function render() {
  document.documentElement.lang = L.lang === 'zh' ? 'zh-CN' : 'en';
  document.title = plain('appName') + (app.code ? ' · ' + app.code : '');
  $('#top').innerHTML = topBar();
  let html = '';
  if (app.screen === 'home') html = homeView();
  else if (app.screen === 'game') html = gameView();
  else if (app.screen === 'room') html = roomView();
  const m = main();
  // keep what someone is typing in a game when the room state re-renders the screen
  const kept = [...m.querySelectorAll('[data-keep]')].map((el) => ({ k: el.dataset.keep, v: el.value, f: el === document.activeElement, a: el.selectionStart, b: el.selectionEnd }));
  m.innerHTML = html;
  kept.forEach((x) => {
    const el = m.querySelector(`[data-keep="${x.k}"]`);
    if (!el) return;
    el.value = x.v;
    if (x.f) { el.focus({ preventScroll: true }); try { el.setSelectionRange(x.a, x.b); } catch (err) {} }
  });
  m.dataset.screen = app.screen;
  renderStatus();
  tickTimers();
  showFlash();
  showCount();
}

function topBar() {
  const inRoom = app.screen === 'room' && app.code;
  return `
    <button class="logo" data-go="#/" aria-label="${esc(plain('appName'))}">
      <span class="logo-dice">🎲</span><span class="logo-text">${T('appName')}</span>
    </button>
    <div class="top-right">
      ${inRoom ? `<span class="room-pill" title="${esc(plain('roomCode'))}">${esc(app.code)}</span>` : ''}
      <button class="lang-btn" data-ui="lang" aria-label="Language">${L.lang === 'zh' ? '<b>中</b>/EN' : '<b>EN</b>/中'}</button>
      ${inRoom ? `<button class="icon-btn" data-ui="menu" aria-label="${esc(plain('menu'))}">☰</button>` : ''}
    </div>`;
}

function renderStatus() {
  const el = $('#status');
  if (!el) return;
  if (app.screen === 'room' && app.net && app.status === 0) {
    el.innerHTML = app.rs ? T('offline') : T('connecting');
    el.className = 'status show';
  } else {
    el.className = 'status';
  }
}

// ----- home -----
function gameCard(id, i) {
  const g = GAMES[id];
  const info = DATA.games[id];
  const m = g.meta;
  return `
  <button class="game-card" style="--c:${m.color};--d:${i * 70}ms" data-go="#/g/${id}">
    <span class="gc-emoji">${m.emoji}</span>
    <span class="gc-body">
      <span class="gc-name">${tx(info.name)}</span>
      <span class="gc-desc">${tx(info.short)}</span>
      <span class="gc-tags">
        <span class="tag">👥 ${m.min}–${m.max}${m.maxPlus ? '+' : ''} ${T('players')}</span>
        <span class="tag">⏱️ ~${m.minutes} ${T('min')}${m.perRound ? ' ' + T('perRound') : ''}</span>
        ${m.adult ? '<span class="tag hot">18+</span>' : ''}
      </span>
    </span>
    <span class="gc-go">›</span>
  </button>`;
}

function sortedGames() {
  const ids = PICK_ORDER.slice();
  const s = app.sort;
  if (s === 'quick') ids.sort((a, b) => GAMES[a].meta.minutes - GAMES[b].meta.minutes);
  if (s === 'players') ids.sort((a, b) => (GAMES[b].meta.max - GAMES[a].meta.max) || (GAMES[a].meta.min - GAMES[b].meta.min));
  if (s === 'az') ids.sort((a, b) => plain(DATA.games[a].name).localeCompare(plain(DATA.games[b].name), L.lang === 'zh' ? 'zh-CN' : 'en'));
  return ids;
}

function homeView() {
  const sorts = [['pick', 'sortPick'], ['quick', 'sortQuick'], ['players', 'sortPlayers'], ['az', 'sortAZ']];
  return `
  <section class="hero">
    <div class="hero-emojis" aria-hidden="true"><span>🗺️</span><span>🕵️</span><span>👑</span><span>👹</span></div>
    <h1 class="hero-title">${T('appName')}</h1>
    <p class="hero-sub">${T('tagline')}</p>
  </section>
  <section class="card shared-phone-entry" aria-labelledby="shared-phone-heading">
    <span class="collection-icon" aria-hidden="true">📱</span>
    <h2 id="shared-phone-heading">${T('sharedPhone')}</h2>
    <p class="hint">${T('sharedPhoneIntro')}</p>
    <a class="btn primary big" href="single-phone/?lang=${L.lang}">${T('sharedPhoneOpen')} →</a>
  </section>
  <section aria-labelledby="own-phones-heading">
  <h2 id="own-phones-heading">${T('ownPhones')}</h2>
  <p class="hint">${T('ownPhonesIntro')}</p>
  <form class="join-box" data-form="join">
    <label for="code-in">${T('haveCode')}</label>
    <div class="join-row">
      <input id="code-in" name="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE" inputmode="text">
      <button class="btn primary" type="submit">${T('join')}</button>
    </div>
  </form>
  <ol class="how"><li><span>👆</span>${T('how1')}</li><li><span>🔗</span>${T('how2')}</li><li><span>📱</span>${T('how3')}</li></ol>
  <section class="games">
    <div class="games-head">
      <h2>${T('pickGame')}</h2>
    </div>
    <div class="chips" role="group" aria-label="${esc(plain('sortBy'))}">
      <span class="chips-label">${T('sortBy')}:</span>
      ${sorts.map(([k, lab]) => `<button class="chip ${app.sort === k ? 'on' : ''}" data-ui="sort" data-v="${k}">${T(lab)}</button>`).join('')}
    </div>
    <div class="game-list">${sortedGames().map(gameCard).join('')}
    </div>
  </section>
  </section>
  <footer class="foot">📣 ${T('footer')}</footer>`;
}

// ----- game page: rules + setup -----
function rulesBlock(id) {
  const info = DATA.games[id];
  return `
    <h3>${T('howToPlay')}</h3>
    <ol class="steps">${info.rules.map((r) => `<li>${tx(r)}</li>`).join('')}</ol>
    <h3>${T('toWin')}</h3>
    <p class="win">🏆 ${tx(info.win)}</p>
    <h3>${T('goodToKnow')}</h3>
    <ul class="tips">${info.tips.map((r) => `<li>${tx(r)}</li>`).join('')}</ul>`;
}

function settingsBlock(id, vals, mode) {
  const g = GAMES[id];
  const rec = g.defaults();
  const rows = g.settings.map((s) => {
    const v = vals[s.key];
    let ctl = '';
    if (s.kind === 'stepper') {
      ctl = `<div class="stepper">
        <button type="button" data-set="${s.key}" data-v="${Math.max(s.min, v - 1)}" ${v <= s.min ? 'disabled' : ''} aria-label="−">−</button>
        <span class="step-val">${v}</span>
        <button type="button" data-set="${s.key}" data-v="${Math.min(s.max, v + 1)}" ${v >= s.max ? 'disabled' : ''} aria-label="+">+</button>
      </div>`;
    } else {
      ctl = `<div class="seg">${s.options.map((o) => `<button type="button" class="${o.v === v ? 'on' : ''}" data-set="${s.key}" data-v="${o.v}">${optLabel(o)}${o.v === rec[s.key] ? '<i class="star" title="' + esc(plain('recommended')) + '">★</i>' : ''}</button>`).join('')}</div>`;
    }
    const recNote = s.kind === 'stepper' ? `<span class="rec">★ ${T('recommended')}: ${rec[s.key]}</span>` : '';
    const note = s.note ? `<p class="set-note">${T(s.note, s.noteVars)}</p>` : '';
    return `<div class="set-row"><div class="set-label">${T(s.label)} ${recNote}</div>${ctl}${note}</div>`;
  }).join('');
  const total = g.meta.team ? `<div class="set-total">👥 ${T('sTotal')}: <b>${vals.teams * vals.perTeam}</b></div>` : '';
  const isDefault = JSON.stringify(vals) === JSON.stringify(rec);
  return `<div class="settings" data-mode="${mode}">${rows}${total}
    <p class="set-foot"><span class="star">★</span> = ${T('recommended')}
    ${isDefault ? '' : `<button type="button" class="link" data-ui="defaults">${T('resetDefaults')}</button>`}</p></div>`;
}

function optLabel(o) {
  if (o.label) return T(o.label);
  if (o.sec === 0) return T('noTimer');
  if (o.sec) return o.sec >= 60 ? `${o.sec / 60} ${T('minutes')}` : `${o.sec}${T('sec')}`;
  return esc(String(o.v));
}

function gameView() {
  const id = app.gameId;
  const g = GAMES[id];
  const info = DATA.games[id];
  const name = store.get('name') || '';
  return `
  <button class="back" data-go="#/">‹ ${T('back')}</button>
  <section class="detail" style="--c:${g.meta.color}">
    <div class="detail-head">
      <span class="detail-emoji">${g.meta.emoji}</span>
      <div>
        <h1>${tx(info.name)}</h1>
        <p class="detail-tags"><span class="tag">👥 ${g.meta.min}–${g.meta.max}${g.meta.maxPlus ? '+' : ''}</span> <span class="tag">⏱️ ~${g.meta.minutes} ${T('min')}${g.meta.perRound ? ' ' + T('perRound') : ''}</span>${g.meta.adult ? ' <span class="tag hot">18+</span>' : ''}</p>
      </div>
    </div>
    <p class="detail-short">${tx(info.short)}</p>
    <div class="rules card">${rulesBlock(id)}</div>
    <div class="card">
      <h3>⚙️ ${T('setup')}</h3>
      ${settingsBlock(id, app.draft, 'draft')}
    </div>
    <form class="card create" data-form="create">
      <label for="name-in">${T('yourName')}</label>
      <input id="name-in" name="name" maxlength="16" value="${esc(name)}" placeholder="${esc(plain('namePh'))}" autocomplete="nickname" required data-keep="name">
      ${avatarPicker(chosenAv(new Set()), new Set(), 'pick')}
      <button class="btn primary big" type="submit">✨ ${T('createRoom')}</button>
      ${id === 'number' ? `<button class="btn big" type="submit" name="vs" value="ai">🤖 ${T('n_vsAi')}</button>` : ''}
    </form>
  </section>`;
}

// ----- room -----
function roomView() {
  if (app.notFound && !app.rs) {
    return `<div class="center-msg"><p class="big-emoji">🤷</p><p>${T('notFound')}</p><button class="btn" data-go="#/">‹ ${T('back')}</button></div>`;
  }
  if (!app.rs) return `<div class="center-msg"><div class="spinner"></div><p>${T('connecting')}</p></div>`;
  const rs = app.rs;
  const me = myPlayer();
  if (!me && ((rs.game === 'phacking' && rs.players.length >= 2) || (rs.game === 'guandan' && rs.players.length >= 4))) return `<div class="center-msg"><p class="big-emoji">${GAMES[rs.game].meta.emoji}</p><p>${L.lang === 'zh' ? '这个房间已经满了。' : 'This room is full.'}</p><button class="btn" data-go="#/">‹ ${T('back')}</button></div>`;
  if (!me) return nameForm();
  if (rs.phase === 'lobby') return lobbyView();
  const game = GAMES[rs.game];
  if (!rs.g.pids.includes(app.me) && rs.g.gm !== app.me && rs.g.phase !== 'pickHost') {
    return `<div class="center-msg"><p class="big-emoji">⏳</p><p>${T('spectating')}</p></div>` + scoreboardHtml();
  }
  return `<div class="ingame" data-game="${rs.game}" style="--c:${game.meta.color}">${game.view(viewCtx())}</div>`;
}

function nameForm() {
  const name = store.get('name') || '';
  const g = GAMES[app.rs.game];
  const taken = new Set(app.rs.players.map((p) => p.av));
  return `<section class="card join-name" style="--c:${g.meta.color}">
    <p class="big-emoji">${g.meta.emoji}</p>
    <h2>${tx(DATA.games[app.rs.game].name)}</h2>
    <form data-form="name">
      <label for="name-in">${T('yourName')}</label>
      <input id="name-in" name="name" maxlength="16" value="${esc(name)}" placeholder="${esc(plain('namePh'))}" required autocomplete="nickname" data-keep="name">
      ${avatarPicker(chosenAv(taken), taken, 'pick')}
      <button class="btn primary big" type="submit">${T('letsGo')}</button>
    </form></section>`;
}

// ----- avatar picker -----
// The avatar I would like: my last pick if it is still free, else the first free one.
function chosenAv(taken) {
  const want = app.pickAv || store.get('av');
  if (AVATARS.includes(want) && !taken.has(want)) return want;
  return AVATARS.find((x) => !taken.has(x)) || AVATARS[0];
}

// mode 'pick': before joining (choice kept on this phone). mode 'room': in the lobby (sent to the room).
function avatarPicker(selected, taken, mode) {
  const cells = AVATARS.map((a) => {
    const isTaken = taken.has(a) && a !== selected;
    const act = mode === 'room' ? `data-a="avatar" data-v='{"av":"${a}"}'` : `data-ui="av" data-v="${a}"`;
    return `<button type="button" class="av-cell ${a === selected ? 'on' : ''} ${isTaken ? 'taken' : ''}" ${isTaken ? 'disabled' : act} aria-label="${a}${isTaken ? ' (' + esc(plain('avTaken')) + ')' : ''}">${a}</button>`;
  }).join('');
  return `<div class="av-pick"><div class="av-head"><span class="av-big">${selected}</span><span>${T('pickAvatar')}<small class="muted">${T('avTakenHelp')}</small></span></div><div class="av-grid">${cells}</div></div>`;
}

function myAvatarCard() {
  const me = myPlayer();
  const taken = new Set(app.rs.players.filter((p) => p.id !== app.me).map((p) => p.av));
  return `<div class="card av-card">
    <div class="av-row"><span class="av-big">${me.av}</span><b>${esc(me.name)}</b>
      <button class="btn small" data-l="avOpen" data-v="true" data-toggle>${app.local.avOpen ? T('close') : '🎭 ' + T('changeAvatar')}</button></div>
    ${app.local.avOpen ? avatarPicker(me.av, taken, 'room') : ''}
  </div>`;
}

function playerChip(p, extra = '') {
  if (!p) return '';
  return `<span class="pchip" style="--pc:${p.color}"><span class="av">${p.av}</span>${esc(p.name)}${extra}</span>`;
}

function lobbyView() {
  const rs = app.rs;
  const game = GAMES[rs.game];
  const isHost = rs.hostId === app.me;
  const url = shareUrl(rs.code);
  const host = rs.players.find((p) => p.id === rs.hostId);
  const target = game.meta.team ? rs.settings.teams * rs.settings.perTeam : rs.settings.players;
  const n = rs.players.length;
  const canStart = n >= game.meta.min && (rs.game !== 'phacking' || n === 2) && (rs.game !== 'guandan' || n === 4);
  let playersHtml;
  if (game.meta.team) {
    const t = rs.settings.teams;
    playersHtml = `<p class="hint">${T('tapTeam')}</p><div class="teams">` + Array.from({ length: t }, (_, i) => {
      const members = rs.players.filter((p) => p.team === i);
      const mine = myPlayer().team === i;
      return `<button class="team-box ${mine ? 'mine' : ''}" style="--tc:${TEAM_COLORS[i]}" data-a="team" data-v='{"team":${i}}'>
        <span class="team-name">${TEAM_EMOJI[i]} ${game.meta.teamNames ? T(game.meta.teamNames[i]) : T('r_teamName', { n: TEAM_LETTERS[i] })} <small>${members.length}/${rs.settings.perTeam}</small></span>
        <span class="team-members">${members.map((p) => playerLine(p, isHost)).join('') || '<span class="muted">—</span>'}</span>
      </button>`;
    }).join('') + '</div>' + (isHost ? `<button class="btn small" data-a="shuffle">🔀 ${T('shuffleTeams')}</button>` : '');
  } else {
    playersHtml = `<div class="plist">${rs.players.map((p) => playerLine(p, isHost)).join('')}</div>`;
  }
  return `
  <section class="lobby" style="--c:${game.meta.color}">
    <div class="lobby-game">
      <span class="detail-emoji">${game.meta.emoji}</span>
      <div><h1>${tx(DATA.games[rs.game].name)}</h1><p class="muted">${T('room')} <b class="code">${esc(rs.code)}</b></p></div>
    </div>
    <div class="card invite">
      <h3>📨 ${T('inviteTitle')}</h3>
      <p class="muted">${T('inviteHelp')}</p>
      <div class="invite-row">
        <button class="btn" data-ui="share" data-url="${esc(url)}">📤 ${T('share')}</button>
        <button class="btn" data-ui="copy" data-url="${esc(url)}">🔗 ${T('copyLink')}</button>
        <button class="btn" data-ui="qr">▦ ${T('showQR')}</button>
      </div>
      <div class="qr ${app.local.qr ? 'show' : ''}">${app.local.qr ? qrSvg(url) : ''}</div>
    </div>
    ${myAvatarCard()}
    <div class="card">
      <h3>👋 ${T('whoIsHere')} <small class="muted">${T('joinedOf', { n, m: target })}</small></h3>
      ${playersHtml}
    </div>
    <div class="card">
      <h3>⚙️ ${T('settings')} ${isHost ? '' : '<small class="muted">(' + T('host') + ')</small>'}</h3>
      ${isHost ? settingsBlock(rs.game, rs.settings, 'room') : settingsSummary(rs)}
      ${isHost ? `<details class="change-game"><summary>${T('changeGame')}</summary><div class="cg-list">${PICK_ORDER.filter((x) => x !== rs.game && (!rs.players.some((p) => p.ai) || AI_SEATS[x]) && (x !== 'phacking' || rs.players.length <= 2) && (x !== 'guandan' || rs.players.length <= 4)).map((x) => `<button class="btn small" data-a="setgame" data-v='{"game":"${x}"}'>${GAMES[x].meta.emoji} ${tx(DATA.games[x].name)}</button>`).join('')}</div></details>` : ''}
    </div>
    <details class="card rules-mini"><summary>📖 ${T('rules')}</summary>${rulesBlock(rs.game)}</details>
    <div class="start-bar">
      ${isHost
        ? `${n < (AI_SEATS[rs.game] || 0) ? `<button class="btn" data-a="addAi">🤖 ${L.lang === 'zh' ? '添加电脑玩家' : 'Add AI player'}</button>` : ''}<button class="btn primary big" data-a="start" ${canStart ? '' : 'disabled'}>▶ ${T('startGame')}</button>
           ${canStart ? '' : `<p class="hint">${rs.game === 'guandan' ? (L.lang === 'zh' ? '需要四个座位，可添加电脑玩家。' : 'Fill all four seats with people or AI.') : T('needPlayers', { n: game.meta.min })}</p>`}`
        : `<p class="waiting">⏳ ${T('waitHost', { name: host ? host.name : '' })}</p>`}
    </div>
  </section>`;
}


function playerLine(p, isHost) {
  const rs = app.rs;
  const online = p.ai || (app.net ? app.net.isOnline(p.id) : true);
  const tags = [];
  if (p.id === rs.hostId) tags.push(`<span class="ptag">👑 ${T('host')}</span>`);
  if (p.id === app.me) tags.push(`<span class="ptag you">${T('you')}</span>`);
  if (p.ai) tags.push('<span class="ptag">🤖 AI</span>');
  else if (!online) tags.push(`<span class="ptag away">💤 ${T('offlineDot')}</span>`);
  const kick = isHost && p.id !== app.me && rs.phase === 'lobby' && !GAMES[rs.game].meta.team
    ? `<span class="kick" role="button" data-a="kick" data-v='{"id":"${p.id}"}' aria-label="${esc(plain('remove'))}">✕${p.ai ? ` ${L.lang === 'zh' ? '移除电脑' : 'Remove AI'}` : ''}</span>` : '';
  const seat = rs.game === 'guandan' ? `<b>${rs.players.indexOf(p) + 1}.</b> ` : '';
  return `<span class="pline ${online ? '' : 'off'}">${seat}${playerChip(p)} ${tags.join(' ')} ${kick}</span>`;
}

function settingsSummary(rs) {
  const g = GAMES[rs.game];
  return `<ul class="set-summary">${g.settings.map((s) => {
    const v = rs.settings[s.key];
    const o = s.options ? s.options.find((x) => x.v === v) : null;
    return `<li><span>${T(s.label)}</span><b>${o ? optLabel(o) : esc(v)}</b></li>`;
  }).join('')}</ul>`;
}

function qrSvg(url) {
  try {
    const q = qrcode(0, 'M');
    q.addData(url);
    q.make();
    return q.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
  } catch (e) { return ''; }
}

// context passed to game views
function viewCtx() {
  const rs = app.rs;
  return {
    rs,
    g: rs.g,
    me: app.me,
    isHost: rs.hostId === app.me,
    local: app.local,
    now: () => (app.net ? app.net.now() : Date.now()),
    player: (id) => rs.players.find((p) => p.id === id) || { id, name: '?', av: '👤', color: '#999' },
    chip: (id, extra) => playerChip(rs.players.find((p) => p.id === id) || { name: '?', av: '👤', color: '#999' }, extra),
    online: (id) => (app.net ? app.net.isOnline(id) : true),
  };
}

function scoreboardHtml() {
  const rs = app.rs;
  if (!rs || !rs.g) return '';
  const rows = GAMES[rs.game].scoreboard(rs);
  return `<div class="card scores"><h3>🏆 ${T('scores')}</h3><ol class="score-list">${rows.map((r) => `<li style="--pc:${r.color}"><span>${r.label}</span><b>${r.pts}</b></li>`).join('')}</ol></div>`;
}

// ----- overlays -----
function openSheet(html) {
  closeSheet();
  const s = document.createElement('div');
  s.className = 'sheet-wrap';
  s.innerHTML = `<div class="sheet" role="dialog">${html}<button class="btn sheet-close" data-ui="close">${T('close')}</button></div>`;
  s.addEventListener('click', (e) => { if (e.target === s) closeSheet(); });
  document.body.appendChild(s);
  requestAnimationFrame(() => s.classList.add('show'));
}
function closeSheet() { document.querySelectorAll('.sheet-wrap').forEach((x) => x.remove()); }

function menuSheet() {
  const rs = app.rs;
  if (!rs) return;
  const isHost = rs.hostId === app.me;
  const url = shareUrl(rs.code);
  openSheet(`
    <h3>${tx(DATA.games[rs.game].name)} · <span class="code">${esc(rs.code)}</span></h3>
    ${rs.phase === 'game' ? scoreboardHtml() : ''}
    <div class="menu-list">
      <button class="btn" data-ui="rules">📖 ${T('rules')}</button>
      <button class="btn" data-ui="copy" data-url="${esc(url)}">🔗 ${T('copyLink')}</button>
      <label class="toggle"><input type="checkbox" data-ui="pyui" ${L.pyUI ? 'checked' : ''}> ${T('pinyinUI')}</label>
      ${isHost && rs.phase === 'game' ? `<p class="menu-sub">${T('hostTools')}</p><button class="btn warn" data-a="lobby">🏠 ${T('toLobby')}</button>` : ''}
      <button class="btn ghost" data-ui="leave">🚪 ${T('leave')}</button>
    </div>`);
}

function showFlash() {
  const rs = app.rs;
  if (!rs || !rs.g || !rs.g.flash) return;
  const f = rs.g.flash;
  if (app.lastFlash === f.id) return;
  const fresh = !app.lastFlash && app.net && app.net.now() - f.t > 5000;
  app.lastFlash = f.id;
  if (fresh) return; // don't replay old news when joining
  const game = GAMES[rs.game];
  const html = game.flash ? game.flash(f, viewCtx()) : '';
  if (!html) return;
  buzz(f.big ? [80, 60, 80] : 50);
  const el = document.createElement('div');
  el.className = 'flash ' + (f.kind || '');
  el.innerHTML = `<div class="flash-card">${html}</div>`;
  el.addEventListener('click', () => el.remove());
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), 2300);
  setTimeout(() => el.remove(), 2800);
}

let countTimer = null;
function showCount() {
  const rs = app.rs;
  if (!rs || !rs.count || !app.net) return;
  if (app.lastCount === rs.count.id) return;
  const end = rs.count.at + 3800;
  if (app.net.now() > end) { app.lastCount = rs.count.id; return; }
  app.lastCount = rs.count.id;
  let el = $('.count-overlay');
  if (!el) { el = document.createElement('div'); el.className = 'count-overlay'; document.body.appendChild(el); }
  clearInterval(countTimer);
  const step = () => {
    const t = app.net ? app.net.now() - rs.count.at : 99999;
    let txt = '';
    if (t < 0) txt = '';
    else if (t < 1000) txt = '3';
    else if (t < 2000) txt = '2';
    else if (t < 3000) txt = '1';
    else if (t < 3800) txt = T('countdownGo');
    else { clearInterval(countTimer); el.remove(); return; }
    if (el.dataset.txt !== txt) { el.dataset.txt = txt; el.innerHTML = txt ? `<span class="count-num">${txt}</span>` : ''; if (txt) buzz(txt.length > 1 ? 200 : 40); }
  };
  step();
  countTimer = setInterval(step, 50);
}

// timers: <span class="timer" data-end="hostTimeMs"></span>
function tickTimers() {
  const now = app.net ? app.net.now() : Date.now();
  document.querySelectorAll('[data-end]').forEach((el) => {
    const left = Math.max(0, Number(el.dataset.end) - now);
    const s = Math.ceil(left / 1000);
    const txt = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}`;
    if (el.textContent !== txt) el.textContent = txt;
    el.classList.toggle('low', s <= 10);
    el.classList.toggle('done', left <= 0);
    const bar = el.dataset.total ? el.closest('.timer-wrap')?.querySelector('.timer-bar i') : null;
    if (bar) bar.style.width = (100 * left / Number(el.dataset.total)) + '%';
  });
}
setInterval(tickTimers, 250);

// ---------- events ----------
document.addEventListener('click', (e) => {
  const goEl = e.target.closest('[data-go]');
  if (goEl) { e.preventDefault(); go(goEl.dataset.go); return; }

  const setEl = e.target.closest('[data-set]');
  if (setEl && !setEl.disabled) {
    const key = setEl.dataset.set;
    let v = setEl.dataset.v;
    if (/^-?\d+$/.test(v)) v = Number(v);
    const mode = setEl.closest('.settings')?.dataset.mode;
    if (mode === 'draft') { app.draft = { ...app.draft, [key]: v }; render(); }
    else if (mode === 'room' && app.net) app.net.send('settings', { [key]: v });
    return;
  }

  const actEl = e.target.closest('[data-a]');
  if (actEl && !actEl.disabled && app.net) {
    e.preventDefault();
    let data = {};
    try { data = actEl.dataset.v ? JSON.parse(actEl.dataset.v) : {}; } catch (err) {}
    const type = actEl.dataset.a;
    if (type === 'lobby') closeSheet();
    if (type === 'avatar') { store.set('av', data.av); app.local.avOpen = false; }
    app.net.send(type, data);
    buzz(15);
    if (actEl.dataset.clear) { app.local = {}; render(); }
    actEl.classList.add('pressed');
    return;
  }

  const locEl = e.target.closest('[data-l]');
  if (locEl) {
    let v = locEl.dataset.v;
    try { v = JSON.parse(v); } catch (err) {}
    const key = locEl.dataset.l;
    if (locEl.dataset.toggle !== undefined) app.local[key] = app.local[key] === v ? null : v;
    else app.local[key] = v;
    buzz(10);
    render();
    return;
  }

  const uiEl = e.target.closest('[data-ui]');
  if (!uiEl) return;
  const what = uiEl.dataset.ui;
  if (what === 'lang') {
    L.lang = L.lang === 'zh' ? 'en' : 'zh';
    store.set('lang', L.lang);
    render();
    if ($('.sheet-wrap')) menuSheet();
  } else if (what === 'av') {
    app.pickAv = uiEl.dataset.v; store.set('av', app.pickAv); render();
  } else if (what === 'sort') {
    app.sort = uiEl.dataset.v; store.set('sort', app.sort); render();
  } else if (what === 'defaults') {
    if (app.screen === 'game') { app.draft = GAMES[app.gameId].defaults(); render(); }
    else if (app.net && app.rs) app.net.send('settings', GAMES[app.rs.game].defaults());
  } else if (what === 'copy') {
    copy(uiEl.dataset.url);
  } else if (what === 'share') {
    const url = uiEl.dataset.url;
    if (navigator.share) navigator.share({ title: plain('appName'), text: plain(DATA.games[app.rs.game].name) + ' · ' + app.code, url }).catch(() => {});
    else copy(url);
  } else if (what === 'qr') {
    app.local.qr = !app.local.qr; render();
  } else if (what === 'menu') {
    menuSheet();
  } else if (what === 'close') {
    closeSheet();
  } else if (what === 'rules') {
    openSheet(`<h3>📖 ${tx(DATA.games[app.rs.game].name)}</h3>${rulesBlock(app.rs.game)}`);
  } else if (what === 'leave') {
    closeSheet();
    leaveRoom(true);
    go('#/');
  }
});

// on-screen number keys also work from a real keyboard
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !/^(\d|Backspace|Enter)$/.test(e.key)) return;
  if (e.target.closest('input, textarea') || $('.sheet-wrap')) return;
  if (e.key === 'Enter' && e.target.closest('button, a, summary')) return; // let Enter press what has the focus
  const el = $(`[data-key="${e.key}"]`);
  if (!el) return;
  e.preventDefault();
  el.click();
});

document.addEventListener('change', (e) => {
  if (e.target.matches('[data-ui="pyui"]')) {
    L.pyUI = e.target.checked;
    store.set('pyUI', L.pyUI ? '1' : '0');
    render();
  }
});

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (err) {}
    ta.remove();
  }
  toast('✅ ' + T('copied'));
}

document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  const kind = f.dataset.form;
  if (kind === 'g') {
    // in-game typed answer: sent as { text }
    const text = (f.t.value || '').trim();
    if ((!text && !f.dataset.emptyOk) || !app.net) return;
    let extra = {};
    try { extra = f.dataset.v ? JSON.parse(f.dataset.v) : {}; } catch (err) {}
    app.net.send(f.dataset.act, { ...extra, text });
    buzz(15);
    if (f.dataset.clear) app.local = {};
    f.t.value = '';
    f.t.blur();
  } else if (kind === 'join') {
    const code = (f.code.value || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (code.length >= 4) go('#/r/' + code);
    else f.code.focus();
  } else if (kind === 'create') {
    const name = f.name.value.trim().slice(0, 16);
    if (!name) return;
    store.set('name', name);
    const code = newCode();
    const game = GAMES[app.gameId];
    const p = { id: app.me, name, av: chosenAv(new Set()), color: COLORS[0], team: 0 };
    const vsAi = e.submitter && e.submitter.name === 'vs'; // play against the computer straight away
    app.pendingCreate = {
      code,
      start: vsAi,
      state: { code, game: app.gameId, settings: { ...app.draft }, players: vsAi ? [p, aiPlayer([p])] : [p], phase: 'lobby', g: null, seqs: {}, created: Date.now() },
    };
    void game;
    go('#/r/' + code);
  } else if (kind === 'name') {
    const name = f.name.value.trim().slice(0, 16);
    if (!name || !app.net) return;
    store.set('name', name);
    app.net.send('join', { name, av: chosenAv(new Set(app.rs.players.map((p) => p.av))) });
  }
});

// fun: tap the hero for confetti
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.hero')) return;
  const em = ['🎉', '✨', '🎲', '🃏', '🥳', '💥', '⭐'];
  for (let i = 0; i < 6; i++) {
    const s = document.createElement('span');
    s.className = 'confetti';
    s.textContent = pick(em);
    s.style.left = e.clientX + 'px';
    s.style.top = e.clientY + 'px';
    s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    s.style.setProperty('--dy', (-60 - Math.random() * 120) + 'px');
    s.style.setProperty('--r', (Math.random() * 360 - 180) + 'deg');
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
});

window.addEventListener('hashchange', route);
route();
