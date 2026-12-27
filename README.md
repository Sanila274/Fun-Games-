# Fun Games 🎲

26 party games and card games in two collections: **Everyone has a phone** (14 room-based games) and **One shared phone** (12 local games). Choose a collection on the home page.

**Play here:** https://sanila274.github.io/Fun-Games-/ (works once GitHub Pages is switched on, see below)

## Everyone has a phone

| Game | Players | Time | In one line |
|---|---|---|---|
| 🔐 Code Names | 4–20+ (Red vs Blue) | ~15 min | Your spymaster links several secret words with a one-word clue. Find all of your words first and avoid the assassin. |
| 🔢 Hack the PIN | 1–10 (computer players) | ~10 min a round | Hide a 4-digit PIN. Every guess is answered by everyone else: how many digits are in the right place? |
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

The original party-game cards are shown in **English and Chinese, with pinyin** over the Chinese.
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

### Hack the PIN / 破解密码

Everyone hides a 4-digit PIN, with or without repeated digits (a setting). A guess is answered by every other player:
how many digits are in the same place as in their own PIN. With 1234, the answer to 1111 is 1.

- **Online:** type the guess and the phones answer at once. Digits in the right place turn red.
- **Offline:** answer out loud. The person who asked, or the person answering, taps the answer in. Tap an answer in the
  table to fix it. When the round ends, answers that were wrong are marked. The phones still share one table, so a connection is needed.
- Every phone shows the same table: the guess, who asked, and a column of answers for each player.
- **Play vs computer** starts a game against one computer player (easy or hard). The host can also add computer players in the lobby.
- Hacking a PIN is 1 point. The round ends when one PIN is left, and its owner gets 1 point.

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

## For developers

- The room-based site uses plain HTML/CSS/JavaScript modules.
- Card text lives in `tools/content/*.mjs`. After editing, run `npm install` once and then `npm run build`
  to regenerate `js/data.js` with pinyin. Pinyin fixes for tricky words go in `tools/content/pinyin-fixes.mjs`.
- After changing any JS or CSS, run `npm run build` (or `node tools/stamp.mjs`) before pushing. It stamps each file in
  `index.html` with a `?v=` hash, so phones load the new version as soon as the page reloads instead of keeping old cached files.
- Local testing without internet: `node tests/broker.mjs 8883` and `node tests/serve.mjs 8080`,
  then open `http://localhost:8080/?broker=ws://localhost:8883` in several browser windows.

## One shared phone

Open `single-phone/` from the home page. These games use one phone, with no rooms or accounts. Choose a game card to see its rules and settings.

| Game | Players | In one line |
|---|---|---|
| 🕵️ Spy | 3–30 | Share secret words, give clues, and find the spy. |
| 🎭 Charades | 2+ | Act out words for a friend to guess against the clock. |
| 🔄 Three Rounds | 4+ | Two teams guess the same deck by describing, giving one-word clues, and acting. |
| 😉 Secret Wink | 3–30 | A Messenger quietly signals Contacts while a Detective watches. |
| 🌙 Mafia | 4–30 | Secret Mafia and villagers face off through nights and votes. |
| 🎨 Secret Sketch | 3–30 | Draw together and spot the player who does not know the word. |
| 🚧 Word Detour | 4–30 | Describe a word without using its forbidden clues. |
| 🧠 Forehead Clues | 2–30 | Hold the phone to your forehead and guess from friends' clues. |
| 🔤 Category Circle | 2–30 | Name something in the category before your turn expires. |
| 🪞 Blend In | 3–30 | Act together and find the Bluffer copying everyone else. |
| 🗣️ Clue Relay | 4–30 | Two teams trade one-word clues and guesses for the same word. |
| 📚 Word Study | 1+ | Practice English and Chinese words at your own pace. |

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
