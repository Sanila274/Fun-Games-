import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, classify, beats, choiceKey, newMatch, play, pass, deal, tributeChoices, tributeCard, finishTribute } from './engine.mjs';
import { aiStep, possibleMoves } from './ai.mjs';

const cards = deck();
const pick = (rank, suit = '♠', copy = 0) => {
  const c = cards.find((x) => x.rank === rank && x.suit === suit && x.id.startsWith(copy + '-'));
  assert.ok(c, rank + suit);
  return c;
};
const kind = (hand, level = '2', name) => classify(hand, level).find((o) => o.kind === name);
const combo = (g, seat, hand, name) => play(g, seat, hand.map((c) => c.id), choiceKey(kind(hand, g.level, name)));

test('deck has 108 distinct cards and 27 can be dealt to each player', () => {
  assert.equal(cards.length, 108);
  assert.equal(new Set(cards.map((c) => c.id)).size, 108);
  const g = newMatch(); deal(g);
  assert.deepEqual(g.hands.map((h) => h.length), [27,27,27,27]);
  assert.equal(new Set(g.hands.flat().map((c) => c.id)).size, 108);
});

test('classifies ordinary hands and handles low and high ace sequences', () => {
  assert.ok(kind([pick('3')], '2', 'single'));
  assert.ok(kind([pick('3'),pick('3','♥')], '2', 'pair'));
  assert.ok(kind([pick('3'),pick('3','♥'),pick('3','♣')], '2', 'triple'));
  assert.ok(kind(['3','4','5','6','7'].map((r) => pick(r)), '2', 'straightFlush'));
  assert.ok(kind(['A','2','3','4','5'].map((r) => pick(r)), '6', 'straightFlush'));
  assert.ok(kind(['10','J','Q','K','A'].map((r) => pick(r)), '6', 'straightFlush'));
  assert.ok(kind([pick('3'),pick('3','♥'),pick('4'),pick('4','♥'),pick('5'),pick('5','♥')], '2', 'threePairs'));
  assert.ok(kind([pick('3'),pick('3','♥'),pick('3','♣'),pick('4'),pick('4','♥'),pick('4','♣')], '2', 'twoTriples'));
  assert.ok(kind([pick('3'),pick('3','♥'),pick('3','♣'),pick('4'),pick('4','♥')], '2', 'triplePair'));
  assert.equal(classify(['J','Q','K','A','2'].map((r) => pick(r)), '6').some((o) => o.kind === 'straight'), false);
});

test('wild heart level cards can complete a hand but cannot replace jokers', () => {
  const wild = pick('7','♥');
  assert.ok(kind([pick('3'),pick('3','♣'),wild], '7', 'triple'));
  assert.ok(kind([pick('3'),pick('4'),pick('5'),pick('6'),wild], '7', 'straightFlush'));
  assert.equal(kind([pick('BJ',''),pick('BJ','',1),wild,wild], '7', 'jokerBomb'), undefined);
  assert.ok(kind([pick('7','♥'),pick('7','♥',1),pick('3'),pick('3','♣')], '7', 'bomb'));
});

test('bomb and straight-flush override order', () => {
  const four = kind([pick('3'),pick('3','♥'),pick('3','♣'),pick('3','♦')], '2', 'bomb');
  const five = kind([pick('4'),pick('4','♥'),pick('4','♣'),pick('4','♦'),pick('4','♠',1)], '2', 'bomb');
  const six = kind([pick('5'),pick('5','♥'),pick('5','♣'),pick('5','♦'),pick('5','♠',1),pick('5','♥',1)], '2', 'bomb');
  const flush = kind(['6','7','8','9','10'].map((r) => pick(r)), '2', 'straightFlush');
  const jokers = kind([pick('SJ',''),pick('SJ','',1),pick('BJ',''),pick('BJ','',1)], '2', 'jokerBomb');
  assert.ok(beats(five, four));
  assert.ok(beats(flush, five));
  assert.ok(beats(six, flush));
  assert.ok(beats(jokers, six));
  assert.equal(beats(four, flush), false);
});

test('turns, passes, partner lead, finish and promotion', () => {
  const g = newMatch();
  g.phase = 'play'; g.turn = 0;
  g.hands = [[pick('3')],[pick('4')],[pick('5')],[pick('6')]];
  combo(g, 0, g.hands[0], 'single');
  assert.deepEqual(g.finish, [0]);
  pass(g, 1); pass(g, 2); pass(g, 3);
  assert.equal(g.turn, 2);
  assert.equal(g.top, null);
  combo(g, 2, g.hands[2], 'single');
  assert.equal(g.phase, 'result');
  assert.deepEqual(g.finish.slice(0,2), [0,2]);
  assert.equal(g.levels[0], '5');
  assert.throws(() => pass(g, 1), /Wait for your turn/);
});

test('A level requires the first finisher and partner in the top three', () => {
  const win = newMatch();
  win.phase = 'play'; win.level = 'A'; win.levels[0] = 'A'; win.turn = 0;
  win.hands = [[pick('3')],[pick('4')],[pick('5')],[pick('6')]];
  combo(win, 0, win.hands[0], 'single');
  pass(win, 1); pass(win, 2); pass(win, 3);
  combo(win, 2, win.hands[2], 'single');
  assert.equal(win.phase, 'matchOver');
  assert.equal(win.winner, 0);

  const retry = newMatch();
  retry.phase = 'play'; retry.level = 'A'; retry.levels[0] = 'A'; retry.turn = 0;
  retry.hands = [[pick('3')],[pick('4')],[pick('5')],[pick('6')]];
  combo(retry, 0, retry.hands[0], 'single');
  combo(retry, 1, retry.hands[1], 'single');
  pass(retry, 2);
  combo(retry, 3, retry.hands[3], 'single');
  assert.equal(retry.phase, 'result');
  assert.equal(retry.winner, null);
});

test('tribute transfers actual cards and returns to a playable deal', () => {
  const g = newMatch();
  g.phase = 'result';
  g.pendingTribute = { winner: 0, donors: [3], recipients: [0] };
  deal(g);
  assert.equal(g.phase, 'tribute');
  const options = tributeChoices(g, 3);
  assert.ok(options.length);
  const given = options[0];
  tributeCard(g, 3, given.id);
  assert.ok(g.hands[0].some((c) => c.id === given.id));
  const returned = tributeChoices(g, 0)[0];
  tributeCard(g, 0, returned.id);
  assert.equal(g.phase, 'tributeDone');
  assert.deepEqual(g.hands.map((h) => h.length), [27,27,27,27]);
  finishTribute(g);
  assert.equal(g.phase, 'play');
  assert.equal(g.turn, 3);
});

test('AI sees only its hand and the table, and can complete a deal', () => {
  const g = newMatch(); deal(g);
  assert.ok(possibleMoves(g.hands[0], g.level).length);
  for (let moves = 0; moves < 300 && g.phase === 'play'; moves++) {
    assert.ok(aiStep(g, g.turn), 'AI should act on its turn');
  }
  assert.equal(g.phase, 'result');
  assert.equal(g.finish.length, 4);
  assert.equal(g.promotion.steps >= 1 && g.promotion.steps <= 3, true);
});
