import test from 'node:test';
import assert from 'node:assert/strict';
import codenames, { drawWords } from '../js/games/codenames.js';
import { WORDS, EVERYDAY } from '../js/games/codenames-words.js';

const HOST = 'a0';
function room(settings = {}) {
  const players = [];
  for (const team of [0, 1]) for (let i = 0; i < 3; i++) players.push({ id: 'ab'[team] + i, name: 'P' + team + i, av: '🦊', color: '#333', team });
  const rs = { players, settings: { ...codenames.defaults(), ...settings }, g: null };
  codenames.start(rs);
  return rs;
}
const act = (rs, from, type, d = {}, now = 1000) => codenames.act(rs, { type, from, d: { turn: rs.g.turnNo, ...d }, now, isHost: from === HOST });
const spy = (rs, t = rs.g.turn) => rs.g.teams[t].spy;
const agent = (rs, t = rs.g.turn) => rs.g.teams[t].pids.find((p) => p !== rs.g.teams[t].spy);
const find = (rs, k) => rs.g.board.findIndex((c) => c.k === k && !c.open);
function dealt(settings) { const rs = room(settings); assert.equal(act(rs, spy(rs, 0), 'deal'), true); return rs; }
const view = (rs, me, local = {}) => codenames.view({ g: rs.g, rs, me, local, isHost: me === HOST, now: () => 1000, player: (id) => rs.players.find((p) => p.id === id), chip: (id) => id });

test('the word list is massive, unique, and every Chinese character has pinyin', () => {
  assert.ok(WORDS.length >= 3000);
  assert.ok(EVERYDAY < WORDS.length);
  assert.equal(new Set(WORDS.map((w) => w.en.toLowerCase())).size, WORDS.length);
  assert.equal(new Set(WORDS.map((w) => w.zh)).size, WORDS.length);
  for (const w of WORDS) assert.equal(w.py.split(' ').length, [...w.zh].length, `${w.en} ${w.zh} ${w.py}`);
});

test('a deal has 25 different words: 9 for the first team, 8 for the other, 7 civilians, 1 assassin', () => {
  for (let i = 0; i < 50; i++) {
    const { g } = dealt();
    const n = [0, 1, 2, 3].map((k) => g.board.filter((c) => c.k === k).length);
    assert.equal(new Set(g.board.map((c) => c.w)).size, 25);
    assert.equal(n[g.first], 9);
    assert.equal(n[1 - g.first], 8);
    assert.deepEqual(n.slice(2), [7, 1]);
    assert.equal(g.turn, g.first);
  }
});

test('words do not come back for 40 games, and everyday mode stays everyday', () => {
  const rs = room({ words: 'easy' });
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    act(rs, spy(rs, 0), 'deal');
    for (const c of rs.g.board) { assert.ok(!seen.has(c.w)); assert.ok(c.w < EVERYDAY); seen.add(c.w); }
    rs.g.phase = 'over';
    act(rs, HOST, 'again');
  }
  assert.equal(seen.size, 1000);
});

test('a board can still be dealt when every word has been played', () => {
  assert.equal(drawWords(200, Array.from({ length: 200 }, (_, i) => i)).length, 25);
});

test('only the right people can act', () => {
  const rs = dealt();
  const other = 1 - rs.g.turn;
  assert.equal(act(rs, agent(rs), 'clue', { n: 2 }), false);
  assert.equal(act(rs, spy(rs, other), 'clue', { n: 2 }), false);
  assert.equal(act(rs, spy(rs), 'clue', { n: null, text: 'x' }), false, 'needs a number');
  const r2 = dealt();
  assert.equal(act(r2, spy(r2), 'clue', { n: 2, text: 'ocean' }), true);
  const i = find(r2, r2.g.turn);
  assert.equal(act(r2, spy(r2), 'guess', { i }), false);
  assert.equal(act(r2, agent(r2, 1 - r2.g.turn), 'guess', { i }), false);
  assert.equal(act(r2, agent(r2), 'guess', { i, turn: 99 }), false);
  assert.equal(act(r2, agent(r2), 'stop'), false, 'must guess at least once');
  assert.equal(act(r2, agent(r2), 'guess', { i }), true);
  assert.equal(act(r2, agent(r2), 'guess', { i }), false, 'already open');
  assert.equal(act(r2, agent(r2), 'stop'), true);
});

