import { RANKS, classify, beats, choiceKey, newMatch, deal, play, pass, tributeChoices, tributeCard, finishTribute } from './guandan-engine.js';
import { aiStep } from './guandan-ai.js';
import { L, esc } from '../ui.js';

const tr = (en, zh) => L.lang === 'zh' ? zh : en;
const kinds = {
  single: ['Single', '单张'], pair: ['Pair', '对子'], triple: ['Triple', '三同张'],
  threePairs: ['Three consecutive pairs', '三连对'], twoTriples: ['Two consecutive triples', '二连三'],
  triplePair: ['Triple + pair', '三带对'], straight: ['Straight', '顺子'],
  straightFlush: ['Straight flush', '同花顺'], bomb: ['Bomb', '炸弹'], jokerBomb: ['Four-joker bomb', '王炸'],
};
const rankPower = (rank, level) => rank === 'BJ' ? 16 : rank === 'SJ' ? 15 : rank === level ? 14 : RANKS.indexOf(rank) + 1;
const cardName = (c) => c.rank === 'BJ' ? tr('Big joker', '大王') : c.rank === 'SJ' ? tr('Small joker', '小王') : c.rank + c.suit;
function label(option, level) {
  const sequence = ['straight', 'straightFlush', 'threePairs', 'twoTriples'].includes(option.kind);
  const high = !option.high ? '' : sequence ? option.high === 1 ? 'A' : RANKS[option.high - 2] :
    option.high === 16 ? tr('big joker', '大王') : option.high === 15 ? tr('small joker', '小王') :
    option.high === 14 ? level : RANKS[option.high - 1];
  return tr(...kinds[option.kind]) + (option.kind === 'bomb' ? ` · ${option.size}` : '') + (high ? ` · ${high}` : '');
}
const act = (type, data = {}) => `data-a="g:${type}" data-v='${JSON.stringify(data)}' data-clear="1"`;
function cardHtml(c, g, chosen, selected, clickable = false) {
  const red = c.suit === '♥' || c.suit === '♦';
  const wild = c.suit === '♥' && c.rank === g.level;
  const next = selected.includes(c.id) ? selected.filter((id) => id !== c.id) : [...selected, c.id];
  const tag = clickable ? 'button' : 'span';
  return `<${tag} class="gd-card ${red ? 'red' : ''} ${wild ? 'wild' : ''} ${chosen ? 'selected' : ''}" ${clickable ? `type="button" data-l="gdSelected" data-v='${JSON.stringify(next)}' aria-pressed="${chosen}"` : ''} aria-label="${esc(cardName(c))}${wild ? ` · ${tr('wild', '逢人配')}` : ''}"><span>${esc(c.rank === 'BJ' ? '大' : c.rank === 'SJ' ? '小' : c.rank)}</span><span class="suit">${c.suit || '🃏'}</span></${tag}>`;
}
function sorted(hand, level, sort) {
  const suit = (c) => '♠♥♣♦'.indexOf(c.suit);
  return hand.slice().sort((a, b) => sort === 'suit' ? suit(a) - suit(b) || rankPower(b.rank, level) - rankPower(a.rank) : rankPower(b.rank, level) - rankPower(a.rank) || suit(a) - suit(b));
}
function teamName(team) { return team === 0 ? tr('Orange team', '橙队') : tr('Blue team', '蓝队'); }

