const randomInt = (max) => {
  const range = 0x100000000;
  const limit = range - (range % max);
  const value = new Uint32Array(1);
  do { crypto.getRandomValues(value); } while (value[0] >= limit);
  return value[0] % max;
};

export const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
export const SUITS = ['♠','♥','♣','♦'];
const power = (r, level) => r === 'BJ' ? 16 : r === 'SJ' ? 15 : r === level ? 14 : RANKS.indexOf(r) + 1;
const isWild = (c, level) => c.suit === '♥' && c.rank === level;
const key = (o) => [o.kind, o.size || 0, o.high || 0].join(':');

export function deck() {
  const cards = [];
  for (let copy = 0; copy < 2; copy++) {
    for (const suit of SUITS) for (const rank of RANKS) cards.push({ id: `${copy}-${suit}-${rank}`, suit, rank });
    for (const rank of ['SJ', 'BJ']) cards.push({ id: `${copy}-${rank}`, suit: '', rank });
  }
  return cards;
}

export function shuffle(cards) {
  const a = cards.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sequence(natural, wild, width, copies, suit = null) {
  const out = [];
  if (natural.some((c) => c.rank === 'SJ' || c.rank === 'BJ' || (suit && c.suit !== suit))) return out;
  for (let start = 1; start <= 15 - width; start++) {
    const values = Array.from({ length: width }, (_, i) => start + i);
    const counts = new Map(values.map((v) => [v, 0]));
    let okay = true;
    for (const c of natural) {
      const v = c.rank === 'A' && start === 1 ? 1 : RANKS.indexOf(c.rank) + 2;
      if (!counts.has(v)) { okay = false; break; }
      counts.set(v, counts.get(v) + 1);
    }
    if (!okay || [...counts.values()].some((v) => v > copies)) continue;
    const missing = [...counts.values()].reduce((s, v) => s + copies - v, 0);
    if (missing === wild) out.push(values.at(-1));
  }
  return out;
}

export function classify(cards, level) {
  if (!Array.isArray(cards) || !cards.length || new Set(cards.map((c) => c.id)).size !== cards.length) return [];
  const n = cards.length;
  const wild = cards.filter((c) => isWild(c, level));
  const natural = cards.filter((c) => !isWild(c, level));
  const w = wild.length;
  const result = [];
  const add = (kind, high, size = n) => result.push({ kind, high, size });
  const same = (rank, subset = natural) => subset.every((c) => c.rank === rank);
  const flower = RANKS;
  if (n === 4 && cards.filter((c) => c.rank === 'SJ').length === 2 && cards.filter((c) => c.rank === 'BJ').length === 2) add('jokerBomb', 0);
  if (n === 1) add('single', power(cards[0].rank, level));
  if (n === 2 || n === 3 || (n >= 4 && n <= 8)) {
    const kind = n === 2 ? 'pair' : n === 3 ? 'triple' : 'bomb';
    const ranks = natural.length ? [natural[0].rank] : flower;
    for (const rank of ranks) {
      if ((rank === 'SJ' || rank === 'BJ') && w) continue;
      if (same(rank) && (n <= 3 || (rank !== 'SJ' && rank !== 'BJ'))) add(kind, power(rank, level));
    }
  }
  if (n === 5) {
    for (const high of sequence(natural, w, 5, 1)) add('straight', high);
    for (const suit of SUITS) for (const high of sequence(natural, w, 5, 1, suit)) add('straightFlush', high);
    for (const triple of flower) for (const pair of flower) {
      if (triple === pair) continue;
      const tc = natural.filter((c) => c.rank === triple).length;
      const pc = natural.filter((c) => c.rank === pair).length;
      if (tc + pc === natural.length && tc <= 3 && pc <= 2 && (3 - tc) + (2 - pc) === w) add('triplePair', power(triple, level));
    }
  }
  if (n === 6) {
    for (const high of sequence(natural, w, 3, 2)) add('threePairs', high);
    for (const high of sequence(natural, w, 2, 3)) add('twoTriples', high);
  }
  return [...new Map(result.map((o) => [key(o), o])).values()];
}

const tier = (o) => o.kind === 'jokerBomb' ? 100 : o.kind === 'bomb' ? (o.size >= 6 ? 70 + o.size : o.size === 5 ? 60 : 50) : o.kind === 'straightFlush' ? 65 : 0;
export function beats(candidate, top) {
  if (!top) return true;
  const a = tier(candidate), b = tier(top);
  if (a || b) return a > b || (a === b && candidate.kind === top.kind && candidate.high > top.high);
  return candidate.kind === top.kind && candidate.size === top.size && candidate.high > top.high;
}

const next = (seat, active) => {
  for (let i = 1; i <= 4; i++) if (active.includes((seat + i) % 4)) return (seat + i) % 4;
  return null;
};
const team = (seat) => seat % 2;
const fail = (message) => { throw new Error(message); };
const findCard = (hand, id) => hand.find((c) => c.id === id);
const activeSeats = (g) => [0,1,2,3].filter((s) => !g.finish.includes(s));

export function newMatch() {
  return { phase: 'ready', deal: 0, levels: ['2','2'], level: '2', hands: [[],[],[],[]], finish: [], top: null, trickOwner: null, passed: [], turn: null, history: [], pendingTribute: null, tribute: null, winner: null };
}

function advanceLevel(level, amount) {
  return RANKS[Math.min(RANKS.length - 1, RANKS.indexOf(level) + amount)];
}

export function deal(g) {
  if (g.phase !== 'ready' && g.phase !== 'result') fail('Cannot deal now');
  const cards = shuffle(deck());
  g.hands = [0,1,2,3].map((seat) => cards.slice(seat * 27, seat * 27 + 27));
  g.deal++;
  g.finish = [];
  g.top = null;
  g.trickOwner = null;
  g.passed = [];
  g.history = [];
  g.winner = null;
  if (g.pendingTribute) {
    const pt = g.pendingTribute;
    const donors = pt.donors;
    const resisted = donors.some((seat) => g.hands[seat].filter((c) => c.rank === 'BJ').length === 2);
    g.tribute = resisted ? { phase: 'resisted', winner: pt.winner, leader: pt.winner } :
      { phase: 'give', donors, recipients: pt.recipients, winner: pt.winner, offered: {}, returned: {}, leader: null };
    g.phase = resisted ? 'tributeDone' : 'tribute';
    g.turn = null;
    g.pendingTribute = null;
  } else {
    g.tribute = null;
    g.phase = 'play';
    g.turn = randomInt(4);
  }
  return g;
}

function finishDeal(g) {
  const winnerSeat = g.finish[0];
  const winningTeam = team(winnerSeat);
  const partner = (winnerSeat + 2) % 4;
  const partnerPlace = g.finish.indexOf(partner) + 1;
  const steps = partnerPlace === 2 ? 3 : partnerPlace === 3 ? 2 : 1;
  const old = g.levels[winningTeam];
  const playedLevel = g.level;
  g.levels[winningTeam] = advanceLevel(old, steps);
  g.level = g.levels[winningTeam];
  g.promotion = { team: winningTeam, from: old, to: g.level, steps, finish: g.finish.slice() };
  g.winner = playedLevel === 'A' && old === 'A' && partnerPlace <= 3 ? winningTeam : null;
  g.phase = g.winner === null ? 'result' : 'matchOver';
  g.turn = null;
  g.top = null;
  g.passed = [];
  if (g.winner === null) {
    const other = [0,1,2,3].filter((s) => team(s) !== winningTeam);
    const double = partnerPlace === 2;
    g.pendingTribute = {
      winner: winnerSeat,
      donors: double ? other : [g.finish[3]],
      recipients: double ? [winnerSeat, partner] : [winnerSeat],
    };
  }
}

export function play(g, seat, ids, choice) {
  if (g.phase !== 'play' || g.turn !== seat) fail('Wait for your turn');
  if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length) fail('Select cards');
  const cards = ids.map((id) => findCard(g.hands[seat], id));
  if (cards.some((c) => !c)) fail('These cards are not in your hand');
  const options = classify(cards, g.level);
  const selected = options.find((o) => key(o) === choice);
  if (!selected) fail('Choose a valid combination');
  if (!beats(selected, g.top?.combination)) fail('That combination does not beat the table');
  g.hands[seat] = g.hands[seat].filter((c) => !ids.includes(c.id));
  g.top = { seat, cards, combination: selected };
  g.trickOwner = seat;
  g.passed = [];
  g.history.push({ seat, cards, combination: selected });
  if (!g.hands[seat].length) {
    g.finish.push(seat);
    if (g.finish.length === 2 && team(g.finish[0]) === team(g.finish[1])) {
      g.finish.push(...[0,1,2,3].filter((s) => !g.finish.includes(s)));
      finishDeal(g);
      return;
    }
    if (g.finish.length === 3) {
      g.finish.push([0,1,2,3].find((s) => !g.finish.includes(s)));
      finishDeal(g);
      return;
    }
  }
  g.turn = next(seat, activeSeats(g));
}

