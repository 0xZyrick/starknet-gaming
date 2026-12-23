// The winter tree (/qday/tree/): one greeting from one X account, coins from the branches, gifts from wallet to wallet, a chat.
// Vercel function on the same Upstash Redis as api/qday.js. Everything lives under the prefix xt:
//
// Variables in Vercel: X_CLIENT_ID and X_CLIENT_SECRET (the X app; without them nobody can log in and the page says so),
// QDAY_ADMIN (the password of the payout page). Optional: X_REDIRECT, STARKNET_RPC_URL, QDAY_SECRET.
// No private key is kept here. The owner pays the coins from her own wallet, a giver pays a gift straight to the person who gets it,
// and this file only reads the chain to see that it happened.
//
//   GET  ?login=1                      -> to X and back (OAuth 2.0 with PKCE, only users.read + tweet.read, one call of users/me)
//   GET                                -> what everybody sees: the tree, the chat, the pot. Cached at the edge for 5 seconds
//   GET  ?balls=1                      -> all greetings. Cached for 30 seconds
//   POST {action:"me"}                 -> {me, box}                     box: gifts that came since last time
//   POST {action:"ball", m, k}         -> {me, n}                       the only greeting: m the words, k the community (@name on X or a slug)
//   POST {action:"shake", n}           -> {got, me, left}               n taps of the last ten seconds
//   POST {action:"addr", a}            -> {me}
//   POST {action:"gift", t, v, n}      -> {id, calls, n}                token, amount for everybody together, how many people
//   POST {action:"gifted", id, tx}     -> {ok, to} or {wait:1}
//   POST {action:"chat", m} | {action:"report", id} | {action:"forget"} | {action:"out"}
//   POST {action:"admin", key, do, ..} -> due | paid | hide | ban | stats
//
// Keys: xt:u:<id> a person (hash), xt:b greetings (hash), xt:c counters, xt:k communities, xt:ch chat, xt:pub what everybody sees,
// xt:el who may get a gift, xt:ad address -> person, xt:g:<id> a gift that is being sent, xt:gl gifts that arrived, xt:tx used transactions,
// xt:in:<id> inbox, xt:rp:<id> reports, xt:pd payouts. Amounts of the pot are whole hundredths of a STRK.
const crypto = require("crypto");
const { clean } = require("./_clean.js");
const { tree: TREE, games: GAMES } = require("../qday/config.js").QConfig;

const RURL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/+$/, "");
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const SECRET = process.env.QDAY_SECRET || process.env.QUEST_SECRET || RTOK;
const ADMIN = process.env.QDAY_ADMIN || "";
const XID = process.env.X_CLIENT_ID || "", XSEC = process.env.X_CLIENT_SECRET || "";
const BACK = process.env.X_REDIRECT || "https://starknet-gaming.com/api/tree", PAGE = "/qday/tree/";
const XAUTH = process.env.X_AUTH_URL || "https://x.com/i/oauth2/authorize", XAPI = process.env.X_API_URL || "https://api.x.com";
const RPCS = (process.env.STARKNET_RPC_URL || "https://api.cartridge.gg/x/starknet/mainnet,https://starknet-rpc.publicnode.com").split(",").map(s => s.trim()).filter(Boolean);
const DAY = 86400, COINS = TREE.coins, UNIT = 100, MAX_DAY = Math.round(COINS.person * UNIT), POT = Math.round(COINS.day * UNIT), LAST = TREE.locks[TREE.locks.length - 1];
const P = 2n ** 251n + 17n * 2n ** 192n + 1n, TRANSFER = "0x99cd8bde557814842a3121e8ddfd433a539b8c9f14bf31ebf108d12e6196e9";      // the prime of the field; the name of the event

