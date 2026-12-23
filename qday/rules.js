/* Proofy: Q-Day — the rules.
 *
 * One file for two places: the browser plays with it, and api/qday.js replays every ranked night with it.
 * The score that reaches the leaderboard is the one the server computed from the list of taps,
 * so nothing here may depend on the screen, the clock or Math.random().
 */
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else root.QRules = make();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const VERSION = 3;
  const TPS = 60;                       // ticks per second
  const sec = s => Math.round(s * TPS);

  const K = {
    TAP_CD: 4,                          // taps closer than this do not count: 15 a second is the human limit
    COMBO_GAP: 34,                      // ticks before a combo breaks
    COMBO: [0, 12, 30, 60, 100],        // taps needed for combo level 1..5
    PERFECT: 17, GOOD: 50, GRACE: 5,    // proof timing, in ticks before the wave lands
    PROVE_CD: 14,
    MIN_BATCH: 3,
    CHAIN_MAX: 6,
    BOSS: 11000,
    GAP: 34,                            // pause between two waves
    BURN: [5, 8, 10, 12]              // shield lost when a wave burns an unproven batch, by quarter
  };

  // how long each kind of wave takes to close in
  const WAVES = { slow: sec(6.6), mid: sec(5.4), fast: sec(4), feint: sec(6), double: sec(5.4) };
  const ECHO = 62;                      // the second hit of a double wave

  const FOES = {
    bot: { hp: 1, life: sec(5), loot: 4, bite: 3, pts: 6 },
    dart: { hp: 1, life: sec(2.9), loot: 6, bite: 3, pts: 10 },
    tank: { hp: 3, life: sec(7.4), loot: 16, bite: 7, pts: 22 },
    gift: { hp: 1, life: sec(6), loot: 0, bite: 0, pts: 0 },     // never tap it
    gold: { hp: 1, life: sec(3.6), loot: 20, bite: 0, pts: 0 }
  };

  const CARDS = ["passkey", "session", "paymaster", "recursion", "pqsign", "cloak", "parallel", "batch", "account", "verify"];

  // every weekday the city has its own mood
  const MOODS = [
    { id: "fog", foes: 1, gifts: 1, gold: 1 },                       // Sunday
    { id: "rush", foes: 1.35, gifts: 1, gold: 1 },                   // Monday
    { id: "gifts", foes: 1, gifts: 2.2, gold: 1 },
    { id: "moon", foes: 1, gifts: 1, gold: 1, window: 0.8, perfect: 2.6 },
    { id: "goldrush", foes: 1, gifts: 1, gold: 2.2 },
    { id: "echo", foes: 1, gifts: 1, gold: 1, doubles: true },
    { id: "party", foes: 1.1, gifts: 1, gold: 1.3, chain: 1.5 }       // Saturday
  ];

  /* ---------------------------------------------------------------- random numbers */
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = (typeof seed === "string" ? hash(seed) : seed) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  function shuffle(r, a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------------------------------------------------------------- what a night looks like */
  function nightConfig(seed, moodIndex) {
    const r = rng(seed + "|plan"), mood = MOODS[moodIndex] || MOODS[0];
    const dbl = k => mood.doubles && (k === "mid" || k === "feint") && r() < 0.5 ? "double" : k;
    const q = [
      ["slow", "mid", pick(r, ["mid", "slow"])],
      ["mid", "feint", "mid", pick(r, ["fast", "mid", "feint"])],
      ["fast", "double", "feint", pick(r, ["fast", "double"])],
      ["mid", "double", "feint", "fast", "double"]
    ].map((a, i) => i ? a.map(dbl) : a);
    const deck = shuffle(r, CARDS);
    return {
      seed, mood: moodIndex, ranked: true,
      quarters: [
        { waves: q[0], every: 2.5, mix: { bot: 1 }, gifts: mood.id === "gifts" ? 6 : 0, gold: 10 },
        { waves: q[1], every: 2.0, mix: { bot: 3, dart: 1 }, gifts: 8, gold: 10 },
        { waves: q[2], every: 1.7, mix: { bot: 3, dart: 2, tank: 1.2 }, gifts: 7, gold: 9 },
        { waves: q[3], every: 2.2, mix: { bot: 3, dart: 2, tank: 0.8 }, gifts: 9, gold: 8, boss: true }
      ],
      cards: [deck.slice(0, 3), deck.slice(3, 6), deck.slice(6, 9)],
      calls: pickCalls(r).map((c, i) => i === 1 ? LIE : c)
    };
  }
  // in the middle of every night nobody phones: MIMIC comes in person and looks exactly like Proofy
  const LIE = 100;
  // three phone calls a night: never all fake, never all real
  // SCAM[i] is 1 when call number i in text.js is a fake: keep the two lists in the same order
  const SCAM = [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0];
  function pickCalls(r) {
    const bad = [], good = [];
    SCAM.forEach((f, i) => (f ? bad : good).push(i));
    const b = shuffle(r, bad), g = shuffle(r, good);
    return shuffle(r, r() < 0.6 ? [b[0], b[1], g[0]] : [b[0], g[0], g[1]]);
  }

  const isScam = i => i === LIE || !!SCAM[i];

  function plan(cfg) {
    const mood = MOODS[cfg.mood] || { foes: 1, gifts: 1, gold: 1 };
    const r = rng(cfg.seed + "|foes");
    let t = 0, id = 1, lane = -1;
    const nextLane = () => { let l; do { l = Math.floor(r() * 8); } while (l === lane); lane = l; return l; };
    const quarters = cfg.quarters.map(q => {
      const start = t, hits = [], spawns = [];
      t += sec(q.lead == null ? 0.7 : q.lead);
      q.waves.forEach(kind => {
        const a = t, b = t + WAVES[kind];
        hits.push({ a, b, kind });
        t = b;
        if (kind === "double") { hits.push({ a: a + ECHO, b: b + ECHO, kind: "echo" }); t = b + ECHO; }
        t += K.GAP;
      });
      if (!q.waves.length) t += sec(q.len || 10);
      const end = t;
      const types = Object.keys(q.mix || {}), sum = types.reduce((n, k) => n + q.mix[k], 0);
      if (q.every) {
        let at = start + sec(0.9 + r() * 0.8);
        const step = q.every / mood.foes;
        while (at < end - sec(1.2)) {
          let x = r() * sum, type = types[0];
          for (const k of types) { if (x < q.mix[k]) { type = k; break; } x -= q.mix[k]; }
          spawns.push({ at, type, lane: nextLane(), id: id++ });
          at += sec(step * (0.65 + r() * 0.7));
        }
      }
      [["gift", q.gifts, mood.gifts], ["gold", q.gold, mood.gold]].forEach(([type, every, k]) => {
        if (!every) return;
        let at = start + sec(every / k * (0.35 + r() * 0.5));
        while (at < end - sec(2)) {
          spawns.push({ at, type, lane: Math.floor(r() * 4), id: id++ });
          at += sec(every / k * (0.75 + r() * 0.5));
        }
      });
      spawns.sort((a, b) => a.at - b.at || a.id - b.id);
      return { start, end, hits, spawns, boss: !!q.boss };
    });
    return { quarters, total: t };
  }

  /* ---------------------------------------------------------------- one run */
  function create(cfg) {
    const p = plan(cfg), mood = MOODS[cfg.mood] || {};
    const s = {
      cfg, plan: p, mood, t: 0, q: 0, phase: "play", over: false, dead: false,
      crit: rng(cfg.seed + "|crit"),
      batch: 0, power: 1, combo: 0, lastTap: -99, lastHitTap: -99, chain: mood.chain || 1, hp: 100, score: 0,
      hitI: 0, spawnI: 0, foes: [], lastProve: -99, provedFor: -1,
      boss: null, fever: false,
      m: { ward: 0, auto: 0, back: 0, rec: 1, shield: 0, shieldAt: 0, cloak: 1, size: 1, regen: 0, window: mood.window || 1 },
      cards: [], offer: null, call: null, ev: [],
      st: { taps: 0, pops: 0, darts: 0, tanks: 0, perfect: 0, good: 0, proofs: 0, tx: 0, burned: 0, bites: 0, gold: 0, calls: 0, callsRight: 0, scams: 0, chainMax: 1, comboMax: 0, bestBatch: 0, bestProof: 0 }
    };
    (cfg.have || []).forEach(c => give(s, c));
    if (p.quarters[0].boss) s.boss = { max: cfg.bossHp || K.BOSS, hp: cfg.bossHp || K.BOSS };
    return s;
  }
  const level = s => { let l = 1; for (let i = 1; i < K.COMBO.length; i++) if (s.combo >= K.COMBO[i]) l = i + 1; return l; };
  const fee = batch => batch < 1 ? 0.5 : Math.max(0.001, 0.5 / batch);      // the price of one proof split between everyone inside (a game figure)

  function emit(s, k, d) { s.ev.push(Object.assign({ k }, d)); }
  function hurt(s, n) {
    if (s.fever) return;
    s.hp = Math.max(s.cfg.safe ? 12 : 0, s.hp - n);
    if (s.hp <= 0) { s.dead = true; finish(s); }
  }
  function nextHit(s) {
    const q = s.plan.quarters[s.q];
    return q && s.hitI < q.hits.length ? q.hits[s.hitI] : null;
  }
  function addTx(s, n) { s.batch += n; s.st.tx += n; if (s.batch > s.st.bestBatch) s.st.bestBatch = s.batch; }

  function doTap(s) {
    const gap = s.t - s.lastTap;
    if (gap < K.TAP_CD) return false;
    const before = level(s);
    s.combo = gap <= K.COMBO_GAP ? s.combo + 1 : 1;
    s.lastTap = s.t;
    if (s.combo > s.st.comboMax) s.st.comboMax = s.combo;
    const l = level(s);
    if (l > before) emit(s, "combo", { l });
    return true;
  }
  function tap(s) {
    if (!doTap(s)) return;
    s.st.taps++;
    const crit = s.crit() < 0.05;
    const n = s.power * (1 + 0.2 * (level(s) - 1)) * (crit ? 6 : 1);
    addTx(s, n);
    emit(s, "tap", { n, crit });
  }
  function kill(s, f, by) {
    s.foes.splice(s.foes.indexOf(f), 1);
    emit(s, "kill", { id: f.id, type: f.type, lane: f.lane, by });
  }
  function hit(s, id) {
    const f = s.foes.find(x => x.id === id);
    if (!f) return;
    if (!doTap(s)) return;
    const F = FOES[f.type];
    if (f.type === "gift") {
      kill(s, f, "bite");
      if (s.m.ward > 0) { s.m.ward--; emit(s, "ward", { why: "gift" }); return; }
      s.st.bites++;
      const lost = Math.floor(s.batch / 2);
      s.batch -= lost; s.combo = 0;
      emit(s, "bite", { lost });
      hurt(s, 8);
      return;
    }
    f.hp--;
    if (f.hp > 0) { emit(s, "hit", { id: f.id }); return; }
    const n = F.loot * s.power;
    addTx(s, n);
    if (f.type === "gold") s.st.gold++;
    else { s.st.pops++; if (f.type === "dart") s.st.darts++; if (f.type === "tank") s.st.tanks++; }
    s.score += Math.round(F.pts * s.chain);
    kill(s, f, "tap");
    emit(s, "loot", { id: f.id, type: f.type, n });
  }
  function prove(s) {
    if (s.t - s.lastProve < K.PROVE_CD) return;
    if (s.batch < K.MIN_BATCH) { emit(s, "fizz", {}); return; }
    s.lastProve = s.t;
    const h = nextHit(s), left = h ? h.b - s.t : 9999;
    const win = K.PERFECT * s.m.window;
    let grade = "ok", mult = 1;
    if (left <= win) { grade = "perfect"; mult = s.mood.perfect || 2; s.st.perfect++; }
    else if (left <= K.GOOD) { grade = "good"; mult = 1.5; s.st.good++; }
    const b = Math.floor(s.batch);
    const size = 1 + Math.min(b, 500) / 120 * s.m.size;
    const pts = Math.round(b * size * mult * s.chain * (s.fever ? 1.5 : 1));
    s.score += pts;
    s.st.proofs++;
    if (pts > s.st.bestProof) s.st.bestProof = pts;
    if (grade !== "ok") {
      h.blocked = true;                  // a timely proof pushes the wave back
      s.chain = Math.min(K.CHAIN_MAX, s.chain + (grade === "perfect" ? 0.2 : 0.08) * s.m.rec);
      if (s.chain > s.st.chainMax) s.st.chainMax = s.chain;
      if (grade === "perfect") s.hp = Math.min(100, s.hp + 4);
    }
    s.batch = Math.floor(b * s.m.back);
    emit(s, "prove", { grade, pts, b, left, chain: s.chain });
    // the proof is also a shock wave
    const dmg = 1 + Math.floor(b / 45);
    s.foes.slice().forEach(f => {
      if (f.type === "gold") { addTx(s, FOES.gold.loot * s.power); s.st.gold++; kill(s, f, "proof"); return; }
      f.hp -= dmg;
      if (f.hp <= 0) { if (f.type !== "gift") { s.st.pops++; s.score += Math.round(FOES[f.type].pts * s.chain); } kill(s, f, "proof"); }
      else emit(s, "hit", { id: f.id });
    });
    if (s.boss && s.boss.hp > 0) {
      s.boss.hp = Math.max(0, s.boss.hp - pts);
      emit(s, "boss", { pts, hp: s.boss.hp / s.boss.max });
      if (s.boss.hp === 0) { s.fever = true; s.hp = Math.max(s.hp, 1); emit(s, "ko", {}); }
    }
  }
  function land(s, h) {                  // a wave reaches the city
    if (h.blocked) { emit(s, "safe", { kind: h.kind, blocked: 1 }); return; }
    if (s.batch < 1) { s.batch = 0; emit(s, "safe", { kind: h.kind }); return; }
    if (s.m.shield && s.t >= s.m.shieldAt) { s.m.shieldAt = s.t + sec(18); emit(s, "shield", {}); return; }
    const lost = Math.floor(s.batch);
    s.batch = 0; s.combo = 0; s.st.burned++;
    s.chain = Math.max(1, s.chain - (s.chain - 1) * 0.5);
    emit(s, "burn", { lost });
    hurt(s, K.BURN[s.q] || 12);
  }
  function finish(s) {
    if (s.over) return;
    s.over = true; s.phase = "over";
    s.dawnBonus = s.dead ? 0 : Math.round(s.score * 0.1 * s.hp / 100);
    s.koBonus = s.fever ? Math.round(s.score * 0.15) : 0;
    s.total = s.score + s.dawnBonus + s.koBonus;
    emit(s, s.dead ? "dead" : "dawn", { total: s.total });
  }
  function nextQuarter(s) {
    s.q++; s.hitI = 0; s.spawnI = 0;
    const q = s.plan.quarters[s.q];
    if (!q) { finish(s); return; }
    if (q.boss) { s.boss = { max: s.cfg.bossHp || K.BOSS, hp: s.cfg.bossHp || K.BOSS }; emit(s, "bossin", {}); }
    s.phase = "play";
    s.hp = Math.min(100, s.hp + 8);
    emit(s, "quarter", { q: s.q });
  }
  function breakTime(s) {                // between quarters: a phone call, then a card
    const c = s.cfg.calls && s.cfg.calls[s.q], o = s.cfg.cards && s.cfg.cards[s.q];
    s.offer = o && o.length ? o : null;
    if (c != null) { s.phase = "call"; s.call = c; emit(s, "call", { id: c }); return; }
    if (s.offer) { s.phase = "card"; emit(s, "offer", { cards: s.offer }); return; }
    nextQuarter(s);
  }
  function answer(s, v) {                // 1 = trust, 0 = hang up, 2 = too slow
    if (s.phase !== "call") return;
    const scam = isScam(s.call), right = v !== 2 && (v === 0) === scam;
    s.st.calls++;
    if (right) { s.st.callsRight++; if (scam) s.st.scams++; s.chain = Math.min(K.CHAIN_MAX, s.chain + 0.2); s.hp = Math.min(100, s.hp + 8); }
    else if (s.m.ward > 0) { s.m.ward--; emit(s, "ward", { why: "call" }); }
    else if (v !== 2 || scam) { s.chain = Math.max(1, s.chain - 0.3); if (v !== 2) hurt(s, scam ? 14 : 4); }
    emit(s, "answer", { id: s.call, right, scam, v });
    s.call = null;
    if (s.over) return;
    if (s.offer) { s.phase = "card"; emit(s, "offer", { cards: s.offer }); } else nextQuarter(s);
  }
  function give(s, c) {                  // switches a card on
    const m = s.m;
    s.cards.push(c);
    if (c === "passkey") m.ward += 3;
    else if (c === "session") m.auto = 20;
    else if (c === "paymaster") m.back = 0.18;
    else if (c === "recursion") m.rec = 2;
    else if (c === "pqsign") { m.shield = 1; m.shieldAt = s.t; }
    else if (c === "cloak") m.cloak = 1.45;
    else if (c === "parallel") s.power += 1;
    else if (c === "batch") m.size = 1.7;
    else if (c === "account") { s.hp = Math.min(100, s.hp + 35); m.regen = 90; }
    else if (c === "verify") m.window *= 1.7;
  }
  function choose(s, i) {
    if (s.phase !== "card" || !s.offer[i]) return;
    const c = s.offer[i];
    s.offer = null;
    give(s, c);
    emit(s, "card", { c });
    nextQuarter(s);
  }
  function act(s, a, v) {
    if (s.over) return;
    if (s.phase === "play") { if (a === "t") tap(s); else if (a === "h") hit(s, v); else if (a === "p") prove(s); }
    else if (s.phase === "card" && a === "c") choose(s, v);
    else if (s.phase === "call" && a === "a") answer(s, v);
  }
  function tick(s) {
    if (s.over || s.phase !== "play") return;
    const q = s.plan.quarters[s.q];
    s.t++;
    while (s.spawnI < q.spawns.length && q.spawns[s.spawnI].at <= s.t) {
      const w = q.spawns[s.spawnI++], F = FOES[w.type];
      const life = Math.round(F.life * (w.type === "gift" || w.type === "gold" ? 1 : s.m.cloak));
      const f = { id: w.id, type: w.type, lane: w.lane, hp: F.hp, born: s.t, life };
      s.foes.push(f);
      emit(s, "spawn", { f });
    }
    for (let i = s.foes.length - 1; i >= 0; i--) {
      const f = s.foes[i];
      if (s.t - f.born < f.life) continue;
      s.foes.splice(i, 1);
      if (f.type === "gift" || f.type === "gold") { emit(s, "gone", { id: f.id, type: f.type }); continue; }
      const lost = Math.min(Math.floor(s.batch), 3 + Math.floor(s.batch * 0.12));
      s.batch -= lost;
      emit(s, "steal", { id: f.id, type: f.type, lane: f.lane, lost });
      hurt(s, FOES[f.type].bite);
      if (s.over) return;
    }
    if (s.m.auto && s.t % s.m.auto === 0) { addTx(s, s.power); emit(s, "auto", { n: s.power }); }
    if (s.m.regen && s.t % s.m.regen === 0 && s.hp < 100) s.hp++;
    if (s.combo && s.t - s.lastTap > K.COMBO_GAP) { s.combo = 0; emit(s, "drop", {}); }
    const h = nextHit(s);
    if (h && s.t >= h.b + K.GRACE) { s.hitI++; land(s, h); if (s.over) return; }
    if (s.t >= q.end) {
      emit(s, "qend", { q: s.q });
      if (s.q === s.plan.quarters.length - 1) finish(s); else breakTime(s);
    }
  }

  /* ---------------------------------------------------------------- the tape: every tap of a run, packed small */
  const A = { t: 0, p: 1, h: 2, c: 3, a: 4 }, AR = ["t", "p", "h", "c", "a"];
  function pack(log) {                   // log: [[tick, action, value], ...]
    const out = [];
    let last = 0;
    for (const [t, a, v] of log) {
      let d = t - last; last = t;
      const c = A[a];
      if (d < 31) out.push((c << 5) | d); else { out.push((c << 5) | 31); d -= 31; while (d >= 128) { out.push(128 | (d & 127)); d >>= 7; } out.push(d); }
      if (c >= 2) { let n = v | 0; while (n >= 128) { out.push(128 | (n & 127)); n >>= 7; } out.push(n); }
    }
    let s = "";
    for (let i = 0; i < out.length; i++) s += String.fromCharCode(out[i]);
    const b = typeof btoa === "function" ? btoa(s) : Buffer.from(out).toString("base64");
    return b.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unpack(str) {
    str = String(str).replace(/-/g, "+").replace(/_/g, "/");
    const bin = typeof atob === "function" ? atob(str) : Buffer.from(str, "base64").toString("latin1");
    const log = []; let i = 0, t = 0;
    const num = () => { let n = 0, sh = 0, b; do { if (i >= bin.length) throw new Error("tape"); b = bin.charCodeAt(i++); n += (b & 127) * Math.pow(2, sh); sh += 7; } while (b & 128 && sh < 28); return n; };
    while (i < bin.length) {
      const b = bin.charCodeAt(i++), c = b >> 5; let d = b & 31;
      if (d === 31) d += num();
      t += d;
      if (c > 4) throw new Error("tape");
      log.push([t, AR[c], c >= 2 ? num() : 0]);
      if (log.length > 6000) throw new Error("tape");
    }
    return log;
  }
  // plays a tape back; returns the finished run
  function replay(cfg, log, each) {
    const s = create(cfg);
    const run = until => { while (!s.over && s.phase === "play" && s.t < until) { tick(s); s.ev.length = 0; if (each) each(s); } };
    for (const [t, a, v] of log) { run(t); if (s.over) break; act(s, a, v); s.ev.length = 0; }
    run(1e9);
    return s;
  }

  /* ---------------------------------------------------------------- progress: everything below is about fun and looks, never about score */
  // xp needed for pass level 1..20: the first ones come fast, the whole pass takes about three weeks of a night or two a day
  const PASS_XP = [100, 230, 380, 550, 740, 950, 1180, 1430, 1700, 1970, 2240, 2510, 2790, 3070, 3350, 3640, 3930, 4230, 4540, 4860], PASS_LEVELS = PASS_XP.length;
  const levelOf = xp => { let l = 0; while (l < PASS_LEVELS && xp >= PASS_XP[l]) l++; return l; };
  const nightPoints = score => Math.floor(Math.sqrt(Math.max(0, score)));          // what a night adds to the season table
  function runXp(r) { return Math.min(180, 25 + Math.floor(Math.sqrt(Math.max(0, r.total)) * 0.45) + (r.dead ? 0 : 10) + (r.ko ? 20 : 0)); }
  function runSparks(r) { return 4 + (r.dead ? 0 : 4) + (r.ko ? 6 : 0) + Math.min(6, r.st.perfect); }
  function blankProfile() {
    return { v: 1, n: "", x: 0, s: 0, o: [], e: { hat: "", aura: "peach", blast: "ring", pet: "" }, r: 0, b: 0, ko: 0, w: 0, streak: 0, last: "", d: { k: "" }, q: {}, inv: 0, dr: 0, lx: 0, ref: "", refok: 0, pl: 0, pp: 0, prem: 0, ep: 0, t: 0 };
  }
  function dayOf(p, key) {
    if (p.d.k !== key) p.d = { k: key, runs: 0, perfect: 0, pops: 0, scams: 0, clean: 0, chain: 0, dawn: 0, ko: 0, duel: 0, gold: 0, best: 0 };
    return p.d;
  }
  function prevDay(key) { const d = new Date(key + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }
  const STREAK = { 3: 20, 7: 60 };       // sparks for the third and the seventh day in a row; then the week starts again
  function addRun(p, key, r) {
    const d = dayOf(p, key); let row = 0;
    if (p.last !== key) { p.streak = p.last === prevDay(key) ? p.streak + 1 : 1; p.last = key; row = STREAK[(p.streak - 1) % 7 + 1] || 0; p.s += row; }
    d.runs++; d.perfect += r.st.perfect; d.pops += r.st.pops; d.scams += r.st.scams; d.gold += r.st.gold;
    if (!r.st.bites && !r.dead) d.clean++;
    if (r.st.chainMax > d.chain) d.chain = r.st.chainMax;
    if (!r.dead) d.dawn++;
    if (r.ko) { d.ko++; p.ko++; }
    if (r.total > d.best) d.best = r.total;
    if (r.total > p.b) p.b = r.total;
    p.r++;
    const xp = runXp(r), sp = runSparks(r);
    p.x += xp; p.s += sp; p.lx = xp;
    return { xp, sparks: sp, streak: p.streak, row };
  }
  function double(p) { const n = p.lx || 0; p.x += n; p.lx = 0; return n; }       // a right answer after the night, once per night
  // daily quests: three of these, the same for everyone on one day
  const DAILY = {
    runs: { need: 2, xp: 40, sparks: 10 }, perfect: { need: 8, xp: 50, sparks: 12 }, pops: { need: 60, xp: 40, sparks: 10 },
    scams: { need: 3, xp: 50, sparks: 12 }, clean: { need: 1, xp: 40, sparks: 10 }, chain: { need: 2.5, xp: 50, sparks: 12 },
    ko: { need: 1, xp: 60, sparks: 15 }, duel: { need: 1, xp: 60, sparks: 15 }, gold: { need: 6, xp: 40, sparks: 10 }
  };
  function dailyQuests(key) { return shuffle(rng("daily|" + key), Object.keys(DAILY).filter(k => k !== "duel")).slice(0, 2).concat("duel"); }
  const ONCE = {                         // one-time quests; "link" ones are counted on click, see docs/qday.md. There is no reward for anything on X: its rules for apps forbid that
    tgc: { xp: 30, sparks: 25, link: 1 }, tgg: { xp: 30, sparks: 25, link: 1 }, yt: { xp: 30, sparks: 25, link: 1 }, stickers: { xp: 20, sparks: 15, link: 1 },
    start: { xp: 30, sparks: 20, link: 1 }, ep1: { xp: 60, sparks: 30 }, facts: { xp: 40, sparks: 20 }, code: { xp: 50, sparks: 40, item: "aura:dots" }, l1: { xp: 80, sparks: 60 }
  };
  const INVITES = [{ n: 1, sparks: 40 }, { n: 3, item: "pet:bot" }, { n: 5, sparks: 120 }, { n: 10, item: "hat:wizard" }];
  function questState(p, key, id) {
    if (DAILY[id]) {
      const have = (p.d.k === key ? p.d[id] : 0) || 0, q = DAILY[id];
      return { have: Math.min(have, q.need), need: q.need, done: have >= q.need, claimed: !!p.q["d" + key + id], xp: q.xp, sparks: q.sparks };
    }
    if (ONCE[id]) { const done = id === "ep1" ? p.ep >= 1 : id === "l1" ? p.dr === READY : !!p.q["v" + id]; return { have: done ? 1 : 0, need: 1, done, claimed: !!p.q["o" + id], xp: ONCE[id].xp, sparks: ONCE[id].sparks, item: ONCE[id].item, link: !!ONCE[id].link }; }
    const m = /^inv(\d+)$/.exec(id), t = m && INVITES.find(i => i.n === +m[1]);
    if (t) return { have: Math.min(p.inv, t.n), need: t.n, done: p.inv >= t.n, claimed: !!p.q["i" + t.n], xp: 0, sparks: t.sparks || 0, item: t.item };
    return null;
  }
  function visit(p, id) { if (ONCE[id] && ONCE[id].link || id === "facts") p.q["v" + id] = 1; }
  // the road to Starknet L1: six drills, each one counts once
  const DRILLS = ["ai", "qc", "simple", "delay", "agile", "watch"], READY = 63;
  function drill(p, id) {
    const i = DRILLS.indexOf(id); if (i < 0) return null; const had = p.dr >> i & 1; p.dr |= 1 << i; if (had) return { xp: 0, sparks: 0, ready: false };
    p.x += 30; p.s += 12; return { xp: 30, sparks: 12, ready: p.dr === READY };
  }
  // the list before the start: who may come in, and when. l = config.js `list`, member = the ticket is posted
  const opensAt = (l, member) => member && l.early === "now" ? 0 : Date.parse(l.opens) - (member ? l.early * 36e5 : 0);
  function postId(url, handle) {                                         // "https://x.com/vy/status/123" of this very person -> {id, t}
    const m = /^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{15,20})(?:[/?#]|$)/.exec(String(url || "").trim());
    if (!m || m[1].toLowerCase() !== String(handle || "").toLowerCase()) return null; return { id: m[2], t: Number(BigInt(m[2]) >> 22n) + 1288834974657 };      // the number of a post holds its time
  }
  function guardian(p, place, l) { if (!p.g || !p.g.u || p.g.paid) return false; p.g.paid = 1; p.s += 100; ["aura:guard", place > 0 && place <= l.gold ? "hat:crown" : ""].forEach(i => { if (!i) return; if (!p.o.includes(i)) p.o.push(i); const [slot, n] = i.split(":"); if (!p.e[slot] || p.e[slot] === "peach") p.e[slot] = n; }); return true; }
  // the word hidden in the teaser on X. Kept as a number, so that reading this file does not spoil the riddle
  const WORDS = [3345912300, 390842773];
  function secret(p, key, word) {
    if (!WORDS.includes(hash("qday|" + String(word || "").toUpperCase().replace(/[^A-Z]/g, "")))) return null;
    p.q.vcode = 1; return claim(p, key, "code");
  }
  function claim(p, key, id) {
    const q = questState(p, key, id);
    if (!q || !q.done || q.claimed) return null;
    p.q[DAILY[id] ? "d" + key + id : ONCE[id] ? "o" + id : "i" + id.slice(3)] = 1;
    p.x += q.xp; p.s += q.sparks;
    if (q.item && !p.o.includes(q.item)) p.o.push(q.item);
    // yesterday's daily marks are not needed any more
    Object.keys(p.q).forEach(k => { if (k[0] === "d" && k.slice(1, 11) < prevDay(key)) delete p.q[k]; });
    return q;
  }
  // looks. price in sparks; no price = cannot be bought, only earned
  const ITEMS = {
    "hat:santa": { price: 120 }, "hat:shades": { price: 150 }, "hat:party": { price: 90 }, "hat:cat": { price: 180 }, "hat:crown": { how: "pass" }, "hat:wizard": { how: "invite" }, "hat:halo": { how: "premium" },
    "aura:peach": { free: 1 }, "aura:ice": { price: 80 }, "aura:violet": { price: 80 }, "aura:toxic": { price: 110 }, "aura:gold": { how: "premium" }, "aura:dots": { how: "code" }, "aura:guard": { how: "list" },
    "blast:ring": { free: 1 }, "blast:stars": { price: 100 }, "blast:pixels": { how: "pass" }, "blast:petals": { price: 100 }, "blast:rainbow": { how: "premium" },
    "pet:bot": { how: "invite" }, "pet:lock": { how: "pass" }, "pet:q": { how: "premium" }, "pet:old": { how: "ep2" }
  };
  // an episode seen to the end. After the second one its hero walks next to the player
  function episode(p, n) { if (n !== 1 && n !== 2) return false; p.ep = Math.max(p.ep, n); if (n === 2 && !p.o.includes("pet:old")) { p.o.push("pet:old"); p.e.pet = "old"; return "pet:old"; } return true; }
  // season pass: [level, free reward, reward for holders of the pass]; a number means sparks
  const PASS = [
    [1, 15, 40], [2, 15, "aura:gold"], [3, 20, 40], [4, "blast:pixels", 50], [5, 20, "hat:halo"], [6, 20, 50], [7, 25, 60], [8, 25, "blast:rainbow"], [9, 25, 60], [10, "pet:lock", 80],
    [11, 25, 60], [12, 30, 60], [13, 30, 80], [14, 30, "pet:q"], [15, 40, 80], [16, 30, 80], [17, 30, 90], [18, 40, 90], [19, 40, 100], [20, "hat:crown", 200]
  ];
  function passGive(p, r, out) { if (typeof r === "number") { p.s += r; out.push(r); } else { if (!p.o.includes(r)) p.o.push(r); out.push(r); } }
  function passCollect(p) {              // hands out everything the player has reached and not taken yet
    const l = levelOf(p.x), out = [];
    while (p.pl < l) passGive(p, PASS[p.pl++][1], out);
    if (p.prem) while (p.pp < l) passGive(p, PASS[p.pp++][2], out);
    return out;
  }
  const owns = (p, id) => !!(ITEMS[id] && (ITEMS[id].free || p.o.includes(id)));
  function buy(p, id) { const it = ITEMS[id]; if (!it || !it.price || owns(p, id) || p.s < it.price) return false; p.s -= it.price; p.o.push(id); return true; }
  function equip(p, slot, id) {
    if (!["hat", "aura", "blast", "pet"].includes(slot)) return false;
    if (!id) { if (slot === "hat" || slot === "pet") { p.e[slot] = ""; return true; } return false; }
    if (!owns(p, slot + ":" + id)) return false;
    p.e[slot] = id; return true;
  }
  const SHOP_AFTER = 3;                  // fun first: nothing is offered before this many finished nights

  return { VERSION, TPS, K, WAVES, ECHO, FOES, CARDS, MOODS, hash, rng, pick, shuffle, nightConfig, plan, create, tick, act, nextHit, level, fee, pack, unpack, replay, CALLS: SCAM.length, LIE, isScam,
    PASS, PASS_XP, PASS_LEVELS, levelOf, nightPoints, runXp, runSparks, blankProfile, addRun, double, dayOf, DAILY, ONCE, INVITES, STREAK, opensAt, postId, guardian, DRILLS, READY, drill, dailyQuests, questState, visit, claim, secret, episode, ITEMS, owns, buy, equip, passCollect, SHOP_AFTER };
});
