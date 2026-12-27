// Hack the PIN: everyone hides a 4-digit PIN. One guess gets an answer from every other player:
// how many digits are in the same place as in their PIN.
// Online: the phones answer and turn the right digits red. Offline: people answer out loud and tap the answer in.
import { DATA } from '../data.js';
import { T, Bs, esc, plain } from '../ui.js';
import { shuffle, pick, timerHtml, flash } from '../common.js';

const L = DATA.number.lines;
const LEN = 4;
const AI_THINK_MS = 3500; // long enough to read the last answers

// ----- rules -----
export const isNumber = (s) => typeof s === 'string' && /^\d{4}$/.test(s);
export const isSecret = (s, repeats) => isNumber(s) && (repeats || new Set(s).size === LEN);
/** How many digits are in the same place. */
export const score = (guess, secret) => [...guess].filter((c, i) => c === secret[i]).length;

export function randomSecret(repeats) {
  const digits = [...'0123456789'];
  if (!repeats) return shuffle(digits).slice(0, LEN).join('');
  return Array.from({ length: LEN }, () => digits[Math.floor(Math.random() * 10)]).join('');
}

const current = (g) => g.order[g.turn];
const lastRow = (g) => g.log[g.log.length - 1];
const unanswered = (row) => Object.keys(row.a).filter((p) => row.a[p] === null);

/** Whose number is cracked, by whom and in which guess. Worked out from the table, so fixing an answer fixes this too. */
export function cracks(g) {
  const out = {};
  g.log.forEach((row, i) => {
    for (const p of Object.keys(row.a)) if (row.a[p] === LEN && !out[p]) out[p] = { by: row.by, row: i };
  });
  return out;
}

/** Points won this round: 1 for each cracked number, and 1 for the last number standing. */
export function gains(g) {
  const out = Object.fromEntries(g.pids.map((p) => [p, 0]));
  const done = cracks(g);
  Object.values(done).forEach((c) => { out[c.by] += 1; });
  const safe = g.order.filter((p) => !done[p]);
  if (g.phase === 'over' && safe.length === 1) out[safe[0]] += 1;
  return out;
}

// ----- computer players -----
const isAi = (rs, id) => rs.players.some((p) => p.id === id && p.ai);

/** Every number the target could still have, judging only by the table that all players can see. */
export function candidates(g, target) {
  const clues = g.log.filter((row) => Number.isInteger(row.a[target]));
  const out = [];
  for (let i = 0; i < 10 ** LEN; i++) {
    const n = String(i).padStart(LEN, '0');
    if (!isSecret(n, g.repeats)) continue;
    const fits = clues.every((row) => (g.mode === 'online'
      ? [...row.n].every((c, k) => (c === n[k]) === (c === g.secret[target][k])) // the red digits show which places are right
      : score(row.n, n) === row.a[target]));
    if (fits) out.push(n);
  }
  return out;
}

/** Hard goes for the player it knows most about. Easy often just guesses at random. */
export function aiGuess(g, me, level) {
  const done = cracks(g);
  const lists = g.order.filter((p) => p !== me && !done[p]).map((p) => candidates(g, p)).filter((l) => l.length);
  if (!lists.length || (level === 'easy' && Math.random() < 0.6)) return randomSecret(g.repeats);
  return pick(lists.sort((a, b) => a.length - b.length)[0]);
}

function toAsk(rs, now) {
  const g = rs.g;
  g.phase = 'ask';
  g.end = rs.settings.turnTime ? now + rs.settings.turnTime * 1000 : null;
  g.aiAt = isAi(rs, current(g)) ? now + AI_THINK_MS : null;
}

function nextTurn(rs, now) {
  const g = rs.g;
  g.turn = (g.turn + 1) % g.order.length;
  g.turnNo += 1;
  toAsk(rs, now);
}

