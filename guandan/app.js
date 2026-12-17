const $ = (s) => document.querySelector(s);
const app = $('#app');
const dialog = $('#rules-dialog');
let lang = localStorage.getItem('gd-lang') || (navigator.language.startsWith('zh') ? 'zh' : 'en');
let state = null;
let token = null;
let selected = new Set();
let options = [];
let choice = '';
let error = '';
let busy = false;
let lastSignature = '';
let sort = 'rank';
const roomFromUrl = () => new URLSearchParams(location.search).get('room')?.toUpperCase() || '';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const copy = (s) => navigator.clipboard?.writeText(s).catch(() => prompt('Copy link', s)) || prompt('Copy link', s);
const actionId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
const text = {
  title:['Guandan / 掼蛋','掼蛋 / Guandan'], name:['Your name','你的名字'], create:['Create a room','创建房间'], join:['Join room','加入房间'],
  code:['Room code','房间码'], waiting:['Waiting for four players','等待四位玩家'], start:['Start game','开始游戏'], share:['Copy invite link','复制邀请链接'],
  addAi:['Add AI player','添加电脑玩家'], removeAi:['Remove AI','移除电脑玩家'],
  rules:['Rules and card rankings','规则与牌型大小'], close:['Close','关闭'], you:['You','你'], partner:['Partner','队友'], opponent:['Opponent','对手'],
  empty:['Open seat','空位'], online:['online','在线'], away:['away','离线'], level:['Level','级数'], deal:['Deal','第几副'], turn:['Turn','轮到'],
  hand:['Your cards','你的手牌'], table:['On the table','桌上出牌'], lead:['Lead any valid combination','可以出任意合法牌型'],
  pass:['Pass','过牌'], play:['Play','出牌'], sort:['Sort by suit','按花色排列'], rankSort:['Sort by rank','按点数排列'],
  selected:['Selected combination','所选牌型'], noOptions:['Select a valid combination.','请选择合法牌型。'], cannotBeat:['This does not beat the table.','这手牌压不过桌上的牌。'],
  waitingTurn:['Wait for your turn.','等待轮到你。'], remaining:['cards left','张牌'], finished:['Finished','出完了'],
  result:['Deal complete','本副结束'], next:['Deal next hand','发下一副牌'], win:['Match winner','整局获胜'], promotion:['Promotion','升级'],
  tribute:['Tribute / 进贡','进贡 / 还贡'], give:['Choose your highest allowed card to give.','选择手中允许进贡的最大牌。'],
  return:['Choose a card of 10 or lower to return.','选择一张10及以下的牌还贡。'], done:['Tribute complete.','贡还牌完成。'],
  resisted:['Tribute cancelled: two big jokers.','抗贡：抓到两张大王，免进贡。'], continue:['Start playing','开始出牌'],
  waitTribute:['Waiting for the other players to exchange cards.','等待其他玩家贡还牌。'],
  tipLevel:['Level cards beat A in ordinary plays. Heart level cards are wild (逢人配).','级牌比A大；红心级牌是逢人配，可当作其他点数。'],
  tipBomb:['Bombs beat ordinary combinations. A straight flush beats bombs of five cards or fewer.','炸弹可以压普通牌型；同花顺可以压五张及以下的炸弹。'],
  tipFinish:['If the last player to play has finished, their partner leads the next trick (接风).','最后出牌者已出完时，由队友接风出下一圈。'],
  tipTribute:['Tribute happens after the new 27-card hands are dealt.','先发下一副的27张牌，然后再贡还牌。'],
  dismiss:['Got it','知道了'], history:['Recent plays','最近出牌'], reload:['Reconnecting…','正在重连…'],
  single:['Single','单张'], pair:['Pair','对子'], triple:['Triple','三同张'], threePairs:['Three consecutive pairs','三连对'],
  twoTriples:['Two consecutive triples','二连三'], triplePair:['Triple + pair','三带对'], straight:['Five-card straight','顺子'],
  straightFlush:['Straight flush','同花顺'], bomb:['Bomb','炸弹'], jokerBomb:['Four-joker bomb','王炸'],
};
const t = (k) => text[k]?.[lang === 'zh' ? 1 : 0] || k;
const errorsZh = {
  'Wait for your turn':'还没轮到你。', 'Select cards':'请先选牌。',
  'These cards are not in your hand':'这些牌不在你的手牌中。',
  'Choose a valid combination':'请选择合法牌型。', 'That combination does not beat the table':'这手牌压不过桌上的牌。',
  'Choose a permitted card':'请选择允许贡还的牌。', 'Need four players and the host to start':'需要四位玩家，由房主开始。',
  'Room is full':'房间已满。', 'Room not found':'找不到房间。', 'Game already started':'游戏已经开始。',
  'Enter your name':'请输入名字。', 'Guandan server unavailable':'掼蛋服务器暂不可用。',
  'Wait for the next deal':'请等待下一副牌。', 'Tribute is not complete':'贡还牌尚未完成。',
};
const message = (s) => lang === 'zh' ? errorsZh[s] || s : s;
const ranks = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const pluralName = (seat) => state?.players[seat]?.name || t('empty');
const rankValue = (r) => r === 'BJ' ? 16 : r === 'SJ' ? 15 : r === state?.game.level ? 14 : ranks.indexOf(r) + 1;
const cardName = (c) => c.rank === 'BJ' ? (lang === 'zh' ? '大王' : 'Big joker') : c.rank === 'SJ' ? (lang === 'zh' ? '小王' : 'Small joker') : c.rank + c.suit;
const cardHtml = (c, clickable = false) => {
  const active = selected.has(c.id);
  const wild = c.suit === '♥' && c.rank === state?.game.level;
  const red = c.suit === '♥' || c.suit === '♦';
  return `<${clickable ? 'button' : 'span'} class="gd-card ${red ? 'red' : ''} ${wild ? 'wild' : ''} ${active && clickable ? 'selected' : ''}" ${clickable ? `type="button" data-card="${esc(c.id)}" aria-pressed="${active}" aria-label="${esc(cardName(c))}${wild ? ' · ' + (lang === 'zh' ? '逢人配' : 'wild') : ''}"` : `aria-label="${esc(cardName(c))}"`}><span>${esc(c.rank === 'BJ' ? '大' : c.rank === 'SJ' ? '小' : c.rank)}</span><span class="suit">${c.suit || '🃏'}</span></${clickable ? 'button' : 'span'}>`;
};
const sortedHand = (hand) => hand.slice().sort((a,b) => sort === 'suit'
  ? ('♠♥♣♦'.indexOf(a.suit) - '♠♥♣♦'.indexOf(b.suit)) || rankValue(b.rank) - rankValue(a.rank)
  : rankValue(b.rank) - rankValue(a.rank) || ('♠♥♣♦'.indexOf(a.suit) - '♠♥♣♦'.indexOf(b.suit)));
