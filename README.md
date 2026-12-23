# Fun Games 🎲

24 party games and card games in two collections: **Everyone has a phone** (13 room-based games) and **One shared phone** (11 local games). Choose a collection on the home page.

**Play here:** https://sanila274.github.io/Fun-Games-/ (works once GitHub Pages is switched on, see below)

## Everyone has a phone

| Game | Players | Time | In one line |
|---|---|---|---|
| 🔐 Code Names | 4–20+ (Red vs Blue) | ~15 min | Your spymaster links several secret words with a one-word clue. Find all of your words first and avoid the assassin. |
| 🫂 Know Your Friend | 2–20+ | ~15 min | One friend answers a question about themselves in secret, everyone guesses on their phone. How well do you know each other? |
| 🏷️ Secret Sticker | 2–20+ | ~5 min a round | Everyone gets a secret word, number or famous person. Ask yes or no questions to find the secrets. |
| 🕵️ Alibi | 3–10+ | ~5 min a round | Two suspects answer at the same time on "3, 2, 1". Is one of them lying? |
| 🔎 The Last Witness | 4–10 | ~6 min a case | Everyone holds one clue to a crime. The secret Culprit's clue is fake. Rebuild the story and vote out the liar. |
| 🗺️ One Word Rescue | 4–16 (teams) | ~20 min | Guide your lost tourist home one word at a time. Don't say a banned word! |
| 👹 Gremlin Court (18+) | 3–10+ | ~2 min a round | Fill in the blank with your worst card, then defend it to the judge. |
| 👑 The Collector's Table | 3–8 | ~8 min a round | Trade cursed antiques, bluff, and finish your secret objective. |
| 🕶️ Double Agent | 6–12 (Red vs Blue) | ~20 min | Each team hides a mole working for the other side. Crack missions with your intel, then unmask the traitor. |
| 🐺 Werewolf | 5–16 | ~20 min | Classic: wolves, Seer, Witch, Hunter and villagers. The phones run the night, so nobody narrates. |
| 🎩 Mafia | 5–16 | ~20 min | Classic: Mafia, Doctor, Detective and townspeople. Optional tiny twist: the Godfather. |
| 📊 P-Hacking: The Game | 2 | Variable | Rival researchers play action cards to bend a shared dataset toward opposite theories. |
| 🃏 掼蛋 / Guandan | 1–4 people, 4 seats | Variable | Two teams play a full card match, with AI filling any empty seats. |

The original party-game cards are shown in **English and Chinese, with pinyin** over the Chinese. P-Hacking keeps its source artwork and adds Chinese action labels.
The menus switch between English and 中文 with the button at the top right.

### Code Names / 行动代号

Everyone sees the same 25 words. Each team's spymaster also sees the secret colours: 9 words for the team that starts,
8 for the other, 7 civilians and 1 assassin. A guessed word gets covered by a red agent, blue agent, civilian or assassin card on every phone.
The word stays visible through the card, faded. The spymaster says one word and a number out loud, taps the number
(typing the word is optional), and the team taps the words they think it means.

- About 3,400 words in English and Chinese with pinyin, or about 2,800 with **Everyday words** only.
- Every game draws random words and a random colour map. The last 1,000 words played are remembered in the room and on
  the host's phone, so they do not come back for about 40 games. Words that share a part never land on the same board.
- The spymaster job moves to the next person each game, and anyone can volunteer before the words are dealt.

The pool merges the Secret Sticker words, the one-phone word lists and `tools/content/codenames-words.mjs`
(also where words are left out). Add a line there and run `npm run build`; it stops if a word repeats or does not fit.

### Know Your Friend / 你懂我吗

Players take turns in the spotlight. The phone offers three questions, each with its answer choices shown small
underneath (or write your own). Tap one to preview it, then confirm or go back to the list; nobody else sees it until
you confirm. The Star reads it out loud and picks their real answer in secret, while everyone else locks in a guess.
Everyone sees who is ready, and the answer is revealed on all phones once everybody is in. Then the Star tells the story behind it.

- 301 questions in **Fun & easy** and **Deep talk** (beliefs, dreams, big life questions), or a **Mix**.
- Question types: this or that (with *Both* and *Neither*), several answers, yes or no, a belief scale
  (Yes / Kind of / Not sure / No), and typed answers.
- Every question also has a box to type your own answer or add a note, with or without picking a choice.
  The Star taps which typed guesses count as right.
- +1 point per right guess. The end screen shows the best friend, the open book, the mystery and the best matches.

Questions live in `tools/content/friend.mjs`, one per line. Add a line and run `npm run build`.

### Secret Sticker / 神秘贴纸

Pick **Words** (1,032 words in 21 categories), **Numbers** (1–20, 1–100 or 1–1000) or **People**
(201 famous people and characters). Every secret is shown in English and Chinese with pinyin.

- **Everyone but you** (recommended): your phone hides your own secret and shows everyone else's.
  Take turns asking one yes or no question about your own secret. Tap *I guessed it!* when the group says you're right.
- **Only you**: you see your own secret. In the hot seat, the others ask you questions until someone guesses it;
  you tap who got it.

Word and people lists live in `tools/content/sticker.mjs` as `English|Chinese|pinyin` lines (pinyin written out,
with neutral tones). Add a line and run `npm run build`.

