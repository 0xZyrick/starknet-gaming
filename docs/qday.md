# Proofy: Q-Day

A one-finger cartoon that gets people ready for Starknet L1, at `/qday/`. Proofy teleports from the bunker into the real world
and protects Starknet from MIMIC (an AI that copies faces and voices) and Machine Q (a quantum computer).

- **Episode 1**: about four minutes, 19 scenes, nine of them played rather than watched, then "True or cartoon?" with sources.
- **Episode 2, "Version 0.1"**: about four minutes, 13 scenes, behind the door of Sector 7. The first Proofy is 22 pixels wide and lives in the store of
  old versions. MIMIC came in through his old lock, and the player decides: delete him or change the lock. The address stays, the lock changes.
  Then five facts with sources, and version 0.1 walks next to the player's Proofy.
- **The road to Starknet L1**: six drills of about twenty seconds. Four are the design rules of the L1 (simplicity, deliberation, agility, vigilance),
  two are about AI and quantum machines. Every drill ends with what it means in real life and a link to starknet.io. Whoever passes all six
  gets "L1" next to the name in the table and a picture to share.
- English is the main language and the only one with voices. Ukrainian is a translation of the text. The music was written for the game.
- **Night Watch**: the competition. One night a day, the same for everyone; about two minutes. A different mood every weekday.
- **One of them is lying**: in the middle of every night MIMIC turns up with Proofy's face on. Seven seconds to tap the real one. The puddle tells the truth.
- After a night the player gets a picture with the score and the look of their Proofy, ready for X, Telegram and Discord.
- Duels by link, invites, daily and one-time quests, days in a row, a season pass, looks.
- **Sector 7**: a picture of 100 × 100 pixels that all players draw together, one pixel for every proof of a counted night. The face comes last.
  Episode 2 opens with the last pixel, or on the date in `config.js` if that comes first.
- **The list before the start**: "who is lying?", a numbered ticket for X, and the game opens at once. Switched off on December 18, 2026: the game is open for everybody.
- A word hidden in the teaser on X opens a glow that cannot be bought.

No build step, no new services: static files plus one serverless function on the Redis that `/start` already uses.

## Files

| File | What is in it |
| --- | --- |
| `qday/config.js` | the list and its dates, the season, the date of the L1 testnet, links, prices, partner slot |
| `qday/text.js` | every word, as `[English, Ukrainian]` |
| `qday/rules.js` | the rules: waves, bots, cards, score, quests, pass, shop. Used by the page **and** by the server |
| `qday/story.js` | episode 1, scene by scene |
| `qday/ep2.js` | episode 2: its words, places, scenes and facts, all in one file |
| `qday/stage.js`, `sound.js`, `game.js`, `style.css` | picture, sound, screens |
| `qday/drills.js` | the six drills and the screen made of dots they are played on |
| `qday/list.js` | the list before the start |
| `qday/dots.js` | everything made of dots: the title, the flash between two places, the picture to share |
| `qday/sector.js` | the picture of Sector 7: 32 colours and 10,000 pixels in the order they appear, and the code that draws it |
| `qday/manifest.webmanifest` | lets a phone put the game on the home screen |
| `api/qday.js` | tables, duels, invites, quests, drills, the list |
| `assets/qday/` | art (2.1 MB), `card.jpg` is the preview of the link, `promo.webp` the picture on the homepage |
| `assets/audio/qday/` | eight music tracks (`m_*.mp3`, 2.2 MB) and the recorded lines in `en/` (85 files, 2.2 MB) |

## Scores cannot be sent by hand

The browser never sends a score. It sends the list of taps, and `api/qday.js` plays the same night again with the same
`rules.js` and ranks its own result. It also checks that the night took as long as it should, that the ticket belongs to
the player and that it is used once. If you change numbers in `rules.js`, deploy the page and the API together
(one commit does it); nights that are being played at that moment will be refused.

## Everyday things

- **Change a line**: `text.js`. Phone calls must stay in the same order as `SCAM` in `rules.js`. Record the line again too, or delete its
  file: a line without a recording is babbled in syllables cut from Proofy's own voice.