export function pass(g, seat) {
  if (g.phase !== 'play' || g.turn !== seat) fail('Wait for your turn');
  if (!g.top) fail('Lead a combination');
  g.passed.push(seat);
  const active = activeSeats(g);
  if (active.every((s) => s === g.trickOwner || g.passed.includes(s))) {
    const owner = g.trickOwner;
    g.top = null;
    g.passed = [];
    g.turn = active.includes(owner) ? owner : active.includes((owner + 2) % 4) ? (owner + 2) % 4 : next(owner, active);
  } else g.turn = next(seat, active);
}

const tributePower = (c, level) => power(c.rank, level);
const legalGive = (hand, level) => {
  const pool = hand.filter((c) => !isWild(c, level));
  const max = Math.max(...pool.map((c) => tributePower(c, level)));
  return pool.filter((c) => tributePower(c, level) === max);
};
const legalReturn = (hand, level) => {
  const low = hand.filter((c) => power(c.rank, level) <= 9);
  if (low.length) return low;
  const min = Math.min(...hand.map((c) => power(c.rank, level)));
  return hand.filter((c) => power(c.rank, level) === min);
};

export function tributeChoices(g, seat) {
  const t = g.tribute;
  if (g.phase !== 'tribute' || !t) return [];
  if (t.phase === 'give' && t.donors.includes(seat) && !t.offered[seat]) return legalGive(g.hands[seat], g.level);
  if (t.phase === 'return' && t.recipients.includes(seat) && !t.returned[seat]) return legalReturn(g.hands[seat], g.level);
  return [];
}