function begin(rs, now) {
  const g = rs.g;
  // a different person starts each round
  const from = (g.round - 1) % g.pids.length;
  g.order = [...g.pids.slice(from), ...g.pids.slice(0, from)].filter((p) => g.secret[p]);
  g.turn = 0;
  g.turnNo = 1;
  toAsk(rs, now);
}

/** The answers of the last guess are in: show any cracked numbers, then go on or finish. */
function settle(rs, now) {
  const g = rs.g;
  const row = g.log.length - 1;
  const done = cracks(g);
  const over = g.order.filter((p) => !done[p]).length <= 1;
  if (g.mode === 'online' || Object.values(done).some((c) => c.row === row)) flash(g, now, 'answer', { row, big: true });
  if (over) finish(g);
  else nextTurn(rs, now);
}

function finish(g) {
  g.phase = 'over';
  g.end = null;
}

export default {
  meta: { id: 'number', emoji: '🔢', color: '#0ca678', min: 2, max: 10, minutes: 10, perRound: true },
  settings: [
    { key: 'players', label: 'sPlayers', kind: 'stepper', min: 2, max: 10 },
    { key: 'mode', label: 'n_mode', note: 'n_nMode', kind: 'choice', options: [{ v: 'online', label: 'n_online' }, { v: 'offline', label: 'n_offline' }] },
    { key: 'repeats', label: 'n_repeat', kind: 'choice', options: [{ v: 'no', label: 'n_noRepeat' }, { v: 'yes', label: 'n_canRepeat' }] },
    { key: 'turnTime', label: 'n_time', kind: 'choice', options: [{ v: 0, sec: 0 }, { v: 30, sec: 30 }, { v: 60, sec: 60 }, { v: 120, sec: 120 }] },
    { key: 'level', label: 'n_level', kind: 'choice', options: [{ v: 'easy', label: 'easy' }, { v: 'hard', label: 'hard' }] },
  ],
  defaults: () => ({ players: 3, mode: 'online', repeats: 'no', turnTime: 0, level: 'easy' }),

  start(rs) {
    const before = rs.g; // set when a new round follows straight on
    const won = before ? gains(before) : {};
    const pids = rs.players.map((p) => p.id);
    rs.g = {
      pids,
      round: before ? before.round + 1 : 1,
      scores: Object.fromEntries(pids.map((p) => [p, before ? (before.scores[p] || 0) + (won[p] || 0) : 0])),
      mode: rs.settings.mode,
      repeats: rs.settings.repeats === 'yes',
      phase: 'pick',
      secret: {},
      order: [],
      log: [], // { by, n: '1111', a: { playerId: answer, or null while waiting } }
      end: null,
    };
    rs.players.filter((p) => p.ai).forEach((p) => { rs.g.secret[p.id] = randomSecret(rs.g.repeats); });
    return rs.g;
  },

  act(rs, a) {
    const g = rs.g;
    const { type, from, d, now, isHost } = a;
    const plays = g.phase === 'pick' ? g.pids.includes(from) : g.order.includes(from);
    switch (type) {
      case 'pick':
        if (g.phase !== 'pick' || !plays || !isSecret(d.n, g.repeats)) return false;
        g.secret[from] = d.n;
        if (g.pids.every((p) => g.secret[p])) begin(rs, now);
        return true;
      case 'unpick':
        if (g.phase !== 'pick' || !g.secret[from]) return false;
        delete g.secret[from];
        return true;
      case 'startNow':
        if (g.phase !== 'pick' || !isHost || Object.keys(g.secret).length < 2) return false;
        begin(rs, now);
        return true;
      case 'guess': {
        // d.turn stops a late tap from an earlier turn
        if (g.phase !== 'ask' || from !== current(g) || d.turn !== g.turnNo || !isNumber(d.n)) return false;
        const done = cracks(g);
        const targets = g.order.filter((p) => p !== from && !done[p]);
        const online = g.mode === 'online';
        g.log.push({ by: from, n: d.n, a: Object.fromEntries(targets.map((p) => [p, online || isAi(rs, p) ? score(d.n, g.secret[p]) : null])) });
        g.end = null;
        if (online) settle(rs, now);
        else g.phase = 'answer';
        return true;
      }
      case 'ans': {
        // the person who asked, the person answering and the host can fill in or fix an answer
        const row = g.log[d.row];
        if (g.mode !== 'offline' || g.phase === 'over' || !row || d.pid === row.by || !g.order.includes(d.pid)) return false;
        if (![row.by, d.pid].includes(from) && !isHost) return false;
        if (!Number.isInteger(d.k) || d.k < 0 || d.k > LEN) return false;
        row.a[d.pid] = d.k;
        return true;
      }
      case 'done':
        if (g.phase !== 'answer' || d.turn !== g.turnNo || !(isHost || from === current(g)) || unanswered(lastRow(g)).length) return false;
        settle(rs, now);
        return true;
      case 'skip':
        if (!isHost || !['ask', 'answer'].includes(g.phase) || d.turn !== g.turnNo) return false;
        if (g.phase === 'answer') settle(rs, now);
        else nextTurn(rs, now);
        return true;
      case 'end':
        if (!isHost || !['ask', 'answer'].includes(g.phase)) return false;
        finish(g);
        return true;
      case 'again':
        if (g.phase !== 'over' || !isHost) return false;
        this.start(rs);
        return true;
      default:
        return false;
    }
  },

  tick(rs, now) {
    const g = rs.g;
    const pid = current(g);
    if (g.phase === 'ask' && g.aiAt && now >= g.aiAt) {
      return this.act(rs, { type: 'guess', from: pid, d: { n: aiGuess(g, pid, rs.settings.level), turn: g.turnNo }, now, isHost: false });
    }
    // offline: nobody has to tap "Done" for the computer once every answer is in
    if (g.phase === 'answer' && isAi(rs, pid) && !unanswered(lastRow(g)).length) { settle(rs, now); return true; }
    if (g.phase !== 'ask' || !g.end || now < g.end) return false;
    nextTurn(rs, now);
    flash(g, now, 'time', { pid });
    return true;
  },

  scoreboard(rs) {
    const g = rs.g;
    const won = gains(g);
    return g.pids.map((id) => {
      const p = rs.players.find((x) => x.id === id) || { name: '?', av: '👤', color: '#999' };
      return { label: `${p.av} ${esc(p.name)}`, pts: g.scores[id] + won[id], color: p.color };
    }).sort((x, y) => y.pts - x.pts);
  },

  flash(f, v) {
    const g = v.g;
    if (f.kind === 'time') return `<div class="fl-emoji">⏰</div><div class="fl-title">${T('n_timeUp')}</div><p>${esc(v.player(f.pid).name)}</p>`;
    const row = g.log[f.row];
    if (!row) return '';
    const hit = Object.keys(row.a).filter((p) => row.a[p] === LEN);
    if (hit.length) {
      return `<div class="fl-emoji">🔓</div>${hit.map((p) => `<div class="fl-title">${T('n_cracked', { name: v.player(row.by).name, who: v.player(p).name })}</div>`).join('')}<div class="nb-digits big">${digits(row.n, row.n)}</div>`;
    }
    return `<p>${T('n_asks', { name: v.player(row.by).name })}</p><div class="nb-digits big">${digits(row.n)}</div>
      <div class="nb-fl">${Object.keys(row.a).map((p) => `<div>${v.chip(p)}<span class="nb-digits">${digits(row.n, g.secret[p])}</span><b class="nb-k">${row.a[p]}</b></div>`).join('')}</div>`;
  },

  view(v) {
    const { g, me } = v;
    const pts = (g.scores[me] || 0) + (gains(g)[me] || 0);
    let html = `<div class="g-top"><span class="pill">🔢 ${T('round', { n: g.round })}</span><span class="pill">${g.mode === 'online' ? `📶 ${T('n_online')}` : `🗣️ ${T('n_offline')}`}</span><span class="pill">⭐ ${pts} ${T('pts')}</span></div>`;
    if (g.phase === 'pick') return html + pickView(v);
    html += myNumber(v);
    if (g.phase === 'over') return html + overView(v);
    html += g.phase === 'ask' ? askView(v) : answerView(v);
    html += tableView(v);
    if (v.isHost) {
      html += `<div class="cn-host"><button class="btn small ghost" data-a="g:skip" data-clear="1" data-v='{"turn":${g.turnNo}}'>⏭️ ${T('n_skip')}</button>
        <button class="btn small ghost" data-a="g:end" data-clear="1">🏁 ${T('n_end')}</button></div>`;
    }
    return html;
  },
};

