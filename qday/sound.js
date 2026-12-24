/* Proofy: Q-Day — sound. Music written for the game, recorded voices and effects made on the fly.
 * Every tap is a note of the track that is playing, so a good combo sounds like a solo.
 */
(function (root) {
  "use strict";
  const C = root.QConfig, base = C.assets + "audio/";
  // file, loudness, loop inside the file (a..b, seconds), notes for the taps, chord for the proofs
  const PENT = [71, 74, 76, 79, 81, 83, 86, 88, 91], TRACKS = {
    story: { f: "qday/m_story", v: 0.62, a: 0.12, b: 19.3107, n: [65, 67, 69, 72, 74, 77, 79, 81, 84], c: [53, 60, 69] },
    calm: { f: "qday/m_city", v: 0.5, a: 0.12, b: 28.92, n: [69, 71, 74, 76, 78, 81, 83, 86, 88], c: [50, 57, 66] },
    tense: { f: "qday/m_mimic", v: 0.72, a: 9.6, b: 28.8, n: PENT, c: [52, 59, 67], anew: true },
    battle: { f: "qday/m_battle", v: 0.46, a: 0.12, b: 22.9795, n: [69, 74, 76, 79, 81, 84, 86, 88, 91], c: [50, 57, 62] },
    boss: { f: "qday/m_boss", v: 0.5, a: 0.12, b: 15.3628, n: PENT, c: [52, 59, 64] },
    fever: { f: "qday/m_fever", v: 0.52, a: 0.12, b: 15.3581, n: PENT, c: [52, 59, 67] },
    dawn: { f: "qday/m_dawn", v: 0.8, once: true, n: [67, 69, 72, 74, 76, 79, 81, 84, 86], c: [48, 55, 64] },
    sad: { f: "qday/m_lullaby", v: 1, once: true, n: PENT, c: [48, 55, 63] },
    // one recording for the winter tree: steps in the snow, and the feast that comes when somebody shakes
    snow: { f: "qday/m_tree", v: 0.4, a: 0.045, b: 11.447, n: [76, 79, 81, 83, 86, 88, 91, 93, 95], c: [52, 59, 67] },
    feast: { f: "qday/m_tree", v: 0.5, a: 11.447, b: 26.65, n: [76, 79, 81, 83, 86, 88, 91, 93, 95], c: [52, 59, 67], anew: true }
  };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  let ctx = null, master, mus, dip, fx, vox, ear, earBuf, comp, verb, noiseBuf, on = true, level = "off", cur = null, pos = {}, grains = [], bufs = {}, raws = {}, busy = {}, lastTap = 0;

  function ready() { return ctx && on && ctx.state === "running"; }
  function gain(v, to) { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }
  function start() {                       // must be called from a tap or a click
    if (ctx) { wake(); return; }
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC({ latencyHint: "interactive" }); } catch { return; }
    ctx.resume().catch(() => {});
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.16;
    const lim = ctx.createDynamicsCompressor(), out = ctx.createGain(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.06; out.gain.value = 0.87; comp.connect(lim); lim.connect(out); out.connect(ctx.destination);      // catches the loudest knocks; 0.87 takes back what the limiter adds by itself
    master = gain(on ? 0.82 : 0, comp); dip = gain(1, master); mus = gain(1, dip); fx = gain(0.8, master); vox = gain(1.05, master);
    ear = ctx.createAnalyser(); ear.fftSize = 512; earBuf = new Float32Array(512); vox.connect(ear);                    // Proofy moves his mouth to the recording
    // a short room, so synthetic sounds sit next to the recorded ones
    const n = Math.floor(ctx.sampleRate * 1.1), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
    const cv = ctx.createConvolver(); cv.buffer = ir; verb = gain(0.22, cv); cv.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    ["sfx_click", "sfx_select", "sfx_nope", "sfx_xp", "sfx_badge", "sfx_quest", "sfx_reveal", "sfx_evolve", "sfx_energy", "sfx_tx", "sfx_poke"].forEach(k => load(k));
    Object.keys(raws).forEach(k => load(k)); if (level !== "off") music(level, true);
    // Proofy's babble is cut from his own recorded lines
    Promise.all(["voice/v_poke1", "voice/v_poke3", "voice/v_q2_done", "voice/v_q3_done"].map(load)).then(bs => {
      bs.filter(Boolean).forEach(b => {
        const d = b.getChannelData(0), w = Math.floor(b.sampleRate * 0.05);
        for (let i = 0; i + w * 3 < d.length; i += w) { let e = 0; for (let k = 0; k < w; k += 4) e += d[i + k] * d[i + k]; e = Math.sqrt(e / (w / 4)); if (e > 0.06) grains.push([b, i / b.sampleRate, e]); }
      });
    });
  }
  // files are fetched before the first tap and decoded after it: browsers give sound only to somebody who has touched the page
  function raw(name) { return raws[name] || (raws[name] = fetch(base + name + ".mp3").then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)); }
  function load(name) {
    if (bufs[name]) return Promise.resolve(bufs[name]); if (!ctx) return raw(name).then(() => null);
    return busy[name] || (busy[name] = raw(name).then(a => a && ctx.decodeAudioData(a)).then(b => { delete busy[name]; delete raws[name]; if (b) bufs[name] = b; return b || null; }).catch(() => { delete busy[name]; delete raws[name]; return null; }));
  }
  async function queue(names) { const q = names.filter(n => n && !bufs[n]); await Promise.all([0, 1, 2].map(async () => { while (q.length) await load(q.shift()); })); }
  function sample(name, vol, rate, when) {
    if (!ready() || !bufs[name]) return;
    const s = ctx.createBufferSource(); s.buffer = bufs[name]; s.playbackRate.value = rate || 1; s.connect(gain(vol == null ? 0.7 : vol, fx)); s.start(when || 0);
  }
  function tone(o) {                       // {f, to, t, type, v, a, at, out, wet}
    const at = o.at || ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain(), T = o.t || 0.15;
    osc.type = o.type || "sine"; osc.frequency.setValueAtTime(o.f, at);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), at + T);
    const v = (o.v || 0.2) * (o.out ? 1 : 1.5); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + (o.a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, at + T);
    osc.connect(g); g.connect(o.out || fx); if (o.wet) g.connect(verb);
    osc.start(at); osc.stop(at + T + 0.03);
  }
  function noise(o) {                      // {t, v, f, to, q, type, at, out}
    const at = o.at || ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), T = o.t || 0.15;
    s.buffer = noiseBuf; s.loop = true; f.type = o.type || "bandpass"; f.Q.value = o.q || 0.8; f.frequency.setValueAtTime(o.f || 1200, at); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, at + T);
    g.gain.setValueAtTime((o.v || 0.2) * (o.out ? 1 : 1.5), at); g.gain.exponentialRampToValueAtTime(0.0001, at + T);
    s.connect(f); f.connect(g); g.connect(o.out || fx); if (o.wet) g.connect(verb);
    s.start(at, Math.random() * 0.8); s.stop(at + T + 0.02);
  }
  const now = () => TRACKS[level] || TRACKS.battle;

  // ------------------------------------------------------------------ effects
  const S = {
    tap(combo, lvl) {                      // every tap is the next note of the chord that is playing
      if (!ready()) return;
      const n = ctx.currentTime; if (n - lastTap < 0.03) return; lastTap = n;
      const sc = now().n, i = combo % 8, m = sc[i < 5 ? i : 8 - i] + (lvl > 3 ? 12 : 0);
      tone({ f: hz(m), t: 0.16, type: "triangle", v: 0.17 + lvl * 0.02, wet: true }); tone({ f: hz(m) * 2, t: 0.07, type: "sine", v: 0.07 });
      noise({ t: 0.025, v: 0.07, f: 5200, q: 1.2 });
    },
    crit() { if (!ready()) return; [0, 4, 7, 12].forEach((k, i) => tone({ f: hz(81 + k), t: 0.22, type: "triangle", v: 0.14, at: ctx.currentTime + i * 0.035, wet: true })); },
    prove(grade, size) {
      if (!ready()) return;
      const n = ctx.currentTime, k = Math.min(1, size / 220), ch = now().c;
      tone({ f: 150 + 60 * k, to: 34, t: 0.4 + 0.3 * k, type: "sine", v: 0.34 + 0.22 * k }); noise({ t: 0.3 + 0.3 * k, v: 0.16 + 0.14 * k, f: 3000, to: 220, q: 0.5, wet: true });
      const up = grade === "perfect" ? 12 : grade === "good" ? 12 : 0;
      ch.forEach((m, i) => tone({ f: hz(m + 12), t: 0.5, type: "sawtooth", v: 0.05 + 0.03 * k, at: n + i * 0.012, wet: true }));
      if (up) ch.concat(ch[0] + 12).forEach((m, i) => tone({ f: hz(m + 24), t: 0.5, type: "triangle", v: grade === "perfect" ? 0.16 : 0.09, at: n + 0.05 + i * 0.05, wet: true }));
      if (grade === "perfect") { sample("sfx_xp", 0.5, 1.25); noise({ t: 0.6, v: 0.09, f: 8000, type: "highpass", at: n + 0.05, wet: true }); }
    },
    fizz() { if (ready()) { tone({ f: 190, to: 110, t: 0.14, type: "square", v: 0.06 }); } },
    burn() { if (!ready()) return; noise({ t: 0.8, v: 0.5, f: 1800, to: 90, q: 0.4, wet: true }); tone({ f: 220, to: 38, t: 0.75, type: "sawtooth", v: 0.26 }); tone({ f: 233, to: 41, t: 0.75, type: "square", v: 0.09 }); },
    safe() { if (ready()) { noise({ t: 0.35, v: 0.12, f: 600, to: 3200, q: 0.8, wet: true }); } },
    shield() { if (ready()) { [76, 83, 88].forEach((m, i) => tone({ f: hz(m), t: 0.7, type: "sine", v: 0.16, at: ctx.currentTime + i * 0.03, wet: true })); noise({ t: 0.3, v: 0.2, f: 4200, to: 900 }); } },
    pop(type) { if (!ready()) return; const b = type === "tank" ? 0.6 : type === "dart" ? 1.4 : 1; tone({ f: 620 * b, to: 140 * b, t: 0.13, type: "square", v: 0.1 }); noise({ t: 0.09, v: 0.22, f: 2400 * b, q: 0.7 }); tone({ f: 1400 * b, to: 2600 * b, t: 0.05, type: "sine", v: 0.06 }); },
    hit() { if (ready()) { tone({ f: 300, to: 180, t: 0.07, type: "square", v: 0.08 }); noise({ t: 0.05, v: 0.14, f: 900 }); } },
    gold() { if (!ready()) return; [84, 88, 91, 96].forEach((m, i) => tone({ f: hz(m), t: 0.35, type: "triangle", v: 0.14, at: ctx.currentTime + i * 0.045, wet: true })); },
    bite() { if (!ready()) return; noise({ t: 0.07, v: 0.55, f: 1500, q: 0.6 }); noise({ t: 0.09, v: 0.45, f: 700, q: 0.6, at: ctx.currentTime + 0.13 }); tone({ f: 130, to: 60, t: 0.28, type: "sawtooth", v: 0.2 }); },
    steal() { if (ready()) { tone({ f: 500, to: 160, t: 0.24, type: "sawtooth", v: 0.09 }); tone({ f: 380, to: 120, t: 0.24, type: "square", v: 0.04 }); } },
    ward() { if (ready()) { sample("sfx_badge", 0.5, 1.2); } },
    tick(k) { if (ready()) tone({ f: hz(64 + k * 3), t: 0.06, type: "sine", v: 0.11 }); },
    boss() { if (ready()) { tone({ f: 90, to: 52, t: 0.3, type: "sawtooth", v: 0.2 }); noise({ t: 0.22, v: 0.2, f: 2600, to: 500, wet: true }); tone({ f: hz(88), t: 0.4, type: "sine", v: 0.07, wet: true }); } },
    ko() { if (!ready()) return; const n = ctx.currentTime; tone({ f: 420, to: 26, t: 1.7, type: "sawtooth", v: 0.26, wet: true }); noise({ t: 1.4, v: 0.4, f: 4000, to: 80, q: 0.4, wet: true }); [69, 72, 76, 81, 84, 88].forEach((m, i) => tone({ f: hz(m), t: 0.8, type: "triangle", v: 0.13, at: n + 0.5 + i * 0.08, wet: true })); },
    ring() { if (!ready()) return; for (let i = 0; i < 2; i++) for (let k = 0; k < 8; k++) tone({ f: k % 2 ? 1180 : 940, t: 0.05, type: "square", v: 0.045, at: ctx.currentTime + i * 0.75 + k * 0.05 }); },
    glitch() { if (!ready()) return; for (let i = 0; i < 7; i++) { const a = ctx.currentTime + i * 0.035 + Math.random() * 0.02; tone({ f: 100 + Math.random() * 1800, t: 0.04, type: "square", v: 0.06, at: a }); } noise({ t: 0.25, v: 0.2, f: 3000, q: 3 }); },
    whoosh(up) { if (ready()) noise({ t: 0.55, v: 0.7, f: up ? 260 : 3600, to: up ? 4200 : 200, q: 0.9, wet: true }); },
    thud() { if (ready()) { tone({ f: 120, to: 36, t: 0.4, type: "sine", v: 0.6 }); noise({ t: 0.2, v: 0.25, f: 500, to: 90 }); } },
    clank() { if (ready()) { [820, 1260, 1710, 2330].forEach((f, i) => tone({ f, t: 0.5 - i * 0.07, type: "sine", v: 0.1, wet: true })); noise({ t: 0.06, v: 0.4, f: 3000 }); } },
    siren() { if (!ready()) return; for (let i = 0; i < 3; i++) { const a = ctx.currentTime + i * 0.62; tone({ f: 520, to: 780, t: 0.3, type: "triangle", v: 0.07, at: a, a: 0.06 }); tone({ f: 780, to: 520, t: 0.3, type: "triangle", v: 0.07, at: a + 0.3, a: 0.04 }); } },
    charge(k) { if (ready()) { tone({ f: 180 + 900 * k, to: 260 + 1300 * k, t: 0.12, type: "triangle", v: 0.14 }); tone({ f: 60 + 60 * k, t: 0.12, type: "sine", v: 0.2 }); } },
    frost() { if (!ready()) return; for (let i = 0; i < 12; i++) tone({ f: 2400 + Math.random() * 3600, t: 0.3 + Math.random() * 0.4, type: "sine", v: 0.03, at: ctx.currentTime + Math.random() * 1.2, wet: true }); noise({ t: 1.6, v: 0.08, f: 6000, type: "highpass" }); },
    bells(k) { if (!ready()) return; const n = ctx.currentTime, v = 0.5 + 0.5 * Math.min(1, k || 0); [5200, 6700, 8300, 9900].forEach((f, i) => tone({ f: f * (0.98 + Math.random() * 0.04), t: 0.16 + i * 0.02, type: "sine", v: 0.028 * v, at: n + i * 0.006, wet: true })); noise({ t: 0.09, v: 0.12 * v, f: 7600, type: "highpass" }); noise({ t: 0.12, v: 0.09 * v, f: 2600, q: 0.5 }); },
    knock(k) { if (!ready()) return; const n = ctx.currentTime; for (let i = 0; i < (k || 1); i++) { const a = n + i * 0.24; tone({ f: 150, to: 52, t: 0.15, type: "sine", v: 0.5, at: a, wet: true }); tone({ f: 330, to: 170, t: 0.06, type: "triangle", v: 0.2, at: a }); noise({ t: 0.04, v: 0.3, f: 1100, at: a }); } },
    coin() { if (!ready()) return; const n = ctx.currentTime; [88, 93].forEach((m, i) => { tone({ f: hz(m), t: 0.5 - i * 0.05, type: "square", v: 0.05, at: n + i * 0.07, wet: true }); tone({ f: hz(m + 12), t: 0.6, type: "sine", v: 0.13, at: n + i * 0.07, wet: true }); }); },
    avalanche() { if (ready()) { noise({ t: 0.9, v: 0.45, f: 2200, to: 120, q: 0.4, wet: true }); tone({ f: 110, to: 32, t: 0.6, type: "sine", v: 0.5 }); } },
    note(m) { if (ready()) { tone({ f: hz(m), t: 0.75, type: "triangle", v: 0.1, wet: true }); tone({ f: hz(m + 12), t: 0.28, type: "sine", v: 0.045, wet: true }); } },
    dud() { if (ready()) { tone({ f: 190, t: 0.05, type: "square", v: 0.05 }); tone({ f: 120, t: 0.09, type: "triangle", v: 0.12, at: ctx.currentTime + 0.07 }); } },
    lamp(i) { if (ready()) { const m = [76, 79, 81, 83, 86, 88, 91][(i || 0) % 7]; tone({ f: hz(m + 12), t: 0.9, type: "sine", v: 0.12, wet: true }); tone({ f: hz(m + 24), t: 0.4, type: "sine", v: 0.05, wet: true }); } },
    lock() { if (!ready()) return; const n = ctx.currentTime; noise({ t: 0.05, v: 0.5, f: 2400, at: n }); tone({ f: 900, to: 300, t: 0.1, type: "square", v: 0.12, at: n + 0.02 }); [76, 83, 88, 91, 95, 100].forEach((m, i) => tone({ f: hz(m), t: 1.1, type: "triangle", v: 0.13, at: n + 0.16 + i * 0.06, wet: true })); },
    blip(k) { if (ready()) { tone({ f: hz(67 + (k || 0)), t: 0.07, type: "square", v: 0.085 }); tone({ f: hz(79 + (k || 0)), t: 0.04, type: "square", v: 0.03 }); } },      // a step of somebody made of 22 pixels
    quack() { if (!ready()) return; const n = ctx.currentTime; for (let i = 0; i < 2; i++) { const a = n + i * 0.17; tone({ f: 420, to: 260, t: 0.13, type: "sawtooth", v: 0.2, at: a }); tone({ f: 840, to: 540, t: 0.12, type: "square", v: 0.07, at: a }); noise({ t: 0.1, v: 0.1, f: 1100, q: 5, at: a }); } },
    splat() { if (!ready()) return; noise({ t: 0.16, v: 0.6, f: 1500, to: 260, q: 0.5 }); tone({ f: 210, to: 60, t: 0.16, type: "sine", v: 0.4 }); },
    throw() { if (ready()) noise({ t: 0.3, v: 0.3, f: 700, to: 2600, q: 1.4 }); },
    jingle() { if (!ready()) return; const n = ctx.currentTime; for (let i = 0; i < 14; i++) { const a = n + i * 0.16 + (i % 2) * 0.03; [6200, 7900, 9700].forEach((f, k) => tone({ f: f * (0.985 + Math.random() * 0.03), t: 0.13, type: "sine", v: (0.05 - k * 0.012) * (i % 2 ? 0.6 : 1), at: a, wet: true })); } },
    harp() { if (!ready()) return; const n = ctx.currentTime; [60, 64, 67, 71, 72, 76, 79, 83, 84, 88, 91, 95].forEach((m, i) => tone({ f: hz(m), t: 1.2, type: "triangle", v: 0.09, at: n + i * 0.05, wet: true })); },
    rocket() { if (!ready()) return; noise({ t: 3.2, v: 0.75, f: 160, to: 1500, q: 0.4, a: 0.4, wet: true }); tone({ f: 46, to: 190, t: 3, type: "sawtooth", v: 0.2, a: 0.5 }); },
    whistle() { if (ready()) tone({ f: 700 + Math.random() * 200, to: 2300, t: 0.5, type: "sine", v: 0.05, wet: true }); },
    boom() { if (!ready()) return; const n = ctx.currentTime; tone({ f: 130, to: 34, t: 0.5, type: "sine", v: 0.5 }); noise({ t: 0.7, v: 0.35, f: 2600, to: 160, q: 0.4, wet: true }); for (let i = 0; i < 9; i++) noise({ t: 0.04, v: 0.14, f: 5200 + Math.random() * 3000, q: 2, at: n + 0.35 + Math.random() * 0.8 }); },
    paper() { if (!ready()) return; const n = ctx.currentTime; for (let i = 0; i < 9; i++) noise({ t: 0.05 + Math.random() * 0.06, v: 0.16, f: 2600 + Math.random() * 3600, q: 0.8, at: n + i * 0.035 + Math.random() * 0.02 }); },
    seal() { if (!ready()) return; const n = ctx.currentTime; noise({ t: 0.05, v: 0.7, f: 1800, q: 0.7, at: n }); tone({ f: 330, to: 90, t: 0.12, type: "triangle", v: 0.3, at: n }); [84, 88, 91, 96, 100].forEach((m, i) => tone({ f: hz(m), t: 1.1, type: "sine", v: 0.09, at: n + 0.08 + i * 0.05, wet: true })); },
    shine() { if (!ready()) return; const n = ctx.currentTime; [88, 93, 96, 100, 105].forEach((m, i) => tone({ f: hz(m), t: 0.9, type: "sine", v: 0.07, at: n + i * 0.045, wet: true })); },
    tick10(k) { if (ready()) { tone({ f: hz(k ? 88 : 76), t: 0.3, type: "square", v: 0.09, wet: true }); tone({ f: 70, t: 0.16, type: "sine", v: 0.4 }); } },
    card() { sample("sfx_select", 0.6); }, ok() { sample("sfx_quest", 0.55); }, no() { sample("sfx_nope", 0.6); }, click() { sample("sfx_click", 0.6); }, level() { sample("sfx_badge", 0.7); }, reveal() { sample("sfx_reveal", 0.6); }, warp() { sample("sfx_evolve", 0.7); }, poke() { sample("sfx_poke", 0.7, 0.95 + Math.random() * 0.2); }, tx() { sample("sfx_tx", 0.35); }, victory() { duck(4); load("music_victory").then(() => sample("music_victory", 0.8)); }
  };

  // ------------------------------------------------------------------ music: one track at a time, each picks up where it was left
  function music(l, force) {
    if (l === level && !force) return;
    level = l; if (!ctx) return;
    const T = TRACKS[l], fast = l === "battle" || l === "boss" || l === "fever", fade = l === "off" ? 0.16 : fast ? 0.07 : 0.28, t = ctx.currentTime;
    if (cur && cur.k !== l) {
      const c = cur, D = TRACKS[c.k]; cur = null; if (!D.once && !D.anew) { const p = c.off + t - c.t; pos[c.k] = p < D.b ? p : D.a + (p - D.a) % (D.b - D.a); }
      c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0.0001, t, fade); try { c.s.stop(t + fade * 7); } catch {}
    }
    if (!T || cur) return;
    load(T.f).then(b => {
      if (!b || level !== l || cur) return; const n = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain(), off = T.once ? 0 : T.anew ? (l === "feast" ? T.a : 0) : pos[l] || T.a;
      s.buffer = b; if (!T.once) { s.loop = true; s.loopStart = T.a; s.loopEnd = T.b; } g.gain.setValueAtTime(0.0001, n); g.gain.setTargetAtTime(T.v, n, T.once ? 0.12 : fade * 0.6); s.connect(g); g.connect(mus); s.start(n, off); cur = { k: l, s, g, t: n, off };
    });
  }
  function fresh() { pos = {}; }
  function lower(to, secs) { if (!ctx) return; const t = ctx.currentTime, g = dip.gain; g.cancelScheduledValues(t); g.setTargetAtTime(to, t, 0.05); if (secs) g.setTargetAtTime(1, t + secs, 0.22); }
  function duck(s) { lower(0.1, s); }

  // ------------------------------------------------------------------ voices: one syllable for every couple of letters
  function babble(who) {
    if (!ready()) return;
    const n = ctx.currentTime;
    if (who === "low") who = "proofy";
    if ((who === "proofy" || who === "fake") && grains.length) {
      const [b, o, e] = grains[Math.floor(Math.random() * grains.length)], s = ctx.createBufferSource(), g = ctx.createGain(), d = 0.085;
      s.buffer = b; s.playbackRate.value = (who === "fake" ? 0.78 : 1.08) + Math.random() * 0.22; const v = Math.min(1.1, 0.16 / e);
      g.gain.setValueAtTime(0.0001, n); g.gain.linearRampToValueAtTime(v, n + 0.012); g.gain.setValueAtTime(v, n + d - 0.03); g.gain.linearRampToValueAtTime(0.0001, n + d);
      s.connect(g); g.connect(vox); s.start(n, o, d * 1.4 + 0.05); if (who === "fake") tone({ f: 90 + Math.random() * 60, t: 0.06, type: "square", v: 0.04, out: vox }); return;
    }
    if (who === "q") { tone({ f: 62 + Math.random() * 18, t: 0.13, type: "sawtooth", v: 0.22, out: vox, wet: true }); tone({ f: 124 + Math.random() * 30, t: 0.1, type: "square", v: 0.05, out: vox }); return; }
    if (who === "mimic") { tone({ f: 260 + Math.random() * 420, to: 220 + Math.random() * 500, t: 0.07, type: "square", v: 0.2, out: vox, wet: true }); return; }
    if (who === "old") { tone({ f: [330, 392, 294, 349][Math.random() * 4 | 0], t: 0.06, type: "square", v: 0.2, out: vox }); return; }
    const f = { rose: 420, max: 190, kira: 360, leo: 280 }[who] || 330; tone({ f: f * (0.9 + Math.random() * 0.25), to: f * (0.85 + Math.random() * 0.3), t: 0.075, type: "triangle", v: 0.28, out: vox });
  }
  let voiceEl = null;
  const file = id => C.voices[id] || `qday/en/${id}`;      // the cartoon speaks English; other languages are in the balloons
  function say(id) {                       // a recorded line. Returns its length in seconds, or 0 when it is not there (then the line is babbled)
    if (!ready() || typeof id !== "string") return 0; const b = bufs[file(id)]; if (!b) { load(file(id)); return 0; }
    hush(); const s = ctx.createBufferSource(), g = gain(1, vox), v = { s, g }; s.buffer = b; s.connect(g); s.start(); voiceEl = v; if (!song) lower(0.42, b.duration); s.onended = () => { if (voiceEl === v) voiceEl = null; }; return b.duration;
  }
  function hush() { if (voiceEl) { const v = voiceEl, t = ctx.currentTime; voiceEl = null; v.g.gain.setTargetAtTime(0, t, 0.02); try { v.s.stop(t + 0.12); } catch {} if (!song) lower(1); } }
  function loud() { if (!voiceEl || !ear) return 0; ear.getFloatTimeDomainData(earBuf); let e = 0; for (let i = 0; i < 512; i += 2) e += earBuf[i] * earBuf[i]; return Math.min(1, Math.sqrt(e / 256) * 7); }
  const has = id => !!bufs[file(id)], voices = ids => queue(ids.map(file)), tracks = ids => queue(ids.map(k => TRACKS[k].f));
  function enable(v) { on = v; if (ctx) { master.gain.setTargetAtTime(v ? 0.82 : 0.0001, ctx.currentTime, 0.05); if (v) ctx.resume().catch(() => {}); } }
  // the melody of a card plays instead of the music and stops with the card
  let song = null; function tune(name, loop) {
    if (song) { const o = song; song = null; o.off = 1; if (o.g && ctx) { o.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12); try { o.s.stop(ctx.currentTime + 0.8); } catch {} } lower(1); }
    if (!name || name === "none") return Promise.resolve(0); const me = song = {}; return load("qday/cards/" + name).then(b => { if (!b || me.off || !ctx) return 0; const s = ctx.createBufferSource(), g = gain(0.95, master); s.buffer = b; s.loop = !!loop; s.connect(g); s.start(); me.s = s; me.g = g; lower(0); s.onended = () => { if (song === me) { song = null; lower(1); } }; return b.duration; });
  }
  let asleep = false;
  function wake() { if (ctx && on && !asleep && ctx.state !== "running" && !document.hidden) ctx.resume().catch(() => {}); }      // iPhones put the sound to sleep on their own
  function sleep(v) { asleep = !!v; if (!ctx) return; if (v) ctx.suspend().catch(() => {}); else if (on) ctx.resume().catch(() => {}); }
  ["pointerdown", "pointerup", "click", "keydown"].forEach(n => document.addEventListener(n, wake, true));      // any touch wakes it, also in the windows
  root.QSound = { start, enable, sleep, wake, music, fresh, duck, babble, say, hush, loud, has, voices, tracks, tune, get on() { return on; }, fx: S, play: (k, ...a) => { try { if (S[k]) S[k](...a); } catch {} } };
})(window);
