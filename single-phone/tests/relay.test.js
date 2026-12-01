import test from 'node:test';
import assert from 'node:assert/strict';
import { relayDefaults, validateRelay, createRelay, relayTurn, revealRelay, hideRelay, beginRelayGuess, markRelay, nextRelayWord } from '../relay.js';
import { threePools } from '../three-round.js';

const guess = g => { assert.equal(revealRelay(g), true); assert.equal(beginRelayGuess(g), true); };
test('Clue Relay validates settings and balances every supported player count', () => {
 for (const players of [3, 31, 4.5, '4']) assert.throws(() => validateRelay({...relayDefaults, players}));
 for (const rounds of [0, 11, 1.5]) assert.throws(() => validateRelay({...relayDefaults, rounds}));
 for (const attempts of [0, 3, 12, '6']) assert.throws(() => validateRelay({...relayDefaults, attempts}));
 for (const update of [{difficulty:'invalid'}, {language:'invalid'}]) assert.throws(() => validateRelay({...relayDefaults, ...update}));
 for (let players = 4; players <= 30; players++) {
  const g = createRelay({...relayDefaults, players});
  assert.equal(g.teams.flat().length, players);
  assert.equal(new Set(g.teams.flat()).size, players);
  assert.ok(g.teams.every(t => t.length >= 2));
  assert.ok(Math.abs(g.teams[0].length - g.teams[1].length) <= 1);
 }
});
test('decks use unique bilingual words from exactly the selected difficulty', () => {
 for (const difficulty of ['easy','medium','hard']) for (const language of ['en','zh','both']) {
  const g = createRelay({...relayDefaults, rounds:10, difficulty, language});
  assert.equal(g.deck.length,20); assert.equal(new Set(g.deck).size,20);
  for (const w of g.deck) { assert.ok(threePools[difficulty].includes(w)); assert.ok(w.en && w.zh && w.pinyin); }
 }
});
test('handoff and privacy gates reject scoring until the word has been hidden for guessing', () => {
 const g = createRelay(); assert.equal(markRelay(g,true),false);
 revealRelay(g); assert.equal(markRelay(g,true),false); assert.equal(hideRelay(g),true);
 assert.equal(g.phase,'ready'); assert.equal(beginRelayGuess(g),false);
 guess(g); assert.equal(markRelay(g,'true'),false); assert.equal(markRelay(g,true),true);
 assert.equal(markRelay(g,true),false); assert.deepEqual(g.scores,[1,0]);
});
test('misses alternate teams on the same word and preserve each clue-giver until the next word', () => {
 const g = createRelay({...relayDefaults,players:7,attempts:6}); const first = relayTurn(g).word;
 const givers = new Map();
 for(let i=0;i<6;i++) {
  const turn = relayTurn(g); assert.equal(turn.team,i%2); assert.equal(turn.word,first);
  if(givers.has(turn.team)) assert.equal(turn.giver,givers.get(turn.team)); else givers.set(turn.team,turn.giver);
  guess(g); markRelay(g,false);
 }
 assert.equal(g.phase,'wordEnd'); assert.deepEqual(g.scores,[0,0]); assert.equal(g.history[0].team,null);
 assert.equal(g.history[0].attempts,6); nextRelayWord(g);
 assert.equal(relayTurn(g).team,1); assert.notEqual(relayTurn(g).giver,givers.get(1)); assert.notEqual(relayTurn(g).word,first);
});
test('both teams start equally, scoring is final, and replay resets the match', () => {
 const g = createRelay({...relayDefaults,rounds:2});const starters=[];
 for(let i=0;i<4;i++) {
  starters.push(relayTurn(g).team); guess(g); markRelay(g,true);
  assert.equal(nextRelayWord(g),true);
 }
 assert.deepEqual(starters,[0,1,0,1]);assert.deepEqual(g.scores,[2,2]);assert.equal(g.phase,'finished');
 assert.equal(nextRelayWord(g),false);assert.equal(markRelay(g,true),false);assert.equal(revealRelay(g),false);
 const replay=createRelay(g.settings);assert.deepEqual(replay.settings,g.settings);assert.deepEqual(replay.scores,[0,0]);assert.equal(replay.history.length,0);
});
test('a later successful guess awards the active team and ends the word early', () => {
 const g=createRelay();guess(g);markRelay(g,false);guess(g);markRelay(g,true);
 assert.deepEqual(g.scores,[0,1]);assert.equal(g.phase,'wordEnd');assert.equal(g.history[0].attempts,2);
});
