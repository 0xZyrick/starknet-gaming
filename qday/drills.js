/* Proofy: Q-Day — the road to Starknet L1: six drills on a screen made of dots. One finger, about twenty seconds each.
 * Four of them are the design rules of the L1 (simplicity, deliberation, agility, vigilance), two are about AI and quantum machines.
 * A drill is a function that gets `api` and returns {draw, tap, key}. The pictures are drawn small with ordinary shapes; `screen` turns them into dots.
 */
(function (root) {
  "use strict";
  const St = root.QStage, D = root.QDots, T = root.QText, Snd = root.QSound, t = T.T, L = T.L, TAU = Math.PI * 2, clamp = St.clamp, RM = St.RM;
  const K = 4, GW = 56, GH = 42, W = GW * K, H = GH * K, N = 22;         // dots across and down; the small picture is drawn four times larger
  const PINK = "#ff2d8a", ICE = "#73e4ff", GREEN = "#7ddca6", gray = v => { const n = Math.round(clamp(v, 0, 1) * 255); return `rgb(${n},${n},${n})`; }, ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;

  /* ---------------------------------------------------------------- the screen */
  const masks = {};
  function mask(p) {                                                     // how much every size of the dot covers a cell of p x p pixels
    if (masks[p]) return masks[p]; const c = D.canvas(p * (N + 1), p), x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; for (let l = 1; l <= N; l++) { x.beginPath(); x.arc((l + 0.5) * p, p / 2, (0.05 + 0.425 * Math.pow(Math.min(1, l / N / 0.8), 0.75)) * p, 0, TAU); x.fill(); }
    const d = x.getImageData(0, 0, c.width, p).data; return masks[p] = Array.from({ length: N + 1 }, (_, l) => { const m = new Uint8Array(p * p); for (let i = 0; i < p * p; i++) m[i] = d[((i / p | 0) * c.width + l * p + i % p) * 4 + 3]; return m; });
  }
  function screen(cv, gw, gh) {
    gw = gw || GW; gh = gh || GH; const a = D.canvas(gw * K, gh * K), x = a.getContext("2d"), b = D.canvas(gw * 2, gh * 2), bx = b.getContext("2d"), c = D.canvas(gw, gh), cx = c.getContext("2d", { willReadFrequently: true }), g = cv.getContext("2d", { alpha: false }); let p = 0, out = null, px = null;
    return { x, w: gw * K, h: gh * K, paint() {
      const q = clamp(Math.floor((cv.clientWidth || 320) * Math.min(2, root.devicePixelRatio || 1) / gw), 3, 22); if (q !== p) { p = q; cv.width = gw * p; cv.height = gh * p; out = g.createImageData(cv.width, cv.height); px = new Uint32Array(out.data.buffer); }
      bx.clearRect(0, 0, b.width, b.height); bx.drawImage(a, 0, 0, b.width, b.height); cx.clearRect(0, 0, gw, gh); cx.drawImage(b, 0, 0, gw, gh); const s = cx.getImageData(0, 0, gw, gh).data, M = mask(p), w = cv.width;
      for (let j = 0, n = 0; j < gh; j++) for (let i = 0; i < gw; i++, n += 4) {
        let R = s[n], G = s[n + 1], B = s[n + 2]; const hi = Math.max(R, G, B), v = (R * 0.35 + G * 0.45 + B * 0.2) / 255, l = Math.max(1, Math.round(v * N));
        if (hi - Math.min(R, G, B) < 26) [R, G, B] = v < 0.05 ? [40, 28, 66] : D.ink(0.12 + v * 0.88); else { const k = 255 * (0.5 + 0.5 * Math.min(1, v * 1.7)) / hi; R *= k; G *= k; B *= k; }
        const m = M[l]; for (let y = 0; y < p; y++) { let o = (j * p + y) * w + i * p, u = y * p; for (let e = 0; e < p; e++, o++, u++) { const f = m[u] / 255; px[o] = -16777216 | (9 + (B - 9) * f) << 16 | (6 + (G - 6) * f) << 8 | (12 + (R - 12) * f); } }
      }
      g.putImageData(out, 0, 0);
    } };
  }

  /* ---------------------------------------------------------------- shapes */
  function pen(x) {
    const o = {
      box(a, b, w, h, v, r) { x.fillStyle = typeof v === "number" ? gray(v) : v; x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r || 0) : x.rect(a, b, w, h); x.fill(); },
      disc(a, b, r, v) { x.fillStyle = typeof v === "number" ? gray(v) : v; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); },
      ring(a, b, r, w, v, k) { x.strokeStyle = typeof v === "number" ? gray(v) : v; x.lineWidth = w; x.lineCap = "butt"; x.beginPath(); x.arc(a, b, r, -Math.PI / 2, -Math.PI / 2 + TAU * (k == null ? 1 : clamp(k, 0.001, 1))); x.stroke(); },
      line(a, b, c, d, w, v) { x.strokeStyle = typeof v === "number" ? gray(v) : v; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); },
      poly(p, v) { x.fillStyle = typeof v === "number" ? gray(v) : v; x.beginPath(); p.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill(); },
      mimic(a, b, w, k, g, laugh, al) { const m = D.mask(); if (!m) return; x.save(); x.globalAlpha = al == null ? 1 : al; x.translate(a - w / 2, b - w * 0.39); x.scale(w / 820, w / 820); x.drawImage(pinkMask(m), 0, 0, 820, 640); x.fillStyle = "#14060e"; x.beginPath(); x.ellipse(410, 446, 166, 118, 0, 0, TAU); x.fill(); D.grin(x, k, g, laugh); x.restore(); },
      lock(a, b, s, v, open, mark, hot) {                                // a padlock: s is half of its width
        const sh = open * s * 0.5; x.save(); x.translate(a, b); if (open) { x.save(); x.translate(s * 0.62, -s * 0.5); x.rotate(open * 0.6); x.translate(-s * 0.62, s * 0.5); }
        x.strokeStyle = typeof v === "number" ? gray(v * 0.86) : v; x.lineWidth = s * 0.3; x.lineCap = "butt"; x.beginPath(); x.arc(0, -s * 0.62 - sh, s * 0.6, Math.PI, 0); x.lineTo(s * 0.6, -s * 0.2); x.moveTo(-s * 0.6, -s * 0.62 - sh); x.lineTo(-s * 0.6, -s * (0.2 + open * 0.5)); x.stroke(); if (open) x.restore();
        o.box(-s, -s * 0.34, s * 2, s * 1.5, v, s * 0.26); if (hot > 0) { x.save(); x.globalAlpha = hot; o.box(-s, -s * 0.34, s * 2, s * 1.5, ICE, s * 0.26); x.restore(); }
        x.fillStyle = "#000"; const c = s * 0.4; if (mark === 1) { x.beginPath(); x.moveTo(0, c - s * 0.42); x.lineTo(s * 0.44, c + s * 0.36); x.lineTo(-s * 0.44, c + s * 0.36); x.fill(); } else if (mark === 2) x.fillRect(-s * 0.34, c - s * 0.34, s * 0.68, s * 0.68); else if (mark === 0) { x.beginPath(); x.arc(0, c, s * 0.38, 0, TAU); x.fill(); } else { x.beginPath(); x.arc(0, c - s * 0.12, s * 0.2, 0, TAU); x.fill(); x.fillRect(-s * 0.09, c - s * 0.1, s * 0.18, s * 0.5); }
        x.restore();
      },
      eye(a, b, r, shut, lx, ly) { o.disc(a, b, r * 1.35, "#0d3a4a"); o.ring(a, b, r, r * 0.34, ICE); x.save(); x.beginPath(); x.arc(a, b, r * 0.84, 0, TAU); x.clip(); o.disc(a + (lx || 0) * r * 0.32, b + (ly || 0) * r * 0.32, r * 0.46, 1); o.box(a - r, b - r, r * 2, r * 2 * shut, "#0f5064"); x.restore(); },
      coin(a, b, r, v) { o.disc(a, b, r, v == null ? 1 : v); o.line(a - r * 0.4, b + r * 0.15, a + r * 0.4, b - r * 0.15, r * 0.34, 0); },
      num(s, a, b, v, q) { const z = q || K, w = s.length * 6 * z - z; let c = a - w / 2; x.fillStyle = typeof v === "number" ? gray(v) : v; for (const ch of s) { (FONT[ch] || []).forEach((row, j) => { for (let i = 0; i < 5; i++) if (row >> (4 - i) & 1) x.fillRect(Math.round(c / z) * z + i * z, Math.round(b / z) * z + j * z, z, z); }); c += (ch === ":" ? 4 : 6) * z; } }
    }; return o;
  }
  let pm = null; const pinkMask = m => { if (pm) return pm; pm = D.canvas(m.width, m.height); const x = pm.getContext("2d"); x.drawImage(m, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(255,45,138,.55)"; x.fillRect(0, 0, pm.width, pm.height); return pm; };
  const FONT = { 0: [14, 17, 17, 17, 17, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [14, 17, 1, 6, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12], ":": [0, 8, 8, 0, 8, 8, 0] };

  /* ---------------------------------------------------------------- the drills */
  const PLAY = {
    // an "assistant" writes to you. Every hook you find takes a piece of his mask off
    ai(api) {
      const d = T.DRILLS.ai, P = api.pen, x = api.x; let found = 0, k = 0, gl = 0, away = 0, done = false;
      api.ui(`<p class="hook">${d.msg.map((m, i) => `<button type="button" data-m="${i}">${api.esc(L(m[0]))}</button>`).join(" ")}</p><p class="d-note" id="d-note" role="status"></p>`);
      api.qa("[data-m]").forEach(b => { b.onclick = () => { if (done || b.classList.contains("on")) return; const m = d.msg[+b.dataset.m]; api.q("#d-note").textContent = L(m[2]); if (m[1]) { b.classList.add("on"); found++; gl = 1; Snd.play("ok"); Snd.play("glitch"); if (found === 3) { done = true; api.after(900, () => { Snd.play("whoosh", 1); away = 0.001; }); api.after(1500, api.win); } } else { b.classList.add("off"); gl = 0.35; Snd.play("no"); } }; });
      return { draw(dt, c) {
        k += (found / 3 - k) * Math.min(1, dt * 6); gl = Math.max(0, gl - dt * 1.6); if (away) away = Math.min(1, away + dt * 1.8); const peek = !found && c % 3.4 < 0.07 && !RM, m = peek ? 0.8 : k, talk = Math.abs(Math.sin(c * 9)) * (done ? 0 : 1), y = 84 - away * away * 190;
        if (m < 0.98) { x.globalAlpha = 1 - m; P.disc(112, y, 56, 0.5); P.disc(112, y + 4, 45, 0.82); P.ring(112, y - 2, 60, 9, 0.95, 1); P.box(96, y + 48, 32, 30, 0, 0); P.box(44, y - 16, 18, 36, 0.95, 8); P.box(162, y - 16, 18, 36, 0.95, 8); [-18, 18].forEach(a => P.disc(112 + a, y - 8, (c * 0.4) % 1 < 0.04 ? 1.5 : 6, 0)); x.strokeStyle = "#000"; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.arc(112, y + 10, 19, 0.25, Math.PI - 0.25); x.stroke(); x.fillStyle = "#000"; x.beginPath(); x.ellipse(112, y + 29, 9, 2 + talk * 6, 0, 0, TAU); x.fill(); x.globalAlpha = 1; }
        if (m > 0.02) P.mimic(112, y, 206, 1, 1, done ? 1 : talk, Math.min(1, m * 1.1));
        if (away > 0.55) { const u = ease(Math.min(1, (away - 0.55) / 0.45)); x.globalAlpha = u; P.ring(112, 84, 50, 10, 1, u); P.line(90, 86, 106, 102, 11, 1); P.line(106, 102, 136, 68, 11, 1); x.globalAlpha = 1; }      // he is gone: all clear
        if (gl > 0.02 && !RM) for (let i = 0; i < 7; i++) { const yy = Math.random() * H, h = 4 + Math.random() * 14, o = (Math.random() - 0.5) * 70 * gl; x.drawImage(x.canvas, 0, yy, W, h, o, yy, W, h); }
      } };
    },
    // you play the bad guy: the old lock has a shortcut, the new one has not
    qc(api) {
      const d = T.DRILLS.qc, P = api.pen, x = api.x, NEED = 7, HARD = 9; let n = 0, ph = 0, hit = 0, open = 0, slide = 0, sleepy = 0; api.label(L(d.old));
      const tap = () => {
        if (ph === 0) { n++; hit = 1; Snd.play("charge", n / NEED); Snd.play("tap", n); if (n >= NEED) { ph = 1; Snd.play("clank"); Snd.play("burn"); api.label(L(d.broke), "bad"); api.after(1500, () => { ph = 2; n = 0; Snd.play("whoosh", 0); api.label(L(d.fresh)); api.after(380, () => { ph = 3; }); }); } }
        else if (ph === 3) { n++; hit = 1; Snd.play("fizz"); api.label(`${L(d.guess).replace("{n}", n)} ${T.lang === "uk" ? "340 282 366 920 938 463 463 374 607 431 768 211 456" : "340,282,366,920,938,463,463,374,607,431,768,211,456"}`); if (n >= HARD) { ph = 4; Snd.play("frost"); api.after(1100, api.win); } }
      };
      return { tap, key: tap, draw(dt, c) {
        hit = Math.max(0, hit - dt * 3.4); if (ph === 1) open = Math.min(1, open + dt * 4); if (ph >= 2) slide = Math.min(1, slide + dt * 2.8); sleepy += ((ph >= 4 ? 1 : ph === 3 ? n / HARD * 0.72 : 0) - sleepy) * Math.min(1, dt * 5); const sh = hit * 3 * Math.sin(c * 60) * (RM ? 0 : 1);
        P.eye(112, 22, 17, sleepy, 0, 0.8); const old = 112 - ease(slide) * 220, nw = 112 + (1 - ease(slide)) * 220;
        if (hit > 0.02) { x.globalAlpha = Math.min(1, hit * 1.6); P.line(112, 40, 112, ph < 2 ? 112 : 78, 9, ICE); if (ph >= 3) [-1, 1].forEach(s => [0.5, 1].forEach(q => P.line(112, 80, 112 + s * 92 * q, 60 - 26 * q + (1 - hit) * 30, 5, ICE))); x.globalAlpha = 1; }
        if (ph < 3) { P.lock(old + sh, 106, 40, 0.8, ease(open), 3, ph < 2 ? n / NEED * 0.55 : 0); x.strokeStyle = "#000"; x.lineWidth = 4; for (let i = 0; i < Math.min(n, 6) && ph < 2; i++) { const a = [[-26, 98], [22, 100], [-12, 134], [28, 130], [-32, 122], [6, 94]][i]; x.beginPath(); x.moveTo(old + a[0], a[1]); x.lineTo(old + a[0] + 9, a[1] + 9); x.lineTo(old + a[0] + 2, a[1] + 17); x.stroke(); } }
        if (ph >= 2) { P.lock(nw + sh, 106, 42, 1, 0, 3, 0); x.save(); x.beginPath(); x.rect(nw - 42, 92, 84, 62); x.clip(); x.globalCompositeOperation = "source-atop"; const q = Math.floor(c * (hit > 0.1 ? 22 : 5)); for (let j = 0; j < 8; j++) for (let i = 0; i < 11; i++) if (Math.sin(i * 12.9 + j * 78.2 + q * 37.7) > 0.25) { x.fillStyle = "rgba(0,0,0,.62)"; x.fillRect(nw - 42 + i * 8, 92 + j * 8, 4, 4); } x.restore(); P.disc(nw, 117, 8, 0); P.box(nw - 4, 118, 8, 20, 0); }
      } };
    },
    // simplicity: fewer ways in
    simple(api) {
      const d = T.DRILLS.simple, P = api.pen, x = api.x, wins = Array.from({ length: 9 }, (_, i) => ({ x: 40 + i % 3 * 52, y: 18 + (i / 3 | 0) * 34, open: true, bot: 0, k: 1 })); let next = 0.5, shake = 0, over = false; const left = () => wins.filter(w => w.open).length, say = () => api.label(L(d.ways).replace("{n}", left() + 1)); say();
      const shut = w => { if (over || !w || !w.open) return; w.open = false; Snd.play(w.bot ? "pop" : "tick", w.bot ? "bot" : 9 - left()); if (w.bot) { w.bot = 0; shake = 0.5; } say(); if (!left()) { over = true; Snd.play("shield"); api.after(1000, api.win); } };
      return { tap(a, b) { shut(wins.map(w => [Math.hypot(a - w.x - 20, b - w.y - 12), w]).sort((p, q) => p[0] - q[0]).filter(q => q[0] < 34).map(q => q[1])[0]); }, key(n) { shut(wins[n - 1]); }, draw(dt, c) {
        shake = Math.max(0, shake - dt * 3); next -= dt; if (next <= 0 && !over) { const o = wins.filter(w => w.open && !w.bot); if (o.length) o[Math.random() * o.length | 0].bot = 0.001; next = 0.42 + left() * 0.06; }
        const sh = shake * 4 * Math.sin(c * 50) * (RM ? 0 : 1); P.box(22 + sh, 6, 180, 158, 0.3, 10); P.box(30 + sh, 12, 164, 152, 0.16, 6);
        wins.forEach(w => { w.k += ((w.open ? 1 : 0) - w.k) * Math.min(1, dt * 14); if (w.bot) { w.bot += dt / 1.25; if (w.bot >= 1) { w.bot = 0; shake = 1; Snd.play("bite"); const s = wins.filter(q => !q.open); if (s.length > 2) { s[Math.random() * s.length | 0].open = true; say(); } } }
          const X = w.x + sh; P.box(X - 2, w.y - 2, 44, 28, 0.42, 3); P.box(X, w.y, 40, 24, lerp(0.1, 0.96, w.k), 2); if (w.k < 0.5) { P.line(X + 4, w.y + 4, X + 36, w.y + 20, 5, 0.55); P.line(X + 36, w.y + 4, X + 4, w.y + 20, 5, 0.55); } if (w.bot) { const u = Math.sin(Math.min(1, w.bot * 2.2) * Math.PI / 2); x.save(); x.beginPath(); x.rect(X, w.y, 40, 24); x.clip(); P.box(X + 7, w.y + 26 - 24 * u, 26, 26, PINK, 8); P.disc(X + 15, w.y + 12 + 24 * (1 - u), 3.4, 1); P.disc(X + 26, w.y + 12 + 24 * (1 - u), 3.4, 1); x.restore(); } });
        P.box(92 + sh, 126, 40, 40, over ? 1 : 0.7, 6); P.coin(112 + sh, 146, 11, over ? 0.35 : 0.2);
      } };
    },
    // deliberation: a transfer that waits can be stopped
    delay(api) {
      const d = T.DRILLS.delay, P = api.pen, x = api.x; let at = -0.02, hour = 23, day = 0, ph = "idle", wait = 0, laugh = 0, safe = 0, hurry = 0;
      const chips = () => { ph = "pick"; at = -0.02; hour = 23; day = 0; api.label(L(d.set)); api.ui(`<div class="chips">${["d1", "d2", "d3"].map((k, i) => `<button class="btn ghost sm" type="button" data-d="${i}">${api.esc(L(d[k]))}</button>`).join("")}</div>`); api.qa("[data-d]").forEach(b => { b.onclick = () => pick(+b.dataset.d); }); };
      const pick = i => { if (ph !== "pick") return; Snd.play("card"); wait = [1, 24, 72][i]; ph = "night"; api.ui(""); api.label(L(d["d" + (i + 1)])); }, cancel = () => { if (ph !== "morning") return; ph = "saved"; Snd.play("ok"); Snd.play("shield"); api.ui(""); api.after(1000, api.win); };
      api.after(1100, () => { ph = "fly"; Snd.play("whoosh", 1); api.after(650, () => { api.label(L(d.gone), "bad"); Snd.play("no"); laugh = 1; }); api.after(2300, () => { laugh = 0; Snd.play("reveal"); chips(); }); });
      return { key(n) { if (ph === "pick" && n >= 1 && n <= 3) pick(n - 1); else if (ph === "morning") cancel(); }, tap() { cancel(); }, draw(dt, c) {
        if (ph === "fly") at = Math.min(1, at + dt * 2.6);
        if (ph === "night") { const was = hour; hour += dt * 3.6; if (Math.floor(hour) !== Math.floor(was)) Snd.play("tick", 1); const h = hour - 24; if (h > 3) at = Math.min(1, (h - 3) / wait); if (at >= 1) { ph = "lost"; laugh = 1; Snd.play("no"); api.label(L(d.slept), "bad"); api.after(1900, () => { laugh = 0; chips(); }); } else if (h >= 8) { hour = 32; ph = "morning"; hurry = 1; Snd.play("ring"); api.label(L(d.wake)); api.ui(`<button class="btn no wide" type="button" id="d-cancel">${api.esc(L(d.cancel))}</button>`); api.q("#d-cancel").onclick = cancel; } }
        if (ph === "morning") { day = Math.min(1, day + dt * 1.5); hurry -= dt / 7; at = Math.max(at, lerp(at, 1, dt * 0.16)); if (hurry <= 0) { ph = "lost"; laugh = 1; Snd.play("no"); api.label(L(d.gone), "bad"); api.ui(""); api.after(1500, () => { laugh = 0; chips(); }); } }
        if (ph === "saved") { at = Math.max(-0.02, at - dt * 2.6); safe = Math.min(1, safe + dt * 3); }
        P.box(0, 0, W, 100, 0.05 + day * 0.2); if (day < 0.5) [[20, 14], [52, 34], [170, 12], [200, 40], [34, 62], [186, 70]].forEach(([a, b], i) => P.disc(a, b, 2.4, 0.35 + 0.3 * Math.sin(c * 2 + i))); else P.disc(190, 70 - day * 40, 14, 1);
        const h = (Math.floor(hour) % 24 + 24) % 24; P.num(String(h).padStart(2, "0") + ":00", 116, 14, 0.95); if (ph === "morning") P.box(112 - 56 * Math.max(0, hurry), 52, 112 * Math.max(0, hurry), 7, hurry < 0.35 ? PINK : 0.8);
        P.box(8, 96, 62, 56, 0.55 + safe * 0.45, 8); P.box(14, 102, 50, 44, 0.18, 5); P.ring(39, 124, 13, 5, 0.9); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + c * (ph === "saved" ? 3 : 0.15); P.line(39, 124, 39 + Math.cos(a) * 17, 124 + Math.sin(a) * 17, 4, 0.9); }
        for (let i = 0; i < 9; i++) P.disc(80 + i * 8, 126, 2, 0.3); P.mimic(186, 124 + (ph === "saved" ? safe * 100 : 0), 84, 1, 1, laugh ? Math.abs(Math.sin(c * 12)) : 0);
        if (at > -0.01 && at < 1) P.coin(lerp(52, 176, at), 126 - Math.sin(at * Math.PI) * (ph === "fly" ? 40 : 8), 10, 1);
      } };
    },
    // agility: switch the lock before it melts
    agile(api) {
      const P = api.pen, x = api.x, X = [42, 112, 182], ROUNDS = 6; let on = 1, heat = 0, aim = 1, n = 0, gap = 0.9, boom = 0, over = 0; api.dots(ROUNDS, 0);
      const tap = i => { if (over || i < 0 || i > 2 || i === on) { if (!over && i === on) Snd.play("tick", 0); return; } if (heat < 0.12) { on = i; Snd.play("tick", 4); return; } on = i; heat = 0; gap = 0.32; n++; Snd.play("ok"); Snd.play("tap", n * 2); api.dots(ROUNDS, n); if (n >= ROUNDS) { over = 0.001; Snd.play("ko"); api.after(1300, api.win); } };
      return { tap(a) { tap(a < 77 ? 0 : a < 147 ? 1 : 2); }, key(q) { tap(q - 1); }, draw(dt, c) {
        if (over) over = Math.min(1, over + dt * 1.6); else if (gap > 0) gap -= dt; else { heat += dt / (2.3 - n * 0.19); if (heat >= 1) { heat = 0; gap = 1; boom = 1; Snd.play("burn"); } } aim += (on - aim) * Math.min(1, dt * 9); boom = Math.max(0, boom - dt * 1.4); const sh = boom * 6 * Math.sin(c * 60) * (RM ? 0 : 1), tx = 112 + (aim - 1) * 70;
        P.box(6, 70, 212, 96, 0.14, 10); P.eye(112, 24, 19, over ? ease(over) : 0, (tx - 112) / 70, 0.7); if (!over && gap <= 0) { x.globalAlpha = 0.35 + heat * 0.65; P.poly([[108, 42], [116, 42], [tx + 8 + heat * 20, 84], [tx - 8 - heat * 20, 84]], ICE); x.globalAlpha = 1; }
        X.forEach((a, i) => { const q = i === on; P.lock(a + (q ? sh : 0), 118, q ? 29 : 23, q ? 1 : 0.42, q && boom > 0.4 ? 0.8 : 0, i, q ? heat * 0.85 : 0); if (q && !over) P.ring(a, 122, 52 - heat * 14, 4, heat > 0.6 ? PINK : 0.6, 1 - heat); });
      } };
    },
    // vigilance: whom to trust, and an alarm that wins time
    watch(api) {
      const d = T.DRILLS.watch, P = api.pen, x = api.x, X = [40, 112, 184], bad = Math.random() * 3 | 0, lit = [0, 0, 0], NEED = 3; let ph = 0, n = 0, by = 1, tx = -30, go = 1, flash = [0, 0, 0], shake = 0, more = 0, gone = 0; const good = [0, 1, 2].filter(i => i !== bad);
      const tap = i => {
        if (i < 0 || i > 2 || ph === 2) return; if (ph === 0) { if (i === bad) { Snd.play("glitch"); Snd.play("no"); shake = 1; api.label(L(d.fake), "bad"); return; } if (lit[i]) return; lit[i] = 0.01; Snd.play("ok"); if (good.every(g => lit[g])) { ph = 1; tx = bad === 0 ? 250 : -30; go = tx < 0 ? 1 : -1; api.after(500, () => { api.label(L(d.now)); api.dots(NEED, 0); }); } return; }
        if (i !== bad && Math.abs(tx - X[i]) < 30) { n++; flash[i] = 1; more = 1; by = i; Snd.play("shield"); Snd.play("tap", n * 3); api.dots(NEED, n); api.label(L(d.more)); if (n >= NEED) { ph = 2; Snd.play("ko"); api.after(1300, api.win); return; } const o = good.find(g => g !== i); go = X[o] > tx ? 1 : -1; tx += go * 34; api.after(700, () => { if (ph === 1) api.label(L(d.now)); }); } else { Snd.play("no"); shake = 0.5; }
      };
      const tower = (i, k) => { const a = X[i]; P.poly([[a - 13, 112], [a + 13, 112], [a + 8, 48], [a - 8, 48]], 0.5 * k); P.box(a - 14, 38, 28, 12, 0.75 * k, 3); P.poly([[a - 16, 38], [a + 16, 38], [a, 22]], 0.6 * k); for (let j = 0; j < 3; j++) P.box(a - 3, 62 + j * 16, 6, 8, 0.1); };
      return { tap(a) { tap(a < 76 ? 0 : a < 148 ? 1 : 2); }, key(q) { tap(q - 1); }, draw(dt, c) {
        shake = Math.max(0, shake - dt * 3); more = Math.max(0, more - dt); if (ph === 1) { tx += go * dt * (48 + n * 16); const a = Math.min(...good.map(g => X[g])) - 26, b = Math.max(...good.map(g => X[g])) + 26; if (tx > b && go > 0) go = -1; if (tx < a && go < 0) go = 1; } if (ph === 2) gone = Math.min(1, gone + dt * 1.2);
        x.save(); x.translate(shake * 5 * Math.sin(c * 55) * (RM ? 0 : 1), 0); [[16, 12], [70, 8], [78, 34], [150, 14], [210, 26]].forEach(([a, b], i) => P.disc(a, b, 2.2, 0.3 + 0.25 * Math.sin(c * 2 + i)));
        X.forEach((a, i) => { if (lit[i]) lit[i] = Math.min(1, lit[i] + dt * 3); flash[i] = Math.max(0, flash[i] - dt * 1.6); const near = ph === 1 && i !== bad && Math.abs(tx - a) < 30; if (lit[i]) { x.globalAlpha = lit[i] * (0.34 + flash[i] * 0.6 + (near ? 0.25 + 0.15 * Math.sin(c * 14) : 0)); P.poly([[a - 6, 46], [a + 6, 46], [a + 32, 112], [a - 32, 112]], flash[i] > 0.3 ? GREEN : 0.9); x.globalAlpha = 1; } tower(i, 1); P.disc(a, 44, 5 + flash[i] * 8, lit[i] ? 1 : i === bad ? 0.75 : 0.25 + 0.1 * Math.sin(c * 2 + i)); });
        P.box(0, 110, W, 3, 0.55); if (ph >= 1) { const y = 104 - gone * 130; P.box(tx - 8, y - 2, 16, 12, PINK, 4); P.disc(tx, y - 8, 9, PINK); P.disc(tx - 4, y - 9, 2.4, 1); P.disc(tx + 4, y - 9, 2.4, 1); }
        // the water under them
        for (let j = 0; j < 13; j++) { const y = 114 + j * 4, o = RM ? 0 : Math.sin(j * 0.9 - c * 3) * (1 + j * 0.35); x.globalAlpha = 0.5 * (1 - j / 18); x.drawImage(x.canvas, 0, 108 - j * 6, W, 5, o, y, W, 4); } x.globalAlpha = 1; if (ph === 0) { x.save(); x.beginPath(); x.rect(0, 114, W, H); x.clip(); x.globalAlpha = 0.9; x.translate(X[bad] + (RM ? 0 : Math.sin(c * 3) * 2), 140); x.scale(1, -1); P.mimic(0, 0, 62, 1, 1, 0.4 + 0.4 * Math.sin(c * 7)); x.restore(); } x.restore();
        if (more > 0) { x.globalAlpha = Math.min(1, more * 2); P.ring(X[by], 60, 16 + (1 - more) * 60, 6, GREEN); x.globalAlpha = 1; }
      } };
    }
  };

  /* ---------------------------------------------------------------- one drill in a window. ui: {open, shut, q, qa, esc, ico} from the game */
  const ids = () => root.QRules.DRILLS;
  let key = null, stop = null;
  addEventListener("keydown", e => { if (!key || e.ctrlKey || e.metaKey || e.altKey) return; const n = +e.key; if (n >= 1 && n <= 9) { e.preventDefault(); key(n); } else if ((e.key === " " || e.key === "Enter") && !(e.target.closest && e.target.closest("button,a,input"))) { e.preventDefault(); key(1); } });
  function run(id, ui, hooks) {                                          // hooks: {win(verdict element), leave()}
    const d = T.DRILLS[id], n = ids().indexOf(id) + 1, { q, qa, esc, ico } = ui; let alive = true, last = 0, clock = 0; const timers = [];
    ui.open(`<div class="d-top"><p class="kick">${t("drill")} ${n}/6 · ${esc(L(d.rule))}</p><button class="x" type="button" id="d-x" aria-label="${t("close")}">${ico("close")}</button></div><h2>${esc(L(d.name))}</h2><p class="note" id="d-how">${esc(L(d.how))}</p><div class="dotbox"><canvas id="d-cv" tabindex="0" aria-label="${esc(L(d.how))}"></canvas><div class="d-dots" id="d-dots"></div><p class="d-lab" id="d-lab" role="status"></p></div><div id="d-ui"></div>`, "drill");
    const cv = q("#d-cv"), S = screen(cv), end = () => { alive = false; timers.forEach(clearTimeout); key = null; stop = null; }; stop = end;
    const api = { x: S.x, pen: pen(S.x), q, qa, esc, ui: h => { const e = q("#d-ui"); if (e) e.innerHTML = h; }, after: (ms, f) => { timers.push(setTimeout(() => { if (alive) f(); }, ms)); }, dots: (a, b) => { const e = q("#d-dots"); if (e) e.innerHTML = Array.from({ length: a }, (_, i) => `<i class="${i < b ? "on" : ""}"></i>`).join(""); },
      label: (s, c) => { const e = q("#d-lab"); if (!e) return; e.textContent = s; e.className = "d-lab " + (c || ""); e.style.animation = "none"; void e.offsetWidth; e.style.animation = ""; },
      win: () => { if (!alive) return; key = null; Snd.play("victory"); Snd.say("d_" + id); q("#d-lab").remove(); api.dots(0, 0); q("#d-how").remove(); api.ui(`<div class="verdict good"><b>${esc(L(d.win))}</b><p><u>${t("l1Mean")}.</u> ${esc(L(d.real))} <a href="${d.src[1]}" target="_blank" rel="noopener">${t("check")}: ${esc(d.src[0])}${ico("ext")}</a></p></div><div id="d-end"></div>`); cv.classList.add("won"); cv.onpointerdown = null; game.over = true; hooks.win(q("#d-end")); } };
    const game = PLAY[id](api); cv.onpointerdown = e => { e.preventDefault(); const b = cv.getBoundingClientRect(); if (game.tap) game.tap((e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H); }; key = k => { if (game.key) game.key(k); }; q("#d-x").onclick = () => { Snd.play("click"); end(); hooks.leave(); };
    const frame = now => { if (!alive || !document.body.contains(cv)) { alive = false; return; } requestAnimationFrame(frame); if (now - last < 30) return; const dt = Math.min(0.06, (now - last) / 1000 || 0.03); last = now; clock += dt; S.x.setTransform(1, 0, 0, 1, 0, 0); S.x.globalAlpha = 1; S.x.fillStyle = "#000"; S.x.fillRect(0, 0, W, H); game.draw(dt, clock); S.paint(); }; requestAnimationFrame(frame);
  }
  // the road itself: six stops and a vault at the end
  function road(cv, done) {
    const S = screen(cv, 64, 15), P = pen(S.x), st = [0, 1, 2, 3, 4, 5].map(i => [14 + i * 32, 30 + Math.sin(i * 1.25) * 12]), n = done.filter(Boolean).length; let last = 0, c = 0;
    const draw = now => { if (!document.body.contains(cv)) return; requestAnimationFrame(draw); if (now - last < 45) return; c += (now - last) / 1000; last = now; const x = S.x; x.fillStyle = "#000"; x.fillRect(0, 0, 256, 60); for (let i = 0; i < 6; i++) { const a = st[i], b = st[i + 1] || [222, 34]; for (let k = 0; k < 5; k++) P.disc(lerp(a[0], b[0], (k + 0.5) / 5), lerp(a[1], b[1], (k + 0.5) / 5), 2.6, done[i] ? 0.7 : 0.42); P.disc(a[0], a[1], done[i] ? 8 : 7, done[i] ? 1 : i === done.indexOf(false) ? 0.7 + 0.3 * Math.sin(c * 4) : 0.42); if (done[i]) P.disc(a[0], a[1], 3, 0); } P.poly([[204, 24], [248, 24], [226, 4]], n === 6 ? 1 : 0.5); P.box(208, 22, 36, 34, n === 6 ? 0.95 : 0.42, 2); P.ring(226, 39, 9, 4, 0); P.disc(226, 39, 3, n === 6 ? 0 : 0.1); S.paint(); }; requestAnimationFrame(draw);
  }
  root.QDrills = { run, road, stop: () => { if (stop) stop(); }, screen, pen };
})(window);