- **Record a line again**: replace `assets/audio/qday/en/<id>.mp3`; the id is the name of the line in `text.js` (`b1`, `c3`, …),
  `k0`–`k21` are the phone calls in the order of `SCAM`, `d_ai` … `d_watch` the last words of the drills. The balloon and the mouth follow the length and the loudness of the file by themselves.
  The voices are in Lumean (Eleven v3), templates "Proofy Q-Day" and "Q-Day cast":

  | Who | Voice |
  | --- | --- |
  | Proofy | Golubhai - Desi Animated Villain (the one used on `/start`) |
  | MIMIC | Boggart |
  | Machine Q | Danny |
  | Grandma Rose | Grandma Oxley |
  | Callers | Brian Erwin, Liam Callahan, Jessica |

- **Sector 7**: `sector` in `config.js`. `goal` is the number of pixels and `opens` the day the door opens by itself; the server reads
  the same lines. `ready: true` lets people in once the door is open, `false` keeps it shut: then a finished picture says that
  the door is about to open. On a preview the episode can be started from the first screen.
- **Episode 2**: every word is at the top of `ep2.js`, the recordings are `assets/audio/qday/en/2a1.mp3` … `2l6.mp3`. If the words
  of a line change, record it again or take its id out of `voiced` at the end of the file: then it is babbled.
- **Games on the big screen and in the quests**: every game of the hub (`analytics/data/onchain.json`) is shown on the screen over the square,
  gets its own "game of the day" in turn and stands in the list under it. A game without a banner gets one made of its logo, a game without a
  website opens its page on X. `featured` in `config.js` gives one game the first place.
- **Change the music**: replace a file and set its loop in `TRACKS` at the top of `sound.js` (`a` and `b` are seconds, `n` the notes the taps play).
  `m_story` bunker, `m_city` square and menus, `m_mimic` MIMIC and the calls, `m_battle` night, `m_boss` Machine Q, `m_fever` fever,
  `m_dawn` a night that was saved, `m_lullaby` the ending.
- **Partner slot**: `featured: "<slug>"` in `config.js` puts that game first on the screen over the square and makes it the
  game of the day. Without it the game of the day rotates through the registry.