// ----- pieces -----
/** Four digits. The ones that match the secret are red. */
function digits(n, secret) {
  return [...n].map((c, i) => `<i class="${secret && c === secret[i] ? 'hit' : ''}">${c}</i>`).join('');
}

/** Four slots and number keys. The typed digits live on this phone only, until the button is tapped. */
function keypad(v, key, { act, label, extra = {}, unique = false }) {
  const typed = v.local[key] || '';
  const full = typed.length === LEN;
  const slots = Array.from({ length: LEN }, (_, i) => `<i class="${i === typed.length ? 'now' : ''}">${typed[i] || ''}</i>`).join('');
  const keys = [...'1234567890'].map((k) => `<button type="button" data-key="${k}" data-l="${key}" data-v='"${typed + k}"' ${full || (unique && typed.includes(k)) ? 'disabled' : ''}>${k}</button>`).join('');
  return `<div class="nb-slots" aria-live="polite" aria-label="${esc(typed)}">${slots}</div><div class="nb-pad">${keys}
    <button type="button" class="wide" data-key="Backspace" data-l="${key}" data-v='"${typed.slice(0, -1)}"' aria-label="${esc(plain('n_delete'))}" ${typed ? '' : 'disabled'}>⌫</button>
    <button type="button" class="btn primary nb-go" data-key="Enter" data-a="${act}" data-clear="1" data-v='${JSON.stringify({ ...extra, n: typed })}' ${full ? '' : 'disabled'}>${label}</button></div>`;
}

