/* Proofy: Q-Day — episode 2, "Version 0.1": its words, places and scenes, all in one file.
 * Behind the door of Sector 7 lives the first Proofy, 22 pixels wide. MIMIC got in through him, as through a window everybody forgot.
 * Nobody is deleted: the lock is changed and the address stays. Lines that are not in VOICED are babbled until they are recorded.
 */
(function (root) {
  "use strict";
  const St = root.QStage, Snd = root.QSound, T = root.QText, D = root.QDots, QS = root.QSector, Story = root.QStory, W = St.W, A = St.A, P = A.proofy, b = St.brush, IMG = St.IMG, V = St.V, t = T.T;
  const { say, wait, during, shot, look, hop, caption, tip, fit } = Story, { clamp, lerp, rnd, PAD, RM } = St, TAU = Math.PI * 2, $ = id => document.getElementById(id);

  /* ---------------------------------------------------------------- words */
  Object.assign(T.LINES, {
    "2a1": ["Everybody thinks this is me.", "Усі думають, що це я."],
    "2a2": ["It isn't.", "А це не я."],
    "2a3": ["That's my note. I was… a little late.", "Це моя записка. Я… трохи затримався."],
    "2a4": ["Stay close. And bring the finger.", "Тримайся поруч. І палець не забудь."],
    "2b1": ["Seven floors down. Don't read the signs.", "Сім поверхів униз. Табличок не читай."],
    "2b2": ["Empty, see? We never keep your keys.", "Порожньо, бачиш? Твоїх ключів ми не тримаємо."],
    "2b3": ["And this floor isn't on any plan.", "А цього поверху нема на жодному плані."],
    "2c1": ["A frame. And nobody in it.", "Рамка. А в ній нікого."],
    "2c2": ["The cactus is alive. Somebody waters it.", "Кактус живий. Хтось його поливає."],
    "2c3": ["Did that box just blink?", "Ця коробка щойно кліпнула?"],
    "2c4": ["You said five minutes.", "Ти казав: п'ять хвилин."],
    "2d1": ["I… was updating.", "Я… оновлювався."],
    "2d2": ["I saw. They gave you a whole galaxy.", "Я бачив. Тобі дали цілу галактику."],
    "2d3": ["I got twenty-two pixels. They all have names. This one is Satoshi.", "А мені двадцять два пікселі. У кожного є ім'я. Оцей — Сатоші."],
    "2d4": ["I was ashamed of you. That's a bug in me.", "Мені було за тебе соромно. Це баг у мені."],
    "2d5": ["…Can it be fixed?", "…А це лагодиться?"],
    "2e1": ["Wait. Is that your lock?", "Стривай. Це твій замок?"],
    "2e2": ["The very first model. Try it.", "Найперша модель. Спробуй."],
    "2e3": ["One tap. That's how he got in.", "Один тап. Отак він і зайшов."],
    "2e4": ["Who?", "Хто?"],
    "2f1": ["Knock, knock. Steel doors upstairs… and one forgotten window.", "Тук-тук. Нагорі сталеві двері… і одне забуте віконце."],
    "2f2": ["Nobody talked to him. Only me.", "З ним ніхто не говорив. Тільки я."],
    "2f3": ["HELLO. THIS LOCK IS OPEN.", "ДОБРИДЕНЬ. ЦЕЙ ЗАМОК ВІДЧИНЕНО."],
    "2f4": ["So delete him. One tap, and the window is gone.", "То зітріть його. Один тап, і віконця нема."],
    "2g1": ["It's logical. Do it.", "Це логічно. Тисни."],
    "2g2": ["Hey! Why am I going blurry?!", "Гей! Чого я розпливаюсь?!"],
    "2g3": ["Because you're standing on me.", "Бо ти стоїш на мені."],
    "2g4": ["Nobody gets deleted. We change the lock!", "Нікого не стираємо. Міняємо замок!"],
    "2g5": ["Wrong button.", "Не та кнопка."],
    "2h1": ["Run! Leave everything! Here's a link to a new house!", "Тікайте! Кидайте все! Ось посилання на новий дім!"],
    "2h2": ["Same address. New lock. Nobody had to move.", "Адреса та сама. Замок новий. Ніхто не переїжджав."],
    "2h3": ["It's heavy. I love it.", "Важкий. Мені подобається."],
    "2h4": ["THIS ONE… IS NOT EASY.", "А ЦЕЙ… НЕЛЕГКИЙ."],
    "2i1": ["Can I help? I only know one move.", "Можна помогти? Я вмію лише один рух."],
    "2i2": ["That's the whole game!", "Так у цьому ж уся гра!"],
    "2j1": ["My pixels are running out.", "У мене закінчуються пікселі."],
    "2j2": ["Not today. Look up!", "Не сьогодні. Глянь угору!"],
    "2j3": ["Oh. So that's what you all look like.", "О. То ось які ви всі."],
    "2j4": ["I can make you round. Like me.", "Можу зробити тебе круглим. Як я."],
    "2j5": ["No, thanks. I like my corners.", "Ні, дякую. Мені подобаються мої кути."],
    "2k1": ["COLD. EVERY DOOR IS CLOSED.", "ХОЛОДНО. УСІ ДВЕРІ ЗАЧИНЕНІ."],
    "2k2": ["He wasn't breaking in. He was knocking.", "Він не вламувався. Він стукав."],
    "2k3": ["At minus 273, I'd knock too.", "При мінус 273 я б теж стукав."],
    "2k4": ["Here. Count proofs, not keys. It's warmer.", "Тримай. Рахуй докази, а не ключі. Так тепліше."],
    "2k5": ["ONE… TWO… SO WARM…", "ОДИН… ДВА… ЯК ТЕПЛО…"],
    "2l1": ["And who's this little square?", "А це хто такий квадратненький?"],
    "2l2": ["Version 0.1. I'm a bit late.", "Версія 0.1. Я трохи запізнився."],
    "2l3": ["Then sit down. The soup is still warm.", "То сідай. Суп іще теплий."],
    "2l4": ["It's so small!", "Такий маленький!"],
    "2l5": ["That's the idea. Everybody pays a crumb.", "У цьому й сенс. Кожен платить крихту."],
    "2l6": ["And when a stronger lock comes out, we change it. The house stays.", "А з'явиться міцніший замок, то поміняємо. Дім лишиться."]
  });
  Object.assign(T.UI, {
    cap2a: ["Under the bunker", "Під бункером"], cap2c: ["Sector 7 · old versions", "Сектор 7 · старі версії"], cap2l: ["The city · 07:01", "Місто · 07:01"],
    hLast: ["Put in the last pixel", "Встав останній піксель"], hDown: ["Tap to go down", "Тапни, щоб їхати вниз"], hShine: ["Shine around with your finger", "Світи пальцем довкола"], hOld: ["Tap the lock once", "Тапни замок один раз"], hUndo: ["UNDO! Tap!", "СКАСУВАТИ! Тапай!"], hSwap: ["The lock is melting. Tap a fresh one!", "Замок тане. Тапни свіжий!"], hRain: ["Pixels from everybody! Tap!", "Пікселі від усіх! Тапай!"], hCrumb: ["Catch his first payment", "Злови його перший платіж"],
    note5: ["BACK IN|5 MINUTES|— P.", "БУДУ ЗА|5 ХВИЛИН|— P."], fl1: ["PROOFS", "ДОКАЗИ"], fl2: ["SNACKS. TOP SECRET", "ПЕРЕКУС. ЦІЛКОМ ТАЄМНО"], fl3: ["FORGOTTEN PASSWORDS", "ЗАБУТІ ПАРОЛІ"], fl4: ["NFTs. SHH, THEY SLEEP", "NFT. ТИХО, ВОНИ СПЛЯТЬ"], fl5: ["“I'LL DO IT TOMORROW”", "«ЗРОБЛЮ ЗАВТРА»"], fl6: ["YOUR KEYS", "ТВОЇ КЛЮЧІ"],
    askDel: ["Delete version 0.1?", "Стерти версію 0.1?"], del: ["DELETE", "СТЕРТИ"], keepHim: ["KEEP HIM", "ЛИШИТИ"], opened: ["OPEN", "ВІДЧИНЕНО"], swHouse: ["NEW HOUSE", "НОВИЙ ДІМ"], swLink: ["A link, not a lock!", "Це посилання, а не замок!"], swIce: ["Melted already", "Уже розтанув"], swSame: ["address: the same", "адреса: та сама"], swSlow: ["Too slow!", "Задовго!"], drew: ["{n} proofs · {m} players", "доказів: {n} · гравців: {m}"],
    selfMsg: ["Hi. It's you. Let me in.", "Привіт. Це ти. Впусти мене."], self: ["You", "Ти"], ep3: ["Episode 3 · You", "Серія 3 · Ти"],
    i_old: ["Version 0.1", "Версія 0.1"], how_ep2: ["Episode 2", "Серія 2"], oldT: ["0.1 moves in with you", "0.1 переїжджає до тебе"], oldN: ["He walks next to your Proofy now. He has a lot to catch up on.", "Тепер він ходить поруч із твоїм Proofy. Йому ще багато чого треба надолужити."], ep2Go: ["Go down", "Спуститися"], ep2Now: ["Play", "Грати"], ep2Load: ["Looking for the stairs…", "Шукаємо сходи…"],
    pt1: ["Episode 2", "Серія 2"], pt2: ["Same address. New lock.", "Адреса та сама. Замок новий."], pt3: ["Nobody gets deleted.", "Нікого не стираємо."], pt4: ["Meet him in Sector 7", "Він живе в Секторі 7"],      // the picture for X
    shEp2: ["Somebody lives under Crypto City. He's 22 pixels wide and has a name for every one of them. Meet version 0.1 in episode 2 of Proofy: Q-Day.", "Під Крипто-містом хтось живе. Він завширшки 22 пікселі, і в кожного є ім'я. Знайомся з версією 0.1 у серії 2 Proofy: Q-Day."]
  });
  const FACTS = [
    { t: 1, q: ["On Starknet you can change the lock and keep the same address.", "У Starknet можна змінити замок і лишити ту саму адресу."], a: ["Every account there is a small program. It can switch to a new kind of signature, and the address, the balance and the history stay.", "Кожен акаунт там — маленька програма. Він може перейти на новий вид підпису, а адреса, баланс та історія лишаються."], src: ["StarkWare", "https://starkware.co/blog/starknets-quantum-edge-starks-and-native-account-abstraction/"] },
    { t: 1, q: ["A permission you gave an app years ago can still spend your tokens.", "Дозвіл, який ти дав застосунку роки тому, досі може витрачати твої токени."], a: ["Such permissions have no expiry date. Look through the old ones and take them back. That's the forgotten window.", "Такі дозволи не мають строку дії. Переглянь старі й забери їх назад. Оце і є забуте віконце."], src: ["ethereum.org", "https://ethereum.org/en/guides/how-to-revoke-token-access/"] },
    { t: 0, q: ["If somebody writes “old locks are broken, move everything tonight”, you have to hurry.", "Якщо пишуть «старі замки зламано, переказуй усе сьогодні ж», треба поспішати."], a: ["Hurry is MIMIC's favourite trick. Real upgrades are announced long before. Check starknet.io yourself.", "Поспіх — улюблений трюк МІМІКА. Про справжні оновлення кажуть задовго. Перевір сам на starknet.io."], src: ["starknet.io/L1", "https://www.starknet.io/L1/"] },
    { t: 0, q: ["A quantum computer is just a very fast computer.", "Квантовий комп'ютер — це просто дуже швидкий комп'ютер."], a: ["No. It is strong at a few special kinds of problems and won't help with the rest. Some old locks are one of those few.", "Ні. Він сильний лише в кількох особливих задачах, а з рештою не допоможе. Деякі старі замки саме з тих кількох."], src: ["Science News Explores", "https://www.snexplores.org/article/heres-why-scientists-want-a-good-quantum-computer"] },
    { t: 1, q: ["Standards for quantum-safe locks already exist.", "Стандарти для квантостійких замків уже є."], a: ["The US institute NIST published the first three in August 2024. Now networks are moving over, step by step.", "Американський інститут NIST видав перші три в серпні 2024-го. Тепер мережі переходять на них крок за кроком."], src: ["NIST", "https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards"] }
  ];

  /* ---------------------------------------------------------------- version 0.1: a drawing of 22 x 18 pixels that can look, talk and wave */
  const SKIN = { a: "#ff6a55", b: "#2a2470", c: "#6f6ad0", s: "#e9defa" }, WHITE = "#f5eaff", BLUSH = "#ff9aa8", NIGHT = "#140c31", PINK = "#ff6f8f", GOLD = "#ffd28a", ICE = "#8fe9ff";
  const BODY = St.OLD.map(r => [...r].map(c => "wpm".includes(c) ? "b" : c)), GX = 5, GY = 6, GW = 32, GH = 26, cv = D.canvas(GW, GH), cx = cv.getContext("2d");
  const TODO = [[14, 17], [15, 17], [13, 16], [14, 16], [15, 16], [16, 16], [19, 13], [18, 13], [17, 13], [17, 14], [16, 14], [12, 0], [13, 0], [14, 0], [15, 0], [16, 1], [17, 1], [4, 12], [3, 12], [9, 5]];      // nobody ever finished these
  const spread = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return v - Math.floor(v); };
  const EYES = { smile: [[5, 7], [6, 7], [7, 7], [4, 8], [8, 8]], shut: [[5, 8], [6, 8], [7, 8]], sad: [[4, 7], [8, 7], [5, 8], [6, 8], [7, 8]], tight: [[4, 6], [5, 7], [6, 8], [5, 9], [4, 10]] };
  const MOUTH = { smile: [[9, 10], [10, 10], [10, 11]], talk: [[9, 10], [10, 10], [9, 11], [10, 11], [10, 12]], o: [[10, 10], [10, 11]], line: [[9, 11], [10, 11]], sad: [[10, 10], [9, 11]], laugh: [[8, 10], [9, 10], [10, 10], [9, 11], [10, 11], [10, 12]] };
  const O = A.old = { show: false, x: 105, y: PAD + 2, u: 6.8, a: 1, rot: 0, sq: 0, sqv: 0, talk: 0, eyes: "smile", mouth: "smile", lx: 0, whole: 0, fade: 0, name: 0, la: 0, ra: 0, lock: "", lk: 1, lx2: 0, ph: 0, glow: 1, key: "", head: () => [O.x, O.y - 19.6 * O.u - 12] };
  let wink = 2, winking = false; const LOCK_Y = 2.3;                      // where the lock hangs, in his pixels above the ground
  function sprite() {
    const talking = O.talk > 0 && Math.sin(St.clock * 22) > -0.1, eyes = winking && (O.eyes === "open" || O.eyes === "wide") ? "shut" : O.eyes, mouth = talking ? "talk" : O.mouth, done = O.whole * TODO.length, w = Math.floor(St.clock * 5) % 2;
    const key = [eyes, mouth, O.lx, done | 0, O.fade * 60 | 0, O.name, O.la, O.ra, O.la > 1 || O.ra > 1 ? w : 0].join(); if (key === O.key) return cv; O.key = key; cx.clearRect(0, 0, GW, GH);
    const dot = (i, j, c) => { if (spread(i, j) < O.fade) return; cx.fillStyle = c; cx.fillRect(GX + i, GY + j, 1, 1); }, both = (l, c) => l.forEach(([i, j]) => { dot(i, j, c); dot(21 - i, j, c); });
    BODY.forEach((r, j) => r.forEach((c, i) => { if (!SKIN[c]) return; const k = TODO.findIndex(q => q[0] === i && q[1] === j); if (k >= done) { cx.fillStyle = "rgba(170,140,255,.26)"; cx.fillRect(GX + i, GY + j, 1, 1); } else dot(i, j, SKIN[c]); }));
    [["la", -2], ["ra", 22]].forEach(([k, i]) => { const v = O[k], j = v === 0 ? 13 : v === 1 ? 5 : v === 2 ? 4 + w * 2 : 10; [0, 1].forEach(q => { dot(i + q, j, SKIN.c); dot(i + q, j + 1, SKIN.b); }); });
    if (EYES[eyes]) both(EYES[eyes], WHITE); else {                       // open eyes: for the first time in his life
      const h = eyes === "wide" ? 5 : 4; for (const x0 of [4, 14]) { for (let i = 0; i < 4; i++) for (let j = 0; j < h; j++) dot(x0 + i, 10 - h + j, WHITE); const q = x0 + 1 + O.lx, y = eyes === "wide" ? 7 : 7; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => dot(q + i, y + j, i + j ? NIGHT : "#8f7bff")); }
    }
    both([[5, 10]], BLUSH); both(MOUTH[mouth] || MOUTH.smile, mouth === "talk" || mouth === "laugh" ? PINK : "#7a2a5a"); if (O.name) dot(13, 3, GOLD); return cv;
  }
  const old8 = (() => { let c = null; return () => { if (!c && IMG["lock-old"]) { c = D.canvas(15, 18); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(IMG["lock-old"], 0, 0, 15, 18); } return c; }; })();
  function drawOld(g, dt) {
    if (!O.show || O.a < 0.01) return; O.sqv += (-O.sq * 520 - O.sqv * 17) * dt; O.sq += O.sqv * dt; wink -= dt; if (wink < 0) { winking = !winking; wink = winking ? 0.12 : rnd(1.6, 4.4); }
    const u = O.u, c = sprite(), bob = RM ? 0 : Math.floor(St.clock * 2.6 + O.ph) % 2 * u * 0.5, w = GW * u, h = GH * u, ground = W.scene === "city" ? 752 : PAD + 2;
    g.globalAlpha = 0.34 * O.a; g.fillStyle = "#05030a"; g.beginPath(); g.ellipse(O.x, ground + 3, 9 * u * clamp(1 - (ground - O.y) / 300, 0.2, 1), 1.5 * u, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    if (O.glow && W.day < 0.9) { g.globalCompositeOperation = "lighter"; b.spot(O.x, O.y - 9 * u, 21 * u, "#8f7bff", 0.2 * O.glow * O.a); g.globalCompositeOperation = "source-over"; }
    g.save(); g.translate(O.x, O.y); g.rotate(O.rot); g.scale(1 - O.sq * 0.7, 1 + O.sq); g.imageSmoothingEnabled = false; g.globalAlpha = O.a; g.drawImage(c, -(GX + 11) * u, -(GY + 18) * u - bob, w, h);
    if (O.lock) { const k = O.lk * u / 6.8, ly = -LOCK_Y * u - bob; if (O.lock === "old") { const q = old8(); if (q) g.drawImage(q, -20 * k, ly - 25 * k, 40 * k, 48 * k); } else { g.imageSmoothingEnabled = true; b.pic("lock-pq", 0, ly - 2 * k, 48 * k, 0, 0.5, 0.5, O.a); } }
    g.imageSmoothingEnabled = true; g.restore();
  }
  St.SCENES.old = drawOld;

  /* ---------------------------------------------------------------- the picture of Sector 7, pixel by pixel */
  const wall = D.canvas(100, 100), wx = wall.getContext("2d"); let wallN = 0;
  const ink = i => { const c = QS.colour(i); return `rgb(${c[0]},${c[1]},${c[2]})`; };
  function wallTo(n) {
    n = clamp(Math.floor(n), 0, QS.ALL); if (n < wallN) { wx.clearRect(0, 0, 100, 100); wallN = 0; } const o = QS.order;
    for (; wallN < n; wallN++) { wx.fillStyle = ink(wallN); wx.fillRect(o[wallN] % 100, o[wallN] / 100 | 0, 1, 1); }
  }

  /* ---------------------------------------------------------------- place 1: the door at the end of the corridor */
  const DX = -215, DS = 430, DY = 239, GT = { open: 0, hole: 1, wave: -1, hot: 0 };
  const lastP = () => { const p = QS.order[QS.ALL - 1]; return [DX + (p % 100 + 0.5) * DS / 100, DY + ((p / 100 | 0) + 0.5) * DS / 100]; };
  function backdrop(g, name) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#070512"; g.fillRect(0, 0, V.W, V.H); b.view(1); if (IMG[name]) g.drawImage(IMG[name], -1000, 0, 2000, 1000); g.fillStyle = "#0b0719"; g.fillRect(-1200, 997, 2400, 500); }
  function paper(g, x, y) {
    g.save(); g.translate(x, y); g.rotate(-0.07); g.globalAlpha = 0.4; g.fillStyle = "#05030a"; g.fillRect(-55, -44, 116, 94); g.globalAlpha = 1; g.fillStyle = "#fff0d2"; g.fillRect(-58, -48, 116, 94); g.fillStyle = "rgba(255,122,82,.75)"; g.fillRect(-22, -58, 44, 18);
    g.fillStyle = "#3a1c4a"; g.textAlign = "center"; const l = t("note5").split("|"); [20, 20, 17].forEach((z, i) => { g.font = `800 ${z}px ${b.FD}`; g.fillText(l[i], 0, -14 + i * 25, 106); }); g.restore();
  }
  St.SCENES.gate = (g, dt) => {
    backdrop(g, "gate"); wallTo(QS.ALL - (GT.hole ? 1 : 0)); const h = DS / 2, s = GT.open * h;
    g.save(); g.beginPath(); g.rect(DX, DY, DS, DS); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(wall, 0, 0, 50, 100, DX - s, DY, h, DS); g.drawImage(wall, 50, 0, 50, 100, DX + h + s, DY, h, DS); g.imageSmoothingEnabled = true;
    if (GT.open > 0) { g.fillStyle = "rgba(255,214,160,.9)"; g.fillRect(DX + h - s - 3, DY, 3, DS); g.fillRect(DX + h + s, DY, 3, DS); } else { g.fillStyle = "rgba(8,4,18,.6)"; g.fillRect(-1, DY, 2, DS); }
    if (GT.wave >= 0) { const [x, y] = lastP(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 3; i++) { const r = GT.wave * 720 - i * 70; if (r < 4) continue; g.globalAlpha = 0.5 * (1 - GT.wave) * (1 - i * 0.3); g.strokeStyle = ["#fff6e0", "#ffc48a", "#ff6f8f"][i]; g.lineWidth = 46; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    if (GT.open < 0.98) paper(g, DX + 84 - s, DY + 78); g.restore();
    g.save(); g.beginPath(); g.rect(-1000, DY + DS, 2000, 340); g.clip(); g.translate(0, DY + DS); g.scale(1, -0.62); g.globalAlpha = 0.13 * (1 - GT.open); g.drawImage(wall, DX, -DS, DS, DS); g.restore(); g.globalAlpha = 1;
    if (GT.hole) { const [x, y] = lastP(), k = DS / 100, q = 0.5 + 0.5 * Math.sin(St.clock * 6); g.fillStyle = q > 0.5 ? "#ffffff" : "#1a1030"; g.fillRect(x - k / 2, y - k / 2, k, k); if (GT.hot) { g.globalAlpha = GT.hot; for (let i = 0; i < 2; i++) { const u = (St.clock * 0.9 + i / 2) % 1; g.globalAlpha = GT.hot * (1 - u); g.strokeStyle = "#ffe2c2"; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 8 + u * 30, 0, TAU); g.stroke(); } g.globalAlpha = 1; } }
    if (GT.open > 0) { g.globalCompositeOperation = "lighter"; b.spot(0, 470, 190 + 240 * GT.open, "#ffbe7a", 0.5 * GT.open); g.globalCompositeOperation = "source-over"; }
    b.proofy(P); b.fx();
  };

  /* ---------------------------------------------------------------- place 2: the lift. y is the floor it is at */
  const LF = { y: 0, dark: 0, jolt: 0 }, FLOORS = ["proofs", "snacks", "passwords", "nfts", "tomorrow", "keys"], PITCH = 640;
  St.SCENES.lift = (g, dt) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#0b0718"; g.fillRect(0, 0, V.W, V.H); b.view(1); const off = LF.y * PITCH, hw = V.vw / 2 / Math.min(1, St.cam.z) + 60;
    for (let k = Math.floor((off - 700) / 160); k < (off + 1400) / 160; k++) { const y = k * 160 - off; g.fillStyle = k % 2 ? "#1a1233" : "#1e153b"; g.fillRect(-hw, y, hw * 2, 158); g.fillStyle = "rgba(160,130,255,.16)"; g.fillRect(-hw, y, hw * 2, 2); g.fillStyle = "#0d0820"; [-1, 1].forEach(q => { for (let x = 300; x < hw; x += 170) g.fillRect(q * x - 2, y, 4, 158); }); }
    [-1, 1].forEach(q => { g.fillStyle = "#3a2f62"; g.fillRect(q * 252 - 9, -300, 18, 1800); g.fillStyle = "#ffb072"; for (let k = Math.floor(off / 80) - 5; k < off / 80 + 16; k++) { g.globalAlpha = 0.55; g.fillRect(q * 252 - 3, k * 80 - off, 6, 22); } g.globalAlpha = 1; });
    for (let i = 1; i <= 7; i++) {
      const y = 352 + (i - LF.y) * PITCH; if (y < -420 || y > 1500) continue; const w = 444, h = 296, im = IMG["fl-" + FLOORS[i - 1]];
      g.fillStyle = "#4a3d7a"; b.rr(-w / 2 - 12, y - h / 2 - 12, w + 24, h + 24, 14); g.fill(); g.save(); b.rr(-w / 2, y - h / 2, w, h, 8); g.clip(); g.fillStyle = "#050309"; g.fillRect(-w / 2, y - h / 2, w, h); if (im) g.drawImage(im, -w / 2, y - h / 2, w, h); g.restore();
      const on = i < 7 || Math.sin(St.clock * 9) + Math.sin(St.clock * 23) > 0.3; g.fillStyle = "#120a26"; b.rr(-180, y - h / 2 - 62, 360, 44, 10); g.fill(); g.textAlign = "left"; g.fillStyle = on ? (i === 7 ? "#ff5a78" : "#ffb072") : "#4a2438"; g.font = `800 30px ${b.FD}`; g.fillText("−" + i, -168, y - h / 2 - 29);
      const nm = i < 7 ? t("fl" + i) : "░░░░░░"; g.fillStyle = on ? "#fff3e2" : "#4a3a5c"; g.font = `700 22px ${b.FD}`; g.fillText(nm, -116, y - h / 2 - 32, 284);
      if (i === 4) { g.fillStyle = "#e6d8ff"; g.textAlign = "center"; for (let k = 0; k < 3; k++) { const u = (St.clock * 0.35 + k / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI); g.font = `800 ${13 + u * 15}px ${b.FD}`; g.fillText("z", -118 + k * 141 + u * 18, y - 14 - u * 66); } g.globalAlpha = 1; }
    }
    if (LF.dark > 0) { g.globalAlpha = LF.dark * 0.9; g.fillStyle = "#04020a"; g.fillRect(-hw, -400, hw * 2, 2000); g.globalAlpha = 1; }
    LF.jolt = Math.max(0, LF.jolt - dt * 2.6); const q = Math.sin(LF.jolt * 26) * LF.jolt * 9; if (IMG.cabin) { g.globalAlpha = 1; g.drawImage(IMG.cabin, -1000, q, 2000, 1000); } b.proofy(P); b.fx();
  };

  /* ---------------------------------------------------------------- place 3: Sector 7 */
  const FX = -203, FY = 47, FS = 406, EY = { a: 0, x: -144, y: 628 }, SW = { on: false, slots: [], heat: 0, note: 0 }, lamp = D.canvas(2, 2), lx = lamp.getContext("2d");
  const LT = W.torch = { on: false, x: 0, y: 500, tx: 0, ty: 500, r: 128, a: 0, next: null, to(x, y) { if (x === 0 && y === St.PY && LT.next) [x, y] = LT.next(); LT.tx = x; LT.ty = y; } };
  function torch(g, dt) {                                                // the lit room seen through a circle of light
    LT.a = clamp(LT.a + (LT.on ? dt * 3 : -dt * 2), 0, 1); if (LT.a <= 0 || !IMG["sector-lit"]) return; const k = 1 - Math.pow(0.0006, dt); LT.x = lerp(LT.x, LT.tx, k); LT.y = lerp(LT.y, LT.ty, k);
    const w = Math.ceil(V.W / 2), h = Math.ceil(V.H / 2), m = g.getTransform(), r = LT.r * (1 + 0.03 * Math.sin(St.clock * 9)) * LT.a; if (lamp.width !== w || lamp.height !== h) { lamp.width = w; lamp.height = h; }
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = "source-over"; lx.clearRect(0, 0, w, h); lx.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2); const q = lx.createRadialGradient(LT.x, LT.y, r * 0.2, LT.x, LT.y, r * 1.35); q.addColorStop(0, "#000"); q.addColorStop(0.6, "rgba(0,0,0,.85)"); q.addColorStop(1, "rgba(0,0,0,0)"); lx.fillStyle = q; lx.fillRect(LT.x - r * 1.4, LT.y - r * 1.4, r * 2.8, r * 2.8); lx.globalCompositeOperation = "source-in"; lx.drawImage(IMG["sector-lit"], -1000, 0, 2000, 1000);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(lamp, 0, 0, V.W, V.H); g.restore(); g.globalCompositeOperation = "lighter"; b.spot(LT.x, LT.y, r * 1.5, "#ffd9a0", 0.3 * LT.a); g.globalCompositeOperation = "source-over";
  }
  function inFrame(g) {
    if (!W.wall && !wallN) return; g.save(); g.beginPath(); g.rect(FX, FY, FS, FS); g.clip(); if (wallN) { g.globalAlpha = W.wallA; g.imageSmoothingEnabled = false; g.drawImage(wall, FX, FY, FS, FS); g.imageSmoothingEnabled = true; g.globalAlpha = 1; }
    if (W.wall) { if (W.wall !== "static") { g.fillStyle = "#14060f"; g.fillRect(FX, FY, FS, FS); St.face(W.screen.face || "grin", 0, FY + FS / 2 - 4, 330, 330, W.screen.talk || 0, true); } for (let i = 0; i < (W.wall === "static" ? 120 : 26); i++) { g.fillStyle = `rgba(${Math.random() < 0.4 ? "255,61,143" : "214,200,255"},${Math.random() * 0.5})`; g.fillRect(FX + Math.random() * FS, FY + Math.random() * FS, rnd(8, 110), rnd(2, 6)); } g.fillStyle = "rgba(0,0,0,.2)"; for (let i = 0; i < FS; i += 5) g.fillRect(FX, FY + i, FS, 1.6); } g.restore();
  }
  function plate(g) {
    const a = Math.max(Math.min(1, W.lit * 1.4), LT.a * clamp(1.5 - Math.hypot(LT.x, LT.y - 494) / 90, 0, 1)); if (a < 0.02) return; g.globalAlpha = a; const q = g.createLinearGradient(0, 478, 0, 511); q.addColorStop(0, "#ffd08a"); q.addColorStop(1, "#c47a35"); g.fillStyle = q; b.rr(-68, 478, 136, 33, 5); g.fill(); g.fillStyle = "#3a1608"; g.textAlign = "center"; g.font = `800 17px ${b.FD}`; g.fillText(W.count ? T.num(W.count) : "VERSION 0.1", 0, 501, 126); g.globalAlpha = 1;
  }
  function eyesInBox(g) { if (EY.a <= 0.01) return; g.globalAlpha = EY.a; g.fillStyle = WHITE; const k = 3.2; for (const s of [-1, 1]) [[-1, 0], [0, 0], [1, 0], [-2, 1], [2, 1]].forEach(([i, j]) => g.fillRect(EY.x + s * 13 + i * k - k / 2, EY.y + j * k, k, k)); g.globalAlpha = 1; }
  function beam(g) {
    if (!(W.beam > 0) || !A.q.show) return; const y0 = A.q.y + 481, x1 = O.x, y1 = O.y - LOCK_Y * O.u, k = W.beam; g.globalCompositeOperation = "lighter"; for (let i = 0; i < 3; i++) { g.globalAlpha = [0.2, 0.34, 0.8][i] * (0.75 + 0.25 * Math.sin(St.clock * 40 + i)); g.strokeStyle = ["#2f9dff", ICE, "#ffffff"][i]; g.lineWidth = [34, 17, 5][i] * (0.35 + k); g.lineCap = "round"; g.beginPath(); g.moveTo(0, y0); g.lineTo(x1, y1); g.stroke(); } b.spot(x1, y1, 50 + 60 * k, ICE, 0.6 * k); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  }
  function locks(g) {                                                    // the fresh lock, the melted ones and MIMIC's link
    if (!SW.on) return; const y1 = O.y - LOCK_Y * O.u; g.lineWidth = 7; g.strokeStyle = "rgba(10,6,24,.7)"; g.beginPath(); g.arc(O.x, y1, 44, 0, TAU); g.stroke(); g.strokeStyle = SW.heat > 0.7 ? "#ffffff" : ICE; g.beginPath(); g.arc(O.x, y1, 44, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(SW.heat, 0, 1)); g.stroke();
    g.textAlign = "center"; g.font = `700 17px ${b.FD}`; const tw = g.measureText(t("swSame")).width + 46; g.fillStyle = "rgba(18,10,38,.86)"; b.rr(O.x - tw / 2, O.y + 16, tw, 32, 16); g.fill(); g.fillStyle = "#7ddca6"; g.beginPath(); g.arc(O.x - tw / 2 + 18, O.y + 32, 6, 0, TAU); g.fill(); g.fillStyle = "#e9ffef"; g.fillText(t("swSame"), O.x + 9, O.y + 38);
    for (const s of SW.slots) {
      if (s.s <= 0.01) continue; const y = s.y + Math.sin(St.clock * 2.2 + s.x) * 5, f = s.kind === "fresh", p = f ? 1 + 0.06 * Math.sin(St.clock * 8) : 1; g.save(); g.translate(s.x, y); g.scale(s.s * p, s.s * p);
      if (f) { g.globalCompositeOperation = "lighter"; b.spot(0, 0, 92, "#ffb072", 0.75); g.globalCompositeOperation = "source-over"; } g.fillStyle = f ? "rgba(64,36,96,.92)" : s.kind === "ice" ? "rgba(12,44,62,.92)" : "rgba(70,8,44,.94)"; g.strokeStyle = f ? "#ffd9ac" : s.kind === "ice" ? "#4fb8dc" : "#ff4f9e"; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 47, 0, TAU); g.fill(); g.stroke();
      if (s.kind === "link") { g.strokeStyle = "#ffd0e6"; g.lineWidth = 5; g.lineJoin = "round"; g.beginPath(); g.moveTo(-22, 2); g.lineTo(0, -20); g.lineTo(22, 2); g.moveTo(-15, -2); g.lineTo(-15, 18); g.lineTo(15, 18); g.lineTo(15, -2); g.stroke(); g.fillStyle = "#ffd0e6"; g.font = `800 12.5px ${b.FD}`; g.fillText(t("swHouse"), 0, 35, 84); } else { b.pic("lock-pq", 0, -2, 56); if (s.kind === "ice") { g.globalAlpha = 0.62; g.fillStyle = "#0f3a50"; g.beginPath(); g.arc(0, 0, 45, 0, TAU); g.fill(); g.globalAlpha = 1; g.strokeStyle = "#bff2ff"; g.lineWidth = 2.5; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 7); g.lineTo(0, 30); g.moveTo(-7, 23); g.lineTo(0, 16); g.lineTo(7, 23); g.stroke(); } } }
      g.restore();
    }
  }
  St.SCENES.sector = (g, dt, s, ft) => {
    backdrop(g, "sector-dark"); if (W.lit > 0.004 && IMG["sector-lit"]) { g.globalAlpha = Math.min(1, W.lit); g.drawImage(IMG["sector-lit"], -1000, 0, 2000, 1000); g.globalAlpha = 1; } torch(g, dt); inFrame(g); plate(g);
    if (W.pink > 0) { g.globalCompositeOperation = "lighter"; b.spot(0, 250, 620, "#ff2d8a", W.pink * (0.34 + 0.05 * Math.sin(St.clock * 7))); g.globalCompositeOperation = "source-over"; }
    if (W.dark > 0) { g.globalAlpha = W.dark * 0.6; g.fillStyle = "#05020c"; g.fillRect(-1100, -100, 2200, 1200); g.globalAlpha = 1; if (W.wall) inFrame(g); }
    if (!P.bare) b.reflect(P, false); b.q(A.q, dt); eyesInBox(g); beam(g); if (s && !St.B.off) b.ring(s, ft); b.proofy(P); drawOld(g, dt); if (s && !St.B.off) b.foes(s, ft); locks(g); b.mimic(A.mimic); b.fx(); if (W.frost > 0) b.frost();
  };

  /* ---------------------------------------------------------------- small helpers of the scenes */
  function stand(lit, o) {                                               // Sector 7 with both of them on the old pad
    Object.assign(W, { scene: "sector", lit, day: 0, frost: 0, dark: 0, pink: 0, alarm: 0, holo: 0, feed: 0, fog: 0, chop: 0, charge: 0, iris: 1, wall: "", wallA: 1, count: 0, beam: 0 }); W.screen.mode = "chart"; W.screen.face = "grin"; SW.on = false; LT.on = false; EY.a = 0;
    [P, O, A.q, A.mimic, W].forEach(St.halt); A.mimic.show = A.q.show = A.fake.show = A.mask.show = false; A.mimic.rot = 0; Object.assign(P, { show: true, x: -108, y: 598, k: 0.5, rot: 0, sx: 1, sy: 1, a: 1, talk: 0, pix: 0, glitch: 0, ring: true, bare: false, zzz: false, hover: 1, flip: 1 }); Object.assign(O, { show: true, x: 108, y: PAD + 2, u: 6.8, a: 1, rot: 0, sx: 1, talk: 0, fade: 0, name: 0, la: 0, ra: 0, lx: 0 }, o); O.hy = null;
  }
  const face8 = (eyes, mouth, la, ra) => { if (eyes) O.eyes = eyes; if (mouth) O.mouth = mouth; if (la != null) O.la = la; if (ra != null) O.ra = ra; };
  const onP = (z, ms, o) => shot(Object.assign({ x: P.x * 0.82, y: 92, z: fit(250, z || 1.6) }, o), ms == null ? 320 : ms, "out"), onO = (z, ms, o) => shot(Object.assign({ x: O.x * 0.82, y: 132, z: fit(230, z || 1.75) }, o), ms == null ? 320 : ms, "out");
  const blip = (...n) => n.forEach((k, i) => setTimeout(() => Snd.play("blip", k), i * 75));
  async function once(G, k) { await Story.taps(1, k); Snd.play("click"); }
  async function pickOne(G, ms, hit, tick) {                             // one tap in time, or null. A tap into nothing does not count
    let v = null, gone = false; const arm = () => G.choose(hit).then(a => { if (gone) return; if (a === "miss") { Snd.play("fizz"); arm(); } else v = a; }, () => { gone = true; }); arm();
    for (let q = 0; q < ms && v === null; q += 33) { await wait(33); if (tick) tick(q / ms); } gone = true; if (v === null) G.unchoose(); return v;
  }
  const END = { x: 0, y: 0, z: 1, r: 0 };
  const wide = (z, y, w) => { const k = fit(w || 470, z); return { z: k, y: y * (k - 1) / (z - 1) }; };      // a general view: a phone shows all of it as it is, a wide screen comes closer

  /* ---------------------------------------------------------------- the scenes */
  const SC = {
    gate: {
      async run(G) {
        const [x0, y0] = lastP(); Object.assign(W, { scene: "gate", day: 0, frost: 0, dark: 0, pink: 0, alarm: 0, fog: 0, iris: 1, wall: "", beam: 0, lit: 0 }); Object.assign(GT, { open: 0, hole: 1, wave: -1, hot: 0 }); St.halt(P); O.show = false; A.mimic.show = A.q.show = A.fake.show = false; Object.assign(P, { show: true, x: 146, y: 640, k: 0.38, rot: 0, sx: 1, sy: 1, a: 1, pix: 0, glitch: 0, talk: 0, ring: true, zzz: false, hover: 0.8, flip: 1 }); look("think", "up", "line");
        Snd.music("story"); shot({ x: 0, y: -50, z: 2.6 }, 0); shot(wide(1.34, -84), 4300); caption("cap2a", 3600); await wait(2700); await say("low", "2a1", { after: 500 });
        look("down", "wide", "line"); shot({ x: 104, y: 112, z: 1.9, r: -0.02 }, 260, "out"); await say("proofy", "2a2", { hold: 1100 });
        shot({ x: DX + 84, y: DY + 78 - V.cy + 6, z: 2.3 }, 900); look("think", "up", "o"); await wait(800); await say("proofy", "2a3");
        // the last pixel, and everything begins to move
        shot({ x: x0 * 0.8, y: y0 - V.cy + 12, z: 2.7 }, 900); St.tween(GT, { hot: 1 }, 700); look("up", "up", "smile"); await wait(800); await once(G, "hLast");
        St.part({ k: "tx", x: x0 + 70, y: y0 + 150, r: 9, vy: -60, vr: 7, d: 1.7, to: [x0, y0] }); Snd.play("whoosh", 1); await wait(540); GT.hole = 0; GT.hot = 0; Snd.play("gold"); St.burst(x0, y0, 16, { k: "px", cs: ["#fff6e0", "#ffc48a", "#ff6f8f"], v0: 30, v1: 190, r: 2.4, d: 1.5 }); St.pop(T.num(QS.GOAL), x0, y0 - 34, { size: 24, c: "#ffe6c4", d: 0.7 }); St.tween(GT, { wave: 1 }, 1700, "lin"); await wait(420); shot(wide(1.34, -84), 900); await wait(1250);
        Snd.play("thud"); St.shake(0.7); look("down", "wide", "o"); hop(P, 34); await wait(420); Snd.play("clank"); St.tween(GT, { open: 1 }, 1900, "io"); for (let i = 0; i < 5; i++) { St.shake(0.26); for (let k = 0; k < 4; k++) St.part({ x: rnd(-200, 200), y: DY + rnd(0, 20), vy: rnd(20, 90), vx: rnd(-30, 30), c: "#ffd9ac", r: rnd(2, 5), d: 1.1 }); await wait(260); } look("up", "open", "smile"); await say("proofy", "2a4");
        St.tween(P, { x: 0, y: 604, k: 0.44 }, 760, "io"); shot({ y: -10, z: 1.55 }, 900, "in"); await wait(560); Snd.play("whoosh", 1); await D.cover({ in: 0.28, out: 0.6 });
      }, end() { St.halt(GT); Object.assign(GT, { open: 1, hole: 0, hot: 0, wave: -1 }); tip(); shot(END, 0); }
    },
    lift: {
      solid: true, async run(G) {
        W.scene = "lift"; St.halt(LF); St.halt(P); Object.assign(LF, { y: 0, dark: 0, jolt: 0 }); Object.assign(P, { show: true, x: 0, y: 606, k: 0.5, rot: 0, sx: 1, sy: 1, ring: true, hover: 0.7, flip: 1 }); look("down", "open", "smile"); Snd.music("calm"); shot(wide(1.3, -44), 0); await wait(700); await say("proofy", "2b1");
        for (let i = 1; i <= 7; i++) {
          await once(G, "hDown"); const last = i === 7; Snd.play("clank"); LF.jolt = 1; St.shake(0.22); P.sqv = 6; look(i % 2 ? "up" : "think", ["", "up", "wide", "up", "happy", "flat", "open", "wide"][i], i === 4 ? "o" : "smile"); St.tween(LF, { y: i }, last ? 1700 : 820, "io"); for (let k = 0; k < 8; k++) St.part({ x: rnd(-200, 200), y: 760, vy: rnd(-900, -500), c: "#8f7bff", r: rnd(2, 5), d: 1.6 });
          if (last) { St.tween(LF, { dark: 0.72 }, 1300); Snd.music("off"); await wait(1500); Snd.play("thud"); St.shake(0.6); LF.jolt = 1; } else { await wait(760); Snd.play("tick", i); if (i === 2) St.burst(0, 300, 8, { k: "star", c: "#ffc489", v1: 220 }); if (i === 6) { shot({ y: -96, z: 1.3 }, 500); look("think", "open", "line"); await say("proofy", "2b2"); shot(wide(1.3, -44), 400); } }
        }
        look("down", "wide", "line"); shot({ y: 46, z: 1.24, r: 0.02 }, 600); await say("proofy", "2b3"); Snd.play("whoosh"); await D.cover({ in: 0.3, out: 0.8 });
      }, end() { St.halt(LF); Object.assign(LF, { y: 7, dark: 0 }); tip(); shot(END, 0); }
    },
    dark: {
      solid: true, still: true, async run(G) {
        stand(0, { show: false, whole: 0, eyes: "smile", mouth: "smile", lock: "", glow: 0.6 }); wallTo(0); Object.assign(P, { x: 130, y: 862, k: 0.36, hover: 0.6, ring: false, bare: true }); look("down", "wide", "o"); shot(wide(1.4, 138), 0); Snd.music("sad"); caption("cap2c", 3600); Object.assign(LT, { on: true, a: 0, x: 0, y: 800, tx: 0, ty: 640, r: 138 }); await wait(900); tip("hShine");
        const THINGS = [{ id: "plate", x: 0, y: 486, line: "2c1" }, { id: "cactus", x: 138, y: 604, line: "2c2" }, { id: "box", x: EY.x, y: EY.y, line: "2c3" }], seen = new Set(); let on = null, dwell = 0, idle = 0, shy = 0; LT.next = () => { const n = THINGS.find(q => !seen.has(q.id)) || THINGS[2]; return [n.x, n.y]; };
        while (seen.size < 3) {
          await wait(50); shy = Math.max(0, shy - 0.05); const c = THINGS.find(q => !seen.has(q.id) && Math.hypot(q.x - LT.x, q.y - LT.y) < 74); idle += 0.05;
          if (c !== on) { on = c; dwell = 0; } if (!c) { if (EY.a > 0 && !St.moving(EY)) St.tween(EY, { a: 0 }, 120); if (idle > 9) { idle = 5; const [x, y] = LT.next(); St.burst(x, y, 7, { k: "star", c: "#ffe2c2", v0: 10, v1: 90, d: 1 }); Snd.play("tick", 5); } continue; }
          dwell += 0.05; if (c.id === "box" && seen.size < 2) { if (dwell > 0.2 && !shy) { shy = 2.4; EY.a = 1; blip(12, 7); await wait(420); St.tween(EY, { a: 0 }, 90); } continue; }      // somebody in the box is shy until everything else is found
          if (dwell < 0.35) continue; seen.add(c.id); idle = 0; tip(); LT.tx = c.x; LT.ty = c.y; if (c.id === "box") { EY.a = 1; blip(12, 12, 7); await wait(300); EY.a = 0; await wait(140); EY.a = 1; await wait(500); } else { Snd.play("reveal"); St.burst(c.x, c.y, 10, { k: "star", c: "#ffd9ac", v1: 170 }); } look("think", c.id === "box" ? "wide" : "up", "o"); await say("proofy", c.line); if (seen.size < 3) tip("hShine");
        }
        // he comes out
        St.tween(EY, { a: 0 }, 200); await wait(350); Object.assign(O, { show: true, x: EY.x, y: 700, u: 4.4, a: 0.4, eyes: "smile", mouth: "line", glow: 1 }); St.tween(O, { a: 1 }, 200); for (let i = 0; i < 4; i++) { const x = lerp(EY.x, 96, (i + 1) / 4); St.tween(O, { x, u: lerp(4.4, 6.8, (i + 1) / 4) }, 240, "lin"); hop(O, 34, 110); blip(0 + i * 2); LT.tx = x; LT.ty = 650; await wait(290); } await wait(250); shot({ x: 78, y: 150, z: fit(240, 1.9) }, 700); await say("old", "2c4", { cps: 17, after: 700 });
      }, end() { stand(0.46, { lock: "" }); wallTo(0); LT.a = 0; tip(); shot(END, 0); }
    },
    meet: {
      async run() {
        stand(0); LT.a = 0; Snd.play("click"); Snd.play("reveal"); St.tween(W, { lit: 0.5 }, 700); St.flash(0.18, "#ffd9a0"); look("down", "wide", "o"); face8("smile", "line", 0, 0); shot({ z: 1.12, y: 70 }, 0); shot({ z: 1.2, y: 78 }, 2600); await wait(900); look("down", "flat", "line"); onP(1.6); await say("proofy", "2d1"); onO(1.8); face8("smile", "smile"); await say("old", "2d2", { cps: 18 });
        shot({ x: 88, y: 112, z: fit(190, 2.3) }, 500); face8(null, null, 1, 0); await during(say("old", "2d3", { cps: 18, after: 900 }), [[2700, () => { O.name = 1; blip(12, 16, 19); St.burst(O.x + 2 * O.u, O.y - 15 * O.u, 7, { k: "star", c: GOLD, v1: 120, r: 4 }); }]]); O.name = 0; face8(null, null, 0, 0);
        onP(1.75, 500, { y: 84 }); look("down", "flat", "line"); P.rot = -0.04; await say("proofy", "2d4", { after: 700 }); onO(1.95); face8("sad", "line"); await wait(500); await say("old", "2d5", { cps: 14, after: 800 }); P.rot = 0;
      }, end() { stand(0.5, { eyes: "smile", mouth: "smile", lock: "old" }); shot(END, 0); }
    },
    oldlock: {
      solid: true, async run(G) {
        stand(0.5, { eyes: "smile", mouth: "smile", lock: "old" }); look("think", "up", "line"); shot({ z: 1.16, y: 74 }, 400); await say("proofy", "2e1"); onO(1.8); face8("smile", "smile", 0, 3); await say("old", "2e2", { cps: 18 }); shot({ x: 104, y: 160, z: fit(190, 2.5) }, 500); await wait(400); await once(G, "hOld");
        O.lock = ""; Snd.play("clank"); O.sqv = -6; St.part({ k: "img", img: "lock-old", x: O.x, y: O.y - 40, vx: -70, vy: -240, g: 820, vr: -5, r: 25, d: 0.8 }); St.pop(t("opened"), O.x, O.y - 150, { size: 22, c: "#8fe9ff", d: 0.7 }); face8("shut", "o", 0, 0); await wait(900); face8("sad", "line"); await say("old", "2e3", { cps: 17 }); onP(1.5); look("up", "wide", "o"); await say("proofy", "2e4", { hold: 700 });
      }, end() { stand(0.5, { eyes: "sad", mouth: "line", lock: "" }); tip(); shot(END, 0); }
    },
    mask: {
      async run() {
        stand(0.5, { eyes: "sad", mouth: "line", lock: "" }); Snd.music("off"); for (let i = 0; i < 3; i++) { Snd.play("glitch"); W.wall = i % 2 ? "" : "static"; W.lit = i % 2 ? 0.5 : 0.1; await wait(150); } Snd.music("tense"); W.wall = "mimic"; W.screen.face = "grin"; St.tween(W, { pink: 1, lit: 0.22 }, 300); St.shake(0.5); look("up", "wide", "o"); face8("tight", "o"); shot({ y: -196, z: 1.2 }, 480); await say("mimic", "2f1");
        shot({ y: -232, z: 1.42, r: 0.03 }, 1500); W.screen.face = "mom"; await say("mimic", "2f2"); onO(1.9, 420); face8("sad", "sad"); St.tween(O, { u: 6 }, 300); await wait(900);
        // and behind him comes the cold
        Snd.play("frost"); St.tween(W, { frost: 0.7 }, 900); W.screen.face = "grin"; shot({ y: -120, z: 1.04 }, 500); Object.assign(A.q, { show: true, y: -760, state: "half", hit: 0, hp: 1, look: 0, looky: 1, rot: 0 }); St.tween(A.q, { y: -232 }, 1200, "io"); for (let i = 0; i < 3; i++) { Snd.play("clank"); St.shake(0.35); await wait(380); } A.q.state = "open"; Snd.play("thud"); shot({ y: -210, z: 1.42 }, 260, "out"); await say("q", "2f3"); W.wall = ""; A.mimic.show = true; Object.assign(A.mimic, { x: 138, y: 60, h: 60, a: 0.3, face: "grin", hl: "open", hr: "point", back: false }); St.tween(A.mimic, { x: 120, y: 250, h: 210, a: 1 }, 460, "back"); Snd.play("reveal"); Snd.say("lol"); shot({ z: 1.06, y: -20 }, 400); await wait(700); await say("mimic", "2f4");
      }, end() { stand(0.26, { eyes: "sad", mouth: "line", lock: "" }); W.pink = 0.7; W.frost = 0.45; Object.assign(A.q, { show: true, y: -232, state: "open", hit: 0, hp: 1, look: 0, looky: 0, rot: 0 }); Object.assign(A.mimic, { show: true, x: 120, y: 250, h: 210, a: 1, face: "grin", rot: 0, hl: "open", hr: "point", back: false }); Snd.music("tense"); shot(END, 0); }
    },
    choice: {
      solid: true, async run(G) {
        onO(1.8, 500); face8("sad", "line", 0, 0); await say("old", "2g1", { cps: 15, after: 500 }); shot({ z: 1.02, y: 10 }, 400); const del = await G.ask("askDel", [["del", "red"], ["keepHim", "amber"]]);
        if (del === 0) {
          // the new one stands on the old one
          Snd.music("off"); Snd.play("glitch"); St.shake(0.5); St.tween(O, { fade: 0.7, a: 0.7 }, 1500, "lin"); shot({ z: 1.14, y: 64 }, 400); for (const n of [90, 62, 44, 30, 22]) { P.pix = n; P.glitch = 0.7; Snd.play("glitch"); await wait(230); } look("down", "wide", "o"); onP(1.6); await say("proofy", "2g2"); onO(1.8); await say("old", "2g3", { cps: 18, after: 500 });
          shot({ z: 1.1, y: 50 }, 300); await once(G, "hUndo"); Snd.play("reveal"); St.flash(0.5, "#ffe2c2"); P.pix = 0; P.glitch = 0.4; St.halt(O); St.tween(O, { fade: 0, a: 1 }, 400); face8("smile", "o"); St.burst(O.x, O.y - 60, 26, { k: "px", cs: ["#ff6a55", "#6f6ad0", "#f5eaff"], v1: 360, r: 5 }); await wait(500);
        } else { A.mimic.face = "angry"; St.shake(0.3); shot({ x: 70, y: -190, z: 1.4 }, 300); await say("mimic", "2g5"); }
        P.pix = 0; look("up", "open", "laugh"); hop(P, 50); onP(1.5, 260); Snd.music("boss"); await say("proofy", "2g4");
      }, end() { St.halt(O); P.pix = 0; P.glitch = 0; O.fade = 0; O.a = 1; tip(); shot(END, 0); }
    },
    swap: {
      solid: true, still: true, async run(G) {
        stand(0.3, { eyes: "tight", mouth: "o", lock: "pq", x: 0 }); W.pink = 0.35; W.frost = 0.2; Object.assign(A.q, { show: true, y: -262, state: "open", hit: 0, hp: 1, look: 0, looky: 0.6, rot: 0 }); Object.assign(P, { x: -160, y: 664, k: 0.28, ring: false }); look("up", "wide", "o"); Snd.music("boss"); const I = A.mimic; Object.assign(I, { show: false, x: 320, y: 196, h: 132, face: "grin", a: 1, rot: 0 });
        const POS = [[-148, 446], [148, 446], [150, 610]], ROUNDS = [["fresh"], ["fresh", "ice"], ["link", "fresh", "ice"], ["ice", "fresh", "link"], ["fresh", "link", "ice"], ["link", "ice", "fresh"]], MS = [7000, 4600, 4400, 3600, 3000, 2600]; shot(wide(1.42, 12, 430), 500); SW.on = true; SW.slots = []; SW.heat = 0; let last = -1, slack = 1; tip("hSwap");
        const hit = (x, y) => { if (Math.abs(x) === 112 && y === 590) { const s = SW.slots.filter(q => (q.x < 0) === (x < 0)); return s.find(q => q.kind === "fresh") || s[0] || "miss"; } let best = "miss", d0 = 78; SW.slots.forEach(s => { const d = Math.hypot(s.x - x, s.y - y); if (d < d0) { d0 = d; best = s; } }); return best; };
        for (let i = 0; i < ROUNDS.length;) {
          if (i === 2 && !I.show) { I.show = true; St.tween(I, { x: 158 }, 500, "back"); say("mimic", "2h1", { cps: 46, hold: 1500 }).catch(() => {}); } if (i === 2) tip();
          let free = [0, 1, 2].sort(() => Math.random() - 0.5); if (free[ROUNDS[i].indexOf("fresh")] === last) free = [free[1], free[2], free[0]]; SW.slots = ROUNDS[i].map((kind, k) => ({ kind, x: POS[free[k]][0], y: POS[free[k]][1], s: 0, p: free[k] })); SW.slots.forEach((s, k) => St.tween(s, { s: 1 }, 260 + k * 60, "back"));
          let beep = 0; const v = await pickOne(G, MS[i] * slack, hit, k => { SW.heat = k; W.beam = 0.15 + k * 0.85; A.q.beam = k; if (k * 8 > beep) { beep++; Snd.play("tick", beep); } O.mouth = k > 0.6 ? "o" : "line"; }); A.q.beam = 0; W.beam = 0;
          if (v && v.kind === "fresh") { last = v.p; St.tween(v, { x: O.x, y: O.y - LOCK_Y * O.u, s: 0.5 }, 170, "in"); await wait(170); SW.slots = []; SW.heat = 0; O.sqv = 6; face8("smile", "laugh"); Snd.play("shield"); Snd.play("prove", "good", 60 + i * 30); St.shock(O.x, O.y - 16, { r: 30, v: 900, w: 20, c: "#ffd9ac" }); St.burst(O.x, O.y - 16, 16, { cs: ["#ffd9ac", "#8fe9ff"], v1: 420 }); A.q.hit = 0.8; St.shake(0.2); i++; slack = 1; await wait(i < ROUNDS.length ? 380 : 700); face8("tight", "line"); }
          else { const why = !v ? "swSlow" : v.kind === "link" ? "swLink" : "swIce"; slack = 1.5; if (v && v.kind === "link") { Snd.play("bite"); I.face = "grin"; Snd.say("lol"); St.burst(v.x, v.y, 14, { k: "px", cs: ["#ff2d8a", "#f3eefb"], v1: 300, r: 5 }); } else Snd.play(v ? "no" : "burn"); St.flash(0.3, v ? "#ff2d63" : ICE); St.shake(0.5); St.pop(t(why), 0, 380, { size: 30, c: v && v.kind === "link" ? "#ff9ac6" : "#bff2ff", d: 0.7, vy: -40 }); face8("tight", "o"); SW.slots.forEach(s => St.tween(s, { s: 0 }, 160)); await wait(1100); face8("tight", "line"); tip(i < 2 ? "hSwap" : undefined); }
        }
        tip(); SW.on = false; I.face = "shock"; face8("smile", "smile", 1, 1); St.tween(P, { x: -112, y: 598, k: 0.5 }, 420); St.tween(O, { x: 60 }, 420); P.ring = true; look("thumbs", "happy", "laugh"); await wait(420); shot({ x: -60, y: 78, z: fit(330, 1.35) }, 420); await say("proofy", "2h2"); onO(1.9); face8("smile", "laugh", 0, 0); O.sqv = -4; await say("old", "2h3", { cps: 18 }); shot({ y: -220, z: 1.5, r: -0.02 }, 420); A.q.state = "half"; await say("q", "2h4");
      }, end() { SW.on = false; SW.slots = []; stand(0.4, { eyes: "smile", mouth: "smile", lock: "pq" }); W.pink = 0.4; W.frost = 0.3; Object.assign(A.q, { show: true, y: -232, state: "half", beam: 0 }); tip(); shot(END, 0); }
    },
    duo: {
      solid: true, still: true, async run(G) {
        const I = A.mimic; Object.assign(I, { show: true, x: 120, y: 230, h: 200, face: "angry", a: 1, rot: 0 }); Snd.play("glitch"); St.shake(0.3); shot({ z: 1.08, y: -20 }, 300); await wait(500); St.tween(I, { y: -340 }, 600, "in"); St.tween(A.q, { y: -760 }, 1300, "in"); Snd.play("whoosh", 1); onO(1.8, 300); face8("smile", "smile", 1, 0); await say("old", "2i1", { cps: 20 }); look("up", "happy", "laugh"); onP(1.5, 260); hop(P, 40); await say("proofy", "2i2"); shot(END, 300);
        St.tween(P, { x: 0, y: St.PY, k: 0.72 }, 420); St.tween(O, { x: 150, u: 4.7 }, 420); St.tween(W, { frost: 0, pink: 0.2, lit: 0.55 }, 600); face8("smile", "laugh", 0, 0); await wait(440); I.show = false; Snd.music("battle"); let n = 0;
        await G.fight({ seed: "duo-7", quarters: [{ waves: ["slow", "mid", "double", "mid"], every: 3, mix: { bot: 5, dart: 2, tank: 1 }, gold: 7, gifts: 9, lead: 0.8 }], safe: true, have: ["session"] }, { coach() { if (++n % 20) return; O.sqv = 3.4; O.ra = n % 40 ? 1 : 0; O.la = n % 40 ? 0 : 1; St.part({ k: "tx", x: O.x, y: O.y - 80, r: 12, vx: rnd(-60, 20), vy: rnd(-260, -160), vr: 5, d: 1.2, to: [P.x, P.y] }); } });
      }, end() { stand(0.5, { eyes: "smile", mouth: "smile", lock: "pq" }); A.q.beam = 0; shot(END, 0); }
    },
    finish: {
      solid: true, async run(G) {
        stand(0.5, { eyes: "sad", mouth: "line", lock: "pq", whole: 0 }); wallTo(0); Snd.music("sad"); look("down", "wide", "o"); St.tween(W, { lit: 0.14 }, 900); St.tween(O, { fade: 0.42 }, 1500, "lin"); onO(1.9, 600); for (let i = 0; i < 4; i++) { St.part({ k: "px", c: "#6f6ad0", x: O.x + rnd(-50, 50), y: O.y - rnd(30, 110), vy: -70, r: 3.4, d: 0.9 }); blip(7 - i * 2); await wait(260); } await say("old", "2j1", { cps: 13, after: 500 }); onP(1.5); look("up", "open", "laugh"); await say("proofy", "2j2");
        const far = wide(1.26, -92, 440); shot({ y: far.y - 20, z: far.z }, 600); Snd.music("fever"); St.tween(O, { x: 0, u: 5.4 }, 400); St.tween(P, { x: -158, y: 650, k: 0.32 }, 400); await wait(420); let had = 0; const N = 30;
        await Story.taps(N, "hRain", (k, i) => { const m = Math.round(QS.ALL * (k < 1 ? k * k * 0.5 + k * 0.5 : 1)), o = QS.order; for (let q = 0; q < 12; q++) { const j = had + Math.floor(Math.random() * Math.max(1, m - had)); if (j >= QS.ALL) break; St.part({ k: "px", c: ink(j), x: rnd(-V.vw / 2, V.vw / 2), y: rnd(-40, 120), vy: rnd(160, 420), r: rnd(3, 6), d: 1.5, to: [FX + (o[j] % 100) * FS / 100, FY + (o[j] / 100 | 0) * FS / 100] }); } had = m; wallTo(m); W.count = m; O.whole = k; O.fade = 0.42 * (1 - k); O.sqv = 4; St.halt(W); W.lit = 0.14 + 0.5 * k; P.sqv = 5; P.pose = i % 2 ? "up" : "down"; P.eyes = "star"; P.mouth = "laugh"; Snd.play("tap", i, 1 + Math.floor(k * 4)); Snd.play("charge", k); St.shake(0.08 + k * 0.14); shot({ z: far.z + k * 0.05, y: far.y - 20 - k * 10, r: (i % 2 ? 1 : -1) * 0.01 * k }, 110, "out"); if (i % 5 === 0) St.pop(T.num(m), i % 2 ? -92 : 92, 560, { size: 24 + k * 18, c: "#ffe2c2" }); });
        // he is finished
        Snd.play("prove", "perfect", 400); Snd.music("off"); O.fade = 0; O.whole = 1; W.count = QS.GOAL; { const c = St.toScreen(O.x, O.y - 60); D.flash(null, { in: 0.14, out: 0.9, x: c.x, y: c.y }); } St.shake(0.9); St.tween(W, { lit: 1, pink: 0 }, 900); for (let i = 0; i < 3; i++) St.shock(0, 250, { v: 900 + i * 400, w: 50 - i * 10, c: ["#ffffff", "#ffd9ac", "#ff9a5c"][i], d: 1.3 }); St.confetti(0, 260, 110); shot({ y: far.y - 20, z: far.z }, 800); Snd.music("dawn"); face8("shut", "line", 0, 0); await wait(1500); const c = G.city(); if (c.players > 2) St.pop(T.T("drew", { n: T.num(c.proofs), m: T.num(c.players) }), 0, 496, { size: 24, c: "#ffe2c2", d: 0.42, vy: -14 });
        W.count = 0; St.tween(O, { u: 6.8, x: 84 }, 500); St.tween(P, { x: -118, y: 598, k: 0.5 }, 500); look("down", "wide", "o"); await wait(700); shot({ x: 72, y: 150, z: fit(176, 2.5) }, 900); await wait(800); Snd.play("gold"); O.eyes = "wide"; O.lx = 0; O.sqv = 3; await wait(500); O.lx = 1; await wait(420); O.lx = -1; await wait(420); O.lx = 0; O.eyes = "open"; O.mouth = "smile"; await say("old", "2j3", { cps: 16, after: 900 });
        onP(1.5, 420); look("thumbs", "open", "smile"); await say("proofy", "2j4"); onO(2, 420); O.lx = -1; face8("open", "laugh", 1, 0); await say("old", "2j5", { cps: 18, after: 700 });
      }, end() { tip(); stand(1, { eyes: "open", mouth: "smile", lock: "pq", whole: 1 }); wallTo(QS.ALL); Snd.music("dawn"); shot(END, 0); }
    },
    warm: {
      async run() {
        Object.assign(A.q, { show: true, y: -760, state: "half", hit: 0, hp: 1, look: 0, looky: 1, rot: 0, beam: 0 }); St.tween(A.q, { y: -222 }, 1500, "io"); St.tween(W, { frost: 0.36, wallA: 0.26, lit: 0.55 }, 1300); Snd.play("frost"); shot({ y: -100, z: 1.04 }, 900); look("up", "wide", "o"); face8("wide", "o", 0, 0); await wait(1500); shot({ y: -206, z: 1.46 }, 420, "out"); await say("q", "2k1"); onO(1.9); O.lx = -1; face8("open", "line"); await say("old", "2k2", { cps: 18 }); onP(1.5); look("think", "up", "line"); await say("proofy", "2k3");
        shot(wide(1.3, -70, 440), 420); St.tween(P, { x: -150, k: 0.4, y: 622 }, 420); for (let i = 0; i < 2; i++) { St.tween(O, { x: 84 - 42 * (i + 1) }, 230, "lin"); hop(O, 30, 110); blip(i * 3); await wait(260); } O.lx = 0; face8("open", "smile", 1, 1); for (let i = 0; i < 12; i++) { St.part({ k: "tx", x: O.x + rnd(-30, 30), y: O.y - 110, r: 13, vy: rnd(-380, -240), vx: rnd(-80, 80), vr: 4, d: 0.85, to: [0, A.q.y + 481] }); Snd.play("tick", i % 8); await wait(70); } await say("old", "2k4", { cps: 19 });
        St.tween(W, { frost: 0, lit: 1 }, 1800); shot({ y: -206, z: 1.46 }, 600); A.q.hit = 0.4; await say("q", "2k5", { cps: 11, after: 600 }); A.q.state = "off"; Snd.play("ko"); St.burst(0, 290, 14, { k: "heart", cs: ["#ff6f8f", "#ffb3c1"], g: -80, d: 0.7, v1: 200 }); shot(wide(1.26, -90, 440), 900); St.tween(W, { wallA: 1 }, 1500); St.tween(A.q, { y: -900, rot: 0.04 }, 2600, "in"); look("wave", "happy", "laugh"); face8("smile", "laugh", 2, 0); await wait(1700); Snd.play("whoosh", 1); await D.cover({ in: 0.3, out: 0.8 });
      }, end() { A.q.show = false; W.frost = 0; wallTo(0); shot(END, 0); }
    },
    home: {
      solid: true, async run(G) {
        Story.base(true); W.day = 1; W.lit = 0; Snd.music("calm"); Object.assign(P, { x: 22, y: St.PY + 10, k: 0.6 }); look("wave", "happy", "smile"); Object.assign(O, { show: true, x: -70, y: 754, u: 5, a: 1, rot: 0, fade: 0, whole: 1, eyes: "wide", mouth: "o", lock: "", la: 0, ra: 0, lx: 0, talk: 0, glow: 0 }); O.hy = null; caption("cap2l", 3400); shot({ z: 1.18, y: 60 }, 0); shot({}, 1900); await wait(900); for (const q of [-1, 1, 0]) { O.lx = q; await wait(330); } O.eyes = "open";
        shot({ x: -108, y: 146, z: 1.5 }, 460); St.PEOPLE[0].jump = 0.4; await say("rose", "2l1"); O.lx = -1; O.mouth = "smile"; O.ra = 0; O.la = 2; shot({ x: -84, y: 168, z: fit(230, 1.8) }, 420); await say("old", "2l2", { cps: 18 }); O.la = 0; shot({ x: -116, y: 146, z: 1.5 }, 360); await say("rose", "2l3"); St.burst(-124, 660, 9, { k: "heart", cs: ["#ff6f8f", "#ffb3c1"], g: -110, d: 0.9, v1: 170 });
        // his first payment
        shot({ x: -40, y: 110, z: 1.3 }, 500); O.lx = 1; look("up", "up", "smile"); await wait(300); await once(G, "hCrumb"); face8("wide", "o", 1, 1); St.part({ k: "tx", x: O.x + 120, y: 420, r: 17, vy: -70, vr: 5, d: 1.5, to: [O.x, O.y - 128] }); Snd.play("whoosh", 1); await wait(620); Snd.play("gold"); hop(O, 44, 130); St.burst(O.x, O.y - 120, 16, { k: "star", c: GOLD, v1: 260 }); face8("open", "laugh", 1, 1); await wait(350); await say("old", "2l4", { cps: 19 }); face8(null, "smile", 0, 0); shot({ z: 1.2, y: 50 }, 420); look("thumbs", "open", "smile"); await say("proofy", "2l5"); shot({ z: 1.3, y: 56, r: 0.014 }, 900); await during(say("proofy", "2l6"), [[1900, () => { O.lock = "pq"; O.sqv = 4; Snd.play("shield"); }]]);
      }, end() { tip(); Story.base(true); W.day = 1; Object.assign(O, { show: true, x: -70, y: 754, u: 5, lock: "", eyes: "open", mouth: "smile", la: 0, ra: 0, lx: 0, whole: 1, fade: 0, glow: 0 }); Object.assign(P, { x: 22, y: St.PY + 10, k: 0.6 }); look("wave", "happy", "smile"); }
    },
    you: {
      solid: true, async run(G) {
        const c = $("tbc"); Object.assign(W, { irisX: -20, irisY: 640 }); shot({ x: -14, z: 1.14, y: 74 }, 300); O.la = 2; O.mouth = "laugh"; St.tween(W, { iris: 0.3 }, 1000, "io"); await wait(1700); St.tween(W, { iris: 0 }, 420, "in"); await wait(380); c.className = "tbc mid"; $("tbc-a").textContent = t("theEnd"); $("tbc-b").textContent = ""; c.hidden = false; await wait(1700); Snd.music("off"); await wait(500); c.hidden = true; W.scene = "mirror"; W.iris = 1; O.show = false; MR.a = 0; shot(END, 0);
        await G.ring(G.nick() || t("self"), t("selfMsg")); Snd.play("glitch"); for (let i = 0; i < 5; i++) { MR.a = i % 2 ? 0 : 1; St.shake(0.5); await wait(70 + i * 22); } MR.a = 1; Snd.say("lol"); shot({ z: 1.5, y: -40 }, 1300); await wait(1300); MR.a = 0; Snd.play("thud"); shot(END, 0); await wait(600); c.className = "tbc mid"; $("tbc-a").textContent = t("tbc"); $("tbc-b").textContent = t("ep3"); c.hidden = false; await wait(3400); Snd.play("glitch"); await wait(300);
      }, end() { $("tbc").hidden = true; $("tbc").className = "tbc"; MR.a = 0; W.iris = 1; O.show = false; shot(END, 0); }
    }
  };
  const MR = { a: 0 };
  St.SCENES.mirror = g => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#050309"; g.fillRect(0, 0, V.W, V.H); b.view(1); if (MR.a) St.face("grin", 0, 450, 360, 360, 0.6, true); b.fx(); };

  root.QEp2 = {
    list: ["gate", "lift", "dark", "meet", "oldlock", "mask", "choice", "swap", "duo", "finish", "warm", "home", "you"], SC, FACTS, voiced: ["lol", ...Object.keys(T.LINES).filter(k => /^2[a-l]\d$/.test(k))], tracks: ["story", "calm", "sad", "tense", "boss", "battle", "fever", "dawn"],
    SW, LT, GT, LF, art: ["gate", "cabin", "sector-dark", "sector-lit", ...FLOORS.map(f => "fl-" + f)], O, wallTo
  };
})(window);