const send = (res, status, body, cache) => { res.setHeader("Cache-Control", cache || "no-store"); res.setHeader("Content-Type", "application/json; charset=utf-8"); res.status(status).json(body); };
async function redis(cmds) {
  if (!cmds.length) return [];
  const r = await fetch(RURL + "/pipeline", { method: "POST", headers: { Authorization: `Bearer ${RTOK}`, "Content-Type": "application/json" }, body: JSON.stringify(cmds.map(c => c.map(String))) });
  if (!r.ok) throw new Error("redis " + r.status);
  return (await r.json()).map(x => { if (x && x.error) throw new Error(x.error); return x ? x.result : null; });
}
const parse = j => { try { return JSON.parse(j); } catch { return null; } };
const obj = a => { const o = {}; for (let i = 0; i < (a || []).length; i += 2) o[a[i]] = a[i + 1]; return o; };
const sign = s => crypto.createHmac("sha256", SECRET).update("tree|" + s).digest("base64url").slice(0, 32);
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const newId = n => crypto.randomBytes(n).toString("base64url");
const dayOf = t => new Date(t).toISOString().slice(0, 10);
const hex = v => { try { const s = String(v); if (!/^0x[0-9a-fA-F]{1,64}$/.test(s)) return null; const n = BigInt(s); return n > 1000n && n < P ? "0x" + n.toString(16) : null; } catch { return null; } };

/* ---------------------------------------------------------------- who is it */
const cookies = req => Object.fromEntries(String(req.headers.cookie || "").split(/;\s*/).filter(Boolean).map(c => { const i = c.indexOf("="); return [c.slice(0, i), decodeURIComponent(c.slice(i + 1))]; }));
const secure = req => !/^(localhost|127\.)/.test(String(req.headers.host || ""));
const cookie = (req, n, v, age) => `${n}=${encodeURIComponent(v)}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Lax${secure(req) ? "; Secure" : ""}`;
const session = (id, now) => { const core = `${id}.${(now + 30 * DAY * 1000).toString(36)}`; return core + "." + sign("s|" + core); };
function who(req, now) { const m = /^(\d{1,25})\.([a-z0-9]+)\.([A-Za-z0-9_-]{32})$/.exec(cookies(req).xt || ""); return m && same(sign(`s|${m[1]}.${m[2]}`), m[3]) && parseInt(m[2], 36) > now ? m[1] : null; }
const go = (res, to, set) => { res.setHeader("Cache-Control", "no-store"); if (set) res.setHeader("Set-Cookie", set); res.setHeader("Location", to); res.statusCode = 302; res.end(); };

