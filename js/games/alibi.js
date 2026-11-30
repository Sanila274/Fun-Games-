import { DATA } from '../data.js';
import { T, B, Bs, esc, tx } from '../ui.js';
import { shuffle, timerHtml, flash } from '../common.js';

const D = DATA.alibi;
const DETAILS = { easy: 6, normal: 4, hard: 3 };
const CULPRIT = { easy: 0.25, normal: 0.34, hard: 0.5 };

function newRound(rs, now) {
  const g = rs.g;
  const s = rs.settings;
  const n = g.pids.length;
  const i = ((g.round - 1) * 2) % n;
  g.suspects = [g.pids[i], g.pids[(i + 1) % n]];
  if (!g.crimeDeck.length) g.crimeDeck = shuffle(D.crimes.map((_, k) => k));
  if (g.alibiDeck.length < 2) g.alibiDeck = shuffle(D.alibis.map((_, k) => k));
  g.crime = g.crimeDeck.pop();
  g.alibi = g.alibiDeck.pop();
  const k = DETAILS[s.difficulty] || 4;
  g.details = shuffle([0, 1, 2, 3, 4, 5]).slice(0, k).sort();
  g.culprit = Math.random() < (CULPRIT[s.difficulty] || 0.34) ? g.suspects[Math.floor(Math.random() * 2)] : null;
  if (g.culprit) {
    g.fake = g.alibiDeck.pop();
    g.fakeDetails = shuffle([0, 1, 2, 3, 4, 5]).slice(0, k).sort();
  } else { g.fake = null; g.fakeDetails = null; }
  g.phase = 'brief';
  g.end = null;
  flash(g, now, 'round', { big: true });
}