## How to play (everyone has a phone)

1. One person opens the site, taps a game, reads the short rules and taps **Create a room**.
2. They tap **Share** (or **Copy link**, or **Show QR code**) and send it to the group.
3. Everyone else opens the link, types their name and joins. Or type the 5-letter room code on the home page.
4. The person who made the room taps **Start game**.
5. Phones show the secret cards. Everything else happens out loud.

Tips:
- The screen stays on while you play.
- If someone's phone goes to sleep or they reload, they come straight back into the game.
- If the person who made the room leaves, another player takes over automatically after about 12 seconds.

Guandan now uses the same room codes, invite links, and lobby as the other room-based games. The host can add AI players to fill empty seats or remove them before starting. All four seats must be filled. Seats 1 and 3 play together against seats 2 and 4; the host phone runs AI turns. The rules and card rankings are available from the room menu. Enter its code in the home-page code box.

P-Hacking uses the same room-code flow as the other “Everyone has a phone” games. Choose it from the game picker, create a room, and invite one rival with the link or five-letter code. The host starts after both players have joined. Each phone displays its player's hand, and the board updates for both players. The game labels which researcher's theory favors each population, and the **Your cards** panel has a card-effect reference. The shared room state travels through the public MQTT brokers, as it does for the other games.

## Switching on the website (one time only)

The site is plain files, hosted for free by GitHub Pages:

1. Open the repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then tap **Save**.
4. Wait 1–2 minutes. The site appears at https://sanila274.github.io/Fun-Games-/

## How the live sync works

For the room-based games, there is no account and no server to pay for. Phones talk through two free public
"MQTT" message servers (EMQX and HiveMQ) at the same time, so the game keeps working if one is down.
The phone that made the room keeps score; if it disappears another phone takes over.

Room messages go through public servers, so don't type anything private into a name.

Guandan and P-Hacking use the same shared MQTT room state as the rest of this collection. Each screen displays only its player's hand, but the room messages contain all hands and are visible to anyone who reads the broker traffic. These games are for casual play with trusted friends. The former `guandan/` URL redirects to Guandan in the main game picker.


## For developers

- The room-based site uses plain HTML/CSS/JavaScript modules. Guandan's rules and AI run in the room host's browser.
- Card text lives in `tools/content/*.mjs`. After editing, run `npm install` once and then `npm run build`
  to regenerate `js/data.js` with pinyin. Pinyin fixes for tricky words go in `tools/content/pinyin-fixes.mjs`.
- After changing any JS or CSS, run `npm run build` (or `node tools/stamp.mjs`) before pushing. It stamps each file in
  `index.html` with a `?v=` hash, so phones load the new version as soon as the page reloads instead of keeping old cached files.
- Local testing without internet: `node tests/broker.mjs 8883` and `node tests/serve.mjs 8080`,
  then open `http://localhost:8080/?broker=ws://localhost:8883` in several browser windows.

## One shared phone

Open `single-phone/` from the home page. Choose Spy, Charades, Three-round guessing,
Secret Wink, Mafia, Secret Sketch, Word Detour, Forehead Clues, Category Circle,
Blend In, or Clue Relay from the game selector. These games use one phone, with no rooms or accounts.
Shared-phone Mafia uses a human moderator; the multiplayer version remains separate.

This collection uses the Fun Games colors, cards, and buttons while retaining its own
rules, vocabulary, translations, and settings. English, Simplified Chinese, and pinyin
are preserved. The home page passes your interface language into the collection.
Use **All games** to return; leaving an active round asks for confirmation.

For offline play, visit the shared-phone section over HTTPS (or localhost) and wait
for the offline-ready message. Only this section is cached; the multiplayer games
still need internet. The service worker and manifest are scoped to `single-phone/`,
and cache cleanup only removes this collection's old caches. Its system fonts work
offline. Increment the cache version in `single-phone/sw.js` when changing its assets.

The imported collection's [full rules and developer notes](single-phone/README.md)
and [original license](single-phone/LICENSE) live beside its code. The original
source repository is not modified. To serve both collections locally, run
`node tests/serve.mjs 8080` and visit `http://localhost:8080/`.

Run `npm test` for the shared-phone logic and translation tests. Open
`http://localhost:8080/single-phone/tests/browser.html` in a fresh browser profile
for the imported interface regression checks (these overwrite game settings).
The former root test command referenced an absent `tests/run-all.mjs`. Guandan rule and room-adapter tests are included in `npm test`.

### Clue Relay / 一词接力

A shared-phone game of one-word clues and alternating team guesses, with original
instructions and the site's existing bilingual vocabulary (no commercial decks,
artwork, or branding). Configure 4–30 players, easy/medium/hard words, English,
Chinese with pinyin or both, 1–10 rounds, and 2/4/6/8/10 attempts per word.
Odd-numbered seats are Team A; even seats are Team B. Each round has two words,
so both teams start equally often. Only each team's assigned clue-giver sees a
word; these players stay clue-givers until that word ends, then rotate.
A correct guess earns one point; a miss, pass, or invalid clue hands the same word
to the other team. After the attempt limit, no team scores. Highest total wins;
a tie remains a tie. Settings persist and offline play is supported.

Run the dedicated browser checks at `/single-phone/tests/relay-browser.html`
in a fresh profile (they overwrite Clue Relay settings).