function answerKeys(row, pid, value) {
  return `<span class="nb-keys">${[0, 1, 2, 3, 4].map((k) => `<button type="button" class="${value === k ? 'on' : ''}" data-a="g:ans" data-clear="1" data-v='${JSON.stringify({ row, pid, k })}'>${k}</button>`).join('')}</span>`;
}

function myNumber(v) {
  const n = v.g.secret[v.me];
  if (!n || !v.g.order.includes(v.me)) return `<p class="waiting">👀 ${T('n_sitOut')}</p>`;
  const c = cracks(v.g)[v.me];
  return `<div class="nb-mine"><span>${Bs(L.yourNumber)}</span><span class="nb-digits big">${v.local.hide ? '<i>•</i>'.repeat(LEN) : digits(n)}</span>
    <button class="btn small" data-l="hide" data-toggle data-v="true">${v.local.hide ? `👁️ ${T('n_show')}` : `🙈 ${T('n_hide')}`}</button>
    ${c ? `<small class="nb-cracked">🔓 ${T('n_crackedTag', { name: v.player(c.by).name })}</small>` : ''}</div>`;
}

// ----- screens -----
function pickView(v) {
  const { g, me } = v;
  const mine = g.secret[me];
  const waiting = g.pids.filter((p) => !g.secret[p]);
  let html = '';
  if (mine) {
    html += `<div class="card done-card"><h3>🔒 ${T('n_locked')}</h3><div class="nb-digits big">${digits(mine)}</div>
      <button class="btn small ghost" data-a="g:unpick">✏️ ${T('n_change')}</button></div>`;
  } else {
    html += `<div class="card nb-entry"><h3>🤫 ${Bs(L.pickNumber)}</h3><p class="hint">${T(g.repeats ? 'n_ruleYes' : 'n_ruleNo')}</p>
      ${keypad(v, 'pick', { act: 'g:pick', label: `🔒 ${T('n_lock')}`, unique: !g.repeats })}
      <button class="btn small" data-l="pick" data-v='"${randomSecret(g.repeats)}"'>🎲 ${T('n_random')}</button></div>`;
  }
  html += `<div class="card"><div class="kf-status">${g.pids.map((p) => `<span class="kf-st ${g.secret[p] ? 'ok' : ''}">${v.chip(p)} ${g.secret[p] ? '🔒' : '…'}</span>`).join('')}</div></div>`;
  if (v.isHost && mine && waiting.length && g.pids.length - waiting.length >= 2) html += `<button class="btn small ghost" data-a="g:startNow">▶ ${T('n_startNow')}</button>`;
  return html;
}

