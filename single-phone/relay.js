import { threePools } from './three-round.js';

export const relayDefaults = { players: 4, difficulty: 'easy', language: 'both', rounds: 3, attempts: 6 };
export function validateRelay(s) {
 if (!Number.isInteger(s.players) || s.players < 4 || s.players > 30) throw new Error('relayErrorPlayers');
 if (!Number.isInteger(s.rounds) || s.rounds < 1 || s.rounds > 10) throw new Error('relayErrorRounds');
 if (!Number.isInteger(s.attempts) || s.attempts < 2 || s.attempts > 10 || s.attempts % 2) throw new Error('relayErrorAttempts');
 if (!['easy', 'medium', 'hard'].includes(s.difficulty) || !['en', 'zh', 'both'].includes(s.language)) throw new Error('errorSettings');
 return s;
}
export function createRelay(settings = relayDefaults, random = Math.random) {
 validateRelay(settings);
 const deck = [...threePools[settings.difficulty]];
 for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
 return { settings: {...settings}, teams: [0, 1].map(team => Array.from({length: settings.players}, (_, i) => i + 1).filter(n => (n - 1) % 2 === team)),
  deck: deck.slice(0, settings.rounds * 2), scores: [0, 0], index: 0, attempt: 0, phase: 'ready', history: [] };
}
export function relayTurn(g) {
 const team = (g.index + g.attempt) % 2;
 return { team, giver: g.teams[team][g.index % g.teams[team].length], word: g.deck[g.index] };
}
export function revealRelay(g) { if (g.phase !== 'ready') return false; g.phase = 'secret'; return true; }
export function hideRelay(g) { if (g.phase !== 'secret') return false; g.phase = 'ready'; return true; }
export function beginRelayGuess(g) { if (g.phase !== 'secret') return false; g.phase = 'guess'; return true; }
export function markRelay(g, correct) {
 if (g.phase !== 'guess' || typeof correct !== 'boolean') return false;
 const {team, word} = relayTurn(g);
 g.attempt++;
 if (correct) g.scores[team]++;
 if (correct || g.attempt === g.settings.attempts) {
  g.history.push({word, team: correct ? team : null, attempts: g.attempt});
  g.phase = 'wordEnd';
 } else g.phase = 'ready';
 return true;
}
export function nextRelayWord(g) {
 if (g.phase !== 'wordEnd') return false;
 if (g.index + 1 === g.deck.length) { g.phase = 'finished'; return true; }
 g.index++; g.attempt = 0; g.phase = 'ready'; return true;
}
