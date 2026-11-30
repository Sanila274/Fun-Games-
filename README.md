# Fun Games 🎲

Party games for one table. Everyone joins on their own phone, the phones show the cards, and you do the talking.

**Play here:** https://sanila274.github.io/Fun-Games-/ (works once GitHub Pages is switched on, see below)

## The games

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

Every card in the games is shown in **English and Chinese, with pinyin** over the Chinese.
The menus switch between English and 中文 with the button at the top right.

## How to play (for everyone)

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

There is no account and no server to pay for. Phones talk through two free public
"MQTT" message servers (EMQX and HiveMQ) at the same time, so the game keeps working if one is down.
The phone that made the room keeps score; if it disappears another phone takes over.

Room messages go through public servers, so don't type anything private into a name.

## For developers

- Plain HTML/CSS/JavaScript modules, no build step needed to run the site.
- Card text lives in `tools/content/*.mjs`. After editing, run `npm install` once and then `npm run build`
  to regenerate `js/data.js` with pinyin. Pinyin fixes for tricky words go in `tools/content/pinyin-fixes.mjs`.
- Local testing without internet: `node tests/broker.mjs 8883` and `node tests/serve.mjs 8080`,
  then open `http://localhost:8080/?broker=ws://localhost:8883` in several browser windows.
