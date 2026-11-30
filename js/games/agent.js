// Double Agent: Red vs Blue. Each team hides a mole who secretly works for the other team.
import { DATA } from '../data.js';
import { T, B, Bs, esc } from '../ui.js';
import { shuffle, pick, timerHtml, flash, TEAM_COLORS, TEAM_EMOJI } from '../common.js';

const M = DATA.agent.missions;
const L = DATA.agent.lines;
const DECOYS = { easy: 0, normal: 1, hard: 2 };
const NAMES = ['d_red', 'd_blue'];
const teamName = (i) => `${TEAM_EMOJI[i]} ${T(NAMES[i])}`;

function teamOf(g, p) { return g.teams.findIndex((t) => t.pids.includes(p)); }

function setupMission(rs, now) {
  const g = rs.g;
  const t = g.teams[g.turn];
  if (!g.deck.length) g.deck = shuffle(M.map((_, k) => k));
  g.mission = g.deck.pop();
  g.answer = Math.floor(Math.random() * 6);
  const wrong = shuffle([0, 1, 2, 3, 4, 5].filter((k) => k !== g.answer));
  const nd = DECOYS[rs.settings.difficulty] ?? 1;
  const toElim = wrong.slice(nd);
  const honest = shuffle(t.pids.filter((p) => p !== t.mole));
  const per = Math.max(2, Math.ceil(toElim.length / honest.length));
  g.intel = {};
  honest.forEach((p) => { g.intel[p] = []; });
  toElim.forEach((k, i) => g.intel[honest[i % honest.length]].push(k));
  honest.forEach((p) => {
    const extra = shuffle(toElim.filter((k) => !g.intel[p].includes(k)));
    while (g.intel[p].length < Math.min(per, toElim.length) && extra.length) g.intel[p].push(extra.pop());
    g.intel[p].sort();
  });
  // the mole's cover story crosses out the real answer plus one wrong option that others also cross out
  g.intel[t.mole] = [g.answer, pick(toElim.length ? toElim : wrong)].sort();
  g.captain = t.pids[t.cap % t.pids.length];
  t.cap += 1;
  g.picked = null;
  g.timeUp = false;
  g.phase = 'mission';
  g.end = rs.settings.missionTime ? now + rs.settings.missionTime * 1000 : null;
  flash(g, now, 'mission', { big: true });
}

function finish(rs, now) {
  const g = rs.g;
  g.unmask = g.teams.map((t, i) => {
    const tally = {};
    t.pids.forEach((p) => { const v = g.votes[p]; if (v) tally[v] = (tally[v] || 0) + 1; });
    const top = Math.max(0, ...Object.values(tally));
    const leaders = Object.keys(tally).filter((p) => tally[p] === top);
    const caught = top > 0 && leaders.length === 1 && leaders[0] === t.mole;
    g.teams[caught ? i : 1 - i].score += 3;
    return { tally, caught };
  });
  const [a, b] = g.teams.map((t) => t.score);
  g.winner = a === b ? -1 : a > b ? 0 : 1;
  g.phase = 'over';
  g.end = null;
  flash(g, now, 'over', { big: true });
}