async function login(req, res, q, now) {
  if (!XID || !XSEC) return go(res, PAGE + "?x=off");
  if (q.get("login")) {
    const home = new URL(BACK); if (req.headers.host !== home.host && secure(req)) return go(res, home.origin + "/api/tree?login=1");      // the cookie must live where X sends people back
    const state = newId(16), ver = newId(32), ch = crypto.createHash("sha256").update(ver).digest("base64url");
    const u = new URL(XAUTH); for (const [k, v] of Object.entries({ response_type: "code", client_id: XID, redirect_uri: BACK, scope: "users.read tweet.read", state, code_challenge: ch, code_challenge_method: "S256" })) u.searchParams.set(k, v);
    return go(res, u.toString().replace(/\+/g, "%20"), cookie(req, "xo", `${state}.${ver}.${sign("o|" + state + ver)}`, 900));
  }
  const li = "xt:li:" + String(req.headers["x-forwarded-for"] || "?").split(",")[0].trim().slice(0, 64), [tries] = await redis([["INCR", li], ["EXPIRE", li, 3600]]); if (tries > 40) return go(res, PAGE + "?x=err");      // every login costs the owner a cent
  const drop = cookie(req, "xo", "", 0), m = /^([\w-]{22})\.([\w-]{43})\.([\w-]{32})$/.exec(cookies(req).xo || "");
  if (q.get("error")) return go(res, PAGE + "?x=no", drop);
  if (!m || !same(sign("o|" + m[1] + m[2]), m[3]) || !same(m[1], q.get("state") || "")) return go(res, PAGE + "?x=again", drop);
  const auth = "Basic " + Buffer.from(encodeURIComponent(XID) + ":" + encodeURIComponent(XSEC)).toString("base64"), form = o => ({ method: "POST", headers: { Authorization: auth, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(o).toString() });
  let u = null;
  try {
    const t = await fetch(XAPI + "/2/oauth2/token", form({ grant_type: "authorization_code", code: q.get("code"), redirect_uri: BACK, code_verifier: m[2] })), tk = await t.json();
    if (tk.access_token) {
      const r = await fetch(XAPI + "/2/users/me?user.fields=created_at,profile_image_url,public_metrics", { headers: { Authorization: "Bearer " + tk.access_token } }); const j = await r.json(); u = j && j.data; if (!u) console.error("x users/me", r.status, JSON.stringify(j).slice(0, 300));
      fetch(XAPI + "/2/oauth2/revoke", form({ token: tk.access_token })).catch(() => 0);                  // the key to the account is not needed any more
    } else console.error("x token", t.status, JSON.stringify(tk).slice(0, 300));
  } catch (e) { console.error("x login", e.message); }
  if (!u || !/^\d{1,25}$/.test(u.id)) return go(res, PAGE + "?x=err", drop);
  const [ban, was] = (await redis([["HMGET", "xt:u:" + u.id, "ban", "t"]]))[0]; if (ban) return go(res, PAGE + "?x=ban", drop);
  const name = clean(u.name, { min: 1, max: 50 }), h = String(u.username || "").replace(/\W/g, "").slice(0, 15), a = /^https:\/\/pbs\.twimg\.com\/[\w/.\-]+$/.test(u.profile_image_url || "") ? u.profile_image_url.replace(/_normal(\.\w+)$/, "_bigger$1") : "";
  const f = { h, n: name.ok ? name.text : h, a, c: Date.parse(u.created_at) || now, f: u.public_metrics && u.public_metrics.followers_count || 0, l: now, ...(was ? {} : { t: now }) };
  const cmds = [["HSET", "xt:u:" + u.id, ...Object.entries(f).flat()]]; if (!was) cmds.push(["HINCRBY", "xt:c", "people", 1]);
  const [b] = await redis([["HGET", "xt:b", u.id], ...cmds]).then(r => [parse(r[0])]); if (b && (b.h !== f.h || b.a !== f.a || b.n !== f.n)) await redis([["HSET", "xt:b", u.id, JSON.stringify({ ...b, h: f.h, n: f.n, a: f.a })]]);      // X asks to keep names and pictures fresh
  return go(res, PAGE + "?x=in", [drop, cookie(req, "xt", session(u.id, now), 30 * DAY)]);
}
async function load(id) { const [a] = await redis([["HGETALL", "xt:u:" + id]]), u = obj(a); return u.h ? Object.assign(u, { id }) : null; }
const old = (u, now) => now - Number(u.c) >= COINS.age * DAY * 1000;
const show = (u, now) => ({ h: u.h, n: u.n, a: u.a, ball: u.ball ? 1 : undefined, bal: Number(u.bal) || 0, paid: Number(u.paid) || 0, today: Number(u["d" + dayOf(now)]) || 0, ad: u.ad || undefined, don: u.don ? 1 : undefined, got: Number(u.got) || 0, old: old(u, now) ? 1 : 0, from: old(u, now) ? undefined : Number(u.c) + COINS.age * DAY * 1000 });

/* ---------------------------------------------------------------- what everybody sees */
// The pot of a day grows back in equal parts, `rounds` times a day, so that every time zone finds something on the branches
const grown = now => Math.floor(POT * (Math.floor((now % (DAY * 1000)) / (DAY * 1000 / COINS.rounds)) + 1) / COINS.rounds);
let pubAt = 0;
async function publish(now) {
  pubAt = now; const day = dayOf(now);
  const [c, ch, k, last] = await redis([["HMGET", "xt:c", "balls", "shakes", "given", "gifts", "people", "p" + day], ["LRANGE", "xt:ch", 0, 49], ["ZREVRANGE", "xt:k", 0, 11, "WITHSCORES"], ["LRANGE", "xt:last", 0, 11]]);
  const kk = []; for (let i = 0; i < (k || []).length; i += 2) kk.push([k[i], Number(k[i + 1])]);
  const pub = { t: now, day, n: Number(c[0]) || 0, shakes: Number(c[1]) || 0, given: Number(c[2]) || 0, gifts: Number(c[3]) || 0, people: Number(c[4]) || 0, pot: Number(c[5]) || 0, chat: (ch || []).map(parse).filter(Boolean).reverse(), k: kk, last: (last || []).map(parse).filter(Boolean) };
  await redis([["SET", "xt:pub", JSON.stringify(pub)]]); return pub;
}
const say = o => [["LPUSH", "xt:ch", JSON.stringify(Object.assign({ i: newId(6), t: Date.now() }, o))], ["LTRIM", "xt:ch", 0, 79]];
const face = u => ({ h: u.h, n: u.n, a: u.a });

/* ---------------------------------------------------------------- the chain */
async function rpc(method, params) {
  for (const url of RPCS) try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 6000), r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }), signal: ctl.signal }).finally(() => clearTimeout(t)), j = await r.json();
    if (j.result !== undefined) return j.result; if (j.error && /not found|29/i.test(JSON.stringify(j.error))) return null;
  } catch {}
  return undefined;
}
// what a finished transaction moved: {"token|to": amount}; null while it is not there yet, false when it failed
async function moved(tx) {
  const r = await rpc("starknet_getTransactionReceipt", { transaction_hash: tx }); if (!r) return null; if (r.execution_status && r.execution_status !== "SUCCEEDED") return false; if (r.finality_status && !/ACCEPTED/.test(r.finality_status)) return null;
  const out = {}; for (const e of r.events || []) { if (!e.keys || !e.keys[0] || BigInt(e.keys[0]) !== BigInt(TRANSFER)) continue; const v = [...e.keys.slice(1), ...e.data]; if (v.length < 4) continue; const k = hex(e.from_address) + "|" + hex(v[1]); out[k] = (out[k] || 0n) + BigInt(v[2]) + (BigInt(v[3]) << 128n); }
  return out;
}
const units = (v, dec) => { const m = /^(\d{1,9})(?:[.,](\d{1,18}))?$/.exec(String(v || "").trim()); if (!m) return 0n; const f = (m[2] || "").slice(0, dec); return BigInt(m[1]) * 10n ** BigInt(dec) + BigInt((f || "0").padEnd(dec, "0")); };
const human = (n, dec) => { const s = n.toString().padStart(dec + 1, "0"), f = s.slice(-dec).replace(/0+$/, ""); return s.slice(0, -dec) + (f ? "." + f : ""); };
const call = (token, to, n) => ({ contract_address: token, entry_point: "transfer", calldata: [to, "0x" + (n & ((1n << 128n) - 1n)).toString(16), "0x" + (n >> 128n).toString(16)] });

