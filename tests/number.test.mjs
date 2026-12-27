import test from 'node:test';
import assert from 'node:assert/strict';
import number, { score, isSecret, randomSecret, cracks, gains, candidates } from '../js/games/number.js';

const HOST = 'a';
function room(settings = {}, ids = ['a', 'b', 'c']) {
  const rs = { players: ids.map((id) => ({ id, name: id.toUpperCase(), av: '🦊', color: '#333' })), settings: { ...number.defaults(), ...settings }, g: null };
  number.start(rs);
  return rs;
}
const act = (rs, from, type, d = {}, now = 1000) => number.act(rs, { type, from, d: { turn: rs.g.turnNo, ...d }, now, isHost: from === HOST });
const SECRETS = { a: '1234', b: '5678', c: '9012' };
function ready(settings, ids) {
  const rs = room(settings, ids);
  rs.players.forEach((p) => assert.equal(act(rs, p.id, 'pick', { n: SECRETS[p.id] }), true));
  assert.equal(rs.g.phase, 'ask');
  return rs;
}
const view = (rs, me, local = {}) => number.view({ g: rs.g, rs, me, local, isHost: me === HOST, now: () => 1000, player: (id) => rs.players.find((p) => p.id === id), chip: (id) => id });

test('the answer is the number of digits in the same place', () => {
  assert.equal(score('1111', '1234'), 1);
  assert.equal(score('4321', '1234'), 0);
  assert.equal(score('1235', '1234'), 3);
  assert.equal(score('0012', '0012'), 4);
});

test('secret numbers follow the repeats setting', () => {
  assert.equal(isSecret('1123', false), false);
  assert.equal(isSecret('1123', true), true);
  assert.equal(isSecret('0123', false), true);
  for (const bad of ['123', '12345', '12a4', '', 1234, undefined]) assert.equal(isSecret(bad, true), false);
  for (let i = 0; i < 200; i++) { assert.ok(isSecret(randomSecret(false), false)); assert.ok(isSecret(randomSecret(true), true)); }
  const rs = room();
  assert.equal(act(rs, 'a', 'pick', { n: '1123' }), false);
  assert.equal(act(room({ repeats: 'yes' }), 'a', 'pick', { n: '1123' }), true);
});

test('online: one guess gets everybody’s answer at once, and only in turn', () => {
  const rs = ready();
  assert.equal(act(rs, 'b', 'guess', { n: '1111' }), false);
  assert.equal(act(rs, 'a', 'guess', { n: '5555', turn: 9 }), false);
  assert.equal(act(rs, 'a', 'guess', { n: '5555' }), true, 'repeats are fine in a guess');
  assert.deepEqual(rs.g.log[0], { by: 'a', n: '5555', a: { b: 1, c: 0 } });
  assert.equal(rs.g.order[rs.g.turn], 'b');
  assert.match(view(rs, 'c'), /<i class="hit">5<\/i><i class="">5<\/i>/);
});

test('a round goes on until one number is left', () => {
  const rs = ready();
  act(rs, 'a', 'guess', { n: '5678' });
  assert.equal(rs.g.phase, 'ask');
  act(rs, 'b', 'guess', { n: '0000' });
  assert.deepEqual(Object.keys(rs.g.log[1].a).sort(), ['a', 'c'], 'cracked players still guess');
  act(rs, 'c', 'guess', { n: '1234' });
  assert.equal(rs.g.phase, 'over');
  assert.deepEqual(gains(rs.g), { a: 1, b: 0, c: 2 });
  act(rs, HOST, 'again');
  assert.equal(rs.g.phase, 'pick');
  assert.deepEqual(rs.g.scores, { a: 1, b: 0, c: 2 });
  rs.players.forEach((p) => act(rs, p.id, 'pick', { n: SECRETS[p.id] }));
  assert.equal(rs.g.order[0], 'b', 'someone else starts');
});

test('offline: answers are typed by the asker or the person answering, and can be fixed', () => {
  const rs = ready({ mode: 'offline' });
  act(rs, 'a', 'guess', { n: '5555' });
  assert.equal(rs.g.phase, 'answer');
  assert.deepEqual(rs.g.log[0].a, { b: null, c: null });
  assert.equal(act(rs, 'c', 'ans', { row: 0, pid: 'b', k: 1 }), false);
  assert.equal(act(rs, 'a', 'ans', { row: 0, pid: 'b', k: 5 }), false);
  assert.equal(act(rs, 'a', 'ans', { row: 0, pid: 'b', k: 4 }), true);
  assert.equal(act(rs, 'a', 'done'), false, 'still waiting for c');
  assert.equal(act(rs, 'c', 'ans', { row: 0, pid: 'c', k: 0 }), true);
  assert.equal(act(rs, 'a', 'done'), true);
  assert.ok(cracks(rs.g).b);
  act(rs, 'b', 'ans', { row: 0, pid: 'b', k: 1 });
  assert.equal(cracks(rs.g).b, undefined);
});

