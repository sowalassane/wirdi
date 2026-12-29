// Wirdî · État, réglages, accueil
import { DATA } from "./donnees.js";
import { hisnFav, openHisn, plural } from "./citadelle.js";
import { SURA_TR, qLast } from "./coran.js";
import { PRAYERS, fmtTime, locDateParts, locGet, prayerTimes, ptGet } from "./priere.js";
import { openSession, setTab } from "./app.js";

export const SESS = {
  matin: { items: DATA.matin, ar: "أَذْكَارُ الصَّبَاحِ", fr: "Invocations du matin", doneAr: "تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ", doneFr: "Invocations du matin terminées" },
  soir:  { items: DATA.soir,  ar: "أَذْكَارُ الْمَسَاءِ", fr: "Invocations du soir",  doneAr: "تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ", doneFr: "Invocations du soir terminées" }
};
export const SUN = '<svg width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="#E3B65E" stroke-width="2.8" stroke-linecap="round"><path d="M14 32a10 10 0 0 1 20 0"/><path d="M6 32h36M24 12v5M11 18l3.5 3.5M37 18l-3.5 3.5"/></svg>';
export const MOON = '<svg width="34" height="34" viewBox="0 0 48 48" fill="#E3B65E"><path d="M30 8a16 16 0 1 0 10 28A14 14 0 0 1 30 8z"/><circle cx="36" cy="14" r="2" fill="#F7F1E3"/></svg>';
export const AR = "٠١٢٣٤٥٦٧٨٩";
export const an = n => String(n).replace(/\d/g, d => AR[d]);
export const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
export const today = () => { const d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
export const store = {
  get(k, def){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch(e){ return def; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};

export let prefs = Object.assign({theme:"auto", tr:true, fr:true, scale:1, vib:true, snd:false, auto:false, rate:1, qmode:"page", reciter:"ar.alafasy"}, store.get("wirdi-prefs", {}));
export const progs = {};
export function loadProg(k){
  let p = store.get("wirdi-p2-" + k, null);
  if (!p || p.day !== today()) p = {day: today(), counts: {}, idx: 0};
  progs[k] = p; return p;
}

export let cur = null;      // null = accueil, sinon "matin" | "soir"
export let idx = 0;
export const C = 2 * Math.PI * 52;
export const $ = id => document.getElementById(id);
export const main = $("main"), app = $("app"), root = document.documentElement;

export const items = () => SESS[cur].items;
export const prog = () => progs[cur];
export function save(){ if (!cur || cur === "coran" || cur === "learn" || cur === "pray" || cur === "hisn") return; prog().idx = idx; store.set("wirdi-p2-" + cur, prog()); }
export function savePrefs(){ store.set("wirdi-prefs", prefs); }
export function doneOfK(k, i){ return progs[k].counts[i] || 0; }
export function isDoneK(k, i){ return doneOfK(k, i) >= SESS[k].items[i].n; }
export function doneCountK(k){ return SESS[k].items.reduce((s, _, i) => s + (isDoneK(k, i) ? 1 : 0), 0); }
export const doneOf = i => doneOfK(cur, i), isDone = i => isDoneK(cur, i), doneCount = () => doneCountK(cur);

export function applyPrefs(){
  app.classList.toggle("hide-tr", !prefs.tr);
  app.classList.toggle("hide-fr", !prefs.fr);
  root.style.setProperty("--scale", prefs.scale);
  $("swTr").setAttribute("aria-checked", prefs.tr);
  $("swFr").setAttribute("aria-checked", prefs.fr);
  $("swVib").setAttribute("aria-checked", prefs.vib);
  $("swSnd").setAttribute("aria-checked", prefs.snd);
  $("swAuto").setAttribute("aria-checked", prefs.auto);
  document.querySelectorAll("[data-rate]").forEach(b => { const on = +b.dataset.rate === prefs.rate; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  if (prefs.theme === "light" || prefs.theme === "dark") root.dataset.theme = prefs.theme; else root.removeAttribute("data-theme");
  document.querySelectorAll("[data-theme-set]").forEach(b => { const on = b.dataset.themeSet === (prefs.theme || "auto"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
}

export const PATTERN = "url('data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1"><path d="M32 6l7 19 19 7-19 7-7 19-7-19-19-7 19-7z"/><rect x="20" y="20" width="24" height="24" transform="rotate(45 32 32)"/></g></svg>') + "')";
export const ILLU = {
  matin: '<svg class="illu" viewBox="0 0 200 160" aria-hidden="true"><path d="M78 150V88c0-22 18-38 42-56 24 18 42 34 42 56v62" fill="rgba(255,255,255,.07)" stroke="#F1CC7A" stroke-width="4" stroke-linejoin="round"/><path d="M92 118a28 28 0 0 1 56 0z" fill="#F4C766"/><g stroke="#F4C766" stroke-width="4" stroke-linecap="round"><path d="M120 70v12M96 80l6 8M144 80l-6 8M86 100l9 3M154 100l-9 3"/></g><path d="M64 118h112" stroke="#F1CC7A" stroke-width="4" stroke-linecap="round"/><path d="M96 132h48M108 144h24" stroke="rgba(255,255,255,.45)" stroke-width="3.5" stroke-linecap="round"/></svg>',
  soir: '<svg class="illu" viewBox="0 0 200 160" aria-hidden="true"><path d="M134 28a34 34 0 1 0 24 58 28 28 0 0 1-24-58z" fill="#F4C766"/><g fill="#fff"><circle cx="72" cy="36" r="2.2"/><circle cx="176" cy="30" r="1.8"/><circle cx="92" cy="92" r="1.6"/><circle cx="182" cy="104" r="2"/><circle cx="58" cy="118" r="1.4"/></g><path d="M166 58l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#F4C766" opacity=".9"/></svg>'
};
export function frDate(){
  const d = new Date();
  let g = "", h = "";
  try { g = new Intl.DateTimeFormat("fr-FR", {weekday: "long", day: "numeric", month: "long"}).format(d); } catch(e){}
  try { h = new Intl.DateTimeFormat("fr-FR-u-ca-islamic-umalqura", {day: "numeric", month: "long", year: "numeric"}).format(d).replace(/\s?AH$/i, " H"); } catch(e){}
  return (g ? g.charAt(0).toUpperCase() + g.slice(1) : "") + (h ? " · " + h : "");
}
export function hijri(){
  try { return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", {day:"numeric", month:"long", year:"numeric"}).format(new Date()); } catch(e){ return ""; }
}
export function greg(){
  try { const s = new Intl.DateTimeFormat("fr-FR", {weekday:"long", day:"numeric", month:"long"}).format(new Date()); return s.charAt(0).toUpperCase() + s.slice(1); } catch(e){ return ""; }
}
export const ART = {
  coran: '<svg class="art" viewBox="0 0 200 200" aria-hidden="true"><circle cx="110" cy="100" r="62" fill="#F3D38B" opacity=".10"/><path d="M52 150 L148 70 M148 150 L52 70" stroke="#C9A25A" stroke-width="7" stroke-linecap="round"/><path d="M100 72 C84 60 62 58 44 62 V118 C62 114 84 116 100 128 Z" fill="#FBF3DF"/><path d="M100 72 C116 60 138 58 156 62 V118 C138 114 116 116 100 128 Z" fill="#F3E6C4"/><path d="M100 72 V128" stroke="#C9A25A" stroke-width="2"/><g stroke="#C9A25A" stroke-width="2" stroke-linecap="round" opacity=".8"><path d="M54 76 C68 73 80 75 92 80M54 88 C68 85 80 87 92 92M54 100 C68 97 80 99 92 104M108 80 C120 75 132 73 146 76M108 92 C120 87 132 85 146 88M108 104 C120 99 132 97 146 100"/></g></svg>',
  matin: '<svg class="art" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="gS" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".55" stop-color="#FFE08A"/><stop offset="1" stop-color="#F7B955"/></radialGradient></defs><circle cx="120" cy="120" r="62" fill="#FFF3D6" opacity=".45"/><g stroke="#FFF6DE" stroke-width="6" stroke-linecap="round" opacity=".9"><path d="M120 30v16M58 58l11 11M182 58l-11 11M30 120h16M194 120h-16"/></g><circle cx="120" cy="120" r="40" fill="url(#gS)"/></svg>',
  soir: '<svg class="art" viewBox="0 0 200 200" aria-hidden="true"><circle cx="118" cy="96" r="54" fill="#8FA6E0" opacity=".1"/><path d="M132 44a52 52 0 1 0 36 88A44 44 0 0 1 132 44z" fill="#F3D38B"/><g fill="#FFF5DC"><circle cx="40" cy="40" r="2.2"/><circle cx="70" cy="22" r="1.5"/><circle cx="180" cy="36" r="2.4"/><circle cx="60" cy="96" r="1.6"/><circle cx="190" cy="150" r="1.8"/><circle cx="30" cy="140" r="1.4"/><path d="M178 88l2.6 6.2 6.4.6-4.9 4.2 1.5 6.3-5.6-3.4-5.6 3.4 1.5-6.3-4.9-4.2 6.4-.6z"/></g></svg>'
};
export function nextPrayerInfo(){
  try {
    const loc = locGet(); if (!loc) return null;
    const P = ptGet(), now = new Date(), [y, m, d] = locDateParts(loc, now), T = prayerTimes(y, m, d, loc, P);
    for (const [k, , fr] of PRAYERS) if (k !== "sunrise" && T[k] > now) return {fr, t: fmtTime(T[k], loc), min: Math.round((T[k] - now) / 60000), city: loc.name};
    const [y2, m2, d2] = locDateParts(loc, new Date(now.getTime() + 86400000)), f = prayerTimes(y2, m2, d2, loc, P).fajr;
    return {fr: "Fajr", t: fmtTime(f, loc), min: Math.round((f - now) / 60000), city: loc.name};
  } catch (e){ return null; }
}
export const ICO = {
  matin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  soir: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15 3.5a9 9 0 1 0 5.6 14.6A7.6 7.6 0 0 1 15 3.5z"/></svg>',
  hisn: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V9h3V6h3v3h4V6h3v3h3v12z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/></svg>',
  coran: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10 5 7 4.6 3.5 5v12.5c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5zM12 6.5V19"/></svg>',
  pray: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2.5h6"/></svg>'
};
export const CHEV = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
// Ciel du bandeau d'accueil : suit le moment de la journée (horaires de prière si une ville est choisie, sinon l'heure)
export function skyNow(){
  const now = new Date();
  let H = now.getHours() + now.getMinutes() / 60;
  let fj = 6, sr = 7.5, as = 15.5, mg = 18, is = 19.5;
  try {
    const loc = locGet();
    if (loc){
      const [y, m, d] = locDateParts(loc, now), T = prayerTimes(y, m, d, loc, ptGet());
      const hh = t => { const p = fmtTime(t, loc).split(":"); return +p[0] + +p[1] / 60; };
      H = hh(now);
      fj = hh(T.fajr); sr = hh(T.sunrise); as = hh(T.asr); mg = hh(T.maghrib); is = hh(T.isha);
    }
  } catch (e){}
  const ph = H < fj || H >= is ? "nuit" : H < sr + 1 ? "aube" : H < as ? "jour" : H < mg ? "couchant" : "crepuscule";
  // Position de l'astre sur l'arc (0 = gauche, 1 = droite)
  const x = H >= fj && H < sr ? 0 : H >= sr && H < mg ? (H - sr) / (mg - sr) : ((H >= mg ? H - mg : H + 24 - mg) / (fj + 24 - mg));
  return {ph, x: Math.max(0, Math.min(1, x))};
}
export function renderHome(){
  const h = new Date().getHours();
  const suggest = h < 14 ? "matin" : "soir", other = suggest === "matin" ? "soir" : "matin";
  const hj = hijri(), gd = greg();
  const stk = store.get("wirdi-streak", null), y0 = new Date(); y0.setDate(y0.getDate() - 1);
  const yst = y0.getFullYear() + "-" + String(y0.getMonth() + 1).padStart(2, "0") + "-" + String(y0.getDate()).padStart(2, "0");
  const stkOk = stk && (stk.last === today() || stk.last === yst) && stk.count > 1;
  let s = '<div class="home">';
  const sky = skyNow(), np0 = nextPrayerInfo(), night = sky.ph === "nuit" || sky.ph === "crepuscule";
  s += '<section class="hero sky-' + sky.ph + '" style="--x:' + sky.x.toFixed(3) + '" aria-labelledby="hHello">'
     + '<span class="sky-arc" aria-hidden="true"></span>' + (night ? '<span class="stars" aria-hidden="true"></span>' : '')
     + '<span class="orb' + (night ? ' moon' : '') + '" aria-hidden="true"></span>'
     + '<h1 class="hero-fr" id="hHello">As-salâmu ʿalaykum</h1><p class="hero-ar" lang="ar">السَّلَامُ عَلَيْكُمْ</p>'
     + '<p class="hero-date"><span class="chip">' + esc(gd) + '</span>' + (hj ? '<span class="chip" lang="ar">' + esc(hj) + '</span>' : '') + '</p>'
     + '<p class="hero-date">' + (np0 ? '<span class="chip np">' + esc(np0.fr) + ' à ' + esc(np0.t) + '</span>' : '') + (stkOk ? '<span class="chip g">🔥 ' + stk.count + ' jours d’affilée</span>' : '') + '</p></section>';
  // Carte « C'est le moment » : la session du moment, avec sa progression
  {
    const k = suggest, n = doneCountK(k), tot = SESS[k].items.length, fin = n === tot;
    const st = (fin ? "Terminé" : n ? "Continuer" : "Commencer") + " · " + n + " / " + tot;
    s += '<h2 class="sec">C’est le moment</h2>'
      + '<button class="now ' + k + (fin ? ' fin' : '') + '" data-k="' + k + '">'
      + '<span class="k">' + ICO[k] + SESS[k].fr + '<span lang="ar">' + SESS[k].ar + '</span></span>'
      + '<span class="pring" style="--p:' + Math.round(100 * n / tot) + '" aria-hidden="true"><span>' + (fin ? '✓' : n) + '</span></span>'
      + '<span class="t">' + st + '</span>'
      + '<span class="cta" aria-hidden="true">' + CHEV + '</span></button>';
  }
  // Tuiles : l'autre session, la Citadelle, le Coran, la prière
  const on = doneCountK(other), ot = SESS[other].items.length;
  const fv = hisnFav().length, ql = qLast(), np = nextPrayerInfo();
  const tile = (cls, id, ico, b, sm, extra) => '<button class="tile ' + cls + '"' + id + '><span class="ic">' + ico + '</span><span class="tt"><b>' + b + '</b><small>' + sm + '</small></span>' + (extra || '') + '</button>';
  s += '<h2 class="sec">Mon wird</h2><div class="tiles">'
    + tile(other, ' data-k="' + other + '"', ICO[other], other === "matin" ? "Matin" : "Soir", on === ot ? "Terminé aujourd’hui" : on ? on + " / " + ot + " invocations" : ot + " invocations", '')
    + tile("hisn", ' id="bHisn"', ICO.hisn, "Citadelle", "133 chapitres" + (fv ? " · " + plural(fv, "favori") : ""))
    + tile("coran", ' id="bHomeQ"', ICO.coran, "Coran", ql && ql.s ? "Reprendre · " + esc(SURA_TR[ql.s - 1]) : "114 sourates")
    + tile("pray", ' id="bHomeP"', ICO.pray, np ? np.fr + " · " + np.t : "Prière", np ? (np.min < 60 ? "dans " + np.min + " min" : "dans " + Math.floor(np.min / 60) + " h " + String(np.min % 60).padStart(2, "0")) : "Horaires et qibla")
    + '</div>';
  s += '<p class="credit"><span lang="ar">وِرْدِي</span> · Wirdî<br><small>Conçu par <b>Alatec</b></small></p></div>';
  main.innerHTML = s;
  main.querySelectorAll("[data-k]").forEach(b => b.onclick = () => openSession(b.dataset.k));
  $("bHisn").onclick = () => openHisn();
  $("bHomeQ").onclick = () => setTab("coran");
  $("bHomeP").onclick = () => setTab("priere");
}
export function setCur(v){ cur = v; }
export function setIdx(v){ idx = v; }

// Mise en route : appelée par app.js au démarrage, dans l’ordre d’origine
export function init(){
  loadProg("matin"); loadProg("soir");
}
