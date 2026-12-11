// Wirdî · Rendu, compteur, feuilles, démarrage
import { $, C, SESS, applyPrefs, cur, doneCount, doneOf, esc, idx, isDone, items, loadProg, main, prefs, prog, progs, renderHome, save, savePrefs, setCur, setIdx, store, today } from "./base.js";
import { hv, renderHisn } from "./citadelle.js";
import { autoChain, curKey, paintPlay, pl, player, renderCard, renderEnd, setAutoChain, startAudio, stopAudio, toggleAudio, tracksOf } from "./audio.js";
import { loadQuran, qToast, qv, renderQuran } from "./coran.js";
import { lpReset, lv, openLearn, renderLearn } from "./apprendre.js";
import { META, closeSignets, openMushaf, openPage, pageCount, qpUI } from "./coran-pages.js";
import { openPray, pv, renderPray, setMode, stopCompass } from "./priere.js";
import { init as init_base } from "./base.js";
import { init as init_audio } from "./audio.js";
import { init as init_coran } from "./coran.js";
import { init as init_apprendre } from "./apprendre.js";
import { init as init_coran_pages } from "./coran-pages.js";

// View Transitions : fondu entre deux écrans (iOS 18+, Chrome). Sans l'API ou avec « réduire les animations », changement immédiat.
// L'API appelle la mise à jour après la capture de l'ancien écran : on ne l'utilise donc qu'autour des navigations complètes.
export let inNav = false;
export const VT_OK = typeof document.startViewTransition === "function";
export function nav(fn){
  if (inNav || !VT_OK || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return fn();
  document.startViewTransition(() => { inNav = true; try { fn(); } finally { inNav = false; } });
}

export function render(){
  setMode();
  if (typeof qpUI === "function") setTimeout(qpUI, 0);
  if (cur === null){ renderHome(); main.scrollTop = 0; return; }
  if (cur === "coran"){ renderQuran(); return; }
  if (cur === "learn"){ renderLearn(); return; }
  if (cur === "pray"){ renderPray(); return; }
  if (cur === "hisn"){ renderHisn(); return; }
  const list = items(), n = doneCount();
  $("barFill").style.width = (100 * n / list.length) + "%";
  $("progTxt").textContent = (Math.min(idx, list.length - 1) + 1) + " / " + list.length;
  if (idx >= list.length){
    main.innerHTML = renderEnd();
    $("bHome").onclick = goHome;
    $("bReview").onclick = () => go(0);
    $("counter").style.visibility = "hidden"; { const h = document.querySelector(".hapt"); if (h) h.style.visibility = "hidden"; }
    $("hint").textContent = "";
    $("bPrev").disabled = false; $("bNext").disabled = true;
    return;
  }
  $("counter").style.visibility = "visible"; { const h = document.querySelector(".hapt"); if (h) h.style.visibility = "visible"; }
  main.innerHTML = renderCard(idx);
  if (cardDir){ const c = main.querySelector(".card"); if (c) c.classList.add(cardDir > 0 ? "in-next" : "in-prev"); cardDir = 0; }
  main.scrollTop = 0;
  const bp = $("bPlay");
  if (bp) { paintPlay(bp, pl.k === curKey() ? pl.state : "idle"); bp.onclick = toggleAudio; }
  { const sb = main.querySelector("[data-share]"); if (sb) sb.onclick = () => { const it = list[idx]; shareDua({title: it.title, ar: (it.pre ? it.pre + " " : "") + it.ar, tr: it.tr, fr: it.fr, src: it.src}); }; }
  updateCounter();
  $("bPrev").disabled = idx === 0;
  $("bNext").disabled = false;
}

export function updateCounter(){
  const it = items()[idx], d = doneOf(idx), left = Math.max(0, it.n - d);
  $("ring").style.strokeDasharray = C;
  $("ring").style.strokeDashoffset = C * (1 - Math.min(d, it.n) / it.n);
  $("counter").classList.toggle("done", left === 0);
  if (left === 0){ $("cBig").textContent = "✓"; $("cSm").textContent = "terminé"; }
  else if (it.n === 1){ $("cBig").textContent = "✓"; $("cSm").textContent = "valider"; }
  else { $("cBig").textContent = left; $("cSm").textContent = "restant" + (left > 1 ? "s" : ""); }
  $("hint").textContent = left === 0 ? "Glissez ou touchez la flèche pour continuer" : (it.n === 1 ? "Touchez le bouton une fois récité" : "Touchez à chaque répétition, ou maintenez 4 s pour tout valider");
  $("counter").setAttribute("aria-label", left === 0 ? "Terminé" : "Compter, " + left + " restant");
}

export let advTimer = null, hapticTap = false;
// Retour au comptage : vibration (Android), haptique iOS 18+ (interrupteur natif), son optionnel
export function iosHaptic(){
  try {
    const label = document.createElement("label");
    label.setAttribute("aria-hidden", "true");
    label.style.display = "none";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    label.appendChild(input);
    document.head.appendChild(label);
    label.click();
    document.head.removeChild(label);
  } catch(e){}
}
export let actx = null;
export function tick(strong){
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = "sine"; o.frequency.value = strong ? 660 : 880;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (strong ? 0.25 : 0.08));
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.3);
  } catch(e){}
}
export function buzz(strong){
  if (prefs.snd) tick(strong);
  if (!prefs.vib) return;
  if (typeof navigator.vibrate === "function"){ try { if (navigator.vibrate(strong ? [40, 70, 40] : 25)) return; } catch(e){} }
  if (hapticTap) return; // le toucher sur l'interrupteur a déjà fait vibrer
  iosHaptic();
  if (strong) setTimeout(iosHaptic, 150);
}