export default {
  meta: { id: 'alibi', emoji: '🕵️', color: '#ff6b6b', min: 3, max: 10, maxPlus: true, minutes: 5, perRound: true },
  settings: [
    { key: 'players', label: 'sPlayers', kind: 'stepper', min: 3, max: 12 },
    { key: 'roundTime', label: 'sRoundTimer', kind: 'choice', options: [{ v: 120, sec: 120 }, { v: 180, sec: 180 }, { v: 240, sec: 240 }, { v: 300, sec: 300 }] },
    { key: 'difficulty', label: 'sDifficulty', note: 'n_alibi', kind: 'choice', options: [{ v: 'easy', label: 'easy' }, { v: 'normal', label: 'normal' }, { v: 'hard', label: 'hard' }] },
    { key: 'target', label: 'sTarget', kind: 'choice', options: [{ v: 8 }, { v: 10 }, { v: 15 }] },
    { key: 'twists', label: 'sTwists', kind: 'choice', options: [{ v: 'on', label: 'on' }, { v: 'off', label: 'off' }] },
  ],
  defaults: () => ({ players: 6, roundTime: 180, difficulty: 'normal', target: 10, twists: 'on' }),

  start(rs, { now }) {
    const g = { pids: rs.players.map((p) => p.id), round: 1, scores: {}, crimeDeck: shuffle(D.crimes.map((_, k) => k)), alibiDeck: shuffle(D.alibis.map((_, k) => k)) };
    g.pids.forEach((p) => { g.scores[p] = 0; });
    rs.g = g;
    newRound(rs, now);
    return g;
  },

  act(rs, a) {
    const g = rs.g;
    const { type, d, now } = a;
    switch (type) {
      case 'begin':
        if (g.phase !== 'brief') return false;
        g.phase = 'ask';
        g.end = now + rs.settings.roundTime * 1000;
        flash(g, now, 'ask');
        return true;
      case 'vote':
        if (g.phase !== 'ask') return false;
        g.phase = 'vote';
        g.end = null;
        flash(g, now, 'vote', { big: true });
        return true;
      case 'reveal':
        if (g.phase !== 'vote') return false;
        g.phase = 'reveal';
        flash(g, now, 'reveal', { big: true });
        return true;
      case 'score': {
        if (g.phase !== 'reveal') return false;
        const [s1, s2] = g.suspects;
        const add = (p, n) => { if (g.scores[p] !== undefined) g.scores[p] += n; };
        if (g.culprit) {
          const partner = g.culprit === s1 ? s2 : s1;
          if (d.outcome === 'caught') add(partner, 2);
          if (d.outcome === 'wrong') add(g.culprit, 3);
          if (d.outcome === 'thumbs') { add(g.culprit, 3); add(partner, 2); }
        } else if (d.outcome === 'thumbs') { add(s1, 2); add(s2, 2); }
        const dets = g.pids.filter((p) => !g.suspects.includes(p));
        (d.right || []).filter((p) => dets.includes(p)).forEach((p) => add(p, 1));
        (d.contra || []).filter((p) => dets.includes(p)).forEach((p) => add(p, 1));
        g.last = { outcome: d.outcome };
        const top = Math.max(...Object.values(g.scores));
        if (top >= rs.settings.target) {
          g.phase = 'over';
          g.champs = g.pids.filter((p) => g.scores[p] === top);
          flash(g, now, 'over', { big: true });
          return true;
        }
        g.round += 1;
        newRound(rs, now);
        return true;
      }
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
    if (g.phase === 'ask' && g.end && now >= g.end) {
      g.phase = 'vote';
      g.end = null;
      flash(g, now, 'vote', { big: true });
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
    const g = v.g;
    if (f.kind === 'round') {
      const sus = g.suspects.includes(v.me);
      return `<div class="fl-emoji">${sus ? '😰' : '🕵️'}</div><div class="fl-title">${sus ? T('a_suspect') : T('a_detective')}</div>`;
    }
    if (f.kind === 'vote') return `<div class="fl-emoji">🫵</div><div class="fl-title">${T('a_toVote')}</div>`;
    if (f.kind === 'reveal') {
      return g.culprit
        ? `<div class="fl-emoji">🔪</div><div class="fl-title">${T('a_wasCulprit', { name: v.player(g.culprit).name })}</div>`
        : `<div class="fl-emoji">😇</div><div class="fl-title">${B(D.lines.innocent)}</div>`;
    }
    if (f.kind === 'over') return `<div class="fl-emoji">🏆</div><div class="fl-title">${T('gameOver')}</div>`;
    return '';
  },

  view(v) {
    const { g, me, rs } = v;
    const s = rs.settings;
    const crime = D.crimes[g.crime];
    const isSus = g.suspects.includes(me);
    const isCulprit = g.culprit === me;
    let html = `<div class="g-top"><span class="pill">${T('round', { n: g.round })}</span><span class="pill">🏁 ${s.target}</span><span class="pill">⭐ ${g.scores[me] ?? 0} ${T('pts')}</span></div>`;
    if (g.phase === 'over') return html + overView(v);

    html += `<div class="card crime"><div class="crime-label">🚨 ${Bs(D.lines.crime)}</div>
      <div class="crime-emoji">${crime.e}</div>
      <div class="crime-text">${B(crime.text)}</div>
      <div class="crime-time">🕘 ${B(crime.time)}</div></div>`;
    html += `<div class="suspects"><span class="muted">${T('a_suspects')}:</span> ${g.suspects.map((p) => v.chip(p)).join(' ')}</div>`;

    if (g.phase === 'reveal') return html + revealView(v);

    if (isSus) {
      const al = D.alibis[isCulprit ? g.fake : g.alibi];
      const det = isCulprit ? g.fakeDetails : g.details;
      html += `<div class="role-banner sus">${T('a_suspect')}</div>`;
      if (isCulprit) html += `<div class="card culprit-warn">🔪 <b>${B(D.lines.culpritYou)}</b></div>`;
      html += `<div class="card alibi-card ${isCulprit ? 'fake' : ''}"><div class="al-label">🎟️ ${Bs(D.lines.yourAlibi)}</div>
        <div class="al-place">${al.e} ${B(al.place)}</div>
        <div class="al-time">🕘 ${B(crime.time)}</div>
        <ul class="al-details">${det.map((k) => `<li>${B(al.details[k])}</li>`).join('')}</ul></div>`;
      html += `<p class="hint">🤐 ${T('a_readAlibi')}</p>`;
      if (!isCulprit) html += `<p class="hint">${B(D.lines.culpritHint)}</p>`;
    } else {
      html += `<div class="role-banner det">${T('a_detective')}</div>`;
      html += `<p class="hint">${T('a_detHelp')}</p>`;
      if (g.phase === 'ask' || g.phase === 'brief') {
        if (s.twists === 'on') {
          const tw = v.local.tw ?? hashPick(me + g.round, D.twists.length);
          html += `<div class="card twist-card"><div class="tw-head">🎴 ${T('a_twist')}</div>${B(D.twists[tw])}
            <button class="btn small ghost" data-l="tw" data-v="${(tw + 1) % D.twists.length}">🔄 ${T('a_newTwist')}</button></div>`;
        }
        const q = v.local.q ?? hashPick(me + 'q' + g.round, D.questions.length);
        html += `<div class="card q-card"><div class="tw-head">💡 ${T('a_needQ')}</div>${B(D.questions[q])}
          <button class="btn small ghost" data-l="q" data-v="${(q + 1) % D.questions.length}">🔄 ${T('a_anotherQ')}</button></div>`;
      }
    }

    if (g.phase === 'brief') {
      html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:begin">▶ ${T('a_startQ')}</button></div>`;
    } else if (g.phase === 'ask') {
      html = html.replace('<div class="suspects">', timerHtml(g.end, s.roundTime * 1000) + '<div class="suspects">');
      html += `<button class="btn" data-a="count">⏱️ ${T('start321')}</button>`;
      html += `<div class="sticky-bar"><button class="btn primary" data-a="g:vote">🫵 ${T('a_toVote')}</button></div>`;
    } else if (g.phase === 'vote') {
      html += `<div class="card vote"><h3>🫵 ${T('a_toVote')}</h3><p>${T('a_voteHelp')}</p>
        <button class="btn" data-a="count">🫵 ${T('start321')}</button></div>`;
      html += `<div class="sticky-bar"><button class="btn primary big" data-a="g:reveal">🔍 ${T('a_reveal')}</button></div>`;
    }
    return html;
  },
};

// stable "random" pick so a detective's card doesn't change on every refresh
function hashPick(str, n) {
  let h = 0;
  for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % n;
}

function revealView(v) {
  const { g, me } = v;
  let html = '';
  if (g.culprit) {
    const al = D.alibis[g.fake];
    html += `<div class="card reveal bad"><div class="fl-emoji">🔪</div><h2>${T('a_wasCulprit', { name: v.player(g.culprit).name })}</h2>
      <p class="muted">${Bs(D.lines.theirAlibi)}</p><p>${al.e} ${B(al.place)}</p></div>`;
  } else {
    html += `<div class="card reveal good"><div class="fl-emoji">😇</div><h2>${B(D.lines.innocent)}</h2><p class="muted">${T('a_noCulprit')}</p></div>`;
  }
  const al = D.alibis[g.alibi];
  html += `<details class="card"><summary>🎟️ ${Bs(D.lines.yourAlibi)}</summary><p>${al.e} ${B(al.place)}</p><ul class="al-details">${g.details.map((k) => `<li>${B(al.details[k])}</li>`).join('')}</ul></details>`;

  // quick scoring, anyone can do it
  const L = v.local;
  const dets = g.pids.filter((p) => !g.suspects.includes(p));
  const outs = g.culprit
    ? [['caught', '🎯', T('a_caught')], ['wrong', '🙈', tx(D.lines.outWrong)], ['thumbs', '👍', tx(D.lines.outThumbs)]]
    : [['thumbs', '👍', T('a_trusted')], ['pointed', '🫵', tx(D.lines.outPointed)]];
  const right = L.right || [];
  const contra = L.contra || [];
  const tog = (arr, p) => JSON.stringify(arr.includes(p) ? arr.filter((x) => x !== p) : [...arr, p]);
  html += `<div class="card scoring"><h3>🧮 ${T('a_score')}</h3>
    <p>${g.culprit ? T('a_q1culprit') : T('a_q1innocent')}</p>
    <div class="outcomes">${outs.map(([k, e, lab]) => `<button class="btn ${L.out === k ? 'on' : ''}" data-l="out" data-v='"${k}"'>${e} ${lab}</button>`).join('')}</div>
    <p>${T('a_rightVoters')}</p>
    <div class="give-list">${dets.map((p) => `<button class="btn small ${right.includes(p) ? 'on' : ''}" data-l="right" data-v='${tog(right, p)}'>${v.chip(p)}</button>`).join('')}</div>
    <p>${T('a_contra')}</p>
    <div class="give-list">${dets.map((p) => `<button class="btn small ${contra.includes(p) ? 'on' : ''}" data-l="contra" data-v='${tog(contra, p)}'>${v.chip(p)}</button>`).join('')}</div>
    <button class="btn primary big" data-a="g:score" data-v='${JSON.stringify({ outcome: L.out || '', right, contra })}' data-clear="1" ${L.out ? '' : 'disabled'}>✅ ${T('a_save')}</button>
  </div>`;
  html += scoreList(v);
  void me;
  return html;
}

function scoreList(v) {
  const { g } = v;
  const rows = g.pids.slice().sort((a, b) => g.scores[b] - g.scores[a]);
  return `<div class="card scores"><h3>🏆 ${T('scores')}</h3><ol class="score-list">${rows.map((p) => `<li style="--pc:${v.player(p).color}"><span>${v.chip(p)}</span><b>${g.scores[p]}</b></li>`).join('')}</ol></div>`;
}

function overView(v) {
  const { g } = v;
  return `<div class="over"><div class="fl-emoji">🏆</div><h2>${g.champs.map((p) => T('wins', { name: v.player(p).name })).join(' ')}</h2></div>
    ${scoreList(v)}
    ${v.isHost ? `<button class="btn primary big" data-a="g:again">🔁 ${T('playAgain')}</button> <button class="btn" data-a="lobby">🏠 ${T('toLobby')}</button>` : ''}`;
}
