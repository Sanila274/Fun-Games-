# Fun Games 🎲

20 bilingual party games in two separate collections: **Everyone has a phone** (9 room-based games) and **One shared phone** (11 local games). Choose a collection on the home page.

**Play here:** https://sanila274.github.io/Fun-Games-/ (works once GitHub Pages is switched on, see below)

## Everyone has a phone

| Game | Players | Time | In one line |
|---|---|---|---|
| 🕵️ Alibi | 3–10+ | ~5 min a round | Two suspects answer at the same time on "3, 2, 1". Is one of them lying? |
| 🔎 The Last Witness | 4–10 | ~6 min a case | Everyone holds one clue to a crime. The secret Culprit's clue is fake. Rebuild the story and vote out the liar. |
| 🗺️ One Word Rescue | 4–16 (teams) | ~20 min | Guide your lost tourist home one word at a time. Don't say a banned word! |
| 👹 Gremlin Court (18+) | 3–10+ | ~2 min a round | Fill in the blank with your worst card, then defend it to the judge. |
| 👑 The Collector's Table | 3–8 | ~8 min a round | Trade cursed antiques, bluff, and finish your secret objective. |
| 🕶️ Double Agent | 6–12 (Red vs Blue) | ~20 min | Each team hides a mole working for the other side. Crack missions with your intel, then unmask the traitor. |
| 🐺 Werewolf | 5–16 | ~20 min | Classic: wolves, Seer, Witch, Hunter and villagers. The phones run the night, so nobody narrates. |
| 🎩 Mafia | 5–16 | ~20 min | Classic: Mafia, Doctor, Detective and townspeople. Optional tiny twist: the Godfather. |
| 🃏 掼蛋 / Guandan | 1–4 people, 4 seats | Variable | Two teams play a full card match, with AI filling any empty seats. |

Every card in the games is shown in **English and Chinese, with pinyin** over the Chinese.
The menus switch between English and 中文 with the button at the top right.

## How to play (original eight room games)

1. One person opens the site, taps a game, reads the short rules and taps **Create a room**.
2. They tap **Share** (or **Copy link**, or **Show QR code**) and send it to the group.
3. Everyone else opens the link, types their name and joins. Or type the 5-letter room code on the home page.
4. The person who made the room taps **Start game**.
5. Phones show the secret cards. Everything else happens out loud.

Tips:
- The screen stays on while you play.
- If someone's phone goes to sleep or they reload, they come straight back into the game.
- If the person who made the room leaves, another player takes over automatically after about 12 seconds.

Guandan has its own room page and code entry. Open it from the game picker, create a room, and share its invite link. The host can add AI players for empty seats, remove them before starting, and start when all four seats are filled. A rules and card-ranking button stays available during play. Enter Guandan room codes on its page; the home-page code box is for the original eight games.

## Switching on the website (one time only)

The site is plain files, hosted for free by GitHub Pages:

1. Open the repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then tap **Save**.
4. Wait 1–2 minutes. The site appears at https://sanila274.github.io/Fun-Games-/

## How the live sync works

For the original eight games, there is no account and no server to pay for. Phones talk through two free public
"MQTT" message servers (EMQX and HiveMQ) at the same time, so the game keeps working if one is down.
The phone that made the room keeps score; if it disappears another phone takes over.

Room messages go through public servers, so don't type anything private into a name.

Guandan uses a separate authoritative server so each phone receives only its own cards. Its room code is for invitations; each human player gets a private reconnect token stored on their phone. Run `npm run guandan` to serve the whole site and the Guandan API on port 8080, then open `http://localhost:8080/guandan/`. For physical phones on the same Wi-Fi network, use the computer's LAN address instead of `localhost` and allow incoming connections to the port. The game is held in server memory, so a server restart ends active rooms.

GitHub Pages serves static files and cannot run this API. To make Guandan playable from the public site, deploy `guandan/server.mjs` to a Node host behind the same HTTPS origin as the site, with `/api/guandan/*` routed to it. Until that is configured, Guandan can be played from the local server but not the GitHub Pages URL.

## For developers

- The original site uses plain HTML/CSS/JavaScript modules; Guandan adds a Node server for private card hands.
- Card text lives in `tools/content/*.mjs`. After editing, run `npm install` once and then `npm run build`
  to regenerate `js/data.js` with pinyin. Pinyin fixes for tricky words go in `tools/content/pinyin-fixes.mjs`.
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
The former root test command referenced an absent `tests/run-all.mjs`. Guandan rule tests are included in `npm test`. Run `npm run test:guandan:api` for its four-player private-state and AI room check; this test binds a local port.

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