export function tap(){
  if (cur === null || cur === "coran" || cur === "learn" || cur === "pray" || cur === "hisn" || idx >= items().length) return;
  const it = items()[idx];
  if (doneOf(idx) >= it.n){ go(idx + 1); return; }
  prog().counts[idx] = doneOf(idx) + 1;
  { const cb = $("counter"); cb.classList.remove("pulse"); void cb.offsetWidth; cb.classList.add("pulse");
    const rp = document.createElement("span"); rp.className = "ripple"; cb.appendChild(rp); setTimeout(() => rp.remove(), 650); }
  buzz(prog().counts[idx] >= it.n);
  save(); updateCounter();
  const n = doneCount();
  $("barFill").style.width = (100 * n / items().length) + "%";
  $("progTxt").textContent = (idx + 1) + " / " + items().length;
  if (prog().counts[idx] >= it.n){
    clearTimeout(advTimer);
    const at = idx, k = cur;
    advTimer = setTimeout(() => { if (idx === at && cur === k) go(idx + 1); }, 700);
  }
}

export let cardDir = 0;
export function go(i){
  if (cur === null || cur === "coran" || cur === "learn" || cur === "pray" || cur === "hisn") return;
  cardDir = Math.sign(i - idx);
  clearTimeout(advTimer);
  const chain = autoChain && prefs.auto; setAutoChain(false);
  stopAudio();
  setIdx(Math.max(0, Math.min(items().length, i)));
  save(); render();
  if (chain && idx < items().length && tracksOf(items()[idx]) && doneOf(idx) < items()[idx].n) startAudio();
}
export function openSession(k){ nav(() => {
  setCur(k); loadProg(k);
  setIdx(Math.min(prog().idx || 0, items().length));
  if (idx >= items().length && doneCount() < items().length) setIdx(0);
  render();
}); }
export function goHome(){ nav(() => { clearTimeout(advTimer); setAutoChain(false); stopAudio(); save(); setCur(null); render(); }); }
// iOS : Safari n'accepte plus le clic simulé de iosHaptic() (le retour haptique exige un vrai toucher sur un interrupteur).
// On pose donc un interrupteur invisible sur le bouton de comptage : le toucher de l'utilisateur le bascule et iOS vibre.
export const IOS_HAPTIC = typeof navigator.vibrate !== "function" && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
// Appui long (4 s) sur le compteur : valide toutes les répétitions d'un coup (pour qui compte sur ses doigts).
// L'anneau doré se remplit pendant l'appui ; relâcher ou glisser avant la fin annule.
export const HOLD_DELAY = 350, HOLD_MS = 4000;
export let hold = null, holdSkipClick = 0;
export function holdable(){
  if (cur === null || cur === "coran" || cur === "learn" || cur === "pray" || cur === "hisn" || idx >= items().length) return false;
  const it = items()[idx]; return it.n > 1 && doneOf(idx) < it.n;
}
export function holdPaint(f){ const r = $("holdRing"); r.style.strokeDasharray = C; r.style.strokeDashoffset = C * (1 - f); }
export function holdStop(){
  if (!hold) return;
  cancelAnimationFrame(hold.raf); hold = null;
  // appui long abandonné : le relâchement ne doit pas compter une répétition
  if ($("counter").classList.contains("holding")) holdSkipClick = Date.now();
  $("counter").classList.remove("holding"); holdPaint(0);
  if (holdable()) updateCounter();
}
export function holdStart(e){
  if (hold || !holdable() || (e.pointerType === "mouse" && e.button !== 0)) return;
  hold = { x: e.clientX, y: e.clientY, t0: performance.now(), at: idx, k: cur, raf: 0 };
  const step = now => {
    if (!hold) return;
    if (hold.at !== idx || hold.k !== cur){ holdStop(); return; }
    const el = now - hold.t0;
    if (el >= HOLD_DELAY){
      const cb = $("counter");
      if (!cb.classList.contains("holding")){ cb.classList.add("holding"); $("hint").textContent = "Maintenez pour tout valider…"; }
      holdPaint(Math.min(1, (el - HOLD_DELAY) / (HOLD_MS - HOLD_DELAY)));
    }
    if (el >= HOLD_MS){ holdStop(); holdSkipClick = Date.now(); holdFinish(); return; }
    hold.raf = requestAnimationFrame(step);
  };
  hold.raf = requestAnimationFrame(step);
}
export function holdFinish(){
  const it = items()[idx];
  prog().counts[idx] = it.n;
  { const cb = $("counter"); cb.classList.remove("pulse"); void cb.offsetWidth; cb.classList.add("pulse"); }
  buzz(true);
  save(); updateCounter();
  $("barFill").style.width = (100 * doneCount() / items().length) + "%";
  clearTimeout(advTimer);
  const at = idx, k = cur;
  advTimer = setTimeout(() => { if (idx === at && cur === k) go(idx + 1); }, 900);
}
export function syncHaptic(){ if (IOS_HAPTIC) document.querySelectorAll(".hapt").forEach(h => { h.hidden = !prefs.vib; }); }
export function backAction(){ nav(backNow); }
export function backNow(){
  if (cur === "coran" && (qv.mode === "read" || qv.mode === "page" || qv.mode === "verse" || qv.mode === "mushaf")){ closeSignets(); lpReset(); stopAudio(); qv.mode = "list"; render(); main.scrollTop = 0; }
  else if (cur === "pray" && pv.mode !== "home"){ stopCompass(); openPray("home"); }
  else if (cur === "hisn" && hv.mode !== "list"){ hv.mode = "list"; render(); main.scrollTop = 0; }
  else if (cur === "learn" && lv.mode !== "home"){ const back = lv.mode === "letter" ? "alpha" : "home"; openLearn(back); }
  else goHome();
}
export function setTab(t){ nav(() => setTabNow(t)); }
export function setTabNow(t){
  clearTimeout(advTimer); setAutoChain(false); stopAudio(); lpReset(); closeSignets(); if (typeof stopCompass === "function") stopCompass();
  if (t === "adhkar"){ save(); setCur(null); }
  else if (t === "coran"){ setCur("coran"); qv.mode = "list"; }
  else if (t === "apprendre"){ setCur("learn"); lv.mode = "home"; }
  else if (t === "priere"){ setCur("pray"); pv.mode = "home"; pv.day = 0; }
  render(); main.scrollTop = 0;
}

