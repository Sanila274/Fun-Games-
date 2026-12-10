import test from 'node:test';
import assert from 'node:assert/strict';
import { vocabulary } from '../vocabulary.js';
import { studyDefaults, studyPool, createStudy, validateStudy, revealStudy, markStudy, speakStudy } from '../study.js';

test('study includes every base and expansion word at its selected difficulty, deduplicated', () => {
 for (const levels of [['easy'], ['medium'], ['hard'], ['easy', 'hard'], ['easy', 'medium', 'hard']]) {
  const expected = new Set(levels.flatMap(level => vocabulary[level].flatMap(pair => pair.words.map(w => `${w.en.toLowerCase()}|${w.zh}`))));
  const pool = studyPool(levels);
  assert.equal(pool.length, expected.size);
  assert.deepEqual(new Set(pool.map(w => `${w.en.toLowerCase()}|${w.zh}`)), expected);
  assert.ok(pool.every(w => w.en && w.zh && w.pinyin));
 }
});
test('requires at least one level and an integer count above one, with no pool-size limit', () => {
 for (const count of [0, 1, -2, 2.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) assert.throws(() => validateStudy({...studyDefaults, count}), /studyErrorCount/);
 assert.throws(() => validateStudy({...studyDefaults, levels: []}), /studyErrorLevels/);
 assert.throws(() => validateStudy({...studyDefaults, levels: ['invalid']}), /studyErrorLevels/);
 for (const count of [2, 20, 100000]) validateStudy({...studyDefaults, count});
 assert.equal(createStudy(studyDefaults).settings.count, 20);
});
test('answers must be revealed before scoring, and completion is exact', () => {
 const game = createStudy({...studyDefaults, language: 'zh', count: 2, sound: false});
 assert.equal(markStudy(game, true), false);
 assert.equal(revealStudy(game), true);
 assert.equal(revealStudy(game), false);
 markStudy(game, true);
 assert.equal(game.phase, 'prompt');
 revealStudy(game); markStudy(game, false);
 assert.equal(game.phase, 'finished'); assert.equal(game.correct, 1);
 assert.deepEqual(game.history.map(h => h.correct), [true, false]);
 assert.equal(markStudy(game, true), false);
 assert.equal(revealStudy(game), false);
});
test('each pool is exhausted before repeats and reshuffling avoids a consecutive duplicate', () => {
 const size = studyPool(['easy']).length;
 const game = createStudy({...studyDefaults, levels: ['easy'], count: size + 2}, () => 0.5);
 const seen = new Set();
 for (let i = 0; i < size; i++) { seen.add(game.deck[game.cursor].en); revealStudy(game); markStudy(game, true, () => 0.5); }
 assert.equal(seen.size, size);
 assert.notDeepEqual(game.history.at(-1).word, game.deck[game.cursor]);
 assert.equal(game.phase, 'prompt');
});
test('speech uses actual word text and appropriate language, cancels queued speech and handles unavailable audio', () => {
 const spoken = []; let canceled = 0, errors = 0;
 const host = {SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } }, speechSynthesis: {cancel() { canceled++; }, getVoices() { return [{lang: 'en-US'}, {lang: 'zh-CN'}]; }, speak(u) { spoken.push(u); }}};
 const word = {en: 'cat', zh: '猫', pinyin: 'māo'};
 speakStudy(word, 'en', () => errors++, host); speakStudy(word, 'zh', () => errors++, host);
 assert.deepEqual(spoken.map(u => [u.text, u.lang, u.voice.lang]), [['cat', 'en-US', 'en-US'], ['猫', 'zh-CN', 'zh-CN']]);
 assert.equal(canceled, 2);
 spoken[0].onerror({error: 'interrupted'}); assert.equal(errors, 0);
 spoken[1].onerror({error: 'language-unavailable'}); assert.equal(errors, 1);
 speakStudy(word, 'en', () => errors++, {}); assert.equal(errors, 2);
});
