// The filter of the chat and of the greetings on the winter tree. clean(text, {chat}) -> {ok, text} or {why: "short"|"long"|"english"|"link"|"scam"|"rude"}
// Words are checked one by one (so "class" and "Dickens" pass), after l33t letters and repeats are undone and "f u c k" is put together.
const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s", "!": "i", "|": "i", "+": "t", "€": "e" };
const plain = s => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ı/g, "i");
const undo = w => w.replace(/[013457@$!|+€]/g, c => LEET[c]);
// anywhere inside a word
const INSIDE = /(fuck|fuk+(?!u)|phuck|motherf|(?<!s)cunt|nigg|n[i1]gga|fagg|bitch|biatch|whore|slut|asshole|arsehole|cocksuc|blowjob|handjob|pussy|dildo|porn|hentai|jizz|wank|twat|retard|shitt|bullshit|pedo(?!met)|paedo|hitler|holocaust|heilh|kkk|genocid|suicid|siktir|orospu|yarrak|amcik|pendej|gilipoll|maric[o]n|hijodeput|huesos|pizd|xuy|suka|blyat|bljad|pidor|pidar|mudak|ebat|yeban)/;
// the whole word, or its beginning
const WHOLE = /^(ass|asses|arse|dick|dicks|dickhead|cock|cocks|cum|cums|tit|tits|titties|boob|boobs|hoe|hoes|rape|raped|rapist|raping|nazi|nazis|piss|pissed|prick|pricks|fag|fags|dyke|spic|coon|gook|paki|kike|chink|tranny|bastard|bastards|penis|vagina|anal|anus|sex|sexy|nude|nudes|milf|kys|stfu|wtf|gtfo|lmfao|shit|shits|shitty|crap|damn|bloody|slag|skank|scum|puta|putas|puto|putos|mierda|cono|joder|cabron|cabrones|verga|chinga|chingar|culo|amk|aq|pic|got|ibne|kahpe|sikerim|sikim|sikis|amina|gavat|hui|huy|huy|pizda|blya|blyad|cyka|nahui|nahuy|zhopa|durak)$/;
const SKIP_CHAT = new Set(["got", "pic", "aq", "damn", "bloody", "crap", "hui"]);       // plain English words, or too mild to stop a chat
const CY = /(хуй|хуе|хуї|хуя|пизд|єбан|ебан|йоб|ёб|єб[ауі]|еб[ауи]|підор|пидор|підар|пидар|бляд|бля$|сук[аи]$|мудак|гандон|шлюх|курв|залуп|жоп)/;
const LINK = /(https?:|www\.|\bt\.me\b|\b[a-z0-9-]{2,}\s*(\.|\(dot\)|\[dot\]| dot )\s*(com|io|xyz|gg|net|org|app|me|fun|dev|co|ru|info|site|online|link|top|vip|live|club|eth|stark|finance|money|cash|claim|ly|to)\b)/i;
const ADDR = /0x[0-9a-f]{6,}|\b[13bc][a-km-zA-HJ-NP-Z1-9]{25,60}\b/i;
const SCAM = /(seed\s*(phrase|words?)|private\s*key|recovery\s*phrase|(12|24|twelve)\s*words|dm\s*me|message\s*me\s*(on|in)|whats\s*app|telegram|discord\.|double\s*your|send\s*(me|him|us)?\s*\d|guaranteed\s*(profit|return)|connect\s*your\s*wallet|claim\s*(your|the|free)|free\s*(airdrop|money|crypto)|support\s*(team|agent|desk))/i;
const ENGLISH = /^[\x20-\x7e’‘“”…–—\p{Extended_Pictographic}\u200d\ufe0f]+$/u;

function rude(text, chat) {
  const low = plain(text); if (CY.test(text.toLowerCase().replace(/[^\p{L}\s]/gu, "")) || text.toLowerCase().split(/[^\p{L}]+/u).some(w => CY.test(w))) return true;
  const words = low.split(/\s+/).filter(Boolean), list = []; let run = "";
  for (const w of words) {
    const bare = undo(w.replace(/^[^\p{L}\d@$]+|[^\p{L}\d@$!]+$/gu, "")).replace(/[^\p{L}]/gu, "");
    if (bare.length === 1) run += bare; else { if (run.length > 2) list.push(run); run = ""; }
    if (bare) list.push(bare); for (const p of w.split(/[^\p{L}\d@$!]+/u)) { const q = undo(p).replace(/[^\p{L}]/gu, ""); if (q) list.push(q); }
  }
  if (run.length > 2) list.push(run);
  return list.some(w => { const one = w.replace(/(.)\1{2,}/g, "$1$1"), two = w.replace(/(.)\1+/g, "$1"); return [w, one, two].some(v => INSIDE.test(v) || (WHOLE.test(v) && !(SKIP_CHAT.has(v)))); });
}
// the same in Cyrillic: roots that stand in no decent word, so that a card in Ukrainian stays a card
const CYR = /(ху[йяїєюе]|хуи|пизд|пізд|бля(?!х|ш)|[єеї]бат|[єе]бан|[єе]буч|йоб|муда[кч]|підор|пидор|підар|пидар|гандон|шлюх|курв|залуп|сука(?!ч)|суки(?!ч))/iu;
function clean(raw, { chat = false, min = 2, max = 140 } = {}) {
  const text = String(raw || "").normalize("NFC").replace(/[\u0000-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, " ").replace(/\p{M}{3,}/gu, "").replace(/\s+/g, " ").trim();
  const n = [...text].length; if (n < min || !/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(text)) return { why: "short" }; if (n > max) return { why: "long" };
  if (LINK.test(text) || ADDR.test(text)) return { why: "link" }; if (SCAM.test(text)) return { why: "scam" };
  if (rude(text, chat) || CYR.test(text)) return { why: "rude" }; if (chat && !ENGLISH.test(text)) return { why: "english" };
  return { ok: true, text };
}
module.exports = { clean, rude };