export let sx = null, sy = null, sTop = false, sBot = false;

// Feuilles (Sommaire, Réglages) : <dialog> natif, focus retenu dans la feuille, Échap et toucher hors de la feuille pour fermer
export function openSheet(id){
  closeSheets();
  const d = $(id);
  document.body.classList.add("open");
  if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  d.classList.add("show");
}
export function closeSheets(){
  document.body.classList.remove("open");
  document.querySelectorAll(".sheet").forEach(d => { d.classList.remove("show"); if (d.open){ if (typeof d.close === "function") d.close(); else d.removeAttribute("open"); } });
}
export const PLAY_URL = "https://play.google.com/store/apps/details?id=com.alatec.wirdi", SITE_URL = "https://wirdi.alatec.fr";
// Partage d'une invocation : arabe, translittération, traduction, source et lien vers Wirdî
export async function shareDua(d){
  const src = Array.isArray(d.src) ? d.src[1] : d.src;
  const head = d.title ? (Array.isArray(d.title) ? d.title[1] + " · " + d.title[0] : d.title) : "";
  const text = [head, d.ar, d.tr, d.fr ? "« " + d.fr + " »" : "", src ? "(" + src + ")" : "", "Partagé depuis Wirdî · " + SITE_URL].filter(Boolean).join("\n\n");
  if (navigator.share){ try { await navigator.share({ title: "Wirdî", text }); return; } catch (e){ if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(text); qToast("Invocation copiée, collez-la pour la partager"); }
  catch (e){ qToast("Partage indisponible sur cet appareil"); }
}

// ---------- Démarrage (dans l’ordre d’origine) ----------
init_base();
init_audio();
init_coran();
init_apprendre();
init_coran_pages();


$("counter").addEventListener("click", tap);
if (IOS_HAPTIC){
  const cb = $("counter"), wrap = document.createElement("span"), sw = document.createElement("input");
  wrap.className = "hwrap"; cb.parentNode.insertBefore(wrap, cb); wrap.appendChild(cb);
  sw.type = "checkbox"; sw.setAttribute("switch", ""); sw.className = "hapt"; sw.tabIndex = -1; sw.setAttribute("aria-hidden", "true");
  sw.addEventListener("click", () => { hapticTap = true; tap(); hapticTap = false; });
  wrap.appendChild(sw);
}
{
  const zone = IOS_HAPTIC ? document.querySelector(".hwrap") : $("counter");
  zone.addEventListener("pointerdown", holdStart);
  zone.addEventListener("pointermove", e => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 12) holdStop(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => zone.addEventListener(ev, holdStop));
  zone.addEventListener("contextmenu", e => e.preventDefault());
  // Le relâchement après un appui long déclenche un clic : on l'ignore pour ne pas compter ni passer à la suite
  zone.addEventListener("click", e => { if (Date.now() - holdSkipClick < 800){ holdSkipClick = 0; e.stopPropagation(); } }, true);
}
syncHaptic();
$("bNext").addEventListener("click", () => go(idx + 1));
$("bPrev").addEventListener("click", () => go(idx - 1));
document.querySelectorAll(".tabbar [data-tab]").forEach(b => b.onclick = () => b.dataset.tab === "reglages" ? $("bSet").click() : setTab(b.dataset.tab));
$("bBack").addEventListener("click", backAction);
main.addEventListener("touchstart", e => {
  sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  // Le glissé vertical ne tourne la page que s'il commence déjà en haut / en bas : un défilement normal ne change jamais de page
  sTop = main.scrollTop <= 2; sBot = main.scrollTop + main.clientHeight >= main.scrollHeight - 2;
}, {passive:true});
main.addEventListener("touchend", e => {
  if (sx !== null && cur === "coran" && (qv.mode === "page" || qv.mode === "mushaf") && META){
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    let step = 0;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) step = dx > 0 ? 1 : -1;
    else if (Math.abs(dy) > 80 && Math.abs(dy) > Math.abs(dx) * 1.8){ if (dy < 0 && sBot) step = 1; else if (dy > 0 && sTop) step = -1; if (step) qv.vert = true; }
    const np = qv.p + step;
    if (step && np >= 1 && np <= pageCount()) (qv.mode === "mushaf" ? openMushaf : openPage)(np);
    qv.vert = false; sx = sy = null; return;
  }
  if (sx === null || cur === null || cur === "coran" || cur === "learn" || cur === "pray" || cur === "hisn") { sx = sy = null; return; }
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(idx + (dx < 0 ? 1 : -1));
  sx = sy = null;
}, {passive:true});
document.addEventListener("keydown", e => {
  if (document.body.classList.contains("open")) { if (e.key === "Escape") closeSheets(); return; }
  if (cur === null) return;
  if (cur === "coran" || cur === "learn" || cur === "pray" || cur === "hisn"){ if (e.key === "Escape"){ if ($("sigOv")) closeSignets(); else backAction(); } return; }
  if (e.key === "ArrowRight") go(idx + 1);
  else if (e.key === "ArrowLeft") go(idx - 1);
  else if (e.key === "Escape") goHome();
});
document.querySelectorAll(".sheet").forEach(d => {
  d.addEventListener("cancel", e => { e.preventDefault(); closeSheets(); });
  d.addEventListener("click", e => { if (e.target === d) closeSheets(); });
});
document.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheets);

