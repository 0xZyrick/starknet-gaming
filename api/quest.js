// Start playing leaderboard (/start). Vercel function backed by Upstash Redis over REST.
//
// Storage: connect an Upstash Redis database to this project in Vercel (Storage tab).
// Vercel then adds KV_REST_API_URL + KV_REST_API_TOKEN (older setups: UPSTASH_REDIS_REST_URL
// + UPSTASH_REDIS_REST_TOKEN). Without them every call answers 503 "not_configured" and the
// page shows a "warming up" note instead of the board.
//
// Time is measured by the server: POST {action:"start"} hands out a signed ticket, and
// POST {action:"finish"} ranks the time between that ticket and the finish call.
//
//   POST {action:"start"}                          -> {run}
//   POST {action:"finish", run, nick, xp, cls}     -> board with "me"
//   POST {action:"name", run, nick}                -> board with "me"
//   GET  ?me=<run id>                              -> {total, top:{xp, time}, me}
//
// Redis keys: sgq:players (hash id -> {n,x,s,c,t}), sgq:time (zset by seconds),
// sgq:rank (zset by xp, then time). To remove a player: HDEL sgq:players <id>,
// ZREM sgq:time <id>, ZREM sgq:rank <id>.
const crypto = require("crypto");

const RURL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/+$/, "");
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const SECRET = process.env.QUEST_SECRET || RTOK;
const K = { players: "sgq:players", time: "sgq:time", rank: "sgq:rank" };
const MIN_SEC = 15;               // five quests with their animations cannot be done faster
const MAX_SEC = 120 * 86400;      // tickets older than 120 days are not ranked
const MAX_XP = 270;               // 250 quest XP + 20 bonus XP
const TOP = 10;
const CLASSES = ["strategist", "diver", "shark", "brawler", "manager", "chill"];
const BAD = /(fuck|shit|cunt|nigg|fag|rape|nazi|hitler|porn|whore|slut|dick|pussy)/;

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(status).json(body);
}

async function redis(cmds) {
  const r = await fetch(RURL + "/pipeline", {
    method: "POST",
    headers: { Authorization: `Bearer ${RTOK}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds.map(c => c.map(String)))
  });
  if (!r.ok) throw new Error("redis " + r.status);
  const out = await r.json();
  return out.map(x => { if (x && x.error) throw new Error(x.error); return x ? x.result : null; });
}

const sign = s => crypto.createHmac("sha256", SECRET).update(s).digest("base64url").slice(0, 22);
function newRun() {
  const ts = Date.now(), id = crypto.randomBytes(9).toString("base64url");
  return `${ts}.${id}.${sign(`${ts}.${id}`)}`;
}
function readRun(run) {
  const m = /^(\d{13})\.([A-Za-z0-9_-]{12})\.([A-Za-z0-9_-]{22})$/.exec(String(run || ""));
  if (!m) return null;
  const want = Buffer.from(sign(`${m[1]}.${m[2]}`)), got = Buffer.from(m[3]);
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
  return { ts: Number(m[1]), id: m[2] };
}

function cleanNick(v) {
  const s = String(v || "").normalize("NFKC").replace(/[^\p{L}\p{N} _.\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16).trim();
  if (s.length < 2) return "anon";
  if (BAD.test(s.toLowerCase().replace(/[^a-z]/g, ""))) return "anon";
  return s;
}

function parse(json) { try { return JSON.parse(json); } catch { return null; } }
const row = (id, raw, me) => { const p = parse(raw) || {}; return { n: p.n || "anon", x: p.x || 0, s: p.s || 0, c: p.c || null, me: id === me || undefined }; };

async function board(me) {
  const [total, byXp, byTime] = await redis([["ZCARD", K.time], ["ZREVRANGE", K.rank, 0, TOP - 1], ["ZRANGE", K.time, 0, TOP - 1]]);
  const ids = [...new Set([...(byXp || []), ...(byTime || []), ...(me ? [me] : [])])];
  const cmds = ids.length ? [["HMGET", K.players, ...ids]] : [];
  if (me) cmds.push(["ZSCORE", K.time, me], ["ZREVRANK", K.rank, me], ["ZRANK", K.time, me]);
  const res = cmds.length ? await redis(cmds) : [];
  const raw = new Map(ids.map((id, i) => [id, (res[0] || [])[i]]));
  const out = {
    total: Number(total) || 0,
    top: { xp: (byXp || []).map(id => row(id, raw.get(id), me)), time: (byTime || []).map(id => row(id, raw.get(id), me)) },
    me: null
  };
  if (me && raw.get(me) && res[1] != null) {
    const sec = Number(res[1]);
    const [slower] = await redis([["ZCOUNT", K.time, `(${sec}`, "+inf"]]);
    const p = row(me, raw.get(me), me);
    out.me = {
      id: me, n: p.n, x: p.x, s: sec,
      rank: Number(res[2]) + 1, rankTime: Number(res[3]) + 1,
      pct: out.total > 1 ? Math.round((Number(slower) || 0) / (out.total - 1) * 100) : 100
    };
  }
  return out;
}

async function limited(req) {
  const ip = String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "?").split(",")[0].trim().slice(0, 64);
  const key = `sgq:rl:${ip}:${Math.floor(Date.now() / 60000)}`;
  const [n] = await redis([["INCR", key], ["EXPIRE", key, 120]]);
  return n > 20;
}

module.exports = async function quest(req, res) {
  if (!RURL || !RTOK) return send(res, 503, { error: "not_configured" });
  try {
    if (req.method === "GET") {
      const me = new URL(req.url, "http://x").searchParams.get("me");
      return send(res, 200, await board(/^[A-Za-z0-9_-]{12}$/.test(me || "") ? me : null));
    }
    if (req.method !== "POST") return send(res, 405, { error: "method" });
    const body = typeof req.body === "string" ? (parse(req.body) || {}) : (req.body || {});
    if (await limited(req)) return send(res, 429, { error: "slow_down" });

    if (body.action === "start") return send(res, 200, { run: newRun() });

    const run = readRun(body.run);
    if (!run) return send(res, 400, { error: "bad_run" });

    if (body.action === "finish") {
      const sec = Math.floor((Date.now() - run.ts) / 1000);
      if (sec < MIN_SEC) return send(res, 400, { error: "too_fast" });
      if (sec > MAX_SEC) return send(res, 400, { error: "expired" });
      const xp = Math.round(Number(body.xp));
      if (!(xp >= 0 && xp <= MAX_XP)) return send(res, 400, { error: "bad_xp" });
      const cls = CLASSES.includes(body.cls) ? body.cls : null;
      const entry = JSON.stringify({ n: cleanNick(body.nick), x: xp, s: sec, c: cls, t: Date.now() });
      const [isNew] = await redis([["HSETNX", K.players, run.id, entry]]);
      if (isNew) await redis([["ZADD", K.time, sec, run.id], ["ZADD", K.rank, xp * 1e8 - sec, run.id]]);
      return send(res, 200, await board(run.id));
    }

    if (body.action === "name") {
      const [raw] = await redis([["HGET", K.players, run.id]]);
      const p = parse(raw);
      if (!p) return send(res, 404, { error: "not_found" });
      p.n = cleanNick(body.nick);
      await redis([["HSET", K.players, run.id, JSON.stringify(p)]]);
      return send(res, 200, await board(run.id));
    }

    return send(res, 400, { error: "bad_action" });
  } catch (e) {
    return send(res, 502, { error: "unavailable" });
  }
};
