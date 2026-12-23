// Code Names: the word pool, built from every list on the site plus codenames-words.mjs.
import { words as stickerWords } from './sticker.mjs';
import { everyday, tricky, skip } from './codenames-words.mjs';
import { vocabulary } from '../../single-phone/vocabulary.js';
import { threePools } from '../../single-phone/three-round.js';

const list = (s) => new Set(s.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean));
const HAN_ONLY = /^\p{Script=Han}+$/u;
// "washing hands", "making the bed": things you act out, not things you can link a clue to
const ACTION = /^(washing|drying|cutting|slicing|stirring|pouring|shaking|sitting|standing|lying|turning|looking|tasting|counting|brushing|waking|eating|drinking|hard|playing)\s(?!cards|machine|powder)/i;

export function fits(en, zh) {
  const parts = en.split(/[ -]/);
  return en.length <= 14 && parts.length <= 2 && parts.every((x) => x.length <= 12) && !/[()]/.test(en)
    && HAN_ONLY.test(zh) && [...zh].length <= 4 && !zh.endsWith('的');
}

/** All words: [{ en, zh, py?, hard? }], no repeated English or Chinese. */
export function buildWords() {
  const skipped = list(skip);
  const wanted = list(tricky);
  const en = new Set();
  const zh = new Set();
  const out = [];
  const dropped = [];
  const add = (w, hard, own) => {
    const key = w.en.toLowerCase();
    if (en.has(key) || zh.has(w.zh)) { if (own) dropped.push(`repeat: ${w.en}|${w.zh}`); return; }
    if (!fits(w.en, w.zh) || ACTION.test(w.en) || skipped.has(key)) { if (own) dropped.push(`does not fit: ${w.en}|${w.zh}`); return; }
    en.add(key);
    zh.add(w.zh);
    out.push({ en: w.en, zh: w.zh, ...(w.py || w.pinyin ? { py: w.py || w.pinyin } : {}), ...(hard ? { hard: true } : {}) });
  };
  const pool = (level) => [...vocabulary[level].flatMap((p) => p.words), ...threePools[level]];
  stickerWords.forEach((w) => add(w, false));
  pool('easy').forEach((w) => add(w, false));
  everyday.trim().split('\n').forEach((line) => {
    const [e, z, py] = line.split('|');
    add({ en: e, zh: z, py }, false, true);
  });
  pool('medium').forEach((w) => add(w, true));
  pool('hard').filter((w) => wanted.has(w.en.toLowerCase())).forEach((w) => add(w, true));
  return { words: out, dropped };
}

const b = (en, zh) => ({ en, zh });

export const lines = {
  spyTitle: b('You are the spymaster', '你是间谍头目'),
  spyHelp: b('Only you can see the colours. Say ONE word and a number out loud.', '只有你能看到颜色。大声说一个词和一个数字。'),
  redAgent: b('Red agent', '红队特工'),
  blueAgent: b('Blue agent', '蓝队特工'),
  civilian: b('Civilian', '平民'),
  assassin: b('Assassin', '刺客'),
};

