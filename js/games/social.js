// Shared engine for Mafia and Werewolf. The phones run the night, so nobody has to narrate.
import { DATA } from '../data.js';
import { T, B, Bs, esc, tx } from '../ui.js';
import { shuffle, pick, timerHtml, flash } from '../common.js';

const L = DATA.social.lines;

export function autoEvil(n) { return n <= 6 ? 1 : n <= 9 ? 2 : n <= 12 ? 3 : 4; }

export function makeSocial(kind) {
  const W = kind === 'werewolf';
  const C = DATA.social[kind];
  const R = C.roles;
  const isEvil = (role) => R[role].team === 'evil';

  const alive = (g) => g.pids.filter((p) => g.alive[p]);
  const evilAlive = (g) => alive(g).filter((p) => isEvil(g.roles[p]));

  function dealRoles(rs, gm) {
    const s = rs.settings;
    const pids = rs.players.map((p) => p.id).filter((id) => id !== gm);
    const n = pids.length;
    const k = Math.min(s.evil === 'auto' ? autoEvil(n) : Number(s.evil), Math.max(1, Math.floor((n - 1) / 2)));
    const deck = [];
    for (let i = 0; i < k; i++) deck.push('evil');
    if (!W && s.twist === 'on') deck[0] = 'godfather';
    if (W) {
      deck.push('seer');
      if (s.witch === 'on' && n >= 5) deck.push('witch');
      if (s.hunter === 'on' && n >= 6) deck.push('hunter');
    } else {
      if (s.doctor === 'on') deck.push('doctor');
      if (s.detective === 'on') deck.push('seer');
    }
    while (deck.length < n) deck.push('villager');
    const roles = {};
    shuffle(deck).slice(0, n).forEach((r, i) => { roles[pids[i]] = r; });
    return { pids, roles };
  }

  function startNight(rs, now) {
    const g = rs.g;
    g.night += 1;
    g.phase = 'night';
    g.acts = {};
    g.witchDone = false;
    g.potionHeal = null;
    g.potionKill = null;
    g.end = rs.settings.nightTime ? now + rs.settings.nightTime * 1000 : null;
    flash(g, now, 'night', { big: true });
  }

  function wolfTarget(g) {
    const votes = {};
    evilAlive(g).forEach((p) => { const t = g.acts[p]; if (t) votes[t] = (votes[t] || 0) + 1; });
    const top = Math.max(0, ...Object.values(votes));
    if (!top) return null;
    return pick(Object.keys(votes).filter((t) => votes[t] === top));
  }

  function nightActorsDone(g) {
    return alive(g).every((p) => g.acts[p]);
  }

  function witchNeeded(g) {
    const w = alive(g).find((p) => g.roles[p] === 'witch');
    return w && (g.heal || g.poison) ? w : null;
  }

  function afterActs(rs, now) {
    const g = rs.g;
    g.victim = wolfTarget(g);
    if (witchNeeded(g) && !g.witchDone) { g.phase = 'witch'; return; }
    resolveNight(rs, now);
  }

  function resolveNight(rs, now) {
    const g = rs.g;
    const victim = g.victim;
    const doc = alive(g).find((p) => g.roles[p] === 'doctor');
    const saved = victim && ((doc && g.acts[doc] === victim) || g.potionHeal === victim);
    if (doc) g.lastSave = g.acts[doc] || null;
    const news = [];
    if (victim && !saved) news.push({ pid: victim, how: 'killed' });
    if (g.potionKill && !news.some((x) => x.pid === g.potionKill)) news.push({ pid: g.potionKill, how: 'poisoned' });
    news.forEach((x) => { g.alive[x.pid] = false; });
    g.news = news;
    g.newsKind = 'morning';
    // whisper twist (Werewolf): one random good player learns someone who is not a wolf
    g.whisper = null;
    if (W && rs.settings.twist === 'on') {
      const good = alive(g).filter((p) => !isEvil(g.roles[p]));
      const to = good.length ? pick(good) : null;
      const pool = alive(g).filter((p) => p !== to && !isEvil(g.roles[p]));
      if (to && pool.length) g.whisper = { to, about: pick(pool) };
    }
    g.end = null;
    g.phase = 'morning';
    flash(g, now, 'morning', { big: true });
    afterDeaths(rs, now, 'day');
  }

  /** After people die: hunters shoot, then check who won, then go on. */
  function afterDeaths(rs, now, next) {
    const g = rs.g;
    const hunter = g.news.find((x) => g.roles[x.pid] === 'hunter' && !g.hunterUsed);
    if (hunter) {
      g.hunterUsed = true;
      g.hunter = hunter.pid;
      g.afterHunter = next;
      g.phase = 'hunter';
      return;
    }
    if (checkWin(rs, now)) return;
    if (next === 'day') { g.phase = 'day'; g.end = now + rs.settings.dayTime * 1000; }
    else g.phase = next;
  }

  function checkWin(rs, now) {
    const g = rs.g;
    const ev = evilAlive(g).length;
    const good = alive(g).length - ev;
    let w = null;
    if (ev === 0) w = 'good';
    else if (ev >= good) w = 'evil';
    if (!w) return false;
    g.winner = w;
    g.phase = 'over';
    g.end = null;
    flash(g, now, 'over', { big: true });
    return true;
  }

  function tally(rs, now) {
    const g = rs.g;
    const count = {};
    Object.values(g.votes).forEach((t) => { count[t] = (count[t] || 0) + 1; });
    g.tally = count;
    const entries = Object.entries(count).sort((a, b) => b[1] - a[1]);
    let out = null;
    if (entries.length && entries[0][0] !== 'skip' && (entries.length === 1 || entries[0][1] > entries[1][1])) out = entries[0][0];
    g.news = out ? [{ pid: out, how: 'votedOut' }] : [];
    g.newsKind = 'vote';
    if (out) g.alive[out] = false;
    g.end = null;
    flash(g, now, 'vote', { big: true });
    afterDeaths(rs, now, 'result');
  }

  const settings = [
    { key: 'players', label: 'sPlayers', kind: 'stepper', min: 5, max: 16 },
    { key: 'evil', label: 's_evil', note: 'n_evilAuto', kind: 'choice', options: [{ v: 'auto', label: 's_auto' }, { v: 1 }, { v: 2 }, { v: 3 }, { v: 4 }] },
    ...(W
      ? [{ key: 'witch', label: 's_witch', kind: 'choice', options: [{ v: 'on', label: 'on' }, { v: 'off', label: 'off' }] },
        { key: 'hunter', label: 's_hunter', kind: 'choice', options: [{ v: 'on', label: 'on' }, { v: 'off', label: 'off' }] }]
      : [{ key: 'doctor', label: 's_doctor', kind: 'choice', options: [{ v: 'on', label: 'on' }, { v: 'off', label: 'off' }] },
        { key: 'detective', label: 's_detective', kind: 'choice', options: [{ v: 'on', label: 'on' }, { v: 'off', label: 'off' }] }]),
    { key: 'dayTime', label: 's_dayTime', kind: 'choice', options: [{ v: 120, sec: 120 }, { v: 180, sec: 180 }, { v: 300, sec: 300 }] },
    { key: 'nightTime', label: 's_nightTime', kind: 'choice', options: [{ v: 0, sec: 0 }, { v: 45, sec: 45 }, { v: 60, sec: 60 }, { v: 90, sec: 90 }] },
    { key: 'reveal', label: 's_reveal', kind: 'choice', options: [{ v: 'on', label: 'on' }, { v: 'off', label: 'off' }] },
    { key: 'twist', label: 's_twist', note: W ? 'n_wolfTwist' : 'n_mafiaTwist', kind: 'choice', options: [{ v: 'off', label: 'off' }, { v: 'on', label: 'on' }] },
    ...(W ? [] : [{ key: 'gm', label: 's_gm', note: 'n_gm', kind: 'choice', options: [{ v: 'phones', label: 'gm_phones' }, { v: 'player', label: 'gm_player' }] }]),
  ];

  const defaults = () => (W
    ? { players: 8, evil: 'auto', witch: 'on', hunter: 'on', dayTime: 180, nightTime: 60, reveal: 'on', twist: 'off' }
    : { players: 8, evil: 'auto', doctor: 'on', detective: 'on', dayTime: 180, nightTime: 60, reveal: 'on', twist: 'off', gm: 'phones' });

  const game = {
    meta: W
      ? { id: 'werewolf', emoji: '🐺', color: '#5c4bb5', min: 5, max: 16, minutes: 20 }
      : { id: 'mafia', emoji: '🎩', color: '#3d3d4e', min: 5, max: 16, minutes: 20 },
    settings,
    defaults,

    start(rs, { now }, gm) {
      if (!W && rs.settings.gm === 'player' && !gm) {
        rs.g = { phase: 'pickHost', pids: [], roles: {}, alive: {}, night: 0, news: [], votes: {}, checks: {}, acts: {} };
        return rs.g;
      }
      const { pids, roles } = dealRoles(rs, gm);
      const g = { gm: gm || null, pids, roles, alive: {}, ready: {}, night: 0, heal: true, poison: true, checks: {}, lastSave: null, phase: 'roles', news: [], votes: {} };
      pids.forEach((p) => { g.alive[p] = true; });
      rs.g = g;
      return g;
    },

    act(rs, a) {
      const g = rs.g;
      const { type, from, d, now } = a;
      const me = g.roles[from];
      const isAlive = !!g.alive[from];
      const valid = (t) => g.pids.includes(t) && g.alive[t];
      // the room owner, or the player picked as Host, can move the game along
      const boss = a.isHost || (g.gm && from === g.gm);
      switch (type) {
        case 'pickhost': {
          if (g.phase !== 'pickHost' || !a.isHost || !rs.players.some((p) => p.id === d.target)) return false;
          this.start(rs, { now }, d.target);
          return true;
        }
        case 'newhost': {
          if (g.phase !== 'over' || !boss || W) return false;
          this.start(rs, { now });
          return true;
        }
        case 'ready': {
          if (g.phase !== 'roles' || !me) return false;
          g.ready[from] = true;
          if (g.pids.every((p) => g.ready[p])) startNight(rs, now);
          return true;
        }
        case 'begin': {
          if (g.phase !== 'roles' || !boss) return false;
          startNight(rs, now);
          return true;
        }
        case 'act': {
          if (g.phase !== 'night' || !isAlive) return false;
          if (!valid(d.target)) return false;
          if (me === 'doctor' && d.target === g.lastSave) return false;
          if (isEvil(me) && g.roles[d.target] && isEvil(g.roles[d.target])) return false;
          if (g.acts[from] && !isEvil(me)) return false; // one choice per night (wolves may change their mind)
          if (me === 'seer' && d.target === from) return false;
          g.acts[from] = d.target;
          if (me === 'seer') {
            const t = g.roles[d.target];
            const evil = isEvil(t) && t !== 'godfather';
            (g.checks[from] = g.checks[from] || []).push({ pid: d.target, evil, night: g.night });
          }
          if (nightActorsDone(g)) afterActs(rs, now);
          return true;
        }
        case 'witch': {
          if (g.phase !== 'witch' || me !== 'witch' || !isAlive) return false;
          if (d.heal && g.heal && g.victim) { g.potionHeal = g.victim; g.heal = false; }
          if (d.poison && g.poison && valid(d.poison) && d.poison !== from) { g.potionKill = d.poison; g.poison = false; }
          g.witchDone = true;
          resolveNight(rs, now);
          return true;
        }
        case 'shoot': {
          if (g.phase !== 'hunter' || from !== g.hunter || !valid(d.target)) return false;
          g.alive[d.target] = false;
          g.news = [...g.news, { pid: d.target, how: 'shot' }];
          g.phase = 'x';
          if (checkWin(rs, now)) return true;
          if (g.afterHunter === 'day') { g.phase = 'day'; g.end = now + rs.settings.dayTime * 1000; } else g.phase = g.afterHunter;
          return true;
        }
        case 'tovote': {
          if (g.phase !== 'day' || !(isAlive || boss)) return false;
          g.phase = 'vote';
          g.votes = {};
          g.end = now + 90 * 1000;
          flash(g, now, 'tovote');
          return true;
        }
        case 'vote': {
          if (g.phase !== 'vote' || !isAlive || g.votes[from]) return false;
          if (d.target !== 'skip' && !valid(d.target)) return false;
          g.votes[from] = d.target;
          if (alive(g).every((p) => g.votes[p])) tally(rs, now);
          return true;
        }
        case 'night': {
          if (g.phase !== 'result' && g.phase !== 'day') return false;
          if (g.phase === 'day' && !boss) return false;
          startNight(rs, now);
          return true;
        }
        case 'skipwait': {
          if (!boss) return false;
          if (g.phase === 'night') { afterActs(rs, now); return true; }
          if (g.phase === 'witch') { g.witchDone = true; resolveNight(rs, now); return true; }
          if (g.phase === 'vote') { tally(rs, now); return true; }
          if (g.phase === 'hunter') { g.phase = 'x'; if (!checkWin(rs, now)) { if (g.afterHunter === 'day') { g.phase = 'day'; g.end = now + rs.settings.dayTime * 1000; } else g.phase = g.afterHunter; } return true; }
          return false;
        }
        case 'again': {
          if (g.phase !== 'over' || !boss) return false;
          this.start(rs, { now }, g.gm && rs.players.some((p) => p.id === g.gm) ? g.gm : undefined);
          return true;
        }
        default:
          return false;
      }
    },

    tick(rs, now) {
      const g = rs.g;
      if (!g.end || now < g.end) return false;
      if (g.phase === 'night') { afterActs(rs, now); return true; }
      if (g.phase === 'day') { g.phase = 'vote'; g.votes = {}; g.end = now + 90 * 1000; flash(g, now, 'tovote'); return true; }
      if (g.phase === 'vote') { tally(rs, now); return true; }
      return false;
    },

    scoreboard(rs) {
      const g = rs.g;
      return g.pids.map((id) => {
        const p = rs.players.find((x) => x.id === id) || { name: '?', av: '👤', color: '#999' };
        return { label: `${p.av} ${esc(p.name)}`, pts: g.alive[id] ? '🙂' : '👻', color: p.color };
      });
    },

    flash(f, v) {
      const g = v.g;
      if (f.kind === 'night') return `<div class="fl-emoji">🌙</div><div class="fl-title">${B(L.night, { n: g.night })}</div><p>${Bs(L.nightFalls)}</p>`;
      if (f.kind === 'morning') return `<div class="fl-emoji">☀️</div><div class="fl-title">${B(L.morning)}</div>${newsHtml(v, true)}`;
      if (f.kind === 'vote') return `<div class="fl-emoji">⚖️</div>${newsHtml(v, true)}`;
      if (f.kind === 'tovote') return `<div class="fl-emoji">🗳️</div><div class="fl-title">${T('m_toVote')}</div>`;
      if (f.kind === 'over') return `<div class="fl-emoji">${g.winner === 'evil' ? R.evil.e : '🎉'}</div><div class="fl-title">${B(g.winner === 'evil' ? C.evilWin : C.goodWin)}</div>`;
      return '';
    },

    view(v) {
      const { g, me, rs } = v;
      if (g.phase === 'pickHost') return pickHostView(v);
      if (g.gm && me === g.gm) return gmView(v);
      if (!g.pids.includes(me)) return g.gm ? `<div class="card">👑 ${B(L.gmIs)}: ${v.chip(g.gm)}</div>` + rosterHtml(v) : '';
      const role = g.roles[me];
      const r = R[role];
      const amAlive = g.alive[me];
      const liveList = alive(g);
      let html = `<div class="g-top">
        ${g.night ? `<span class="pill">🌙 ${tx(L.night, { n: g.night })}</span>` : ''}
        <span class="pill">🙂 ${T('m_alive')}: ${liveList.length}</span>
        <span class="pill">👻 ${T('m_out')}: ${g.pids.length - liveList.length}</span>
        ${g.gm ? `<span class="pill">👑 ${tx(L.gmIs)}: ${esc(v.player(g.gm).name)}</span>` : ''}</div>`;

      if (g.phase === 'over') return html + overView(v);

      // role card (tap to hide/show)
      // the role card stays covered after the first look, so neighbours can't peek; tap to show it
      const hidden = g.phase === 'roles' ? false : !v.local.peek;
      html += `<button class="card role-card ${isEvil(role) ? 'evil' : 'good'} ${hidden ? 'hidden' : ''}" data-l="peek" data-toggle data-v="true">
        <span class="rc-label">🤫 ${Bs(L.yourRole)} <small>👆</small></span>
        ${hidden ? `<span class="rc-hidden">❓</span><span class="rc-text">${T('m_tapPeek')}</span>` : `<span class="rc-emoji">${r.e}</span><span class="rc-name">${B(r.name)}</span><span class="rc-text">${Bs(r.text)}</span>
        ${isEvil(role) ? `<span class="rc-partners">${Bs(C.partners)}: ${g.pids.filter((p) => p !== me && isEvil(g.roles[p])).map((p) => v.chip(p) + (g.roles[p] === 'godfather' ? ' 🎩' : '')).join(' ') || '—'}</span>` : ''}`}
      </button>`;

      if (!amAlive && g.phase !== 'roles') {
        html += `<div class="card ghost">${B(L.dead)}</div>`;
      }

      if (g.phase === 'roles') {
        const waiting = g.pids.filter((p) => !g.ready[p]);
        html += g.ready[me]
          ? `<p class="waiting">⏳ ${T('m_waitRoles')} (${waiting.map((p) => esc(v.player(p).name)).join(', ')})</p>`
          : `<div class="sticky-bar"><button class="btn primary big" data-a="g:ready">👍 ${T('m_gotIt')}</button></div>`;
        if (v.isHost && waiting.length) html += `<button class="btn small ghost" data-a="g:begin">⏭️ ${T('m_startNight')}</button>`;
        return html + rosterHtml(v);
      }

      if (g.phase === 'night' || g.phase === 'witch') {
        html += `<div class="night-banner">🌙 ${B(L.night, { n: g.night })}<div>${Bs(L.nightFalls)}</div>${timerHtml(g.end, rs.settings.nightTime * 1000)}</div>`;
        if (amAlive) html += nightAction(v);
        if (v.isHost) html += `<button class="btn small ghost" data-a="g:skipwait">⏭️ ${T('m_skipNight')}</button>`;
        return html + checksHtml(v) + rosterHtml(v);
      }

      if (g.phase === 'hunter') {
        if (me === g.hunter) {
          html += `<div class="card hunter">🏹 ${B(L.hunterShoot)}${targetList(v, liveList.filter((p) => p !== me), 'g:shoot')}</div>`;
        } else html += newsCard(v) + `<p class="waiting">🏹 …</p>`;
        if (v.isHost && me !== g.hunter) html += `<button class="btn small ghost" data-a="g:skipwait">⏭️ ${T('skip')}</button>`;
        return html + rosterHtml(v);
      }

      if (g.phase === 'day' || g.phase === 'morning') {
        html += newsCard(v);
        if (g.whisper && g.whisper.to === me) html += `<div class="card whisper">🤫 ${B(L.whisper)}<p>${v.chip(g.whisper.about)}</p></div>`;
        html += `<div class="card day">☀️ ${B(L.discuss)}${timerHtml(g.end, rs.settings.dayTime * 1000)}</div>`;
        if (amAlive || v.isHost) html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:tovote">🗳️ ${T('m_toVote')}</button></div>`;
        return html + checksHtml(v) + rosterHtml(v);
      }

      if (g.phase === 'vote') {
        const voted = Object.keys(g.votes).length;
        html += `<div class="card vote">🗳️ ${B(L.voteNow)}<p class="muted">${T('m_votedCount', { n: voted, m: liveList.length })}</p>${timerHtml(g.end, 90000)}</div>`;
        if (amAlive && !g.votes[me]) {
          html += targetList(v, liveList.filter((p) => p !== me), 'g:vote', true);
        } else if (amAlive) html += `<p class="waiting">✅ ${T('m_voted')}</p>`;
        if (v.isHost) html += `<button class="btn small ghost" data-a="g:skipwait">⏭️ ${T('skip')}</button>`;
        return html + checksHtml(v) + rosterHtml(v);
      }

      if (g.phase === 'result') {
        html += newsCard(v);
        const t = Object.entries(g.tally || {}).sort((a, b) => b[1] - a[1]);
        html += `<div class="card"><h3>${T('m_votes')}</h3>${t.map(([pid, n]) => `<div class="res-card"><span>${pid === 'skip' ? tx(L.skipVote) : v.chip(pid)}</span><b>${n}</b></div>`).join('')}</div>`;
        html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:night">🌙 ${T('m_nextNight')}</button></div>`;
        return html + checksHtml(v) + rosterHtml(v);
      }
      return html;
    },
  };

  function newsHtml(v, short) {
    const { g, rs } = v;
    if (!g.news.length) return `<p>${B(g.newsKind === 'vote' ? L.noVote : L.nobodyDied)}</p>`;
    return g.news.map((x) => {
      const line = x.how === 'killed' ? C.killed : L[x.how];
      const role = R[g.roles[x.pid]];
      return `<div class="news">${v.chip(x.pid)} ${B(line)}${rs.settings.reveal === 'on' ? `<div class="news-role">${Bs(L.wasRole)} ${role.e} ${B(role.name)}</div>` : ''}</div>`;
    }).join(short ? '' : '<hr>');
  }

  function newsCard(v) {
    return `<div class="card news-card">${v.g.newsKind === 'vote' ? '⚖️' : `☀️ ${B(L.morning)}`}${newsHtml(v)}</div>`;
  }

  function targetList(v, list, action, withSkip) {
    return `<div class="target-list">${list.map((p) => `<button class="btn target" data-a="${action}" data-v='${JSON.stringify({ target: p })}'>${v.chip(p)}</button>`).join('')}
      ${withSkip ? `<button class="btn ghost" data-a="${action}" data-v='{"target":"skip"}'>🤷 ${tx(L.skipVote)}</button>` : ''}</div>`;
  }

  function nightAction(v) {
    const { g, me } = v;
    const role = g.roles[me];
    const live = alive(g);
    if (g.phase === 'witch') {
      if (role !== 'witch') return `<p class="waiting">🌙 ${T('m_nightWait')}</p>`;
      const sel = v.local.poison;
      return `<div class="card witch">🧪 ${g.victim ? `${Bs(L.witchSees)}: ${v.chip(g.victim)}` : Bs(L.witchNone)}
        ${g.heal && g.victim ? `<button class="btn" data-a="g:witch" data-v='{"heal":true}'>💚 ${tx(L.heal)}</button>` : ''}
        ${g.poison ? `<p>☠️ ${tx(L.poison)}</p><div class="target-list">${live.filter((p) => p !== me).map((p) => `<button class="btn small ${sel === p ? 'on' : ''}" data-l="poison" data-toggle data-v='${JSON.stringify(p)}'>${v.chip(p)}</button>`).join('')}</div>
          ${sel ? `<button class="btn warn" data-a="g:witch" data-v='${JSON.stringify({ poison: sel })}' data-clear="1">☠️ ${T('m_confirm')}</button>` : ''}` : ''}
        <button class="btn ghost" data-a="g:witch" data-v='{}'>😶 ${tx(L.noPotion)}</button></div>`;
    }
    const done = g.acts[me];
    if (isEvil(role)) {
      const team = g.pids.filter((p) => isEvil(g.roles[p]) && g.alive[p] && p !== me);
      const picks = team.filter((p) => g.acts[p]).map((p) => `<p class="muted">${T('m_partnerPick', { name: v.player(p).name })}: ${v.chip(g.acts[p])}</p>`).join('');
      const list = live.filter((p) => !isEvil(g.roles[p]));
      return `<div class="card evil-act">${R.evil.e} ${B(C.pickKill)}${picks}
        <div class="target-list">${list.map((p) => `<button class="btn target ${done === p ? 'on' : ''}" data-a="g:act" data-v='${JSON.stringify({ target: p })}'>${v.chip(p)}</button>`).join('')}</div></div>`;
    }
    if (done) {
      const last = role === 'seer' ? (g.checks[me] || []).slice(-1)[0] : null;
      return `${last ? checkResult(v, last) : ''}<p class="waiting">😴 ${T('m_done')}</p>`;
    }
    let title = L.pickSuspect;
    let list = live.filter((p) => p !== me);
    if (role === 'doctor') { title = L.pickSave; list = live.filter((p) => p !== g.lastSave); }
    if (role === 'seer') title = L.pickCheck;
    return `<div class="card">${B(title)}${targetList(v, list, 'g:act')}</div>`;
  }

  function checkResult(v, c) {
    return `<div class="card check ${c.evil ? 'evil' : 'good'}">${R.seer.e} ${v.chip(c.pid)} ${B(c.evil ? C.isEvil : C.notEvil)}</div>`;
  }

  function checksHtml(v) {
    const list = v.g.checks[v.me];
    if (!list || !list.length || v.g.roles[v.me] !== 'seer') return '';
    return `<details class="card"><summary>${R.seer.e} ${tx(L.checks)}</summary>${list.map((c) => `<p>${tx(L.night, { n: c.night })}: ${v.chip(c.pid)} ${c.evil ? '🔴' : '🟢'} ${tx(c.evil ? C.isEvil : C.notEvil)}</p>`).join('')}</details>`;
  }

  function rosterHtml(v) {
    const { g, me } = v;
    const seeAll = !g.alive[me] && g.phase !== 'roles';
    return `<div class="card roster"><h3>👥 ${T('m_players')}</h3><div class="roster-list">${g.pids.map((p) => {
      const rl = R[g.roles[p]];
      const showRole = seeAll || (!g.alive[p] && v.rs.settings.reveal === 'on');
      return `<span class="rost ${g.alive[p] ? '' : 'out'}">${v.chip(p)}${g.alive[p] ? '' : ' 👻'}${showRole ? ` <small>${rl.e} ${tx(rl.name)}</small>` : ''}</span>`;
    }).join('')}</div></div>`;
  }

  function overView(v) {
    const { g } = v;
    const win = g.winner === 'evil' ? C.evilWin : C.goodWin;
    return `<div class="over"><div class="fl-emoji">${g.winner === 'evil' ? R.evil.e : '🎉'}</div><h2>${B(win)}</h2></div>
      <div class="card"><h3>${T('m_allRoles')}</h3>${g.pids.map((p) => { const rl = R[g.roles[p]]; return `<div class="res-card"><span>${v.chip(p)}${g.alive[p] ? '' : ' 👻'}</span><span>${rl.e} ${tx(rl.name)}</span></div>`; }).join('')}</div>
      ${v.isHost || (g.gm && v.me === g.gm) ? `<button class="btn primary big" data-a="g:again">🔁 ${T('playAgain')}</button>${g.gm ? ` <button class="btn" data-a="g:newhost">👑 ${T('m_newHost')}</button>` : ''}` : ''}
      ${v.isHost ? ` <button class="btn" data-a="lobby">🏠 ${T('toLobby')}</button>` : ''}`;
  }

  function pickHostView(v) {
    const list = v.rs.players.map((p) => p.id);
    if (!v.isHost) return `<div class="card">👑 ${B(L.gmPick)}</div><p class="waiting">⏳ ${tx(L.gmWaitPick)}</p>`;
    return `<div class="card">👑 ${B(L.gmPick)}<p class="set-note">${T('n_gm')}</p>${targetList(v, list, 'g:pickhost')}</div>`;
  }

  /** What the Host sees: every role, tonight's picks and the votes, plus the buttons to run the game. */
  function gmView(v) {
    const { g, rs } = v;
    const live = alive(g);
    let html = `<div class="g-top">
        ${g.night ? `<span class="pill">🌙 ${tx(L.night, { n: g.night })}</span>` : ''}
        <span class="pill">🙂 ${T('m_alive')}: ${live.length}</span>
        <span class="pill">👻 ${T('m_out')}: ${g.pids.length - live.length}</span></div>`;
    if (g.phase === 'over') return html + overView(v);
    html += `<div class="card gm-card">👑 ${B(L.gmYou)}</div>`;

    const btn = (a, label, primary) => `<div class="sticky-bar"><button class="btn ${primary ? 'primary big' : ''}" data-a="${a}">${label}</button></div>`;
    if (g.phase === 'roles') {
      const waiting = g.pids.filter((p) => !g.ready[p]);
      html += `<p class="waiting">⏳ ${T('m_waitRoles')} (${waiting.map((p) => esc(v.player(p).name)).join(', ')})</p>`;
      html += btn('g:begin', `🌙 ${T('m_startNight')}`, true);
    } else if (g.phase === 'night' || g.phase === 'witch') {
      html += `<div class="night-banner">🌙 ${B(L.night, { n: g.night })}${timerHtml(g.end, rs.settings.nightTime * 1000)}</div>`;
      const evilPicks = evilAlive(g).filter((p) => g.acts[p]);
      const doc = live.find((p) => g.roles[p] === 'doctor');
      const det = live.find((p) => g.roles[p] === 'seer');
      const row = (label, html2) => `<div class="res-card"><span>${label}</span><span>${html2}</span></div>`;
      html += `<div class="card"><h3>👀 ${tx(L.gmNight)}</h3>
        ${row(`${R.evil.e} ${tx(L.gmTarget)}`, evilPicks.length ? evilPicks.map((p) => `${esc(v.player(p).name)} → ${v.chip(g.acts[p])}`).join('<br>') : '…')}
        ${doc ? row(`${R.doctor.e} ${tx(L.gmSaved)}`, g.acts[doc] ? v.chip(g.acts[doc]) : '…') : ''}
        ${det ? row(`${R.seer.e} ${tx(L.gmChecked)}`, g.acts[det] ? v.chip(g.acts[det]) : '…') : ''}
        <p class="muted">✅ ${live.filter((p) => g.acts[p]).length} / ${live.length}</p></div>`;
      html += btn('g:skipwait', `⏭️ ${T('m_skipNight')}`);
    } else if (g.phase === 'hunter') {
      html += newsCard(v) + btn('g:skipwait', `⏭️ ${T('skip')}`);
    } else if (g.phase === 'day' || g.phase === 'morning') {
      html += newsCard(v) + `<div class="card day">☀️ ${B(L.discuss)}${timerHtml(g.end, rs.settings.dayTime * 1000)}</div>`;
      html += btn('g:tovote', `🗳️ ${T('m_toVote')}`, true);
    } else if (g.phase === 'vote') {
      html += `<div class="card vote">🗳️ ${T('m_votedCount', { n: Object.keys(g.votes).length, m: live.length })}${timerHtml(g.end, 90000)}
        ${Object.entries(g.votes).map(([p, t]) => `<p>${esc(v.player(p).name)} → ${t === 'skip' ? tx(L.skipVote) : v.chip(t)}</p>`).join('')}</div>`;
      html += btn('g:skipwait', `⏭️ ${T('skip')}`);
    } else if (g.phase === 'result') {
      html += newsCard(v);
      const t = Object.entries(g.tally || {}).sort((a, b) => b[1] - a[1]);
      html += `<div class="card"><h3>${T('m_votes')}</h3>${t.map(([pid, n]) => `<div class="res-card"><span>${pid === 'skip' ? tx(L.skipVote) : v.chip(pid)}</span><b>${n}</b></div>`).join('')}</div>`;
      html += btn('g:night', `🌙 ${T('m_nextNight')}`, true);
    }
    html += `<div class="card roster"><h3>👑 ${T('m_hostView')}</h3>${g.pids.map((p) => { const rl = R[g.roles[p]]; return `<div class="res-card ${g.alive[p] ? '' : 'out'}"><span>${v.chip(p)}${g.alive[p] ? '' : ' 👻'}</span><span>${rl.e} ${tx(rl.name)}</span></div>`; }).join('')}</div>`;
    return html;
  }

  return game;
}
