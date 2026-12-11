// Wirdî · Audio des invocations
import { $, MOON, SESS, SUN, an, cur, doneCount, doneOf, esc, idx, items, prefs, store, today } from "./base.js";
import { BASM_RE, Q } from "./coran.js";
import { lpReset } from "./apprendre.js";
import { QS, qp } from "./coran-pages.js";
import { tap } from "./app.js";

// ---------- Audio ----------
export const HM = id => ["https://www.hisnmuslim.com/audio/ar/" + id + ".mp3"];
export const QA = n => ["https://cdn.islamic.app/quran/audio/ar.alafasy/" + n + ".mp3", "https://cdn.islamic.network/quran/audio/128/ar.alafasy/" + n + ".mp3"];
export const player = new Audio();
export let pl = {k: null, tracks: [], ti: 0, alt: 0, state: "idle"};
export let autoChain = false;
export function tracksOf(it){ if (!it || !it.a) return null; if (it.a.me) return [["audio/" + it.a.me + ".mp3"].concat(it.a.hm ? HM(it.a.hm) : [])]; return it.a.hm ? [HM(it.a.hm)] : it.a.q.map(QA); }
export function curKey(){ return cur === null ? null : cur + ":" + idx; }
export function setAudioUI(state){
  pl.state = state;
  const b = $("bPlay"); if (!b || pl.k !== curKey()) { if (b) paintPlay(b, "idle"); return; }
  paintPlay(b, state);
}
export function paintPlay(b, state){
  b.className = "play " + state;
  const lab = {idle:"Écouter", loading:"Chargement…", playing:"Pause", error:"Audio indisponible"}[state];
  b.querySelector("span").textContent = lab;
  b.querySelector("svg").innerHTML = state === "playing" ? '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>' : '<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10-6.5a1 1 0 0 0 0-1.72l-10-6.5A1 1 0 0 0 8 5.5z"/>';
  b.setAttribute("aria-label", lab);
}
export const preloader = new Audio();
export function loadTrack(){
  player.src = pl.tracks[pl.ti][pl.alt];
  player.playbackRate = prefs.rate;
  if (!pl.started) setAudioUI("loading");
  const nx = pl.tracks[pl.ti + 1]; if (nx) { try { preloader.src = nx[0]; preloader.load(); } catch(e){} }
  const token = pl, src = player.src;
  const p = player.play();
  if (p && p.catch) p.catch(e => { if (pl === token && player.src === src && e && e.name === "NotAllowedError") setAudioUI("idle"); });
}
export function onAudioErr(){
  if (pl.k === null) return;
  if (pl.alt < pl.tracks[pl.ti].length - 1) { pl.alt++; loadTrack(); }
  else setAudioUI("error");
}
export function startAudio(){
  const t = tracksOf(items()[idx]); if (!t) return;
  if (typeof qp !== "undefined" && QS.on) qp.pause();
  if (typeof lpReset === "function") lpReset();
  pl = {k: curKey(), tracks: t, ti: 0, alt: 0, state: "loading"};
  loadTrack();
}
export function stopAudio(){
  try { player.pause(); } catch(e){}
  pl.k = null; setAudioUI("idle");
}
export function toggleAudio(){
  if (pl.k === curKey() && (pl.state === "playing" || pl.state === "loading")) { stopAudio(); autoChain = false; return; }
  startAudio();
}
export function autoCount(){
  if (cur === null || idx >= items().length) return;
  const it = items()[idx];
  if (doneOf(idx) >= it.n) return;
  const before = doneOf(idx);
  tap();
  if (doneOf(idx) < it.n) startAudio();
  else if (before < it.n) autoChain = true;
}