function label(o) {
  const sequence = ['straight','straightFlush','threePairs','twoTriples'].includes(o.kind);
  const high = !o.high ? '' : sequence ? (o.high === 1 ? 'A' : ranks[o.high - 2]) :
    o.high === 16 ? (lang === 'zh' ? '大王' : 'big joker') :
    o.high === 15 ? (lang === 'zh' ? '小王' : 'small joker') :
    o.high === 14 ? state.game.level : ranks[o.high - 1];
  return t(o.kind) + (o.kind === 'bomb' ? ' · ' + o.size : '') + (high ? ' · ' + high : '');
}

async function request(path, data, auth = true) {
  const res = await fetch('/api/guandan/' + path, { method: data === undefined ? 'GET' : 'POST',
    headers: { ...(data === undefined ? {} : { 'content-type':'application/json' }), ...(auth && token ? { authorization:'Bearer ' + token } : {}) },
    body: data === undefined ? undefined : JSON.stringify(data), cache:'no-store' });
  const out = await res.json().catch(() => null);
  if (!out) throw new Error('Guandan server unavailable');
  if (!res.ok) throw new Error(out.error || 'Request failed');
  return out;
}
function signature(s) { return s.version + ':' + s.players.map((p) => p?.online).join(','); }
async function refresh(force = false) {
  if (!token || busy) return;
  try {
    const s = await request('state');
    const sig = signature(s);
    if (force || sig !== lastSignature) {
      if (state && s.version !== state.version) { selected.clear(); options = []; choice = ''; }
      state = s; lastSignature = sig; error = ''; render();
    }
  } catch (e) { error = e.message; render(); }
}
async function act(type, data = {}) {
  if (busy) return;
  busy = true; error = '';
  try {
    const s = await request('action', { type, id: actionId(), ...data });
    state = s; lastSignature = signature(s); selected.clear(); options = []; choice = ''; render();
  } catch (e) { error = e.message; render(); }
  finally { busy = false; render(); }
}
async function updateOptions() {
  if (!selected.size || !state) { options = []; choice = ''; render(); return; }
  try {
    const ids = [...selected];
    const out = await request('options', { ids });
    if (ids.join(',') !== [...selected].join(',')) return;
    options = out.options;
    if (!options.some((o) => o.key === choice)) choice = options.find((o) => o.beats)?.key || options[0]?.key || '';
  } catch (e) { error = e.message; }
  render();
}
function tip() {
  if (!state || state.game.phase === 'ready') return '';
  const g = state.game;
  const key = g.phase === 'tribute' || g.phase === 'tributeDone' ? 'tipTribute' :
    g.finish.length ? 'tipFinish' : g.top && ['bomb','straightFlush','jokerBomb'].includes(g.top.combination.kind) ? 'tipBomb' : 'tipLevel';
  if (sessionStorage.getItem('gd-' + key)) return '';
  return `<aside class="gd-hint">${t(key)} <button class="link" data-dismiss="${key}" type="button">${t('dismiss')}</button></aside>`;
}
function seatHtml() {
  const g = state.game;
  return `<div class="gd-seats">${[0,1,2,3].map((seat) => {
    const p = state.players[seat];
    const mine = seat === state.seat, partner = seat === (state.seat + 2) % 4;
    return `<div class="gd-seat ${mine ? 'mine' : ''} ${partner ? 'partner' : ''} ${g.turn === seat ? 'turn' : ''}"><strong>${esc(p?.name || t('empty'))}${p?.ai ? ' 🤖' : ''}</strong><small>${mine ? t('you') : partner ? t('partner') : t('opponent')} · ${p ? (p.online ? t('online') : t('away')) : '—'}${g.deal ? ' · ' + (g.finish.includes(seat) ? t('finished') : g.counts[seat] + ' ' + t('remaining')) : ''}</small>${p?.ai && state.seat === 0 && g.phase === 'ready' ? `<button class="link" data-remove-ai="${seat}" type="button">${t('removeAi')}</button>` : ''}</div>`;
  }).join('')}</div>`;
}
function roomHtml() {
  const g = state.game;
  const host = state.seat === 0;
  const isTurn = g.phase === 'play' && g.turn === state.seat;
  const invite = new URL(location.href); invite.searchParams.set('room', state.code);
  return `
    <div class="gd-head"><h1>🃏 ${t('title')}</h1><span class="gd-code">${esc(state.code)}</span></div>
    ${error ? `<p class="gd-error" role="alert">${esc(message(error))}</p>` : ''}
    ${tip()}
    ${seatHtml()}
    ${g.phase === 'ready' ? `<section class="card"><h2>${t('waiting')}</h2><p>${state.players.filter(Boolean).length}/4</p><button class="btn" data-share="${esc(invite)}">${t('share')}</button>${host ? `${state.players.some((p) => !p) ? `<button class="btn" data-act="addAi">🤖 ${t('addAi')}</button>` : ''}<button class="btn primary big" data-act="start" ${state.players.some((p) => !p) ? 'disabled' : ''}>${t('start')}</button>` : ''}</section>` : ''}
    ${g.deal ? `<div class="gd-levels"><span>🟠 ${t('level')} ${esc(g.levels[0])}</span><span>🔵 ${t('level')} ${esc(g.levels[1])}</span><span>${t('deal')} ${g.deal}</span></div>` : ''}
    ${g.phase === 'play' ? `
      <div class="gd-table"><strong>${g.top ? esc(pluralName(g.top.seat)) + ' · ' + esc(label(g.top.combination)) : t('lead')}</strong><div class="gd-play-cards">${g.top ? g.top.cards.map((c) => cardHtml(c)).join('') : ''}</div><small>${t('turn')}: ${esc(pluralName(g.turn))}</small></div>
      <section><div class="gd-head"><h2>${t('hand')} (${g.hand.length})</h2><button class="btn small" data-sort="1">${t(sort === 'rank' ? 'sort' : 'rankSort')}</button></div>
      <div class="gd-hand">${sortedHand(g.hand).map((c) => cardHtml(c, true)).join('')}</div></section>
      ${selected.size ? `<section class="card"><strong>${t('selected')}</strong>${options.length ? options.map((o) => `<button class="gd-choice ${choice === o.key ? 'on' : ''}" data-choice="${esc(o.key)}" type="button">${esc(label(o))} ${o.beats ? '✓' : '✕'}</button>`).join('') : `<p>${t('noOptions')}</p>`}${options.length && !options.some((o) => o.beats) ? `<p class="gd-error">${t('cannotBeat')}</p>` : ''}</section>` : ''}
      <div class="gd-actions"><button class="btn primary" data-act="play" ${!isTurn || !selected.size || !options.find((o) => o.key === choice && o.beats) || busy ? 'disabled' : ''}>${t('play')}</button><button class="btn" data-act="pass" ${!isTurn || !g.top || busy ? 'disabled' : ''}>${t('pass')}</button></div>
      ${!isTurn ? `<p class="hint">${t('waitingTurn')}</p>` : ''}
      <details class="card gd-history"><summary>${t('history')}</summary><ol>${g.history.slice().reverse().map((h) => `<li>${esc(pluralName(h.seat))}: ${esc(label(h.combination))} · ${h.cards.map(cardName).join(' ')}</li>`).join('')}</ol></details>` : ''}
    ${g.phase === 'result' || g.phase === 'matchOver' ? `<section class="card"><h2>${g.phase === 'matchOver' ? t('win') : t('result')}</h2><p>${g.promotion.finish.map((s, i) => (i + 1) + '. ' + esc(pluralName(s))).join(' · ')}</p><p><strong>${t('promotion')}:</strong> ${g.promotion.team === 0 ? '🟠' : '🔵'} ${esc(g.promotion.from)} → ${esc(g.promotion.to)} (+${g.promotion.steps})</p>${g.phase === 'matchOver' ? `<h3>🏆 ${g.winner === 0 ? '🟠' : '🔵'} ${t('win')}</h3>` : `<button class="btn primary big" data-act="next">${t('next')}</button>`}</section>` : ''}
    ${g.phase === 'tribute' || g.phase === 'tributeDone' ? `<section class="card"><h2>${t('tribute')}</h2><p>${g.tribute.phase === 'resisted' ? t('resisted') : g.tribute.phase === 'done' ? t('done') : g.tributeChoices.length ? t(g.tribute.phase === 'give' ? 'give' : 'return') : t('waitTribute')}</p><div class="gd-hand">${g.tributeChoices.map((c) => `<button class="gd-card ${c.suit === '♥' || c.suit === '♦' ? 'red' : ''}" type="button" data-tribute="${esc(c.id)}" aria-label="${esc(cardName(c))}"><span>${esc(c.rank)}</span><span class="suit">${c.suit || '🃏'}</span></button>`).join('')}</div>${g.phase === 'tributeDone' ? `<button class="btn primary big" data-act="continue">${t('continue')}</button>` : ''}</section><section class="card"><h2>${t('hand')}</h2><div class="gd-hand">${sortedHand(g.hand).map((c) => cardHtml(c)).join('')}</div></section>` : ''}
  `;
}
function entryHtml() {
  const room = roomFromUrl();
  return `<div class="gd-title"><span class="emoji">🃏</span><h1>${t('title')}</h1><p>${lang === 'zh' ? '四人两队，各用自己的手机。' : 'Four players, two teams, one phone each.'}</p></div>
    ${error ? `<p class="gd-error" role="alert">${esc(message(error))}</p>` : ''}
    <form class="card gd-form" id="entry"><h2>${room ? t('join') : t('create')}</h2>
      ${room ? `<p>${t('code')}: <b class="gd-code">${esc(room)}</b></p>` : ''}
      <label for="name">${t('name')}</label><input id="name" name="name" maxlength="16" required value="${esc(localStorage.getItem('gd-name') || '')}" autocomplete="nickname">
      <button class="btn primary big" type="submit">${room ? t('join') : t('create')}</button></form>
    ${!room ? `<form class="card gd-form" id="join-code"><label for="code">${t('code')}</label><input id="code" name="code" maxlength="5" autocomplete="off" required><button class="btn" type="submit">${t('join')}</button></form>` : ''}
    <button class="btn" id="entry-rules" type="button">${t('rules')}</button>`;
}
function render() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  $('#lang').innerHTML = lang === 'zh' ? '<b>中</b>/EN' : '<b>EN</b>/中';
  $('#rules-button').setAttribute('aria-label', t('rules'));
  $('#rules-button').textContent = lang === 'zh' ? '📖 规则' : '📖 Rules';
  app.innerHTML = state ? roomHtml() : entryHtml();
  renderRules();
}
function renderRules() {
  $('#rules-content').innerHTML = lang === 'zh' ? `
    <h2 id="rules-title">掼蛋规则与牌型大小</h2>
    <p>四人分两队，对坐的是队友。两副牌共108张，每人27张。从打2开始；先出完牌者为上游，队友的名次决定升1、2或3级。打A级时，队友须为二游或三游，才能过A获胜。</p>
    <ol class="gd-rules-list"><li>轮到你时，可出合法牌型压过桌上的牌，或过牌。领出不能过牌。其余玩家都过牌后，最后出牌者重新领出；若已出完，由队友接风。</li>
    <li>普通牌型：单张、对子、三同张、三连对（如33 44 55）、二连三（如333 444）、三带对（如777 99）、五张顺子（如5 6 7 8 9）。普通牌型只与同牌型比较大小，三带对只比三张部分。</li>
    <li>普通牌点：大王 ＞ 小王 ＞ 本副级牌 ＞ A ＞ K … ＞ 2。级牌在顺子等连续牌型里按原点数计算；A也可作1。两张红心级牌叫“逢人配”，可配成合法牌型，但不能代替王。</li>
    <li>炸弹：四至八张相同点数牌；同花顺：五张同花连续牌；王炸：四张王。</li></ol>
    <span class="gd-rank">王炸 ＞ 六至八张炸弹 ＞ 同花顺 ＞ 五张炸弹 ＞ 四张炸弹 ＞ 普通牌型</span>
    <p>同样张数的炸弹比点数；同花顺比最大点数。同花顺可压五张及以下炸弹；六张及以上炸弹可压同花顺。</p>
    <p>下一副发牌后可能进贡：末游向上游进手中最大牌（红心级牌除外），上游还10及以下的牌。双下时两人进贡；抓到两张大王可抗贡。</p>` : `
    <h2 id="rules-title">Guandan rules and card rankings</h2>
    <p>Four players form two teams; the player opposite you is your partner. Two decks give everyone 27 cards. Teams start at level 2. The first finisher's partner determines a 1, 2, or 3 level promotion. At level A, your partner must finish second or third to win.</p>
    <ol class="gd-rules-list"><li>On your turn, play a legal combination that beats the table, or pass. You cannot pass when leading. When everyone else passes, the last player leads again. If they have finished, their partner leads (接风, jiēfēng).</li>
    <li>Ordinary combinations: single, pair, triple, three consecutive pairs (三连对, sān lián duì; e.g. 33 44 55), two consecutive triples (二连三, èr lián sān; e.g. 333 444), triple plus pair (三带对, sān dài duì; e.g. 777 99), and a five-card straight. Ordinary plays must match the type on the table; triple plus pair compares its triple only.</li>
    <li>Ordinary ranks: big joker ＞ small joker ＞ level card ＞ A ＞ K … ＞ 2. In sequences, a level card has its printed rank, and A can be low. The two heart level cards are wild (逢人配, féng rén pèi), except they cannot replace jokers.</li>
    <li>A bomb has four to eight cards of one rank. A straight flush has five consecutive cards of one suit. Four jokers form the top bomb.</li></ol>
    <span class="gd-rank">Four jokers ＞ 6–8 card bombs ＞ straight flush ＞ 5-card bomb ＞ 4-card bomb ＞ ordinary play</span>
    <p>Compare same-size bombs by rank and straight flushes by their high card. A straight flush beats bombs of five cards or fewer; larger bombs beat a straight flush.</p>
    <p>After the next deal, the last finisher may give their highest card (excluding heart level cards) to the first finisher, who returns a card of 10 or lower. When both opponents finish last, both give tribute. Holding two big jokers cancels tribute (抗贡, kàng gòng).</p>`;
  $('#close-rules').textContent = t('close');
}
document.addEventListener('click', async (e) => {
  if (e.target.closest('#lang')) { lang = lang === 'zh' ? 'en' : 'zh'; localStorage.setItem('gd-lang', lang); render(); return; }
  if (e.target.closest('#rules-button, #entry-rules')) { dialog.showModal(); return; }
  if (e.target.closest('#close-rules')) { dialog.close(); return; }
  const dismiss = e.target.closest('[data-dismiss]');
  if (dismiss) { sessionStorage.setItem('gd-' + dismiss.dataset.dismiss, '1'); render(); return; }
  const share = e.target.closest('[data-share]');
  if (share) { await copy(share.dataset.share); share.textContent = lang === 'zh' ? '已复制' : 'Copied'; return; }
  const card = e.target.closest('[data-card]');
  if (card) { selected.has(card.dataset.card) ? selected.delete(card.dataset.card) : selected.add(card.dataset.card); await updateOptions(); return; }
  const ch = e.target.closest('[data-choice]');
  if (ch) { choice = ch.dataset.choice; render(); return; }
  if (e.target.closest('[data-sort]')) { sort = sort === 'rank' ? 'suit' : 'rank'; render(); return; }
  const tr = e.target.closest('[data-tribute]');
  if (tr) { await act('tribute', { cardId: tr.dataset.tribute }); return; }
  const remove = e.target.closest('[data-remove-ai]');
  if (remove) { await act('removeAi', { seat:Number(remove.dataset.removeAi) }); return; }
  const action = e.target.closest('[data-act]');
  if (action) { if (action.dataset.act === 'play') await act('play', { ids:[...selected], choice }); else await act(action.dataset.act); }
});
document.addEventListener('submit', async (e) => {
  if (e.target.id === 'join-code') {
    e.preventDefault();
    const code = e.target.elements.namedItem('code').value.toUpperCase().replace(/[^A-Z]/g, '');
    if (code.length === 5) location.href = '?room=' + code;
  }
  if (e.target.id === 'entry') {
    e.preventDefault();
    const name = e.target.elements.namedItem('name').value.trim().slice(0,16);
    if (!name || busy) return;
    busy = true; localStorage.setItem('gd-name', name);
    try {
      const room = roomFromUrl();
      const out = await request(room ? 'join' : 'create', room ? { code:room, name } : { name }, false);
      token = out.token;
      state = out; lastSignature = signature(out); error = '';
      localStorage.setItem('gd-token-' + out.code, token);
      history.replaceState(null, '', '?room=' + out.code);
    } catch (err) { error = err.message; }
    busy = false; render();
  }
});
async function boot() {
  const room = roomFromUrl();
  token = room ? localStorage.getItem('gd-token-' + room) : null;
  if (token) {
    try { state = await request('state'); lastSignature = signature(state); }
    catch { token = null; }
  }
  if (!state) {
    try { await request('health', undefined, false); }
    catch { error = 'Guandan server unavailable'; }
  }
  render();
  setInterval(() => refresh(), 1500);
}
boot();