/* ---------------------------------------------------------------- how often */
let minute = 0; const calls = new Map();
async function limited(req) {
  const ip = String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "?").split(",")[0].trim().slice(0, 64), m = Math.floor(Date.now() / 60000); if (m !== minute) { minute = m; calls.clear(); }
  const here = (calls.get(ip) || 0) + 1; calls.set(ip, here); if (here <= 40) return false; const key = `xt:rl:${ip}:${m}`, [n] = await redis([["INCR", key], ["EXPIRE", key, 120]]); return n > 160;
}

module.exports = async function tree(req, res) {
  const now = Date.now(), q = new URL(req.url, "http://x").searchParams;
  try {
    if (req.method === "GET" && (q.get("login") || q.get("code") || q.get("error"))) return RURL && RTOK ? await login(req, res, q, now) : go(res, PAGE + "?x=off");
    if (!RURL || !RTOK) return send(res, 503, { error: "not_configured" });
    if (req.method === "GET") {
      if (q.get("balls")) { const [a] = await redis([["HGETALL", "xt:b"]]); return send(res, 200, { balls: Object.values(obj(a)).map(parse).filter(Boolean).sort((x, y) => x.i - y.i) }, "public, max-age=0, s-maxage=30, stale-while-revalidate=120"); }
      const [raw] = await redis([["GET", "xt:pub"]]); let pub = parse(raw); if (!pub || pub.day !== dayOf(now)) pub = await publish(now); return send(res, 200, { ...pub, x: XID && XSEC ? 1 : 0 }, "public, max-age=0, s-maxage=5, stale-while-revalidate=30");
    }
    if (req.method !== "POST") return send(res, 405, { error: "method" });
    if (!/json/.test(String(req.headers["content-type"] || ""))) return send(res, 400, { error: "json" });      // a form on somebody else's page cannot send this
    const body = typeof req.body === "string" ? (parse(req.body) || {}) : (req.body || {}), act = body.action; if (await limited(req)) return send(res, 429, { error: "slow_down" });
    if (act === "admin") return admin(req, res, body, now);
    if (act === "out") { res.setHeader("Set-Cookie", cookie(req, "xt", "", 0)); return send(res, 200, {}); }

    const id = who(req, now), u = id ? await load(id) : null; if (!u || u.ban) return send(res, 401, { error: u ? "ban" : "who" });
    const key = "xt:u:" + id, day = dayOf(now), live = TREE.on && now >= Date.parse(TREE.start) && now < Date.parse(TREE.end), late = now < Date.parse(TREE.end) + 14 * DAY * 1000;

    if (act === "me") { const [box] = await redis([["LRANGE", "xt:in:" + id, 0, 9], ["DEL", "xt:in:" + id]]); return send(res, 200, { me: show(u, now), box: (box || []).map(parse).filter(Boolean) }); }
    if (act === "addr") {                                                        // still open two weeks after the end: the last coins must reach their owners
      if (!late) return send(res, 400, { error: "over" }); const a = hex(body.a); if (!a || TREE.tokens.some(t => hex(t.a) === a)) return send(res, 400, { error: "addr" }); if (u.ad === a) return send(res, 200, { me: show(u, now) });
      const [ok] = await redis([["HSETNX", "xt:ad", a, id]]); if (!ok) { const [o] = await redis([["HGET", "xt:ad", a]]); if (o !== id) return send(res, 400, { error: "addr_used" }); }
      await redis([...(u.ad ? [["HDEL", "xt:ad", u.ad]] : []), ["HSET", key, "ad", a], ...(old(u, now) && !u.don ? [["SADD", "xt:el", id]] : [])]); u.ad = a; return send(res, 200, { me: show(u, now) });
    }
    if (act === "forget") {                                                      // the greeting, the name and the picture go; the number stays so that nobody can hang a second one
      const b = parse((await redis([["HGET", "xt:b", id]]))[0]); await redis([["HDEL", "xt:b", id], ["SREM", "xt:el", id], ...(b ? [["HINCRBY", "xt:c", "balls", -1], ["ZINCRBY", "xt:k", -1, b.k || "-"], ["LREM", "xt:last", 0, JSON.stringify(b)]] : []), ...(u.ad ? [["HDEL", "xt:ad", u.ad]] : []), ["DEL", "xt:in:" + id], ["HDEL", key, "n", "a", "ad", "f"], ["HSET", key, "h", "gone", "ball", 1]]);
      const [ch] = await redis([["LRANGE", "xt:ch", 0, 79]]), mine = (ch || []).filter(m => { const o = parse(m); return o && (o.h === u.h || o.to && o.to.some(x => x.h === u.h)); }); if (mine.length) await redis(mine.map(m => ["LREM", "xt:ch", 0, m]));
      await publish(now); res.setHeader("Set-Cookie", cookie(req, "xt", "", 0)); return send(res, 200, {});
    }
    if (!live) return send(res, 400, { error: now < Date.parse(TREE.start) ? "soon" : "over" });

    if (act === "ball") {
      const m = clean(body.m, { max: TREE.words }); if (!m.ok) return send(res, 400, { error: m.why }); let k = String(body.k || "").trim().replace(/^@/, ""); if (!GAMES.some(g => g.slug === k)) k = /^\w{2,15}$/.test(k) && clean(k).ok ? "@" + k : "-";
      const [first] = await redis([["HSETNX", key, "ball", 1]]); if (!first) return send(res, 400, { error: "one" });
      const [i, n] = await redis([["HINCRBY", "xt:c", "no", 1], ["HINCRBY", "xt:c", "balls", 1]]), b = { i, ...face(u), m: m.text, k: k === "-" ? undefined : k, t: now, s: u.don ? 1 : undefined }, j = JSON.stringify(b), lock = TREE.locks.indexOf(n);
      await redis([["HSET", "xt:b", id, j], ["LPUSH", "xt:last", j], ["LTRIM", "xt:last", 0, 11], ["ZINCRBY", "xt:k", 1, k], ...say({ y: "ball", ...face(u), m: m.text, k: b.k }), ...(lock >= 0 ? say({ y: "lock", v: lock + 1 }) : [])]); await publish(now); u.ball = 1; return send(res, 200, { me: show(u, now), n, i, lock: lock >= 0 ? lock + 1 : undefined });
    }
    if (act === "shake") {
      const n = Math.max(0, Math.min(120, Number(body.n) | 0)); if (n < 6) return send(res, 400, { error: "weak" });
      const last = Number(u.ls) || 0; if (now - last < 8000) return send(res, 200, { got: 0, me: show(u, now), wait: 1 });
      const [mark] = await redis([["SET", `xt:lk:${id}`, 1, "NX", "PX", 7000]]); if (!mark) return send(res, 200, { got: 0, me: show(u, now), wait: 1 });      // two tabs shake one tree
      const cmds = [["HSET", key, "ls", now], ["HINCRBY", "xt:c", "shakes", n]]; if (!old(u, now)) { await redis(cmds); return send(res, 200, { got: 0, me: show(u, now), young: 1 }); }
      const had = Number(u["d" + day]) || 0; if (had >= MAX_DAY) { await redis(cmds); return send(res, 200, { got: 0, me: show(u, now), full: 1 }); }
      const force = Math.min(1, n / 34), r = Math.random() / Math.max(.25, force), win = r < .02 ? 25 : r < .1 ? 10 : r < .27 ? 5 : r < .48 ? 2 : r < .74 ? 1 : 0; let got = Math.min(win, MAX_DAY - had), left;
      if (got) {
        const [a, b] = await redis([["HINCRBY", key, "d" + day, got], ["HINCRBY", "xt:c", "p" + day, got], ...cmds]), over = Math.max(0, a - MAX_DAY, b - grown(now)), back = Math.min(got, over); if (back) await redis([["HINCRBY", key, "d" + day, -back], ["HINCRBY", "xt:c", "p" + day, -back]]);
        got -= back; left = Math.max(0, grown(now) - b + back); if (got) { await redis([["HINCRBY", key, "bal", got], ["HINCRBY", "xt:c", "given", got], ...(got >= 25 ? say({ y: "coin", ...face(u), v: got }) : [])]); u.bal = (Number(u.bal) || 0) + got; u["d" + day] = had + got; } if (got >= 25 || now - pubAt > 12000) await publish(now);
      } else { const c = await redis([["HGET", "xt:c", "p" + day], ...cmds]); left = Math.max(0, grown(now) - (Number(c[0]) || 0)); }
      return send(res, 200, { got, me: show(u, now), left, empty: !left || undefined });
    }
    if (act === "gift") {
      const tok = TREE.tokens.find(t => t.s === body.t), n = Math.max(1, Math.min(10, Number(body.n) | 0)); if (!tok) return send(res, 400, { error: "token" }); const all = units(body.v, tok.d), each = all / BigInt(n); if (each <= 0n) return send(res, 400, { error: "amount" });
      const [ids] = await redis([["SRANDMEMBER", "xt:el", 60]]), pool = (ids || []).filter(x => x !== id); if (!pool.length) return send(res, 400, { error: "nobody" });
      const rows = (await redis(pool.map(x => ["HMGET", "xt:u:" + x, "ad", "h", "n", "a", "gd", "ban", "don"]))).map((r, i) => ({ id: pool[i], ad: r[0], h: r[1], n: r[2], a: r[3], gd: r[4], x: r[5] || r[6] })).filter(r => r.ad && !r.x);      // the pool comes shuffled; whoever got nothing today goes first
      const to = [...rows.filter(r => r.gd !== day), ...rows.filter(r => r.gd === day)].slice(0, n); if (!to.length) return send(res, 400, { error: "nobody" });
      const part = all / BigInt(to.length), gid = newId(9), g = { by: id, ...face(u), t: tok.s, v: part.toString(), to, at: now }; await redis([["SET", "xt:g:" + gid, JSON.stringify(g), "EX", 3600]]);
      return send(res, 200, { id: gid, n: to.length, each: human(part, tok.d), calls: to.map(r => call(tok.a, r.ad, part)) });
    }
    if (act === "gifted") {
      const tx = hex(body.tx), gid = String(body.id || ""); if (!tx || !/^[\w-]{12}$/.test(gid)) return send(res, 400, { error: "tx" }); const g = parse((await redis([["GET", "xt:g:" + gid]]))[0]); if (!g || g.by !== id) return send(res, 404, { error: "late" });
      const m = await moved(tx); if (m === null) return send(res, 200, { wait: 1 }); const tok = TREE.tokens.find(t => t.s === g.t); if (!m || !g.to.every(r => (m[hex(tok.a) + "|" + r.ad] || 0n) >= BigInt(g.v))) return send(res, 400, { error: "not_it" });
      const [fresh] = await redis([["SADD", "xt:tx", tx]]); if (!fresh) return send(res, 400, { error: "used" }); const v = human(BigInt(g.v), tok.d), b = parse((await redis([["HGET", "xt:b", id]]))[0]);
      await redis([["DEL", "xt:g:" + gid], ["HSET", key, "don", 1], ["SREM", "xt:el", id], ["HINCRBY", "xt:c", "gifts", g.to.length], ["LPUSH", "xt:gl", JSON.stringify({ by: u.h, t: g.t, v, to: g.to.map(r => r.h), tx, at: now })], ...(b ? [["HSET", "xt:b", id, JSON.stringify({ ...b, s: 1 })]] : []), ...g.to.flatMap(r => [["HSET", "xt:u:" + r.id, "gd", day], ["HINCRBY", "xt:u:" + r.id, "got", 1], ["LPUSH", "xt:in:" + r.id, JSON.stringify({ ...face(u), t: g.t, v, tx })], ["LTRIM", "xt:in:" + r.id, 0, 19]]), ...say({ y: "gift", ...face(u), t: g.t, v, to: g.to.map(r => ({ h: r.h })) })]);
      await publish(now); u.don = 1; return send(res, 200, { ok: 1, me: show(u, now), v, t: g.t, to: g.to.map(r => ({ h: r.h, n: r.n, a: r.a })) });
    }
    if (act === "chat") {
      const m = clean(body.m, { chat: true, max: TREE.chat }); if (!m.ok) return send(res, 400, { error: m.why }); const [ok] = await redis([["SET", `xt:ct:${id}`, 1, "NX", "EX", 8]]); if (!ok) return send(res, 429, { error: "fast" }); if (u.lm === m.text) return send(res, 400, { error: "same" });
      await redis([["HSET", key, "lm", m.text], ...say({ ...face(u), m: m.text, s: u.don ? 1 : undefined })]); const pub = await publish(now); return send(res, 200, { chat: pub.chat });
    }
    if (act === "report") {
      const mid = String(body.id || "").slice(0, 12), [ch] = await redis([["LRANGE", "xt:ch", 0, 79]]), raw = (ch || []).find(x => { const o = parse(x); return o && o.i === mid && !o.y; }); if (!raw) return send(res, 200, {});
      const [, n] = await redis([["SADD", "xt:rp:" + mid, id], ["SCARD", "xt:rp:" + mid], ["EXPIRE", "xt:rp:" + mid, 3 * DAY]]); if (n >= 3) { await redis([["LREM", "xt:ch", 0, raw]]); await publish(now); } return send(res, 200, { ok: 1 });
    }
    return send(res, 400, { error: "action" });
  } catch (e) { console.error("tree", e); return send(res, 500, { error: "server" }); }
};

