/* Proofy: Q-Day — the director: speech balloons, captions, hints and episode 1, scene by scene.
 * Every scene can be skipped; `end` puts the stage where the next scene expects it.
 */
(function (root) {
  "use strict";
  const St = root.QStage, Snd = root.QSound, T = root.QText, R = root.QRules, W = St.W, A = St.A, P = A.proofy, D = root.QDots, $ = id => document.getElementById(id);
  class Skip extends Error {}

  /* ---------------------------------------------------------------- time that stops when the game is paused */
  let waits = [], token = 0, line = null, beat = null, cast = null;      // cast: the lines of this episode that have a recording
  function wait(ms) { const tk = token; return new Promise((res, rej) => waits.push({ t: ms / 1000, res, rej, tk })); }
  function step(dt) {
    if (waits.length) { const ready = []; waits.forEach(w => { w.t -= dt; if (w.t <= 0) ready.push(w); }); if (ready.length) { waits = waits.filter(w => !ready.includes(w)); ready.forEach(w => w.res()); } }
    if (line) stepLine(dt);
    placeBalloon();
  }
  function skip() { token++; const w = waits; waits = []; const l = line; line = null; hideBalloon(); w.forEach(x => x.rej(new Skip())); if (l) l.rej(new Skip()); St.settle(); Snd.hush(); }

  /* ---------------------------------------------------------------- balloons */
  const WHO = {
    proofy: { name: "Proofy", at: () => [P.x, P.y - 178 * P.k / 0.72], set: v => { P.talk = v; } },
    low: { name: "Proofy", at: () => [P.x, St.PAD - 2, 1], set: v => { P.talk = v; } },
    fake: { name: "Proofy", at: () => [A.fake.x, A.fake.y - 178 * A.fake.k / 0.72], set: v => { A.fake.talk = v; } },
    mimic: { name: "MIMIC", cls: "bad", at: () => W.wall === "mimic" ? [0, 446, 1] : W.screen.mode === "mimic" && !A.mimic.show ? [0, 318, 1] : [A.mimic.x, A.mimic.y - A.mimic.h * 0.4], set: v => { A.mimic.talk = v; W.screen.talk = v; } },
    q: { name: "Q", cls: "ice", at: () => [0, Math.max(190, A.q.y + 424)], set: v => { A.q.talk = v; } },
    old: { name: "v0.1", cls: "old", at: () => A.old && A.old.show ? A.old.head() : [A.mask.x, A.mask.y - 66], set: v => { A.mask.talk = v; W.oldTalk = v; if (A.old) A.old.talk = v; } }
  };
  St.PEOPLE.forEach(p => { WHO[p.id] = { name: { rose: ["Rose", "Роза"], max: ["Max", "Макс"], kira: ["Kira", "Кіра"], leo: ["Leo", "Лео"] }[p.id], at: () => [p.x, p.y - 168], set: v => { p.talk = v; } }; });
  const B = $("balloon"), Bt = $("balloon-text"), Bn = $("balloon-name");
  let cur = null;
  function say(who, id, o) {                                             // resolves when the line is over or tapped away
    o = o || {}; const txt = typeof id === "string" && T.LINES[id] ? T.line(id) : T.L(id), w = WHO[who];
    // the balloon takes its final size at once, so it does not jump while the words appear
    Bn.textContent = T.L(w.name); B.className = "balloon " + (w.cls || ""); Bt.style.width = Bt.style.height = ""; Bt.textContent = txt; B.hidden = false; const bw = Bt.offsetWidth, bh = Bt.offsetHeight; Bt.style.width = bw + 1 + "px"; Bt.style.height = bh + "px"; Bt.textContent = ""; B.style.animation = "none"; void B.offsetWidth; B.style.animation = ""; cur = w; w.set(1);
    $("live").textContent = T.L(w.name) + ": " + txt;
    const voiced = !cast || cast.includes(id) || o.voice ? Snd.say(o.voice || id) : 0;
    return new Promise((res, rej) => { line = { who, txt, n: 0, t: 0, hold: o.hold || Math.max(950, 420 + txt.length * 30), voiced, res, rej, keep: o.keep, cps: o.cps || (who === "q" ? 22 : 40), done: false }; if (voiced) { line.cps = txt.length / Math.max(0.5, voiced * 0.86); line.hold = voiced * 140 + (o.after == null ? 260 : o.after); } placeBalloon(); });
  }
  function stepLine(dt) {
    const l = line; l.t += dt; if (l.voiced && cur) { const v = Snd.loud(); cur.set(v > 0.08 ? 0.45 + v * 0.8 : 0); }
    if (l.n < l.txt.length) {
      const n = Math.min(l.txt.length, Math.floor(l.t * l.cps) + 1);
      if (n > l.n) { for (let i = l.n; i < n; i++) if (!l.voiced && i % 2 === 0 && /[\p{L}\p{N}]/u.test(l.txt[i])) Snd.babble(l.who); l.n = n; Bt.textContent = l.txt.slice(0, n); }
      if (l.n >= l.txt.length) { l.t = 0; if (!l.voiced) cur && cur.set(0); }
      return;
    }
    if (l.keep) { if (!l.done) { l.done = true; l.res(); } return; }
    if (l.t * 1000 > l.hold) endLine();
  }
  function endLine() { const l = line; line = null; hideBalloon(); if (l && !l.done) l.res(); }
  function hideBalloon() { if (cur) cur.set(0); cur = null; B.hidden = true; }
  function nudge() {                                                     // a tap while somebody is talking
    if (!line) return false; if (line.n < line.txt.length) { line.n = line.txt.length; Bt.textContent = line.txt; line.t = 0; line.voiced = 0; line.hold = Math.min(line.hold, 700); cur && cur.set(0); Snd.hush(); } else if (!line.keep) endLine(); return true;
  }
  function placeBalloon() {
    if (B.hidden || !cur) return; const [wx, wy, under] = cur.at(), s = St.toScreen(wx, wy), w = B.offsetWidth, h = B.offsetHeight, vw = innerWidth, vh = innerHeight;
    const x = Math.max(12, Math.min(vw - w - 12, s.x - w / 2)), top = under ? s.y + 14 : s.y - h - 14, y = Math.max(62, Math.min(vh - h - 24, top));
    B.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; B.style.setProperty("--tail", Math.max(22, Math.min(w - 22, s.x - x)) + "px"); B.classList.toggle("under", !!under);
  }
  // short remarks during a fight never stop the game
  let barkT = -1e5;
  function bark(kind) {
    const now = performance.now(); if (line || now - barkT < 3200 || !T.BARKS[kind]) return; barkT = now; const v = T.BARKS[kind], i = Math.floor(Math.random() * v.length), t = v[i];
    say(kind === "poke" ? "proofy" : "low", t, { hold: 1000, cps: 60, voice: kind + i }).catch(() => {});
  }

  /* ---------------------------------------------------------------- captions, hints, taps */
  const cap = $("cap"), hint = $("hint"); let capT = 0;
  function caption(k, ms) { clearTimeout(capT); cap.textContent = T.T(k); cap.hidden = false; cap.style.animation = "none"; void cap.offsetWidth; cap.style.animation = ""; capT = setTimeout(() => { cap.hidden = true; }, ms || 3200); }
  function tip(k) { if (!k) { hint.hidden = true; hint.dataset.k = ""; return; } if (hint.dataset.k === k) return; hint.dataset.k = k; hint.classList.toggle("low", /^lie|^hReal|^hLook/.test(k)); hint.querySelector("span").textContent = T.T(k); hint.hidden = false; hint.style.animation = "none"; void hint.offsetWidth; hint.style.animation = ""; }
  // anything that waits for the player. stop() breaks all of them, so leaving the episode never hangs
  const holds = new Set();
  function hold(make) { return new Promise((res, rej) => { holds.add(rej); const off = f => v => { holds.delete(rej); f(v); }; make(off(res), off(rej)); }); }
  function taps(n, k, on) { const was = $("skip").hidden; tip(k); $("skip").hidden = true; return hold(res => { beat = { n, i: 0, on, res }; }).then(() => { tip(); $("skip").hidden = was; }); }
  function tap(x, y) {                                                   // returns true when the story has used the tap
    if (W.torch && W.torch.on) { W.torch.to(x, y); return true; }
    if (beat) { const b = beat; b.i++; b.on && b.on(b.i / b.n, b.i, x, y); if (b.i >= b.n) { beat = null; b.res(); } return true; }
    return nudge();
  }

  /* ---------------------------------------------------------------- small moves */
  const look = (pose, eyes, mouth) => { if (pose) P.pose = pose; if (eyes) P.eyes = eyes; if (mouth) P.mouth = mouth; };
  const hop = (a, h, ms) => {                                            // hy: where he stands when nobody jumps. A jump in the middle of a jump or a run lands there too
    const tk = token, y = a.hy == null ? St.goal(a, "y") : a.hy, up = St.tween(a, { y: y - (h || 46) }, (ms || 200), "out"); a.hy = y; a.sqv = 4;
    up.then(() => { if (tk !== token) return; const down = St.tween(a, { y }, (ms || 200) * 1.5, "bounce"); a.hy = y; return down.then(() => { a.hy = null; }); });      // after Skip he is on the ground already
  };
  // the camera: where it looks, how close, how much it leans. shot(to, 0) is a cut
  const shot = (to, ms, ease) => { const c = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, to); if (St.RM) { c.r = 0; c.z = 1 + (c.z - 1) * 0.5; }
    const V = St.V, half = V.vh / 2 / c.z + Math.abs(c.r) * V.vw / 2 / c.z, low = 1000 - V.cy - half + 34 / c.z; if (c.y > low) c.y = Math.max(0, low); if (W.scene === "bunker" || W.scene === "sector") c.y = Math.max(c.y, Math.min(0, half - V.cy - 34 / c.z));      // never past the edge of the picture
    if (!ms) { St.halt(St.cam); Object.assign(St.cam, c); return Promise.resolve(); }                      // a cut happens at once, so a move can start right after it
    return St.tween(St.cam, c, ms, ease || "io"); };
  const fit = (w, z) => Math.max(1, Math.min(z, St.V.vw / w));           // closer, but not so close that something this wide is cut off on a phone
  // things that happen while a line is being said: [[ms, what], ...]. What is left is dropped when the line is tapped away
  async function during(talk, acts) { let live = true; (async () => { let t = 0; try { for (const [ms, f] of acts) { await wait(ms - t); t = ms; if (!live) return; f(); } } catch {} })(); try { await talk; } finally { live = false; } }
  const light = (x, y) => St.part({ k: "tx", x, y, r: 15, vx: St.rnd(-90, 90), vy: St.rnd(-330, -170), vr: 4, d: 0.95, to: [P.x, P.y] });
  function base(keep) { W.scene = "city"; W.frost = 0; W.dark = 0; W.alarm = 0; W.holo = 0; W.charge = 0; W.day = 0; W.fog = 0; W.people = 1; W.feed = 0; W.cut = 0; W.chop = 0; W.iris = 1; W.screen.noise = 0; W.screen.mode = "chart"; W.wall = ""; W.beam = 0; if (W.torch) W.torch.on = false; if (A.old) A.old.show = false; A.mimic.show = false; A.mimic.back = false; A.q.show = false; A.fake.show = false; A.mask.show = false; if (!keep && !St.moving(St.cam)) Object.assign(St.cam, { x: 0, y: 0, z: 1, r: 0 }); St.halt(P); Object.assign(P, { show: true, x: 0, y: St.PY, k: 0.72, rot: 0, sx: 1, sy: 1, a: 1, talk: 0, pix: 0, glitch: 0, ring: true, bare: false, zzz: false, hover: 1, flip: 1 }); look("down", "open", "smile"); St.people("happy"); }

  /* ---------------------------------------------------------------- episode 1 */
  const SC = {
    bunker: {
      async run() {
        W.scene = "bunker"; W.iris = 1; W.feed = 0; Object.assign(P, { show: true, x: 0, y: 575, k: 0.78, rot: -0.07, zzz: true, ring: true, hover: 0.6 }); look("down", "sleep", "line"); Snd.music("story");
        shot({ z: 1.34, y: 74, r: -0.03 }, 1900); caption("capBunker", 4200); await wait(700); say("proofy", "b1", { keep: true }).catch(() => {}); await wait(1500);
        await taps(3, "hWake", (k, i) => { Snd.play("poke"); P.sqv = -6; P.rot = i % 2 ? 0.1 : -0.1; shot({ z: 1.36 + i * 0.06, y: 74, r: i % 2 ? 0.035 : -0.035 }, 110, "out"); St.burst(P.x, P.y - 60, 6, { k: "star", c: "#ffe2c2", v1: 260 }); if (i === 2) P.eyes = "flat"; });
        line = null; hideBalloon(); P.zzz = false; P.rot = 0; look("up", "wide", "o"); Snd.play("gold"); St.shake(0.55); shot({ y: -14 }, 170, "out"); hop(P, 130, 240); St.pop("!", P.x, P.y - 190, { size: 70, c: "#ffd28a" });
        await during(say("proofy", "b2"), [[1150, () => { look("wave", "open", "smile"); shot({ z: 1.22, y: 58 }, 420); }]]);
        look("thumbs", "open", "smile"); P.sqv = 4; shot({ z: 1.34, y: 66, r: 0.022 }, 2600); await say("proofy", "b3");
        // the alarm
        W.alarm = 0; St.tween(W, { alarm: 1, holo: 1 }, 400); Snd.play("siren"); St.shake(0.65); Snd.music("tense"); look("down", "wide", "o"); St.tween(P, { y: 652, k: 0.56 }, 380, "back"); shot({ z: 1.02, y: -10, r: 0.045 }, 240, "out"); await wait(650);
        shot({ z: fit(424, 1.26), y: -58, r: -0.02 }, 3000); await during(say("proofy", "b4"), [[2100, () => { look("up", "wide", "o"); St.shake(0.3); Snd.play("siren"); }]]);
        W.feed = 1; W.cut = 0; Snd.play("glitch"); look("think", "up", "line"); shot({ z: fit(412, 1.4), y: -66, r: 0.01 }, 1200);
        await during(say("proofy", "b5"), [[1450, () => { W.cut = 1; Snd.play("tick", 4); }], [2550, () => { W.cut = 2; Snd.play("tick", 6); }]]);
        St.tween(W, { holo: 0 }, 220, "in"); Snd.play("tick", 0); look("up", "wide", "laugh"); St.tween(P, { y: 575, k: 0.74 }, 340, "back"); shot({ z: 1.06, y: 16 }, 360, "back"); hop(P, 60); await say("proofy", "b6"); W.feed = 0;
      }, end() { W.scene = "bunker"; W.alarm = 1; W.holo = 0; W.feed = 0; shot({}, 0); Object.assign(P, { x: 0, y: 575, k: 0.74, rot: 0, zzz: false }); look("up", "wide", "laugh"); Snd.music("tense"); }
    },
    charge: {
      solid: true, async run() {
        shot({}, 200); await taps(18, "hCharge", (k, i) => { W.charge = k; Snd.play("charge", k); St.shake(0.1 + k * 0.22); P.sqv = 5; P.pose = i % 2 ? "down" : "up"; P.beat = 1; shot({ z: 1 + k * 0.2, y: k * 34, r: (i % 2 ? 1 : -1) * 0.012 * k }, 120, "out"); St.burst(0, St.PAD, 5, { c: "#ffb072", v0: 80, v1: 520, g: -420, d: 1.4 }); });
        Snd.play("warp"); Snd.music("off"); look("up", "wide", "o"); St.tween(P, { sy: 2.4, sx: 0.35, y: 100 }, 520, "in"); shot({ z: 1.5, y: 60 }, 520, "in"); await wait(300); await D.cover({ in: 0.26, out: 0.55 });
      }, end() {}
    },
    tunnel: {
      async run() {
        W.scene = "tunnel"; W.charge = 0; W.alarm = 0; shot({}, 0); St.halt(P); Object.assign(P, { x: 0, y: 500, k: 0.6, sx: 1, sy: 1, rot: 0, ring: false, hover: 2.4 }); look("up", "wide", "o"); Snd.play("whoosh", 1); St.tween(P, { rot: Math.PI * 4 }, 3000, "io"); St.tween(P, { k: 0.42 }, 3000, "io"); await wait(250); await say("proofy", "t1", { hold: 500, cps: 22, after: 0 }); Snd.play("whoosh", 1); await D.cover({ in: 0.24, out: 0.7 });
      }, end() { St.halt(P); P.rot = 0; P.ring = true; P.hover = 1; W.charge = 0; W.alarm = 0; }
    },
    arrive: {
      async run() {
        base(); P.y = -260; look("up", "wide", "o"); shot({ z: 1.3, y: -150, r: -0.04 }, 0); Snd.music("calm"); caption("capCity", 3600); shot({}, 1300); await wait(420); Snd.play("whoosh"); P.hover = 0; St.tween(P, { y: 600 }, 520, "in"); await wait(520);
        Snd.play("thud"); St.shake(0.8); P.sqv = -13; St.shock(0, St.PAD, { c: "#ffd9ac", flat: 0.16, v: 900 }); St.burst(0, St.PAD, 22, { c: "#ffd9ac", v0: 120, v1: 520, g: 500 }); St.PEOPLE.forEach(p => { p.mood = "scared"; p.jump = 0.5; }); await wait(600); P.hover = 1; St.tween(P, { y: St.PY }, 700, "io"); St.people("happy"); look("wave", "wide", "o");
        await during(say("proofy", "c1"), [[0, () => shot({ z: 1.2, y: 56 }, 420)], [1050, () => { shot({ x: 112, y: 140, z: 1.42 }, 380); look("wave", "open", "smile"); St.PEOPLE[1].jump = 0.6; }], [2350, () => { shot({ y: 262, z: 1.36, r: 0.03 }, 480); P.eyes = "up"; }]]);
        shot({ x: -104, y: 132, z: 1.44, r: 0.014 }, 380); St.PEOPLE[0].jump = 0.5; await say("rose", "c2"); shot({ z: 1.04 }, 480); for (let i = 0; i < 3; i++) { light(-176, 640); Snd.play("tick", i); await wait(120); } await wait(300);
        P.sqv = 5; look("think", "up", "line"); shot({ z: 1.26, y: 46, r: -0.014 }, 520); await say("proofy", "c3"); look("up", "open", "laugh"); shot({ z: 1.05, y: 10 }, 320, "back"); hop(P, 40); await say("proofy", "c4"); shot({}, 260);
      }, end() { base(); Snd.music("calm"); look("up", "open", "smile"); }
    },
    learn: {
      solid: true, still: true, async run(G) {
        let said = false; tip("hTap");
        await G.fight({ seed: "learn", quarters: [{ waves: [], len: 900 }], safe: true }, { quiet: true, coach(s) { if (s.batch >= 25 && !said) { said = true; tip("hProve"); look("up", "wide", "laugh"); say("proofy", "c5", { keep: true }).catch(() => {}); } }, until: ev => ev.k === "prove" && ev.b >= 20, proveFrom: 25 });
        tip(); line = null; hideBalloon(); St.cheer(1.6); await wait(800);
      }, end() {}
    },
    trick: { async run() { look("up", "happy", "laugh"); shot({ z: 1.2, y: 44, r: 0.014 }, 700); await during(say("proofy", "c6"), [[2300, () => { look("thumbs", "open", "smile"); P.sqv = 4; St.burst(P.x + 110, P.y - 10, 10, { k: "star", c: "#ffd28a" }); }]]); }, end() { hideBalloon(); shot({}, 0); } },
    mimic: {
      async run() {
        Snd.music("off"); Snd.play("glitch"); W.screen.noise = 1; St.tween(W, { dark: 0.9 }, 500); St.people("scared"); look("down", "wide", "o"); St.shake(0.3); shot({ r: 0.02 }, 300); await wait(500); W.screen.mode = "static"; Snd.play("glitch"); await wait(450);
        Snd.music("tense"); W.screen.mode = "mimic"; W.screen.noise = 0.25; W.screen.face = "bank"; shot({ y: -214, z: 1.34 }, 620); await say("mimic", "m1");
        Snd.play("glitch"); St.shake(0.2); W.screen.face = "mom"; shot({ y: -236, z: 1.5, r: -0.02 }, 160, "out"); await say("mimic", "m2");
        Snd.play("glitch"); St.shake(0.35); W.screen.face = "grin"; shot({ y: -254, z: 1.6, r: 0.02 }, 160, "out"); await wait(160); shot({ y: -262, z: 1.78, r: 0.04 }, 3200); await say("mimic", "m3");
        look("think", "up", "line"); shot({ z: 1.24, y: 48, r: -0.016 }, 420); await during(say("proofy", "m4"), [[2500, () => look("down", "wide", "o")]]);
        Snd.play("reveal"); Snd.say("lol"); Object.assign(A.mimic, { show: true, back: true, x: 0, y: 214, h: 90, a: 0.2, face: "grin", hl: "open", hr: "open" }); W.screen.mode = "static"; St.flash(0.5, "#ff4f9e"); St.shake(0.6); shot({ z: 1.02, y: -30 }, 260, "out"); St.tween(A.mimic, { h: 330, y: 250, a: 1 }, 700, "back"); look("up", "wide", "o"); await wait(1500);
        W.screen.mode = "chart"; W.screen.noise = 0; A.mimic.hr = "point"; A.mimic.face = "angry"; St.tween(W, { dark: 0.15 }, 600); shot({ z: 1.3, y: -176, r: 0.024 }, 420); await say("mimic", "m5"); St.tween(A.mimic, { h: 210, y: 208 }, 600, "io"); A.mimic.face = "grin"; shot({}, 420);
      }, end() { base(); W.dark = 0.15; Object.assign(A.mimic, { show: true, back: true, x: 0, y: 208, h: 210, a: 1, face: "grin", hl: "open", hr: "open" }); St.people("scared"); }
    },
    bots: {
      solid: true, still: true, async run(G) {
        Snd.music("battle"); look("down", "open", "smile"); let g = 0, b = 0, h = 0;
        await G.fight({ seed: "bots-9", quarters: [{ waves: [], len: 25, lead: 0.2, every: 1.85, mix: { bot: 5, dart: 1 }, gifts: 9, gold: 11 }], safe: true }, { coach(s) {
          if (!b && s.foes.length) { b = s.t; tip("hBots"); } else if (b && !h && s.t > b + 380) { h = s.t; tip("hBlast"); } else if (!g && s.foes.some(f => f.type === "gift")) { g = s.t; tip("hGift"); } else if ((g && s.t > g + 330 && s.t > h + 300) || (!g && h && s.t > h + 260)) tip(); } });
        tip(); St.people("happy"); Snd.music("tense");
      }, end() {}
    },
    phones: {
      async run(G) {
        A.mimic.face = "angry"; A.mimic.back = false; St.tween(A.mimic, { h: 300, y: 250 }, 500, "back"); St.tween(P, { y: 610, k: 0.62 }, 500); Snd.play("glitch"); shot({ z: 1.24, y: -150, r: 0.02 }, 420); await say("mimic", "p1"); shot({}, 320); A.mimic.face = "grin"; St.tween(A.mimic, { y: -320 }, 500, "in"); St.tween(P, { y: St.PY, k: 0.72 }, 500); await wait(520);
      }, end() { base(); }
    },
    calls: { solid: true, async run(G) { for (const id of [0, 1, 6]) await G.call(id); look("up", "wide", "o"); hop(P, 70); shot({ z: 1.26, y: 40, r: -0.02 }, 200, "out"); await say("proofy", "p2"); }, end() { shot({}, 0); } },
    double: {
      async run() {
        base(); look("down", "wide", "o"); Snd.music("tense"); Object.assign(A.mimic, { show: true, back: false, x: 0, y: -260, h: 280, face: "grin", a: 1 }); St.tween(A.mimic, { y: 300 }, 600, "out"); St.tween(P, { x: -112, k: 0.5, y: 590 }, 500, "io"); await wait(600); St.tween(A.mimic, { x: 112, y: 560 }, 500, "io"); await wait(520);
        Snd.play("glitch"); St.flash(0.6, "#ff4f9e"); St.shake(0.4); A.mimic.show = false; Object.assign(A.fake, { show: true, x: 112, y: 590, k: 0.5, glitch: 1, pose: "wave", eyes: "open", mouth: "smile", ring: false, hover: 1, a: 1, hat: P.hat, aura: P.aura, flip: 1, square: true, pix: 0, bare: false, rot: 0 }); await wait(600); shot({ x: 84, y: 84, z: 1.34, r: 0.016 }, 420); await say("fake", "f1"); look("up", "wide", "o"); hop(P, 40); shot({ x: -84, y: 84, z: 1.34, r: -0.016 }, 200, "out"); await say("proofy", "f2"); look("wave", "open", "smile"); shot({}, 380);
      }, end() { base(); Snd.music("tense"); A.mimic.show = false; Object.assign(P, { x: -112, k: 0.5, y: 590 }); Object.assign(A.fake, { show: true, x: 112, y: 590, k: 0.5, pose: "wave", eyes: "open", mouth: "smile", ring: false, hover: 1, a: 1, hat: P.hat, aura: P.aura, flip: 1, square: true, pix: 0, bare: false, rot: 0, talk: 0, glitch: 0 }); look("wave", "open", "smile"); }
    },
    shuffle: {
      solid: true, still: true, async run(G) {
        P.ring = false; $("skip").hidden = true; P.pose = A.fake.pose = "down"; P.mouth = A.fake.mouth = "line"; St.tween(W, { chop: 1 }, 200); let d = 1;
        for (let i = 0; i < 5; i++) { const ms = 400 - i * 45; Snd.play("whoosh", i % 2); St.tween(P, { x: 112 * d }, ms, "io"); St.tween(A.fake, { x: -112 * d }, ms, "io"); St.tween(P, { y: 590 - 62 * d }, ms / 2, "out").then(() => St.tween(P, { y: 590 }, ms / 2, "in")); St.tween(A.fake, { y: 590 + 40 * d }, ms / 2, "out").then(() => St.tween(A.fake, { y: 590 }, ms / 2, "in")); d = -d; await wait(ms + 40); }
        if (Math.random() < 0.5) { St.flash(0.5); const x = P.x; P.x = A.fake.x; A.fake.x = x; Snd.play("glitch"); P.glitch = A.fake.glitch = 0.5; }
        P.mouth = A.fake.mouth = "smile"; P.eyes = A.fake.eyes = "open"; St.tween(W, { chop: 0 }, 2200, "in"); await wait(350); const lf = P.x < 0 ? ["proofy", "fb", "fake", "fa"] : ["fake", "fa", "proofy", "fb"];
        for (let i = 0; i < 2; i++) { const a = i ? lf[2] : lf[0], w = a === "fake" ? A.fake : P; w.pose = "wave"; shot({ x: w.x * 0.34, y: 24, z: 1.1 }, 320); await say(a, i ? lf[3] : lf[1], { hold: 1700 }); } shot({}, 260);
        tip("hReal"); wait(3600).then(() => { if ($("hint").dataset.k === "hReal") tip("hLook"); }).catch(() => {}); const right = await G.choose((x) => (x < 0) === (P.x < 0)); tip(); G.note(right);
        if (right) { look("up", "happy", "laugh"); Snd.play("ok"); St.burst(P.x, P.y, 20, { k: "star", c: "#ffd28a" }); } else { look("down", "hurt", "o"); Snd.play("no"); St.shake(0.5); St.flash(0.5, "#ff2d63"); }
        A.fake.glitch = 1; Snd.play("glitch"); await wait(450); A.fake.show = false; St.burst(A.fake.x, A.fake.y, 34, { k: "px", cs: ["#ff2d8a", "#f3eefb", "#1a1026"], v1: 520, g: 300 }); Object.assign(A.mimic, { show: true, x: A.fake.x, y: 480, h: 250, face: "shock", a: 1, back: false }); await wait(500); St.tween(A.mimic, { y: -320, rot: 0.6 }, 700, "in"); Snd.play("whoosh", 1);
        St.tween(P, { x: 0, k: 0.72, y: St.PY }, 600, "io"); P.ring = true; await wait(500); shot({ z: 1.18, y: 40 }, 600); await say("proofy", right ? "f4" : "f5"); A.mimic.show = false; A.mimic.rot = 0; shot({}, 320);
      }, end() { base(); }
    },
    gadget: { solid: true, async run(G) { look("think", "up", "line"); Story.card = await G.pick(["pqsign", "session", "recursion"]); look("thumbs", "open", "smile"); Snd.play("level"); P.beat = 1; St.burst(P.x, P.y, 24, { c: "#ffd9ac" }); await wait(500); }, end() {} },
    machine: {
      async run() {
        base(); Snd.music("off"); look("down", "wide", "o"); caption("capCold", 3400); Snd.play("frost"); St.tween(W, { frost: 0.95, dark: 0.35 }, 1600); shot({ z: 1.16, y: 40 }, 1300); St.people("scared"); for (let i = 0; i < 40; i++) St.part({ k: "snow", c: "#eafcff", x: St.rnd(-500, 500), y: St.rnd(-40, 300), vx: St.rnd(-40, 40), vy: St.rnd(60, 190), d: 0.28, r: St.rnd(3, 9) }); await wait(1200);
        Object.assign(A.q, { show: true, y: -760, state: "half", hit: 0, hp: 1, look: 0, looky: 1, rot: 0 }); Snd.music("tense"); St.shake(0.5); shot({ y: -130, z: 1.08, r: -0.022 }, 900); St.tween(A.q, { y: -190 }, 1700, "io"); for (let i = 0; i < 4; i++) { Snd.play("clank"); St.shake(0.35); St.cam.r = i % 2 ? -0.02 : 0.02; await wait(430); } A.q.state = "open"; Snd.play("thud"); St.flash(0.4, "#8fe9ff"); shot({ y: -206, z: 1.56 }, 260, "out"); await wait(260); await say("q", "q2"); A.q.looky = 0;
        shot({ z: 1.04, y: -40, r: 0.02 }, 240, "out"); St.PEOPLE.forEach((p, i) => St.part({ k: "img", img: "lock-old", x: p.x, y: p.y - 190, vy: -260, vx: (i % 2 ? 1 : -1) * 70, g: 760, vr: i % 2 ? 4 : -4, r: 38, d: 0.55 })); Snd.play("clank"); St.shake(0.4); await wait(250); await say("q", "q3");
        St.tween(W, { frost: 0.55, dark: 0.12 }, 900); look("think", "open", "line"); shot({ z: 1.24, y: 46 }, 520); await during(say("proofy", "q4"), [[2500, () => { look("thumbs", "open", "smile"); hop(P, 36); shot({ z: 1.34, y: 56, r: 0.018 }, 300, "out"); St.burst(P.x + 100, P.y, 12, { k: "star", c: "#ffd28a" }); }]]); shot({}, 320);
      }, end() { base(); Object.assign(A.q, { show: true, y: -190, state: "open", hit: 0, hp: 1, look: 0, looky: 0, rot: 0 }); W.frost = 0.55; W.dark = 0.12; St.people("scared"); }
    },
    boss: {
      solid: true, still: true, async run(G) {
        Snd.music("boss"); look("down", "open", "smile"); let n = 0;
        await G.fight({ seed: "boss-4", quarters: [{ waves: ["slow", "slow", "mid", "feint", "double"], every: 3, mix: { bot: 4, dart: 1 }, gold: 9, boss: true, lead: 0.6 }], safe: true, bossHp: 2400, have: [Story.card || "pqsign"] }, { boss: true, coach(s) { const h = R.nextHit(s); if (s.hitI === 0 || (s.st.burned && !s.st.perfect && !s.st.good)) { if (h && s.t > h.a + 60) tip("hRing"); n = s.t; } else tip(); } });
        tip();
      }, end() {}
    },
    stuck: { async run() { if (A.q.state === "off") A.q.state = "half"; else A.q.state = "half"; A.q.show = true; St.tween(A.q, { y: -190 }, 300); Snd.music("tense"); A.q.hit = 1; St.shake(0.5); shot({ y: -206, z: 1.5, r: -0.03 }, 420); await say("q", "e1"); look("up", "wide", "laugh"); hop(P, 80); shot({ z: 1.14, y: 24 }, 220, "back"); await say("proofy", "e2"); shot({}, 260); St.tween(W, { frost: 0.4, dark: 0 }, 260); }, end() { base(); Object.assign(A.q, { show: true, y: -190, state: "half" }); W.frost = 0.4; look("up", "wide", "laugh"); } },
    mash: {
      solid: true, async run() {
        Snd.music("fever"); St.people("happy"); let c = 0; await taps(30, "hMash", (k, i) => { c += 300 + i * 41; P.sqv = 5; P.beat = 1; P.pose = i % 2 ? "down" : "up"; P.eyes = "star"; P.mouth = "laugh"; Snd.play("tap", i, 1 + Math.floor(k * 4)); Snd.play("charge", k); St.shake(0.12 + k * 0.2); St.PEOPLE.forEach(p => { p.jump = 0.5; light(p.x, p.y - 130); }); for (let j = 0; j < 3; j++) light(St.rnd(-St.V.vw / 2, St.V.vw / 2), St.rnd(400, 800)); P.k = 0.72 + k * 0.14; shot({ z: 1 + k * 0.16, y: -k * 46, r: (i % 2 ? 1 : -1) * 0.014 * k }, 110, "out"); A.q.hit = 0.5; A.q.rot = Math.sin(i) * 0.03 * k; St.pop(T.num(c), St.rnd(-130, 130), St.rnd(380, 470), { size: 24 + k * 22, c: "#ffe2c2" }); });
        Snd.play("prove", "perfect", 400); Snd.play("ko"); Snd.music("off"); { const c = St.toScreen(P.x, P.y); D.flash(null, { in: 0.16, out: 0.9, x: c.x, y: c.y }); } St.shake(1); St.speed(1); for (let i = 0; i < 4; i++) St.shock(0, St.PY, { v: 900 + i * 420, w: 60 - i * 9, c: ["#ffffff", "#ffd9ac", "#ff9a5c", "#b54fa6"][i], d: 1.2 }); shot({}, 900); St.tween(P, { k: 0.72 }, 900, "back"); look("up", "happy", "laugh"); St.slowmo(0.35, 700); A.q.hit = 1; await wait(900);
      }, end() {}
    },
    dawn: {
      async run() {
        A.q.state = "half"; shot({ y: -196, z: 1.4 }, 600); await wait(200); await say("q", "e3", { cps: 13 }); A.q.state = "off"; A.q.hit = 0; Snd.play("frost"); Snd.music("dawn"); St.tween(A.q, { y: -900, rot: 0.04 }, 3600, "in"); St.tween(W, { frost: 0, dark: 0 }, 1400); St.tween(W, { day: 1 }, 3600, "io"); shot({ y: -120, z: 1.1 }, 1500); await wait(900); caption("capDawn", 2600); St.cheer(5); St.confetti(0, 420, 120); shot({}, 1500); await wait(1500);
        shot({ x: -104, y: 132, z: 1.44, r: 0.014 }, 520); await say("rose", "e4"); St.burst(-60, St.PY - 40, 12, { k: "heart", cs: ["#ff6f8f", "#ffb3c1"], g: -120, d: 0.8 }); shot({ z: 1.14, y: 34 }, 520); St.confetti(0, 420, 90); hop(P, 70); await say("proofy", "e5"); look("thumbs", "open", "smile"); P.sqv = 4; shot({ z: 1.26, y: 48, r: 0.014 }, 700); await during(say("proofy", "e6"), [[2600, () => { look("up", "up", "laugh"); Snd.play("charge", 0.6); St.burst(0, St.PAD, 20, { c: "#ffd28a", v0: 60, v1: 420, g: -420, d: 1.3 }); }]]);
      }, end() { base(true); W.day = 1; look("up", "happy", "laugh"); Snd.music("dawn"); }
    },
    twist: {
      async run() {
        // it looks like the end of an old cartoon...
        const t = $("tbc"); A.q.show = false; look("wave", "happy", "smile"); W.irisX = P.x; W.irisY = P.y - 30; shot({ z: 1.14, y: 34 }, 300); St.tween(W, { iris: 0.24 }, 900, "io"); await wait(1250); P.eyes = "open"; await wait(300); P.eyes = "happy"; St.tween(W, { iris: 0 }, 420, "in"); await wait(380); t.className = "tbc mid"; $("tbc-a").textContent = T.T("theEnd"); $("tbc-b").textContent = ""; t.hidden = false; await wait(1900);
        // ...and it is not
        Snd.music("off"); for (let i = 0; i < 3; i++) { Snd.play("glitch"); t.classList.toggle("gl"); await wait(150 + i * 70); } $("tbc-a").textContent = T.T("theEnd2"); t.classList.add("gl"); Snd.play("glitch"); await wait(1150); t.hidden = true; t.className = "tbc";
        Object.assign(A.mask, { show: true, on: 0, x: 96, y: 770, talk: 0 }); W.irisX = 96; W.irisY = 770; shot({ x: 96, y: 256, z: 2.5 }, 0); Snd.music("sad"); St.tween(W, { iris: 0.42 }, 2200, "io"); await wait(1500); for (let i = 0; i < 4; i++) { A.mask.on = i % 2 ? 0.1 : 1; Snd.play("glitch"); await wait(130 + i * 60); } A.mask.on = 1; await say("old", "x1", { hold: 1300, cps: 16, after: 700 }); shot({ x: 96, y: 258, z: 2.9 }, 3600); await say("old", "x2", { hold: 1500, cps: 16, after: 900 });
        W.iris = 1; shot({ y: 40, z: 1.55, r: -0.02 }, 420, "out"); look("down", "wide", "o"); Snd.play("thud"); St.shake(0.5); await wait(350); await say("proofy", "x3", { hold: 1400, cps: 24, after: 800 }); W.scene = "black"; W.old = 0; W.oldTalk = 0; Snd.play("thud"); St.clearFx(); shot({}, 0); await wait(500); St.tween(W, { old: 1 }, 900); t.hidden = false; $("tbc-a").textContent = T.T("tbc"); $("tbc-b").textContent = T.T("ep2"); await wait(3600); St.tween(W, { old: 0 }, 250); Snd.play("glitch"); Snd.music("off"); await wait(600);
      }, end() { $("tbc").hidden = true; $("tbc").className = "tbc"; A.mask.show = false; W.old = 0; W.iris = 1; shot({}, 0); }
    }
  };
  const EP1 = ["bunker", "charge", "tunnel", "arrive", "learn", "trick", "mimic", "bots", "phones", "calls", "double", "shuffle", "gadget", "machine", "boss", "stuck", "mash", "dawn", "twist"];
  const VOICED = ["b1", "b2", "b3", "b4", "b5", "b6", "t1", "c1", "c2", "c3", "c4", "c5", "c6", "m1", "m2", "m3", "m4", "lol", "m5", "p1", "k0", "k1", "k6", "p2", "f1", "f2", "fa", "fb", "f4", "f5", "q2", "q3", "q4", "e1", "e2", "e3", "e4", "e5", "e6", "x1", "x2", "x3"];
  let running = false;
  const ONE = { list: EP1, SC, voiced: VOICED, tracks: ["story", "tense", "calm", "battle", "boss", "fever", "dawn", "sad"] };
  async function play(G, from, ep) {
    ep = ep || ONE; running = true; cast = ep.voiced; document.body.classList.add("filming"); Story.card = null; Snd.tracks(ep.tracks); Snd.voices(ep.voiced); if (ep.list.indexOf(from) > 0) ep.SC[ep.list[ep.list.indexOf(from) - 1]].end(G);      // started from the middle: as if the scene before it had been skipped
    for (const id of ep.list.slice(Math.max(0, ep.list.indexOf(from || ep.list[0])))) {
      if (!running) break; const s = ep.SC[id]; $("skip").hidden = !!s.solid; Story.scene = id; St.cam.sway = s.still ? 0 : 1;
      try { await s.run(G); } catch (e) { if (!(e instanceof Skip)) { if (e && e.stop) break; console.error(id, e); } }
      if (!running) break;                                               // left in the middle: the city is on the stage already
      hideBalloon(); line = null; s.end(G);
    }
    $("skip").hidden = true; tip(); document.body.classList.remove("filming"); const full = running; running = false; cast = null; St.cam.sway = 0; return full;
  }
  function stop() { running = false; beat = null; St.cam.sway = 0; W.iris = 1; W.feed = 0; $("tbc").className = "tbc"; const h = [...holds]; holds.clear(); h.forEach(r => r({ stop: true })); skip(); tip(); }
  const Story = { VOICED, during, taps, fit, light, hush: () => { line = null; hideBalloon(); }, shot, say, wait, step, skip, hold, tap, tip, caption, bark, base, look, hop, light, play, stop, hide() { line = null; hideBalloon(); }, SCENES: EP1, scene: "", card: null, get busy() { return !!line; }, get on() { return running; } };
  root.QStory = Story;
})(window);
