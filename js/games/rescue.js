import { DATA } from '../data.js';
import { T, B, Bs, esc, tx } from '../ui.js';
import { shuffle, pick, timerHtml, flash, TEAM_COLORS, TEAM_EMOJI, TEAM_LETTERS } from '../common.js';

const D = DATA.rescue;
const PLACE = Object.fromEntries(D.places.map((p) => [p.id, p]));
const HAZ = Object.fromEntries(D.hazards.map((p) => [p.id, p]));
const LEVEL = { easy: { bans: 2, haz: 1 }, normal: { bans: 3, haz: 2 }, hard: { bans: 4, haz: 3 } };
const TILES = 20;

const teamName = (i) => T('r_teamName', { n: TEAM_LETTERS[i] });
const teamPlain = (i) => `${TEAM_EMOJI[i]} ${TEAM_LETTERS[i]}`;
const tourist = (t) => t.pids[t.ti % t.pids.length];

function setupRound(rs, now) {
  const g = rs.g;
  const lvl = LEVEL[rs.settings.difficulty] || LEVEL.normal;
  const used = new Set();
  const choices = shuffle(g.map.filter((id) => PLACE[id]));
  g.teams.forEach((t) => {
    const dest = choices.find((id) => !used.has(id) && !g.usedDest.includes(id)) || choices.find((id) => !used.has(id));
    used.add(dest);
    g.usedDest.push(dest);
    t.dest = dest;
    t.bans = shuffle([0, 1, 2, 3]).slice(0, lvl.bans).sort();
    t.home = false;
    t.clues = 0;
    t.skip = false;
    t.pin = null;
  });
  if (g.usedDest.length > 14) g.usedDest = g.usedDest.slice(-6);
  g.turn = (g.round - 1) % g.teams.length;
  g.effect = null;
  g.phase = 'play';
  startTurn(rs, now);
  flash(g, now, 'round', { big: true });
}

function startTurn(rs, now) {
  const g = rs.g;
  g.end = rs.settings.turnTime ? now + rs.settings.turnTime * 1000 : null;
}

/** Move to the next team that still needs rescuing (skipping one turn for hazards). */
function advance(rs, now) {
  const g = rs.g;
  const n = g.teams.length;
  if (g.teams.every((t) => t.home)) return;
  let i = g.turn;
  for (let guard = 0; guard < n * 3; guard++) {
    i = (i + 1) % n;
    const t = g.teams[i];
    if (t.home) continue;
    if (t.skip) { t.skip = false; g.skipNote = i; continue; }
    break;
  }
  g.turn = i;
  if (g.effect && g.effect.team !== i) g.effect = null;
  startTurn(rs, now);
}

function checkWin(rs, now) {
  const g = rs.g;
  const top = Math.max(...g.teams.map((t) => t.score));
  if (top >= rs.settings.target) {
    g.phase = 'over';
    g.champs = g.teams.map((t, i) => (t.score === top ? i : -1)).filter((i) => i >= 0);
    g.end = null;
    flash(g, now, 'over', { big: true });
    return true;
  }
  return false;
}

function roundOverCheck(rs, now) {
  const g = rs.g;
  if (g.teams.every((t) => t.home)) {
    g.phase = 'roundEnd';
    g.end = null;
    return true;
  }
  return false;
}

