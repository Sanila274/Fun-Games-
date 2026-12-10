import { vocabulary } from './vocabulary.js';

export const studyLevels = ['easy', 'medium', 'hard'];
export const studyDefaults = { language: 'en', levels: [...studyLevels], count: 20, sound: true };
const key = word => `${word.en.toLowerCase()}|${word.zh}`;
export function studyPool(levels) {
 const words = new Map();
 for (const level of levels) for (const pair of vocabulary[level]) for (const word of pair.words) words.set(key(word), word);
 return [...words.values()];
}
export function validateStudy(settings) {
 if (!Array.isArray(settings.levels) || !settings.levels.length || settings.levels.some(level => !studyLevels.includes(level))) throw new Error('studyErrorLevels');
 if (!Number.isSafeInteger(settings.count) || settings.count < 2) throw new Error('studyErrorCount');
 if (!['en', 'zh'].includes(settings.language) || typeof settings.sound !== 'boolean') throw new Error('errorSettings');
}
function refill(game, random = Math.random) {
 const last = game.deck?.[game.cursor];
 game.deck = studyPool(game.settings.levels);
 for (let i = game.deck.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [game.deck[i], game.deck[j]] = [game.deck[j], game.deck[i]];
 }
 if (last && key(last) === key(game.deck[0])) [game.deck[0], game.deck[1]] = [game.deck[1], game.deck[0]];
 game.cursor = 0;
}
export function createStudy(settings, random = Math.random) {
 validateStudy(settings);
 const game = { settings: {...settings, levels: [...settings.levels]}, phase: 'prompt', index: 0, correct: 0, history: [] };
 refill(game, random);
 return game;
}
export function revealStudy(game) {
 if (game.phase !== 'prompt') return false;
 game.phase = 'answer';
 return true;
}
export function markStudy(game, correct, random = Math.random) {
 if (game.phase !== 'answer') return false;
 game.history.push({word: game.deck[game.cursor], correct: Boolean(correct)});
 if (correct) game.correct++;
 game.index++;
 if (game.index === game.settings.count) game.phase = 'finished';
 else {
  game.phase = 'prompt';
  if (game.cursor + 1 === game.deck.length) refill(game, random);
  else game.cursor++;
 }
 return true;
}

// Explicit language tags keep speech independent of the interface language.
export function speakStudy(word, language, onError = () => {}, host = globalThis) {
 const synth = host.speechSynthesis;
 if (!synth || !host.SpeechSynthesisUtterance) { onError(); return; }
 synth.cancel();
 const utterance = new host.SpeechSynthesisUtterance(word[language]);
 utterance.lang = language === 'zh' ? 'zh-CN' : 'en-US';
 const voices = synth.getVoices();
 const voice = voices.find(v => v.lang.toLowerCase() === utterance.lang.toLowerCase()) || voices.find(v => language === 'zh' ? /^(zh(-|_)|cmn)/i.test(v.lang) && !/hk|tw|yue/i.test(v.lang) : /^en(-|_)/i.test(v.lang));
 if (voice) utterance.voice = voice;
 utterance.onerror = event => { if (!['canceled', 'interrupted'].includes(event.error)) onError(); };
 synth.speak(utterance);
}
