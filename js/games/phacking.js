import { newGame, play, LABELS } from './phacking-engine.js';
import { T, esc, L } from '../ui.js';

const names = { rounding: 'Rounding error', contaminated: 'Contaminated sample', outlier: 'Outlier removal', swap: 'Swap labels', audit: 'Audit', copy: 'Copy', challenge: 'Challenge', decrease: 'Decrease significance threshold' };
const zhNames = { rounding: '舍入误差', contaminated: '污染样本', outlier: '剔除离群值', swap: '交换标签', audit: '审计', copy: '复制', challenge: '质疑', decrease: '降低显著性等级' };
const images = { rounding: 'card_rounding_error', contaminated: 'card_contaminated_sample', outlier: 'card_outlier_removal', swap: 'card_swap_labels', audit: 'card_audit', decrease: 'card_decrease_significance_threshold' };
const tr = (en, zh) => L.lang === 'zh' ? zh : en;
const cardName = (type) => tr(names[type], zhNames[type]);
const action = (index, target) => `data-a="g:play" data-v='${JSON.stringify({ cardIndex: index, target })}' data-clear="1"`;

function board(g, v, selected, effect) {
  return `<div class="ph-board">${['red', 'blue'].map((color) => `<section class="ph-pop ${color}"><h3>${esc(g.context.options[color === 'red' ? 0 : 1])}</h3><div class="ph-axis">${Array.from({ length: 11 }, (_, i) => {
    const value = 10 - i;
    return `<span class="ph-value">${value}</span>${LABELS.map((label, index) => {
      const active = g.samples[color][index] === value;
      const mark = g.result?.highlighted?.some((p) => p.color === color && p.index === index);
      const move = g.lastMove?.find((p) => p.color === color && p.index === index);
      const selectable = selected !== null && active && ['rounding', 'contaminated', 'outlier', 'audit'].includes(effect) && !g.result;
      const attrs = selectable ? effect === 'rounding' ? `data-l="phSample" data-v='${JSON.stringify({ color, index })}'` : action(selected, { color, index }) : '';
      return `<button class="ph-cell ${active ? 'active' : ''} ${mark ? 'significant' : ''} ${move && active ? 'moved' : ''} ${selectable ? 'target' : ''}" ${attrs} ${selectable ? '' : 'disabled'} aria-label="${esc(color)} ${label}: ${value}">${active ? '●' : ''}</button>`;
    }).join('')}`;
  }).join('')}<span></span>${LABELS.map((label, index) => effect === 'swap' && selected !== null && !g.result ? `<button class="ph-label target" ${action(selected, { index })}>${label}</button>` : `<span class="ph-label">${label}</span>`).join('')}</div></section>`).join('')}</div>`;
}

function hand(g, v, seat, selected, effect) {
  if (g.result) return '';
  if (g.current !== seat) return `<div class="card"><h3>⏳ ${tr('Waiting for your rival', '等待对手出牌')}</h3></div>`;
  const chosen = selected === null ? null : g.hands[seat][selected];
  const sample = v.local.phSample;
  return `<section class="card ph-hand"><h3>${tr('Your cards', '你的手牌')}</h3><p>${chosen ? `${esc(cardName(chosen))}: ${tr('choose a highlighted target', '选择高亮目标')}` : tr('Choose a card to play', '选择一张牌')}</p><div class="ph-cards">${g.hands[seat].map((type, index) => {
    const previous = [...g.history].reverse().find((h) => h.player !== seat);
    const unavailable = (type === 'copy' && (!previous || ['challenge', 'decrease'].includes(previous.effect))) || (type === 'challenge' && (!previous || previous.effect === 'decrease')) || (type === 'decrease' && g.threshold <= 2);
    const instant = ['challenge', 'decrease'].includes(type);
    return `<button class="ph-card ${selected === index ? 'selected' : ''}" ${unavailable ? 'disabled' : instant ? action(index, null) : `data-l="phCard" data-v="${index}"`}>
      ${images[type] ? `<img src="phacking/images/${images[type]}.png" alt="">` : '<span class="ph-card-icon">↶</span>'}<strong>${esc(cardName(type))}</strong></button>`;
  }).join('')}</div>${effect === 'rounding' && sample ? `<div class="ph-actions"><span>${sample.color.toUpperCase()}-${LABELS[sample.index]}</span>${[-1, 1].map((delta) => `<button class="btn" ${action(selected, { ...sample, delta })} ${g.samples[sample.color][sample.index] + delta < 0 || g.samples[sample.color][sample.index] + delta > 10 ? 'disabled' : ''}>${delta > 0 ? '↑ +1' : '↓ −1'}</button>`).join('')}</div>` : ''}</section>`;
}

