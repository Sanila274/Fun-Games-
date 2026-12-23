import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, play } from '../js/games/phacking-engine.js';

test('each player starts with five cards from a separate 42-card deck', () => {
  const game = newGame(0);
  assert.deepEqual(game.hands.map((h) => h.length), [5, 5]);
  assert.deepEqual(game.decks.map((d) => d.length), [37, 37]);
});

test('wrong seat and illegal moves cannot change the game', () => {
  const game = newGame(0), seat = game.current;
  const before = structuredClone(game);
  assert.throws(() => play(game, 1 - seat, { cardIndex: 0 }), /turn/);
  assert.deepEqual(game, before);
  assert.throws(() => play(game, seat, { cardIndex: -1 }), /Card/);
  assert.deepEqual(game, before);
});

test('a played card moves a sample, draws a replacement and passes the turn', () => {
  const game = newGame(0), seat = game.current;
  game.hands[seat][0] = 'rounding';
  const priorDeck = game.decks[seat].length;
  play(game, seat, { cardIndex: 0, target: { color: 'red', index: 0, delta: 1 } });
  assert.equal(game.samples.red[0], 1);
  assert.equal(game.hands[seat].length, 5);
  assert.equal(game.decks[seat].length, priorDeck - 1);
  assert.equal(game.current, 1 - seat);
  assert.throws(() => play(game, seat, { cardIndex: 0 }), /turn/);
});

test('out-of-range targets and unsupported challenge are rejected', () => {
  const game = newGame(0), seat = game.current;
  game.hands[seat][0] = 'rounding';
  assert.throws(() => play(game, seat, { cardIndex: 0, target: { color: 'red', index: 0, delta: -1 } }), /between/);
  game.hands[seat][0] = 'challenge';
  assert.throws(() => play(game, seat, { cardIndex: 0 }), /opponent action/);
});