- **The list before the start** (switched off, `on: false`): `list` in `config.js`. With `on: true`, until `opens` the page on starknet-gaming.com shows the list instead of the game.
  With `early: "now"` the game opens for a person right after the last step: a name on X, a follow, a post with the ticket, the link to it.
  They get a number in the table, 100 sparks, a glow and, if they are among the first `gold`, a crown. Everybody else gets in at `opens`, then the list disappears by itself.
  A number in `early` means so many hours before `opens` instead; then there is a line, and every friend moves its owner `up` places.
  On any other address (a Vercel preview, localhost) the game is open; add `?list` to see the list. `on: false` opens the game for everybody at once.
  The whole list as a table for Excel or Google Sheets: `/api/qday?list=<QDAY_ADMIN>` (number, place, name on X, answer, link to the post, friends).
  The page checks that the link belongs to the same name and that the post is fresh; nobody reads X by machine, so look through the first posts by eye.
  A name belongs to whoever posts under it first. In another browser the same name and the link to the same post bring the ticket back (five browsers at most).
  In the last hour the page counts minutes, and at the appointed time it opens by itself.
  X allows asking for a follow and a post ([its rules](https://help.x.com/en/rules-and-policies/x-contest-rules)) but not for many copies of one text:
  that is why every ticket has its own number and one of five texts (`shList` in `text.js`).
- **Starknet L1 news**: the facts are in `DRILLS`, `QUIZ`, `FACTS` and `CALLS` in `text.js`, checked on December 17, 2026 against
  [starknet.io/L1](https://www.starknet.io/L1/) and [the code](https://github.com/starkware-libs/starknet-l1). The plans may change: when the testnet opens,
  move `l1.testnet` in `config.js` and read the texts again (above all "there is nothing to move yet").
- **A cup with a prize**: fill `cup` in `config.js` (name, prize, last day, link to the rules). It appears on the city screen and over the table
  and goes away by itself after the last day.
- **The hidden word**: `links.code` in `config.js` is the post with the riddle; empty it and the quest disappears. The word itself is kept as a number in
  `rules.js` (`WORDS`). For a new riddle put there the answer of
  `node -e "console.log(require('./qday/rules.js').hash('qday|' + 'NEWWORD'))"` (capital letters, no spaces) and change `BITS` in `game.js`,
  the row of dots on the title screen.
- **Numbers**: set `QDAY_ADMIN` in Vercel and open `/api/qday?stats=<password>`: visits, finished episodes, nights, shares and how
  many people pressed "I want this" on the pass and the packs, shared a picture, passed the drills or joined the list.
- **Remove a player**: see the list of Redis keys at the top of `api/qday.js`.

- **Database**: a player who keeps three nights a day costs about 95 Redis commands a day. The free Upstash plan (500,000 commands a month)
  is enough for about 170 such players a day; when it runs out, both this game and the `/start` table stop saving. The list is cheaper: about 10 commands
  for a visitor, about 30 for somebody who takes a place, 26 for all six drills. Pay-as-you-go is $0.20 per 100,000 commands, so a thousand player-days
  cost about 20 cents. Switch before a big announcement.
- **No signal**: what a player does without a connection is done on the screen at once and sent later; a night played without the server is kept in the
  browser and counted when the server answers.

Optional environment variables: `QDAY_SECRET` (signs tickets), `QDAY_ADMIN`, `QDAY_SEASON` (change it together with `season.id`).

## The winter tree (`/qday/tree/`)

A party for all of Starknet, December 23, 2026 – January 7, 2027. Everybody hangs one greeting, the greetings open the seven locks of a box, and the box holds the key to Sector 7.

| File | What is in it |
| --- | --- |
| `qday/tree/index.html`, `tree.css`, `tree.js` | the page |
| `qday/tree/scene.js` | the picture: tree, lamps, balls with people, box, Proofy |
| `qday/tree/words.js` | every word in English, Ukrainian, Turkish and Spanish |
| `qday/tree/pay/` | the owner's page: payouts, order in the chat, statistics |
| `api/tree.js`, `api/_clean.js` | the server and the filter for greetings and chat |
| `qday/config.js`, block `tree` | dates, locks, how many coins fall, which coins can be given |

**What has to be set in Vercel (Production):** `X_CLIENT_ID` and `X_CLIENT_SECRET` from console.x.com (Web App, OAuth 2.0, read only, callback `https://starknet-gaming.com/api/tree`), and `QDAY_ADMIN`, the password of the payout page. Until the X variables are there the page works, but nobody can log in and it says so. X charges for every login (one read of a user), so the app needs a few dollars of credits.

**Coins.** `coins.day` STRK fall a day for everybody together and grow back `coins.rounds` times a day; one person gets at most `coins.person`. X accounts younger than `coins.age` days catch nothing. The server only writes down who caught how much. Every few days open `/qday/tree/pay/` in the browser with the gift wallet, look through the list and sign one transaction. Balances go down only by what the chain shows. No private key is stored anywhere.

**Gifts** go straight from the giver's wallet to random people who saved an address. The server checks the transaction by its receipt. A giver gets a golden star and leaves the draw for good.

**Order.** The chat and the greetings are in English, without links, addresses, insults and scams. Three reports hide a message. On the payout page a name can be hidden or banned.

**The key.** If all seven locks are open when the party ends, episode 2 opens for everybody at that minute (`tree.key`), ten days before its own date. If the locks are opening too slowly, lower the last numbers in `tree.locks`.

**Rules of X.** The game gives nothing for posts, follows or likes. Do not add such rewards: X switches off apps that do. A person can delete the greeting and all the data on the page (My coins → Delete my greeting).

Look at the page without a server or an account: add `?demo=1` to the address. Links that help: `?c=ProjectName` fills in a project, `?b=12` opens greeting No. 12.

## What is not real yet

- **Payments.** Nothing is charged. The shop opens after three nights and only counts who would buy. Paid things change looks, never the score.
- **Follow quests** (Telegram, YouTube) count when the link is opened. Telegram can be checked with a bot (`getChatMember`). Following on X gives nothing: the rules of X forbid rewards for it.
  Posting is asked for once, for the ticket of the list, and without X's API. Do not turn it into a daily task with points or money:
  since January 2026 X cuts off apps that pay for posts.
- **Saving looks to a Starknet wallet** is announced as an optional bonus and has no contract yet.

## Rights to the voices and the music

They were made in Lumean with ElevenLabs models. Lumean's terms (8.2, 8.3) allow commercial use, but only as far as Lumean itself holds the rights.
ElevenLabs' own music terms allow a game that has earned less than $500,000 in total from a developer whose games earned less than $1,000,000
in the last financial year; above that they ask for an enterprise plan. Before the game starts to earn, ask Lumean to confirm in writing
that its music may be used in a paid game.

- Lumean: https://lumean.app/terms
- ElevenLabs music terms, 4.7 and 4.8: https://elevenlabs.io/music-terms
