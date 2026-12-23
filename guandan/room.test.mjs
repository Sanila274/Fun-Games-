import test from 'node:test';
import assert from 'node:assert/strict';
import guandan from '../js/games/guandan.js';
import { classify, choiceKey } from '../js/games/guandan-engine.js';

const room = () => ({ players: [
  { id: 'human', name: 'Alice', av: '🦊', color: '#f80' },
  { id: 'ai-1', name: 'AI 2', av: '🤖', color: '#48f', ai: true },
  { id: 'ai-2', name: 'AI 3', av: '🤖', color: '#4a5', ai: true },
  { id: 'ai-3', name: 'AI 4', av: '🤖', color: '#f47', ai: true },
] });

test('shared room deals four seats and rejects out-of-turn and AI identities', () => {
  const rs = room();
  guandan.start(rs, { now: 0 });
  assert.deepEqual(rs.g.hands.map((h) => h.length), [27, 27, 27, 27]);
  const view = guandan.view({ rs, g: rs.g, me: 'human', local: {}, chip: (id) => id, player: (id) => rs.players.find((p) => p.id === id) });
  assert.match(view, /gd-seats/);
  assert.match(view, /Your cards/);
  rs.g.turn = 0;
  assert.equal(guandan.act(rs, { type: 'pass', from: 'human', d: {}, now: 1 }), false);
  assert.equal(guandan.act(rs, { type: 'play', from: 'ai-1', d: { ids: [] }, now: 1 }), false);
  const card = rs.g.hands[0][0];
  const choice = choiceKey(classify([card], rs.g.level)[0]);
  const chosenView = guandan.view({ rs, g: rs.g, me: 'human', local: { gdSelected: [card.id] }, chip: (id) => id, player: (id) => rs.players.find((p) => p.id === id) });
  assert.match(chosenView, /data-a="g:play"/);
  assert.match(chosenView, /gd-choice/);
  assert.equal(guandan.act(rs, { type: 'play', from: 'human', d: { ids: [card.id], choice }, now: 1 }), true);
  assert.equal(rs.g.hands[0].length, 26);
});

test('room host can advance an AI turn without a separate server', () => {
  const rs = room();
  guandan.start(rs, { now: 0 });
  rs.g.turn = 1;
  rs.g.aiAt = 0;
  assert.equal(guandan.tick(rs, 1000), true);
  assert.equal(rs.g.history[0].seat, 1);
  assert.equal(rs.g.turn, 2);
});