export default {
  meta: { id: 'agent', emoji: '🕶️', color: '#e8590c', min: 6, max: 12, minutes: 20, team: true, teamNames: NAMES },
  settings: [
    { key: 'perTeam', label: 'sPerTeam', kind: 'stepper', min: 3, max: 6 },
    { key: 'missionTime', label: 's_missionTime', kind: 'choice', options: [{ v: 0, sec: 0 }, { v: 60, sec: 60 }, { v: 90, sec: 90 }, { v: 120, sec: 120 }, { v: 180, sec: 180 }] },
    { key: 'missions', label: 's_missions', kind: 'choice', options: [{ v: 2 }, { v: 3 }, { v: 4 }] },
    { key: 'difficulty', label: 'sDifficulty', note: 'n_agent', kind: 'choice', options: [{ v: 'easy', label: 'easy' }, { v: 'normal', label: 'normal' }, { v: 'hard', label: 'hard' }] },
  ],
  defaults: () => ({ teams: 2, perTeam: 4, missionTime: 120, missions: 3, difficulty: 'normal' }),

  start(rs, { now }) {
    let groups = [0, 1].map((i) => rs.players.filter((p) => p.team === i).map((p) => p.id));
    if (groups.some((x) => x.length < 3) || rs.players.some((p) => p.team > 1)) {
      const all = shuffle(rs.players.map((p) => p.id));
      groups = [[], []];
      all.forEach((id, i) => groups[i % 2].push(id));
      rs.players.forEach((p) => { p.team = groups[0].includes(p.id) ? 0 : 1; });
    }
    const g = {
      pids: rs.players.map((p) => p.id),
      teams: groups.map((pids) => ({ pids, mole: pick(pids), score: 0, cap: Math.floor(Math.random() * pids.length) })),
      deck: shuffle(M.map((_, k) => k)),
      done: 0,
      turn: Math.floor(Math.random() * 2),
      ready: {},
      votes: {},
      log: [],
      phase: 'brief',
    };
    rs.g = g;
    return g;
  },

  act(rs, a) {
    const g = rs.g;
    const { type, from, d, now } = a;
    const my = teamOf(g, from);
    const total = rs.settings.missions * 2;
    switch (type) {
      case 'ready':
        if (g.phase !== 'brief' || my < 0) return false;
        g.ready[from] = true;
        if (g.pids.every((p) => g.ready[p])) setupMission(rs, now);
        return true;
      case 'begin':
        if (g.phase !== 'brief' || !a.isHost) return false;
        setupMission(rs, now);
        return true;
      case 'answer': {
        if (g.phase !== 'mission' || from !== g.captain) return false;
        const i = d.i | 0;
        if (i < 0 || i > 5) return false;
        g.picked = i;
        const ok = i === g.answer;
        if (ok) g.teams[g.turn].score += 2; else g.teams[1 - g.turn].score += 1;
        g.log.push({ team: g.turn, mission: g.mission, answer: g.answer, picked: i, ok });
        g.done += 1;
        g.phase = 'result';
        g.end = null;
        flash(g, now, ok ? 'right' : 'wrong', { big: true });
        return true;
      }
      case 'next':
        if (g.phase !== 'result' || my < 0) return false;
        if (g.done >= total) {
          g.phase = 'unmask';
          g.votes = {};
          flash(g, now, 'unmask', { big: true });
          return true;
        }
        g.turn = 1 - g.turn;
        setupMission(rs, now);
        return true;
      case 'vote':
        if (g.phase !== 'unmask' || my < 0 || g.votes[from]) return false;
        if (d.target === from || teamOf(g, d.target) !== my) return false;
        g.votes[from] = d.target;
        if (g.pids.every((p) => g.votes[p])) finish(rs, now);
        return true;
      case 'reveal':
        if (g.phase !== 'unmask' || !a.isHost) return false;
        finish(rs, now);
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
    if (g.phase === 'mission' && g.end && now >= g.end && !g.timeUp) {
      g.timeUp = true;
      flash(g, now, 'timeup');
      return true;
    }
    return false;
  },

  scoreboard(rs) {
    return rs.g.teams.map((t, i) => ({ label: teamName(i), pts: t.score, color: TEAM_COLORS[i] }));
  },

  flash(f, v) {
    const g = v.g;
    if (f.kind === 'mission') {
      return `<div class="fl-emoji">${M[g.mission].e}</div><div class="fl-title">${T('d_onMission', { team: teamName(g.turn) })}</div>`;
    }
    if (f.kind === 'right') return `<div class="fl-emoji">✅</div><div class="fl-title">${T('d_right')}</div>`;
    if (f.kind === 'wrong') return `<div class="fl-emoji">💥</div><div class="fl-title">${T('d_wrong')}</div>`;
    if (f.kind === 'timeup') return `<div class="fl-emoji">⏰</div><div class="fl-title">${T('d_timeUp')}</div>`;
    if (f.kind === 'unmask') return `<div class="fl-emoji">🕵️</div><div class="fl-title">${T('d_toUnmask')}</div>`;
    if (f.kind === 'over') return `<div class="fl-emoji">🏆</div><div class="fl-title">${T('gameOver')}</div>`;
    return '';
  },

  view(v) {
    const { g, me, rs } = v;
    const s = rs.settings;
    const my = teamOf(g, me);
    const total = s.missions * 2;
    let html = `<div class="g-top"><span class="pill">🎯 ${T('d_mission', { n: Math.min(g.done + (g.phase === 'mission' ? 1 : 0), total) || 1, m: total })}</span>
      ${g.teams.map((t, i) => `<span class="pill team-pill" style="--tc:${TEAM_COLORS[i]}">${teamName(i)} <b>${t.score}</b></span>`).join('')}</div>`;
    if (g.phase === 'over') return html + overView(v);
    if (my >= 0) html += secretCard(v, g.phase !== 'brief' && !v.local.peek);

    if (g.phase === 'brief') {
      const waiting = g.pids.filter((p) => !g.ready[p]);
      html += g.ready[me]
        ? `<p class="waiting">⏳ ${T('d_waitRead')} (${waiting.map((p) => esc(v.player(p).name)).join(', ')})</p>`
        : `<div class="sticky-bar"><button class="btn primary big" data-a="g:ready">👍 ${T('d_ready')}</button></div>`;
      if (v.isHost && waiting.length) html += `<button class="btn small ghost" data-a="g:begin">⏭️ ${T('d_startNow')}</button>`;
      return html + teamsHtml(v);
    }

    if (g.phase === 'mission' || g.phase === 'result') html += missionHtml(v);
    if (g.phase === 'result') {
      html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:next">${g.done >= total ? '🕵️ ' + T('d_toUnmask') : '➡️ ' + T('d_nextMission')}</button></div>`;
    }

    if (g.phase === 'unmask') {
      const n = Object.keys(g.votes).length;
      html += `<div class="card vote"><h3>🕵️ ${T('d_unmask')}</h3><p class="hint">${T('d_unmaskTalk')}</p><p class="muted">${T('w_votedCount', { n, m: g.pids.length })}</p>`;
      if (my >= 0 && !g.votes[me]) {
        html += `<div class="target-list">${g.teams[my].pids.filter((p) => p !== me).map((p) => `<button class="btn target" data-a="g:vote" data-v='${JSON.stringify({ target: p })}'>${v.chip(p)}</button>`).join('')}</div>`;
      } else html += `<p class="waiting">✅ ${T('d_voted')}</p>`;
      html += '</div>';
      if (v.isHost) html += `<button class="btn small ghost" data-a="g:reveal">⏭️ ${T('d_reveal')}</button>`;
    }
    return html + teamsHtml(v);
  },
};

function secretCard(v, hidden) {
  const { g, me } = v;
  const my = teamOf(g, me);
  const mole = g.teams[my].mole === me;
  if (hidden) {
    return `<button class="card secret-card hidden" data-l="peek" data-toggle data-v="true">
      <span class="rc-hidden">❓</span><span class="rc-text">${T('d_peek')} 👆</span></button>`;
  }
  let inner = mole
    ? `<span class="rc-emoji">🐀</span><span class="rc-name">${B(L.moleTitle)}</span><span class="rc-text">${Bs(L.mole[my])}</span>`
    : `<span class="rc-emoji">🕶️</span><span class="rc-name">${B(L.agentTitle[my])}</span><span class="rc-text">${Bs(L.agentHelp)}</span>`;
  if (mole && g.phase === 'mission' && g.turn === my) {
    inner += `<span class="sc-truth">⭐ ${Bs(L.truth)}: <b>${B(M[g.mission].o[g.answer])}</b></span>`;
  }
  return `<button class="card secret-card ${mole ? 'mole' : ''}" style="--tc:${TEAM_COLORS[my]}" data-l="peek" data-toggle data-v="true">${inner}</button>`;
}

function missionHtml(v) {
  const { g, me, rs, local } = v;
  const my = teamOf(g, me);
  const m = M[g.mission];
  const active = my === g.turn;
  const isCap = me === g.captain && g.phase === 'mission';
  const intel = active ? (g.intel[me] || []) : [];
  const notes = local.x || [];
  let html = `<div class="card mission-card" style="--tc:${TEAM_COLORS[g.turn]}">
    <div class="mc-team">${T('d_onMission', { team: teamName(g.turn) })}</div>
    <div class="crime-emoji">${m.e}</div><div class="mc-q">${B(m.q)}</div>
    ${g.phase === 'mission' ? timerHtml(g.end, rs.settings.missionTime * 1000) : ''}
    <p class="mc-cap">🎖️ ${T('d_captain')}: ${v.chip(g.captain)}</p></div>`;
  if (g.phase === 'mission') {
    if (active) html += `<p class="hint">${isCap ? '🎖️ ' + T('d_youCaptain') : T('d_shareIntel')}</p>`;
    else html += `<p class="hint">👂 ${T('d_listen')}</p>`;
    if (intel.length) html += `<p class="intel-head">❌ ${T(g.teams[my].mole === me ? 'd_fakeIntel' : 'd_intel')}</p>`;
  }
  const sel = local.sel;
  html += `<div class="opt-grid">${m.o.map((o, i) => {
    const cls = ['opt'];
    if (intel.includes(i)) cls.push('elim');
    if (notes.includes(i)) cls.push('note');
    if (g.phase === 'result' && i === g.answer) cls.push('answer');
    if (g.phase === 'result' && i === g.picked && i !== g.answer) cls.push('miss');
    if (isCap && sel === i) cls.push('on');
    const attrs = g.phase !== 'mission' ? 'disabled'
      : isCap ? `data-l="sel" data-v="${i}"`
        : `data-l="x" data-v='${JSON.stringify(notes.includes(i) ? notes.filter((k) => k !== i) : [...notes, i])}'`;
    return `<button class="btn ${cls.join(' ')}" ${attrs}>${intel.includes(i) ? '<span class="x">❌</span>' : ''}${B(o)}</button>`;
  }).join('')}</div>`;
  if (g.phase === 'mission' && !isCap) html += `<p class="muted small">✏️ ${T('d_notes')}</p>`;
  if (isCap) html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:answer" data-v='${JSON.stringify({ i: sel ?? -1 })}' data-clear="1" ${sel === undefined || sel === null ? 'disabled' : ''}>🔒 ${T('d_lockIn')}</button></div>`;
  if (g.phase === 'result') {
    const last = g.log[g.log.length - 1];
    html += `<div class="card reveal ${last.ok ? 'good' : 'bad'}"><h2>${last.ok ? '✅ ' + T('d_right') : '💥 ' + T('d_wrong')}</h2>
      <p>${T('d_answerWas')}: <b>${B(m.o[g.answer])}</b></p>
      ${last.ok ? '' : `<p class="muted">${T('d_theyPicked')}: ${B(m.o[g.picked])}</p>`}
      <p><b>${T('d_ptsTo', { n: last.ok ? 2 : 1, team: teamName(last.ok ? g.turn : 1 - g.turn) })}</b></p></div>`;
  }
  return html;
}

function teamsHtml(v) {
  const { g } = v;
  return `<div class="card roster"><div class="teams-mini">${g.teams.map((t, i) => `<div class="tm" style="--tc:${TEAM_COLORS[i]}"><b>${teamName(i)}</b>${t.pids.map((p) => `<span>${v.chip(p)}</span>`).join('')}</div>`).join('')}</div></div>`;
}

function overView(v) {
  const { g } = v;
  const head = g.winner < 0 ? T('d_draw') : T('d_teamWins', { team: teamName(g.winner) });
  let html = `<div class="over"><div class="fl-emoji">${g.winner < 0 ? '🤝' : '🏆'}</div><h2>${head}</h2></div>`;
  html += g.teams.map((t, i) => {
    const u = g.unmask[i];
    const rows = Object.entries(u.tally).sort((a, b) => b[1] - a[1]);
    return `<div class="card mole-reveal ${u.caught ? 'good' : 'bad'}" style="--tc:${TEAM_COLORS[i]}">
      <h3>${T('d_moleWas', { team: teamName(i) })}</h3><p class="big-chip">🐀 ${v.chip(t.mole)}</p>
      <p><b>${u.caught ? T('d_caught', { team: teamName(i) }) : T('d_missed', { team: teamName(1 - i) })}</b></p>
      ${rows.map(([p, n]) => `<div class="res-card"><span>${v.chip(p)}</span><b>${n}</b></div>`).join('')}</div>`;
  }).join('');
  html += `<div class="card scores"><h3>🏆 ${T('scores')}</h3><ol class="score-list">${g.teams.map((t, i) => ({ t, i })).sort((a, b) => b.t.score - a.t.score).map(({ t, i }) => `<li style="--pc:${TEAM_COLORS[i]}"><span>${teamName(i)}</span><b>${t.score}</b></li>`).join('')}</ol></div>`;
  html += v.isHost ? `<button class="btn primary big" data-a="g:again">🔁 ${T('playAgain')}</button> <button class="btn" data-a="lobby">🏠 ${T('toLobby')}</button>` : '';
  return html;
}
