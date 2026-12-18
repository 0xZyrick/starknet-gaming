/* Proofy: Q-Day — the stage: one canvas with the bunker, the city, the cast and the effects.
 * The world is 2000 x 1000 units, x = 0 is the middle, the pad is at (0, 722). A phone sees about 460 units of width, a laptop about 1600.
 */
(function (root) {
  "use strict";
  const C = root.QConfig, R = root.QRules, T = root.QText, BASE = C.assets + "qday/";
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.getElementById("stage"); let g = cv.getContext("2d", { alpha: false });
  const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
  const FD = '"Inter Tight","Inter",system-ui,sans-serif', FM = '"JetBrains Mono",ui-monospace,Menlo,monospace';
  const PAD = 722, PX = 0, PY = 560, RING = 196;                         // Proofy's place in a fight and the ring around him

  /* ---------------------------------------------------------------- pictures */
  const IMG = {};
  const TITLE = ["p-wave", "eye-open", "eye-happy", "mouth-smile", "mimic"];      // all that the first screen needs: 80 KB
  const FIRST = ["bunker", "p-down", "p-up", "p-wave", "p-think", "p-thumbs", "eye-open", "eye-up", "eye-wide", "eye-happy", "mouth-smile", "mouth-line", "mouth-o", "mouth-laugh"];
  const REST = ["city-mid", "city-far", "tx", "bot", "dart", "tank", "gift", "gift-open", "mimic", "mimic-hand-open", "mimic-hand-point", "q-open", "q-half", "q-off", "lock-old", "lock-pq",
    ...["rose", "max", "kira", "leo"].flatMap(k => [`who-${k}-happy`, `who-${k}-scared`]), "city-mid-dawn", "city-far-dawn"];
  const LATER = ["hat-santa", "hat-shades", "hat-party", "hat-cat", "hat-crown", "hat-wizard", "hat-halo", "pet-bot", "pet-lock", "pet-q", "pet-old"];
  function img(name, src) {
    return new Promise(res => { const i = new Image(); i.onload = () => { IMG[name] = i; res(i); }; i.onerror = () => res(null); i.src = src || BASE + name + ".webp"; });
  }
  async function load(names, tick) { let n = 0; await Promise.all(names.map(k => IMG[k] ? (n++, tick && tick(n / names.length)) : img(k).then(() => { n++; if (tick) tick(n / names.length); }))); }

  /* ---------------------------------------------------------------- view and camera */
  const V = { W: 1, H: 1, dpr: 1, s: 1, vw: 460, vh: 1000, oy: 0, cy: 500 };
  const cam = { x: 0, y: 0, z: 1, r: 0, sway: 0 };                       // y is an offset from the resting view; sway is the hand-held camera of the cartoon parts
  let hx = 0, hy = 0, hr = 0;
  function hand() { const a = RM ? 0 : cam.sway; hx = (Math.sin(clock * 0.83) * 5 + Math.sin(clock * 2.1 + 1) * 1.8) * a; hy = (Math.cos(clock * 0.71) * 4 + Math.sin(clock * 1.9) * 1.5) * a; hr = Math.sin(clock * 0.57) * 0.0045 * a; }
  let trauma = 0, flash = 0, flashCol = "#fff", clock = 0, slow = 1, slowT = 0;
  function resize() {
    const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight;
    V.dpr = Math.min(root.devicePixelRatio || 1, V.lowRes ? 1 : 2);
    const W = Math.round(w * V.dpr), H = Math.round(h * V.dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    V.W = W; V.H = H; V.s = Math.max(H / 1000, W / 2000); V.vw = W / V.s; V.vh = H / V.s;
    V.oy = V.vh >= 1000 ? 0 : clamp(PAD - V.vh * 0.74, 0, 1000 - V.vh); V.cy = V.oy + V.vh / 2;
  }
  function view(par) {
    const z = 1 + (cam.z - 1) * par, k = V.s * z, sh = RM ? 0 : trauma * trauma, fx = (cam.x + hx) * par, fy = V.cy + (cam.y + hy) * par;
    const jx = sh * 26 * Math.sin(clock * 71) * V.s, jy = sh * 22 * Math.sin(clock * 83 + 1) * V.s, rot = (cam.r + hr) * par + sh * 0.02 * Math.sin(clock * 47);
    const c = Math.cos(rot) * k, s = Math.sin(rot) * k;
    g.setTransform(c, s, -s, c, V.W / 2 + jx - (fx * c - fy * s), V.H / 2 + jy - (fx * s + fy * c));
  }
  const toWorld = (px, py) => { const a = (px * V.dpr - V.W / 2) / (V.s * cam.z), b = (py * V.dpr - V.H / 2) / (V.s * cam.z), c = Math.cos(cam.r + hr), s = Math.sin(cam.r + hr); return { x: a * c + b * s + cam.x + hx, y: b * c - a * s + V.cy + cam.y + hy }; };
  const toScreen = (x, y) => { const a = x - cam.x - hx, b = y - V.cy - cam.y - hy, c = Math.cos(cam.r + hr), s = Math.sin(cam.r + hr); return { x: ((a * c - b * s) * V.s * cam.z + V.W / 2) / V.dpr, y: ((a * s + b * c) * V.s * cam.z + V.H / 2) / V.dpr }; };
  const shake = v => { trauma = Math.min(1, trauma + v * (RM ? 0.25 : 1)); };
  const flashNow = (v, c) => { flash = Math.max(flash, v * (RM ? 0.3 : 1)); flashCol = c || "#fff"; };
  const slowmo = (k, ms) => { if (!RM) { slow = k; slowT = ms / 1000; } };

  /* ---------------------------------------------------------------- tweens */
  const E = { lin: t => t, out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, io: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, back: t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2), bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; } };
  let tws = [];
  // a new move takes over only what it moves itself: a jump in the middle of a run does not stop the run
  function tween(o, to, ms, ease) {
    if ("y" in to) o.hy = null; return new Promise(res => { const from = {}; for (const k in to) from[k] = o[k] || 0; tws = tws.filter(w => { if (w.o !== o) return true; const left = Object.entries(w.to).filter(([k]) => !(k in to)); w.to = Object.fromEntries(left); return left.length > 0; }); tws.push({ o, from, to, t: 0, d: ms / 1000, e: E[ease || "out"] || E.out, res }); });
  }
  const goal = (o, k) => { const w = tws.find(w => w.o === o && k in w.to); return w ? w.to[k] : o[k]; };      // where a running move will bring it
  const halt = o => { tws = tws.filter(w => w.o !== o); o.hy = null; };
  const moving = o => tws.some(w => w.o === o);
  function settle() { const a = tws; tws = []; a.forEach(w => { Object.assign(w.o, w.to); if (w.o.hy != null) { w.o.y = w.o.hy; w.o.hy = null; } w.res(); }); }
  function stepTweens(dt) {
    if (!tws.length) return;
    const done = [];
    for (const w of tws) { w.t += dt; const k = w.d <= 0 ? 1 : Math.min(1, w.t / w.d), e = w.e(k); for (const p in w.to) w.o[p] = w.from[p] + (w.to[p] - w.from[p]) * e; if (k >= 1) done.push(w); }
    if (done.length) { tws = tws.filter(w => !done.includes(w)); done.forEach(w => w.res()); }
  }

  /* ---------------------------------------------------------------- little helpers */
  const cache = {};
  function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function glow(col, hard) {
    const k = "g" + col + (hard || ""); if (cache[k]) return cache[k];
    const c = canvas(128, 128), x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, col); gr.addColorStop(hard ? 0.35 : 0.12, col); gr.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    if (!hard) { x.globalCompositeOperation = "destination-in"; const m = x.createRadialGradient(64, 64, 0, 64, 64, 64); m.addColorStop(0, "#000"); m.addColorStop(0.4, "rgba(0,0,0,.42)"); m.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = m; x.fillRect(0, 0, 128, 128); }
    return cache[k] = c;
  }
  function spot(x, y, r, col, a, ry) { g.globalAlpha = a; g.drawImage(glow(col), x - r, y - (ry || r), r * 2, (ry || r) * 2); g.globalAlpha = 1; }
  function pic(name, x, y, w, rot, ax, ay, a) {                          // a picture by its anchor (0..1)
    const i = IMG[name]; if (!i) return; const h = w * i.naturalHeight / i.naturalWidth;
    g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (a != null) g.globalAlpha *= a; g.drawImage(i, -w * (ax == null ? 0.5 : ax), -h * (ay == null ? 0.5 : ay), w, h); g.restore();
  }
  function rr(x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); } }
  const AURA = { peach: ["#ffb072", "#ffe2c2"], ice: ["#5fd8ff", "#dff8ff"], violet: ["#a778ff", "#e6d8ff"], toxic: ["#8dff5a", "#e8ffd6"], gold: ["#ffc53d", "#fff2c4"], dots: ["#e07c42", "#fbe6c6"], guard: ["#49b6e0", "#e6faff"] };

  /* ---------------------------------------------------------------- the world */
  const W = { scene: "black", day: 0, frost: 0, fog: 0, dark: 0, alarm: 0, tunnel: 0, screen: { mode: "chart", t: 0 }, charge: 0, ad: null, moon: 0, people: 1, padGlow: 1, feed: 0, cut: 0, chop: 0, iris: 1, irisX: 0, irisY: 540, lit: 0, pink: 0, beam: 0, wall: "", wallA: 1, count: 0 };
  const stars = (() => { const c = canvas(1000, 520), x = c.getContext("2d"); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 190; i++) { const y = r() * 500, a = 0.25 + r() * 0.75 * (1 - y / 620), q = r() < 0.1 ? 1.7 : 0.9; x.fillStyle = `rgba(${225 + r() * 30 | 0},${215 + r() * 30 | 0},255,${a})`; x.beginPath(); x.arc(r() * 1000, y, q, 0, TAU); x.fill(); } return c; })();
  const cloud = (() => { const c = canvas(420, 170), x = c.getContext("2d"); [[90, 105, 60], [160, 80, 72], [245, 88, 78], [325, 110, 56], [205, 115, 70]].forEach(([a, b, r]) => { const q = x.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, "rgba(255,255,255,.55)"); q.addColorStop(0.6, "rgba(255,255,255,.25)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 420, 170); }); return c; })();
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",")})`;
  function sky() {
    view(0.35);
    const d = W.day, gr = g.createLinearGradient(0, -80, 0, 620);
    gr.addColorStop(0, mix([10, 8, 30], [104, 104, 196], d)); gr.addColorStop(0.55, mix([38, 18, 78], [226, 150, 190], d)); gr.addColorStop(1, mix([128, 48, 122], [255, 206, 158], d));
    g.fillStyle = gr; g.fillRect(-1600, -400, 3200, 1500);
    if (d < 0.95) { g.globalAlpha = (1 - d) * (0.75 + 0.25 * Math.sin(clock * 0.9)); g.drawImage(stars, -1000, -60, 1000, 520); g.drawImage(stars, 0, -60, 1000, 520); g.globalAlpha = 1; }
    const big = 1 + W.moon * 0.9, mx = V.vw > 900 ? 330 : 128, my = lerp(150, 520, d);
    if (d < 0.8) { spot(mx, my, 150 * big, "#c9b4ff", 0.5 * (1 - d)); g.globalAlpha = 1 - d; g.fillStyle = "#f5eaff"; g.beginPath(); g.arc(mx, my, 30 * big, 0, TAU); g.fill(); g.fillStyle = "#dccdf2"; [[-9, -6, 6], [8, 7, 8], [4, -12, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(mx + x * big, my + y * big, r * big, 0, TAU); g.fill(); }); g.globalAlpha = 1; }
    if (d > 0.15) { const k = clamp((d - 0.15) / 0.85, 0, 1), sy = lerp(640, 420, k), sx = V.vw > 900 ? -330 : -120; spot(sx, sy, 420, "#ffd08a", 0.9 * k); spot(sx, sy, 170, "#fff0c9", k); g.globalAlpha = k; g.fillStyle = "#fff6df"; g.beginPath(); g.arc(sx, sy, 54, 0, TAU); g.fill(); g.globalAlpha = 1; }
    g.globalAlpha = lerp(0.1, 0.55, d);
    for (let i = 0; i < 4; i++) { const x = ((i * 520 + clock * (5 + i * 2)) % 2100) - 1050; g.drawImage(cloud, x, 60 + (i * 83) % 190, 360 + i * 40, 130 + i * 14); }
    g.globalAlpha = 1;
  }
  function pair(a, b, par) {
    view(par); const d = W.day;
    if (d < 0.995 && IMG[a]) g.drawImage(IMG[a], -1000, 0, 2000, 1000);
    if (d > 0.005 && IMG[b]) { g.globalAlpha = d; g.drawImage(IMG[b], -1000, 0, 2000, 1000); g.globalAlpha = 1; }
  }

  /* ---------------------------------------------------------------- the big screen over the square */
  const SB = [-161, 111, 322, 200];
  let candles = [], candleT = 0;
  function drawScreen(dt) {
    const [x, y, w, h] = SB, S = W.screen; S.t += dt;
    g.save(); rr(x, y, w, h, 7); g.clip(); g.fillStyle = "#0b0714"; g.fillRect(x, y, w, h);
    if (S.mode === "chart") {
      candleT -= dt; if (candleT <= 0) { candleT = 0.16; const l = candles.length ? candles[candles.length - 1][1] : 0.5, c = clamp(l + rnd(-0.12, 0.125) - (l - 0.55) * 0.08, 0.14, 0.9); candles.push([l, c, Math.max(l, c) + rnd(0, 0.06), Math.min(l, c) - rnd(0, 0.06)]); if (candles.length > 26) candles.shift(); }
      g.strokeStyle = "rgba(160,130,255,.14)"; g.lineWidth = 1; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x, y + h * i / 5); g.lineTo(x + w, y + h * i / 5); g.stroke(); }
      candles.forEach(([o, c, hi, lo], i) => { const cx = x + 18 + i * 11.2, up = c >= o; g.fillStyle = g.strokeStyle = up ? "#7ddca6" : "#ff6f8f"; g.beginPath(); g.moveTo(cx, y + h * (1 - hi)); g.lineTo(cx, y + h * (1 - lo)); g.stroke(); g.fillRect(cx - 3.6, y + h * (1 - Math.max(o, c)), 7.2, Math.max(2, h * Math.abs(c - o))); });
    } else if (S.mode === "mimic") face(S.face || "grin", x + w / 2, y + h / 2, w * 0.78, h * 0.82, S.talk || 0, true);
    else if (S.mode === "ad" && W.ad) {
      if (W.ad.art) { const i = W.ad.art, nw = i.naturalWidth || i.width, nh = i.naturalHeight || i.height, k = Math.max(w / nw, h / nh), iw = nw * k, ih = nh * k; g.globalAlpha = W.ad.whole ? 0.3 : 0.9; g.drawImage(i, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); g.globalAlpha = 1; if (W.ad.whole) { const q = w * 1.02 / nw; g.drawImage(i, x - w * 0.01, y + (h - nh * q) * 0.36, w * 1.02, nh * q); } }
      const gr = g.createLinearGradient(0, y + h * 0.5, 0, y + h); gr.addColorStop(0, "rgba(8,5,14,0)"); gr.addColorStop(1, "rgba(8,5,14,.92)"); g.fillStyle = gr; g.fillRect(x, y, w, h);
      g.fillStyle = "#fff"; g.font = `700 20px ${FD}`; g.textAlign = "left"; g.fillText(W.ad.name, x + 14, y + h - 16);
    } else if (S.mode === "text") {
      g.textAlign = "center"; g.fillStyle = S.col || "#ffe2c2"; (S.lines || []).forEach((l, i, a) => { g.font = `800 ${S.size || 34}px ${FD}`; g.fillText(l, x + w / 2, y + h / 2 + (i - (a.length - 1) / 2) * (S.size || 34) * 1.15 + 10, w - 20); });
    } else if (S.mode === "count") {                                     // seconds left to find the real one
      const l = Math.max(0, S.left), n = Math.ceil(l), u = 1 - (n - l), hot = n <= 3; g.textAlign = "center"; g.fillStyle = hot ? "#ff6f8f" : "#ffe2c2"; g.save(); g.translate(x + w / 2, y + h / 2 - 4); g.scale(1 + 0.16 * u, 1 + 0.16 * u); g.font = `800 132px ${FD}`; g.fillText(n, 0, 47); g.restore(); g.fillStyle = hot ? "#ff4f6f" : "#f39a5c"; g.fillRect(x, y + h - 12, w * l / 7, 12);
    } else if (S.mode === "old") pixelFace(x + w / 2, y + h / 2, 150, S.talk || 0);
    if (S.mode === "static" || S.noise) { const a = S.mode === "static" ? 1 : S.noise; for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${Math.random() < 0.3 ? "255,61,143" : "210,200,240"},${Math.random() * 0.5 * a})`; g.fillRect(x + Math.random() * w, y + Math.random() * h, rnd(6, 70), rnd(1, 5)); } }
    g.fillStyle = "rgba(0,0,0,.2)"; for (let i = 0; i < h; i += 4) g.fillRect(x, y + i, w, 1.2);
    g.fillStyle = "rgba(255,255,255,.05)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.55, y); g.lineTo(x + w * 0.3, y + h); g.lineTo(x, y + h); g.fill();
    g.restore();
  }

  /* ---------------------------------------------------------------- MIMIC's faces: drawn live, so he can be anybody */
  function face(kind, cx, cy, w, h, talk, big) {
    g.save(); g.translate(cx, cy); const u = w / 100; g.scale(u, u); const hot = "#ff4f9e", lw = big ? 4.2 : 4.6;
    if (!cache.lowGlow) cache.lowGlow = 1;
    spot(0, 0, 62, "#ff2d8a", 0.35 + 0.08 * Math.sin(clock * 7)); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = g.fillStyle = hot; g.lineWidth = lw;
    const bl = (clock * 0.37) % 1 < 0.03 ? 0.12 : 1, j = kind === "glitch" ? rnd(-5, 5) : 0, open = talk > 0 ? 3 + Math.abs(Math.sin(clock * 21)) * 9 * talk : 0;
    const eye = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x + j, y, rx, Math.max(0.8, ry * bl), 0, 0, TAU); g.fill(); };
    if (kind === "bank") { g.lineWidth = 3.4; g.beginPath(); g.moveTo(-30, -10); g.lineTo(0, -27); g.lineTo(30, -10); g.closePath(); g.stroke(); [-21, -7, 7, 21].forEach(x => { g.beginPath(); g.moveTo(x, -4); g.lineTo(x, 15); g.stroke(); }); g.beginPath(); g.moveTo(-30, 22); g.lineTo(30, 22); g.stroke(); if (talk) { eye(-9, -15, 2.4, 2.4); eye(9, -15, 2.4, 2.4); } }
    else if (kind === "mom") { eye(-17, -5, 5, 7); eye(17, -5, 5, 7); g.lineWidth = 2.4; [-1, 1].forEach(s => [0, 1, 2].forEach(i => { g.beginPath(); g.moveTo(s * (20 + i * 2), -10 + i * 3); g.lineTo(s * (27 + i * 2), -15 + i * 4); g.stroke(); })); g.beginPath(); g.moveTo(-9, 14); g.quadraticCurveTo(-4, 9, 0, 13); g.quadraticCurveTo(4, 9, 9, 14); g.quadraticCurveTo(0, 24 + open, -9, 14); g.fill(); g.lineWidth = 3; [-30, -15, 0, 15, 30].forEach(x => { g.beginPath(); g.arc(x, -30 + Math.abs(x) * 0.12, 6, 0, TAU); g.stroke(); }); }
    else if (kind === "angry") { g.lineWidth = lw; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 29, -18); g.lineTo(s * 9, -9); g.stroke(); eye(s * 18, -2, 5.5, 5.5); }); g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(-24 + i * 6, 16 + (i % 2 ? -4 : 4) + (open ? (i % 2 ? -open * 0.3 : open * 0.3) : 0)); g.stroke(); }
    else if (kind === "shock") { eye(-18, -5, 8, 10); eye(18, -5, 8, 10); g.beginPath(); g.ellipse(0, 17, 6, 8, 0, 0, TAU); g.stroke(); }
    else if (kind === "off") { g.globalAlpha = 0.35; g.beginPath(); g.moveTo(-24, -4); g.lineTo(-12, -4); g.moveTo(12, -4); g.lineTo(24, -4); g.stroke(); }
    else { g.beginPath(); [-1, 1].forEach(s => { g.moveTo(s * 18 - 9 + j, -3); g.quadraticCurveTo(s * 18 + j, -17 * bl, s * 18 + 9 + j, -3); }); g.stroke(); g.beginPath(); g.moveTo(-29, 7); g.quadraticCurveTo(0, 13, 29, 7); g.quadraticCurveTo(24, 27 + open, 0, 28 + open); g.quadraticCurveTo(-24, 27 + open, -29, 7); g.closePath(); g.fill(); g.strokeStyle = "#14070f"; g.lineWidth = 1.8; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 7.4, 8); g.lineTo(i * 6.6, 30 + open); g.stroke(); } g.beginPath(); g.moveTo(-25, 17 + open / 2); g.quadraticCurveTo(0, 22 + open / 2, 25, 17 + open / 2); g.stroke(); }
    g.restore();
  }
  // the old Proofy, 22 pixels wide
  const OLD = ["......aaaaaaaaaa......", "....aabbbbbbbbbbaa....", "...abbbbbbbbbbbbbba...", "..abbccbbbbbbbbbbbba..", "..abccbbbbbbbbbbbbba..", ".aabbbbbbbbbbbbbbbbaa.", "aaabbbbbbbbbbbbbbbbaaa", "aaabbwwwbbbbbbwwwbbaaa", "aaabwbbbwbbbbwbbbwbaaa", "aaabbbbbbbbbbbbbbbbaaa", "aaabbpbbbmmmmbbbpbbaaa", ".aabbbbbbbmmbbbbbbbaa.", "..abbbbbbbbbbbbbbbba..", "..sssbbbbbbbbbbbbsss..", "...sssssssssssssss....", "....bbssssssssbbbb....", ".....bbbbbbbbbbbb.....", "......bb......bb......"];
  function pixelFace(cx, cy, w, talk) {
    const k = w / 22, x0 = cx - w / 2, y0 = cy - k * 9, P = { a: "#ff6a55", b: "#2a2470", c: "#6f6ad0", w: "#f5eaff", p: "#ff9aa8", m: talk && Math.sin(clock * 22) > 0 ? "#ff6f8f" : "#3a1030", s: "#e9defa" };
    OLD.forEach((row, j) => { const sh = Math.random() < 0.03 ? rnd(-2, 2) : 0; for (let i = 0; i < 22; i++) { const c = P[row[i]]; if (c) { g.fillStyle = c; g.fillRect(x0 + (i + sh) * k, y0 + j * k, k * 1.04, k * 1.04); } } });
  }

  /* ---------------------------------------------------------------- Proofy: his own art, cut into body, eyes and mouth */
  const PW = 436, PH = 430, OX = 70, OY = 190, CW = PW + OX * 2, CH = PH + OY;
  function mkProofy(x) { return Object.assign({ x: 0, y: PY, k: 0.72, rot: 0, sx: 1, sy: 1, a: 1, pose: "down", eyes: "open", mouth: "smile", talk: 0, pix: 0, hat: "", aura: "peach", pet: "", glitch: 0, hurt: 0, v: 0, sq: 0, sqv: 0, blink: 2, hover: 1, show: false, ring: true, white: 0, beat: 0, petx: -190, pety: 470, flip: 1, bare: false, square: false }, x); }
  const HAT = { santa: [238, 34, 212, -0.1, 0.46, 0.86], party: [222, 22, 130, 0.04, 0.5, 0.9], cat: [218, 46, 300, 0, 0.5, 0.86], crown: [220, 24, 182, -0.03, 0.5, 0.84], wizard: [214, 34, 296, -0.07, 0.5, 0.84], halo: [220, -26, 220, 0, 0.5, 0.5], shades: [226, 181, 232, 0.01, 0.5, 0.5] };
  function strokeEyes(x, kind) {
    x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#fff3e2"; x.fillStyle = "#fff3e2"; x.lineWidth = 9;
    [[166, 1], [286, -1]].forEach(([cx, s]) => { const cy = 180; x.beginPath();
      if (kind === "hurt") { x.moveTo(cx - 17 * s, cy - 15); x.lineTo(cx + 15 * s, cy); x.lineTo(cx - 17 * s, cy + 15); x.stroke(); }
      else if (kind === "sleep") { x.arc(cx, cy - 4, 18, 0.25, Math.PI - 0.25); x.stroke(); }
      else if (kind === "flat") { x.moveTo(cx - 18, cy + 2); x.lineTo(cx + 18, cy + 2); x.stroke(); }
      else if (kind === "star") { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 25; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fillStyle = "#ffd28a"; x.fill(); } });
  }
  const SQ = [[50, 71, 9.5, 14, "#fff7ec"], [68, 94, 4.8, 6, "#f3d3c8"], [159, 72, 9.5, 14, "#fff7ec"], [176, 95, 4.4, 6, "#f3d3c8"]];
  function squares(x) { SQ.forEach(([a, b, r, w, c]) => { x.fillStyle = "#2a1a2c"; x.beginPath(); x.arc(114 + a, 102 + b, r, 0, TAU); x.fill(); x.fillStyle = c; x.fillRect(114 + a - w / 2, 102 + b - w / 2, w, w); }); }
  function bodyOf(p) {
    const eyes = p.blinkNow && ["open", "up", "wide"].includes(p.eyes) ? "happy" : p.eyes;
    const mouth = p.talk > 0 ? ["smile", "o", "laugh", "line", "o", "smile"][Math.floor(clock * 11) % 6] : p.mouth, key = [p.pose, eyes, mouth, p.hat, p.pix | 0, p.square].join("|");
    if (p.key === key && p.cv) return p.cv;
    const c = p.cv || (p.cv = canvas(CW, CH)), x = c.getContext("2d"); p.key = key; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, CW, CH); x.translate(OX, OY);
    const b = IMG["p-" + p.pose] || IMG["p-down"]; if (b) x.drawImage(b, 0, 0, PW, PH);
    const e = IMG["eye-" + eyes]; if (e) x.drawImage(e, 114, 102); else if (p.hat !== "shades") strokeEyes(x, eyes);
    if (p.square && eyes === "open" && p.hat !== "shades") squares(x);
    const m = IMG["mouth-" + mouth]; if (m) x.drawImage(m, 190, 186);
    const h = HAT[p.hat], hi = IMG["hat-" + p.hat]; if (h && hi) { const hh = h[2] * hi.naturalHeight / hi.naturalWidth; x.save(); x.translate(h[0], h[1]); x.rotate(h[3]); x.drawImage(hi, -h[2] * h[4], -hh * h[5], h[2], hh); x.restore(); }
    if (p.pix > 0) { const n = p.pix | 0, q = p.pcv || (p.pcv = canvas(1, 1)), r = Math.max(4, Math.round(n * CH / CW)); q.width = n; q.height = r; const y = q.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(c, 0, 0, n, r); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, CW, CH); x.imageSmoothingEnabled = false; x.drawImage(q, 0, 0, CW, CH); x.imageSmoothingEnabled = true; }
    return c;
  }
  function stepProofy(p, dt) {
    p.blink -= dt; if (p.blink < 0) { p.blinkNow = !p.blinkNow; p.blink = p.blinkNow ? 0.1 : rnd(1.6, 4.6); }
    p.sqv += (-p.sq * 520 - p.sqv * 17) * dt; p.sq += p.sqv * dt; p.hurt = Math.max(0, p.hurt - dt); p.white = Math.max(0, p.white - dt * 4); p.glitch = Math.max(0, p.glitch - dt * 0.8); p.beat = Math.max(0, p.beat - dt * 5);
    const tx = p.x - (V.vw > 620 ? 210 : 158) * p.flip, ty = p.y - 108 + Math.sin(clock * 2.1) * 12; p.petx = lerp(p.petx, tx, 1 - Math.pow(0.02, dt)); p.pety = lerp(p.pety, ty, 1 - Math.pow(0.03, dt));
  }
  function drawProofy(p) {
    if (!p.show || p.a <= 0.01) return;
    const k = p.k, hov = p.hover * Math.sin(clock * 1.9 + p.x) * 7, y = p.y + hov, A = AURA[p.aura] || AURA.peach;
    if (p.ring) { g.globalCompositeOperation = "lighter"; spot(p.x, PAD, 240 * k / 0.72, A[0], 0.34 * p.a * W.padGlow, 40); spot(p.x, y + 10, 300 * k, A[0], (0.2 + p.beat * 0.2) * p.a); g.globalCompositeOperation = "source-over"; if (p.aura === "dots" || p.aura === "guard") { const z = 620 * k / 0.72; g.globalAlpha = p.a * (B.sim ? 0.5 : 0.94); g.drawImage(root.QDots.halo(clock, p.aura === "guard"), p.x - z / 2, y - 8 - z / 2, z, z); } g.globalAlpha = 1; }
    if (!p.bare) { g.globalAlpha = 0.32 * p.a * clamp(1 - (PAD - y - 150) / 500, 0.1, 1); g.fillStyle = "#05030a"; g.beginPath(); g.ellipse(p.x, PAD + 2, 105 * k / 0.72, 11, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
    const c = bodyOf(p), q = p.sq;
    const tk = p.talk > 0 ? Math.sin(clock * 17) * 0.02 : 0;
    g.save(); g.translate(p.x, y + PH * k * 0.5); g.rotate(p.rot + tk * 0.9); g.scale(k * p.sx * (1 - q * 0.75 - tk * 0.5) * p.flip, k * p.sy * (1 + q + tk)); g.globalAlpha = p.a;
    const dx = -CW / 2 - 1, dy = -CH + 6;
    if (p.glitch > 0 && Math.random() < 0.75) { const n = 7; for (let i = 0; i < n; i++) { const sy = CH * i / n, off = rnd(-1, 1) * 34 * p.glitch; g.drawImage(c, 0, sy, CW, CH / n + 1, dx + off, dy + sy, CW, CH / n + 1); } g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.4 * p.glitch * p.a; g.drawImage(c, dx + 14 * p.glitch, dy); g.globalCompositeOperation = "source-over"; }
    else g.drawImage(c, dx, dy);
    if (p.white > 0.02) { g.globalCompositeOperation = "lighter"; g.globalAlpha = Math.min(0.9, p.white) * p.a; g.drawImage(c, dx, dy); g.drawImage(c, dx, dy); g.globalCompositeOperation = "source-over"; }
    g.restore();
    if (p.pet && IMG["pet-" + p.pet]) pic("pet-" + p.pet, p.petx, p.pety, { bot: 84, lock: 62, q: 62 }[p.pet] || 70, Math.sin(clock * 2.6) * 0.1);
    if (p.zzz) { g.fillStyle = "#e6d8ff"; g.textAlign = "center"; for (let i = 0; i < 3; i++) { const u = (clock * 0.45 + i / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI); g.font = `800 ${18 + u * 26}px ${FD}`; g.fillText("z", p.x + 84 + u * 46 + Math.sin(u * 7) * 7, y - 120 - u * 100); } g.globalAlpha = 1; }
  }

  /* ---------------------------------------------------------------- wet ground: everybody is turned over in it, and nobody can lie to a puddle */
  const WET = 774; let mir = null, mx = null;
  function reflect(p, lie) {
    if (!p.show || p.a < 0.05 || W.day > 0.9) return; const k = p.k, w = 420, h = 400, q = 0.6; if (!mir) { mir = canvas(w, h); mx = mir.getContext("2d"); }
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, w, h); const z = 0.62;                                 // the picture in the mirror is a bit smaller than the original
    if (lie) { const i = IMG.mimic; if (!i) return; const iw = 470 * z, ih = iw * i.naturalHeight / i.naturalWidth, x = w / 2 - iw / 2, y = h - ih * 0.53; mx.save(); mx.beginPath(); mx.rect(0, 0, w, h); mx.clip(); mx.drawImage(i, x, y, iw, ih); mx.restore(); const old = g; g = mx; g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.beginPath(); g.ellipse(w / 2, y + ih * 0.402, iw * 0.2, ih * 0.094, 0, 0, TAU); g.clip(); face("grin", w / 2, y + ih * 0.402, iw * 0.36, ih * 0.16, 0.5 + 0.5 * Math.sin(clock * 3)); g.restore(); g = old; }
    else mx.drawImage(bodyOf(p), (w - CW * z) / 2, h - CH * z, CW * z, CH * z);
    const n = 44, bh = h / n, ks = k / z, feet = p.y + PH * k * 0.5 - 4, y0 = WET + (WET - Math.min(WET, feet)) * q, A = (lie ? 0.74 : 0.46) * p.a * (1 - W.day * 0.8) * (1 - W.frost * 0.5) * (1 - W.chop * 0.86);
    for (let i = 0; i < n; i++) { const u = i / n, dx = RM ? 0 : (Math.sin(i * 0.62 - clock * 3.2) * (1.5 + u * 5) + Math.sin(i * 1.7 + clock * 2.1) * 1.2) * (1 + W.chop * 7); g.globalAlpha = A * (1 - u * 0.72) * (0.86 + 0.14 * Math.sin(i * 0.9 - clock * 4)); g.drawImage(mir, 0, h - (i + 1) * bh, w, bh, p.x - w * ks / 2 + dx, y0 + i * bh * ks * q, w * ks, bh * ks * q + 0.6); }
    g.globalAlpha = 1;
  }

  /* ---------------------------------------------------------------- the rest of the cast */
  const A = {
    proofy: mkProofy({ show: true }), fake: mkProofy({ x: 120, ring: false }),
    mimic: { show: false, x: 0, y: 330, h: 400, rot: 0, face: "grin", talk: 0, a: 1, hl: "open", hr: "open", hlx: 0, hly: 0, hrx: 0, hry: 0 },
    q: { show: false, y: -760, state: "open", look: 0, looky: 0, hit: 0, talk: 0, hp: 1, bar: 0, beam: 0, rot: 0 },
    mask: { show: false, x: 96, y: 760 }
  };
  const PEOPLE = [["rose", -176, 748], ["leo", 182, 750], ["max", -322, 734], ["kira", 326, 734]].map(([id, x, y], i) => ({ id, x, y, mood: "happy", jump: 0, talk: 0, ph: i * 1.7, a: 1 }));
  function drawPeople() {
    for (const p of PEOPLE) {
      if (p.a <= 0.01) continue;
      const j = Math.abs(Math.sin(clock * (p.mood === "scared" ? 13 : 2.2) + p.ph)) * (p.mood === "scared" ? 3 : 4) + (p.jump > 0 ? Math.abs(Math.sin(clock * 9 + p.ph)) * 26 * Math.min(1, p.jump) : 0), tk = p.talk > 0 ? Math.sin(clock * 18) * 0.03 : 0, i = IMG[`who-${p.id}-${p.mood}`]; if (!i) continue;
      g.globalAlpha = 0.3 * p.a; g.fillStyle = "#05030a"; g.beginPath(); g.ellipse(p.x, p.y, 40 - j * 0.5, 6, 0, 0, TAU); g.fill(); g.globalAlpha = p.a;
      const w = 178, h = w * i.naturalHeight / i.naturalWidth; g.save(); g.translate(p.x + (p.mood === "scared" ? Math.sin(clock * 40 + p.ph) * 1.4 : 0), p.y - j); g.rotate(Math.sin(clock * 1.7 + p.ph) * 0.02 + tk); g.scale(1, 1 + tk); g.drawImage(i, -w / 2, -h * 0.865, w, h); g.restore(); g.globalAlpha = 1;
    }
  }
  function drawMimic(m) {
    if (!m.show || m.a <= 0.01) return; const i = IMG.mimic; if (!i) return;
    const y = m.y + Math.sin(clock * 1.5) * 10, h = m.h, w = h * i.naturalWidth / i.naturalHeight;
    g.save(); g.globalAlpha = m.a; g.translate(m.x, y); g.rotate(m.rot + Math.sin(clock * 1.1) * 0.03);
    spot(0, 0, h * 0.62, "#ff2d8a", 0.2); g.globalAlpha = m.a;
    g.drawImage(i, -w / 2, -h / 2, w, h); g.save(); g.beginPath(); g.ellipse(0, -h * 0.098, w * 0.2, h * 0.094, 0, 0, TAU); g.clip(); face(m.face, 0, -h * 0.098, w * 0.36, h * 0.16, m.talk); g.restore();
    const hw = h * 0.21, b = Math.sin(clock * 2.3) * 8, b2 = Math.sin(clock * 2.3 + 1.4) * 8;
    g.save(); g.scale(-1, 1); pic("mimic-hand-" + m.hl, w * 0.6 + m.hlx, h * 0.1 + b + m.hly, hw, 0.25); g.restore(); pic("mimic-hand-" + m.hr, w * 0.6 + m.hrx, h * 0.1 + b2 + m.hry, hw, 0.25); g.restore();
  }
  function drawQ(q, dt) {
    if (!q.show) return; const i = IMG["q-" + q.state] || IMG["q-open"]; if (!i) return;
    q.hit = Math.max(0, q.hit - dt * 3); const h = 640, w = h * i.naturalWidth / i.naturalHeight, x = Math.sin(clock * 0.8) * 5 + (q.hit > 0 ? Math.sin(clock * 60) * 9 * q.hit : 0), y = q.y + Math.sin(clock * 1.1) * 5, ey = y + h * 0.752;
    g.save(); g.translate(x, y); g.rotate(q.rot + Math.sin(clock * 0.7) * 0.012);
    if (q.state !== "off") { g.globalCompositeOperation = "lighter"; spot(0, h * 0.62, 330, "#3a9dff", 0.28); g.globalCompositeOperation = "source-over"; }
    g.drawImage(i, -w / 2, 0, w, h);
    if (q.hit > 0.02) { g.globalCompositeOperation = "lighter"; g.globalAlpha = q.hit * 0.8; g.drawImage(i, -w / 2, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    g.restore();
    if (q.state !== "off") {                                            // the eye
      const open = q.state === "half" ? 0.5 : 1, r = 43, lx = x + q.look * 13, ly = ey + q.looky * 9, c = q.beam > 0.75 ? "#ff5a7d" : "#6fe6ff"; g.save(); g.beginPath(); g.ellipse(x, ey, r, r * open * 0.86, 0, 0, TAU); g.clip();
      spot(lx, ly, 60, c, 0.9); g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.arc(lx, ly, 22 - q.beam * 5, 0, TAU); g.stroke(); g.fillStyle = "#e9fbff"; g.beginPath(); g.arc(lx, ly, 8 + q.beam * 6 + (q.talk > 0 ? Math.sin(clock * 24) * 3 : 0), 0, TAU); g.fill(); g.restore();
      if (q.beam > 0) { g.globalCompositeOperation = "lighter"; spot(x, ey, 60 + q.beam * 90, c, q.beam * 0.6); g.globalCompositeOperation = "source-over"; }
    }
  }

  /* ---------------------------------------------------------------- effects */
  let parts = [], pops = [], rings = [], lines = 0;
  const MAXP = RM ? 90 : 340;
  function part(o) { if (parts.length < MAXP) parts.push(Object.assign({ vx: 0, vy: 0, g: 0, l: 1, d: 1.4, r: 6, rot: 0, vr: 0, k: "spark", c: "#ffd9ac", drag: 0.985 }, o)); }
  function burst(x, y, n, o) { o = o || {}; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(o.v0 || 60, o.v1 || 420); part(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(3, 9), vr: rnd(-8, 8), d: rnd(1, 2.4) }, o, o.cs ? { c: o.cs[i % o.cs.length] } : 0)); } }
  function shock(x, y, o) { rings.push(Object.assign({ x, y, r: 60, v: 1500, l: 1, d: 2.2, w: 26, c: "#ffd9ac" }, o)); }
  function pop(text, x, y, o) { pops.push(Object.assign({ text, x, y, vy: -90, l: 1, d: 1.1, size: 26, c: "#fff", s: 1, rot: 0, born: clock }, o)); if (pops.length > 26) pops.shift(); }
  const CONF = ["#ffe2c2", "#f39a5c", "#ee7e42", "#b54fa6", "#9b7bff", "#7ddca6", "#ffffff"];
  const confetti = (x, y, n) => burst(x, y, RM ? Math.min(n, 24) : n, { k: "conf", cs: CONF, v0: 160, v1: 760, g: 640, d: 0.5, drag: 0.97, r: rnd(5, 10) });
  function star(x, r, n) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * 0.42 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); }
  function stepFx(dt) {
    for (const p of parts) { p.vy += p.g * dt; const f = Math.pow(p.drag, dt * 60); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.l -= p.d * dt; if (p.to) { const k = 1 - Math.max(0, p.l); p.x = lerp(p.x, p.to[0], k * k * 0.28); p.y = lerp(p.y, p.to[1], k * k * 0.28); } }
    parts = parts.filter(p => p.l > 0); rings.forEach(r => { r.r += r.v * dt; r.l -= r.d * dt; }); rings = rings.filter(r => r.l > 0); pops.forEach(p => { p.y += p.vy * dt; p.vy *= Math.pow(0.05, dt); p.l -= p.d * dt; }); pops = pops.filter(p => p.l > 0); lines = Math.max(0, lines - dt * 2.6);
  }
  function drawFx() {
    g.globalCompositeOperation = "lighter";
    for (const r of rings) { g.globalAlpha = clamp(r.l, 0, 1) * 0.85; g.strokeStyle = r.c; g.lineWidth = r.w * r.l + 1; g.beginPath(); if (r.flat) g.ellipse(r.x, r.y, r.r, r.r * r.flat, 0, 0, TAU); else g.arc(r.x, r.y, r.r, 0, TAU); g.stroke(); }
    for (const p of parts) if (p.k === "spark") { g.globalAlpha = clamp(p.l, 0, 1); const r = p.r * 2.6; g.drawImage(glow(p.c), p.x - r, p.y - r, r * 2, r * 2); }
    g.globalCompositeOperation = "source-over";
    for (const p of parts) {
      if (p.k === "spark") continue; g.globalAlpha = clamp(p.l * 1.6, 0, 1); g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c;
      if (p.k === "img") { const i = IMG[p.img]; if (i) { const q = p.r * 2, qh = q * i.naturalHeight / i.naturalWidth; g.drawImage(i, -q / 2, -qh / 2, q, qh); } }
      else if (p.k === "tx") { const i = IMG.tx; if (i) g.drawImage(i, -p.r, -p.r, p.r * 2, p.r * 2); else g.fillRect(-p.r / 2, -p.r / 2, p.r, p.r); }
      else if (p.k === "star") { star(g, p.r, 5); g.fill(); } else if (p.k === "px") g.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
      else if (p.k === "petal") { g.beginPath(); g.ellipse(0, 0, p.r * 1.3, p.r * 0.7, 0, 0, TAU); g.fill(); } else if (p.k === "heart") { const s = p.r / 8; g.scale(s, s); g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-12, -3, -6, -11, 0, -5); g.bezierCurveTo(6, -11, 12, -3, 0, 6); g.fill(); }
      else if (p.k === "snow") { g.beginPath(); g.arc(0, 0, p.r * 0.5, 0, TAU); g.fill(); } else g.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
      g.restore();
    }
    g.textAlign = "center"; g.lineJoin = "round";
    for (const p of pops) {
      const age = clock - p.born, s = p.s * (age < 0.14 ? 0.4 + E.back(age / 0.14) * 0.6 : 1); g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(s, s); g.globalAlpha = clamp(p.l * 2.2, 0, 1); g.font = `800 ${p.size}px ${FD}`;
      if (p.size > 20) { g.strokeStyle = "rgba(12,6,24,.85)"; g.lineWidth = p.size * 0.2; g.strokeText(p.text, 0, 0); } g.fillStyle = p.c; g.fillText(p.text, 0, 0); g.restore();
    }
    g.globalAlpha = 1;
    if (lines > 0.01 && !RM) { g.save(); g.translate(PX, PY); g.globalAlpha = lines * 0.55; g.fillStyle = "#fff4e2"; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + Math.sin(i * 7.3) * 0.12, r0 = 330 + (i * 37 % 120) + (1 - lines) * 260, w = 0.012 + (i % 3) * 0.006; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a - w) * 1300, Math.sin(a - w) * 1300); g.lineTo(Math.cos(a + w) * 1300, Math.sin(a + w) * 1300); g.fill(); } g.restore(); g.globalAlpha = 1; }
  }

  /* ---------------------------------------------------------------- the fight: bots, the batch ring, the closing waves */
  const B = { sim: null, pts: {}, aim: 0, batchShow: 0, goal: 40, fog: 0, hideRing: false, off: false };       // off: the fight holds its breath
  const LY = [170, 320, 475, 640], GY = [300, 690];
  function foeAt(f, t) {                                                 // where a bot is drawn now
    const p = clamp((t - f.born) / f.life, 0, 1), ex = V.vw / 2 + 80;
    if (f.type === "gift" || f.type === "gold") { const d = f.lane % 2 ? -1 : 1, y0 = GY[f.lane >> 1]; return { x: lerp(-ex * d, ex * d, p), y: y0 - Math.sin(p * Math.PI) * (f.type === "gold" ? 70 : 34) * (f.lane >> 1 ? -0.4 : 1) + Math.sin(t * 0.07 + f.id) * 8, p }; }
    const side = f.lane < 4 ? -1 : 1, y0 = LY[f.lane % 4], e = f.type === "dart" ? p * p * 0.6 + p * 0.4 : p, tx = side * 92, ty = PY - 20 + (f.lane % 4 - 1.5) * 26;
    return { x: lerp(side * Math.min(ex, 560), tx, e), y: lerp(y0, ty, e) + Math.sin(t * 0.09 + f.id * 2) * 15 * (1 - e), p, side };
  }
  function drawFoes(s, t) {
    for (const f of s.foes) {
      const q = foeAt(f, t); B.pts[f.id] = q; const near = q.p > 0.78 && f.type !== "gift" && f.type !== "gold", jx = near ? Math.sin(clock * 70) * 3 : 0;
      let a = B.fog ? clamp((q.p - 0.3) / 0.25, 0.1, 1) : 1; g.globalAlpha = a;
      if (f.type === "gold") { g.globalCompositeOperation = "lighter"; spot(q.x, q.y, 74, "#ffc53d", 0.75); g.globalCompositeOperation = "source-over"; pic("tx", q.x, q.y, 62, clock * 2.4); for (let i = 0; i < 2; i++) if (Math.random() < 0.3) part({ x: q.x, y: q.y, c: "#ffd76a", r: rnd(2, 5), vy: rnd(-20, 40), d: 2 }); }
      else if (f.type === "gift") pic("gift", q.x, q.y, 92, Math.sin(clock * 3 + f.id) * 0.12, 0.5, 0.5, a);
      else {
        const w = f.type === "tank" ? 128 : f.type === "dart" ? 104 : 102; if (near) { g.globalCompositeOperation = "lighter"; spot(q.x, q.y, 76, "#ff2d63", 0.5 * a); g.globalCompositeOperation = "source-over"; }
        g.save(); g.translate(q.x + jx, q.y); if (f.type === "dart") { const ang = Math.atan2(PY - q.y, -q.x); g.rotate(ang); if (q.side > 0) g.scale(1, -1); } else g.rotate(Math.sin(clock * 4 + f.id) * 0.09); g.globalAlpha = a;
        const im = IMG[f.type]; if (im) { const h = w * im.naturalHeight / im.naturalWidth; g.drawImage(im, -w / 2, -h / 2, w, h); }
        if (f.type === "bot") { const ex = -q.side * 6, ey = 3 + Math.sin(clock * 2 + f.id) * 2; spot(ex, ey, 17, "#ff2d8a", a); g.fillStyle = "#ffe0ef"; g.beginPath(); g.arc(ex, ey, near ? 5 : 3.6, 0, TAU); g.fill(); }
        else if (f.type === "tank") { const ex = Math.sin(clock * 3 + f.id) * 22; spot(ex, 0, 18, "#ff2d8a", a); g.fillStyle = "#ffe0ef"; g.fillRect(ex - 7, -2.5, 14, 5); }
        else { spot(18, -5, 13, "#ff2d8a", a); }
        g.restore(); if (f.type === "dart" && Math.random() < 0.6) part({ x: q.x + q.side * 42, y: q.y, vx: q.side * 130, c: "#ff5aa8", r: rnd(3, 7), d: 3 });
        if (f.type === "tank") for (let i = 0; i < f.hp; i++) { g.fillStyle = "#ff4f9e"; rr(q.x - 22 + i * 16, q.y - 66, 12, 6, 3); g.fill(); }
      }
      g.globalAlpha = 1;
    }
  }
  function waveU(h, t) { const u = clamp((t - h.a) / (h.b - h.a), 0, 1); if (h.kind !== "feint") return u; return u < 0.42 ? u / 0.42 * 0.74 : u < 0.8 ? 0.74 + (u - 0.42) / 0.38 * 0.05 : 0.79 + Math.pow((u - 0.8) / 0.2, 1.6) * 0.21; }
  function drawRing(s, t) {
    if (B.hideRing) return;
    const lit = s.batch > 0; B.batchShow = lerp(B.batchShow, s.batch, 0.25); while (s.batch > B.goal * 0.98) B.goal = Math.round(B.goal * 1.9); if (s.batch < 1 && B.batchShow < 2) B.goal = 40 + (s.power - 1) * 25 + s.q * 20;
    const f = clamp(B.batchShow / B.goal, 0, 1), hot = clamp(B.batchShow / 160, 0, 1);
    g.lineCap = "round"; g.globalAlpha = 0.5; g.strokeStyle = "rgba(20,10,40,.75)"; g.lineWidth = 17; g.beginPath(); g.arc(PX, PY, RING, 0, TAU); g.stroke(); g.globalAlpha = 0.34; g.strokeStyle = "#cdb8ff"; g.lineWidth = 2; g.beginPath(); g.arc(PX, PY, RING, 0, TAU); g.stroke(); g.globalAlpha = 1;
    if (f > 0.004) { const c = hot < 0.5 ? mix([167, 120, 255], [255, 150, 92], hot * 2) : mix([255, 150, 92], [255, 240, 210], (hot - 0.5) * 2), a0 = -Math.PI / 2; g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.28; g.strokeStyle = c; g.lineWidth = 30; g.beginPath(); g.arc(PX, PY, RING, a0, a0 + TAU * f); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.lineWidth = 12; g.beginPath(); g.arc(PX, PY, RING, a0, a0 + TAU * f); g.stroke(); }
    const q = s.plan.quarters[s.q]; if (!q || s.phase !== "play") return; let beam = 0;
    for (let i = s.hitI; i < Math.min(q.hits.length, s.hitI + 2); i++) {
      const h = q.hits[i]; if (t < h.a || (h.blocked && t < h.b - 2)) { if (t < h.a) continue; }
      if (h.blocked) continue;
      const u = waveU(h, t), r = RING + (1 - u) * 400, left = h.b - t, win = R.K.PERFECT * s.m.window, hotW = left <= win + 1, warm = left <= R.K.GOOD, c = hotW ? "#ffffff" : warm ? "#ffb072" : "#73e4ff"; if (i === s.hitI) beam = u;
      g.globalCompositeOperation = "lighter"; g.globalAlpha = hotW ? 0.6 : 0.14 + u * 0.3; g.strokeStyle = c; g.lineWidth = hotW ? 40 : 26; g.beginPath(); g.arc(PX, PY, r, 0, TAU); g.stroke(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 0.5 + u * 0.5; g.lineWidth = hotW ? 11 : 4 + u * 4; g.beginPath(); g.arc(PX, PY, r, 0, TAU); g.stroke();
      g.globalAlpha = 0.85; for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8 + clock * 0.25, r1 = r + 12; g.fillStyle = c; g.beginPath(); g.moveTo(PX + Math.cos(a) * (r - 13), PY + Math.sin(a) * (r - 13)); g.lineTo(PX + Math.cos(a - 0.05) * r1, PY + Math.sin(a - 0.05) * r1); g.lineTo(PX + Math.cos(a + 0.05) * r1, PY + Math.sin(a + 0.05) * r1); g.fill(); }
      g.globalAlpha = 1;
    }
    A.q.beam = A.q.show && A.q.state !== "off" ? beam : 0;
    if (s.m.shield) { const r = s.t >= s.m.shieldAt; g.globalAlpha = r ? 0.5 + Math.sin(clock * 3) * 0.12 : 0.12; g.strokeStyle = "#ffd9ac"; g.lineWidth = 3; g.setLineDash([16, 12]); g.lineDashOffset = -clock * 30; g.beginPath(); g.arc(PX, PY, RING - 22, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    if (s.m.cloak > 1) { spot(PX, PY, 210, "#7a5cff", 0.16 + 0.05 * Math.sin(clock * 2)); }
  }
  function foeUnder(x, y) {                                              // which bot is under the finger
    const s = B.sim; if (!s) return 0; let best = 0, bd = 1e9; const min = 30 * V.dpr / V.s;
    for (const f of s.foes) { const q = foeAt(f, s.t), d = Math.hypot(q.x - x, q.y - y), r = f.type === "gift" ? 46 : f.type === "gold" ? Math.max(66, min) : f.type === "tank" ? Math.max(76, min) : Math.max(64, min); if (d < r && d < bd && (!B.fog || q.p > 0.32)) { bd = d; best = f.id; } }
    return best;
  }

  /* ---------------------------------------------------------------- teleport tunnel */
  function tunnel(dt) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#0a0414"; g.fillRect(0, 0, V.W, V.H); g.setTransform(V.s, 0, 0, V.s, V.W / 2, V.H / 2); g.globalCompositeOperation = "lighter"; const cols = ["#80297a", "#ee7e42", "#6a43ff", "#ffb072"];
    for (let i = 0; i < 15; i++) { const u = ((i / 15 + clock * 0.75) % 1), r = Math.pow(u, 2.6) * 1150 + 6; g.globalAlpha = Math.min(1, u * 1.5) * 0.75; g.strokeStyle = cols[i % 4]; g.lineWidth = 3 + u * 42; g.beginPath(); for (let k = 0; k <= 8; k++) { const a = k / 8 * TAU + clock * 0.6 + u * 1.4; g.lineTo(Math.sin(clock * 1.3 + u * 2) * 60 * (1 - u) + Math.cos(a) * r, Math.cos(clock + u * 2) * 50 * (1 - u) + Math.sin(a) * r); } g.stroke(); }
    if (!RM) for (let i = 0; i < 46; i++) { const a = i * 2.399, u = ((i * 0.618 + clock * 1.5) % 1), r = u * u * 1000 + 30; g.globalAlpha = u; g.strokeStyle = i % 3 ? "#ffe2c2" : "#c9b4ff"; g.lineWidth = 1 + u * 4; g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * (r + 30 + u * 160), Math.sin(a) * (r + 30 + u * 160)); g.stroke(); }
    g.globalAlpha = 1; spot(0, 0, 260, "#fff0d8", 0.9); g.globalCompositeOperation = "source-over";
  }

  // places and people of other episodes: name -> function (g, dt, fight, t). They draw with the same brush
  const SCENES = {}, brush = { view, spot, pic, rr, wrap, glow, canvas, frost, reflect, proofy: drawProofy, mimic: drawMimic, q: drawQ, fx: drawFx, ring: drawRing, foes: drawFoes, stepQ: () => {}, FD, FM, E, mix };

  /* ---------------------------------------------------------------- one frame */
  function frame(dtReal) {
    if (slowT > 0) { slowT -= dtReal; if (slowT <= 0) slow = 1; }
    const dt = dtReal * slow; clock += dt; stepTweens(dtReal); hand(); trauma = Math.max(0, trauma - dtReal * 1.7); flash = Math.max(0, flash - dtReal * 3.4); stepFx(dt); stepProofy(A.proofy, dt); stepProofy(A.fake, dt); PEOPLE.forEach(p => { p.jump = Math.max(0, p.jump - dt); });
    const s = B.sim, t = s ? s.t + (B.lead || 0) : 0;
    const own = SCENES[W.scene];
    if (own) own(g, dt, s, t); else if (W.scene === "title") { root.QDots.draw(g, dt); view(1); drawProofy(A.proofy); drawProofy(A.fake); drawFx(); }
    else if (W.scene === "tunnel") { tunnel(dt); view(1); drawProofy(A.proofy); drawFx(); }
    else if (W.scene === "bunker") {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#0c0718"; g.fillRect(0, 0, V.W, V.H); view(1); if (IMG.bunker) g.drawImage(IMG.bunker, -1000, 0, 2000, 1000); g.fillStyle = "#150b26"; g.fillRect(-1200, 998, 2400, 400);
      const k = W.charge; g.globalCompositeOperation = "lighter"; if (W.alarm > 0) { const p = 0.5 + 0.5 * Math.sin(clock * 6); spot(-290, 138, 260, "#ff2a48", W.alarm * p * 0.7); spot(290, 138, 260, "#ff2a48", W.alarm * p * 0.7); g.globalAlpha = W.alarm * 0.1 * p; g.fillStyle = "#ff2a48"; g.fillRect(-1000, 0, 2000, 1000); g.globalAlpha = 1; }
      if (k > 0) { spot(0, PAD, 220 + k * 240, "#ffb072", 0.3 + k * 0.6, 40 + k * 60); for (let i = 0; i < 5; i++) { const u = (clock * (0.5 + k) + i / 5) % 1; g.globalAlpha = (1 - u) * k * 0.8; g.strokeStyle = "#ffd9ac"; g.lineWidth = 5; g.beginPath(); g.ellipse(0, PAD - u * 420, 195 - u * 30, 18, 0, 0, TAU); g.stroke(); } g.globalAlpha = k * 0.35; const gr = g.createLinearGradient(0, PAD, 0, 80); gr.addColorStop(0, "#ffcf9a"); gr.addColorStop(1, "rgba(255,180,120,0)"); g.fillStyle = gr; g.fillRect(-190, 80, 380, PAD - 80); g.globalAlpha = 1; }
      g.globalCompositeOperation = "source-over"; if (W.holo > 0) hologram(); drawProofy(A.proofy); drawFx();
    } else if (W.scene === "city") {
      sky(); pair("city-far", "city-far-dawn", 0.82); pair("city-mid", "city-mid-dawn", 1); g.fillStyle = mix([40, 22, 78], [186, 130, 176], W.day); g.fillRect(-1200, 997, 2400, 600); drawScreen(dt);
      if (W.dark > 0) { g.globalAlpha = W.dark * 0.6; g.fillStyle = "#05020c"; g.fillRect(-1100, -100, 2200, 1200); g.globalAlpha = 1; if (W.screen.mode === "mimic" || W.screen.mode === "old") { drawScreen(0); g.globalCompositeOperation = "lighter"; spot(0, 212, 420, "#ff2d8a", W.dark * 0.35); g.globalCompositeOperation = "source-over"; } }
      reflect(A.proofy, false); reflect(A.fake, true); if (W.people) drawPeople(); if (A.old && A.old.show) SCENES.old(g, dt); drawMimicBack(); drawQ(A.q, dt); if (A.mask.show) drawMask();
      if (s && !B.off) drawRing(s, t); drawProofy(A.proofy); drawProofy(A.fake); if (s && !B.off) drawFoes(s, t); if (!A.mimic.back) drawMimic(A.mimic); drawFx();
      if (W.fog > 0) { g.globalAlpha = W.fog * 0.5; for (let i = 0; i < 5; i++) { const x = ((i * 430 + clock * (14 + i * 5)) % 2200) - 1100; g.drawImage(cloud, x, 330 + i * 70, 820, 300); } g.globalAlpha = 1; }
      if (W.frost > 0) frost();
    } else { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#050309"; g.fillRect(0, 0, V.W, V.H); view(1); if (W.old) { g.globalAlpha = W.old; pixelFace(0, 470, 300, W.oldTalk); g.globalAlpha = 1; } drawFx(); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (W.scene !== "black" && W.scene !== "title") { const v = cache.vig && cache.vigW === V.W && cache.vigH === V.H ? cache.vig : (cache.vigW = V.W, cache.vigH = V.H, cache.vig = (() => { const q = g.createRadialGradient(V.W / 2, V.H * 0.5, Math.min(V.W, V.H) * 0.42, V.W / 2, V.H * 0.5, Math.hypot(V.W, V.H) * 0.56); q.addColorStop(0, "rgba(6,3,14,0)"); q.addColorStop(1, "rgba(6,3,14,.62)"); return q; })()); g.fillStyle = v; g.globalAlpha = 1 - W.day * 0.65; g.fillRect(0, 0, V.W, V.H); g.globalAlpha = 1; }
    if (W.iris < 0.999) iris();
    if (flash > 0.01) { g.globalAlpha = Math.min(1, flash); g.fillStyle = flashCol; g.fillRect(0, 0, V.W, V.H); g.globalAlpha = 1; }
    root.QDots.drawFlash(g, dtReal);
  }
  function drawMimicBack() { if (A.mimic.back) drawMimic(A.mimic); }
  function drawMask() { const m = A.mask, i = IMG.mimic; if (!i) return; g.save(); g.translate(m.x, m.y); g.rotate(1.25); const w = 150, h = w * i.naturalHeight / i.naturalWidth; g.beginPath(); g.rect(-w / 2, -h / 2, w, h * 0.53); g.clip(); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); if (m.on > 0) { g.save(); g.translate(m.x + 18, m.y + 4); g.rotate(1.25); g.globalAlpha = m.on; g.beginPath(); g.ellipse(0, 0, 29, 18, 0, 0, TAU); g.clip(); g.rotate(-1.25); pixelFace(0, 2, 44, m.talk); g.restore(); } }
  const SHOTS = [[0, 600, 780], [-322, 634, 232], [-168, 650, 232]];                          // the live picture: the square, Max with his coffee, Rose with her phone
  function hologram() {                                                  // the alarm over the vault door, then a live picture from the city. It opens and closes like an old television
    const on = W.holo, a = Math.min(1, on * 1.6), y = 262; g.save(); g.translate(0, y * (1 - on)); g.scale(1, Math.max(0.015, on)); g.globalCompositeOperation = "lighter"; g.globalAlpha = a * 0.16; g.fillStyle = "#ff4f6f"; g.beginPath(); g.moveTo(-40, PAD - 10); g.lineTo(-196, y + 92); g.lineTo(196, y + 92); g.lineTo(40, PAD - 10); g.fill(); g.globalCompositeOperation = "source-over";
    g.globalAlpha = a * (0.88 + 0.12 * Math.sin(clock * 23)); g.fillStyle = "rgba(34,6,26,.86)"; rr(-200, y - 92, 400, 184, 16); g.fill(); g.strokeStyle = "#ff5a78"; g.lineWidth = 2.5; g.stroke();
    if (W.feed > 0.5) {
      const [cx, cy, w] = SHOTS[W.cut | 0] || SHOTS[0], k = 384 / (w * (1 - 0.05 * Math.sin(clock * 0.9))); g.save(); rr(-192, y - 84, 384, 168, 11); g.clip(); g.translate(0, y); g.scale(k, k); g.translate(-cx, -cy); g.fillStyle = "#1c0f38"; g.fillRect(-1000, 0, 2000, 1000);
      if (IMG["city-far"]) g.drawImage(IMG["city-far"], -1000, 0, 2000, 1000); if (IMG["city-mid"]) g.drawImage(IMG["city-mid"], -1000, 0, 2000, 1000); drawPeople(); g.restore();
      g.save(); rr(-192, y - 84, 384, 168, 11); g.clip(); g.globalAlpha = a * 0.16; g.fillStyle = "#ff4f7a"; g.fillRect(-192, y - 84, 384, 168); g.globalAlpha = a * 0.22; g.fillStyle = "#000"; for (let i = 0; i < 168; i += 4) g.fillRect(-192, y - 84 + i, 384, 1.4);
      g.globalAlpha = a * 0.5; for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(255,190,210,.5)"; g.fillRect(-192, y - 84 + ((clock * 70 + i * 47) % 168), 384, 1 + Math.random() * 2); } g.restore();
      g.globalAlpha = a; g.fillStyle = "#ff3d5e"; rr(-182, y - 74, 78, 24, 6); g.fill(); g.fillStyle = "#fff"; g.textAlign = "left"; g.font = `800 14px ${FD}`; g.fillText(T.T("live"), -164, y - 57, 56); if (clock % 1 < 0.6) { g.beginPath(); g.arc(-172, y - 62, 3.6, 0, TAU); g.fill(); } g.globalAlpha = 1; g.restore(); return;
    }
    g.strokeStyle = "rgba(255,120,140,.8)"; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const u = (clock * 0.6 + i / 3) % 1; g.globalAlpha = a * (1 - u); g.beginPath(); g.arc(-134, y, 8 + u * 52, 0, TAU); g.stroke(); } g.globalAlpha = a; g.fillStyle = "#ff7a92"; g.beginPath(); g.arc(-134, y, 7, 0, TAU); g.fill();
    g.textAlign = "left"; g.fillStyle = "#ffd9dd"; g.font = `800 25px ${FD}`; wrap(T.T("alarm"), 238).forEach((l, i, all) => g.fillText(l, -62, y - (all.length - 1) * 14 - 4 + i * 28)); g.font = `500 13px ${FM}`; g.fillStyle = "#ff9aab"; wrap(T.T("alarm2"), 240).forEach((l, i) => g.fillText(l, -62, y + 40 + i * 18)); g.globalAlpha = 1; g.restore();
  }
  function iris() {                                                      // the closing circle of old cartoons
    const c = toScreen(W.irisX, W.irisY), x = c.x * V.dpr, y = c.y * V.dpr, far = Math.hypot(Math.max(x, V.W - x), Math.max(y, V.H - y)), r = far * W.iris; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#050309"; g.beginPath(); g.rect(0, 0, V.W, V.H); if (r > 0.5) g.arc(x, y, r, 0, TAU, true); g.fill("evenodd");
    if (r > 0.5) { g.strokeStyle = "#ff9a5c"; g.globalAlpha = 0.8 * (1 - W.iris); g.lineWidth = 5 * V.dpr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  }
  function wrap(s, w) { const o = []; let l = ""; s.split(" ").forEach(x => { const t = l ? l + " " + x : x; if (g.measureText(t).width > w && l) { o.push(l); l = x; } else l = t; }); o.push(l); return o; }
  function frost() {
    if (!cache.frost) { const c = canvas(512, 512), x = c.getContext("2d"), q = x.createRadialGradient(256, 256, 150, 256, 256, 372); q.addColorStop(0, "rgba(200,240,255,0)"); q.addColorStop(1, "rgba(206,242,255,.92)"); x.fillStyle = q; x.fillRect(0, 0, 512, 512); let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647; x.strokeStyle = "rgba(255,255,255,.75)"; const br = (a, b, an, l, d) => { if (d > 3 || l < 5) return; const ex = a + Math.cos(an) * l, ey = b + Math.sin(an) * l; x.lineWidth = 2.6 - d * 0.6; x.beginPath(); x.moveTo(a, b); x.lineTo(ex, ey); x.stroke(); br(ex, ey, an, l * 0.66, d + 1); br(a + Math.cos(an) * l * 0.6, b + Math.sin(an) * l * 0.6, an + 0.9, l * 0.5, d + 1); br(a + Math.cos(an) * l * 0.6, b + Math.sin(an) * l * 0.6, an - 0.9, l * 0.5, d + 1); }; for (let i = 0; i < 40; i++) { const e = r() * 4 | 0, p = r() * 512, o = [[p, 0, Math.PI / 2], [p, 512, -Math.PI / 2], [0, p, 0], [512, p, Math.PI]][e]; br(o[0], o[1], o[2] + (r() - 0.5) * 0.9, 24 + r() * 40, 0); } cache.frost = c; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = W.frost; g.drawImage(cache.frost, 0, 0, V.W, V.H); g.globalAlpha = 1; view(1);
  }

  root.QStage = {
    IMG, img, load, TITLE, FIRST, REST, LATER, V, cam, resize, frame, toWorld, toScreen, tween, goal, halt, moving, settle, W, A, PEOPLE, B, AURA, RM, PAD, PX, PY, RING, foeAt, foeUnder, waveU, bodyOf,
    shake, flash: flashNow, slowmo, burst, part, shock, pop, confetti, speed: v => { lines = Math.max(lines, v); }, clearFx() { parts = []; pops = []; rings = []; lines = 0; }, pixelFace, face, rnd, clamp, lerp, SCENES, brush, OLD, get clock() { return clock; }, get slow() { return slow; },
    people(m) { PEOPLE.forEach(p => { p.mood = m; }); }, cheer(t) { PEOPLE.forEach(p => { p.mood = "happy"; p.jump = t; }); }
  };
})(window);