export default {
  meta: { id: 'rescue', emoji: '🗺️', color: '#4dabf7', min: 4, max: 16, maxPlus: false, minutes: 20, perRound: false, team: true },
  settings: [
    { key: 'teams', label: 'sTeams', kind: 'stepper', min: 2, max: 4 },
    { key: 'perTeam', label: 'sPerTeam', kind: 'stepper', min: 2, max: 4 },
    { key: 'turnTime', label: 'sTurnTimer', kind: 'choice', options: [{ v: 0, sec: 0 }, { v: 20, sec: 20 }, { v: 30, sec: 30 }, { v: 45, sec: 45 }] },
    { key: 'difficulty', label: 'sDifficulty', note: 'n_rescue', kind: 'choice', options: [{ v: 'easy', label: 'easy' }, { v: 'normal', label: 'normal' }, { v: 'hard', label: 'hard' }] },
    { key: 'target', label: 'sTarget', kind: 'choice', options: [{ v: 5 }, { v: 10 }, { v: 15 }] },
    { key: 'chaos', label: 'sChaos', kind: 'choice', options: [{ v: 'on', label: 'on' }, { v: 'off', label: 'off' }] },
  ],
  defaults: () => ({ teams: 2, perTeam: 3, turnTime: 30, difficulty: 'normal', target: 10, chaos: 'on' }),

  start(rs, { now }) {
    const s = rs.settings;
    const lvl = LEVEL[s.difficulty] || LEVEL.normal;
    // build teams from the lobby; fix teams that are too small
    let groups = Array.from({ length: s.teams }, (_, i) => rs.players.filter((p) => p.team === i).map((p) => p.id));
    groups = groups.filter((g) => g.length);
    if (groups.length < 2 || groups.some((g) => g.length < 2)) {
      const all = shuffle(rs.players.map((p) => p.id));
      const k = Math.max(2, Math.min(s.teams, Math.floor(all.length / 2)));
      groups = Array.from({ length: k }, () => []);
      all.forEach((id, i) => groups[i % k].push(id));
      rs.players.forEach((p) => { p.team = groups.findIndex((g) => g.includes(p.id)); });
    } else {
      // renumber so team colours stay matched with the lobby
      const ids = [...new Set(rs.players.map((p) => p.team))].sort();
      groups = ids.map((i) => rs.players.filter((p) => p.team === i).map((p) => p.id));
      rs.players.forEach((p) => { p.team = ids.indexOf(p.team); });
    }
    const hz = shuffle(D.hazards.map((h) => h.id)).slice(0, lvl.haz);
    const pl = shuffle(D.places.map((p) => p.id)).slice(0, TILES - hz.length);
    const g = {
      pids: rs.players.map((p) => p.id),
      teams: groups.map((pids) => ({ pids, ti: 0, score: 0, chaos: {} })),
      map: shuffle([...pl, ...hz]),
      round: 1,
      usedDest: [],
    };
    rs.g = g;
    setupRound(rs, now);
    return g;
  },

  act(rs, a) {
    const g = rs.g;
    const { type, from, d, now } = a;
    const myTeam = g.teams.findIndex((t) => t.pids.includes(from));
    const cur = g.teams[g.turn];
    switch (type) {
      case 'guess': {
        if (g.phase !== 'play' || myTeam !== g.turn || tourist(cur) !== from || cur.home) return false;
        const place = d.place;
        if (!g.map.includes(place)) return false;
        cur.clues += 1;
        cur.pin = place;
        g.skipNote = null;
        if (place === cur.dest) {
          cur.home = true;
          const pts = cur.clues === 1 ? 3 : cur.clues <= 3 ? 2 : 1;
          cur.score += pts;
          flash(g, now, 'rescued', { team: g.turn, pts, place, big: true });
          if (checkWin(rs, now)) return true;
          if (roundOverCheck(rs, now)) return true;
          g.effect = null;
          advance(rs, now);
          return true;
        }
        if (HAZ[place]) {
          cur.skip = true;
          flash(g, now, 'hazard', { team: g.turn, place });
        } else {
          const other = g.teams.findIndex((t, i) => i !== g.turn && !t.home && t.dest === place);
          if (other >= 0) {
            g.teams[other].score += 1;
            flash(g, now, 'wrong', { team: g.turn, place, bonus: other });
            if (checkWin(rs, now)) return true;
          } else {
            flash(g, now, 'wrong', { team: g.turn, place });
          }
        }
        if (g.effect && g.effect.team === g.turn) g.effect = null;
        advance(rs, now);
        return true;
      }
      case 'busted': {
        if (g.phase !== 'play' || myTeam < 0 || myTeam === g.turn) return false;
        g.teams[myTeam].score += 1;
        flash(g, now, 'busted', { team: g.turn, by: myTeam, pid: from, big: true });
        if (checkWin(rs, now)) return true;
        if (g.effect && g.effect.team === g.turn) g.effect = null;
        advance(rs, now);
        return true;
      }
      case 'chaos': {
        if (g.phase !== 'play' || rs.settings.chaos !== 'on' || myTeam < 0 || myTeam === g.turn) return false;
        const card = d.card;
        if (!D.chaos[card] || g.teams[myTeam].chaos[card] || g.effect) return false;
        g.teams[myTeam].chaos[card] = true;
        g.effect = { team: g.turn, card, by: myTeam };
        if (card === 'fog') {
          // darken half the map (two columns) for their next guess
          const cols = pick([[0, 1], [2, 3], [0, 3], [1, 2]]);
          g.effect.fog = g.map.map((id, i) => (cols.includes(i % 4) ? id : null)).filter(Boolean);
        }
        flash(g, now, 'chaos', { team: g.turn, card, by: myTeam, big: true });
        return true;
      }
      case 'next': {
        if (g.phase !== 'roundEnd') return false;
        g.round += 1;
        g.teams.forEach((t) => { t.ti += 1; });
        setupRound(rs, now);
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
      flash(g, now, 'timeout', { team: g.turn });
      if (g.effect && g.effect.team === g.turn) g.effect = null;
      advance(rs, now);
      return true;
    }
    return false;
  },

  scoreboard(rs) {
    const g = rs.g;
    return g.teams.map((t, i) => ({
      label: `${teamPlain(i)} · ${t.pids.map((id) => esc((rs.players.find((p) => p.id === id) || { name: '?' }).name)).join(', ')}`,
      pts: t.score,
      color: TEAM_COLORS[i],
    })).sort((a, b) => b.pts - a.pts);
  },

  flash(f, v) {
    const place = f.place ? (PLACE[f.place] || HAZ[f.place]) : null;
    const tn = f.team !== undefined ? teamName(f.team) : '';
    if (f.kind === 'round') return `<div class="fl-emoji">🧭</div><div class="fl-title">${T('round', { n: v.g.round })}</div>`;
    if (f.kind === 'rescued') return `<div class="fl-emoji">🎉</div><div class="fl-title">${B(D.lines.rescued)}</div><p>${tn} +${f.pts}</p><p>${place.e} ${Bs(place.name)}</p>`;
    if (f.kind === 'hazard') return `<div class="fl-emoji">${place.e}</div><div class="fl-title">${B(D.lines.hazard)}</div><p>${tn}</p>`;
    if (f.kind === 'wrong') return `<div class="fl-emoji">❌</div><div class="fl-title">${B(D.lines.wrong)}</div><p>${tn}: ${place.e} ${Bs(place.name)}</p>${f.bonus !== undefined ? `<p>${T('r_bonus', { team: TEAM_LETTERS[f.bonus] })}</p>` : ''}`;
    if (f.kind === 'busted') return `<div class="fl-emoji">🚨</div><div class="fl-title">${T('r_busted')}</div><p>${B(D.lines.busted)}</p><p>${teamName(f.by)} +1</p>`;
    if (f.kind === 'timeout') return `<div class="fl-emoji">⏰</div><div class="fl-title">${B(D.lines.timeout)}</div>`;
    if (f.kind === 'chaos') { const c = D.chaos[f.card]; return `<div class="fl-emoji">${c.e}</div><div class="fl-title">${B(c.name)}</div><p>→ ${tn}</p><p>${Bs(c.text)}</p>`; }
    if (f.kind === 'over') return `<div class="fl-emoji">🏆</div><div class="fl-title">${T('gameOver')}</div>`;
    return '';
  },

  view(v) {
    const { g, me, rs } = v;
    const myTeam = g.teams.findIndex((t) => t.pids.includes(me));
    const mt = g.teams[myTeam];
    const isTourist = mt && tourist(mt) === me;
    const cur = g.teams[g.turn];
    // scoreboard strip
    let html = `<div class="team-strip">${g.teams.map((t, i) => `<div class="ts ${i === g.turn && g.phase === 'play' ? 'turn' : ''} ${i === myTeam ? 'mine' : ''}" style="--tc:${TEAM_COLORS[i]}">
      <span class="ts-name">${TEAM_EMOJI[i]} ${TEAM_LETTERS[i]}${i === myTeam ? ' (' + T('you') + ')' : ''}</span>
      <b class="ts-score">${t.score}</b>${t.home ? `<span class="ts-home">🏠</span>` : ''}</div>`).join('')}
      <span class="pill">🏁 ${rs.settings.target}</span></div>`;

    if (g.phase === 'over') return html + overView(v);

    if (g.phase === 'roundEnd') {
      html += `<div class="card center"><div class="fl-emoji">🏠</div><h2>${T('r_allHome')}</h2>
        ${g.teams.map((t, i) => `<p>${TEAM_EMOJI[i]} ${teamName(i)}: ${PLACE[t.dest].e} ${Bs(PLACE[t.dest].name)} · ${T('r_clues', { n: t.clues })}</p>`).join('')}
        <button class="btn primary big" data-a="g:next">➡️ ${T('nextRound')}</button></div>`;
      return html;
    }

    // whose turn
    const turnMine = g.turn === myTeam;
    html += `<div class="turn-banner" style="--tc:${TEAM_COLORS[g.turn]}">${turnMine ? T('r_yourTurn') : T('r_turnOf', { team: teamName(g.turn) })}
      ${timerHtml(g.end, rs.settings.turnTime * 1000)}</div>`;
    if (g.skipNote !== null && g.skipNote !== undefined) html += `<p class="hint">⏭️ ${T('r_skipped', { team: teamName(g.skipNote) })}</p>`;
    if (g.effect && g.effect.team === g.turn) {
      const c = D.chaos[g.effect.card];
      html += `<div class="card chaos-card">${c.e} ${B(c.name)} → ${teamName(g.turn)}<div>${Bs(c.text)}</div></div>`;
    }

    // my role card
    if (mt && !mt.home) {
      if (isTourist) {
        html += `<div class="card role tourist">🧳 ${B(D.lines.tourist)}<p class="hint">${Bs(D.lines.touristHelp)}</p></div>`;
      } else {
        const p = PLACE[mt.dest];
        html += `<div class="card role dest" style="--tc:${TEAM_COLORS[myTeam]}">
          <div class="dest-label">🎯 ${Bs(D.lines.yourDest)}</div>
          <div class="dest-name">${p.e} ${B(p.name)}</div>
          <div class="ban-label">🚫 ${Bs(D.lines.banned)}</div>
          <div class="bans">${mt.bans.map((b) => `<span class="ban">${B(p.bans[b])}</span>`).join('')}</div>
          <p class="hint">🗣️ ${T('r_clueHelp')} · ${tx(DATA.ui.r_points)}</p>
          <p class="muted">🧳 ${v.chip(tourist(mt))}</p></div>`;
      }
    } else if (mt && mt.home) {
      html += `<div class="card role">🏠 ${T('r_home')} ${T('r_bustedHelp')}</div>`;
    }

    html += mapView(v, { myTeam, isTourist, turnMine });

    // other teams' ban cards with BUSTED
    html += g.teams.map((t, i) => {
      if (i === myTeam || t.home) return '';
      const p = PLACE[t.dest];
      const live = g.turn === i && g.phase === 'play';
      return `<div class="card their-bans" style="--tc:${TEAM_COLORS[i]}">
        <div class="ban-label">👀 ${Bs(D.lines.theirBans)} · ${TEAM_EMOJI[i]} ${teamName(i)}</div>
        <div class="bans">${t.bans.map((b) => `<span class="ban">${B(p.bans[b])}</span>`).join('')}</div>
        <button class="btn busted" data-a="g:busted" ${live ? '' : 'disabled'}>🚨 ${T('r_busted')}</button>
        <p class="hint">${T('r_bustedHelp')}</p></div>`;
    }).join('');

    // chaos cards
    if (rs.settings.chaos === 'on' && mt) {
      const left = Object.keys(D.chaos).filter((k) => !mt.chaos[k]);
      if (left.length && !turnMine) {
        html += `<div class="card chaos-pick"><h3>🌪️ ${T('r_chaosTitle', { team: teamName(g.turn) })}</h3><p class="hint">${T('r_chaosHelp')}</p>
          <div class="give-list">${left.map((k) => `<button class="btn small" data-a="g:chaos" data-v='{"card":"${k}"}' ${g.effect ? 'disabled' : ''}>${D.chaos[k].e} ${tx(D.chaos[k].name)}</button>`).join('')}</div></div>`;
      }
    }
    void cur;
    return html;
  },
};

function mapView(v, { myTeam, isTourist, turnMine }) {
  const { g } = v;
  const mt = g.teams[myTeam];
  const canGuess = isTourist && turnMine && g.phase === 'play' && mt && !mt.home;
  const fog = g.effect && g.effect.card === 'fog' && g.effect.team === myTeam ? new Set(g.effect.fog) : new Set();
  const sel = canGuess ? v.local.sel : null;
  const myDest = mt && !isTourist ? mt.dest : null;
  const tiles = g.map.map((id) => {
    const p = PLACE[id] || HAZ[id];
    const hz = !!HAZ[id];
    const pins = g.teams.map((t, i) => (t.pin === id ? `<span class="pin" style="--tc:${TEAM_COLORS[i]}">${t.home ? '🏠' : '📍'}</span>` : '')).join('');
    const fogged = fog.has(id);
    const attrs = canGuess && !fogged ? `data-l="sel" data-v='"${id}"'` : '';
    return `<button class="tile ${hz ? 'hazard' : ''} ${fogged ? 'fog' : ''} ${sel === id ? 'on' : ''} ${myDest === id ? 'target' : ''}" ${attrs} ${canGuess && !fogged ? '' : 'tabindex="-1"'}>
      <span class="tile-emoji">${fogged ? '🌫️' : p.e}</span>
      <span class="tile-name">${fogged ? '' : Bs(p.name)}</span>${pins}</button>`;
  }).join('');
  let bar = '';
  if (canGuess) {
    if (sel) {
      const p = PLACE[sel] || HAZ[sel];
      bar = `<div class="sticky-bar guess-bar"><span class="gb-place">${p.e} ${Bs(p.name)}</span>
        <button class="btn primary" data-a="g:guess" data-v='{"place":"${sel}"}' data-clear="1">✅ ${T('r_guess')}</button>
        <button class="btn ghost small" data-l="sel" data-v="null">${T('r_cancel')}</button></div>`;
    } else bar = `<div class="sticky-bar guess-bar hint-bar">👆 ${T('r_tapToGuess')}</div>`;
  }
  return `<div class="map-wrap"><div class="map-title">🗺️ ${T('r_mapTitle')}</div><div class="map ${canGuess ? 'live' : ''}">${tiles}</div></div>${bar}`;
}

function overView(v) {
  const { g } = v;
  return `<div class="over"><div class="fl-emoji">🏆</div><h2>${g.champs.map((i) => T('wins', { name: TEAM_EMOJI[i] + ' ' + TEAM_LETTERS[i] })).join(' ')}</h2>
    ${g.teams.map((t, i) => `<p>${TEAM_EMOJI[i]} ${teamName(i)}: <b>${t.score}</b> · ${t.pids.map((p) => v.chip(p)).join(' ')}</p>`).join('')}</div>
    ${v.isHost ? `<button class="btn primary big" data-a="g:again">🔁 ${T('playAgain')}</button> <button class="btn" data-a="lobby">🏠 ${T('toLobby')}</button>` : ''}`;
}