export const ui = {
  c_board: b('Game {n}', '第{n}局'),
  c_chooseSpy: b('Choose the spymasters', '选出间谍头目'),
  c_chooseHelp: b('Each team needs one spymaster. They see the secret colours and give the clues. Everyone else guesses.', '每队需要一名间谍头目。头目能看到秘密颜色并给出提示，其他人负责猜。'),
  c_beSpy: b('I want to be spymaster', '我来当间谍头目'),
  c_youSpy: b("You are your team's spymaster", '你是你们队的间谍头目'),
  c_spy: b('Spymaster', '间谍头目'),
  c_deal: b('Deal 25 new words', '发25个新词'),
  c_waitDeal: b('Waiting for a spymaster or the host to deal the words…', '等间谍头目或房主发词…'),
  c_yourClue: b('Your turn! Give your team a clue.', '轮到你了！给队友一个提示。'),
  c_waitClue: b('{team}: {name} is thinking of a clue…', '{team}：{name}正在想提示…'),
  c_say: b('Say it out loud. Typing the word is optional, it just helps people remember.', '请大声说出来。打字可以不填，只是帮大家记住。'),
  c_word: b('Clue word (optional)', '提示词（可不填）'),
  c_howMany: b('How many words does it link to?', '这个提示对应几个词？'),
  c_give: b('Send the clue', '发出提示'),
  c_clue: b('Clue', '提示'),
  c_noWord: b('(said out loud)', '（已口头说出）'),
  c_left: b('Guesses left: {n}', '还能猜{n}次'),
  c_noLimit: b('Guess as many as you like', '想猜几个就猜几个'),
  c_tap: b('Talk it over, then tap a word.', '先讨论，再点一个词。'),
  c_listen: b('{team} is guessing. No hints!', '{team}正在猜。不要给提示！'),
  c_spyQuiet: b('Your team is guessing. Keep a straight face!', '你的队友正在猜。别露出表情！'),
  c_reveal: b('Reveal', '翻开'),
  c_stop: b('Stop guessing', '不猜了'),
  c_skip: b('Skip this turn (host)', '跳过这一轮（房主）'),
  c_redeal: b('Swap all the words (host)', '换掉所有词（房主）'),
  c_hideMap: b('Hide the colours', '隐藏颜色'),
  c_showMap: b('Show the colours', '显示颜色'),
  c_turnOf: b("{team}'s turn", '轮到{team}'),
  c_neutral: b('Just a civilian. Turn over!', '只是平民。这一轮结束！'),
  c_theirs: b("That was {team}'s word. Turn over!", '那是{team}的词。这一轮结束！'),
  c_timeUp: b("Time's up!", '时间到！'),
  c_boom: b('The assassin!', '是刺客！'),
  c_boomWhy: b('{team} found the assassin, so they lose at once.', '{team}翻到了刺客，立刻输掉。'),
  c_allFound: b('{team} found all their words.', '{team}的词全部找到了。'),
  c_wins: b('{team} wins!', '{team}获胜！'),
  c_again: b('New game, new words', '再来一局，全新词语'),
  c_log: b('Clues so far', '已给出的提示'),
  c_wordsLeft: b('Words left to find', '还没找到的词'),
  c_legend: b('◆ red  ● blue  ☠ assassin', '◆ 红队  ● 蓝队  ☠ 刺客'),
  s_cTimer: b('Timer for each clue and each round of guessing', '每次提示和每轮猜词的计时'),
  s_cWords: b('Words', '词库'),
  c_easy: b('Everyday words', '日常词'),
  c_all: b('Everything', '全部'),
  n_cWords: b('Everyday words has about {easy} words. Everything adds harder ones, about {all} in total.', '“日常词”约有{easy}个词。“全部”还包括更难的词，共约{all}个。'),
};

export const game = {
  name: b('Code Names', '行动代号'),
  short: b('Red vs Blue. Your spymaster says one word to link several secret words on the board. Find all of yours first, and avoid the assassin!', '红队对蓝队。间谍头目用一个词联系起桌面上的几个秘密词。先找齐自己的词就赢，千万别碰到刺客！'),
  rules: [
    b('Split into Red and Blue. Each team picks one spymaster.', '分成红队和蓝队，每队选一名间谍头目。'),
    b('Everyone sees the same 25 words. Only the two spymasters see which are red, blue, civilians or the assassin.', '所有人看到同样的25个词。只有两名间谍头目知道哪些是红队、蓝队、平民或刺客。'),
    b('On your turn, your spymaster says ONE word and a number. "Ocean, 3" means three of your words go with ocean.', '轮到你们时，间谍头目说一个词和一个数字。“海洋，3”表示你们有三个词和海洋有关。'),
    b('The team talks it over and taps words one at a time. A red agent, blue agent, civilian or assassin card covers each guessed word. Right: keep going, up to the number plus one. Wrong: your turn ends.', '队员讨论后一次翻开一个词，词上会盖上红队特工、蓝队特工、平民或刺客卡。猜对可以继续，最多猜“数字加一”次。猜错这一轮就结束。'),
    b('A clue cannot be a word on the board, or part of one.', '提示不能是桌面上的词，也不能是其中的一部分。'),
  ],
  win: b('Find all your words first. If your team taps the assassin, you lose at once. The team that starts has 9 words to find, the other has 8.', '先找齐自己队的词就赢。如果翻到刺客，立刻输。先手队要找9个词，后手队要找8个。'),
  tips: [
    b('Every game deals 25 random words and a new secret colour map. Words you have just played will not come back for a long time.', '每局都随机发25个词和全新的秘密颜色图。刚玩过的词很久都不会再出现。'),
    b('Spymasters: check your clue does not also point to the assassin!', '间谍头目：确认你的提示不会让人想到刺客！'),
    b('Spymasters should tilt their phone away, or tap "Hide the colours".', '间谍头目请把手机转过去，或点“隐藏颜色”。'),
  ],
};
