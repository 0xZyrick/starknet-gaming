/* Proofy: Q-Day — the list before the start. "Who is lying?" is the first step, the ticket for X the second, a place in line the third.
 * Switch, dates and numbers: config.js, `list`. When the day comes this file does nothing.
 */
(function (root) {
  "use strict";
  const C = root.QConfig, R = root.QRules, T = root.QText, St = root.QStage, Snd = root.QSound, Story = root.QStory, D = root.QDots, A = St.A, t = T.T, $ = id => document.getElementById(id);
  let g = null, line = null, split = null, shown = false;                // g: what game.js lends; line: my place; split: how many said left and right
  const L = C.list, asked = /[?&]list\b/.test(location.search), live = /(^|\.)starknet-gaming\.com$/.test(location.hostname), me = () => g.prof().g || null, member = () => !!(me() && me().u);
  let force = false, watch = 0, again = "", typed = { h: "", u: "" };                              // again: a name that is on the list already, its owner may bring the ticket back
  const closed = () => !!L && (force || (L.on && (live || asked))) && ((force && !member()) || Date.now() < R.opensAt(L, member()));
  const now = !!L && L.early === "now", w = k => now && T.UI[k + "Now"] ? k + "Now" : k;      // early: "now" lets a person in right after the last step, and some words change with it
  const num = n => "#" + (n || "—"), when = member => { const ms = R.opensAt(L, member) - Date.now(), h = Math.max(0, Math.ceil(ms / 36e5)), m = Math.max(1, Math.ceil(ms / 6e4)); return m < 60 ? `${m} ${T.plural(m, "mins")}` : h > 47 ? `${Math.floor(h / 24)} ${T.plural(Math.floor(h / 24), "days")}` : `${h} ${T.plural(h, "hours")}`; };
  const day = member => new Date(R.opensAt(L, member)).toLocaleString(T.lang === "uk" ? "uk-UA" : "en-US", { month: T.lang === "uk" ? "long" : "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  /* ---------------------------------------------------------------- the title screen */
  function title() {                                                     // the two buttons instead of Play; called again after a change of the language
    if (!closed()) return false; shown = true; const b = $("boot"), p = $("pick"); b.classList.add("listing"); p.hidden = false; const k = g.M.pick;
    if (k == null) {
      Snd.voices(["pk0", "pk1"]); $("lie").textContent = t("pkQ"); p.innerHTML = `<div class="two"><button class="btn amber" type="button" data-k="0">${t("pkL")}</button><button class="btn amber" type="button" data-k="1">${t("pkR")}</button></div>`;
      p.querySelectorAll("[data-k]").forEach(e => { const o = +e.dataset.k ? A.fake : A.proofy; e.onclick = () => pick(+e.dataset.k); e.onpointerenter = () => { o.sqv = 4; }; });
    } else {
      $("lie").textContent = member() ? t("ljIn", { n: me().n || "—" }) : k ? t("pkYes") : t("pkNo"); const s = split && split[0] + split[1] > 9 ? Math.round(split[0] / (split[0] + split[1]) * 100) : -1;
      p.innerHTML = `${s >= 0 ? `<p class="split"><i style="width:${s}%"></i><span>${t("pkL")} ${s}%</span><span>${100 - s}% ${t("pkR")}</span></p>` : ""}<button class="btn amber big" type="button" id="lj">${member() ? t("ljMine") : t(w("ljGo"))}${g.ico("arrow", 2.4)}</button>`; $("lj").onclick = () => { Snd.start(); Snd.play("click"); form(); };
    }
    if (!b.querySelector("#soon")) { const e = document.createElement("span"); e.id = "soon"; b.querySelector(".fine").prepend(e); } $("soon").textContent = `${t(w("ljSoon"), { n: when(member()) })}. `; const f = b.querySelector('[data-t="noWallet"]'); if (f) { f.dataset.t = "ljFine"; f.textContent = t("ljFine"); } clearInterval(watch); watch = setInterval(door, 10000);
    D.relayout(); return true;
  }
  function leave() {                                                     // back to the usual title with Play
    shown = false; clearInterval(watch); const b = $("boot"), s = $("soon"), f = b.querySelector('[data-t="ljFine"]'); b.classList.remove("listing"); $("pick").hidden = true; if (s) s.remove(); if (f) { f.dataset.t = "noWallet"; f.textContent = t("noWallet"); } $("lie").textContent = t("lie"); D.relayout(); g.challenge();
  }
  // the minutes go by, and at the appointed time the page opens by itself
  function door() { if (!shown) return; if (closed()) { $("soon").textContent = `${t(w("ljSoon"), { n: when(member()) })}. `; return; } if (document.body.classList.contains("modal")) { if (member() && g.q("#lj-c") && !g.q("#lj-in")) mine(); return; } clearInterval(watch); location.reload(); }
  async function pick(k) {
    if (g.M.pick != null) return; g.M.pick = k; g.keep(); Snd.start(); Snd.play("card"); g.ev("pick"); const o = k ? A.fake : A.proofy; Story.hop(o, 26); $("pick").innerHTML = ""; $("lie").textContent = "…";
    const r = await Promise.race([g.act("pick", { k }), new Promise(x => setTimeout(() => x({}), 2500))]); if (r && r.split) split = r.split; await g.reveal(); Snd.play(k ? "ok" : "no"); Snd.say(k ? "pk1" : "pk0"); title();
  }

  /* ---------------------------------------------------------------- the ticket */
  let pic = null, making = null, turn = 0, hint = "", stuck = ""; const en = k => T.UI[k][0];      // the ticket goes to X, so it is always in English
  function ticket(box) { return making = paint(box, ++turn).catch(() => {}); }
  async function paint(box, my) {                                        // draws it into an <img>, remembers the file
    const logo = await St.img("logo", C.root + "assets/brand/logo-192.png"), k = g.M.pick ? 1 : 0, p = me(), look = sq => Object.assign({}, A.proofy, { cv: null, pcv: null, key: "", pose: "wave", eyes: "open", mouth: "smile", hat: "", pix: 0, talk: 0, square: sq, blinkNow: false }), h = (box.dataset.h || (p && p.h) || "").replace(/^@/, ""), key = [k, p && p.n, h].join(); if (pic && pic.key === key) { box.src = pic.url; box.hidden = false; return; }
    const c = D.poster({ pair: [look(false), look(true)], pick: k, who: {}, score: p && p.n || 7, title: en("title"), head: en("tkHead"), big: p && p.n ? "#" + p.n : "#?", line: h ? "@" + h : en("tkYou"), sub: en(k ? "tkR" : "tkL"), beat: en("tkBeat"), url: C.url.replace(/^https:\/\/|\/$/g, ""), logo });
    const blob = await new Promise(r => c.toBlob(r, "image/png")); if (!blob || my !== turn) return; if (pic) URL.revokeObjectURL(pic.url); pic = { key, blob, url: URL.createObjectURL(blob) }; if (document.body.contains(box)) { box.src = pic.url; box.hidden = false; }
  }
  // every post is a bit different: X hides copies of one text
  function words() { const n = me() && me().n || 0, k = g.M.pick ? 1 : 0, s = T.UI.shList[0], v = s[n % s.length]; return v.replace(/\{side\}/g, k ? "right" : "left").replace(/\{n\}/g, n ? " #" + n : ""); }

  /* ---------------------------------------------------------------- the window */
  function form() {
    if (member()) { mine(); return; } const M = g.M, p = me(), q = g.q, ok = M.lj || (M.lj = {}), tick = on => `<span class="ck ${on ? "on" : ""}">${on ? g.ico("check", 3) : ""}</span>`;
    g.open(`<div class="d-top"><p class="kick">${t(w("ljSoon"), { n: when(false) })}</p><button class="x" type="button" id="lj-x" aria-label="${t("close")}">${g.ico("close")}</button></div><h2>${t("ljT")}</h2><p class="note">${t(w("ljN"))}</p><div class="tkw"><img class="tk0" id="tk0" alt="${t("lj3")}" hidden></div>
      <ol class="steps"><li>${tick(true)}<div><b>${t(M.pick ? "lj0R" : "lj0L")}</b></div></li>
      <li>${tick(!!p)}<div><label for="lj-h"><b>${t("lj1")}</b></label><form class="in" id="lj-f1"><span>@</span><input id="lj-h" maxlength="16" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="you" value="${g.esc(again || typed.h || (p ? p.h : ""))}"><button class="btn ${p ? "ghost" : "amber"} sm">${t("lj1Go")}</button></form><p class="err" id="e1" role="status"></p></div></li>
      <li class="ro">${tick(ok.f)}<div><b>${t("lj2")}</b><a class="btn ghost sm" id="lj-fo" target="_blank" rel="noopener" href="https://x.com/intent/follow?screen_name=StarknetGaming">${g.XL}${t("lj2Go")}</a><p class="err" id="e3" role="status"></p></div></li>
      <li class="ro">${tick(ok.p)}<div><b>${t("lj3")}</b>${stuck ? `<a class="btn amber sm" id="lj-op" target="_blank" rel="noopener" href="${g.esc(stuck)}">${g.XL}${t("lj3Open")}</a>` : `<button class="btn ${p ? "amber" : "ghost"} sm" type="button" id="lj-po" ${p ? "" : "disabled"}>${g.XL}${t("lj3Go")}</button>`}${hint ? `<p class="how">${t(hint)}</p>` : ""}</div></li>
      <li>${tick(false)}<div><label for="lj-u"><b>${t("lj4")}</b></label><form class="in" id="lj-f2"><input id="lj-u" inputmode="url" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="https://x.com/${g.esc(again || (p ? p.h : "you"))}/status/…" ${p || again ? "" : "disabled"}></form><p class="err" id="e2" role="status"></p></div></li></ol>
      <button class="btn amber wide" id="lj-go" ${p || again ? "" : "disabled"}>${t(w("lj4Go"))}${g.ico("arrow", 2.4)}</button><p class="src">${C.preview ? t("ljPrev") + "<br>" : ""}${t("ljRule")}</p>`, "list");
    const img = q("#tk0"), say = (id, s) => { const e = q(id); if (!e) return; e.textContent = s || ""; if (s) Snd.play("no"); }, here = e => e.isConnected;      // here: the window was not closed while the server was thinking
    img.dataset.h = p ? p.h : ""; ticket(img); q("#lj-x").onclick = () => { Snd.play("click"); g.shut(); title(); };
    q("#lj-f1").onsubmit = async e => {
      e.preventDefault(); const b = q("#lj-f1 .btn"), h = q("#lj-h").value.replace(/^@/, "").trim(); if (b.disabled) return; if (!/^[A-Za-z0-9_]{1,15}$/.test(h)) { say("#e1", t("ljBadName")); return; } b.disabled = true; b.classList.add("wait"); const r = await g.act("list", { h }); if (!here(b)) return; b.disabled = false; b.classList.remove("wait"); if (r.error === "taken") { again = h; typed.h = ""; form(); say("#e1", t("ljAgain")); q("#lj-u").focus(); return; } if (r.error) { say("#e1", r.error === "bad_handle" ? t("ljBadName") : t("offlineNow")); return; }
      again = typed.h = ""; Snd.play("level"); g.ev("list_name"); form(); q("#tk0").scrollIntoView({ block: "start", behavior: "smooth" });
    };
    q("#lj-fo").onclick = () => { ok.f = 1; g.keep(); g.act("visit", { id: "x" }); setTimeout(() => { const f = q("#lj-fo"); if (f && !(document.activeElement && document.activeElement.matches("input"))) form(); else if (f) f.closest("li").querySelector(".ck").outerHTML = tick(true); }, 900); };
    [["#lj-h", "h"], ["#lj-u", "u"]].forEach(([id, k]) => { q(id).oninput = e => { typed[k] = e.target.value; }; }); q("#lj-u").value = typed.u;      // the window is drawn again after every step, what is typed stays
    if (stuck) q("#lj-op").onclick = () => { setTimeout(() => { stuck = ""; if (q("#lj-op")) form(); }, 900); };
    else q("#lj-po").onclick = async () => {
      const b = q("#lj-po"); Snd.play("click"); g.ev("list_post"); await making; const text = words(), link = g.invLink(), touch = matchMedia("(pointer:coarse)").matches, f = pic && new File([pic.blob], "q-day-ticket.png", { type: "image/png" }), done = h => { hint = h; ok.p = 1; g.keep(); };
      if (f && touch && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: `${text} ${link}` }); done(""); if (here(b)) form(); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      // the picture first, X second: a page may touch the clipboard only while it is in front
      let h = ""; if (pic) { try { await navigator.clipboard.write([new root.ClipboardItem({ "image/png": pic.blob })]); h = "lj3Copy"; } catch { if (!touch) g.savePic(pic.blob, "q-day-ticket.png"); h = touch ? "lj3Hold" : "lj3Save"; } }
      const url = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`, w = root.open(url, "_blank"); if (w) w.opener = null; else stuck = url; done(h); if (here(b)) form();      // held back by the browser? then the button becomes a plain link
    };
    const send = async () => { const b = q("#lj-go"), url = q("#lj-u").value.trim(), h = again || (me() || {}).h || ""; if (b.disabled) return; const hit = R.postId(url, h); if (!again && !ok.f) { say("#e3", t("ljFollow")); q("#e3").scrollIntoView({ block: "center", behavior: "smooth" }); return; } if (!hit) { say("#e2", t("ljBadLink", { h })); return; } b.disabled = true; b.classList.add("wait"); const r = await g.act("listpost", again ? { again: 1, h, url } : { url }); b.disabled = false; b.classList.remove("wait"); if (r.error) { say("#e2", t({ old: "ljOld", used: "ljUsed", taken: "ljTaken", not_yours: "ljNot", bad_link: "ljBadLink" }[r.error] || "offlineNow", { h })); return; } again = ""; if (r.line) line = r.line; Snd.play("victory"); g.ev("list_done"); St.burst(A.proofy.x, A.proofy.y, 40, { c: "#ffd28a", v1: 620 }); if (!title()) leave(); mine(true); };
    q("#lj-f2").onsubmit = e => { e.preventDefault(); send(); }; q("#lj-go").onclick = send;
  }
  function mine(fresh) {                                                 // the place in line, and how to move up
    const p = me(), en = encodeURIComponent, l = g.invLink(), x = t("shJoin"), gold = line && line.place && line.place <= L.gold, open = !closed(), chip = k => `<em>${t(k)}</em>`; g.open(`<div class="d-top"><p class="kick">${open ? t("ljNow") : t("ljOpens", { d: day(true) })}</p><button class="x" type="button" id="lj-x" aria-label="${t("close")}">${g.ico("close")}</button></div><h2>${t("ljIn", { n: p.n || "—" })}</h2><div class="tkw"><img class="tk0" id="tk0" alt="" hidden></div>
      ${now ? `<div class="place gifts"><span>${t("ljGift")}</span>${gold ? chip("ljGold") : ""}${chip("ljGlow")}${chip("ljSp")}</div>` : line && line.place ? `<div class="place"><span>${t("ljPlace")}</span><b>${T.num(line.place)}</b><span>${t("of")} ${T.num(line.total)}</span>${gold ? `<em>${t("ljGold")}</em>` : ""}</div>` : ""}${open ? `<button class="btn amber wide" id="lj-in">${t("ljIns")}${g.ico("arrow", 2.4)}</button>` : ""}<p class="note">${t(w("ljUp"), { k: L.up, m: L.gold })}${p.f ? ` ${t("ljFriends", { n: p.f })}` : ""}</p>
      <div class="three"><button class="btn ${open ? "ghost" : "amber"} sm" id="lj-c">${g.ico("copy")}${t("invGo")}</button><a class="btn ghost sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=${en(l)}&text=${en(x)}">${g.ico("plane")}Telegram</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${en(x)}&url=${en(l)}">${g.XL}Post</a></div>
      ${now ? "" : `<a class="btn ghost wide" target="_blank" rel="noopener" href="${C.links.tgc}">${g.ico("plane")}${t("ljStart")}</a>`}<p class="src">${C.preview ? t("ljPrev") + "<br>" : ""}${open && !now ? "" : t("ljSame")}</p>`, "list"); g.q("#lj-x").onclick = () => { Snd.play("click"); g.shut(); if (!title() && shown) leave(); }; if (open) g.q("#lj-in").onclick = () => { g.shut(); if (shown) leave(); root.QGame.start(); }; g.q("#lj-c").onclick = e => { g.ev("invite_copy"); g.copy(`${x} ${l}`, e.currentTarget); }; const img = g.q("#tk0"); img.dataset.h = p.h; ticket(img); void fresh;
  }

  root.QList = {
    init(lend) { g = lend; }, closed, title, leave, set line(v) { line = v; }, set split(v) { split = v; }, get shown() { return shown; },
    preview() { force = !force; leave(); return force; },
    tap(x, y) { if (!closed() || g.M.pick != null) return false; const d = o => Math.hypot(x - o.x, (y - o.y) * 0.9), r = 230 * A.proofy.k, a = d(A.proofy), b = d(A.fake); if (Math.min(a, b) > r) return false; pick(b < a ? 1 : 0); return true; }
  };
})(window);