test('offline: phones do not give answers away, and mark mistakes at the end', () => {
  const rs = ready({ mode: 'offline' });
  act(rs, 'a', 'guess', { n: '5555' });
  assert.doesNotMatch(view(rs, 'a'), /class="hit"/);
  act(rs, 'a', 'ans', { row: 0, pid: 'b', k: 2 });
  act(rs, 'a', 'ans', { row: 0, pid: 'c', k: 0 });
  act(rs, 'a', 'done');
  assert.doesNotMatch(view(rs, 'a'), /⚠️/);
  act(rs, HOST, 'end');
  assert.match(view(rs, 'a'), /⚠️ 1</);
});

test('nobody sees another player’s number before the round ends', () => {
  for (const mode of ['online', 'offline']) {
    const rs = ready({ mode });
    act(rs, 'a', 'guess', { n: '0000' });
    const html = view(rs, 'c').replace(/<button.*?<\/button>/gs, ' ').replace(/<[^>]+>/g, '');
    assert.ok(html.includes('9012'));
    assert.ok(!html.includes('1234') && !html.includes('5678'));
  }
});

test('the host can start without a slow player, who then watches', () => {
  const rs = room();
  act(rs, 'a', 'pick', { n: '1234' });
  assert.equal(act(rs, 'a', 'startNow'), false);
  act(rs, 'b', 'pick', { n: '5678' });
  assert.equal(act(rs, 'a', 'startNow'), true);
  assert.equal(act(rs, 'c', 'guess', { n: '1234' }), false);
  assert.ok(view(rs, 'c'));
  act(rs, 'a', 'guess', { n: '5678' });
  assert.deepEqual(gains(rs.g), { a: 2, b: 0, c: 0 });
});

test('the timer passes the turn on', () => {
  const rs = ready({ turnTime: 30 });
  assert.equal(number.tick(rs, 30000), false);
  assert.equal(number.tick(rs, 31000), true);
  assert.equal(rs.g.order[rs.g.turn], 'b');
});

function withAi(settings) {
  const rs = room(settings, ['a']);
  rs.players.push({ id: 'x', name: 'AI 1', av: '🤖', color: '#333', ai: true });
  rs.g = null;
  number.start(rs);
  act(rs, 'a', 'pick', { n: '1234' });
  return rs;
}

test('the computer locks in its own PIN, waits a moment, and finishes a game by itself', () => {
  for (const mode of ['online', 'offline']) for (const repeats of ['no', 'yes']) {
    const rs = withAi({ mode, repeats, level: 'hard' });
    assert.ok(isSecret(rs.g.secret.x, repeats === 'yes'));
    let now = 1000;
    let turns = 0;
    while (rs.g.phase !== 'over' && turns++ < 60) {
      if (rs.g.order[rs.g.turn] === 'a') act(rs, 'a', 'skip', {}, now);
      assert.equal(number.tick(rs, now + 1000), false);
      now += 4000;
      assert.equal(number.tick(rs, now), true);
      const row = rs.g.log.at(-1);
      if (mode === 'offline') { act(rs, 'a', 'ans', { row: rs.g.log.length - 1, pid: 'a', k: score(row.n, '1234') }); number.tick(rs, now); }
    }
    assert.equal(rs.g.phase, 'over');
    assert.equal(cracks(rs.g).a.by, 'x');
  }
});

test('the computer answers at once offline, and only reasons from the table', () => {
  const rs = withAi({ mode: 'offline' });
  act(rs, 'a', 'guess', { n: '1111' });
  assert.equal(rs.g.log[0].a.x, score('1111', rs.g.secret.x));
  assert.equal(candidates(rs.g, 'a').length, 5040, 'no clues about a yet');
  assert.ok(candidates(rs.g, 'x').includes(rs.g.secret.x));
  act(rs, 'a', 'done');
  rs.g.log.push({ by: 'x', n: '5678', a: { a: 4 } }, { by: 'x', n: '1234', a: { a: 4 } }); // answers that cannot both be true
  assert.equal(candidates(rs.g, 'a').length, 0);
  rs.g.log = [];
  assert.equal(number.tick(rs, 99000), true, 'and it still manages to guess');
});
