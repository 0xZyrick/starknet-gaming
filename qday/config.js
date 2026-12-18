/* Proofy: Q-Day — switches an owner may want to turn. */
(function (root) {
  "use strict";
  root.QConfig = {
    api: "/api/qday",                                   // leave empty to run without a server (tables stay local)
    url: "https://starknet-gaming.com/qday/",           // used in invite, duel and share links
    assets: "../assets/",

    // the season. It ends on the day Starknet's quantum-resistant testnet is due
    season: { id: "0", start: "2026-12-17", end: "2027-01-17" },

    // The list before the start. Until `opens` the page on starknet-gaming.com asks "who is lying?" and takes people into the list.
    // early: "now" opens the game for a person right after the last step (name, follow, post, link). A number opens it so many hours before `opens`;
    // then there is a line too: every friend moves its owner `up` places. The first `gold` people get a crown.
    // Everywhere else (a Vercel preview, your computer) the game is open, and ?list at the end of the address shows the list.
    // After `opens` all of it disappears by itself. on: false opens the game for everybody right away.
    // Switched off on December 18, 2026: the game is open. Keep this line: the people who are on the list get their gifts by its numbers.
    list: { on: false, opens: "2026-12-22T17:00:00Z", early: "now", up: 5, gold: 100 },
    l1: { testnet: "2027-01-17", url: "https://www.starknet.io/L1/" },      // the planned testnet of Starknet L1 (45 days after December 3, 2026). Move it when starknet.io moves it
    // Sector 7: a picture all players draw together, one proof for one pixel (sector.js). The last pixel opens the door to episode 2.
    // On the day in `opens` the door opens anyway. ready: false keeps it shut.
    sector: { goal: 10000, opens: "2027-01-17T17:00:00Z", ready: true },

    links: {
      x: "https://x.com/StarknetGaming",
      tgc: "https://t.me/channel_starknet_gaming",
      tgg: "https://t.me/Starknet_Gaming",
      yt: "https://www.youtube.com/@StarknetGaming",
      stickers: "https://t.me/addstickers/StarkProofy",
      start: "https://starknet-gaming.com/start/",
      home: "https://starknet-gaming.com/",
      code: "https://x.com/StarknetGaming/status/2133463101303300507"      // the teaser with the hidden word. Empty = the quest disappears
    },

    // A cup with a prize from a partner. null = nothing is shown. The table of the night or of the season decides the winner.
    // cup: { name: ["Realms Cup", "Кубок Realms"], prize: ["100 USDC for the best night", "100 USDC за найкращу ніч"], ends: "2026-12-27", link: "https://..." },
    cup: null,

    // Prices shown in the shop. Nothing is charged yet: the buttons only count how many people want it.
    prices: { pass: "$4.99", pack1: "$0.99", pack2: "$2.99", pack3: "$5.99" },
    packs: { pack1: 300, pack2: 1000, pack3: 2500 },

    // The screen over the square and the "game of the day". Games come from the hub's registry;
    // put a slug into `featured` to give one game the screen and the quest (a slot for partners).
    registry: "../analytics/data/onchain.json",
    featured: "",
    games: [                                            // the same games, for the case when the registry does not answer
      { slug: "zap-football", name: "ZAP Football", website: "https://playzap.vercel.app/", logo: "assets/logos/zap-football.jpg", art: "assets/art/web/zap-football.webp" },
      { slug: "gaffer", name: "Gaffer", website: "https://playgaffer.xyz/", logo: "assets/logos/gaffer.jpg", art: "assets/art/web/gaffer.webp" },
      { slug: "realms-frontier", name: "Realms: Frontier", website: "https://play.realms.party/", logo: "assets/logos/realms-frontier.jpg", art: "assets/art/web/realms-frontier.webp" },
      { slug: "realms-blitz", name: "Realms Blitz", website: "https://realms.world/blitz", logo: "assets/logos/realms-blitz.svg" },
      { slug: "stakewars", name: "StakeWars", website: "https://stakewars.gg/", logo: "assets/logos/stakewars.jpg" },
      { slug: "loot-survivor", name: "Loot Survivor", website: "https://www.deathmountain.gg/", logo: "assets/logos/loot-survivor.png", art: "assets/art/loot.png" },
      { slug: "jokers-of-neon", name: "Jokers of Neon", website: "https://jokersofneon.com/", logo: "assets/logos/jokers-of-neon.jpg" },
      { slug: "corsair", name: "Corsair", website: "https://playcorsair.xyz/", logo: "assets/logos/corsair.jpg", art: "assets/art/web/corsair.webp" },
      { slug: "starkorbs", name: "StarkOrbs", website: "https://playstark.vercel.app/", logo: "assets/logos/starkorbs.jpg", art: "assets/art/starkorbs.png" },
      { slug: "hidden", name: "Hidden", website: "https://hidden-starknet.vercel.app/", logo: "assets/logos/hidden.jpg", art: "assets/art/hidden.png" },
      { slug: "escape-saylor", name: "Escape Saylor", website: "https://t.co/VUx9jwqIx2", logo: "assets/logos/saylor.jpg", art: "assets/art/escapesaylor.jpg" },
      { slug: "realmofzee", name: "Realmofzee", website: "https://x.com/realmofzeegame", logo: "assets/logos/realms.jpg", art: "assets/art/realmsofzee.jpg" },
      { slug: "axe-arcade", name: "Axe Arcade", website: "https://axe.schizod.io/", logo: "assets/logos/axe.jpg", art: "assets/art/web/axe.webp" }
    ],

    // Recorded lines live in assets/audio/qday/en/<line id>.mp3. Here are only the ones kept somewhere else.
    // A line without a recording is babbled in syllables cut from Proofy's own voice.
    voices: { poke0: "voice/v_poke1", poke1: "voice/v_poke3" }
  };
})(typeof window === "undefined" ? module.exports : window);      // the server reads the dates of the list from here