export default {
  meta: { id: 'guandan', emoji: '🃏', color: '#227755', min: 1, max: 4, minutes: 40 },
  settings: [{ key: 'players', label: 'sPlayers', kind: 'choice', options: [{ v: 4 }] }],
  defaults: () => ({ players: 4 }),
  start(rs, { now }) {
    const g = newMatch();
    g.pids = rs.players.map((p) => p.id);
    deal(g);
    g.aiAt = now + 650;
    rs.g = g;
    return g;
  },
  act(rs, a) {
    const g = rs.g;
    const seat = g.pids.indexOf(a.from);
    if (seat < 0 || rs.players[seat]?.ai) return false;
    try {
      switch (a.type) {
        case 'play': play(g, seat, a.d.ids, a.d.choice); break;
        case 'pass': pass(g, seat); break;
        case 'tribute': tributeCard(g, seat, a.d.cardId); break;
        case 'next': deal(g); break;
        case 'continue': finishTribute(g); break;
        default: return false;
      }
      g.aiAt = a.now + 650;
      return true;
    } catch { return false; }
  },
  tick(rs, now) {
    const g = rs.g;
    if (now < (g.aiAt || 0)) return false;
    const seat = g.phase === 'play' && rs.players[g.turn]?.ai ? g.turn :
      g.phase === 'tribute' ? rs.players.findIndex((p, i) => p?.ai && tributeChoices(g, i).length) : -1;
    if (seat < 0) return false;
    try { const changed = aiStep(g, seat); g.aiAt = now + 650; return changed; }
    catch (error) { console.error('Guandan AI turn failed', error); g.aiAt = now + 3000; return false; }
  },
  scoreboard(rs) {
    const g = rs.g;
    return [0, 1].map((team) => ({ label: `${team === 0 ? '🟠' : '🔵'} ${teamName(team)} · ${tr('Level', '级数')}`, pts: g.levels[team], color: team === 0 ? '#e38324' : '#3d7edb' }));
  },
  view(v) {
    const g = v.g;
    const seat = g.pids.indexOf(v.me);
    const hand = g.hands[seat];
    const selected = Array.isArray(v.local.gdSelected) ? v.local.gdSelected.filter((id) => hand.some((c) => c.id === id)) : [];
    const selectedCards = selected.map((id) => hand.find((c) => c.id === id));
    const options = selected.length ? classify(selectedCards, g.level).map((o) => ({ ...o, key: choiceKey(o), canBeat: beats(o, g.top?.combination) })) : [];
    const choice = options.find((o) => o.key === v.local.gdChoice) || options.find((o) => o.canBeat) || options[0];
    const canPlay = g.phase === 'play' && g.turn === seat;
    const order = v.local.gdSort === 'suit' ? 'suit' : 'rank';
    const seatHtml = `<div class="gd-seats">${g.pids.map((pid, i) => `<div class="gd-seat ${i === seat ? 'mine' : ''} ${i === (seat + 2) % 4 ? 'partner' : ''} ${g.turn === i ? 'turn' : ''}"><strong>${v.chip(pid)}${v.player(pid).ai ? ' 🤖' : ''}</strong><small>${i === seat ? tr('You', '你') : i === (seat + 2) % 4 ? tr('Partner', '队友') : tr('Opponent', '对手')} · ${g.finish.includes(i) ? tr('Finished', '已出完') : `${g.hands[i].length} ${tr('cards left', '张牌')}`}</small></div>`).join('')}</div>`;
    const levels = `<div class="gd-levels"><span>🟠 ${tr('Level', '级数')} ${esc(g.levels[0])}</span><span>🔵 ${tr('Level', '级数')} ${esc(g.levels[1])}</span><span>${tr('Deal', '第几副')} ${g.deal}</span></div>`;
    const handHtml = `<section class="card"><div class="gd-head"><h2>${tr('Your cards', '你的手牌')} (${hand.length})</h2><button class="btn small" data-l="gdSort" data-v='${JSON.stringify(order === 'rank' ? 'suit' : 'rank')}'>${order === 'rank' ? tr('Sort by suit', '按花色排列') : tr('Sort by rank', '按点数排列')}</button></div><div class="gd-hand">${sorted(hand, g.level, order).map((c) => cardHtml(c, g, selected.includes(c.id), selected, g.phase === 'play')).join('')}</div></section>`;
    const table = `<div class="gd-table"><strong>${g.top ? `${v.chip(g.pids[g.top.seat])} · ${esc(label(g.top.combination, g.level))}` : tr('Lead any valid combination', '可领出任意合法牌型')}</strong><div class="gd-play-cards">${g.top ? g.top.cards.map((c) => cardHtml(c, g, false, [])).join('') : ''}</div><small>${tr('Turn', '轮到')}: ${v.chip(g.pids[g.turn])}</small></div>`;
    const selection = selected.length ? `<section class="card"><strong>${tr('Selected combination', '所选牌型')}</strong>${options.length ? options.map((o) => `<button class="gd-choice ${choice?.key === o.key ? 'on' : ''}" data-l="gdChoice" data-v='${JSON.stringify(o.key)}'>${esc(label(o, g.level))} ${o.canBeat ? '✓' : '✕'}</button>`).join('') : `<p>${tr('Select a valid combination.', '请选择合法牌型。')}</p>`}</section>` : '';
    const playControls = `<div class="gd-actions"><button class="btn primary" ${act('play', { ids: selected, choice: choice?.key })} ${!canPlay || !choice?.canBeat ? 'disabled' : ''}>${tr('Play', '出牌')}</button><button class="btn" ${act('pass')} ${!canPlay || !g.top ? 'disabled' : ''}>${tr('Pass', '过牌')}</button></div>`;
    const results = g.promotion ? `<section class="card"><h2>${g.phase === 'matchOver' ? tr('Match winner', '整局获胜') : tr('Deal complete', '本副结束')}</h2><p>${g.promotion.finish.map((s, i) => `${i + 1}. ${v.chip(g.pids[s])}`).join(' · ')}</p><p><strong>${tr('Promotion', '升级')}:</strong> ${g.promotion.team === 0 ? '🟠' : '🔵'} ${g.promotion.from} → ${g.promotion.to} (+${g.promotion.steps})</p>${g.phase === 'result' ? `<button class="btn primary big" ${act('next')}>${tr('Deal next hand', '发下一副牌')}</button>` : `<h3>🏆 ${teamName(g.winner)}</h3>`}</section>` : '';
    const tribute = g.phase === 'tribute' || g.phase === 'tributeDone' ? `<section class="card"><h2>${tr('Tribute / return', '进贡 / 还贡')}</h2><p>${g.tribute?.phase === 'resisted' ? tr('Tribute cancelled: two big jokers.', '抗贡：抓到两张大王。') : g.tribute?.phase === 'done' ? tr('Tribute complete.', '贡还牌完成。') : tributeChoices(g, seat).length ? g.tribute.phase === 'give' ? tr('Choose your highest allowed card.', '选择允许进贡的最大牌。') : tr('Choose a card of 10 or lower to return.', '选择一张10及以下的牌还贡。') : tr('Waiting for other players.', '等待其他玩家。')}</p><div class="gd-hand">${tributeChoices(g, seat).map((c) => `<button class="gd-card ${c.suit === '♥' || c.suit === '♦' ? 'red' : ''}" ${act('tribute', { cardId: c.id })}>${esc(cardName(c))}</button>`).join('')}</div>${g.phase === 'tributeDone' ? `<button class="btn primary big" ${act('continue')}>${tr('Start playing', '开始出牌')}</button>` : ''}</section>` : '';
    const history = g.history.length ? `<details class="card gd-history"><summary>${tr('Recent plays', '最近出牌')}</summary><ol>${g.history.slice(-12).reverse().map((h) => `<li>${v.chip(g.pids[h.seat])}: ${esc(label(h.combination, g.level))} · ${h.cards.map((c) => esc(cardName(c))).join(' ')}</li>`).join('')}</ol></details>` : '';
    return `<div class="gd-game"><h1>🃏 ${tr('Guandan / 掼蛋', '掼蛋 / Guandan')}</h1>${seatHtml}${levels}${g.phase === 'play' ? `${table}${handHtml}${selection}${playControls}${history}` : g.phase === 'result' || g.phase === 'matchOver' ? results : `${tribute}${handHtml}`}</div>`;
  },
};