$("bList").onclick = () => {
  if (cur === null || cur === "coran" || cur === "learn" || cur === "pray" || cur === "hisn") return;
  let h = "";
  items().forEach((it, i) => {
    const label = it.title ? it.title[0] : it.ar;
    const cnt = it.n > 1 ? Math.min(doneOf(i), it.n) + "/" + it.n : (isDone(i) ? "✓" : "");
    h += '<button class="row' + (isDone(i) ? " ok" : "") + (i === idx ? " cur" : "") + '" data-i="' + i + '"><span class="n">' + (i + 1) + '</span><span class="t">' + esc(label) + '</span><span class="c">' + cnt + '</span></button>';
  });
  $("listBody").innerHTML = h;
  $("listBody").querySelectorAll(".row").forEach(r => r.onclick = () => { closeSheets(); go(+r.dataset.i); });
  openSheet("sheetList");
};
$("bSet").onclick = () => {
  $("bReset").textContent = cur && cur !== "coran" && cur !== "learn" && cur !== "pray" ? "Recommencer" : "Tout recommencer";
  openSheet("sheetSet");
};
$("bShare").onclick = async () => {
  const text = "Wirdî · وِرْدِي : adhkâr du matin et du soir, Coran et horaires de prière.\nAndroid (Play Store) : " + PLAY_URL + "\niPhone et navigateur : " + SITE_URL;
  if (navigator.share){ try { await navigator.share({ title: "Wirdî", text }); return; } catch (e){ if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(text); qToast("Lien copié, collez-le pour le partager"); }
  catch (e){ window.open(PLAY_URL, "_blank", "noopener"); }
};
$("swTr").onclick = () => { prefs.tr = !prefs.tr; savePrefs(); applyPrefs(); };
$("swFr").onclick = () => { prefs.fr = !prefs.fr; savePrefs(); applyPrefs(); };
$("swVib").onclick = () => { prefs.vib = !prefs.vib; savePrefs(); applyPrefs(); syncHaptic(); if (prefs.vib) buzz(false); };
$("swAuto").onclick = () => { prefs.auto = !prefs.auto; savePrefs(); applyPrefs(); };
document.querySelectorAll("[data-theme-set]").forEach(b => b.onclick = () => { prefs.theme = b.dataset.themeSet; savePrefs(); applyPrefs(); });
document.querySelectorAll("[data-rate]").forEach(b => b.onclick = () => { prefs.rate = +b.dataset.rate; player.playbackRate = prefs.rate; savePrefs(); applyPrefs(); });
$("swSnd").onclick = () => { prefs.snd = !prefs.snd; savePrefs(); applyPrefs(); if (prefs.snd) tick(false); };
$("sMinus").onclick = () => { prefs.scale = Math.max(0.8, +(prefs.scale - 0.1).toFixed(2)); savePrefs(); applyPrefs(); };
$("sPlus").onclick = () => { prefs.scale = Math.min(1.6, +(prefs.scale + 0.1).toFixed(2)); savePrefs(); applyPrefs(); };
$("bReset").onclick = () => {
  for (const k of (cur && cur !== "coran" && cur !== "learn" && cur !== "pray" ? [cur] : ["matin", "soir"])){ progs[k] = {day: today(), counts: {}, idx: 0}; store.set("wirdi-p2-" + k, progs[k]); }
  setIdx(0); closeSheets(); render();
};

document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  let changed = false;
  for (const k of ["matin", "soir"]) if (progs[k].day !== today()){ loadProg(k); changed = true; }
  if (changed){ if (cur) setIdx(0); render(); }
});

