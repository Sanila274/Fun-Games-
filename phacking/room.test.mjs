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

test('the game names both researchers and their opposing theories', () => {
  const rs = { players: [{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }] };
  phacking.start(rs);
  rs.g.context = { title: 'Coffee flavor', options: ['Starbucks', 'Luckin'], yAxis: 'Coffee quality' };
  const render = (me) => phacking.view({ g: rs.g, me, local: {}, chip: (id) => id, isHost: false });
  rs.g.redPlayer = 0;
  assert.match(render('a'), /Red researcher: a[\s\S]*?Starbucks &gt; Luckin/);
  assert.match(render('a'), /Blue researcher: b[\s\S]*?Luckin &gt; Starbucks/);
  rs.g.redPlayer = 1;
  assert.match(render('a'), /Red researcher: b[\s\S]*?Starbucks &gt; Luckin/);
  assert.match(render('a'), /Blue researcher: a[\s\S]*?Luckin &gt; Starbucks/);
});

test('card help is available from Your cards, including while waiting', () => {
  const rs = { players: [{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }] };
  phacking.start(rs);
  rs.g.current = 1;
  const view = phacking.view({ g: rs.g, me: 'a', local: { phHelp: true }, chip: (id) => id, isHost: false });
  assert.match(view, /Your cards/);
  assert.match(view, /data-l="phHelp"/);
  assert.match(view, /aria-expanded="true"/);
  assert.match(view, /Move one sample up or down by 1/);
  assert.match(view, /Lower the significance level by 1/);
});