function askView(v) {
  const { g, me, rs } = v;
  const pid = current(g);
  const timer = timerHtml(g.end, rs.settings.turnTime * 1000);
  if (pid !== me) return `<div class="card nb-turn">${v.chip(pid)} <b>${T('n_turnOf', { name: v.player(pid).name })}</b>${timer}</div>`;
  return `<div class="card nb-entry nb-now"><h3>👉 ${Bs(L.yourTurn)}</h3>${g.mode === 'offline' ? `<p class="hint">${Bs(L.sayIt)}</p>` : ''}${timer}
    ${keypad(v, 'guess' + g.turnNo, { act: 'g:guess', label: `🎯 ${T('n_guess')}`, extra: { turn: g.turnNo } })}</div>`;
}

/** Offline: the answers to the guess on the table. */
function answerView(v) {
  const { g, me } = v;
  const at = g.log.length - 1;
  const row = g.log[at];
  const asker = row.by === me;
  const asked = Object.keys(row.a);
  const people = asked.filter((p) => asker || p === me);
  // my own answer comes first
  people.sort((x, y) => (y === me) - (x === me));
  let html = `<div class="card nb-entry ${asker || (asked.includes(me) && row.a[me] === null) ? 'nb-now' : ''}"><h3>${T('n_asks', { name: v.player(row.by).name })}</h3><div class="nb-digits big">${digits(row.n)}</div>`;
  if (asker) html += `<p class="hint">${Bs(L.tapAnswers)}</p>`;
  else if (asked.includes(me)) html += `<p class="hint">${Bs(L.howMany)}</p>`;
  html += people.map((p) => `<div class="nb-row">${v.chip(p)}${answerKeys(at, p, row.a[p])}</div>`).join('');
  const missing = unanswered(row);
  if (missing.length) html += `<p class="waiting">⏳ ${T('n_waitAnswers')} ${missing.map((p) => esc(v.player(p).name)).join(', ')}</p>`;
  if (asker) html += `<button class="btn primary big" data-a="g:done" data-clear="1" data-v='{"turn":${g.turnNo}}' ${missing.length ? 'disabled' : ''}>✅ ${T('n_done')}</button>`;
  return html + '</div>';
}