applyPrefs();
// Raccourcis de l'icône (manifest « shortcuts ») : ?ouvrir=matin|soir|citadelle|coran|priere
{
  const o = new URLSearchParams(location.search).get("ouvrir");
  if (o){
    history.replaceState(null, "", location.pathname);
    if (o === "matin" || o === "soir"){ setCur(o); loadProg(o); setIdx(Math.min(prog().idx || 0, items().length)); if (idx >= items().length && doneCount() < items().length) setIdx(0); }
    else if (o === "citadelle"){ setCur("hisn"); hv.mode = "list"; }
    else if (o === "coran"){ setCur("coran"); qv.mode = "list"; }
    else if (o === "priere"){ setCur("pray"); pv.mode = "home"; }
  }
}
render();
setTimeout(() => { const sp = $("splash"); if (sp){ sp.classList.add("hide"); setTimeout(() => sp.remove(), 500); } }, 650);
setTimeout(() => { loadQuran().then(() => { if (cur && SESS[cur] && idx < items().length && items()[idx].qs) render(); }).catch(() => {}); }, 400);
if ("serviceWorker" in navigator && location.protocol === "https:" && !/claude\.ai|claudeusercontent/.test(location.hostname)) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then(reg => {
      const check = () => reg.update().catch(() => {});
      document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
      setInterval(check, 30 * 60 * 1000);
    }).catch(() => {});
    let reloaded = false;
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloaded) return;
      reloaded = true; location.reload();
    });
  });
}
export function setHapticTap(v){ hapticTap = v; }
