// Shared rules for the online two-player game. The room host applies moves.
export const STARTING_VALUES = [0, 2, 4, 5, 6, 8, 10];
export const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
export const CONTEXTS = [
  { title: "Coffee flavor", options: ["Starbucks", "Luckin"], yAxis: "Coffee quality" },
  { title: "Cancer incidence", options: ["Coffee drinkers", "Tea drinkers"], yAxis: "Cancer incidence" },
  { title: "Handsomeness of men", options: ["San Francisco", "New York"], yAxis: "Handsomeness" },
  { title: "Productivity", options: ["Early risers", "Night owls"], yAxis: "Tasks completed" },
  { title: "Dog happiness", options: ["Hikers", "Couch potatoes"], yAxis: "Tail-wag intensity" },
  { title: "Pizza satisfaction", options: ["Folded slices", "Flat slices"], yAxis: "Delight rating" },
  { title: "Plant growth", options: ["Classical music", "Heavy metal"], yAxis: "Leaf growth" },
  { title: "Meeting efficiency", options: ["Standing meetings", "Seated meetings"], yAxis: "Decisions per minute" },
  { title: "Detective skill", options: ["Cat owners", "Dog owners"], yAxis: "Mysteries solved" },
  { title: "Memory", options: ["Paper planners", "Phone calendars"], yAxis: "Details recalled" },
  { title: "Karaoke confidence", options: ["Shower singers", "Car singers"], yAxis: "Power-ballad confidence" },
  { title: "Sandwich quality", options: ["Diagonal cutters", "Rectangle cutters"], yAxis: "Sandwich excellence" },
  { title: "Trivia performance", options: ["Team names with puns", "Team names without puns"], yAxis: "Questions answered" },
  { title: "Sleep quality", options: ["Sock wearers", "Barefoot sleepers"], yAxis: "Restfulness" },
  { title: "Cookie crispness", options: ["Chilled dough", "Room-temperature dough"], yAxis: "Crunch score" },
  { title: "Navigation", options: ["Window-seat travelers", "Aisle-seat travelers"], yAxis: "Wrong turns avoided" },
  { title: "Desk focus", options: ["Plant owners", "Desk-lamp enthusiasts"], yAxis: "Focus score" },
  { title: "Pancake fluffiness", options: ["Whisk mixers", "Fork mixers"], yAxis: "Fluff height" },
  { title: "Typing speed", options: ["Mechanical-keyboard users", "Laptop-keyboard users"], yAxis: "Words per minute" },
  { title: "Movie enjoyment", options: ["Popcorn sharers", "Popcorn hoarders"], yAxis: "Enjoyment rating" },
  { title: "Morning cheer", options: ["Tea drinkers", "Hot-chocolate drinkers"], yAxis: "Cheerfulness" },
  { title: "Puzzle completion", options: ["Edge-first puzzlers", "Color-first puzzlers"], yAxis: "Pieces placed" },
  { title: "Beach relaxation", options: ["Book readers", "Sandcastle builders"], yAxis: "Relaxation score" },
];
export const CARD_COUNTS = { rounding: 15, contaminated: 5, outlier: 5, swap: 5, audit: 5, copy: 3, challenge: 3, decrease: 1 };
const copyBlocked = new Set(['challenge', 'decrease']);
const roll = () => Math.floor(Math.random() * 11);
const shuffle = (cards) => {
  const a = [...cards];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const deck = () => shuffle(Object.entries(CARD_COUNTS).flatMap(([type, count]) => Array(count).fill(type)));
const bad = (message) => { throw Object.assign(new Error(message), { status: 400 }); };
const board = (g) => ({ samples: structuredClone(g.samples), threshold: g.threshold });
const draw = (g, seat) => { if (g.decks[seat].length) g.hands[seat].push(g.decks[seat].pop()); };

export function newGame(contextIndex = Math.floor(Math.random() * CONTEXTS.length)) {
  let a = roll(), b = roll();
  while (a === b) { a = roll(); b = roll(); }
  const first = a > b ? 0 : 1;
  const g = { context: CONTEXTS[contextIndex], redPlayer: first, current: first,
    samples: { red: [...STARTING_VALUES], blue: [...STARTING_VALUES] }, threshold: 4,
    decks: [deck(), deck()], hands: [[], []], history: [], moves: [], lastMove: [], result: null, dieResult: null };
  for (let i = 0; i < 5; i++) { draw(g, 0); draw(g, 1); }
  return g;
}

function qualifying(sorted, color, threshold) {
  const chosen = sorted.slice(0, threshold);
  return chosen.length === threshold && chosen.every((s) => s.color === color) &&
    (threshold === sorted.length || chosen.at(-1).value !== sorted[threshold].value) ? chosen : [];
}
function evaluate(g, effect, actor) {
  const high = ['red', 'blue'].flatMap((color) => g.samples[color].map((value, index) => ({ color, value, index }))).sort((a, b) => b.value - a.value);
  const low = [...high].reverse();
  const evidence = new Map();
  for (const color of ['red', 'blue']) {
    const samples = [...qualifying(high, color, g.threshold), ...qualifying(low, color === 'red' ? 'blue' : 'red', g.threshold)];
    if (samples.length) evidence.set(color, samples);
  }
  if (evidence.size === 1) {
    const color = [...evidence.keys()][0], other = color === 'red' ? 'blue' : 'red';
    g.result = { type: 'win', seat: color === 'red' ? g.redPlayer : 1 - g.redPlayer, color,
      finding: `${g.context.title} of ${g.context.options[color === 'red' ? 0 : 1]} is greater than ${g.context.options[other === 'red' ? 0 : 1]}.`,
      highlighted: evidence.get(color) };
  } else if (evidence.size > 1) {
    g.result = effect === 'decrease' ? { type: 'win', seat: actor, highlighted: [...evidence.values()].flat(), finding: 'The reduced significance threshold produced a significant result.' } : { type: 'null' };
  } else if (g.decks.every((d) => !d.length) && g.hands.every((h) => !h.length)) g.result = { type: 'null' };
}

export function play(g, seat, move) {
  if (g.result || seat !== g.current) bad('Wait for your turn');
  const index = move.cardIndex;
  if (!Number.isInteger(index) || index < 0 || index >= g.hands[seat].length) bad('Card is not in your hand');
  const type = g.hands[seat][index];
  const previous = [...g.history].reverse().find((h) => h.player !== seat);
  if (type === 'copy' && (!previous || copyBlocked.has(previous.effect))) bad('No opponent action to copy');
  if (type === 'challenge' && (!previous || previous.effect === 'decrease')) bad('No opponent action to challenge');
  const effect = type === 'copy' ? previous.effect : type;
  const target = move.target;
  const needsSample = ['rounding', 'contaminated', 'outlier', 'audit'].includes(effect);
  if (needsSample && (!target || !['red', 'blue'].includes(target.color) || !Number.isInteger(target.index) || target.index < 0 || target.index > 6)) bad('Choose a sample');
  if (effect === 'swap' && (!target || !Number.isInteger(target.index) || target.index < 0 || target.index > 6)) bad('Choose a column');
  if (effect === 'rounding' && (![-1, 1].includes(target.delta) || g.samples[target.color][target.index] + target.delta < 0 || g.samples[target.color][target.index] + target.delta > 10)) bad('Sample must stay between 0 and 10');
  if (effect === 'decrease' && g.threshold <= 2) bad('Significance cannot go below 2');
  const before = board(g);
  g.dieResult = null;
  if (effect === 'rounding') g.samples[target.color][target.index] += target.delta;
  if (effect === 'contaminated') g.samples[target.color][target.index] = 5;
  if (effect === 'outlier') { g.samples[target.color][target.index] = roll(); g.dieResult = `Outlier-removal die roll: ${g.samples[target.color][target.index]}`; }
  if (effect === 'audit') g.samples[target.color][target.index] = STARTING_VALUES[target.index];
  if (effect === 'swap') [g.samples.red[target.index], g.samples.blue[target.index]] = [g.samples.blue[target.index], g.samples.red[target.index]];
  if (effect === 'decrease') g.threshold--;
  if (effect === 'challenge') { g.samples = structuredClone(previous.before.samples); g.threshold = previous.before.threshold; }
  g.hands[seat].splice(index, 1);
  draw(g, seat);
  g.history.push({ player: seat, type, effect, before });
  g.lastMove = ['red', 'blue'].flatMap((color) => g.samples[color].map((to, sampleIndex) => {
    const from = before.samples[color][sampleIndex];
    return to === from ? [] : [{ color, index: sampleIndex, from, to, direction: to > from ? 'up' : 'down' }];
  }));
  g.moves.unshift({ seat, type, effect, target, dieResult: g.dieResult });
  evaluate(g, effect, seat);
  if (!g.result) g.current = 1 - seat;
  return g;
}