export function renderCard(i){
  const it = items()[i];
  let h = '<article class="card">';
  h += '<div class="meta"><span class="num">' + (i + 1) + '</span>';
  if (it.nl) h += '<span class="pill"><span class="a">' + esc(it.nl[0]) + '</span><span class="l">× ' + esc(it.nl[1]) + '</span></span>';
  if (it.a) h += '<button class="play idle" id="bPlay" aria-label="Écouter"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"></svg><span>Écouter</span></button>';
  h += '<button class="share" data-share aria-label="Partager"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7.5 7.5L12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></button></div>';
  if (it.title) h += '<div class="title" dir="rtl">' + esc(it.title[0]) + '<small dir="ltr">' + esc(it.title[1]) + '</small></div>';
  if (it.pre && !(it.qs && Q && it.qs.every(([s, a]) => Q[s] && Q[s][a - 1]))) h += '<p class="pre-ar" lang="ar">' + esc(it.pre) + '</p>';
  if (it.qs && Q && it.qs.every(([s, a]) => Q[s] && Q[s][a - 1])){
    let basm = "";
    const vv = it.qs.map(([s, a]) => {
      let t = Q[s][a - 1];
      if (a === 1 && s !== 1 && s !== 9){ const m = t.match(BASM_RE); if (m){ basm = m[1]; t = t.slice(m[0].length); } }
      return esc(t) + ' <span class="an">﴿' + an(a) + '﴾</span>';
    });
    const sep = ' <span class="an sep">۝</span> ';
    const lead = (it.pre ? esc(it.pre) + sep : '') + (basm ? esc(basm) + sep : '');
    h += '<p class="ar quran" lang="ar">' + lead + vv.join(' ') + '</p>';
  }
  else h += '<p class="ar" lang="ar">' + esc(it.ar) + '</p>';
  { const bm = it.tr.match(/^(Bismi-llâhi-r-rahmâni-r-rahîm\.)\s+/); h += '<p class="tr">' + (bm ? esc(bm[1]) + '<br>' + esc(it.tr.slice(bm[0].length)) : esc(it.tr)) + '</p>'; }
  h += '<p class="fr">' + esc(it.fr) + '</p>';
  if (it.v) h += '<div class="virtue"><span class="virtue-h">Mérite</span><p class="va" lang="ar">' + esc(it.v) + '</p><p class="vf">' + esc(it.vf) + '</p></div>';
  if (it.src) h += '<div class="src"><span class="a">' + (it.q ? '' : 'رواه ') + esc(it.src[0]) + '</span><span class="l">' + (it.q ? '' : 'Rapporté par ') + esc(it.src[1]) + '</span></div>';
  return h + '</article>';
}

export function streakUpdate(){
  const s = store.get("wirdi-streak", {last: null, count: 0, best: 0});
  const t = today(); if (s.last === t) return s;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const ys = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
  s.count = s.last === ys ? s.count + 1 : 1; s.last = t; s.best = Math.max(s.best || 0, s.count);
  store.set("wirdi-streak", s); return s;
}
export function confetti(){
  const box = document.createElement("div"); box.className = "confetti"; box.setAttribute("aria-hidden", "true");
  const cols = ["#E3B65E", "#1D5C4A", "#F2B36B", "#5FB592", "#9DB2E8"];
  for (let i = 0; i < 28; i++){ const p = document.createElement("i"); p.style.left = (Math.random() * 100) + "%"; p.style.background = cols[i % cols.length]; p.style.animationDelay = (Math.random() * .5) + "s"; p.style.transform = "rotate(" + (Math.random() * 360) + "deg)"; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 2600);
}
export function renderEnd(){
  const full = doneCount() === items().length;
  let st = null; if (full){ st = streakUpdate(); setTimeout(confetti, 50); }
  return '<div class="end' + (full ? ' full' : '') + '">' + (cur === "matin" ? SUN.replace(/36/g, "84") : MOON.replace(/34/g, "80"))
    + (st ? '<div class="streak"><b>' + st.count + '</b><span>' + (st.count > 1 ? "jours d’affilée" : "jour") + (st.count >= 3 ? ", mâ shâ'a-llâh !" : "") + '</span></div>' : '')
    + '<h2>' + SESS[cur].doneAr + '</h2>'
    + '<p>' + SESS[cur].doneFr + ' : ' + doneCount() + ' sur ' + items().length + '.</p>'
    + '<button class="btn" id="bHome">Retour à l\'accueil</button>'
    + '<button class="btn ghost" id="bReview">Revoir les invocations</button></div>';
}
export function setAutoChain(v){ autoChain = v; }

// Mise en route : appelée par app.js au démarrage, dans l’ordre d’origine
export function init(){
  player.preload = "none"; preloader.preload = "auto"; preloader.muted = true;
  player.addEventListener("error", onAudioErr);
  player.addEventListener("playing", () => { player.playbackRate = prefs.rate; if (pl.k !== null) pl.started = true; setAudioUI("playing"); });
  player.addEventListener("waiting", () => { if (!pl.started) setAudioUI("loading"); });
  player.addEventListener("ended", () => {
    if (pl.k === null) return;
    if (pl.ti < pl.tracks.length - 1) { pl.ti++; pl.alt = 0; loadTrack(); return; }
    setAudioUI("idle");
    if (prefs.auto && pl.k === curKey()) autoCount();
  });
  if ("mediaSession" in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({title: "Wirdî", artist: "Invocations du matin et du soir"}); } catch(e){} }
}