export function tributeCard(g, seat, id) {
  const options = tributeChoices(g, seat);
  const card = options.find((c) => c.id === id);
  if (!card) fail('Choose a permitted card');
  const t = g.tribute;
  if (t.phase === 'give') {
    t.offered[seat] = card;
    if (t.donors.every((d) => t.offered[d])) {
      const ordered = t.donors.slice().sort((a,b) => tributePower(t.offered[b], g.level) - tributePower(t.offered[a], g.level) || ((a - t.winner + 4) % 4) - ((b - t.winner + 4) % 4));
      t.pairs = ordered.map((donor, i) => ({ donor, recipient: t.recipients[i], given: t.offered[donor], returned: null }));
      for (const pair of t.pairs) {
        g.hands[pair.donor] = g.hands[pair.donor].filter((c) => c.id !== pair.given.id);
        g.hands[pair.recipient].push(pair.given);
      }
      t.leader = t.pairs.find((p) => p.recipient === t.winner).donor;
      t.phase = 'return';
    }
  } else {
    t.returned[seat] = card;
    const pair = t.pairs.find((p) => p.recipient === seat);
    pair.returned = card;
    g.hands[seat] = g.hands[seat].filter((c) => c.id !== card.id);
    g.hands[pair.donor].push(card);
    if (t.recipients.every((r) => t.returned[r])) {
      t.phase = 'done';
      g.phase = 'tributeDone';
    }
  }
}

export function finishTribute(g) {
  if (g.phase !== 'tributeDone') fail('Tribute is not complete');
  g.turn = g.tribute.leader;
  g.phase = 'play';
}

export function cardLabel(c) { return c.rank === 'BJ' ? '🃏 Big joker' : c.rank === 'SJ' ? '🃏 Small joker' : c.rank + c.suit; }
export function choiceKey(o) { return key(o); }