/** Every guess and every answer, newest first. One column for each player. */
function tableView(v) {
  const { g, me, local } = v;
  const online = g.mode === 'online';
  const over = g.phase === 'over';
  const done = cracks(g);
  const cols = [...g.order.filter((p) => p !== me), ...g.order.filter((p) => p === me)];
  const head = cols.map((p) => {
    const pl = v.player(p);
    // online: the digits everybody already knows
    const known = online ? `<span class="nb-digits known">${[...g.secret[p]].map((c, i) => (g.log.some((r) => p in r.a && r.n[i] === c) ? `<i class="hit">${c}</i>` : '<i>_</i>')).join('')}</span>` : '';
    return `<th style="--pc:${pl.color}"><span class="nb-name">${pl.av} ${p === me ? T('you') : esc(pl.name)}</span>${done[p] ? '<small>🔓</small>' : ''}${known}</th>`;
  }).join('');
  let wrong = false;
  const cell = (row, i, p) => {
    if (p === row.by) return '<td class="nb-self">–</td>';
    const k = row.a[p];
    const text = k === undefined ? '' : k === null ? '…' : `<b class="nb-k ${k === LEN ? 'all' : ''}">${k}</b>`;
    if (online) return `<td>${k === undefined ? '' : `<span class="nb-digits">${digits(row.n, g.secret[p])}</span>${text}`}</td>`;
    if (over) {
      const right = score(row.n, g.secret[p]);
      const bad = Number.isInteger(k) && k !== right;
      wrong = wrong || bad;
      return `<td>${text}${bad ? `<small class="nb-bad">⚠️ ${right}</small>` : ''}</td>`;
    }
    const mayFix = [row.by, p].includes(me) || v.isHost;
    return mayFix ? `<td><button type="button" class="nb-cell" data-l="fix" data-toggle data-v='"${i}:${p}"'>${text || '·'}</button></td>` : `<td>${text}</td>`;
  };
  const rows = g.log.map((row, i) => `<tr><td class="nb-no">${i + 1}</td><td class="nb-by" title="${esc(v.player(row.by).name)}">${v.player(row.by).av}<small>${row.by === me ? T('you') : esc(v.player(row.by).name)}</small></td>
    <th scope="row"><span class="nb-digits">${digits(row.n)}</span></th>${cols.map((p) => cell(row, i, p)).join('')}</tr>`).reverse().join('');
  let fix = '';
  if (local.fix && !online && !over) {
    const [i, pid] = String(local.fix).split(':');
    const row = g.log[i];
    if (row) {
      fix = `<div class="nb-fix"><p>✏️ ${T('n_fix', { name: v.player(pid).name, num: row.n })}</p>${answerKeys(Number(i), pid, row.a[pid])}
        <button class="btn small ghost" data-l="fix" data-v="null">${T('n_cancel')}</button></div>`;
    }
  }
  return `<div class="card nb-tablecard"><h3>📋 ${T('n_table')}</h3>${fix}
    <div class="nb-scroll"><table class="nb-table"><thead><tr><th>#</th><th>${T('n_by')}</th><th>${T('n_number')}</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
    <p class="hint">${!g.log.length ? T('n_noGuess') : online ? T('n_redHelp') : over ? (wrong ? T('n_wrong') : '') : T('n_fixHelp')}</p></div>`;
}

function overView(v) {
  const { g } = v;
  const done = cracks(g);
  const won = gains(g);
  const total = (p) => g.scores[p] + won[p];
  let html = `<div class="card reveal good"><div class="fl-emoji">🎉</div><h2>${T('n_over')}</h2>
    ${g.order.map((p) => `<div class="nb-row">${v.chip(p)}<span class="nb-digits big">${digits(g.secret[p])}</span>
      <small>${done[p] ? `🔓 ${T('n_crackedTag', { name: v.player(done[p].by).name })}` : `🛡️ ${T('n_safe')}`}</small></div>`).join('')}</div>`;
  html += `<div class="card scores"><h3>🏆 ${T('scores')}</h3><ol class="score-list">${g.pids.slice().sort((a, b) => total(b) - total(a)).map((p) => `<li><span>${v.chip(p)}</span><b>${won[p] ? `<small class="gain">+${won[p]}</small> ` : ''}${total(p)}</b></li>`).join('')}</ol></div>`;
  html += tableView(v);
  if (v.isHost) html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:again">🔁 ${T('n_again')}</button></div><button class="btn small ghost" data-a="lobby">🏠 ${T('toLobby')}</button>`;
  return html;
}
