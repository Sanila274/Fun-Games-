import test from 'node:test';
import assert from 'node:assert/strict';
import phacking from '../js/games/phacking.js';

test('room game starts for two players, accepts only the current player, and renders the board', () => {
  const rs = { players: [{ id: 'a', name: 'Alice', av: '🦊', color: '#f33' }, { id: 'b', name: 'Bob', av: '🐼', color: '#33f' }], settings: { players: 2 } };
  phacking.start(rs);
  const first = rs.g.current;
  const view = phacking.view({ g: rs.g, me: rs.g.pids[first], local: {}, chip: (id) => id, isHost: true });
  assert.match(view, /ph-board/);
  assert.match(view, /ph-hand/);
  assert.equal(phacking.act(rs, { type: 'play', from: rs.g.pids[1 - first], d: { cardIndex: 0 } }), false);
  rs.g.hands[first][0] = 'rounding';
  assert.equal(phacking.act(rs, { type: 'play', from: rs.g.pids[first], d: { cardIndex: 0, target: { color: 'red', index: 0, delta: 1 } } }), true);
  assert.equal(rs.g.current, 1 - first);
  assert.equal(rs.g.samples.red[0], 1);
});