test('right guesses continue up to the number plus one', () => {
  const rs = dealt();
  const t = rs.g.turn;
  act(rs, spy(rs), 'clue', { n: 1 });
  act(rs, agent(rs), 'guess', { i: find(rs, t) });
  assert.equal(rs.g.turn, t);
  act(rs, agent(rs), 'guess', { i: find(rs, t) });
  assert.equal(rs.g.turn, 1 - t);
  assert.equal(rs.g.phase, 'clue');
});

test('a civilian or the other team’s word ends the turn', () => {
  for (const pickKind of [() => 2, (t) => 1 - t]) {
    const rs = dealt();
    const t = rs.g.turn;
    act(rs, spy(rs), 'clue', { n: 3 });
    act(rs, agent(rs), 'guess', { i: find(rs, pickKind(t)) });
    assert.equal(rs.g.turn, 1 - t);
  }
});

test('the assassin loses at once; finding every word wins, even on the other team’s turn', () => {
  const rs = dealt();
  const t = rs.g.turn;
  act(rs, spy(rs), 'clue', { n: 3 });
  act(rs, agent(rs), 'guess', { i: find(rs, 3) });
  assert.equal(rs.g.phase, 'over');
  assert.equal(rs.g.winner, 1 - t);

  const r2 = dealt();
  const u = r2.g.turn;
  act(r2, spy(r2), 'clue', { n: -1 });
  while (r2.g.phase === 'guess') act(r2, agent(r2), 'guess', { i: find(r2, u) });
  assert.equal(r2.g.winner, u);

  const r3 = dealt();
  const w = 1 - r3.g.turn;
  r3.g.board.filter((c) => c.k === w).slice(1).forEach((c) => { c.open = true; });
  act(r3, spy(r3), 'clue', { n: 2 });
  act(r3, agent(r3), 'guess', { i: find(r3, w) });
  assert.equal(r3.g.winner, w);
});

test('a new game keeps the score, moves the spymaster on, and hides the last board', () => {
  const rs = dealt();
  const before = [spy(rs, 0), spy(rs, 1)];
  act(rs, spy(rs), 'clue', { n: 1 });
  act(rs, agent(rs), 'guess', { i: find(rs, 3) });
  act(rs, HOST, 'again');
  assert.equal(rs.g.wins[0] + rs.g.wins[1], 1);
  assert.equal(rs.g.phase, 'setup');
  assert.notEqual(spy(rs, 0), before[0]);
  assert.notEqual(spy(rs, 1), before[1]);
});

test('only spymasters see the colours', () => {
  const rs = dealt();
  const coloured = /cn-cell (red|blue|neutral|assassin)/;
  assert.doesNotMatch(view(rs, agent(rs, 0)), coloured);
  assert.doesNotMatch(view(rs, agent(rs, 1)), coloured);
  assert.match(view(rs, spy(rs, 0)), coloured);
  assert.doesNotMatch(view(rs, spy(rs, 0), { hideMap: true }), coloured);
});

test('the timer ends a guessing turn but only nudges the spymaster', () => {
  const rs = dealt({ turnTime: 60 });
  const t = rs.g.turn;
  assert.equal(codenames.tick(rs, 62000), true);
  assert.equal(rs.g.phase, 'clue');
  assert.equal(codenames.tick(rs, 63000), false);
  act(rs, spy(rs), 'clue', { n: 2 }, 70000);
  assert.equal(codenames.tick(rs, 131000), true);
  assert.equal(rs.g.turn, 1 - t);
});

test('everyone sees the matching card laid over a guessed word', () => {
  ['red', 'blue', 'neutral', 'assassin'].forEach((name, k) => {
    const rs = dealt();
    act(rs, spy(rs), 'clue', { n: 3 });
    act(rs, agent(rs), 'guess', { i: find(rs, k) });
    for (const p of rs.players) {
      const html = view(rs, p.id);
      assert.equal(html.match(/cn-card/g).length, 1);
      assert.match(html, new RegExp(`cn-card ${name}`));
    }
  });
});