/* ---------------------------------------------------------------- the owner */
async function admin(req, res, b, now) {
  const ip = String(req.headers["x-forwarded-for"] || "?").split(",")[0].trim().slice(0, 64), [tries] = await redis([["INCR", "xt:at:" + ip], ["EXPIRE", "xt:at:" + ip, 600]]);
  if (tries > 60 || !ADMIN || !same(b.key || "", ADMIN)) return send(res, 404, { error: "not_found" }); await redis([["DEL", "xt:at:" + ip]]);
  const users = async () => { const [ids] = await redis([["HGETALL", "xt:ad"]]), o = obj(ids), all = Object.values(o); return all.length ? (await redis(all.map(id => ["HGETALL", "xt:u:" + id]))).map((r, i) => Object.assign(obj(r), { id: all[i] })) : []; };
  if (b.do === "due") {
    const min = Math.round(COINS.min * UNIT), us = (await users()).filter(u => u.ad && !u.ban && (Number(u.bal) || 0) >= (b.all ? 1 : min)).sort((x, y) => y.bal - x.bal), strk = TREE.tokens[0];
    return send(res, 200, { due: us.map(u => ({ id: u.id, h: u.h, n: u.n, a: u.a, ad: u.ad, v: Number(u.bal), paid: Number(u.paid) || 0, c: Number(u.c), f: Number(u.f) || 0, ball: u.ball ? 1 : 0 })), token: strk.a, unit: "10000000000000000" });
  }
  if (b.do === "paid") {                                                         // the balance goes down only by what the chain says has arrived
    const tx = hex(b.tx); if (!tx) return send(res, 400, { error: "tx" }); const m = await moved(tx); if (m === null) return send(res, 200, { wait: 1 }); if (!m) return send(res, 400, { error: "failed" });
    const [fresh] = await redis([["SADD", "xt:tx", tx]]); if (!fresh) return send(res, 400, { error: "used" }); const strk = hex(TREE.tokens[0].a), out = [];
    for (const u of await users()) { const n = m[strk + "|" + u.ad]; if (!n) continue; const v = Math.min(Number(n / 10n ** 16n), Number(u.bal) || 0); if (v > 0) out.push({ id: u.id, h: u.h, v }); }
    await redis([...out.flatMap(o => [["HINCRBY", "xt:u:" + o.id, "bal", -o.v], ["HINCRBY", "xt:u:" + o.id, "paid", o.v], ["LPUSH", "xt:in:" + o.id, JSON.stringify({ y: "paid", v: o.v, tx })]]), ["LPUSH", "xt:pd", JSON.stringify({ tx, at: now, n: out.length, v: out.reduce((a, o) => a + o.v, 0) })]]); return send(res, 200, { ok: 1, n: out.length, v: out.reduce((a, o) => a + o.v, 0) });
  }
  if (b.do === "hide") {                                                         // a chat line by its id, or a greeting by its owner's name on X
    const h = String(b.h || "").replace(/^@/, "").toLowerCase(), [ch, all] = await redis([["LRANGE", "xt:ch", 0, 79], ["HGETALL", "xt:b"]]), cut = (ch || []).filter(x => { const o = parse(x); return o && (b.id ? o.i === b.id : h && String(o.h || "").toLowerCase() === h); }), mine = h ? Object.entries(obj(all)).filter(([, v]) => String((parse(v) || {}).h).toLowerCase() === h) : [];
    await redis([...cut.map(x => ["LREM", "xt:ch", 0, x]), ...mine.flatMap(([id, v]) => [["HDEL", "xt:b", id], ["HINCRBY", "xt:c", "balls", -1], ["ZINCRBY", "xt:k", -1, parse(v).k || "-"], ["LREM", "xt:last", 0, v]]), ...(b.ban ? mine.flatMap(([id]) => [["HSET", "xt:u:" + id, "ban", 1], ["SREM", "xt:el", id]]) : [])]); await publish(now); return send(res, 200, { chat: cut.length, balls: mine.length });
  }
  if (b.do === "ban") { const id = String(b.id || ""); if (!/^\d+$/.test(id)) return send(res, 400, { error: "id" }); await redis([["HSET", "xt:u:" + id, "ban", 1], ["SREM", "xt:el", id]]); return send(res, 200, { ok: 1 }); }
  const [c, gl, pd] = await redis([["HGETALL", "xt:c"], ["LRANGE", "xt:gl", 0, 49], ["LRANGE", "xt:pd", 0, 49]]); return send(res, 200, { c: obj(c), gifts: (gl || []).map(parse), paid: (pd || []).map(parse) });
}
module.exports.moved = moved; module.exports.LAST = LAST;
