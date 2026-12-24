/* Proofy: Q-Day — the game around the stage: input, the fight, the night watch, tables, quests, friends, looks. */
(function (root) {
  "use strict";
  const C = root.QConfig, R = root.QRules, T = root.QText, St = root.QStage, Snd = root.QSound, Story = root.QStory, D = root.QDots, D3 = root.QDrills, List = root.QList, QS = root.QSector, E2 = root.QEp2;
  const W = St.W, A = St.A, P = A.proofy, t = T.T, L = T.L;
  const $ = id => document.getElementById(id), esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms)), buzz = v => { try { if (Snd.on && navigator.vibrate) navigator.vibrate(v); } catch {} };
  const ICON = {
    vol: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>', mute: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="m22 9-6 6M16 9l6 6"/>',
    pause: '<path d="M8 5v14M16 5v14"/>', close: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>', lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    city: '<path d="M3 21h18M5 21V7l7-4v18M19 21V11l-7-4M8.5 9v.01M8.5 12v.01M8.5 15v.01M8.5 18v.01"/>', quests: '<path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8"/>', trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>', users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', look: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>', shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>', phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    film: '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M7 3v18M17 3v18M2 9h5M2 15h5M17 9h5M17 15h5"/>', copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', plane: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>', yt: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>', smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>', pad: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/>', swords: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6M16 16l4 4M19 21l2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="M5 14l4 4M7 17l-3 3M3 19l2 2"/>', wave: '<path d="M2 12h3l3-8 4 16 4-12 2 4h4"/>',
    passkey: '<path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>', session: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>', paymaster: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>', recursion: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>', pqsign: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><path d="M8 16.5h.01M12 16.5h.01M16 16.5h.01"/>', cloak: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>', parallel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18"/>', batch: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>', account: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>', verify: '<path d="m8 11 2 2 4-4"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'
  };
  Object.assign(ICON, { clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', tower: '<path d="M9 9h6l1.500 12h-9zM8 5h8v4H8zM12 2v3M2 6l3 1M2 11l3-1M22 6l-3 1M22 11l-3-1"/>', flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.380-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.500 2 4.900 4 6.500 2 1.600 3 3.500 3 5.500a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.500 2.500 0 0 0 2.500 2.500z"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>', down: '<path d="M12 3v12M8 11l4 4 4-4M5 21h14"/>', dots: '<path d="M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01"/>' });
  const ico = (n, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ""}</svg>`;
  const icoCard = c => ico({ cloak: "clock", verify: "tower" }[c] || c);    // two cards changed their meaning, not their place in the rules
  const XL = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';

  /* ---------------------------------------------------------------- what is remembered */
  const KEY = "sg-qday-v1";
  const M = Object.assign({ me: "", lang: "", sound: true, p: null, best: {}, sig: 0, tips: {}, nights: 0, friends: [] }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch {} };
  let prof = R.blankProfile(), refId = "", inbox = [], cityNow = { proofs: C.demo || 0, nights: 0, players: 0 }, boards = {}, lastRun = null, lastDuel = "";
  const today = () => new Date().toISOString().slice(0, 10), moodNow = () => new Date(today() + "T00:00:00Z").getUTCDay();
  const dayDiff = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);
  const nightNo = () => Math.max(1, dayDiff(C.season.start, today()) + 1), daysLeft = () => Math.max(0, dayDiff(today(), C.season.end));

  /* ---------------------------------------------------------------- the server, or the same rules in this browser when there is none */
  const Net = {
    on: false, tried: 0, busy: null,
    async ask(url, o) {                                                  // a weak signal gets a second try; an answer from the server, even a "no", does not
      for (let n = 0; ; n++) {
        const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 9000);
        try { const r = await fetch(url, Object.assign({ signal: ac.signal }, o)), j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || "http"), { body: j, code: r.status }); return j; }
        catch (e) { if (n || (e.code && e.code < 500) || (o && o.once)) throw e; } finally { clearTimeout(tm); }
        await sleep(900);
      }
    },
    async call(body) { if (!C.api) throw new Error("offline"); return Net.ask(C.api, { once: body.action === "ev", method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ me: M.me || undefined }, body)) }); },
    async board(tab) { return Net.ask(`${C.api}?board=${tab}&me=${encodeURIComponent(M.me)}`); },
    hello(ref) { return Net.busy || (Net.busy = Net.greet(ref).finally(() => { Net.busy = null; })); },
    async greet(ref) {
      Net.tried = Date.now(); const r = await Net.call({ action: "hello", ref }), was = M.p; Net.on = true; M.me = r.me; take(r.p); inbox = inbox.concat(r.inbox || []); cityNow = r.city || cityNow; if (r.line) List.line = r.line; if (r.split) List.split = r.split;
      if (prof.k != null && M.pick == null) M.pick = prof.k; else if (prof.k == null && M.pick != null) owe("pick", { k: M.pick });
      if (was && (was.ep || 0) > (prof.ep || 0)) owe("episode", { n: was.ep }); if (was) R.DRILLS.forEach((id, i) => { if (was.dr >> i & 1 && !(prof.dr >> i & 1)) owe("drill", { id }); }); keep();
    },
    again() { return Net.busy ? Net.busy.catch(() => {}) : !C.api || Net.on || Date.now() - Net.tried < 12000 ? Promise.resolve() : Net.hello(refId).catch(() => {}); }      // perhaps it is back
  };
  // what has surely happened but could not be sent waits in M.owe and goes out as soon as the signal is back: the answer on the title, the cartoon, a drill, a whole night
  const LATER = /^(pick|episode|drill|visit|quiz)$/, owed = () => (M.owe || []).map(x => JSON.parse(x));
  const owe = (action, d) => { const x = JSON.stringify([action, d || {}]); if (!(M.owe || []).includes(x)) M.owe = (M.owe || []).concat(x).slice(-24); keep(); };
  const take = p => { prof = p; owed().forEach(([a, d]) => { if (LATER.test(a)) local(p, a, d); }); M.p = p; keep(); };      // the last known profile also lives here: a slow or a lost server does not turn a player into a newcomer
  let later = null;                                                      // the night that waits while its result is on the screen
  async function pay() {                                                 // only inside turn(). False: still no signal
    while (M.owe && M.owe.length) {
      const x = M.owe[0], [action, d] = JSON.parse(x); let r = null, used = false;
      try { r = await Net.call(Object.assign({ action }, d)); } catch (e) { if (!e.code || e.code >= 429) return false; used = e.message === "used"; }
      M.owe = M.owe.filter(y => y !== x); if (r && r.p) take(r.p); if (r && r.split) List.split = r.split; keep();
      if (action === "finish" && (r || used)) { boards = {}; if (r && r.city) cityNow = r.city; if (used) { await Net.hello().catch(() => {}); await board("night"); } else if (/\.\d{4}-\d\d-\d\d\./.test(d.run)) boards.night = r.board; if (later && later.run === d.run) later.done(r); else toast(t("nightIn")); }
    }
    return true;
  }
  const flush = () => { if (C.api && M.owe && M.owe.length && !F) turn(async () => { await Net.again(); if (Net.on && await pay() && hubOn) draw(); }); };
  setInterval(() => { if (!document.hidden) flush(); }, 15000); addEventListener("online", flush);
  let turns = Promise.resolve(); const turn = f => { const r = turns.then(f); turns = r.catch(() => {}); return r; };      // changes go one after another, so that none of them overwrites another
  const ev = name => { if (Net.on) Net.call({ action: "ev", name }).catch(() => {}); };
  // every change of the profile goes through here. What cannot be refused is done at once and sent in the background, the rest waits for the server
  const SURE = /^(episode|drill|visit|quiz)$/, act = (action, d) => SURE.test(action) ? sure(action, d || {}) : turn(() => change(action, d || {}));
  async function sure(action, d) {
    const out = local(prof, action, d); if (out.error) return out; M.p = prof; keep(); if (C.api) { owe(action, d); turn(async () => { await Net.again(); if (Net.on) await pay(); }); } return Object.assign(out, { p: prof });
  }
  async function change(action, d) {
    await Net.again(); let lost = !Net.on;
    if (Net.on) {
      lost = !await pay();
      if (!lost) try { const r = await Net.call(Object.assign({ action }, d)); if (r.p) take(r.p); if (r.gift) inbox.push({ k: "gift" }); return r; } catch (e) { if (e.body && e.body.p) take(e.body.p); lost = !e.code || e.code >= 429; if (!lost) return { error: e.message }; }
    }
    if (C.api && !LATER.test(action) && (Net.on || /^list/.test(action))) return { error: "offline", lost: true };      // a place on the list is given only by the server
    const out = local(prof, action, d); if (C.api && !out.error && LATER.test(action)) owe(action, d); M.p = prof; keep(); return out.error ? out : Object.assign(out, { p: prof });
  }
  function local(p, action, d) {                                         // the same rules, the same answers
    const k = today(), out = {};
    if (action === "name") { const n = String(d.nick || "").replace(/[^\p{L}\p{N} _.\-]/gu, "").trim().slice(0, 16); if (n.length < 2) return { error: "bad_name" }; p.n = n; }
    else if (action === "visit") R.visit(p, d.id); else if (action === "claim") { const g = R.claim(p, k, d.id); if (!g) return { error: "not_ready" }; out.got = g; }
    else if (action === "collect") out.got = R.passCollect(p); else if (action === "buy") { if (p.r < R.SHOP_AFTER || !R.buy(p, d.id)) return { error: "cannot_buy" }; }
    else if (action === "equip") { if (!R.equip(p, d.slot, d.id)) return { error: "cannot_wear" }; } else if (action === "episode") out.got = R.episode(p, d.n); else if (action === "quiz") out.got = R.double(p); else if (action === "code") { out.got = R.secret(p, k, d.word); out.ok = !!out.got; } else if (action === "want") p.q["w" + d.what] = 1; else if (action === "drill") { const g = R.drill(p, d.id); if (!g) return { error: "bad_drill" }; out.got = g; }
    else if (action === "pick") { if (p.k == null) p.k = d.k ? 1 : 0; } else if (action === "list") { if (!p.g) p.g = { h: d.h, n: C.preview ? 1 : 0, t: Date.now() }; else if (!p.g.u) p.g.h = d.h; } else if (action === "listpost") { const g = p.g && R.postId(d.url, p.g.h); if (!g) return { error: "bad_link" }; p.g.u = g.id; out.line = { place: 1, total: 1 }; if (Date.now() >= R.opensAt(C.list, true) && R.guardian(p, 1, C.list)) inbox.push({ k: "gift" }); }
    return out;
  }
  const myName = () => prof.n || (prof.g && prof.g.u ? prof.g.h : "");
  // training bots: only when there is no server, and always marked as bots
  const BOTS = [["Nano", 2600], ["Pixel", 8200], ["Turbo", 19500], ["Quanta", 43000], ["Zero", 88000]];
  function localBoard(tab) {
    const k = today(), mine = { n: myName() || t("guest"), h: prof.e.hat, l: prof.dr === R.READY || undefined, s: tab === "season" ? Object.values(M.best).reduce((a, s) => a + R.nightPoints(s), 0) : M.best[k] || 0, me: true };
    const others = tab === "friends" ? M.friends.map(f => ({ n: f.n, s: f.s })) : BOTS.map(([n, s]) => ({ n, s: tab === "season" ? R.nightPoints(s) * nightNo() : s, bot: true }));
    const top = others.concat(mine.s || tab === "friends" ? mine : []).sort((a, b) => b.s - a.s).map((r, i) => Object.assign(r, { r: i + 1 }));
    return { tab, total: top.length, top, me: top.find(x => x.me) || null, local: true };
  }
  async function board(tab) { try { boards[tab] = Net.on ? await Net.board(tab) : localBoard(tab); } catch { boards[tab] = boards[tab] || localBoard(tab); } return boards[tab]; }

  /* ---------------------------------------------------------------- the fight */
  let F = null, paused = false, chooser = null;
  const HUD = { hud: $("hud"), score: $("score"), chain: $("chain"), hp: $("hp"), hpn: $("hp-n"), sun: $("night-fill"), prove: $("prove"), batch: $("batch"), fee: $("fee"), boss: $("boss"), bossFill: $("boss-fill"), rival: $("rival"), rn: $("rival-n"), rs: $("rival-s"), fever: $("fever"), cards: $("owned") };
  const setT = (e, v) => { if (e._t !== v) { e._t = v; e.textContent = v; } }, setC = (e, c, v) => { if (!!e["_" + c] !== !!v) { e["_" + c] = !!v; e.classList.toggle(c, !!v); } };
  function fight(cfg, o) {
    o = o || {};
    return Story.hold(res => {
      const s = R.create(cfg); F = { s, o, cfg, log: [], acc: 0, roll: 0, res, px: 0, py: 0, taps: 0, end: 0 };
      Object.assign(St.B, { sim: s, goal: 40, batchShow: 0, lead: 0, hideRing: false, off: false, fog: !!(s.mood && s.mood.id === "fog") });
      HUD.hud.hidden = false; HUD.prove.hidden = false; document.body.classList.add("fighting"); HUD.hud.classList.toggle("story", !o.ranked); setC(HUD.boss, "on", !!(o.boss || false)); HUD.rival.hidden = true; HUD.cards.innerHTML = ""; s.cards.forEach(ownCard); setC(HUD.fever, "on", false); hudStep();
    });
  }
  function ownCard(c) { const i = document.createElement("i"); i.innerHTML = icoCard(c); i.title = L(T.CARDS[c][0]); HUD.cards.append(i); }
  function endFight(ms) { if (!F || F.end) return; F.end = ms / 1000; }
  function closeFight() { const f = F; F = null; St.B.sim = null; A.q.beam = 0; HUD.hud.hidden = true; HUD.prove.hidden = true; document.body.classList.remove("fighting"); f.res({ s: f.s, log: f.log }); }
  function play(a, v) {
    if (!F || F.end || paused) return; const s = F.s; if (s.over) return;
    if ((a === "t" || a === "h") && s.t - s.lastTap < R.K.TAP_CD) return;
    if (a === "p" && F.o.proveFrom && s.batch < F.o.proveFrom) { HUD.prove.classList.remove("nope"); void HUD.prove.offsetWidth; HUD.prove.classList.add("nope"); return; }
    F.log.push([s.t, a, v | 0]); R.act(s, a, v | 0); drain();
  }
  function stepFight(dt) {
    if (!F) return; const s = F.s;
    if (F.end) { F.end -= dt; hudStep(); if (F.end <= 0) closeFight(); return; }
    if (s.phase === "play" && !s.over) { F.acc += dt * R.TPS * St.slow; let n = 0; while (F && F.acc >= 1 && n < 12 && s.phase === "play" && !s.over && !F.end) { R.tick(s); F.acc--; n++; drain(); if (F && F.o.coach) F.o.coach(s); } if (n >= 12) F.acc = 0; }
    if (!F) return; St.B.lead = s.phase === "play" ? Math.min(1, F.acc) : 0;
    if (F.o.ranked) { const k = s.t / s.plan.total; W.day = Math.pow(St.clamp((k - 0.42) / 0.58, 0, 1), 1.25) * 0.62; }
    if (s.phase === "play") { const h = R.nextHit(s); P.eyes = P.hurt > 0 ? "hurt" : s.fever ? "star" : h && h.b - s.t < 60 && s.batch > 0 ? "wide" : s.combo > 40 ? "happy" : "open"; P.mouth = P.hurt > 0 ? "o" : s.combo > 20 || s.fever ? "laugh" : "smile"; }
    hudStep();
  }
  const money = v => "$" + T.dec(v, v < 0.01 ? 3 : 2);
  function hudStep() {
    if (!F) return; const s = F.s; F.roll += (s.score - F.roll) * 0.22; if (s.score - F.roll < 1) F.roll = s.score;
    setT(HUD.score, T.num(F.roll)); setT(HUD.chain, "×" + T.dec(s.chain, 1)); setC(HUD.chain, "up", s.chain > 1.05); HUD.hp.style.transform = `scaleX(${s.hp / 100})`; setC(HUD.hp, "low", s.hp < 35); setC(HUD.hud, "danger", s.hp < 35 && !s.over && !!F.o.ranked); setT(HUD.hpn, String(Math.ceil(s.hp)));
    HUD.sun.style.transform = `scaleX(${St.clamp(s.t / s.plan.total, 0, 1)})`;
    const b = Math.floor(s.batch), h = R.nextHit(s), left = h && !h.blocked ? h.b - s.t : 999, hot = s.phase === "play" && b >= R.K.MIN_BATCH && left <= R.K.PERFECT * s.m.window + 1, warm = !hot && b >= R.K.MIN_BATCH && left <= R.K.GOOD;
    setT(HUD.batch, b ? `${b} ${t("batch")}` : t("hTap")); setT(HUD.fee, b ? `${t("feeEach")} ${money(R.fee(b))}` : ""); setC(HUD.prove, "solo", !b); setC(HUD.prove, "hot", hot); setC(HUD.prove, "warm", warm); setC(HUD.prove, "dim", b < (F.o.proveFrom || R.K.MIN_BATCH));
    setC(HUD.boss, "on", !!s.boss && (s.q === s.plan.quarters.length - 1)); if (s.boss) HUD.bossFill.style.transform = `scaleX(${s.boss.hp / s.boss.max})`; setC(HUD.fever, "on", s.fever && !s.over);
    if (F.o.rival) { const g = F.o.rival.ghost || [], i = s.t / 120, k = Math.floor(i), end = F.o.rival.score, a = k ? g[Math.min(g.length, k) - 1] || 0 : 0, z = k < g.length ? g[k] || 0 : end, now = k > g.length ? end : a + (z - a) * (i % 1); HUD.rival.hidden = false; const d = s.score - now; setT(HUD.rn, F.o.rival.n); setT(HUD.rs, (d >= 0 ? "+" : "−") + T.num(Math.abs(d))); setC(HUD.rival, "ahead", d >= 0); }
    else if (F.o.targets) { const n = F.o.targets.find(x => x.s > s.score); HUD.rival.hidden = !n; if (n) { setT(HUD.rn, n.n); setT(HUD.rs, "▲ " + T.num(n.s)); } }
  }
  const BLAST = { ring: ["#ffd9ac", "#ff9a5c"], stars: ["#ffe9a8", "#ffc53d"], pixels: ["#c9b4ff", "#ff6a55"], petals: ["#ffc3d6", "#ff8fb4"], rainbow: ["#ff6f8f", "#73e4ff"] };
  function blast(b, grade) {
    const id = prof.e.blast || "ring", [c1, c2] = BLAST[id] || BLAST.ring, k = St.clamp(b / 160, 0.15, 1), x = St.PX, y = St.PY;
    St.shock(x, y, { r: 150, v: 1100 + 900 * k, w: 20 + 34 * k, c: c1 }); St.shock(x, y, { r: 110, v: 760 + 700 * k, w: 12 + 22 * k, c: c2 }); if (grade === "perfect") St.shock(x, y, { r: 60, v: 2300, w: 30, c: "#ffffff" });
    const n = Math.round(14 + 40 * k); if (id === "stars") St.burst(x, y, n, { k: "star", cs: ["#ffe9a8", "#ffc53d", "#fff"], v1: 900 }); else if (id === "pixels") St.burst(x, y, n, { k: "px", cs: ["#ff6a55", "#2a2470", "#6f6ad0", "#f5eaff", "#ff9aa8"], v1: 900 }); else if (id === "petals") St.burst(x, y, n, { k: "petal", cs: ["#ffc3d6", "#ff8fb4", "#fff0f4"], v1: 760, g: 120 }); else if (id === "rainbow") St.burst(x, y, n + 10, { k: "conf", cs: ["#ff6f8f", "#ffb35c", "#ffe26f", "#7ddca6", "#73e4ff", "#b48cff"], v1: 980 }); else St.burst(x, y, n, { cs: [c1, c2, "#ffffff"], v1: 900 });
  }
  function drain() {
    const f = F, s = f.s, q = s.ev.splice(0);
    for (const e of q) { on(e, s, f.o); if (f.o.until && !f.end && f.o.until(e, s)) endFight(950); }
  }
  function on(e, s, o) {
    const at = e.id ? St.B.pts[e.id] : null;
    switch (e.k) {
      case "tap": { const x = F.px, y = F.py; P.sqv = 5.4; P.beat = 1; P.pose = ++F.taps % 2 ? "up" : "down"; Snd.play("tap", s.combo, R.level(s)); if (F.taps % 2 === 0 || e.crit) { const w = St.PEOPLE[F.taps % 4], vis = Math.abs(w.x) < St.V.vw / 2 + 30; St.part({ k: "tx", x: vis ? w.x : St.rnd(-200, 200), y: vis ? w.y - 120 : 900, r: 12, vx: St.rnd(-80, 80), vy: St.rnd(-260, -120), vr: 5, d: 1.9, to: [St.PX, St.PY] }); }
        St.pop("+" + (e.n >= 10 ? Math.round(e.n) : T.dec(e.n, e.n % 1 ? 1 : 0)), x + St.rnd(-14, 14), y - 26, { size: e.crit ? 34 : 20, c: e.crit ? "#ffd76a" : "#fff3e2", d: e.crit ? 1.5 : 2.6, vy: -150 }); if (e.crit) { Snd.play("crit"); St.burst(x, y, 10, { k: "star", c: "#ffd76a", v1: 340 }); } buzz(6); break; }
      case "combo": St.pop(`${t("combo")} ×${e.l}`, St.PX - 128, St.PY - 178, { size: 26, rot: -0.16, c: ["#fff", "#ffe2c2", "#ffc48a", "#ff9a5c", "#ff6f8f"][e.l - 1] || "#fff", d: 0.9 }); Snd.play("tick", e.l * 2); break;
      case "fizz": Snd.play("fizz"); if (s.batch < R.K.MIN_BATCH) St.pop(t("tooSmall"), St.PX, St.PY - 200, { size: 22, c: "#cdb8ff" }); break;
      case "prove": { const g = e.grade, k = St.clamp(e.b / 160, 0, 1); blast(e.b, g); Snd.play("prove", g, e.b); St.shake(0.25 + 0.4 * k + (g === "perfect" ? 0.15 : 0)); P.sqv = -12; P.white = 0.8; P.pose = "up"; St.flash(g === "perfect" ? 0.5 : 0.18 + 0.2 * k, g === "perfect" ? "#fff4de" : "#ffcf9a"); if (g === "perfect") { St.slowmo(0.25, 150); St.speed(1); St.cheer(0.8); if (Math.random() < 0.28 && o.ranked) Story.bark("perfect"); }
        St.pop(t(g), St.PX, St.PY - 232, { size: g === "perfect" ? 52 : g === "good" ? 40 : 28, c: g === "perfect" ? "#fff" : g === "good" ? "#ffc48a" : "#cdb8ff", rot: St.rnd(-0.07, 0.07), d: 0.85, vy: -50 }); St.pop("+" + T.num(e.pts), St.PX, St.PY - 186, { size: 24 + 14 * k, c: "#ffe2c2", d: 0.8, vy: -60 }); buzz(g === "perfect" ? [14, 30, 26] : 16); break; }
      case "boss": A.q.hit = 1; Snd.play("boss"); St.pop("−" + T.num(e.pts), St.rnd(-60, 60), 210, { size: 26, c: "#8fe9ff" }); St.burst(0, 275, 14, { cs: ["#8fe9ff", "#ffc489"], v1: 480, g: 400 }); break;
      case "ko": A.q.state = "off"; A.q.beam = 0; Snd.play("ko"); Snd.music("fever"); St.flash(1, "#fff4de"); St.shake(1); St.slowmo(0.3, 700); St.confetti(0, 330, 110); St.pop(t("asleep"), 0, 200, { size: 54, c: "#8fe9ff", d: 0.55 }); if (o.ranked) Story.bark("ko"); break;
      case "burn": Snd.play("burn"); St.flash(0.7, "#5fd0ff"); St.shake(0.85); P.hurt = 0.9; P.sqv = -14; St.shock(St.PX, St.PY, { r: St.RING, v: -260, c: "#73e4ff", w: 30, d: 2 }); St.burst(St.PX, St.PY, 30, { k: "tx", r: 11, v1: 640, g: 700, vr: 9, d: 1.1 }); St.pop(`${t("burned")} −${e.lost}`, St.PX, St.PY - 226, { size: 40, c: "#8fe9ff", d: 0.8 }); buzz([40, 40, 60]); if (o.ranked) Story.bark(s.hp < 30 ? "low" : "burn"); break;
      case "safe": Snd.play("safe"); St.shock(St.PX, St.PY, { r: St.RING, v: e.blocked ? 620 : 160, c: "#73e4ff", w: e.blocked ? 16 : 8, d: 2.8 }); break;
      case "shield": Snd.play("shield"); St.shock(St.PX, St.PY, { r: 174, v: 500, c: "#ffe2c2", w: 40, d: 1.8 }); St.flash(0.35, "#ffe2c2"); St.pop(t("blocked"), St.PX, St.PY - 224, { size: 40, c: "#ffe2c2" }); break;
      case "ward": Snd.play("ward"); St.pop(t("saved"), St.PX, St.PY - 224, { size: 26, c: "#7ddca6", d: 0.8 }); break;
      case "kill": { const p = at || St.foeAt({ id: 0, lane: e.lane, type: e.type, born: 0, life: 1 }, 1); if (e.by === "bite") { St.part({ k: "img", img: "gift-open", x: p.x, y: p.y, r: 66, vy: -120, g: 240, d: 1.1, rot: 0 }); break; } Snd.play(e.type === "gold" ? "gold" : "pop", e.type); if (e.type === "gift") { St.burst(p.x, p.y, 10, { k: "conf", cs: ["#ff6a55", "#ffc489"], g: 500 }); break; } if (e.type === "gold") break; St.burst(p.x, p.y, e.type === "tank" ? 26 : 14, { k: "px", cs: ["#2b2440", "#e9e2f6", "#ff2d8a"], v1: 520, g: 620, r: 5 }); St.burst(p.x, p.y, 6, { c: "#ff5aa8", v1: 300 }); break; }
      case "hit": Snd.play("hit"); if (at) St.burst(at.x, at.y, 6, { c: "#ffd9ac", v1: 260 }); break;
      case "loot": { const p = at || { x: 0, y: 300 }; St.pop("+" + Math.round(e.n), p.x, p.y - 20, { size: e.type === "gold" ? 40 : 25, c: e.type === "gold" ? "#ffd76a" : "#ffe2c2" }); for (let i = 0; i < Math.min(6, 2 + e.n / 8); i++) St.part({ k: "tx", x: p.x, y: p.y, r: e.type === "gold" ? 15 : 10, vx: St.rnd(-220, 220), vy: St.rnd(-240, 120), d: 1.5, vr: 6, to: [St.PX, St.PY] }); if (e.type === "gold") { St.pop(t("golden"), p.x, p.y - 56, { size: 22, c: "#ffd76a" }); St.burst(p.x, p.y, 16, { k: "star", c: "#ffd76a" }); } buzz(9); break; }
      case "bite": Snd.play("bite"); St.shake(0.7); St.flash(0.35, "#ff5a4a"); P.hurt = 0.8; St.pop(t("bite"), F.px, F.py - 40, { size: 46, c: "#ff8a7a", rot: -0.12 }); if (e.lost) St.pop("−" + e.lost, St.PX, St.PY - 190, { size: 28, c: "#ff8a7a" }); buzz([50, 30, 50]); if (o.ranked) Story.bark("bite"); break;
      case "steal": Snd.play("steal"); if (o.ranked && e.lost > 14 && Math.random() < 0.3) Snd.say("lol"); St.shake(0.35); P.hurt = 0.4; P.sqv = -7; if (e.lost) St.pop("−" + e.lost, (e.lane < 4 ? -1 : 1) * 100, St.PY - 60, { size: 26, c: "#ff7aa8" }); St.burst((e.lane < 4 ? -1 : 1) * 92, St.PY - 10, 10, { c: "#ff2d8a", v1: 320 }); break;
      case "spawn": if (e.f.type === "tank" && o.ranked && !F.tank) { F.tank = 1; Story.bark("tank"); } break;
      case "auto": if (s.t % 40 === 0) St.part({ k: "tx", x: St.rnd(-200, 200), y: 880, r: 9, vy: -200, d: 1.8, to: [St.PX, St.PY] }); break;
      case "quarter": if (o.ranked && e.q > 0) banner(e.q === 3 ? t("machine") : `${t("quarterNote")} ${e.q + 1}/4`); break;
      case "bossin": machineIn(); break;
      case "call": if (o.ranked) (e.id === R.LIE ? askLie() : askCall(e.id)).then(r => play("a", r.v)).catch(() => {}); break;
      case "offer": if (o.ranked) askCard(e.cards).then(i => play("c", i)).catch(() => {}); break;
      case "card": ownCard(e.c); Snd.play("level"); St.burst(St.PX, St.PY, 22, { c: "#ffd9ac" }); break;
      case "dawn": case "dead": if (!o.ranked) { if (!F.end) endFight(500); break; } ending(e.k === "dead"); break;
    }
  }
  function banner(txt, sub) { const b = $("banner"); b.innerHTML = `<b>${esc(txt)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}`; b.hidden = false; b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; clearTimeout(banner.t); banner.t = setTimeout(() => { b.hidden = true; }, 2300); }
  function machineIn() { Snd.music("boss"); Snd.play("clank"); Object.assign(A.q, { show: true, y: -760, state: "open", look: 0, looky: 0.6, rot: 0, hit: 0 }); St.tween(A.q, { y: -190 }, 1100, "out").then(() => { St.shake(0.6); Snd.play("thud"); }); St.tween(W, { frost: 0.4 }, 900); St.people("scared"); A.mimic.show = false; W.screen.mode = "chart"; }
  function ending(dead) {
    const s = F.s; Story.tip(); if (dead) { Snd.music("off"); Snd.play("burn"); St.tween(W, { dark: 0.85 }, 900); St.people("scared"); Object.assign(P, { pose: "down", eyes: "hurt", mouth: "o" }); banner(t("dead"), t("deadNote")); endFight(2300); return; }
    Snd.music("dawn"); Snd.play("victory"); St.tween(W, { day: 1, frost: 0, dark: 0 }, 2200, "io"); if (A.q.show) { if (!s.fever) A.q.state = "half"; St.tween(A.q, { y: -900 }, 2400, "in"); } St.cheer(3.5); St.confetti(0, 420, 130); Object.assign(P, { pose: "up", eyes: "happy", mouth: "laugh" }); Story.hop(P, 90); banner(t("dawn")); endFight(2700);
  }

  /* ---------------------------------------------------------------- windows over the stage */
  const modal = $("modal"), box = $("modal-box");
  const behind = ["hub", "boot", "film", "hud", "prove"].map($).filter(Boolean); let back = null; box.tabIndex = -1;
  function veil() { const p = !$("pause").hidden, m = !modal.hidden; behind.forEach(e => { e.inert = p || m; }); modal.inert = p; }      // while a window is open the rest of the page is out of reach
  function open(html, cls) { if (modal.hidden) back = document.activeElement; box.className = "box " + (cls || ""); box.innerHTML = html; modal.hidden = false; box.scrollTop = 0; box.style.animation = "none"; void box.offsetWidth; box.style.animation = ""; document.body.classList.add("modal"); const h = box.querySelector("h2"); modal.setAttribute("aria-label", h ? h.textContent : t("title")); veil(); box.focus({ preventScroll: true }); return box; }
  function shut() { modal.hidden = true; box.innerHTML = ""; document.body.classList.remove("modal"); veil(); if (back && back.isConnected && back !== document.body) back.focus({ preventScroll: true }); back = null; }
  const q = s => box.querySelector(s), qa = s => [...box.querySelectorAll(s)];

  const FACE = { 1: "who-rose-happy", 4: "who-kira-happy", 7: "who-leo-happy", 12: "who-max-happy", 6: "p-wave" };
  function askCall(id) {                                                 // {v: 1 trust | 0 hang up | 2 too slow, right}
    Snd.music("tense"); Snd.play("ring"); buzz([60, 60, 60]); const [who, txt, why] = T.CALLS[id], scam = R.isScam(id), LIMIT = 11000; let left = LIMIT, tm = 0, over = false;
    return Story.hold(res => {
      open(`<div class="phone"><p class="ph-top">${ico("phone")}${t("callIn")}</p><div class="ava ${id === 6 ? "odd" : ""}">${FACE[id] ? `<img alt="" src="${C.assets}qday/${FACE[id]}.webp">` + (id === 6 ? `<img alt="" class="eyes" src="${C.assets}qday/eye-open.webp"><img alt="" class="mouth" src="${C.assets}qday/mouth-smile.webp">` : "") : `<span>${esc(L(who).slice(0, 1))}</span>`}</div><h2>${esc(L(who))}</h2><p class="msg">${T.lang === "uk" ? "«" : "“"}${esc(L(txt))}${T.lang === "uk" ? "»" : "”"}</p><div class="timer"><i></i></div><div class="two"><button class="btn no" data-v="0">${ico("phone")}${t("hang")}</button><button class="btn yes" data-v="1">${ico("check", 2.6)}${t("trust")}</button></div></div>`, "call");
      const bar = q(".timer i"), k = "k" + id; Promise.all([Snd.voices([k]), sleep(900)]).then(() => { if (!over && !paused) Snd.say(k); }); const done = v => {
        if (over) return; over = true; clearInterval(tm); Snd.hush(); const right = v !== 2 && (v === 0) === scam; Snd.play(right ? "ok" : "no"); if (!right) St.shake(0.3);
        q(".two").outerHTML = `<div class="verdict ${right ? "good" : "bad"}"><b>${v === 2 ? t("callSlow") : right ? t("callRight") : t("callWrong")} ${scam ? t("callFake") : t("callReal")}.</b><p>${esc(L(why))}</p><button class="btn amber wide" id="nx">${t("next")}</button></div>`; q(".timer").remove(); q("#nx").focus({ preventScroll: true });
        q("#nx").onclick = () => { Snd.play("click"); shut(); Snd.music(F && F.o.ranked ? (F.s.q >= 2 ? "boss" : "battle") : "tense"); res({ v, right }); };
      };
      qa(".two .btn").forEach(b => { b.onclick = () => done(+b.dataset.v); }); let last = performance.now();
      tm = setInterval(() => { const n = performance.now(); if (!paused) left -= n - last; last = n; bar.style.transform = `scaleX(${Math.max(0, left / LIMIT)})`; if (left <= 0) done(2); if (!document.body.contains(bar)) clearInterval(tm); }, 100);
    }).catch(e => { over = true; clearInterval(tm); Snd.hush(); shut(); throw e; });
  }
  // One of them is lying: MIMIC comes in person with Proofy's face on. {v: 0 the real one | 1 the double | 2 too slow}
  async function askLie() {
    const X = 112, Y = 590, Z = A.fake, I = A.mimic, w = Story.wait, go = (o, to, ms, e) => { St.tween(o, to, ms, e || "io"); }, f = F;
    St.B.off = true; HUD.prove.hidden = true; Story.tip(); Snd.music("tense"); Snd.play("glitch"); Snd.say("lol"); P.ring = false; P.hurt = 0; Object.assign(P, { pose: "down", eyes: "wide", mouth: "o" }); banner(t("lie"));
    Object.assign(I, { show: true, back: false, x: 0, y: -260, h: 270, face: "grin", a: 1, rot: 0, hl: "open", hr: "open" }); go(I, { y: 300 }, 420, "out"); go(P, { x: -X, k: 0.5, y: Y }, 420); await w(440); go(I, { x: X, y: 560 }, 330); await w(340);
    Snd.play("glitch"); St.flash(0.5, "#ff4f9e"); St.shake(0.4); I.show = false; Object.assign(Z, { show: true, x: X, y: Y, k: 0.5, glitch: 0.7, pose: "wave", eyes: "open", mouth: "smile", ring: false, hover: 1, a: 1, hat: P.hat, aura: P.aura, flip: 1, square: true, pix: 0, bare: false, rot: 0, talk: 0, sx: 1, sy: 1, white: 0 }); Object.assign(P, { pose: "wave", eyes: "open", mouth: "smile" }); await w(620);
    // they change places. While they run the water is rough; when they stop it calms down and tells the truth
    St.tween(W, { chop: 1 }, 200); P.pose = Z.pose = "down"; P.mouth = Z.mouth = "line"; let d = 1;
    for (let i = 0; i < 5; i++) { const ms = 330 - i * 34; Snd.play("whoosh", i % 2); go(P, { x: X * d }, ms); go(Z, { x: -X * d }, ms); St.tween(P, { y: Y - 60 * d }, ms / 2, "out").then(() => St.tween(P, { y: Y }, ms / 2, "in")); St.tween(Z, { y: Y + 40 * d }, ms / 2, "out").then(() => St.tween(Z, { y: Y }, ms / 2, "in")); d = -d; await w(ms + 30); }
    Snd.play("glitch"); St.flash(0.45); P.glitch = Z.glitch = 0.5; if (Math.random() < 0.5) { const x = P.x; P.x = Z.x; Z.x = x; } P.eyes = Z.eyes = "open"; P.mouth = Z.mouth = "smile"; P.pose = Z.pose = "wave"; St.tween(W, { chop: 0 }, 1500, "in");
    const LIMIT = 7, S0 = W.screen, was = S0.mode; Object.assign(S0, { mode: "count", left: LIMIT }); Story.tip("lieN"); let v = -1; const pick = G.choose(x => (x < 0) === (P.x < 0) ? 0 : 1).then(a => { v = a; }, () => { v = 2; });
    for (let i = 0; i < LIMIT * 20 && v < 0; i++) { await w(50); S0.left = LIMIT - (i + 1) / 20; if (i % 20 === 19) Snd.play("tick", i > 70 ? 6 : 2); } if (v < 0) { v = 2; chooser = null; } void pick;
    const right = v === 0; Story.tip(); S0.mode = was === "count" ? "chart" : was; Snd.play(right ? "ok" : "no"); if (right) { Object.assign(P, { eyes: "happy", mouth: "laugh", pose: "up" }); St.burst(P.x, P.y, 24, { k: "star", c: "#ffd28a" }); St.cheer(1.4); } else { Object.assign(P, { eyes: "hurt", mouth: "o", pose: "down" }); St.shake(0.5); St.flash(0.4, "#ff2d63"); }
    St.pop(right ? t("callRight") : v === 1 ? t("lieWrong") : t("callSlow"), 0, 360, { size: right ? 50 : 40, c: right ? "#ffe2c2" : "#ff8a9a", d: 0.6, vy: -30 });
    Z.glitch = 1; Snd.play("glitch"); await w(380); Z.show = false; St.burst(Z.x, Z.y, 34, { k: "px", cs: ["#ff2d8a", "#f3eefb", "#1a1026"], v1: 520, g: 300 }); Object.assign(I, { show: true, x: Z.x, y: 480, h: 250, face: right ? "shock" : "grin", a: 1, back: false }); if (!right || (M.lies = (M.lies || 0) + 1) < 3) { Story.tip("lieLook"); keep(); } await w(right ? 420 : 900); go(I, { y: -320, rot: 0.6 }, 560, "in"); Snd.play("whoosh", 1);
    go(P, { x: 0, k: 0.72, y: St.PY }, 480); await w(580); I.show = false; I.rot = 0; Story.tip(); if (F !== f) throw new Error("gone"); Object.assign(P, { ring: true, pose: "up", eyes: "open", mouth: "smile" }); St.B.off = false; HUD.prove.hidden = false; Snd.music(f.s.q >= 2 ? "boss" : "battle"); return { v, right };
  }
  function askCard(ids) {                                                // index of the chosen card
    Snd.play("reveal"); return Story.hold(res => {
      open(`<h2 class="center">${t("pickCard")}</h2><p class="center note">${t("pickNote")}</p><div class="cards">${ids.map((c, i) => { const k = T.CARDS[c]; return `<button class="card" data-i="${i}" style="--i:${i}"><span class="ci">${icoCard(c)}</span><span class="ct"><b>${esc(L(k[0]))}</b><em>${esc(L(k[1]))}</em><small><u>${t("real")}</u> ${esc(L(k[2]))}</small></span></button>`; }).join("")}</div>`, "pick");
      qa(".card").forEach(b => { b.onclick = () => { if (box.dataset.l) return; box.dataset.l = 1; Snd.play("card"); b.classList.add("on"); setTimeout(() => { delete box.dataset.l; shut(); res(+b.dataset.i); }, 330); }; });
    }).catch(e => { delete box.dataset.l; shut(); throw e; });
  }
  function pause(v) {
    if (v === paused || (v && (!F && !Story.on))) return; paused = v; Snd.sleep(v);
    if (v) { $("pause-box").innerHTML = `<h2>${t("paused")}</h2><p>${t(F && F.o.ranked ? "pausedNote" : "pausedEp")}</p><button class="btn amber wide" id="pb-go">${t("resume")}</button><button class="btn ghost wide" id="pb-out">${t(F && F.o.ranked ? "leave" : "leaveEp")}</button>`; $("pause").hidden = false; veil(); $("pb-go").onclick = () => pause(false); $("pb-out").onclick = leave; $("pb-go").focus({ preventScroll: true }); } else { $("pause").hidden = true; veil(); }
  }
  function leave() { D3.stop(); paused = false; Snd.sleep(false); $("pause").hidden = true; veil(); F = null; St.B.sim = null; St.B.off = false; W.chop = 0; HUD.hud.hidden = true; HUD.prove.hidden = true; document.body.classList.remove("fighting"); shut(); chooser = null; Story.stop(); $("tbc").hidden = true; toHub(); }

  /* ---------------------------------------------------------------- the episode */
  const G = {
    fight, note() {}, async call(id) { const r = await askCall(id); if (r.right) { St.cheer(1); } return r; }, async pick(ids) { return ids[await askCard(ids)]; },
    choose(fn) { return Story.hold(res => { chooser = (x, y) => { chooser = null; res(fn(x, y)); }; }); }, unchoose() { chooser = null; }, nick: () => prof.n || myName() || "", city: () => cityNow,
    ask(title, opts) {                                                   // two big buttons over the scene. Gives the number of the pressed one
      Snd.play("reveal"); return Story.hold(res => { open(`<h2 class="center">${t(title)}</h2><div class="two ask">${opts.map(([k, c], i) => `<button class="btn ${c}" data-i="${i}">${t(k)}</button>`).join("")}</div>`, "small asks"); qa(".ask .btn").forEach(b => { b.onclick = () => { Snd.play("click"); shut(); res(+b.dataset.i); }; }); }).catch(e => { shut(); throw e; });
    },
    ring(who, txt) {                                                     // somebody with your own name is calling
      Snd.play("ring"); buzz([60, 60, 60, 200, 60, 60, 60]); let tm = 0; return Story.hold(res => {
        open(`<div class="phone"><p class="ph-top">${ico("phone")}${t("callIn")}</p><div class="ava odd"><span>${esc([...who][0].toUpperCase())}</span></div><h2>${esc(who)}</h2><p class="msg">${T.lang === "uk" ? "«" : "“"}${esc(txt)}${T.lang === "uk" ? "»" : "”"}</p><div class="two"><button class="btn no">${ico("phone")}${t("hang")}</button><button class="btn yes">${ico("check", 2.6)}${t("trust")}</button></div></div>`, "call");
        const done = () => { clearInterval(tm); shut(); res(); }; qa(".two .btn").forEach(b => { b.onclick = done; }); let n = 0; tm = setInterval(() => { if (paused) return; if (++n % 3 === 0 && n < 9) Snd.play("ring"); if (n > 11) done(); }, 1000);
      }).catch(e => { clearInterval(tm); shut(); throw e; });
    }
  };
  async function episode(from) {
    hideHub(); ev("ep_start"); const full = await Story.play(G, from); if (!full) return; ev("ep_done"); const first = !prof.ep; await act("episode", { n: 1 }); Story.base(); W.day = 1; Snd.music("calm"); dress(); Object.assign(P, { pose: "wave" });
    await factsGame(T.FACTS, "facts"); if (first) { await unlocked(); await school(); } toHub();
  }
  // behind Sector 7
  QS.tree = () => cityNow.tree || 0;
  const deep = () => !!(E2 && (C.preview || QS.open(cityNow.proofs)));
  async function episode2(from) {
    hideHub(); ev("ep2_start"); Story.tip("ep2Load"); await St.load(E2.art); Story.tip(); const full = await Story.play(G, from, E2); if (!full) return; ev("ep2_done"); const r = await act("episode", { n: 2 }); Story.base(); W.day = 1; Snd.music("calm"); dress(); Object.assign(P, { pose: "wave" });
    await factsGame(E2.FACTS, "facts2"); if (r && r.got === "pet:old") await newFriend(); toHub();
  }
  function newFriend() { return new Promise(res => { Snd.play("level"); St.confetti(0, 420, 60); open(`<div class="glow">${Array.from({ length: 24 }, (_, i) => `<i style="--a:${i * 15}deg;--d:${(i % 5) * 0.16}s"></i>`).join("")}<img class="px8" alt="" src="${C.assets}qday/pet-old.webp"></div><h2 class="center">${t("oldT")}</h2><p class="center note">${t("oldN")}</p><div id="shot"></div><button class="btn amber wide" id="ok">${t("done")}</button>`, "small"); shotOf(() => ({ paint: logo => QS.poster(QS.GOAL, logo, true) }), t("shEp2")); q("#ok").onclick = () => { shut(); res(); }; }); }
  function factsGame(FACTS, id) {                                        // true or cartoon?
    return new Promise(res => {
      let i = 0, right = 0; const close = () => { shut(); res(); };
      const show = () => { const f = FACTS[i]; open(`<p class="kick">${t("factsT")}</p>${i === 0 ? `<p class="note">${t("factsN")}</p>` : ""}<h2 class="q">${esc(L(f.q))}</h2><div class="two"><button class="btn ghost" data-v="0">${t("cartoon")}</button><button class="btn amber" data-v="1">${t("yes")}</button></div><div class="dots">${FACTS.map((_, k) => `<i class="${k < i ? "on" : k === i ? "now" : ""}"></i>`).join("")}</div>${i === 0 ? `<button class="later" id="lt">${t("later")}</button>` : ""}`, "facts"); if (q("#lt")) q("#lt").onclick = () => { Snd.play("click"); close(); }; qa(".two .btn").forEach(b => { b.onclick = () => reply(+b.dataset.v); }); };
      const reply = v => { const f = FACTS[i], ok = v === f.t; if (ok) right++; Snd.play(ok ? "ok" : "no"); q(".two").outerHTML = `<div class="verdict ${ok ? "good" : "bad"}"><b>${ok ? t("callRight") : t("callWrong")} ${f.t ? t("yes") : t("cartoon")}.</b><p>${esc(L(f.a))} <a href="${f.src[1]}" target="_blank" rel="noopener">${t("check")}: ${esc(f.src[0])}${ico("ext")}</a></p></div><button class="btn amber wide" id="nx">${i < FACTS.length - 1 ? t("next") : t("done")}</button>`; q("#nx").onclick = () => { q("#nx").onclick = null; Snd.play("click"); if (++i < FACTS.length) show(); else { if (id === "facts") act("visit", { id }); close(); } }; };
      show();
    });
  }
  function unlocked() { return new Promise(res => { Snd.play("level"); open(`<div class="seal">${ico("moon")}</div><h2 class="center">${t("unlocked")}</h2><p class="center note">${t("unlockedN")}</p><button class="btn amber wide" id="ok">${t("done")}</button>`, "small"); q("#ok").onclick = () => { shut(); res(); }; }); }

  /* ---------------------------------------------------------------- the night watch */
  function coach() {                                                     // hints for somebody who has never played
    let a = 0, b = 0, g = 0; return s => { if (s.q > 0) { if (a < 9) { a = 9; Story.tip(); } const f = s.foes.some(x => x.type === "gift"); if (f && !g) { g = s.t; Story.tip("hGift"); } else if (g > 0 && s.t > g + 300) { g = -1; Story.tip(); } return; } const h = R.nextHit(s); if (a === 0) { a = 1; Story.tip("hTap"); } else if (a === 1 && s.batch > 12 && h && s.t > h.a + 90) { a = 2; Story.tip("hRing"); } else if (a === 2 && s.st.proofs) { a = 3; b = s.t; Story.tip("hBots"); } else if (a === 3 && s.t > b + 300) { a = 4; Story.tip(); } };
  }
  const BARKS = Object.keys(T.BARKS).filter(k => k !== "poke").flatMap(k => T.BARKS[k].map((_, i) => k + i)), POKES = ["start", "poke"].flatMap(k => T.BARKS[k].map((_, i) => k + i));
  async function night(duel) {                                           // duel: {id} from the server or a full challenge from the link
    hideHub(); ev("night_start"); Snd.fresh(); Snd.tracks(["battle", "boss", "tense", "fever", "dawn"]); if (!prof.r) M.nights = 0; const key = today(); let run = null, seed = key + "-local", mood = moodNow(), rival = null;
    let slow = setTimeout(() => Story.tip("getNight"), 700);
    await Promise.race([Net.again(), sleep(4000)]); if (Net.on && !(duel && duel.k)) { try { const r = await Net.call({ action: "start", duel: duel ? duel.id : undefined }); run = r.run; seed = r.seed; mood = r.mood; rival = r.rival || null; } catch (e) { if (e.body && e.body.error === "no_duel") duel = null; } }
    clearTimeout(slow); Story.tip(); const lone = Net.on && !run && !(duel && duel.k);  // the server is there but did not hand out a ticket
    if (duel && duel.k) { seed = duel.k; mood = duel.m; rival = { n: duel.n, score: duel.s, ghost: duel.g }; }
    const md = R.MOODS[mood], cfg = R.nightConfig(seed, mood); Snd.voices(BARKS.concat(cfg.calls.filter(i => i !== R.LIE).map(i => "k" + i))); Story.base(); dress(); St.clearFx(); W.moon = md.id === "moon" ? 1 : 0; W.fog = md.id === "fog" ? 1 : 0; W.screen.mode = W.ad ? "ad" : "chart"; Object.assign(P, { pose: "up", mouth: "laugh" });
    Snd.music("battle"); banner(rival ? `${rival.n} · ${T.num(rival.score)}` : `${t("night")} ${nightNo()} · ${L(T.MOODS[md.id][0])}`, lone ? t("noTicket") : L(T.MOODS[md.id][1])); Story.bark("start"); const tg = rival ? null : ((boards.night || (boards.night = localBoard("night"))).top || []).filter(x => !x.me && x.s > 0).map(x => ({ n: x.n, s: x.s })).sort((a, b) => a.s - b.s);
    await sleep(700); let out; try { out = await fight(cfg, { ranked: true, rival, targets: tg, coach: prof.r < 1 && !M.nights ? coach() : null }); } catch { return; }
    M.nights++; ev("night_done"); const s = out.s, r = { total: s.total, dead: s.dead, ko: s.fever, st: s.st }, before = prof.x; let res = null, err = "";
    let counted = false, lost = false; later = null; slow = setTimeout(() => Story.tip("countNight"), 700);
    if (run) {
      const tape = R.pack(out.log); try { res = await turn(async () => { if (!await pay()) throw new Error("offline"); return Net.call({ action: "finish", run, tape }); }); take(res.p); cityNow = res.city || cityNow; if (!duel) boards.night = res.board; } catch (e) { counted = e.message === "used"; lost = !counted && (!e.code || e.code >= 429); err = counted ? "" : e.message; }
      if (counted) { await Net.hello().catch(() => {}); if (!duel) await board("night"); }      // the night is in, only the answer got lost on the way
      if (lost) { err = "later"; owe("finish", { run, tape }); later = { run, done: r => { later = null; if (q("#tot")) { Snd.play("ok"); result(s, r || res, before, "", duel); } else toast(t("nightIn")); } }; }
    }
    clearTimeout(slow); Story.tip();
    if (lone) err = "ticket"; if (!res) { const pr = Net.on ? JSON.parse(JSON.stringify(prof)) : prof, gains = R.addRun(pr, key, r); res = { total: s.total, gains, duel: rival ? { n: rival.n, score: rival.score, won: s.total > rival.score } : null }; if (rival) { if (res.duel.won && !counted) { prof.w++; R.dayOf(prof, key).duel++; } M.friends = M.friends.filter(f => f.n !== rival.n).concat({ n: rival.n, s: rival.score }).slice(-30); } if (!duel && s.total > (M.best[key] || 0)) { M.best[key] = s.total; res.best = true; } if (!Net.on) M.p = prof; cityNow.proofs += Net.on ? 0 : s.st.proofs; if (!duel && !Net.on) boards.night = localBoard("night"); } if (counted) res.drew = true;
    lastRun = { s: s.total, k: seed, m: mood, g: ghostOf(cfg, out.log) }; lastDuel = ""; keep(); result(s, res, before, err, duel);
  }
  function ghostOf(cfg, log) { const g = []; R.replay(cfg, log, x => { if (x.t % 120 === 0) g[x.t / 120 - 1] = x.score; }); return g; }

  function result(s, res, xp0, err, duel) {
    const st = s.st, b = boards.night, place = !err && b && b.me, d = res.duel; if (s.dead) Snd.music("calm"); const bon = [[t("rBase"), s.score]]; if (s.dawnBonus) bon.push([t("rDawn"), s.dawnBonus]); if (s.koBonus) bon.push([t("rKo"), s.koBonus]); const row = res.gains.row;
    const sig = T.SIGNALS.filter(x => x.r <= prof.r), fresh = sig.length > M.sig ? sig[sig.length - 1] : null;
    open(`<p class="kick">${s.dead ? t("dead") : t("dawn")}${res.best ? ` <span class="tag">${t("best")}</span>` : ""}</p><div class="total" id="tot">0</div><div class="bon">${bon.map(([k, v]) => `<span>${k}<b>+${T.num(v)}</b></span>`).join("")}</div>
      ${d ? `<div class="duel ${d.won ? "good" : "bad"}"><b>${d.own ? t("ownDuel") : d.won ? t("won") : t("lostDuel")}</b><span>${esc(d.n)} · ${T.num(d.score)}</span></div>` : place ? `<div class="place"><span>${t("place")}</span><b>${place.r}</b><span>${t("of")} ${T.num(b.total)}</span></div>` : ""}
      ${row && !err ? `<div class="rowup">${ico("flame")}<b>${t("streakT", { n: `${res.gains.streak} ${T.plural(res.gains.streak, "days")}` })}</b><span>+${row} ${t("sparks")}</span></div>` : ""}
      <div class="stats"><div><b>${st.perfect}</b><small>${t("stPerfect")}</small></div><div><b>${st.pops}</b><small>${t("stBots")}</small></div><div><b>×${T.dec(st.chainMax, 1)}</b><small>${t("stChain")}</small></div><div><b>${st.scams}</b><small>${t("stFake")}</small></div></div>
      ${err ? "" : `<div class="xp"><div class="xpl"><span>${t("lvl")} <b id="lv">0</b></span><span class="plus">+${res.gains.xp} XP · +${res.gains.sparks} ${t("sparks")}</span></div><div class="bar"><i id="xpb"></i></div></div>`}
      ${err ? `<p class="note warn">${t(err === "later" ? "runLater" : "runLost")}</p>` : ""}${!err && st.proofs && (res.city || res.drew || C.preview) ? `<div class="secg"><canvas width="200" height="200"></canvas><span><b>+${st.proofs} ${T.plural(st.proofs, "pixels")}</b><small>${t("secPlus", { s: t("sector") })}: ${T.num(Math.min(QS.GOAL, cityNow.proofs))} ${t("secOf", { all: T.num(QS.GOAL) })}</small></span></div>` : ""}<div id="quiz"></div>${fresh ? `<div class="signal">${ico("wave")}<span><b>${t("signal")}</b>${esc(L(fresh.t))}</span></div>` : ""}<div id="shot"></div>
      <div class="col"><button class="btn amber wide" id="again">${t("again")}${ico("arrow", 2.4)}</button><div class="two"><button class="btn ghost" id="chal">${ico("swords")}${t("duelT")}</button><button class="btn ghost" id="home">${ico("city")}${t("tabPlay")}</button></div></div>`, "result");
    M.sig = sig.length; keep(); const tot = q("#tot"), t1 = performance.now(), roll = () => { const k = Math.min(1, (performance.now() - t1) / 900), e = 1 - Math.pow(1 - k, 3); tot.textContent = T.num(s.total * e); if (k < 1 && document.body.contains(tot)) requestAnimationFrame(roll); }; roll();
    xpBar(xp0, prof.x); if (!err) quiz(res.gains.xp); const sg = q(".secg canvas"); if (sg) sleep(900).then(() => { if (sg.isConnected) QS.drop(sg, cityNow.proofs, st.proofs, false, i => Snd.play("tick", i % 7)); }); makeShot(s, !d && place ? [place.r, b.total] : null); q("#again").onclick = () => { Snd.play("click"); ev("again"); shut(); night(d && !d.own ? duel : null); }; q("#home").onclick = () => { Snd.play("click"); shut(); toHub(); }; q("#chal").onclick = () => shareDuel(q("#chal"));
  }
  function lvlPart(x) { const l = R.levelOf(x), a = l ? R.PASS_XP[l - 1] : 0, b = R.PASS_XP[l]; return { l, k: b ? (x - a) / (b - a) : 1 }; }
  function xpBar(from, to) { const i = q("#xpb"), n = q("#lv"); if (!i) return; const a = lvlPart(from), b = lvlPart(to); n.textContent = a.l; i.style.transition = "none"; i.style.transform = `scaleX(${a.k})`; void i.offsetWidth; i.style.transition = ""; setTimeout(() => { if (b.l > a.l) { i.style.transform = "scaleX(1)"; setTimeout(() => { n.textContent = b.l; Snd.play("level"); const pl = q(".plus"); if (pl) pl.textContent = `${t("levelUp")} ${b.l}`; i.style.transition = "none"; i.style.transform = "scaleX(0)"; void i.offsetWidth; i.style.transition = ""; i.style.transform = `scaleX(${b.k})`; }, 620); } else i.style.transform = `scaleX(${b.k})`; }, 350); }
  function quiz(xp) {                                                    // instead of an ad
    const h = q("#quiz"); if (!h) return; const n = (M.quizN || 0) % T.QUIZ.length, z = T.QUIZ[n]; M.quizN = n + 1; keep();
    h.innerHTML = `<div class="quiz"><p class="kick">${t("dblT")}</p><p class="note">${t("dblN")}</p><b class="qq">${esc(L(z.q))}</b><div class="two"><button class="btn ghost sm" data-v="0">${t("no")}</button><button class="btn ghost sm" data-v="1">${t("yes")}</button></div></div>`;
    h.querySelectorAll(".btn").forEach(b => { b.onclick = async () => { const ok = +b.dataset.v === z.t; Snd.play(ok ? "ok" : "no"); h.innerHTML = `<div class="quiz ${ok ? "good" : "bad"}"><b>${ok ? `${t("dblOk")}: +${xp}` : t("dblNo")}</b><p class="note">${esc(L(z.a))}</p></div>`; if (ok) { const a = prof.x, r = await act("quiz"); if (!r.error) xpBar(a, prof.x); } }; });
  }

  /* ---------------------------------------------------------------- sharing */
  const b64 = { enc: s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), dec: s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))) };
  function duelLink() { const r = lastRun; return C.url + "#d=" + b64.enc(JSON.stringify([myName() || "Proofy fan", r.s, r.k, r.m, r.g.map((v, i, a) => v - (a[i - 1] || 0))])); }
  function readDuel(h) { try { const [n, s, k, m, g] = JSON.parse(b64.dec(h)); let a = 0; if (typeof k !== "string" || k.length > 40 || !(m >= 0 && m < 7) || !Array.isArray(g) || g.length > 120) return null; return { n: String(n).slice(0, 16), s: Math.max(0, Math.floor(s)) || 0, k, m: m | 0, g: g.map(v => a += Number(v) || 0) }; } catch { return null; } }
  async function copy(text, btn) { let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch { const i = document.createElement("textarea"); i.value = text; i.style.cssText = "position:fixed;opacity:0"; document.body.append(i); i.select(); try { ok = document.execCommand("copy"); } catch {} i.remove(); } toast(ok ? t("copied") : t("copyFail")); if (btn && ok) { btn.classList.add("done"); setTimeout(() => btn.classList.remove("done"), 1500); } return ok; }
  async function shareDuel(btn) {
    if (!lastRun) { toast(t("duelNeed")); return; } Snd.play("click"); ev("share"); if (!lastDuel) { lastDuel = duelLink(); if (Net.on) { try { const r = await Net.call({ action: "duel" }); lastDuel = `${C.url}?d=${r.id}&i=${M.me.slice(0, 12)}`; } catch {} } } if (!btn.isConnected) return;
    const txt = t("shScore", { s: T.num(lastRun.s) }), was = box.innerHTML; const en = encodeURIComponent; const host = document.createElement("div"); host.className = "share"; host.innerHTML = `<p class="note">${C.preview ? t("previewNote") : t("duelN")}</p><input readonly value="${esc(lastDuel)}" aria-label="link"><div class="three"><button class="btn amber sm" data-c>${ico("copy")}${t("duelGo")}</button><a class="btn ghost sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=${en(lastDuel)}&text=${en(txt)}">${ico("plane")}Telegram</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${en(txt)}&url=${en(lastDuel)}">${XL}Post</a></div>`;
    const old = btn.parentElement.parentElement.querySelector(".share"); if (old) old.remove(); btn.parentElement.after(host); host.querySelector("[data-c]").onclick = e => copy(lastDuel, e.currentTarget); host.querySelector("input").onclick = e => e.target.select(); host.scrollIntoView({ block: "nearest", behavior: "smooth" }); void was;
  }
  // the night as a poster in the colours of the site. The player gets a picture, the feed gets a link to the game
  let shot = null;
  function makeShot(s, place) {
    const n = nightNo(), k = T.MOODS[R.MOODS[lastRun.m].id]; return shotOf(() => ({ pose: "up", eyes: s.dead ? "hurt" : "happy", mouth: s.dead ? "o" : "laugh", dead: s.dead, score: s.total, head: s.dead ? t("cardDead") : t("cardHead"), line: `${place ? `#${place[0]} ${t("of")} ${T.num(place[1])} · ` : ""}${t("night")} ${n}: ${L(k[0])}`, sub: `${s.st.perfect} ${t("stPerfect").toLowerCase()} · ×${T.dec(s.st.chainMax, 1)} ${t("stChain").toLowerCase()} · ${s.st.pops} ${t("stBots").toLowerCase()}`, beat: t("cardBeat") }), t("shScore", { s: T.num(s.total) }));
  }
  async function shotOf(make, text) {                                    // draws the poster and puts a button with it into #shot
    const h = q("#shot"); shot = null; if (!h) return; await sleep(500); const o = make(), logo = await St.img("logo", C.root + "assets/brand/logo-192.png"); if (o.paint) { await put(o.paint(logo)); return; } const who = Object.assign({}, P, { cv: null, pcv: null, key: "", pose: o.pose, eyes: o.eyes, mouth: o.mouth, hat: prof.e.hat || "", pix: 0, talk: 0, square: false, blinkNow: false }), c = D.poster(Object.assign({ who, title: t("title"), url: C.url.replace(/^https:\/\/|\/$/g, ""), logo }, o)); await put(c);
    async function put(c) { const blob = await new Promise(r => c.toBlob(r, "image/png")); if (!blob || !document.body.contains(h)) return; shot = { blob, url: URL.createObjectURL(blob), text };
    h.innerHTML = `<button class="shot" id="shot-go"><img alt="" src="${shot.url}"><span><b>${t("cardT")}</b><small>X · Telegram · Discord</small></span>${ico("share")}</button>`; q("#shot-go").onclick = sendShot; }
  }
  async function sendShot() {
    if (!shot) return; Snd.play("click"); ev("card"); const f = new File([shot.blob], "proofy-q-day.png", { type: "image/png" }), text = shot.text, link = invLink();
    if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: `${text} ${link}` }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    const h = q("#shot"), en = encodeURIComponent, can = !!(navigator.clipboard && root.ClipboardItem); h.innerHTML = `<div class="share"><img class="big" alt="" src="${shot.url}"><div class="three">${can ? `<button class="btn amber sm" data-c>${ico("copy")}${t("cardCopy")}</button>` : ""}<button class="btn ghost sm" data-s>${ico("down")}${t("save")}</button><a class="btn ghost sm" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${en(text)}&url=${en(link)}">${XL}Post</a></div></div>`;
    const b = h.querySelector("[data-c]"); if (b) b.onclick = async () => { try { await navigator.clipboard.write([new root.ClipboardItem({ "image/png": shot.blob })]); toast(t("cardCopied")); b.classList.add("done"); setTimeout(() => b.classList.remove("done"), 1500); } catch { toast(t("cardHold")); } }; h.querySelector("[data-s]").onclick = () => { Snd.play("click"); savePic(shot.blob, "proofy-q-day.png"); }; h.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function savePic(blob, name) { if (C.save) { C.save(blob, name); return; } const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
  function toast(m) { const e = $("toast"); e.textContent = m; e.hidden = false; e.style.animation = "none"; void e.offsetWidth; e.style.animation = ""; clearTimeout(toast.t); toast.t = setTimeout(() => { e.hidden = true; }, 2200); }

  /* ---------------------------------------------------------------- the road to Starknet L1 */
  const ui = { open, shut, q, qa, esc, ico }, passed = () => R.DRILLS.map((_, i) => !!(prof.dr >> i & 1)), l1Left = () => dayDiff(today(), C.l1.testnet), l1When = () => l1Left() > 0 ? t("l1Left", { n: `${l1Left()} ${T.plural(l1Left(), "days")}` }) : t("l1Soon");
  function school() {                                                    // the list of drills; resolves when the window is closed
    Snd.voices(R.DRILLS.map(d => "d_" + d)); return new Promise(res => {
      const IC = { ai: "phone", qc: "pqsign", simple: "city", delay: "clock", agile: "recursion", watch: "tower" }, bye = () => { shut(); res(); };
      const go = id => { ev("drill_start"); D3.run(id, ui, { leave: list, win: async box => { const r = await act("drill", { id }), g = r.got || {}; ev("drill_done"); if (!box || !document.body.contains(box)) return; const nx = R.DRILLS.find((x, i) => !(prof.dr >> i & 1)); box.innerHTML = `${g.xp ? `<p class="d-got">+${g.xp} XP · +${g.sparks} ${t("sparks")}</p>` : ""}<button class="btn amber wide" id="d-next">${nx ? t("l1More") : t("done")}${ico("arrow", 2.4)}</button>`; q("#d-next").onclick = () => { Snd.play("click"); D3.stop(); if (g.ready) ready(); else if (nx) go(nx); else list(); }; box.scrollIntoView({ block: "end", behavior: "smooth" }); } }); };
      const list = () => { const ok = passed(), k = ok.filter(Boolean).length, nx = R.DRILLS[ok.indexOf(false)]; open(`<div class="d-top"><p class="kick">${l1When()}</p><button class="x" type="button" id="l-x" aria-label="${t("close")}">${ico("close")}</button></div><h2>${t("l1T")}</h2><p class="note">${t("l1N")}</p><canvas id="l-road" class="road" aria-hidden="true"></canvas><ul class="dl">${R.DRILLS.map((id, i) => `<li><button type="button" data-dr="${id}" class="${ok[i] ? "ok" : id === nx ? "nx" : ""}"><span class="qi">${ico(IC[id])}</span><span><small>${esc(L(T.DRILLS[id].rule))}</small><b>${esc(L(T.DRILLS[id].name))}</b></span>${ok[i] ? `<em>${ico("check", 2.8)}</em>` : ""}</button></li>`).join("")}</ul>${nx ? `<button class="btn amber wide" id="l-go">${t(k ? "l1More" : "l1Go")}${ico("arrow", 2.4)}</button>` : `<button class="btn amber wide" id="l-ok">${t("l1Done")}${ico("arrow", 2.4)}</button>`}<p class="src">${t("l1Src")} <a href="${C.l1.url}" target="_blank" rel="noopener">starknet.io/L1${ico("ext")}</a><br>${t("l1We")}</p>`, "l1"); D3.road(q("#l-road"), ok); qa("[data-dr]").forEach(b => { b.onclick = () => { Snd.play("click"); go(b.dataset.dr); }; }); q("#l-x").onclick = () => { Snd.play("click"); bye(); }; if (q("#l-go")) q("#l-go").onclick = () => { Snd.play("click"); go(nx); }; if (q("#l-ok")) q("#l-ok").onclick = () => { Snd.play("click"); ready(); }; };
      const ready = () => { Snd.play("level"); St.confetti(0, 420, 90); open(`<div class="glow">${Array.from({ length: 24 }, (_, i) => `<i style="--a:${i * 15}deg;--d:${(i % 5) * 0.16}s"></i>`).join("")}<img alt="" src="${C.assets}qday/p-thumbs.webp"></div><h2 class="center">${t("l1Done")}</h2><p class="center note">${t("l1DoneN")}</p>${cityNow.ready > 1 ? `<p class="center note">${t("l1All", { n: T.num(cityNow.ready) })}</p>` : ""}<div id="shot"></div><button class="btn ghost wide" id="r-x">${t("done")}</button>`, "small"); q("#r-x").onclick = () => { Snd.play("click"); bye(); }; shotOf(() => ({ pose: "thumbs", eyes: "happy", mouth: "laugh", head: t("l1Head"), big: "Starknet L1", line: t("l1Line"), sub: t("l1Sub"), beat: t("l1Beat") }), t("shL1")); };
      list();
    });
  }

  /* ---------------------------------------------------------------- the word hidden in the teaser on X */
  const BITS = 0x444159, bitsRow = () => Array.from({ length: 24 }, (_, i) => `<i${BITS >> (23 - i) & 1 ? ' class="on"' : ""}></i>`).join("");
  function codeBox() {
    Snd.play("click"); ev("code_open"); return new Promise(res => {
      const close = () => { shut(); res(); }, won = () => { const on = prof.e.aura === "dots"; open(`<div class="glow">${Array.from({ length: 24 }, (_, i) => `<i style="--a:${i * 15}deg;--d:${(i % 5) * 0.16}s"></i>`).join("")}<img alt="" src="${C.assets}qday/p-wave.webp"></div><h2 class="center">${t("codeOk")}</h2><p class="center note">${t("codeOkN")}</p>${on ? "" : `<button class="btn amber wide" id="cw">${t("wearNow")}</button>`}<button class="btn ghost wide" id="cx">${t("done")}</button>`, "small"); q("#cx").onclick = () => { Snd.play("click"); close(); }; if (q("#cw")) q("#cw").onclick = async e => { const b = e.currentTarget; b.disabled = true; await act("equip", { slot: "aura", id: "dots" }); Snd.play("level"); dress(); if (b.isConnected) close(); }; };
      if (prof.q.ocode) { won(); return; }
      open(`<div class="code big">${bitsRow()}</div><h2 class="center">${t("codeT")}</h2><p class="center note">${t("codeN")}</p><form class="codef" id="cf"><input id="ci" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${esc(t("codeN"))}"><button class="btn amber">${t("codeGo")}</button></form><p class="center note warn" id="cm" role="status"></p><a class="btn ghost wide" target="_blank" rel="noopener" href="${C.links.code}">${XL}${t("codePost")}</a><button class="later" id="cx">${t("later")}</button>`, "small");
      q("#cx").onclick = () => { Snd.play("click"); close(); }; q("#cf").onsubmit = async e => { e.preventDefault(); const i = q("#ci"), word = i.value; if (!word.trim()) return; const r = await act("code", { word }); if (!i.isConnected) { if (r.got) $("code").classList.add("ok"); return; } if (r.got) { i.blur(); Snd.play("victory"); ev("code_ok"); St.burst(P.x, P.y, 40, { c: "#ffd28a", v1: 620 }); $("code").classList.add("ok"); won(); return; } Snd.play("no"); q("#cm").textContent = r.error ? t("offlineNow") : /look\s*down|вниз|під ноги|aşağı/i.test(word) ? t("codeDown") : t("codeNo"); i.select(); };
    });
  }

  /* ---------------------------------------------------------------- the hub */
  const hub = $("hub"), sheet = $("sheet"); let tab = "play", hubOn = false, pokes = 0, inst = null;
  const wide = () => innerWidth >= 900;
  function dress() { P.hat = prof.e.hat || ""; P.aura = prof.e.aura || "peach"; P.pet = prof.e.pet || ""; if (P.hat || P.pet) St.load(St.LATER); }
  function camHub() { if (!hubOn) return; St.tween(St.cam, { x: wide() ? Math.min(215 / St.V.s * St.V.dpr, Math.max(0, 996 - St.V.vw / 2)) : 0, y: wide() ? 0 : 185, z: 1 }, 500, "io"); }
  function hideHub() { hubOn = false; hub.hidden = true; St.tween(St.cam, { x: 0, y: 0, z: 1 }, 400, "io"); }
  function toHub(to) {
    Story.base(); dress(); St.clearFx(); hubOn = true; hub.hidden = false; tab = to || "play"; Snd.music("calm"); Snd.voices(POKES); W.screen.mode = W.ad ? "ad" : "chart"; W.moon = R.MOODS[moodNow()].id === "moon" ? 1 : 0; Object.assign(P, { pose: "wave", eyes: "open", mouth: "smile" }); draw(); sheet.scrollTop = 0; camHub(); board("night").then(() => { if (hubOn && tab === "play") draw(); });
    if (R.levelOf(prof.x) > prof.pl) act("collect").then(r => { const g = (r.got || []).filter(x => typeof x === "string"); if (g.length) { toast(`${t("gotLook")}: ${g.map(nameOf).join(", ")}`); Snd.play("level"); } if (hubOn) draw(); });
    inbox.splice(0).forEach((m, i) => setTimeout(() => { if (m.k === "duel") toast(`${m.n} ${m.won ? t("inDuelWon") : t("inDuelLost")}: ${T.num(m.s)}`); else if (m.k === "friend") toast(`${m.n} ${t("inFriend")}`); else if (m.k === "list") toast(`@${m.n} ${t("inList")}`); else if (m.k === "gift") { toast(t("inGift")); Snd.play("level"); } }, 900 + i * 2500));
  }
  const nameOf = id => t("i_" + id.split(":")[1]);
  function ready() { const k = today(), ids = R.dailyQuests(k).concat(Object.keys(R.ONCE).filter(i => i !== "code"), R.INVITES.map(i => "inv" + i.n)); return ids.filter(i => { const s = R.questState(prof, k, i); return s && s.done && !s.claimed; }).length; }
  function draw(force) {                                                 // the same tab keeps its place, the focus, and what is being typed
    const same = hub.dataset.tab === tab, y = same ? sheet.scrollTop : 0, a = hub.contains(document.activeElement) ? document.activeElement : null, k = a && Object.keys(a.dataset)[0], sel = a && (a.id ? "#" + a.id : k ? `[data-${k}="${CSS.escape(a.dataset[k])}"]` : ""); if (same && !force && a && a.matches("input")) return;
    $("hub-title").innerHTML = `<b>${t("title")}</b><span>${t("night")} ${nightNo()} · ${t("seasonLeft", { n: `${daysLeft()} ${T.plural(daysLeft(), "days")}` })}</span>`;
    $("tabs").innerHTML = [["play", "city", "tabPlay"], ["quests", "quests", "tabQuests"], ["board", "trophy", "tabBoard"], ["friends", "users", "tabFriends"], ["look", "look", "tabLook"]].map(([id, i, k]) => `<button data-tab="${id}" aria-selected="${tab === id}" role="tab">${ico(i)}<span>${t(k)}</span>${id === "quests" && ready() ? `<em>${ready()}</em>` : ""}</button>`).join("");
    $("tabs").querySelectorAll("button").forEach(b => { b.onclick = () => { Snd.play("click"); tab = tab === b.dataset.tab && tab !== "play" && !wide() ? "play" : b.dataset.tab; const e = { quests: "quests", board: "board", look: prof.r >= R.SHOP_AFTER ? "shop" : "pass" }[tab]; if (e) ev(e); draw(); sheet.scrollTop = 0; }; });
    hub.dataset.tab = tab; sheet.innerHTML = ({ play: vPlay, quests: vQuests, board: vBoard, friends: vFriends, look: vLook }[tab])(); wire(); sheet.scrollTop = y; const n = sel && hub.querySelector(sel); if (n) n.focus({ preventScroll: true });
  }
  const S = s => sheet.querySelector(s), SS = s => [...sheet.querySelectorAll(s)];
  function vRoad() { const n = passed().filter(Boolean).length; return `<button class="l1c ${n === 6 ? "full" : ""}" id="l1">${ico("shield")}<span><b>${n === 6 ? t("l1Done") : t("l1T")}</b><small>${l1When()}${cityNow.ready > 9 ? ` · ${T.num(cityNow.ready)} ${t("l1Ready")}` : ""}</small></span><em>${n}/6</em></button>`; }
  function vCup() {                                                      // a prize from a partner: config.js, `cup`
    const c = C.cup; if (!c || dayDiff(today(), c.ends) < 0) return ""; const n = dayDiff(today(), c.ends) + 1;
    return `<div class="cup">${ico("trophy")}<span><b>${esc(L(c.name))}</b><small>${esc(L(c.prize))} · ${t("cupEnds", { n: `${n} ${T.plural(n, "days")}` })}</small></span>${c.link ? `<a class="btn ghost sm" target="_blank" rel="noopener" href="${esc(c.link)}">${t("cupGo")}</a>` : ""}</div>`;
  }
  function vRow() {                                                      // days in a row. The third and the seventh bring sparks, then the week starts again
    if (!prof.r) return ""; const gap = prof.last ? dayDiff(prof.last, today()) : 9, n = gap <= 1 ? prof.streak : 0, k = n ? (n - 1) % 7 + 1 : 0, full = k === 7 && gap === 1 ? 0 : k;
    return `<div class="row7">${ico("flame")}<span><b>${n ? t("streakT", { n: `${n} ${T.plural(n, "days")}` }) : t("streak0")}</b><small>${t("streakN")}</small></span><div class="d7">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${i <= full ? "on" : i === full + 1 && gap > 0 ? "now" : ""}">${R.STREAK[i] ? `+${R.STREAK[i]}` : ""}</i>`).join("")}</div></div>`;
  }
  const vSector = () => `<button class="sector ${QS.open(cityNow.proofs) ? "open" : ""}" id="sec"><canvas width="200" height="200"></canvas><span><b>${t("sector")}</b><em>${T.num(Math.min(QS.GOAL, cityNow.proofs))} <i>${t("secOf", { all: T.num(QS.GOAL) })}</i></em><small>${QS.open(cityNow.proofs) ? `${t("secOpen")}. ${t("ep2")}` : QS.full(cityNow.proofs) ? t("secDone") : `${t("secRule")} ${t("secWho")}`}</small></span>${ico("arrow", 2.2)}</button>`;
  // the winter tree has a page of its own (tree/). After the party the door to it stays: the greetings are still there
  const treeOn = () => { const w = C.tree; return !!(w && w.on && Date.now() >= Date.parse(w.start) && Date.now() < Date.parse(w.end) + 21 * 864e5); }, treeIn = () => `<img src="${C.assets}qday/tree/tree.webp" alt="" width="44" height="58"><span><b>${t("treeT")}</b><small>${t(Date.now() < Date.parse(C.tree.end) ? "treeN" : "treeE")}</small></span>${ico("arrow", 2.2)}`;
  const vTree = () => treeOn() ? `<a class="treeb" href="../qday/tree/">${treeIn()}</a>` : "";
  function vPlay() {
    const m = R.MOODS[moodNow()], k = T.MOODS[m.id], me = boards.night && boards.night.me, sig = T.SIGNALS.filter(x => x.r <= prof.r), nx = T.SIGNALS.find(x => x.r > prof.r);
    return `<div class="go"><div class="mood"><span class="mi">${ico("moon")}</span><div><small>${t("tonight")}</small><b>${esc(L(k[0]))}</b><span>${esc(L(k[1]))}</span></div>${me ? `<div class="mp"><small>${t("place")}</small><b>${me.r}</b><span>${T.num(me.s)}</span></div>` : ""}</div><button class="btn amber big wide" id="go">${t("watchGo")}${ico("arrow", 2.4)}</button></div>${vTree()}${passed().every(Boolean) ? vSector() + vRoad() : vRoad() + vSector()}${vCup()}${vRow()}
      <div class="tiles"><button class="tile" id="rep">${ico("film")}<span><small>${t("q1cap")}</small><b>${prof.ep ? t("replay") : t("play")}</b></span></button><button class="tile ${deep() ? "" : "off"}" id="sec2">${ico(deep() ? "film" : "lock")}<span><small>${t("ep2Cap")}</small><b>${deep() ? t(prof.ep > 1 ? "replay" : "ep2Now") : t("ep2When")}</b></span></button></div>${inst && prof.r > 1 ? `<button class="tile one" id="inst">${ico("down")}<span><b>${t("instT")}</b><small>${t("instN")}</small></span></button>` : ""}
      ${sig.length ? `<div class="signal">${ico("wave")}<span><b>${t("signal")} ${sig.length}/${T.SIGNALS.length}</b>${esc(L(sig[sig.length - 1].t))}${nx ? `<small>${t("signalNext")}: ${nx.r - prof.r} ${T.plural(nx.r - prof.r, "nights")}</small>` : ""}</span></div>` : ""}${Net.on ? "" : `<p class="note">${t("offline")}</p>`}`;
  }
  function qRow(id, icon) {
    const s = R.questState(prof, today(), id), rew = `${s.xp ? `+${s.xp} XP` : ""}${s.xp && (s.sparks || s.item) ? " · " : ""}${s.sparks ? `+${s.sparks} ${t("sparks")}` : ""}${s.sparks && s.item ? " · " : ""}${s.item ? nameOf(s.item) : ""}`, name = /^inv/.test(id) ? t("i" + id.slice(3)) : t("q_" + id), url = C.links[id];
    const own = { facts: "facts", ep1: "ep1", code: "code", l1: "l1" }[id], btn = s.claimed ? `<span class="tk">${ico("check", 2.8)}</span>` : s.done ? `<button class="btn amber sm" data-claim="${id}">${t("claim")}</button>` : own ? `<button class="btn ghost sm" data-own="${own}">${t(own === "ep1" ? "play" : "go")}</button>` : url ? `<a class="btn ghost sm" data-visit="${id}" href="${url}" target="_blank" rel="noopener">${t("go")}</a>` : `<span class="cnt">${T.dec(s.have, id === "chain" ? 1 : 0)}/${T.dec(s.need, id === "chain" ? 1 : 0)}</span>`;
    return `<li class="${s.claimed ? "got" : ""}"><span class="qi">${icon}</span><div><b>${esc(name)}</b><small>${rew}</small>${!s.claimed && !s.done && s.need > 1 ? `<div class="bar thin"><i style="transform:scaleX(${s.have / s.need})"></i></div>` : ""}</div>${btn}</li>`;
  }
  function game() { const g = C.games, f = g.find(x => x.slug === C.featured); return f || g[Math.floor(Date.parse(today()) / 864e5) % g.length]; }      // everyone gets a day, one after another
  function vQuests() {
    const g = game(), QI = { runs: "moon", perfect: "look", pops: "pad", scams: "phone", clean: "shield", chain: "recursion", ko: "wave", duel: "swords", gold: "paymaster" };
    return `<h3>${t("qDaily")}<small>${t("qDailyN")}</small></h3><ul class="ql">${R.dailyQuests(today()).map(i => qRow(i, ico(QI[i]))).join("")}</ul>
      ${g ? `<h3>${t("qGame")}<small>${t("qGameN")}</small></h3><a class="gday" href="${esc(g.website)}" target="_blank" rel="noopener">${g.logo ? `<img alt="" src="${esc(C.root + g.logo)}">` : ""}<b>${esc(g.name)}</b>${ico("ext")}</a><p class="note all">${t("qAll")}</p><div class="gall">${C.games.map(x => `<a href="${esc(x.website)}" target="_blank" rel="noopener" title="${esc(x.name)}"><img alt="" loading="lazy" src="${esc(C.root + x.logo)}"><span>${esc(x.name)}</span></a>`).join("")}</div>` : ""}
      <h3>${t("qOnce")}<small>${t("qOnceN")}</small></h3><ul class="ql">${qRow("l1", ico("shield"))}${C.links.code ? qRow("code", ico("dots")) : ""}${qRow("ep1", ico("film"))}${qRow("facts", ico("verify"))}${C.links.x ? `<li><span class="qi">${XL}</span><div><b>${t("q_x")}</b></div><a class="btn ghost sm" href="${C.links.x}" target="_blank" rel="noopener">${t("go")}</a></li>` : ""}${qRow("tgc", ico("plane"))}${qRow("tgg", ico("plane"))}${qRow("yt", ico("yt"))}${qRow("stickers", ico("smile"))}${qRow("start", ico("pad"))}</ul>`;
  }
  // Sector 7: the picture everybody draws together, and a poster with how far it is
  function sectorBox() {
    const n = cityNow.proofs, d = new Date(C.sector.opens).toLocaleDateString(T.locale, { month: "long", day: "numeric" }); ev("sector");
    open(`<div class="d-top"><p class="kick">${t("sector")}</p><button class="x" type="button" id="cx" aria-label="${t("close")}">${ico("close")}</button></div><h2>${t("secH")}</h2><canvas class="secbig" width="900" height="900" role="img" aria-label="${T.num(n)} ${t("secOf", { all: T.num(QS.GOAL) })}"></canvas><p class="secn"><b>${T.num(Math.min(QS.GOAL, n))}</b> ${t("secOf", { all: T.num(QS.GOAL) })}</p><p class="note">${QS.full(n) && !deep() ? t("secDone") : QS.open(n) ? t("secOpen") : `${t("secP")} ${t("secDay", { d })}`}</p>${deep() ? `<button class="btn amber wide" id="down">${ico("down")}${t("ep2Go")}</button>` : ""}<div id="shot"></div>`, "secw"); if (q("#down")) q("#down").onclick = () => { Snd.play("card"); shut(); episode2(); };
    QS.drop(q(".secbig"), n, Math.min(60, n), true, i => { if (i % 4 === 1) Snd.play("tick", i >> 3); }); q("#cx").onclick = () => { Snd.play("click"); shut(); }; shotOf(() => ({ paint: logo => QS.poster(n, logo) }), t("shSector", { n: T.num(Math.min(QS.GOAL, n)) }));
  }
  let btab = "night";
  function vBoard() { return `${vCup()}<div class="seg" role="tablist">${[["night", "bNight"], ["season", "bSeason"], ["friends", "bFriends"]].map(([i, k]) => `<button role="tab" data-b="${i}" aria-selected="${btab === i}">${t(k)}</button>`).join("")}</div><div id="rows">${rows(boards[btab])}</div><p class="note">${Net.on ? (btab === "season" ? t("bSeasonN") : t("fair")) : t(C.api ? "bNoNet" : "bOffline")}</p><form class="nick" id="nick"><label for="nk">${t("nick")}</label><div><input id="nk" maxlength="16" autocomplete="nickname" value="${esc(prof.n)}" placeholder="${esc(myName() || "Proofy fan")}"><button class="btn ghost sm">${t("save")}</button></div></form>`; }
  function rows(b) {
    if (!b) return `<div class="skel"></div><div class="skel"></div><div class="skel"></div>`; if (!b.top.length || (b.tab === "friends" && b.top.length < 2)) return `<p class="empty">${btab === "friends" ? t("bFriendsEmpty") : t("bEmpty")}</p>`;
    const row = r => `<li class="${r.me ? "me" : ""}" data-r="${r.r}"><span>${r.r}</span><b>${esc(r.n)}${r.g ? `<em class="l1b">#${r.g}</em>` : ""}${r.l ? `<em class="l1b">L1</em>` : ""}${r.me ? `<em>${t("you")}</em>` : r.bot ? `<em class="bo">${t("bot")}</em>` : ""}</b><i>${T.num(r.s)}</i></li>`; return `<ol class="lb">${b.top.map(row).join("")}${b.me && !b.top.some(x => x.me) ? `<li class="gap">···</li>${row(b.me)}` : ""}</ol><p class="cntp">${T.num(b.total)} ${T.plural(b.total, "players")}</p>`;
  }
  const invLink = () => C.url + (C.api && M.me ? "?i=" + M.me.slice(0, 12) : "");
  function vFriends() {
    const l = invLink(), en = encodeURIComponent, x = t("shInvite"); return `<h3>${t("duelT")}<small>${t("duelN")}</small></h3>${lastRun ? `<div><button class="btn amber wide" id="chal">${ico("swords")}${t("duelGo")}</button></div>` : `<p class="empty">${t("duelNeed")}</p>`}
      <h3>${t("invT")}<small>${C.preview ? t("previewNote") : t("invN")}</small></h3><div class="three"><button class="btn amber sm" id="inv">${ico("copy")}${t("invGo")}</button><a class="btn ghost sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=${en(l)}&text=${en(x)}">${ico("plane")}Telegram</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${en(x)}&url=${en(l)}">${XL}Post</a></div><ul class="ql">${R.INVITES.map(i => qRow("inv" + i.n, i.item ? `<img alt="" src="${C.assets}qday/${i.item.replace(":", "-")}.webp">` : ico("users"))).join("")}</ul>`;
  }
  let ltab = "hat";
  function vLook() {
    const l = lvlPart(prof.x), need = R.PASS_XP[l.l] ? R.PASS_XP[l.l] - prof.x : 0, shop = prof.r >= R.SHOP_AFTER, rew = r => typeof r === "number" ? `<span class="sp">${r}</span>` : pic(r), slots = ["hat", "aura", "blast", "pet"];
    return `<div class="purse"><b>${T.num(prof.s)}</b> ${t("sparks")}</div><h3>${t("passT")}<small>${t("passN")}</small></h3><div class="xpl"><span>${t("lvl")} <b>${l.l}</b></span>${need ? `<span>${need} XP ${t("toNext")}</span>` : ""}</div><div class="bar"><i style="transform:scaleX(${l.k})"></i></div>
      <div class="pass"><div class="pr"><em>${t("free")}</em><em>${t("premium")}</em></div>${R.PASS.map(([n, a, b]) => `<div class="pc ${n <= l.l ? "got" : ""}"><small>${n}</small><span title="${typeof a === "string" ? nameOf(a) : ""}">${rew(a)}</span><span class="pm" title="${typeof b === "string" ? nameOf(b) : ""}">${rew(b)}</span></div>`).join("")}</div>
      ${shop ? wantRow("pass", t("passT"), C.prices.pass) : ""}
      <h3>${t("tabLook")}<small>${t("shopRule")}</small></h3><div class="seg" role="tablist">${slots.map(s => `<button role="tab" data-l="${s}" aria-selected="${ltab === s}">${t("looks_" + s)}</button>`).join("")}</div>
      <div class="items">${ltab === "hat" || ltab === "pet" ? `<button class="it ${!prof.e[ltab] ? "on" : ""}" data-eq=""><span class="ip none"></span><b>${t("none")}</b></button>` : ""}${Object.keys(R.ITEMS).filter(i => i.startsWith(ltab + ":")).map(i => { const it = R.ITEMS[i], own = R.owns(prof, i), on = prof.e[ltab] === i.split(":")[1]; return `<button class="it ${on ? "on" : ""} ${own ? "" : "no"}" data-it="${i}" ${!own && !it.price ? "disabled" : ""}><span class="ip">${pic(i)}</span><b>${nameOf(i)}</b><small>${on ? t("worn") : own ? t("wear") : it.price ? (shop ? `<span class="sp">${it.price}</span>` : ico("lock")) : t("how_" + it.how)}</small></button>`; }).join("")}</div>
      ${shop ? `<h3>${t("packT")}<small>${t("packN")}</small></h3>${Object.keys(C.packs).map(k => wantRow(k, `${T.num(C.packs[k])} ${t("sparks")}`, C.prices[k])).join("")}<p class="note">${t("testNote")}</p>` : `<div class="lockbox">${ico("lock")}<div><b>${t("shopLockT")}</b><p>${t("shopLockN")}</p><div class="pips">${[0, 1, 2].map(i => `<i class="${prof.r > i ? "on" : ""}"></i>`).join("")}</div></div></div>`}
      <div class="keep"><b>${t("keepT")}</b><p>${t("keepN")}</p><button class="btn ghost sm" data-want="onchain" ${prof.q.wonchain ? "disabled" : ""}>${prof.q.wonchain ? t("wanted") : t("want")}</button></div>`;
  }
  const wantRow = (k, name, price) => `<div class="want"><b>${esc(name)}</b><span>${price}</span><button class="btn ghost sm" data-want="${k}" ${prof.q["w" + k] ? "disabled" : ""}>${prof.q["w" + k] ? t("wanted") : t("want")}</button></div>`;
  function pic(id) { const [s, n] = id.split(":"); if (s === "hat" || s === "pet") return `<img alt="" loading="lazy" src="${C.assets}qday/${s}-${n}.webp">`; if (s === "aura") { const c = St.AURA[n]; return `<i class="dot" style="background:radial-gradient(circle at 40% 35%,${c[1]},${c[0]} 60%,transparent 72%)"></i>`; } return `<i class="bl bl-${n}"></i>`; }
  function wire() {
    const on = (s, f) => SS(s).forEach(e => { e.onclick = () => f(e); }); if (S("#go")) S("#go").onclick = () => { Snd.play("card"); night(); }; if (S("#sec")) { QS.paint(S("#sec canvas"), cityNow.proofs); S("#sec").onclick = () => { Snd.play("click"); sectorBox(); }; S("#sec2").onclick = () => { Snd.play("click"); if (deep()) episode2(); else sectorBox(); }; } if (S("#l1")) S("#l1").onclick = () => { Snd.play("click"); school().then(() => { if (hubOn) draw(); }); }; if (S("#inst")) S("#inst").onclick = async () => { Snd.play("click"); const i = inst; inst = null; ev("install"); try { i.prompt(); await i.userChoice; } catch {} draw(); }; if (S("#rep")) S("#rep").onclick = () => { Snd.play("click"); episode(); };
    on("[data-claim]", async e => { e.disabled = true; const r = await act("claim", { id: e.dataset.claim }); if (r.lost) { Snd.play("no"); toast(t("offlineNow")); } if (r.got) { Snd.play("ok"); St.burst(P.x, P.y - 60, 24, { k: "star", c: "#ffd28a" }); Story.hop(P, 60); toast([r.got.xp ? `+${r.got.xp} XP` : "", r.got.sparks ? `+${r.got.sparks} ${t("sparks")}` : "", r.got.item ? nameOf(r.got.item) : ""].filter(Boolean).join(" · ")); } const a = prof.pl; if (R.levelOf(prof.x) > a) { await act("collect"); Snd.play("level"); toast(`${t("levelUp")} ${R.levelOf(prof.x)}`); } draw(); });
    on("[data-own]", e => { Snd.play("click"); if (e.dataset.own === "ep1") episode(); else (e.dataset.own === "code" ? codeBox() : e.dataset.own === "l1" ? school() : factsGame()).then(() => { if (hubOn) draw(); }); });
    SS("[data-visit]").forEach(e => { e.addEventListener("click", () => { act("visit", { id: e.dataset.visit }).then(() => setTimeout(() => { if (hubOn && tab === "quests") draw(); }, 1200)); }); });
    on("[data-b]", e => { Snd.play("click"); btab = e.dataset.b; draw(); }); if (tab === "board" && !boards["_" + btab + Math.floor(Date.now() / 8000)]) { boards["_" + btab + Math.floor(Date.now() / 8000)] = 1; const b = btab; board(b).then(() => { if (hubOn && tab === "board" && btab === b && S("#rows")) S("#rows").innerHTML = rows(boards[b]); }); }
    const nk = S("#nick"); if (nk) nk.onsubmit = async e => { e.preventDefault(); const r = await act("name", { nick: S("#nk").value }); if (r.error) { Snd.play("no"); toast(t(r.lost ? "offlineNow" : "badName")); } else { Snd.play("ok"); if (nk.isConnected) S("#nk").blur(); boards = {}; await board(btab); draw(); } };
    if (S("#chal")) S("#chal").onclick = e => shareDuel(e.currentTarget); if (S("#inv")) S("#inv").onclick = e => { ev("invite_copy"); copy(`${t("shInvite")} ${invLink()}`, e.currentTarget); };
    on("[data-l]", e => { Snd.play("click"); ltab = e.dataset.l; St.load(St.LATER); const y = sheet.scrollTop; draw(); sheet.scrollTop = y; });
    on("[data-it],[data-eq]", async e => { const y = sheet.scrollTop, id = e.dataset.it; let r; if (!id) r = await act("equip", { slot: ltab, id: "" }); else if (R.owns(prof, id)) { const n = id.split(":")[1], off = prof.e[ltab] === n && (ltab === "hat" || ltab === "pet"); r = await act("equip", { slot: ltab, id: off ? "" : n }); } else { if (prof.r < R.SHOP_AFTER) { toast(t("shopLockN")); return; } r = await act("buy", { id }); if (r.error && !R.owns(prof, id)) { Snd.play("no"); toast(t(r.lost ? "offlineNow" : "need")); return; } Snd.play("level"); r = await act("equip", { slot: ltab, id: id.split(":")[1] }); } Snd.play(r && r.error ? "no" : "card"); if (r && r.lost) toast(t("offlineNow")); dress(); if (ltab === "blast") blast(90, "good"); Story.hop(P, 40); draw(); sheet.scrollTop = y; });
    on("[data-want]", async e => { e.disabled = true; const r = await act("want", { what: e.dataset.want }); if (r.error) { e.disabled = false; Snd.play("no"); toast(t("offlineNow")); return; } Snd.play("ok"); e.textContent = t("wanted"); });
  }

  /* ---------------------------------------------------------------- input */
  const stage = $("stage");
  stage.addEventListener("pointerdown", e => {
    Snd.wake(); if (paused || (e.button && e.button !== 0)) return; e.preventDefault(); const w = St.toWorld(e.clientX, e.clientY);
    if (chooser) { chooser(w.x, w.y); return; } if (F) { if (F.s.phase !== "play") return; F.px = w.x; F.py = w.y; const id = St.foeUnder(w.x, w.y); play(id ? "h" : "t", id); return; }
    if (Story.on) { Story.tap(w.x, w.y); return; }
    if (hubOn && Math.hypot(w.x - P.x, w.y - P.y) < 190) { Snd.play("poke"); P.sqv = 7; P.eyes = ++pokes % 5 === 0 ? "star" : "happy"; P.mouth = "laugh"; clearTimeout(stage.k); stage.k = setTimeout(() => { if (hubOn) { P.eyes = "open"; P.mouth = "smile"; } }, 1300); St.burst(w.x, w.y, 8, { k: "star", c: "#ffe2c2", v1: 280 }); Story.bark("poke"); }
  }, { passive: false });
  stage.addEventListener("pointermove", e => { if (W.torch && W.torch.on && !paused) { const w = St.toWorld(e.clientX, e.clientY); W.torch.to(w.x, w.y); } });      // the light in Sector 7 follows the finger
  stage.addEventListener("click", e => { if (!hubOn || !W.ad || !W.ad.url || W.screen.mode !== "ad") return; const w = St.toWorld(e.clientX, e.clientY); if (Math.abs(w.x) < 161 && w.y > 111 && w.y < 311) { Snd.play("click"); openPage(W.ad.url); } });      // a tap on the big screen opens the game that is on it
  const openPage = u => { const a = document.createElement("a"); a.href = u; a.target = "_blank"; a.rel = "noopener"; document.body.append(a); a.click(); a.remove(); };
  HUD.prove.addEventListener("pointerdown", e => { e.preventDefault(); play("p"); });
  HUD.prove.addEventListener("click", e => { if (e.detail === 0) play("p"); });         // keyboard and screen readers
  addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("input,textarea")) return; if (e.key === "Escape") { if (!F && !Story.on && !modal.hidden) { const x = q(".x,.later,#cx,#r-x,#home"); if (x) x.click(); } else pause(!paused); return; } if (paused || e.ctrlKey || e.metaKey || e.altKey) return; const onBtn = e.target.closest && e.target.closest("button,a");
    if (F && F.s.phase === "play" && modal.hidden) { if (e.key === " " || e.key === "Enter") { if (onBtn && onBtn !== HUD.prove && e.key === "Enter") return; e.preventDefault(); if (!e.repeat) play("p"); } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); const L2 = e.key === "ArrowLeft", f = F.s.foes.filter(x => x.type !== "gift" && x.type !== "gold" && (x.lane < 4) === L2).sort((a, b) => b.born + 0 - a.born).pop(); if (f && !e.repeat) { const p = St.B.pts[f.id] || { x: 0, y: 0 }; F.px = p.x; F.py = p.y; play("h", f.id); } } else if (e.key.length === 1 && !e.repeat) { F.px = St.rnd(-70, 70); F.py = St.PY - 60; play("t"); } return; }
    if (chooser && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { chooser(e.key === "ArrowLeft" ? -112 : 112, 590); return; } if (Story.on && modal.hidden && (e.key === " " || e.key === "Enter" || e.key.length === 1) && !onBtn) { e.preventDefault(); if (!e.repeat) Story.tap(0, St.PY); }
  });
  ["gesturestart", "dblclick"].forEach(n => document.addEventListener(n, e => e.preventDefault(), { passive: false })); document.addEventListener("contextmenu", e => { if (!e.target.closest("a,input")) e.preventDefault(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { if (F || Story.on) pause(true); else Snd.sleep(true); } else if (!paused) Snd.sleep(false); });
  $("skip").onclick = () => { Snd.play("click"); Story.skip(); }; $("btn-pause").onclick = () => pause(true); $("film-pause").onclick = () => pause(true);
  function sound(v) { M.sound = v; keep(); Snd.enable(v); document.querySelectorAll("[data-sound]").forEach(b => { b.innerHTML = ico(v ? "vol" : "mute"); b.setAttribute("aria-pressed", v); }); }
  document.querySelectorAll("[data-sound]").forEach(b => { b.onclick = () => { Snd.start(); sound(!M.sound); Snd.play("click"); }; });
  const LANGS = { en: ["EN", "English"], uk: ["УКР", "Українська"], tr: ["TR", "Türkçe"] };
  function langMenu(b) {                                  // three languages hang under the button
    const old = document.querySelector(".langs"); if (old) return old.remove(); const m = document.createElement("div"), r = b.getBoundingClientRect(); m.className = "langs"; m.setAttribute("role", "menu"); m.innerHTML = Object.entries(LANGS).map(([k, v]) => `<button type="button" role="menuitemradio" aria-checked="${T.lang === k}" lang="${k}" data-l="${k}">${v[1]}</button>`).join("");
    m.style.top = r.bottom + 8 + "px"; m.style.right = Math.max(8, innerWidth - r.right) + "px"; $("app").append(m); const shut = e => { if (e && e.type === "keydown" && e.key !== "Escape") return; if (e && e.type === "pointerdown" && (m.contains(e.target) || b.contains(e.target))) return; m.remove(); removeEventListener("pointerdown", shut, true); removeEventListener("keydown", shut, true); };
    m.onclick = e => { const l = e.target.dataset.l; if (!l) return; Snd.play("click"); shut(); if (l !== T.lang) setLang(l, true); b.focus(); }; addEventListener("pointerdown", shut, true); addEventListener("keydown", shut, true); m.querySelector('[aria-checked="true"]').focus();
  }
  function setLang(l, user) { if (!LANGS[l]) l = "en"; if (l !== "en" && document.fonts) ["800 20px 'Inter Tight'", "700 20px 'Inter Tight'", "600 16px 'Inter'", "600 14px 'JetBrains Mono'"].forEach(f => document.fonts.load(f, l === "tr" ? "ğşıİ" : "їєґ").catch(() => 0)); T.lang = l; M.lang = l; keep(); document.documentElement.lang = l; document.title = t("title"); document.querySelectorAll("[data-t]").forEach(e => { e.textContent = t(e.dataset.t); }); document.querySelectorAll("[data-a]").forEach(e => { e.setAttribute("aria-label", t(e.dataset.a)); }); document.querySelectorAll("[data-lang]").forEach(b => { b.textContent = LANGS[l][0]; b.setAttribute("aria-label", `${t("langBtn")}: ${LANGS[l][1]}`); b.setAttribute("aria-haspopup", "menu"); }); D.relayout(); if (List.shown) List.title(); challenge(); if (C.preview) $("pv").textContent = t(List.shown ? "pvGame" : "pvList"); if (user) { ev("lang_" + l); if (hubOn) draw(true); } const bt = $("boot-tree"); bt.hidden = !treeOn(); if (!bt.hidden) bt.innerHTML = treeIn(); }
  document.querySelectorAll("[data-lang]").forEach(b => { b.onclick = () => { Snd.play("click"); langMenu(b); }; });

  /* ---------------------------------------------------------------- the loop */
  let last = 0, frames = 0, slowF = 0, raf = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (paused) return;
    Story.step(dt); stepFight(dt); St.frame(dt);
    if (++frames > 30 && frames < 400) { if (dt > 0.03) slowF++; if (frames === 399 && slowF > 150 && !St.V.lowRes) { St.V.lowRes = true; St.resize(); } }      // an old phone gets a lighter picture
  }
  addEventListener("resize", () => { St.resize(); camHub(); });
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); inst = e; if (hubOn && tab === "play") draw(); });      // the browser is ready to put the game on the home screen

  /* ---------------------------------------------------------------- start */
  async function logoBanner(g) {                                            // a game without a banner gets one made of its logo
    const i = await St.img("logo-" + g.slug, C.root + g.logo); if (!i) return null; const c = document.createElement("canvas"); c.width = 644; c.height = 400; const x = c.getContext("2d"), [a, b] = [["#2a1245", "#b54fa6"], ["#1b1440", "#ee7e42"], ["#14204a", "#7a54ff"]][R.hash(g.slug) % 3], q = x.createLinearGradient(0, 0, 644, 400); q.addColorStop(0, a); q.addColorStop(1, b); x.fillStyle = q; x.fillRect(0, 0, 644, 400);
    x.fillStyle = "rgba(255,255,255,.1)"; for (let j = 0; j < 12; j++) for (let k = 0; k < 19; k++) { x.beginPath(); x.arc(k * 36 + (j % 2) * 18, j * 36, 1 + j * 0.36, 0, Math.PI * 2); x.fill(); }
    const r = i.naturalWidth && i.naturalHeight ? i.naturalWidth / i.naturalHeight : 1, sq = Math.abs(r - 1) < 0.1, w = sq ? 216 : 330, h = w / r, y = 170 - h / 2; x.save(); if (sq) { x.shadowColor = "rgba(5,2,14,.6)"; x.shadowBlur = 40; x.fillStyle = "#0b0714"; x.beginPath(); if (x.roundRect) x.roundRect(322 - w / 2, y, w, h, 44); else x.rect(322 - w / 2, y, w, h); x.fill(); x.shadowBlur = 0; x.clip(); } x.drawImage(i, 322 - w / 2, y, w, h); x.restore(); return c;
  }
  const WIDE = ["hidden", "escape-saylor"];                               // long banners with words near the edges: shown whole
  async function registry() {                                            // the games of the hub: the screen over the square and the game of the day
    if (C.registry) { try { const r = await fetch(C.registry); if (r.ok) { const d = await r.json(), g = (d.games || []).map(x => ({ slug: x.slug, name: x.name, website: x.website || (x.twitter ? "https://x.com/" + x.twitter : ""), logo: x.logo, art: x.art })).filter(x => x.website && x.logo); if (g.length) C.games = g; } } catch {} }
    const at = Math.max(0, C.games.indexOf(game())), list = C.games.slice(at).concat(C.games.slice(0, at)); let n = 0;      // the screen starts with the game of the day and goes around
    const next = async () => { if (!list.length) return; const g = list[n++ % list.length], i = (g.art && await St.img("ad-" + g.slug, C.root + g.art)) || await logoBanner(g); W.ad = i ? { name: g.name, art: i, url: g.website, whole: WIDE.includes(g.slug) } : W.ad; if (hubOn && W.ad) W.screen.mode = "ad"; }; await next(); setInterval(() => { if (!document.hidden && (hubOn || F)) next(); }, 9000);
  }
  // the title: the picture of the teaser, alive. While it loads both of them are made of pixels; then the light blinks and the puddle tells who is who
  const pixels = n => { P.pix = A.fake.pix = n; };
  function titleOn() { W.scene = "title"; Object.assign(St.cam, { x: 0, y: 0, z: 1, r: 0, sway: 0 }); [P, A.fake].forEach(o => Object.assign(o, { show: true, bare: true, ring: false, pose: "wave", eyes: "open", mouth: "smile", hover: 0, rot: 0, sx: 1, sy: 1, a: 1, pix: 22, zzz: false, talk: 0, square: false, flip: 1 })); Object.assign(D.Title, { show: 0, light: 1 }); D.relayout(); }
  function titleOff() { [P, A.fake].forEach(o => Object.assign(o, { bare: false, pix: 0, square: false, rot: 0 })); A.fake.show = false; P.ring = true; P.hover = 1; D.relayout(); }
  async function titleLie() { const T0 = D.Title; if (St.RM) { T0.show = 1; A.fake.square = true; return; } for (const [l, ms] of [[0.4, 60], [1, 90], [0.12, 240]]) { T0.light = l; await sleep(ms); } A.fake.square = true; St.tween(T0, { show: 1 }, 900, "lin"); St.tween(T0, { light: 1 }, 300, "out"); }
  let ready1 = false;                                                    // the title is on the screen
  async function connect(ref) { for (const ms of [0, 4000, 12000, 30000]) { if (ms) await sleep(ms); try { if (!Net.on) await Net.hello(ref); turn(pay); return; } catch {} } }
  let duel = null;                                                       // the challenge this page was opened with
  function challenge() { if (!duel || $("boot").hidden) return; const e = $("boot-duel"), b = $("boot-go").querySelector("span"); e.hidden = false; e.innerHTML = `<b>${esc(duel.n)}</b> ${t("chT")}<span>${t("chN")} <b>${T.num(duel.s)}</b></span>`; b.dataset.t = "chGo"; b.textContent = t("chGo"); D.relayout(); }
  function late() { if (!Net.on || !ready1) return; dress(); if (List.shown) { if (List.closed()) List.title(); else List.leave(); } else if (hubOn) draw(); }      // the answer came when the title was already there
  async function boot() {
    C.root = C.assets.replace(/assets\/$/, ""); setLang(M.lang || "en"); sound(M.sound); if (M.p) prof = Object.assign(R.blankProfile(), M.p, { e: Object.assign({ hat: "", aura: "peach", blast: "ring", pet: "" }, M.p.e) });
    List.init({ open, shut, q, qa, esc, ico, XL, act, copy, savePic, ev, M, keep, invLink, prof: () => prof, reveal: titleLie, challenge }); $("boot").addEventListener("click", e => { if (e.target.closest("button,a,input")) return; const w = St.toWorld(e.clientX, e.clientY); List.tap(w.x, w.y); });
    const u = new URL(location.href); const ref = u.searchParams.get("i") || "", did = u.searchParams.get("d"), hd = /#d=([\w-]+)/.exec(location.hash); duel = hd ? readDuel(hd[1]) : null; if (ref || did || hd) try { history.replaceState(null, "", u.pathname); } catch {}
    St.resize(); titleOn(); requestAnimationFrame(loop);
    const bar = $("boot-bar"), prog = k => { bar.style.transform = `scaleX(${k})`; }; refId = ref; let loaded = false;
    const hello = C.api ? connect(ref) : Promise.resolve(); hello.then(late); const info = did ? Net.call({ action: "duelinfo", id: did }).then(r => { if (!r.own) { duel = { id: r.id, n: r.n, s: r.score, m: r.mood }; ev("duel_open"); if (ready1) challenge(); } }).catch(() => {}) : 0; if (duel) ev("duel_open"); await St.load(St.TITLE, k => prog(0.05 + k * 0.25)); pixels(34); await Promise.race([Promise.all([hello, info]), sleep(2500)]);
    // the title can be tapped as soon as the two of them are there; everything else arrives while people read it and answer
    const all = (async () => { await St.load(St.FIRST, k => prog(0.3 + k * 0.2)); await St.load(St.REST, k => prog(0.5 + k * 0.4)); await Promise.race([prof.ep || duel ? Snd.tracks(["calm"]) : Promise.all([Snd.voices(Story.VOICED.slice(0, 6)), Snd.tracks(["story"])]), sleep(2500)]); prog(1); loaded = true; registry(); })();
    for (const n of [60, 94, 0]) { pixels(n); if (n) await sleep(70); } await Promise.race([document.fonts ? document.fonts.ready : 0, sleep(700)]); D.relayout(); dress(); $("boot").classList.add("ready"); ready1 = true; ev("open"); if (!List.closed() || M.pick != null) titleLie(); else A.fake.square = true; if (List.closed()) List.title();
    if (C.preview && C.list && C.list.on) { $("pv").hidden = false; $("pv").textContent = t("pvList"); $("pv").onclick = () => { Snd.play("click"); const on = List.preview(); $("pv").textContent = t(on ? "pvGame" : "pvList"); $("lie").textContent = t("lie"); if (on) { M.pick = null; prof.g = undefined; M.lj = {}; D.Title.show = 0; A.fake.square = true; List.title(); } else titleLie(); D.relayout(); }; }
    $("code").innerHTML = bitsRow(); $("code").classList.toggle("ok", !!prof.q.ocode); $("code").onclick = codeBox;
    challenge();
    const go = $("boot-go"), start = async () => {
      go.onclick = null; Snd.start(); Snd.play("click"); if (!loaded) { $("boot").classList.remove("ready"); await all; }      // a slow network: the bar comes back until the pictures are in
      $("boot").classList.add("out"); D.flash(() => { $("boot").hidden = true; titleOff(); if (straight) straight(); else if (duel) night(duel); else if (!prof.ep) episode(); else toHub(); }, { dark: !prof.ep && !duel });
    }; let straight = null; go.onclick = start;
    if (C.preview && E2) { const x = document.createElement("button"); x.type = "button"; x.id = "pv2"; x.className = "btn ghost wide"; x.textContent = t("ep2"); x.onclick = () => { straight = () => episode2(); start(); }; x.style.cssText = `display:flex;width:${go.offsetWidth}px;margin:10px ${getComputedStyle(go).marginLeft} 0`; go.after(x); D.relayout(); }      // the preview opens the second episode right away
    root.QGame = { start, night, episode, episode2, toHub, act, get F() { return F; }, get prof() { return prof; }, Net, St, Story, play, M, askCall, askCard, askLie, codeBox, school, result, pause, setLang, readDuel, duelLink };
  }
  boot();
})(window);
