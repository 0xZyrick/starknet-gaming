/* The winter tree: the picture. A night square under snow, a tree that bends when it is shaken, a lamp for every greeting,
 * glass balls with people inside, a box with seven locks, Proofy in a red hat, and somebody with two bright eyes.
 * Everything is drawn on one canvas in the units of the square: 2200 x 1100, the pot of the tree stands at (1100, 912).
 */
(function (root) {
  "use strict";
  const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2), out = k => 1 - Math.pow(1 - cl(k), 3);
  const TX = 1100, TY = 912, TH = 768, TW = TH * .7535, IMG = {}, COL = ["#ffd08a", "#ff5fa2", "#8fe9ff", "#a98bff", "#7dffb8", "#ff9a5c"], rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rnd = Math.random;
  let cv, c, W = 0, H = 0, D = 1, cam = { z: 1, x: 0, y: 0, b: 1 }, area = null, t = 0, last = 0, run = false, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- what is known */
  const st = { n: 0, shown: 0, locks: 0, locksAll: 7, open: 0, balls: [], me: "", end: 0, heat: 0, dawn: 0 };
  const sw = { a: 0, v: 0, side: 1 }, p = { hat: 0, hop: 0, talk: 0, mouth: 0, mood: "", until: 0, look: [0, 0], bury: -9, blink: 2, wink: -9 }, box = { hit: -9, knocks: [], jump: 0, eyes: -9 }, eyes = { at: -99, long: 0 };
  let flakes = [], bits = [], things = [], shown = [], swapAt = 0, flash = 0, zoom = null, soundOf = () => 0;

  /* ---------------------------------------------------------------- pictures */
  const A = "../assets/qday/", T = A + "tree/";
  const load = m => Promise.all(Object.entries(m).map(([k, u]) => new Promise(r => { const i = new Image(); i.decoding = "async"; i.onload = () => { IMG[k] = i; r(); }; i.onerror = () => r(); i.src = u; })));
  const glowOf = h => { const q = document.createElement("canvas"); q.width = q.height = 96; const s = q.getContext("2d"), [r, g, b] = rgb(h), k = s.createRadialGradient(48, 48, 0, 48, 48, 48); k.addColorStop(0, "rgba(255,255,255,1)"); k.addColorStop(.1, "rgba(255,255,255,.95)"); k.addColorStop(.19, `rgba(${r},${g},${b},.85)`); k.addColorStop(.44, `rgba(${r},${g},${b},.25)`); k.addColorStop(1, `rgba(${r},${g},${b},0)`); s.fillStyle = k; s.fillRect(0, 0, 96, 96); return q; };
  const GLOW = COL.map(glowOf);

  // seven strings of lamps, 150 places. The order in which they light up jumps all over the tree
  const LAMPS = (() => { const a = []; for (let i = 0; i < 7; i++) { const y = .175 + .098 * i, hw = (.045 + .5 * y) * .94, n = Math.round(8 + hw * 32), d = i % 2 ? .028 : -.028; for (let j = 0; j < n; j++) { const u = j / (n - 1), s = u * 2 - 1; a.push({ u: .5 + s * hw, v: y + d * s + .046 * (1 - s * s), c: (j + i * 2) % 6, row: i, j }); } } let q = 7; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; a.map((x, i) => [r(), x]).sort((x, y) => x[0] - y[0]).forEach(([, x], i) => { x.o = i; }); return a; })();
  const PLACES = [[.47, .19], [.575, .265], [.41, .315], [.62, .37], [.50, .40], [.335, .435], [.70, .475], [.565, .505], [.43, .54], [.27, .565], [.755, .60], [.62, .615], [.49, .65], [.35, .67], [.205, .70], [.83, .715], [.69, .73], [.56, .76], [.42, .78], [.28, .80], [.13, .81], [.875, .815]];

  /* ---------------------------------------------------------------- the camera */
  function size() {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, root.devicePixelRatio || 1); if (W * H * D * D > 3.4e6) D = Math.sqrt(3.4e6 / (W * H)); cv.width = Math.round(W * D); cv.height = Math.round(H * D); fit();
  }
  function fit() {
    const a = area || { l: 0, t: 0, r: W, b: H }, w = a.r - a.l, h = a.b - a.t, wide = w / h > 1.05, z = Math.min(h / 900, w / (wide ? 1180 : 640)), cx = (a.l + a.r) / 2, base = Math.min(a.b - 78 * z, a.t + 838 * z + Math.max(0, (h - 900 * z) * .56));
    cam.z = z; cam.x = cx; cam.y = base; cam.b = Math.max(z, W / 2192); cam.bx = cl(cx, W - 1096 * cam.b, 1096 * cam.b); cam.wide = wide; cam.k = wide ? 1 : 0;
  }
  const sx = x => cam.x + (x - TX) * cam.z, sy = y => cam.y + (y - TY) * cam.z;
  const PX = () => cam.wide ? TX - 418 : TX - 208, PY = () => cam.wide ? TY + 34 : TY + 62, PS = () => cam.wide ? .5 : .37, BX = () => cam.wide ? TX + 408 : TX + 196, BY = () => cam.wide ? TY + 40 : TY + 70, BW = () => cam.wide ? 262 : 206;

  /* ---------------------------------------------------------------- the tree */
  const bend = v => v > .86 ? 0 : sw.a * Math.pow((.86 - v) / .86, 1.6), at = (u, v) => [TX - TW / 2 + u * TW + bend(v), TY - TH + v * TH + Math.abs(bend(v)) * .09];
  let pic = null, picKey = "";
  function painted() {                                                   // the tree gets out of the dark as people come
    const k = Math.round(cl(.6 - st.shown / 170, .2, .6) * 40) / 40, w = Math.round(TW * Math.min(1.35, cam.z * D)), key = k + "|" + w; if (picKey === key && pic) return pic; if (!IMG.tree) return null;
    const q = pic || document.createElement("canvas"); q.width = w; q.height = Math.round(w / .7535); const s = q.getContext("2d"); s.imageSmoothingQuality = "high"; s.drawImage(IMG.tree, 0, 0, q.width, q.height); s.globalCompositeOperation = "source-atop"; s.globalAlpha = k; s.fillStyle = "#130a36"; s.fillRect(0, 0, q.width, q.height); pic = q; picKey = key; return q;
  }
  function drawTree() {
    const q = painted(); if (!q) return; const x0 = TX - TW / 2, y0 = TY - TH, n = Math.abs(sw.a) < .15 ? 1 : 40;
    c.save(); c.translate(TX, TY + 2); c.scale(1, .17); let g = c.createRadialGradient(0, 0, 20, 0, 0, 330); g.addColorStop(0, "rgba(14,6,44,.6)"); g.addColorStop(1, "rgba(14,6,44,0)"); c.fillStyle = g; c.fillRect(-340, -340, 680, 680); c.restore();
    if (n === 1) c.drawImage(q, x0, y0, TW, TH); else for (let i = n - 1; i >= 0; i--) { const v = i / n; c.drawImage(q, 0, v * q.height, q.width, Math.min(q.height / n + 2, q.height - v * q.height), x0 + bend(v + .5 / n), y0 + v * TH, TW, TH / n + 1.6); }
    // wires and lamps
    c.strokeStyle = "rgba(12,24,30,.7)"; c.lineWidth = 2.2; c.beginPath(); let row = -1; for (const l of LAMPS) { const [x, y] = at(l.u, l.v); if (l.row !== row) { row = l.row; c.moveTo(x, y); } else c.lineTo(x, y); } c.stroke();
    c.fillStyle = "#2b2350"; c.beginPath(); for (const l of LAMPS) if (l.o >= st.shown) { const [x, y] = at(l.u, l.v); c.moveTo(x + 4.4, y + 4); c.arc(x, y + 4, 4.4, 0, TAU); } c.fill();
    c.globalCompositeOperation = "lighter"; for (const l of LAMPS) if (l.o < st.shown) { const [x, y] = at(l.u, l.v), young = cl(1 - (st.shown - l.o) / 1.5), r = (27 + 40 * young + 14 * st.heat * (.5 + .5 * Math.sin(t * 22 + l.j * 2 + l.row))) * (.74 + .26 * Math.sin(t * 2.6 + l.j * 2.1 + l.row * 1.3)); c.drawImage(GLOW[l.c], x - r, y + 4 - r, r * 2, r * 2); } c.globalCompositeOperation = "source-over";
    shown.forEach(b => { if (b) drawBall(b); }); star();
    const lit = cl(st.shown / 60); if (lit > .02) { c.save(); c.globalCompositeOperation = "lighter"; c.translate(TX, TY + 28); c.scale(1, .2); g = c.createRadialGradient(0, 0, 30, 0, 0, 560); g.addColorStop(0, `rgba(255,170,110,${.3 * lit})`); g.addColorStop(.5, `rgba(255,90,150,${.1 * lit})`); g.addColorStop(1, "rgba(120,60,255,0)"); c.fillStyle = g; c.fillRect(-580, -580, 1160, 1160); c.restore(); }
  }
  function star() {                                                      // it comes with the fifth lock and burns from the sixth
    if (!IMG.star || st.locks < 5) return; const [x, y] = at(.5, .012), on = st.locks >= 6 ? 1 : 0, s = 128; if (on) { const g = c.createRadialGradient(x, y - 22, 4, x, y - 22, 220); g.addColorStop(0, "rgba(255,226,150,.7)"); g.addColorStop(.3, "rgba(255,170,90,.24)"); g.addColorStop(1, "rgba(255,140,80,0)"); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(x - 230, y - 250, 460, 460); c.restore(); }
    c.save(); c.translate(x, y - 24); c.rotate(.05 * Math.sin(t * 1.7) + sw.a * .003); c.globalAlpha = on ? 1 : .55; c.drawImage(IMG.star, -s / 2, -s / 2, s, s * IMG.star.height / IMG.star.width); c.restore();
  }

  /* ---------------------------------------------------------------- glass balls with people */
  const faces = new Map();
  function face(b) {                                                     // one ball is drawn once and then only moved
    let q = faces.get(b.h); if (q) return q; q = document.createElement("canvas"); q.width = q.height = 128; q.ready = 0; faces.set(b.h, q); const col = COL[[...String(b.h)].reduce((a, x) => a + x.charCodeAt(0), 0) % 6], [R, G, B] = rgb(col), s = q.getContext("2d");
    const paint = im => { s.clearRect(0, 0, 128, 128); s.save(); s.beginPath(); s.arc(64, 70, 50, 0, TAU); s.clip(); let g = s.createRadialGradient(46, 48, 4, 64, 70, 54); g.addColorStop(0, "#fff"); g.addColorStop(.2, col); g.addColorStop(1, `rgb(${R * .55 | 0},${G * .38 | 0},${B * .64 | 0})`); s.fillStyle = g; s.fillRect(0, 0, 128, 128);
      if (im) s.drawImage(im, 16, 22, 96, 96); else { s.fillStyle = "rgba(20,8,40,.8)"; s.font = '800 48px "Inter Tight",sans-serif'; s.textAlign = "center"; s.textBaseline = "middle"; s.fillText(String(b.n || b.h || "?").trim().slice(0, 1).toUpperCase(), 64, 73); }
      g = s.createRadialGradient(64, 70, 30, 64, 70, 51); g.addColorStop(0, "rgba(20,4,50,0)"); g.addColorStop(.8, "rgba(20,4,50,.22)"); g.addColorStop(1, "rgba(20,4,50,.6)"); s.fillStyle = g; s.fillRect(0, 0, 128, 128); s.fillStyle = "rgba(255,255,255,.5)"; s.beginPath(); s.ellipse(44, 44, 15, 8, -.7, 0, TAU); s.fill(); s.fillStyle = "rgba(255,255,255,.18)"; s.beginPath(); s.ellipse(82, 102, 18, 6, -.5, 0, TAU); s.fill(); s.restore();
      s.lineWidth = 5; s.strokeStyle = b.s ? "#ffd75e" : col; s.beginPath(); s.arc(64, 70, 50, 0, TAU); s.stroke(); s.fillStyle = "#ffd98a"; s.fillRect(55, 8, 18, 14); s.fillStyle = "#b9853a"; s.fillRect(55, 18, 18, 4); };
    paint(null); if (b.a) { const i = new Image(); i.referrerPolicy = "no-referrer"; i.onload = () => paint(i); i.src = b.a; } return q;
  }
  function drawBall(b) {
    const k = back((t - b.at) / .5), gone = b.off ? 1 - cl((t - b.off) / .35) : 1; if (k <= 0 || gone <= 0) return; const [x, y] = at(b.u, b.v), mine = b.b.h === st.me, r = (mine ? 41 : 33) * k * gone, a = (sw.v * .0035 + .05 * Math.sin(t * 1.3 + b.u * 40)) * (calm ? .3 : 1); c.save(); c.translate(x, y - 8); c.rotate(cl(a, -.6, .6)); if (mine) { const g = c.createRadialGradient(0, r, r * .6, 0, r, r * 2.1); g.addColorStop(0, "rgba(255,215,120,.7)"); g.addColorStop(1, "rgba(255,190,90,0)"); c.fillStyle = g; c.fillRect(-r * 2.2, -r * 1.2, r * 4.4, r * 4.4); } c.drawImage(face(b.b), -r * 1.28, -r * .2, r * 2.56, r * 2.56); c.restore();
    if (b.b.s && IMG.star) { const s = r * .8; c.drawImage(IMG.star, x + r * .5, y + r * 1.2, s, s); }
  }
  function hang(list, me) {                                              // everybody gets a turn: one ball changes every few seconds
    st.balls = list; st.me = me || st.me; const mine = list.find(b => b.h === st.me), have = shown.filter(Boolean).map(s => s.b.h); const by = new Map(list.map(b => [b.h, b])); shown = shown.map(s => s && by.has(s.b.h) ? Object.assign(s, { b: by.get(s.b.h) }) : null);
    const rest = list.filter(b => !have.includes(b.h)).slice().reverse(); for (let i = 0; i < PLACES.length; i++) if (!shown[i] && rest.length) put(i, rest.shift()); if (mine && !shown.some(s => s && s.b.h === mine.h)) put(11, mine);
  }
  const put = (i, b) => { shown[i] = { b, u: PLACES[i][0], v: PLACES[i][1], at: t + (t < 1 ? i * .03 : 0) }; };
  function turn() { if (t < swapAt || st.balls.length <= PLACES.length) return; swapAt = t + 4; const i = rnd() * PLACES.length | 0, s = shown[i]; if (s && s.b.h === st.me) return; const on = new Set(shown.filter(Boolean).map(x => x.b.h)), free = st.balls.filter(b => !on.has(b.h)); if (free.length) put(i, free[rnd() * free.length | 0]); }
  function newcomer(b) { const i = shown.findIndex(s => !s), k = i >= 0 && i < PLACES.length ? i : shown.length < PLACES.length ? shown.length : [7, 8, 11, 12, 3, 4][rnd() * 6 | 0]; faces.delete(b.h); st.balls = st.balls.filter(x => x.h !== b.h).concat(b); put(k, b); const [x, y] = at(PLACES[k][0], PLACES[k][1]); sparkle(x, y + 20, 26); return k; }

  /* ---------------------------------------------------------------- snow and everything that flies */
  function seed() { const n = calm ? 26 : Math.round(cl(W * H / 6500, 46, 130)); flakes = Array.from({ length: n }, () => ({ x: rnd() * 1.1, y: rnd(), z: rnd(), w: rnd() * TAU })); }
  function snow(dt, front) { c.fillStyle = "#fff"; for (const f of flakes) { if ((f.z > .62) !== front) continue; f.y += dt * (.035 + .085 * f.z); f.x += dt * (.006 + .012 * f.z); if (f.y > 1.03) { f.y = -.03; f.x = rnd() * 1.1 - .05; } if (f.x > 1.05) f.x -= 1.1; c.globalAlpha = .28 + .62 * f.z; c.beginPath(); c.arc(f.x * W + Math.sin(t * (.6 + f.z) + f.w) * 9, f.y * H, (.8 + 2.3 * f.z * f.z) * (W > 700 ? 1.3 : 1), 0, TAU); c.fill(); } c.globalAlpha = 1; }
  const bit = (x, y, vx, vy, r, col, o) => { if (bits.length < 420) bits.push(Object.assign({ x, y, vx, vy, r, col, g: 900, life: 1.6, at: t }, o)); };
  function sparkle(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = 90 + rnd() * 330; bit(x, y, Math.cos(a) * v, Math.sin(a) * v - 60, 3 + rnd() * 6, (cols || COL)[rnd() * (cols || COL).length | 0], { g: 260, life: .5 + rnd() * .8, star: 1 }); } }
  function fromBranches(n, force) { for (let i = 0; i < n; i++) { const v = .15 + rnd() * .65, hw = (.045 + .5 * v) * .9, [x, y] = at(.5 + (rnd() * 2 - 1) * hw, v); if (rnd() < .82) bit(x, y, sw.v * .5 + (rnd() - .5) * 90, -40 - rnd() * 90 * force, 3 + rnd() * rnd() * 13, rnd() < .6 ? "#fff" : "#ddd3ff", { floor: TY + 26 + rnd() * 90 }); else bit(x, y, sw.v * .7, -60, 5, "#1f7a62", { needle: 1, floor: TY + 30 + rnd() * 60 }); } }
  function drawBits(dt) {
    bits = bits.filter(b => t - b.at < b.life); for (const b of bits) { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - dt * .9; if (b.floor && b.y > b.floor) { b.y = b.floor; b.vy = 0; b.vx = 0; b.life = Math.min(b.life, t - b.at + .22); b.floor = 0; b.g = 0; } const k = cl((b.life - (t - b.at)) / .3); c.globalAlpha = k; c.fillStyle = b.col; if (b.star) { const r = b.r * k; c.save(); c.translate(b.x, b.y); c.rotate(t * 5 + b.x); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = i % 2 ? r * .34 : r * 1.5; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill(); c.restore(); } else { c.beginPath(); c.ellipse(b.x, b.y, b.r, b.needle ? b.r * .35 : b.r * .86, b.needle ? t * 6 : 0, 0, TAU); c.fill(); } } c.globalAlpha = 1;
  }
  function coin(x, y, r, a) {
    const w = Math.max(.08, Math.abs(Math.cos(a))); c.save(); c.translate(x, y); c.fillStyle = "#b8660f"; c.beginPath(); c.ellipse(r * .13 * (Math.sin(a) > 0 ? 1 : -1), 0, r * w, r, 0, 0, TAU); c.fill(); c.scale(w, 1); const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, "#fff3b8"); g.addColorStop(.4, "#ffcf4f"); g.addColorStop(.62, "#f39a1c"); g.addColorStop(1, "#ffd977"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = "rgba(140,70,0,.6)"; c.lineWidth = r * .08; c.beginPath(); c.arc(0, 0, r * .78, 0, TAU); c.stroke(); c.fillStyle = "rgba(150,78,4,.72)"; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU - Math.PI / 2, d = (i % 2 ? .2 : .58) * r; c.lineTo(Math.cos(q) * d, Math.sin(q) * d); } c.fill(); c.restore();
  }
  function drawThings(dt) {                                              // coins and gifts fall into the snow, jump once and wait to be looked at
    things = things.filter(o => t - o.at < o.life); for (const o of things) { if (o.wait > t) continue; if (!o.still) { o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.y > o.floor && o.vy > 0) { o.y = o.floor; if (o.vy > 260) { o.vy *= -.42; o.vx *= .5; for (let i = 0; i < 7; i++) bit(o.x, o.y + 10, (rnd() - .5) * 220, -60 - rnd() * 140, 4 + rnd() * 5, "#fff", { life: .5 }); if (o.land) { o.land(); o.land = null; } } else { o.still = 1; o.vy = 0; o.rest = t; } } } const k = cl((o.life - (t - o.at)) / .4), a = o.still ? .5 * Math.sin((t - o.rest) * 2.4) : t * 9; c.globalAlpha = k; if (o.kind === "coin") coin(o.x, o.y - o.r, o.r, a); else if (IMG["gift" + o.kind]) { const im = IMG["gift" + o.kind], h = o.r * 2.6, w = h * im.width / im.height; c.save(); c.translate(o.x, o.y); c.rotate(o.still ? 0 : Math.sin(t * 7) * .3); c.drawImage(im, -w / 2, -h, w, h); c.restore(); } c.globalAlpha = 1; }
  }

  /* ---------------------------------------------------------------- the box */
  function drawBox(dt) {
    const w = BW(), x = BX(), y = BY(), open = st.open, im = open ? IMG.open : IMG.box; if (!im) return; while (box.knocks.length && box.knocks[0] < t) { box.knocks.shift(); box.jump = 1; } box.jump *= Math.pow(.0009, dt); const j = box.jump, h = w * im.height / im.width;
    c.save(); c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 10, 0, 0, w * .8); g.addColorStop(0, "rgba(10,4,34,.62)"); g.addColorStop(1, "rgba(10,4,34,0)"); c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); c.restore();
    c.save(); c.translate(x, y + 6 - 13 * j); c.rotate(.04 * j * Math.sin(t * 60)); c.scale(1 + .03 * j, 1 - .035 * j); if (open) { const q = c.createRadialGradient(0, -h * .7, 10, 0, -h * .7, w * 1.3); q.addColorStop(0, "rgba(255,220,150,.85)"); q.addColorStop(1, "rgba(255,160,90,0)"); c.globalCompositeOperation = "lighter"; c.fillStyle = q; c.fillRect(-w * 1.4, -h * .7 - w * 1.4, w * 2.8, w * 2.8); c.globalCompositeOperation = "source-over"; } c.drawImage(im, -w / 2, -h, w, h);
    const e = t - box.eyes; if (!open && e > 0 && e < 2.2) { const a = cl(e * 8) * cl((2.2 - e) * 5), b = Math.abs(e - 1.1) < .08 ? .1 : 1; for (const f of [.29, .385]) { const ex = f * w, ey = -h * .385 - (f - .29) * 12; c.save(); c.globalCompositeOperation = "lighter"; const q = c.createRadialGradient(ex, ey, 0, ex, ey, w * .09); q.addColorStop(0, `rgba(255,70,130,${.9 * a})`); q.addColorStop(1, "rgba(255,40,90,0)"); c.fillStyle = q; c.fillRect(ex - w * .1, ey - w * .1, w * .2, w * .2); c.restore(); c.fillStyle = `rgba(255,236,242,${a})`; c.beginPath(); c.ellipse(ex, ey, w * .02, w * .029 * b + .4, 0, 0, TAU); c.fill(); } }
    c.restore(); c.save(); c.translate(x, y + 30);
    if (!open) for (let i = 0; i < 7; i++) { const lx = (i - 3) * w * .135, ly = 9 - Math.abs(i - 3) * 2.4, on = i < st.locks, r = w * .037; if (on) { c.globalCompositeOperation = "lighter"; const q = r * 4.2; c.drawImage(GLOW[4], lx - q, ly - q, q * 2, q * 2); c.globalCompositeOperation = "source-over"; } c.fillStyle = on ? "#d6ffe9" : "rgba(24,14,52,.8)"; c.strokeStyle = on ? "#7dffb8" : "rgba(255,255,255,.4)"; c.lineWidth = 2; c.beginPath(); c.arc(lx, ly, r, 0, TAU); c.fill(); c.stroke(); }      // seven little lamps in the snow: one for every lock
    c.restore();
    if (open && IMG.key) { const kx = x, ky = y - h * .75 - 96 - 10 * Math.sin(t * 2); c.save(); c.translate(kx, ky); c.rotate(.2 * Math.sin(t * 1.4)); c.drawImage(IMG.key, -52, -52, 104, 104); c.restore(); }
  }

  /* ---------------------------------------------------------------- somebody with bright eyes, on the big screen over the square */
  function watcher() {
    const k = t - eyes.at; if (k < 0 || k > eyes.long) return; const a = cl(k * 6) * cl((eyes.long - k) * 4) * (rnd() < .06 ? .3 : 1), z = cam.b, x = cam.bx, y = cam.y - (912 - 178) * z, b = Math.abs((k % 1.9) - 1.5) < .07 ? .12 : 1; c.save(); c.globalAlpha = a; for (const f of [-1, 1]) { const ex = x + f * 128 * z, ey = y + 4 * z; c.globalCompositeOperation = "lighter"; const q = c.createRadialGradient(ex, ey, 2, ex, ey, 92 * z); q.addColorStop(0, "rgba(255,60,130,.75)"); q.addColorStop(1, "rgba(255,30,90,0)"); c.fillStyle = q; c.fillRect(ex - 92 * z, ey - 92 * z, 184 * z, 184 * z); c.globalCompositeOperation = "source-over"; c.save(); c.translate(ex, ey); c.rotate(f * .22); c.fillStyle = "#ffe8f2"; c.fillRect(-24 * z, -15 * z * b, 48 * z, 30 * z * b); c.restore(); } c.restore();
  }
  let clock = null;                                                      // two numbers on the big screen: the top of the tree stands between them
  function screen() { if (!clock || t - eyes.at < eyes.long) return; const z = cam.b, y = cam.y - (912 - 150) * z; if (y < -40) return; c.save(); c.textAlign = "center"; c.textBaseline = "middle"; [[-126, clock[0], clock[1]], [126, clock[2], clock[3]]].forEach(([dx, n, l]) => { c.fillStyle = "rgba(255,196,138,.95)"; c.font = `800 ${62 * z}px "Inter Tight",sans-serif`; c.fillText(n, cam.bx + dx * z, y); c.fillStyle = "rgba(255,255,255,.62)"; c.font = `600 ${15 * z}px "JetBrains Mono",monospace`; c.fillText(l, cam.bx + dx * z, y + 46 * z); }); c.restore(); }

  /* ---------------------------------------------------------------- Proofy, a puppet of three pieces and a drawn face. His own units: 634 x 720, the feet at (296, 640) */
  function eye(e, o) {
    const cy = 280, rx = 42.5 * (o.wide || 1), op = cl(o.open), ry = 48.3 * (o.wide || 1) * Math.max(op, .02); if (o.happy) { c.lineCap = "round"; c.lineWidth = 11.5; c.strokeStyle = "#fff1de"; c.beginPath(); c.arc(e.x, cy + 22, 34, Math.PI * 1.13, Math.PI * 1.87); c.stroke(); return; } if (op < .12) { c.lineCap = "round"; c.strokeStyle = "#fff1de"; c.lineWidth = 8; c.beginPath(); c.arc(e.x, cy - 14, 36, Math.PI * .2, Math.PI * .8); c.stroke(); return; }
    c.save(); let g = c.createRadialGradient(e.x, cy, rx * .8, e.x, cy, rx * 1.42); g.addColorStop(0, "rgba(40,16,44,.9)"); g.addColorStop(.55, "rgba(40,16,44,.42)"); g.addColorStop(1, "rgba(40,16,44,0)"); c.fillStyle = g; c.beginPath(); c.ellipse(e.x, cy, rx * 1.42, ry * 1.34, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(e.x, cy, rx, ry, 0, 0, TAU); c.clip(); c.fillStyle = "#fff3e0"; c.fillRect(e.x - 70, cy - 80, 140, 160);
    const px = e.px + o.look[0] * 12, py = 285 + o.look[1] * 12, k = o.pupil || 1; g = c.createLinearGradient(0, py - 38, 0, py + 38); g.addColorStop(0, "#251621"); g.addColorStop(.5, "#2b1c34"); g.addColorStop(1, "#8d6276"); c.fillStyle = g; c.beginPath(); c.ellipse(px, py, 31.3 * k, 38.7 * k * Math.min(1, .25 + op * .78), 0, 0, TAU); c.fill(); c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(px - 12, py - 17, 10.6 * k, 12 * k, 0, 0, TAU); c.fill(); c.fillStyle = "#f7cdbd"; c.beginPath(); c.arc(px + 16, py + 19, 4.5, 0, TAU); c.fill(); c.restore();
  }
  function mouth(k, sm) {
    const x = 295.5, y = 331, w = 36; c.save(); c.lineJoin = c.lineCap = "round"; if (k < .07) { c.strokeStyle = "rgba(255,226,214,.24)"; c.lineWidth = 9; c.beginPath(); c.moveTo(x - w * .86, y + 6 - sm * 3); c.quadraticCurveTo(x, y + 6 + sm * 22, x + w * .86, y + 6 - sm * 3); c.stroke(); c.strokeStyle = "#160b1c"; c.lineWidth = 5.6; c.stroke(); c.restore(); return; }
    const d = 12 + 40 * k, dip = 6 * sm; c.beginPath(); c.moveTo(x - w, y - 4); c.quadraticCurveTo(x, y + dip * 2, x + w, y - 4); c.quadraticCurveTo(x + w * 1.08, y + 2, x + w * .93, y + d * .42); c.bezierCurveTo(x + w * .66, y + d * 1.12, x - w * .66, y + d * 1.12, x - w * .93, y + d * .42); c.quadraticCurveTo(x - w * 1.08, y + 2, x - w, y - 4); c.strokeStyle = "rgba(214,196,255,.5)"; c.lineWidth = 4.5; c.stroke(); c.fillStyle = "#180c1a"; c.fill(); c.clip(); c.fillStyle = "#c96f7c"; c.beginPath(); c.ellipse(x, y + d * 1.02, w * .78, d * .5, 0, 0, TAU); c.fill(); c.restore();
  }
  function drawProofy(dt) {
    if (!IMG.body) return; const s = PS(), x = PX(), y = PY(), sp = soundOf(), talk = t < p.talk; p.mouth += ((sp > .02 ? cl(sp * 1.1) : talk ? .3 + .4 * Math.abs(Math.sin(t * 13)) : 0) - p.mouth) * Math.min(1, dt * 22); p.hop *= Math.pow(.004, dt); const hot = st.heat, happy = p.mood === "happy" && t < p.until, scared = p.mood === "scared" && t < p.until, wow = p.mood === "wow" && t < p.until;
    if (t > p.blink) p.blink = t + 2 + rnd() * 3.5; const bl = p.blink - t < .16 ? Math.abs(p.blink - t - .08) / .08 : 1, br = Math.sin(t * 2.2) * .008, j = scared ? Math.sin(t * 70) * 3 : 0, up = p.hop * 60 + hot * Math.abs(Math.sin(t * 11)) * 16, bury = t - p.bury;
    c.save(); c.translate(x, y); c.scale(1, .16); const g = c.createRadialGradient(0, 0, 8, 0, 0, 190 * s * 1.3); g.addColorStop(0, "rgba(8,3,20,.55)"); g.addColorStop(1, "rgba(8,3,20,0)"); c.fillStyle = g; c.fillRect(-260 * s, -260 * s, 520 * s, 520 * s); c.restore();
    c.save(); c.translate(x + j, y - up * s); c.rotate(.02 * Math.sin(t * 1.6) + hot * .05 * Math.sin(t * 11) + (talk ? .02 * Math.sin(t * 7) : 0)); c.scale(s * (1 - br), s * (1 + br)); c.translate(-296, -640);
    const arm = (k, ax, ay, a) => { if (!IMG[k]) return; c.save(); c.translate(ax, ay); c.rotate(a); c.translate(-ax, -ay); c.drawImage(IMG[k], 0, 0, 634, 720); c.restore(); }; arm("arml", 92, 428, .15 + .1 * Math.sin(t * 2) + hot * .5 + (wow ? .8 : 0)); arm("armr", 498, 434, -.25 + .1 * Math.sin(t * 2.3) - (talk ? .4 + .2 * Math.sin(t * 6) : 0) - hot * (.9 + .3 * Math.sin(t * 11)) - (wow ? .8 : 0)); c.drawImage(IMG.body, 0, 0, 634, 720);
    for (const bx of [166, 425]) { const q = c.createRadialGradient(bx, 342, 4, bx, 342, 44); q.addColorStop(0, "rgba(240,128,140,.9)"); q.addColorStop(.45, "rgba(225,112,130,.55)"); q.addColorStop(1, "rgba(200,90,120,0)"); c.fillStyle = q; c.fillRect(bx - 46, 298, 92, 88); }
    const lk = talk && !hot ? [0, 0] : p.look, o = { open: (scared || wow ? 1.15 : 1) * bl, look: lk, pupil: scared ? .74 : 1, wide: scared || wow ? 1.06 : 1, happy: happy || hot > .55 && Math.sin(t * 3) > .2 }, wk = t - p.wink < .5; [{ x: 201.7, px: 209.2 }, { x: 390, px: 381.7 }].forEach((e, i) => eye(e, wk && !i ? Object.assign({}, o, { happy: 1 }) : o));
    c.strokeStyle = "#fff1de"; c.lineCap = "round"; c.lineWidth = 10; const by = scared || wow ? -18 : talk ? -5 : 0; for (const f of [1, -1]) { c.save(); c.translate(f > 0 ? 196 : 394, 200 + by); c.beginPath(); c.moveTo(-f * 28, 12); c.quadraticCurveTo(-f * 8, -11, f * 29, -2); c.stroke(); c.restore(); } mouth(Math.max(p.mouth, hot * .55), scared ? .1 : 1);
    if (IMG.hat) { const w = 320, h = w * IMG.hat.height / IMG.hat.width; c.save(); c.translate(306, 88); c.rotate(.04 * Math.sin(t * 2.4) + hot * .12 * Math.sin(t * 11 + 1)); c.drawImage(IMG.hat, -w / 2, -h, w, h); c.restore(); }
    if (bury > 0 && bury < 4) { c.fillStyle = "#fff"; const k = cl((4 - bury) * 2) * cl(bury * 6); for (const [a, b, r] of [[-120, 120, 36], [-66, 92, 46], [120, 112, 40], [60, 86, 30]]) { c.beginPath(); c.ellipse(296 + a, b, r * k, r * .6 * k, 0, 0, TAU); c.fill(); } } c.restore();
  }

  /* ---------------------------------------------------------------- one frame */
  function frame(now) {
    if (!run) return; requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; t += dt; step(dt); draw(dt);
  }
  function step(dt) { sw.v += (-sw.a * 210 - sw.v * 3.1) * dt; sw.a += sw.v * dt; sw.a = cl(sw.a, -74, 74); if (!calm && Math.abs(sw.v) < 6) sw.v += Math.sin(t * .8) * .5; st.heat = Math.max(0, st.heat - dt * .55); if (st.shown < st.n) st.shown = Math.min(st.n, st.shown + dt * Math.max(9, (st.n - st.shown) * 1.6)); else if (st.shown > st.n) st.shown = st.n; flash *= Math.pow(.02, dt); turn(); }
  function draw(dt) {
    c.setTransform(D, 0, 0, D, 0, 0); let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0d0822"); g.addColorStop(1, "#0d0823"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const b = cam.b, y0 = cam.y - 912 * b; if (IMG.night) { c.fillStyle = "#43307e"; c.fillRect(0, y0 + 1090 * b, W, H); g = c.createLinearGradient(0, y0 + 1098 * b, 0, Math.max(H, y0 + 1100 * b + 60)); g.addColorStop(0, "#43307e"); g.addColorStop(1, "#231650"); c.fillStyle = g; c.fillRect(0, y0 + 1098 * b, W, H); c.drawImage(IMG.night, cam.bx - 1100 * b, y0, 2200 * b, 1100 * b); g = c.createLinearGradient(0, y0 + 980 * b, 0, y0 + 1099 * b); g.addColorStop(0, "rgba(67,48,126,0)"); g.addColorStop(1, "rgba(67,48,126,1)"); c.fillStyle = g; c.fillRect(0, y0 + 980 * b, W, 120 * b); }
    screen(); watcher(); snow(dt, false); const z = cam.z; let zx = 0, zy = 0, k = 1; if (zoom) { const q = out((t - zoom.at) / .7) * (1 - out((t - zoom.at - zoom.long) / .6)); k = 1 + .9 * q; zx = -(sx(zoom.x) - cam.x) * q * k; zy = -(sy(zoom.y) - cam.y * .6) * q * .6; if (t > zoom.at + zoom.long + .7) zoom = null; }
    c.setTransform(D * z * k, 0, 0, D * z * k, D * (cam.x + zx - TX * z * k), D * (cam.y + zy - TY * z * k)); drawTree(); if (cam.wide) { drawProofy(dt); drawBox(dt); } else { drawBox(dt); drawProofy(dt); } drawThings(dt); drawBits(dt); c.setTransform(D, 0, 0, D, 0, 0); snow(dt, true);
    if (flash > .01) { c.globalCompositeOperation = "lighter"; c.fillStyle = `rgba(255,214,160,${.5 * flash})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = "source-over"; }
  }

  /* ---------------------------------------------------------------- what the page may ask for */
  const API = {
    async init(canvas, sound) { cv = canvas; c = cv.getContext("2d", { alpha: false }); soundOf = sound || soundOf; size(); seed(); addEventListener("resize", () => { size(); seed(); }); await load({ night: T + "night.webp", tree: T + "tree.webp", box: T + "box.webp", body: T + "p-body.webp", arml: T + "p-arml.webp", armr: T + "p-armr.webp", hat: A + "hat-santa.webp" }); load({ open: T + "open.webp", star: T + "star.webp", gift0: T + "gift0.webp", gift1: T + "gift1.webp", gift2: T + "gift2.webp" }); API.go(); },
    go() { if (!run) { run = true; last = performance.now(); requestAnimationFrame(frame); } }, stop() { run = false; }, once() { step(.016); draw(.016); },
    area(a) { area = a; if (cv) { fit(); picKey = ""; } }, set(o) { Object.assign(st, o); }, hang, newcomer, sparkle, get st() { return st; }, size,
    shake(force) { sw.side *= -1; sw.v += sw.side * (150 + 190 * force); st.heat = Math.min(1, st.heat + .13); fromBranches(calm ? 1 : 2 + Math.round(4 * force), force); p.look = [.9, -.2]; },
    burst(n) { fromBranches(n, 1); }, avalanche() { const x = PX(), s = PS(); p.bury = t + .3; for (let i = 0; i < 70; i++) bit(x + (rnd() - .5) * 330 * s * 1.3, PY() - 700 * s - 260 - rnd() * 260, (rnd() - .5) * 50, 260 + rnd() * 160, 6 + rnd() * 22, rnd() < .7 ? "#fff" : "#ddd3ff", { floor: PY() - (rnd() < .5 ? 0 : rnd() * 380 * s), life: 1.4 }); },
    coins(v, land) { const n = v >= 25 ? 6 : v >= 10 ? 4 : v >= 5 ? 3 : v >= 2 ? 2 : 1; for (let i = 0; i < n; i++) { const [x] = at(.36 + rnd() * .28, .4); things.push({ kind: "coin", x, y: TY - TH * (.55 + rnd() * .2), vx: (rnd() - .5) * 190, vy: -160 - rnd() * 160, r: 25 + (v >= 10 ? 7 : 0), floor: TY + 52 + rnd() * 34, at: t, wait: t + i * .13, life: 7, land: i ? null : land }); } },
    gift(i, land) { things.push({ kind: i % 3, x: TX - 40 + rnd() * 80, y: TY - TH * .7, vx: (rnd() - .5) * 120, vy: -120, r: 44, floor: TY + 76, at: t, wait: 0, life: 9, land }); },
    knock(n) { for (let i = 0; i < (n || 3); i++) box.knocks.push(t + i * .24); }, peep() { box.eyes = t + .1; }, watch(s) { eyes.at = t; eyes.long = s || 3; }, flash(v) { flash = v || 1; }, zoomTo(h) { const s = shown.find(x => x && x.b.h === h); if (s) { const [x, y] = at(s.u, s.v); zoom = { x, y: y + 20, at: t, long: 2.6 }; sparkle(x, y + 20, 30); } return !!s; },
    say(sec, mood) { p.talk = t + sec; if (mood) API.mood(mood, sec + .5); p.hop = .5; }, hush() { p.talk = 0; }, mood(m, s) { p.mood = m; p.until = t + (s || 2); }, hop() { p.hop = 1; }, wink() { p.wink = t; }, look(x, y) { p.look = [cl((x - sx(PX())) / (W * .5), -1, 1), cl((y - sy(PY() - 360 * PS())) / (H * .4), -1, 1)]; },
    clock(a) { clock = a; }, key(im) { IMG.key = im; },
    hit(x, y) {                                                          // what is under the finger
      const X = TX + (x - cam.x) / cam.z, Y = TY + (y - cam.y) / cam.z; for (let i = shown.length - 1; i >= 0; i--) { const s = shown[i]; if (!s) continue; const [bx, by] = at(s.u, s.v); if (Math.hypot(X - bx, Y - by - 26) < Math.max(38, 22 / cam.z)) return { ball: s.b }; }
      if (Math.abs(X - BX()) < BW() * .55 && Y > BY() - BW() * 1.15 && Y < BY() + 30) return { box: 1 }; if (Math.abs(X - PX()) < 330 * PS() && Y > PY() - 760 * PS() && Y < PY() + 20) return { proofy: 1 }; const v = (Y - TY + TH) / TH; if (v > -.05 && v < 1.03 && Math.abs(X - TX) < TW * (.08 + .5 * v)) return { tree: 1 }; return {};
    },
    head() { return [sx(PX()), sy(PY() - 760 * PS()), cam.wide]; }, boxAt() { return [sx(BX()), sy(BY() - BW())]; }, img: IMG
  };
  root.TreeScene = API;
})(window);
