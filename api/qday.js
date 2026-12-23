// Proofy: Q-Day — leaderboards, duels, invites and quests. Vercel function backed by the same Upstash Redis as api/quest.js.
//
// Storage: nothing new to connect. It uses KV_REST_API_URL + KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / _TOKEN),
// which are already set for /start. Without them every call answers 503 "not_configured" and the game plays offline.
// Optional: QDAY_SECRET (signs tickets; falls back to QUEST_SECRET or the Redis token), QDAY_ADMIN (password for ?stats=).
//
// A score is never taken from the browser. The browser sends the tape of taps, this file plays the same night again
// with qday/rules.js and ranks the result it gets itself. It also checks that the night took as long as it should.
//
//   POST {action:"hello", me?, ref?}        -> {me, p, inbox, night, city}
//   POST {action:"start", me, duel?}        -> {run, seed, mood, key}
//   POST {action:"finish", me, run, tape}   -> {total, gains, p, board, duel?}
//   POST {action:"duel", me}                -> {id}                      (a challenge made of the last finished night)
//   POST {action:"duelinfo", id}            -> {id, n, score, mood}
//   POST {action:"name"|"visit"|"claim"|"collect"|"quiz"|"buy"|"equip"|"episode"|"want", me, ...} -> {p, ...}
//   POST {action:"pick", me, k}             -> {p, split}                (who is lying: 0 left, 1 right)
//   POST {action:"list", me, h}             -> {p}                       (a number on the list before the start; h is the name on X)
//   POST {action:"listpost", me, url}       -> {p, line}                 (the link to the posted ticket takes the place in line)
//   POST {action:"listpost", again:1, h, url} -> {p, line}               (the same person in another browser: the ticket comes back)
//   POST {action:"drill", me, id}           -> {p, got}                  (the road to Starknet L1)
//   POST {action:"code", me, word}          -> {ok, p, got?}             (the word hidden in the teaser)
//   POST {action:"ev", name}                -> {}                        (anonymous funnel counters)
//   GET  ?board=night|season|friends&me=    -> {total, top, me}
//   GET  ?stats=<QDAY_ADMIN>                -> counters for the last 14 days
//   GET  ?list=<QDAY_ADMIN>                 -> the list as a table (CSV): number, place, name on X, answer, link to the post, friends, time
//
// Redis keys: qd:p:<pid> player, qd:n:<date> best of a night, qd:s:<season> season points, qd:names names for the tables,
// qd:lh names on X -> player, qd:lu posts of the list, qd:wl the line, qd:list its rows, qd:lc tickets brought back, qd:lf friends who took a place, qd:iv friends who played, qd:d:<id> duel, qd:lr:<pid> last run, qd:in:<pid> inbox, qd:f:<pid> friends, qd:c city totals, qd:ev:<date> funnel, qd:want demand.
// To remove a player: DEL qd:p:<pid>, HDEL qd:names <pid>, ZREM qd:n:<date> <pid>, ZREM qd:s:<season> <pid>.
const crypto = require("crypto");
const R = require("../qday/rules.js");
const { list: LIST, sector: SECTOR, tree: TREE } = require("../qday/config.js").QConfig;

