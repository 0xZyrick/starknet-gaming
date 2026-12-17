/* Proofy: Q-Day — pictures made of dots: the title screen, the flash between two places, the picture to share.
 * Everything here is measured in "poster units": a 3200 x 1800 poster where the two Proofys stand on the line y = 1136, x = 2193 between them.
 */
(function (root) {
  "use strict";
  const St = root.QStage, T = root.QText, C = root.QConfig, A = St.A, W = St.W, TAU = Math.PI * 2, clamp = St.clamp, RM = St.RM;
  const FD = '"Inter Tight","Inter",system-ui,sans-serif', FM = '"JetBrains Mono",ui-monospace,Menlo,monospace';
  const CX = 2193, FLOOR = 1136, SPAN = 1726, KW = 0.785, N = 26;        // centre, floor, width of the pair, how much the puddle is squashed, sizes of a dot
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  /* ---------------------------------------------------------------- the ink: from deep violet to cream */
  const INK = [[0, 22, 14, 40], [0.1, 45, 27, 82], [0.24, 84, 38, 112], [0.4, 140, 58, 116], [0.55, 196, 84, 104], [0.68, 224, 124, 66], [0.8, 240, 162, 94], [0.91, 248, 210, 160], [1, 252, 238, 214]];
  function ink(v) { let i = 1; while (i < INK.length - 1 && v > INK[i][0]) i++; const a = INK[i - 1], b = INK[i], t = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * t)); }
  const sheets = {};
  function sheet(p, cold) {                                              // one strip with every size of the dot, p pixels wide each
    const key = p + (cold ? "c" : ""); if (sheets[key]) return sheets[key]; const c = canvas(p * (N + 1), p), x = c.getContext("2d");
    for (let l = 1; l <= N; l++) { const q = l / N, [r, g, b] = ink(q); x.fillStyle = cold ? `rgb(${Math.round(b * 0.5 + r * 0.22)},${g},${Math.round(r * 0.75 + b * 0.25)})` : `rgb(${r},${g},${b})`; x.beginPath(); x.arc((l + 0.5) * p, p / 2, (0.05 + 0.425 * Math.pow(Math.min(1, q / 0.8), 0.75)) * p, 0, TAU); x.fill(); }
    return sheets[key] = c;
  }
  const tiles = {}, BG = [10, 10, 11];
  function tile(p) {                                                     // the same strip as plain pixels on the page's black: thousands of dots are copied faster than drawn
    if (tiles[p]) return tiles[p]; const c = canvas(p * (N + 1), p), x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = `rgb(${BG.join(",")})`; x.fillRect(0, 0, c.width, p); x.drawImage(sheet(p), 0, 0); const d = new Uint32Array(x.getImageData(0, 0, c.width, p).data.buffer), w = c.width;
    return tiles[p] = Array.from({ length: N + 1 }, (_, l) => { const t = new Uint32Array(p * p); for (let y = 0; y < p; y++) t.set(d.subarray(y * w + l * p, y * w + l * p + p), y * p); return t; });
  }
  function field(x, v, cols, rows, p, ox, oy) { const s = sheet(p); for (let j = 0, k = 0; j < rows; j++) for (let i = 0; i < cols; i++, k++) { const l = Math.round(clamp(v[k], 0, 1) * N); if (l > 0) x.drawImage(s, l * p, 0, p, p, (ox || 0) + i * p, (oy || 0) + j * p, p, p); } }

  /* ---------------------------------------------------------------- the glowing cloud behind them */
  const NS = 256; let noise = null, lo = 0.3, hi = 0.7;
  function makeNoise() {
    noise = new Float32Array(NS * NS); let s = 41; const r = () => (s = s * 16807 % 2147483647) / 2147483647; let a = 1, sum = 0;
    for (let n = 8; n <= 128; n *= 2) {
      const g = new Float32Array(n * n).map(r), st = NS / n; sum += a;
      for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) { const u = x / st, v = y / st, i = u | 0, j = v | 0, f = u - i, h = v - j, fu = f * f * (3 - 2 * f), hv = h * h * (3 - 2 * h), i1 = (i + 1) % n, j1 = (j + 1) % n; noise[y * NS + x] += a * ((g[j * n + i] * (1 - fu) + g[j * n + i1] * fu) * (1 - hv) + (g[j1 * n + i] * (1 - fu) + g[j1 * n + i1] * fu) * hv); }
      a *= 0.5;
    }
    for (let i = 0; i < noise.length; i++) noise[i] /= sum; const q = [...noise].sort((a, b) => a - b); lo = q[Math.floor(q.length * 0.03)]; hi = q[Math.floor(q.length * 0.97)];
  }
  function at(x, y) { x = ((x % NS) + NS) % NS; y = ((y % NS) + NS) % NS; const i = x | 0, j = y | 0, f = x - i, h = y - j, i1 = (i + 1) & 255, j1 = (j + 1) & 255; return (noise[j * NS + i] * (1 - f) + noise[j * NS + i1] * f) * (1 - h) + (noise[j1 * NS + i] * (1 - f) + noise[j1 * NS + i1] * f) * h; }
  const K = 32 / 1185;                                                  // one big wave of the cloud is 1185 units wide
  function cloud(X, Y, t, left) {
    const u = X * K, v = Y * K, a = at(u + 61, v + 17) - 0.5, b = at(u + 140, v + 99) - 0.5, q = clamp((at(u + 7 + a * 44 + Math.cos(t * 0.21) * 1.6, v + 31 + b * 44 + Math.sin(t * 0.21) * 1.6) - lo) / (hi - lo), 0, 1);
    const core = Math.exp(-(((X - 2205) / 560) ** 2 + ((Y - 740) / 540) ** 2)), wide = Math.exp(-(((X - 2230) / 1020) ** 2 + ((Y - 640) / 760) ** 2)), e = 1 / (1 + Math.exp(-(q - 0.4) / 0.035));
    let z = e * (0.16 + 0.42 * wide + 0.55 * core) * (0.58 + 0.6 * q) + (1 - e) * (0.03 + 0.2 * wide + 0.14 * core) * (0.4 + q);
    if (left) z *= 1 / (1 + Math.exp(-(X + a * 2600 - 1190) / 210)); return z;
  }

  /* ---------------------------------------------------------------- who the water shows: a small picture turned over, then dots */
  let small = null, sx = null, guise = null;
  function mask() {                                                      // the head of MIMIC as light and shade, without a face
    if (guise) return guise; const i = St.IMG.mimic; if (!i) return null; const w = 410, h = 320, c = canvas(w, h), x = c.getContext("2d"), k = 820 / i.naturalWidth / 2; x.drawImage(i, 0, 0, i.naturalWidth * k, i.naturalHeight * k);
    const d = x.getImageData(0, 0, w, h), p = d.data, v = new Float32Array(w * h), al = new Float32Array(w * h);
    for (let n = 0; n < v.length; n++) { const r = p[n * 4], g = p[n * 4 + 1], b = p[n * 4 + 2], l = (r * 0.35 + g * 0.45 + b * 0.2) / 255, pink = clamp((r - g - 70) / 90, 0, 1), y = (n / w | 0) * 2; al[n] = p[n * 4 + 3] / 255 * clamp((594 - y) / 8, 0, 1); v[n] = (0.1 + 0.74 * Math.pow(clamp((l - 0.5) / 0.46, 0, 1), 1.35)) * (1 - pink) + 0.78 * pink; }
    for (let y = 0; y < h; y++) for (let a = 0; a < w; a++) { const n = y * w + a, m = y * w + clamp(w - a, 0, w - 1), e = al[n] > 0.5 && (al[clamp(n - 5, 0, al.length - 1)] < 0.5 || al[clamp(n + 5, 0, al.length - 1)] < 0.5 || al[Math.max(0, n - w * 5)] < 0.5) && y < 270, z = Math.round(255 * Math.max(v[n], v[m], e ? 0.6 : 0)); p[n * 4] = p[n * 4 + 1] = p[n * 4 + 2] = z; p[n * 4 + 3] = 255 * al[n]; }
    x.putImageData(d, 0, 0); x.fillStyle = "#000"; x.beginPath(); x.ellipse(205, 223, 83, 59, 0, 0, TAU); x.fill(); x.fillStyle = "#e6e6e6"; [47, 363].forEach(a => { x.beginPath(); x.arc(a, 128, 24, 0, TAU); x.fill(); }); return guise = c;
  }
  function grin(x, eye, g, laugh) {                                      // x: a context where the visor is 820 units wide; eye and g go 0..1
    x.fillStyle = "#fff"; [-1, 1].forEach(s => { if (eye < 0.05) return; x.beginPath(); [[136, -64], [104, -86], [52, -50], [28, -13], [66, -21], [112, -34]].forEach(([a, b]) => x.lineTo(410 + s * a, 452 - 40 + (b + 40) * eye - 4 * laugh)); x.fill(); });
    if (g < 0.02) return; const w = 140 * g, jaw = 118 + 22 * laugh; x.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 12 - 1; x.lineTo(410 + t * w, 450 + 34 * Math.pow(1 - t * t, 0.9)); } for (let i = 24; i >= 0; i--) { const t = i / 12 - 1; x.lineTo(410 + t * w, 450 + jaw * Math.pow(1 - t * t, 0.6)); } x.fill(); x.strokeStyle = "#000"; x.lineWidth = 13; [-94, -47, 0, 47, 94].forEach(a => { x.beginPath(); x.moveTo(410 + a, 440); x.lineTo(410 + a, 600); x.stroke(); });
  }
  // values of the puddle, row by row under the floor. show: how much of the mask is out (0..1)
  function puddle(v, cols, from, rows, U, t, o) {
    const w = cols, h = Math.ceil(FLOOR / U.d) + 1; if (!small || small.width !== w || small.height !== h) { small = canvas(w, h); sx = small.getContext("2d", { willReadFrequently: true }); }
    const x = sx; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.imageSmoothingQuality = "high"; const u = 1 / U.d; x.setTransform(u, 0, 0, u, -U.x0 * u, h - FLOOR * u);
    const stand = (p, X) => { const c = St.bodyOf(p), k = 1.812 * (o.k || 1); x.save(); x.translate(X, FLOOR + 4); x.rotate(p.rot || 0); x.drawImage(c, -c.width / 2 * k - 2, -c.height * k + 13, c.width * k, c.height * k); x.restore(); };
    for (const [who, X, show] of o.cast) { if (show > 0 && mask()) { x.save(); x.beginPath(); x.rect(U.x0, FLOOR - 86, 9000, 90); x.clip(); stand(who, X); x.restore(); const m = 1.43 * (o.k || 1); x.save(); x.translate(X - 410 * m * 0.92, FLOOR - 52 - 592 * m); x.scale(m * 0.92, m); x.drawImage(mask(), 0, 0, 820, 640); grin(x, clamp(show * 2, 0, 1), clamp(show * 2 - 1, 0, 1), show >= 1 ? Math.sin(t * 7) : 0); x.restore(); } else stand(who, X); }
    const d = x.getImageData(0, 0, w, h).data, get = (i, j) => { if (i < 0 || j < 0 || i >= w || j >= h) return 0; const n = (j * w + i) * 4, a = d[n + 3] / 255; return a < 0.02 ? -1 : (0.13 + 0.84 * Math.pow((d[n] * 0.35 + d[n + 1] * 0.45 + d[n + 2] * 0.2) / 255, 0.95)) * a; };
    for (let j = 0; j < rows; j++) {
      const Yd = (j + 0.5) * U.d, q = clamp(Yd / 664, 0, 1.4), srcY = h - 1 - Yd / KW / U.d;
      for (let i = 0; i < cols; i++) {
        const X = U.x0 + (i + 0.5) * U.d, dx = RM ? 0 : (3 + 13 * q) * Math.sin(Yd / (9 + 13 * q) + Math.sin(X / 310) * 1.3 - 2.6 * t) + (2 + 7 * q) * Math.sin(Yd / 5.3 + X / 190 + 2 * t), fx = i + dx / U.d, a = Math.floor(fx), b = Math.round(srcY), g1 = get(a, b), g2 = get(a + 1, b), f = fx - a, back = cloud(X, FLOOR - Yd / KW, t, U.left) * 0.33 * o.light;
        let z = (g1 < 0 ? back : g1 || back) * (1 - f) + (g2 < 0 ? back : g2 || back) * f, ring = 0; for (const [, c] of o.cast) { const rho = Math.hypot((X - c) / 560, Yd / 104); for (let n = 0; n < 3; n++) { const e = ((n / 3 + t * 0.28) % 1), m = (rho - 0.35 - 2.1 * e) / 0.07; if (m > -2 && m < 2) ring += 0.3 * Math.sin(Math.PI * Math.min(1, e * 1.15)) * (1 - e) * Math.exp(-m * m); } }
        z = z * (1 - 0.34 * Math.min(1, q)) * clamp(0.55 + Yd / 60, 0, 1) * (0.9 + 0.1 * Math.sin(Yd / 11 + Math.sin(X / 420) * 1.6 - 2 * t)) * (0.35 + 0.65 * o.light) + ring * (0.35 + 0.65 * Math.min(1, z * 2)) * o.light;
        if (U.left) z *= 1 / (1 + Math.exp(-(X + (at(X * K + 33, j * 1.3) - 0.5) * 900 - 1240) / 120)); v[(from + j) * cols + i] = z * clamp((U.yEnd - Yd) / 220, 0, 1);
      }
    }
  }

  /* ---------------------------------------------------------------- the title screen */
  const Title = { on: false, show: 0, light: 1, t: 0 }; let layer = null, lx = null, seen = null, U = null, vals = null, tick = -1, shade = null, px = null;
  function layout() {                                                    // where the poster lies on this screen
    const V = St.V, wide = V.W / V.H > 1.15, box = e => { const n = document.querySelector(e), b = n && n.getBoundingClientRect(); return b && b.height ? b : null; }, hi = !wide && box(".boot .bh"), lo = !wide && (box("#boot-go") || box("#pick"));
    let s = wide ? Math.min(V.W * 0.54 / SPAN, V.H * 0.47 / 832) : Math.min(V.W * 0.93 / SPAN, V.H * 0.37 / 832), fy = V.H * (wide ? 0.645 : 0.612); const cx = wide ? V.W * 0.685 : V.W / 2;
    if (hi && lo) { const a = hi.bottom * V.dpr, h = lo.top * V.dpr - a; s = Math.min(s, h / 1330); fy = a + h * 0.5 + 180 * s; }      // a phone: the pair and its puddle share the room between the words and the button
    const p = Math.max(4, Math.round((wide ? 8.4 : 6.4) * V.dpr)), cols = Math.ceil(V.W / p), up = Math.ceil(fy / p), rows = Math.ceil(V.H / p) + 1, oy = Math.round(fy - up * p);
    U = { s, p, cols, rows, up, oy, d: p / s, x0: CX - cx / s, y0: FLOOR - up * p / s, yEnd: (V.H - fy) / s - (wide ? 40 : (hi && lo ? V.H - lo.top * V.dpr - 30 * V.dpr : 130 * V.dpr) / s), left: wide, cx, fy, W: V.W, H: V.H, dim: Float32Array.from({ length: up }, (_, j) => hi ? clamp(((j + 0.5) * p + oy - hi.bottom * V.dpr) / (70 * V.dpr) + 0.22, 0.22, 1) : 1) };      // dim: the cloud is quiet behind the words
    layer = canvas(V.W, rows * p); lx = layer.getContext("2d", { alpha: false }); lx.fillStyle = `rgb(${BG.join(",")})`; lx.fillRect(0, 0, layer.width, layer.height); shade = lx.getImageData(0, 0, layer.width, layer.height); px = new Uint32Array(shade.data.buffer); seen = new Int8Array(cols * rows); vals = new Float32Array(cols * rows);
    tick = -1; const w = v => (v - V.W / 2) / V.s, k = 790 * s / 436 / V.s; [[A.proofy, 1706], [A.fake, 2610]].forEach(([o, X]) => { o.x = w(cx + (X - CX) * s); o.k = k; o.y = (fy - V.H / 2) / V.s + V.cy - 430 * k * 0.5 + 3; });
  }
  function draw(g, dt) {
    const V = St.V; if (!U || U.W !== V.W || U.H !== V.H) layout(); const t = Title.t += dt, u = U; const sway = RM ? 0 : Math.sin(t * 4.6); [A.proofy, A.fake].forEach(o => { o.rot = sway * 0.028; o.sy = 1 + sway * 0.008; }); A.fake.blinkNow = A.proofy.blinkNow; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#0a0a0b"; g.fillRect(0, 0, V.W, V.H);
    // twenty pictures a second are enough for water and light, so the work is spread over three frames: light, water, paint
    const all = tick < 0, ph = tick = all ? 2 : (tick + 1) % 3;
    if (all || ph === 0) { for (let j = 0, n = 0; j < u.up; j++) for (let i = 0, k = Title.light * u.dim[j]; i < u.cols; i++, n++) vals[n] = cloud(u.x0 + (i + 0.5) * u.d, u.y0 + (j + 0.5) * u.d, t, u.left) * k; }
    if (all || ph === 1) puddle(vals, u.cols, u.up, u.rows - u.up, u, t, { cast: [[A.proofy, 1706, 0], [A.fake, 2610, Title.show]], light: Title.light });
    if (all || ph === 2) {
      const s = tile(u.p), p = u.p, w = layer.width, h = layer.height; let a = 1e9, b = -1;
      for (let j = 0, n = 0; j < u.rows; j++) for (let i = 0; i < u.cols; i++, n++) {
        const z = clamp(vals[n], 0, 1) * N; if (Math.abs(z - seen[n]) < 0.72 && !(z < 0.4 && seen[n])) continue; const l = Math.round(z); if (l === seen[n]) continue; seen[n] = l; if (j < a) a = j; b = j;
        const src = s[l], x = i * p, m = Math.min(p, w - x), y1 = Math.min(p, h - j * p); for (let y = 0; y < y1; y++) { const o = (j * p + y) * w + x, k = y * p; for (let q = 0; q < m; q++) px[o + q] = src[k + q]; }
      }
      if (b >= 0) lx.putImageData(shade, 0, 0, 0, a * p, w, (b - a + 1) * p);
    }
    g.drawImage(layer, 0, u.oy);
  }
  const relayout = () => { U = null; };

  /* ---------------------------------------------------------------- the flash: dots swallow the screen, and behind them is another place */
  let wipe = null;
  function flash(mid, o) {
    o = o || {}; return new Promise(res => { if (wipe) { wipe.mid && wipe.mid(); wipe.res(); } wipe = { t: 0, in: o.in || 0.26, out: o.out || 0.5, x: o.x == null ? St.V.W / 2 : o.x * St.V.dpr, y: o.y == null ? St.V.H * 0.55 : o.y * St.V.dpr, mid, res, dark: !!o.dark }; });
  }
  function drawFlash(g, dt) {
    if (!wipe) return; const w = wipe, V = St.V; w.t += dt; g.setTransform(1, 0, 0, 1, 0, 0); const far = Math.hypot(Math.max(w.x, V.W - w.x), Math.max(w.y, V.H - w.y));
    if (w.t >= w.in && w.mid) { const m = w.mid; w.mid = null; m(); w.t = w.in; } const a = clamp(w.t / w.in, 0, 1), b = clamp((w.t - w.in) / w.out, 0, 1);
    if (RM) { g.globalAlpha = b > 0 ? 1 - b : a; g.fillStyle = "#0a0a0b"; g.fillRect(0, 0, V.W, V.H); g.globalAlpha = 1; }
    else if (a >= 1 && b < 0.04) { g.fillStyle = "#fceed6"; g.fillRect(0, 0, V.W, V.H); }
    else {
      const p = Math.max(8, Math.round(Math.max(9, Math.min(V.W, V.H) / V.dpr / 46) * V.dpr)), s = sheet(p), cols = Math.ceil(V.W / p), rows = Math.ceil(V.H / p), R = (far + 260 * V.dpr) * a * a, soft = 200 * V.dpr; if (w.dark && b > 0) { g.globalAlpha = 1 - b * b; g.fillStyle = "#0a0a0b"; g.fillRect(0, 0, V.W, V.H); g.globalAlpha = 1; }
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const d = Math.hypot((i + 0.5) * p - w.x, (j + 0.5) * p - w.y), z = b > 0 ? (1 - b) * clamp(1.25 - d / (far * (1.5 - b)), 0, 1) : clamp((R - d) / soft, 0, 1), l = Math.round(clamp(z, 0, 1) * N); if (l > 0) g.drawImage(s, l * p, 0, p, p, i * p, j * p, p, p); }
    }
    if (b >= 1) { wipe = null; w.res(); }
  }

  const cover = o => new Promise(res => { flash(res, o); });

  // the glow nobody can buy: a halo of dots around Proofy
  let halo0 = null, hx = null, ht = -1;
  function halo(t, cold) {
    const n = 46, p = 10; if (!halo0) { halo0 = canvas(n * p, n * p); hx = halo0.getContext("2d"); } if (t - ht < 0.05 && t >= ht) return halo0; ht = t; hx.clearRect(0, 0, n * p, n * p); const s = sheet(p, cold), b = RM ? 0 : t;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, r = Math.hypot(x * 1.03, y), a = Math.atan2(y, x); if (r < 0.36 || r > 0.98) continue; const w = 0.5 + 0.5 * Math.sin(a * 3 + r * 9 - b * 2.2) * Math.cos(a * 2 - b * 0.7), z = Math.pow(clamp((0.97 - r) / 0.55, 0, 1), 1.35) * (0.62 + 0.5 * w), l = Math.round(clamp(z, 0, 1) * N); if (l > 0) hx.drawImage(s, l * p, 0, p, p, i * p, j * p, p, p); }
    return halo0;
  }

  /* ---------------------------------------------------------------- the picture to share: the result of a night as a poster, 1600 x 900 */
  function poster(o) {                                                   // {who, dead, score, head, line, sub, beat, url, logo}
    const c = canvas(1600, 900), x = c.getContext("2d"), p = 10, d = 20, cols = 160, rows = 90, up = 57, u = { s: 0.5, p, cols, rows, up, d, x0: 0, y0: FLOOR - up * d, yEnd: 700, left: true }, v = new Float32Array(cols * rows), t = 3 + ((o.score || 40) % 97) / 7;
    x.fillStyle = "#0a0a0b"; x.fillRect(0, 0, 1600, 900); for (let j = 0, n = 0; j < up; j++) for (let i = 0; i < cols; i++, n++) v[n] = cloud(u.x0 + (i + 0.5) * d, u.y0 + (j + 0.5) * d, t, true) * (o.dead ? 0.55 : 1);
    const pair = o.pair, k = pair ? 0.94 : o.who.hat && o.who.hat !== "shades" ? 1.06 : 1.24, cast = pair ? [[pair[0], 1760, 0], [pair[1], 2640, 0]] : [[o.who, CX, o.dead ? 1 : 0]], TW = pair ? 560 : 640; puddle(v, cols, up, rows - up, u, t, { cast, light: o.dead ? 0.7 : 1, k }); field(x, v, cols, rows, p, 0, 0);
    if (pair) { const X = cast[o.pick][1] / 2, s = sheet(16); for (let i = 0; i < 62; i++) { const a = i / 62 * TAU, w = 0.62 + 0.38 * Math.sin(a * 2 + 1); x.drawImage(s, Math.round(N * w) * 16, 0, 16, 16, X + Math.cos(a) * 208 - 8, 356 + Math.sin(a) * 250 - 8, 16, 16); } }
    cast.forEach(([w, X]) => { const b = St.bodyOf(w), q = 1.812 * k * 0.5; x.drawImage(b, X / 2 - b.width / 2 * q - 1, (up * p) + 4 - b.height * q + 6, b.width * q, b.height * q); });
    x.textBaseline = "alphabetic"; x.textAlign = "left"; const fitText = (s, f, size, w) => { let z = size; do { x.font = f.replace("$", z); z -= 2; } while (x.measureText(s).width > w && z > 20); };
    if (o.logo) { x.save(); x.beginPath(); x.arc(116, 112, 36, 0, TAU); x.clip(); x.drawImage(o.logo, 80, 76, 72, 72); x.restore(); } x.fillStyle = "#f2f2f3"; x.font = `800 34px ${FD}`; x.fillText(o.title, 170, 124);
    x.fillStyle = "#ffffff"; fitText(o.head, `800 $px ${FD}`, pair ? 64 : 76, TW); x.fillText(o.head, 78, 318); const s = o.big || T.num(o.score), gr = x.createLinearGradient(78, 340, 640, 500); gr.addColorStop(0, "#ffe6c4"); gr.addColorStop(0.55, "#f39a5c"); gr.addColorStop(1, "#ff6f8f"); x.fillStyle = gr; fitText(s, `800 $px ${FD}`, 176, TW); x.fillText(s, 72, 486);
    x.fillStyle = "#e9e7ec"; fitText(o.line, `700 $px ${FD}`, pair ? 60 : 32, TW - 20); x.fillText(o.line, 80, pair ? 566 : 548); x.fillStyle = pair ? "#ffd9ac" : "#b9b5c4"; fitText(o.sub, `${pair ? 600 : 500} $px ${FD}`, pair ? 44 : 27, TW - 20); x.fillText(o.sub, 80, pair ? 628 : 590);
    x.fillStyle = pair ? "#ffffff" : "#ffd9ac"; fitText(o.beat, `800 $px ${FD}`, pair ? 52 : 46, TW - 20); x.fillText(o.beat, 80, 762); x.fillStyle = "#9a97a3"; x.font = `500 21px ${FM}`; x.fillText(o.url, 82, 812); return c;
  }

  root.QDots = { cover, poster, halo, Title, draw, relayout, flash, drawFlash, cloud, field, ink, mask, grin, puddle, N, CX, FLOOR, KW, canvas, FD, FM, get busy() { return !!wipe; } };
  makeNoise();
})(window);