export default {
  meta: { id: 'phacking', emoji: '📊', color: '#173c42', min: 2, max: 2, minutes: 25 },
  settings: [{ key: 'players', label: 'sPlayers', kind: 'choice', options: [{ v: 2 }] }],
  defaults: () => ({ players: 2 }),
  start(rs) {
    const g = Object.assign(newGame(), { pids: rs.players.map((p) => p.id) });
    rs.g = g;
    return g;
  },
  act(rs, { type, from, d, isHost }) {
    if (type === 'again' && isHost && rs.g.result) { rs.g = this.start(rs); return true; }
    if (type !== 'play') return false;
    const seat = rs.g.pids.indexOf(from);
    if (seat < 0) return false;
    try { play(rs.g, seat, d); return true; } catch { return false; }
  },
  scoreboard(rs) {
    const g = rs.g;
    return g.pids.map((id, seat) => {
      const p = rs.players.find((x) => x.id === id);
      return { label: `${p?.av || '👤'} ${esc(p?.name || '?')}`, pts: g.result?.seat === seat ? 1 : 0, color: p?.color || '#999' };
    });
  },
  view(v) {
    const g = v.g, seat = g.pids.indexOf(v.me);
    const selected = Number.isInteger(v.local.phCard) && g.current === seat && v.local.phCard < g.hands[seat].length ? v.local.phCard : null;
    const type = selected === null ? null : g.hands[seat][selected];
    const previous = [...g.history].reverse().find((h) => h.player !== seat);
    const effect = type === 'copy' ? previous?.effect : type;
    return `<div class="ph-game"><header class="card"><h2>${tr('P-Hacking: The Game', 'P-Hacking：数据游戏')}</h2><p>${esc(g.context.title)}: ${esc(g.context.options.join(' vs. '))}</p><p>${g.result ? tr('Study concluded', '研究结束') : `${v.chip(g.pids[g.current])} ${tr('to play', '出牌')}`} · ${tr('Significance level', '显著性等级')} <b>${g.threshold}</b></p></header>
      ${g.result ? `<div class="card ph-result"><h2>${g.result.type === 'null' ? tr('Null result', '无显著结果') : `${v.chip(g.pids[g.result.seat])} ${tr('wins publication!', '赢得发表！')}`}</h2>${g.result.finding ? `<p>${esc(g.result.finding)}</p>` : ''}${v.isHost ? `<button class="btn primary" data-a="g:again">${tr('Play again', '再玩一局')}</button>` : ''}</div>` : ''}
      ${g.dieResult ? `<div class="card">🎲 ${esc(g.dieResult)}</div>` : ''}<div class="card"><p>${tr('Select a card, then choose a sample or column on the board.', '选一张牌，再在棋盘上选择样本或列。')}</p>${board(g, v, selected, effect)}</div>
      ${hand(g, v, seat, selected, effect)}<div class="card"><h3>${tr('Recent moves', '最近出牌')}</h3>${g.moves.slice(0, 8).map((m) => `<p>${v.chip(g.pids[m.seat])} — ${esc(cardName(m.type))}${m.target ? ` · ${m.target.color || ''}${LABELS[m.target.index]}` : ''}</p>`).join('') || `<p>${tr('No moves yet', '还没有出牌')}</p>`}</div></div>`;
  },
};