const RURL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/+$/, "");
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const SECRET = process.env.QDAY_SECRET || process.env.QUEST_SECRET || RTOK;
const ADMIN = process.env.QDAY_ADMIN || "";
const SEASON = process.env.QDAY_SEASON || "0";
const DAY = 86400, TOP = 20;
const EVENTS = ["open", "ep_start", "ep_done", "night_start", "night_done", "again", "share", "duel_open", "quests", "board", "shop", "pass", "invite_copy", "lang_uk", "lang_en", "lang_tr", "about", "code_open", "code_ok", "card", "install", "drill_start", "drill_done", "pick", "list_name", "list_post", "list_done", "sector", "ep2_start", "ep2_done"];
const WANTS = ["pass", "pack1", "pack2", "pack3", "onchain"];
const BAD = /(fuck|shit|cunt|nigg|fag|rape|nazi|hitler|porn|whore|slut|dick|pussy|хуй|хуе|хуї|пизд|єбан|ебан|підор|пидор|бляд)/;

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(status).json(body);
}
async function redis(cmds) {
  if (!cmds.length) return [];
  const r = await fetch(RURL + "/pipeline", {
    method: "POST",
    headers: { Authorization: `Bearer ${RTOK}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds.map(c => c.map(String)))
  });
  if (!r.ok) throw new Error("redis " + r.status);
  return (await r.json()).map(x => { if (x && x.error) throw new Error(x.error); return x ? x.result : null; });
}
const parse = j => { try { return JSON.parse(j); } catch { return null; } };
const sign = s => crypto.createHmac("sha256", SECRET).update("qday|" + s).digest("base64url").slice(0, 22);
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const newId = n => crypto.randomBytes(n).toString("base64url");
const dayKey = t => new Date(t).toISOString().slice(0, 10);
const moodOf = key => new Date(key + "T00:00:00Z").getUTCDay();
const seedOf = key => key + "-" + sign("seed|" + key).slice(0, 8);      // nobody can rehearse tomorrow's night

function readMe(me) {
  const m = /^([A-Za-z0-9_-]{12})\.([A-Za-z0-9_-]{22})$/.exec(String(me || ""));
  return m && same(sign("p|" + m[1]), m[2]) ? m[1] : null;
}
function cleanNick(v) {
  const s = String(v || "").normalize("NFKC").replace(/[^\p{L}\p{N} _.\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16).trim();
  if (s.length < 2 || BAD.test(s.toLowerCase().replace(/[^a-zа-яіїєґ]/g, ""))) return "";
  return s;
}
const shown = p => p.n || (p.g && p.g.u && p.g.h) || "Guest-" + (p.id || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 4);
const card = p => JSON.stringify({ n: shown(p), h: p.e.hat || undefined, l: p.dr === R.READY ? 1 : undefined, g: p.g && p.g.u ? p.g.n : undefined });

async function load(pid) {
  const [raw] = await redis([["GET", "qd:p:" + pid]]);
  const p = parse(raw);
  if (!p) return null;
  const b = R.blankProfile();
  return Object.assign(b, p, { e: Object.assign(b.e, p.e), id: pid });
}
const saveCmd = p => ["SET", "qd:p:" + p.id, JSON.stringify(Object.assign({}, p, { id: undefined }))];
const note = (pid, o) => [["LPUSH", "qd:in:" + pid, JSON.stringify(Object.assign({ t: Date.now() }, o))], ["LTRIM", "qd:in:" + pid, 0, 19], ["EXPIRE", "qd:in:" + pid, 30 * DAY]];
const friends = (a, b) => a === b ? [] : [["SADD", "qd:f:" + a, b], ["SADD", "qd:f:" + b, a]];

async function board(tab, pid, key) {
  if (tab === "friends") {
    if (!pid) return { tab, total: 0, top: [], me: null };
    const [ids] = await redis([["SMEMBERS", "qd:f:" + pid]]);
    const all = [...new Set([pid, ...(ids || [])])].slice(0, 100);
    const [sc, nm] = await redis([["ZMSCORE", "qd:n:" + key, ...all], ["HMGET", "qd:names", ...all]]);
    const rows = all.map((id, i) => ({ id, s: Number(sc[i]) || 0, c: parse(nm[i]) || {} })).sort((a, b) => b.s - a.s);
    const top = rows.slice(0, TOP).map((r, i) => ({ r: i + 1, n: r.c.n || "Guest", h: r.c.h, l: r.c.l, g: r.c.g, s: r.s, me: r.id === pid || undefined }));
    return { tab, total: all.length, top, me: top.find(x => x.me) || null };
  }
  const z = tab === "season" ? "qd:s:" + SEASON : "qd:n:" + key;
  const [total, flat, rank, score] = await redis([["ZCARD", z], ["ZREVRANGE", z, 0, TOP - 1, "WITHSCORES"], ["ZREVRANK", z, pid || "-"], ["ZSCORE", z, pid || "-"]]);
  const ids = [], sc = [];
  for (let i = 0; i < (flat || []).length; i += 2) { ids.push(flat[i]); sc.push(Number(flat[i + 1])); }
  const want = pid && !ids.includes(pid) ? ids.concat(pid) : ids;
  const names = want.length ? (await redis([["HMGET", "qd:names", ...want]]))[0] : [];
  const row = (id, i, s, r) => { const c = parse(names[i]) || {}; return { r, n: c.n || "Guest", h: c.h, s, l: c.l, g: c.g, me: id === pid || undefined }; };
  const top = ids.map((id, i) => row(id, i, sc[i], i + 1));
  let me = top.find(x => x.me) || null;
  if (!me && pid && rank != null) me = row(pid, want.length - 1, Number(score), Number(rank) + 1);
  return { tab, total: Number(total) || 0, top, me };
}
async function city() {
  const [c, b] = await redis([["HMGET", "qd:c", "proofs", "nights", "players", "ready"], ["HGET", "xt:c", "balls"]]);
  return { tree: Number(b) || 0, proofs: Number(c[0]) || 0, nights: Number(c[1]) || 0, players: Number(c[2]) || 0, ready: Number(c[3]) || 0 };      // ready: passed all six drills for Starknet L1
}
// At most 240 calls a minute from one address: phones of one mobile network often share it.
// The first 40 are counted right here, so an ordinary player costs the database nothing; only a busy address gets a shared counter
let minute = 0; const calls = new Map();
// Sector 7 opens with the last pixel, on its day, or with the key from the box under the winter tree (tree/: all seven locks are open and the party is over)
const door = async now => { if (!SECTOR.ready) return false; if (now >= Date.parse(SECTOR.opens)) return true; const c = await city(); return c.proofs >= SECTOR.goal || !!(TREE && TREE.key && now >= Date.parse(TREE.end) && c.tree >= TREE.locks[TREE.locks.length - 1]); };

async function limited(req) {
  const ip = String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "?").split(",")[0].trim().slice(0, 64), m = Math.floor(Date.now() / 60000);
  if (m !== minute) { minute = m; calls.clear(); }
  const here = (calls.get(ip) || 0) + 1; calls.set(ip, here); if (here <= 40) return false;
  const key = `qd:rl:${ip}:${m}`, [n] = await redis([["INCR", key], ["EXPIRE", key, 120]]);
  return n > 200;
}

async function finish(body, p, now) {
  const m = /^(\d{13})\.([A-Za-z0-9_-]{8})\.([0-9A-Za-z_-]{4,12})\.([A-Za-z0-9_-]{22})$/.exec(String(body.run || ""));
  if (!m || !same(sign(`r|${m[1]}.${m[2]}.${m[3]}|${p.id}`), m[4])) return [400, { error: "bad_run" }];
  const ts = Number(m[1]), tag = m[3], isDuel = !/^\d{4}-\d\d-\d\d$/.test(tag);
  if (now - ts > 2 * 3600e3) return [400, { error: "expired" }];
  let duel = null, seed = seedOf(tag), mood = isDuel ? 0 : moodOf(tag);
  if (isDuel) {
    const [raw] = await redis([["GET", "qd:d:" + tag]]);
    duel = parse(raw);
    if (!duel) return [404, { error: "no_duel" }];
    seed = duel.seed; mood = duel.mood;
  }
  // play the tape again
  let s;
  const cfg = R.nightConfig(seed, mood), ghost = [];
  try {
    const log = R.unpack(String(body.tape || "").slice(0, 24000));
    s = R.replay(cfg, log, x => { if (x.t % 120 === 0) ghost[x.t / 120 - 1] = x.score; });
  } catch { return [400, { error: "bad_tape" }]; }
  if (!s.over) return [400, { error: "bad_tape" }];                      // the tape stops in the middle of a night
  if (now - ts < s.t / R.TPS * 1000 * 0.97 - 1200) return [400, { error: "too_fast" }];
  const [fresh] = await redis([["SET", "qd:run:" + m[2], 1, "NX", "EX", DAY]]);
  if (fresh !== "OK") return [409, { error: "used" }];

  const today = dayKey(now), r = { total: s.total, dead: s.dead, ko: s.fever, st: s.st };
  const gains = R.addRun(p, today, r), out = { total: s.total, score: s.score, gains };
  const cmds = [
    ["HINCRBY", "qd:c", "proofs", s.st.proofs], ["HINCRBY", "qd:c", "nights", 1],
    ["SET", "qd:lr:" + p.id, JSON.stringify({ seed, mood, score: s.total, ghost }), "EX", 2 * DAY],
    ["HSET", "qd:names", p.id, card(p)]
  ];
  if (duel) {
    const won = s.total > duel.score, own = duel.by === p.id;
    out.duel = { n: duel.n, score: duel.score, won, own };
    if (!own) {
      if (won) { p.w++; R.dayOf(p, today).duel++; }
      cmds.push(...note(duel.by, { k: "duel", n: shown(p), s: s.total, mine: duel.score, won: !won }), ...friends(p.id, duel.by));
    }
  } else {
    const z = "qd:n:" + tag, [old] = await redis([["ZSCORE", z, p.id]]);
    if (s.total > (Number(old) || 0)) {
      const add = R.nightPoints(s.total) - R.nightPoints(Number(old) || 0);
      cmds.push(["ZADD", z, s.total, p.id], ["EXPIRE", z, 45 * DAY], ["ZINCRBY", "qd:s:" + SEASON, add, p.id]);
      out.best = true;
    }
  }
  // an invite counts when the friend has really played, not when the link was opened
  if (p.ref && !p.refok && s.t > 40 * R.TPS) {
    p.refok = 1;
    cmds.push(["HINCRBY", "qd:iv", p.ref, 1], ...note(p.ref, { k: "friend", n: shown(p) }), ...friends(p.id, p.ref));
  }
  cmds.push(saveCmd(p));
  await redis(cmds);
  out.p = p;
  [out.board, out.city] = await Promise.all([board(duel ? "friends" : "night", p.id, today), city()]);
  return [200, out];
}

// the list before the start
async function line(p) {
  if (!p.g || !p.g.u) return undefined;
  const [rank, total] = await redis([["ZRANK", "qd:wl", p.g.o || p.id], ["ZCARD", "qd:wl"]]);
  return { place: rank == null ? 0 : Number(rank) + 1, total: Number(total) || 0 };
}
async function votes() { const [c] = await redis([["HMGET", "qd:c", "left", "right"]]); return [Number(c[0]) || 0, Number(c[1]) || 0]; }
const listRow = p => ["HSET", "qd:list", p.g.n, JSON.stringify({ id: p.id, h: p.g.h, k: p.k, u: p.g.u, t: p.g.t })];
async function listJoin(p, h, now) {
  h = String(h || "").replace(/^@/, "").trim(); if (!/^[A-Za-z0-9_]{1,15}$/.test(h)) return "bad_handle";
  const key = h.toLowerCase(), old = p.g && p.g.h.toLowerCase(); if (old === key) return ""; if (p.g && p.g.u) return "done";
  const [own] = await redis([["HGET", "qd:lh", key]]); if (own && own !== p.id) return "taken";      // a name belongs to whoever posted under it, not to whoever typed it first
  if (p.g) { p.g.h = h; return ""; }
  const [n] = await redis([["HINCRBY", "qd:c", "list", 1]]); p.g = { h, n: Number(n), t: now }; return "";
}
// The same person in another browser (many come from inside the X app): the name and the link to the accepted post bring the ticket back, five times at most
async function listAgain(p, h, url, cmds) {
  h = String(h || ""); const m = /^[A-Za-z0-9_]{1,15}$/.test(h) && R.postId(url, h); if (!m) return "bad_link"; if (p.g && p.g.u) return "";
  const [own, by] = await redis([["HGET", "qd:lh", h.toLowerCase()], ["HGET", "qd:lu", m.id]]), o = own && own === by && own !== p.id ? await load(own) : null; if (!o || !o.g || o.g.u !== m.id) return "not_yours";
  const [n] = await redis([["HINCRBY", "qd:lc", own, 1]]); if (Number(n) > 5) return "taken";
  p.g = { h: o.g.h, n: o.g.n, t: o.g.t, u: o.g.u, o: own }; if (p.k == null) p.k = o.k; cmds.push(["HSET", "qd:names", p.id, card(p)]); return "";
}
async function listPost(p, url, now, cmds) {
  if (!p.g) return "no_name"; if (p.g.u) return ""; const m = R.postId(url, p.g.h); if (!m) return "bad_link"; if (m.t < p.g.t - 2 * 36e5 || m.t > now + 6e5) return "old";
  const key = p.g.h.toLowerCase(), [, own] = await redis([["HSETNX", "qd:lh", key, p.id], ["HGET", "qd:lh", key]]); if (own !== p.id) return "taken";
  const [, by] = await redis([["HSETNX", "qd:lu", m.id, p.id], ["HGET", "qd:lu", m.id]]); if (by !== p.id) return "used"; p.g.u = m.id;
  cmds.push(["ZADD", "qd:wl", p.g.n, p.id], ["HSET", "qd:names", p.id, card(p)], listRow(p)); const host = p.ref ? await load(p.ref) : null, owner = host && (host.g && host.g.o || host.id);
  if (host && host.g) cmds.push(["HINCRBY", "qd:lf", owner, 1], ...note(host.id, { k: "list", n: p.g.h }), ...friends(p.id, host.id), ["ZADD", "qd:wl", "XX", "INCR", -LIST.up, owner]);
  return "";
}
async function listCsv() {
  const [rows, order, fr] = await redis([["HGETALL", "qd:list"], ["ZRANGE", "qd:wl", 0, -1], ["HGETALL", "qd:lf"]]), came = new Map(Array.from({ length: (fr || []).length / 2 }, (_, i) => [fr[i * 2], fr[i * 2 + 1]])), place = new Map((order || []).map((id, i) => [id, i + 1])), out = ["number,place,x,answer,post,friends,time"];
  for (let i = 0; i < (rows || []).length; i += 2) { const r = parse(rows[i + 1]) || {}; out.push([rows[i], place.get(r.id) || "", r.h, r.k ? "right" : "left", `https://x.com/${r.h}/status/${r.u}`, came.get(r.id) || 0, new Date(r.t).toISOString()].join(",")); }
  return out.join("\n") + "\n";
}

async function stats() {
  const days = [...Array(14)].map((_, i) => dayKey(Date.now() - i * DAY * 1000));
  const res = await redis([["HGETALL", "qd:want"], ["ZCARD", "qd:s:" + SEASON], ...days.map(d => ["HGETALL", "qd:ev:" + d]), ...days.map(d => ["ZCARD", "qd:n:" + d])]);
  const obj = a => { const o = {}; for (let i = 0; i < (a || []).length; i += 2) o[a[i]] = Number(a[i + 1]); return o; };
  return { city: await city(), season: Number(res[1]) || 0, want: obj(res[0]), days: days.map((d, i) => ({ d, ranked: Number(res[2 + 14 + i]) || 0, ...obj(res[2 + i]) })) };
}

module.exports = async function qday(req, res) {
  if (!RURL || !RTOK) return send(res, 503, { error: "not_configured" });
  const now = Date.now(), today = dayKey(now);
  try {
    if (req.method === "GET") {
      const q = new URL(req.url, "http://x").searchParams;
      if (q.get("stats")) return ADMIN && same(q.get("stats"), ADMIN) ? send(res, 200, await stats()) : send(res, 404, { error: "not_found" });
      if (q.get("list")) { if (!ADMIN || !same(q.get("list"), ADMIN)) return send(res, 404, { error: "not_found" }); res.setHeader("Cache-Control", "no-store"); res.setHeader("Content-Type", "text/csv; charset=utf-8"); res.statusCode = 200; return res.end(await listCsv()); }
      const tab = ["night", "season", "friends"].includes(q.get("board")) ? q.get("board") : "night";
      return send(res, 200, await board(tab, readMe(q.get("me")), today));
    }
    if (req.method !== "POST") return send(res, 405, { error: "method" });
    const body = typeof req.body === "string" ? (parse(req.body) || {}) : (req.body || {});
    if (await limited(req)) return send(res, 429, { error: "slow_down" });

    if (body.action === "ev") {
      if (!EVENTS.includes(body.name)) return send(res, 400, { error: "bad_event" });
      await redis([["HINCRBY", "qd:ev:" + today, body.name, 1], ...(body.name === "open" ? [["EXPIRE", "qd:ev:" + today, 120 * DAY]] : [])]);
      return send(res, 200, {});
    }
    if (body.action === "duelinfo") {
      const id = /^[A-Za-z0-9_-]{7}$/.test(body.id || "") ? body.id : "-", [raw] = await redis([["GET", "qd:d:" + id]]), d = parse(raw);
      return d ? send(res, 200, { id, n: d.n, score: d.score, mood: d.mood, h: d.h, own: readMe(body.me) === d.by || undefined }) : send(res, 404, { error: "no_duel" });
    }

    let pid = readMe(body.me), p = pid ? await load(pid) : null;
    if (body.action === "hello") {
      const cmds = [];
      const fresh = !p; if (fresh) {
        pid = newId(9);
        p = Object.assign(R.blankProfile(), { id: pid, t: now });
        const ref = /^[A-Za-z0-9_-]{12}$/.test(body.ref || "") ? body.ref : "";
        if (ref && await load(ref)) p.ref = ref;
        cmds.push(saveCmd(p), ["HINCRBY", "qd:c", "players", 1]);
      }
      else {                                                             // friends who came by the links of this player
        const [iv, lf] = await redis([["HGET", "qd:iv", pid], ["HGET", "qd:lf", p.g && p.g.o || pid]]), inv = Math.min(50, Number(iv) || 0), f = p.g ? Number(lf) || 0 : 0;
        const f0 = p.g && !p.g.o && p.g.f || 0; if (p.inv > inv) cmds.push(["HSET", "qd:iv", pid, p.inv]); if (f0 > f) cmds.push(["HSET", "qd:lf", pid, f0]);      // counted before these counters existed
        if (inv > p.inv || f > (p.g && p.g.f || 0)) { p.inv = Math.max(p.inv, inv); if (f) p.g.f = f; cmds.push(saveCmd(p)); }
      }
      const waiting = LIST && LIST.on && now < R.opensAt(LIST, false), at = p.g && p.g.u ? await line(p) : undefined, gift = !!at && now >= R.opensAt(LIST, true) && R.guardian(p, at.place, LIST);
      if (gift) cmds.push(saveCmd(p), ["HSET", "qd:names", pid, card(p)]);
      const r = await redis([...cmds, ...(fresh ? [] : [["LRANGE", "qd:in:" + pid, 0, 9], ["DEL", "qd:in:" + pid]])]), inbox = (r[cmds.length] || []).map(parse).filter(Boolean);
      return send(res, 200, { me: pid + "." + sign("p|" + pid), p, inbox: gift ? [{ k: "gift" }, ...inbox] : inbox, night: { key: today, mood: moodOf(today) }, city: await city(), line: at, split: waiting && p.k != null ? await votes() : undefined });
    }
    if (!p) return send(res, 401, { error: "who" });

    if (body.action === "start") {
      let tag = today, seed = seedOf(today), mood = moodOf(today), extra = {};
      if (body.duel) {
        const [raw] = await redis([["GET", "qd:d:" + body.duel]]), d = parse(raw);
        if (!d) return send(res, 404, { error: "no_duel" });
        tag = body.duel; seed = d.seed; mood = d.mood;
        extra = { rival: { n: d.n, score: d.score, ghost: d.ghost } };
      }
      const core = `${now}.${newId(6)}.${tag}`;
      return send(res, 200, { run: core + "." + sign(`r|${core}|${pid}`), seed, mood, key: today, ...extra });
    }
    if (body.action === "finish") { const [code, out] = await finish(body, p, now); return send(res, code, out); }
    if (body.action === "duel") {
      const [raw] = await redis([["GET", "qd:lr:" + pid]]), lr = parse(raw);
      if (!lr) return send(res, 404, { error: "no_run" });
      const id = newId(6).slice(0, 7);
      await redis([["SET", "qd:d:" + id, JSON.stringify({ by: pid, n: shown(p), h: p.e.hat || undefined, t: now, ...lr }), "EX", 30 * DAY]]);
      return send(res, 200, { id });
    }

    const extra = {}, cmds = [];
    if (body.action === "name") { const n = cleanNick(body.nick); if (!n) return send(res, 400, { error: "bad_name" }); p.n = n; cmds.push(["HSET", "qd:names", pid, card(p)]); }
    else if (body.action === "visit") R.visit(p, String(body.id));
    else if (body.action === "claim") { extra.got = R.claim(p, today, String(body.id)); if (!extra.got) return send(res, 400, { error: "not_ready", p }); }
    else if (body.action === "collect") { extra.got = R.passCollect(p); }
    else if (body.action === "quiz") { extra.got = R.double(p); }
    else if (body.action === "drill") { extra.got = R.drill(p, body.id); if (!extra.got) return send(res, 400, { error: "bad_drill", p }); if (extra.got.ready) await redis([["HINCRBY", "qd:c", "ready", 1], ["HSET", "qd:names", p.id, card(p)]]); }
    else if (body.action === "code") { extra.got = R.secret(p, today, body.word); extra.ok = !!p.q.vcode && !!extra.got; if (!extra.got) return send(res, 200, { p, ok: false, had: !!p.q.ocode || undefined }); }
    else if (body.action === "buy") { if (p.r < R.SHOP_AFTER || !R.buy(p, String(body.id))) return send(res, 400, { error: "cannot_buy", p }); }
    else if (body.action === "equip") { if (!R.equip(p, body.slot, body.id)) return send(res, 400, { error: "cannot_wear", p }); cmds.push(["HSET", "qd:names", pid, card(p)]); }
    else if (body.action === "episode") { const n = Number(body.n); if (n === 1 || (n === 2 && await door(now))) extra.got = R.episode(p, n); else return send(res, 400, { error: "closed", p }); if (n === 2) cmds.push(["HSET", "qd:names", pid, card(p)]); }
    else if (body.action === "want") { const w = String(body.what); if (!WANTS.includes(w)) return send(res, 400, { error: "bad_want" }); if (!p.q["w" + w]) { p.q["w" + w] = 1; cmds.push(["HINCRBY", "qd:want", w, 1]); } }
    else if (body.action === "pick") { if (p.k == null) { p.k = body.k ? 1 : 0; cmds.push(["HINCRBY", "qd:c", p.k ? "right" : "left", 1]); } }
    else if (body.action === "list" || body.action === "listpost") { const e = body.action === "list" ? await listJoin(p, body.h, now) : body.again ? await listAgain(p, body.h, body.url, cmds) : await listPost(p, body.url, now, cmds); if (e && e !== "done") return send(res, 400, { error: e, p }); }
    else return send(res, 400, { error: "bad_action" });
    await redis([saveCmd(p), ...cmds]);
    if (body.action === "pick") extra.split = await votes(); if (body.action === "listpost") {
      extra.line = await line(p);      // with early: "now" the game is open from this moment, so the gift comes at once
      if (extra.line && now >= R.opensAt(LIST, true) && R.guardian(p, extra.line.place, LIST)) { extra.gift = 1; await redis([saveCmd(p), ["HSET", "qd:names", pid, card(p)]]); }
    }
    return send(res, 200, { p, ...extra });
  } catch (e) {
    return send(res, 502, { error: "unavailable" });
  }
};
