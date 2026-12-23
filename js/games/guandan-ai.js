import { RANKS, SUITS, classify, beats, choiceKey, tributeChoices, tributeCard, play, pass } from './guandan-engine.js';

const isWild = (c, level) => c.rank === level && c.suit === '♥';
const rankPower = (rank, level) => rank === level ? 14 : RANKS.indexOf(rank) + 1;
const unique = (cards) => [...new Map(cards.map((c) => [c.id, c])).values()];

// Build useful legal combinations from the AI's own hand. This never inspects other hands.
export function possibleMoves(hand, level, top = null) {
  const wild = hand.filter((c) => isWild(c, level));
  const natural = hand.filter((c) => !isWild(c, level));
  const moves = new Map();
  function add(cards, preferredKind) {
    cards = unique(cards);
    if (!cards.length || cards.length > 8) return;
    for (const option of classify(cards, level)) {
      if (preferredKind && option.kind !== preferredKind) continue;
      if (!beats(option, top)) continue;
      moves.set(cards.map((c) => c.id).sort().join(',') + ':' + choiceKey(option),
        { ids: cards.map((c) => c.id), option, choice: choiceKey(option), usesWild: cards.filter((c) => isWild(c, level)).length });
    }
  }
  function assemble(groups, suit = null, kind = null) {
    const chosen = [];
    let remainingWild = wild.slice();
    for (const [rank, count] of groups) {
      const available = natural.filter((c) => c.rank === rank && (!suit || c.suit === suit));
      const take = available.slice(0, count);
      chosen.push(...take);
      const short = count - take.length;
      if (short > remainingWild.length) return;
      chosen.push(...remainingWild.splice(0, short));
    }
    add(chosen, kind);
  }
  for (const c of hand) add([c], 'single');
  for (const rank of RANKS) {
    for (const count of [2,3,4,5,6,7,8]) assemble([[rank, count]]);
  }
  for (const rank of ['SJ','BJ']) {
    const pair = natural.filter((c) => c.rank === rank);
    if (pair.length === 2) add(pair, 'pair');
  }
  const jokers = natural.filter((c) => c.rank === 'SJ' || c.rank === 'BJ');
  if (jokers.length === 4) add(jokers, 'jokerBomb');
  for (const triple of RANKS) for (const pair of RANKS) {
    if (triple !== pair) assemble([[triple,3],[pair,2]], null, 'triplePair');
  }
  const seqRanks = (start, width) => Array.from({ length:width }, (_, i) => start + i).map((v) => v === 1 ? 'A' : RANKS[v - 2]);
  for (const [width, count, kind] of [[5,1,'straight'],[3,2,'threePairs'],[2,3,'twoTriples']]) {
    for (let start = 1; start <= 15 - width; start++) {
      const groups = seqRanks(start, width).map((rank) => [rank, count]);
      assemble(groups, null, kind);
      if (kind === 'straight') for (const suit of SUITS) assemble(groups, suit, 'straightFlush');
    }
  }
  return [...moves.values()];
}

export function aiStep(g, seat) {
  if (g.phase === 'tribute') {
    const choices = tributeChoices(g, seat);
    if (!choices.length) return false;
    // Keep tribute deterministic and legal; among equal cards prefer a low suit.
    tributeCard(g, seat, choices[0].id);
    return true;
  }
  if (g.phase !== 'play' || g.turn !== seat) return false;
  const moves = possibleMoves(g.hands[seat], g.level, g.top?.combination);
  const partnerTop = g.top && g.top.seat % 2 === seat % 2;
  const finishing = moves.filter((m) => m.ids.length === g.hands[seat].length);
  if (partnerTop && !finishing.length) { pass(g, seat); return true; }
  if (!moves.length) { pass(g, seat); return true; }
  moves.sort((a,b) => {
    const score = (m) => {
      const kind = m.option.kind;
      const bomb = kind === 'bomb' || kind === 'straightFlush' || kind === 'jokerBomb';
      const finish = m.ids.length === g.hands[seat].length;
      return (finish ? -10000 : 0) + (bomb ? 100 : 0) - m.ids.length * (g.top ? 2 : 15) + m.option.high + m.usesWild * 5;
    };
    return score(a) - score(b);
  });
  const best = finishing[0] || moves[0];
  play(g, seat, best.ids, best.choice);
  return true;
}
