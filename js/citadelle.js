// Wirdî · Citadelle du musulman
import { $, C, cur, esc, main, prefs, save, setCur, store } from "./base.js";
import { setAutoChain, stopAudio } from "./audio.js";
import { norm } from "./coran.js";
import { IOS_HAPTIC, advTimer, buzz, nav, render, setHapticTap, shareDua } from "./app.js";

// ---------- Citadelle du musulman (Hisn al-Muslim complet, chargé à la demande) ----------
export let HISN = null, hisnP = null;
export const hv = {mode: "list", c: 0, filter: ""};
export const hisnCounts = {};
export function loadHisn(){
  if (HISN) return Promise.resolve(HISN);
  if (!hisnP) hisnP = fetch("citadelle.json").then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => (HISN = d)).catch(e => { hisnP = null; throw e; });
  return hisnP;
}
export function openHisn(c){ nav(() => {
  clearTimeout(advTimer); setAutoChain(false); stopAudio(); save();
  setCur("hisn");
  if (c === undefined) hv.mode = "list"; else { hv.mode = "chap"; hv.c = c; store.set("wirdi-hisn-last", c); }
  render(); main.scrollTop = 0;
}); }
export function renderHisn(){
  if (!HISN){
    main.innerHTML = '<div class="qwrap"><p class="qmsg">Chargement de la Citadelle du musulman…</p></div>';
    loadHisn().then(() => { if (cur === "hisn") render(); }).catch(() => { if (cur === "hisn") main.innerHTML = '<div class="qwrap"><p class="qmsg">La Citadelle du musulman n’est pas disponible pour le moment. Vérifiez votre connexion puis réessayez.</p><button class="btn" id="hRetry">Réessayer</button></div>', $("hRetry").onclick = render; });
    return;
  }
  if (hv.mode === "chap") return renderHisnChap();
  if (hv.mode === "fav") return renderHisnFav();
  const last = store.get("wirdi-hisn-last", null);
  let h = '<div class="qwrap"><div class="sura-head"><span class="sh-ar" lang="ar">حِصْنُ الْمُسْلِمِ</span><span class="sh-fr">Sa‘îd ibn ‘Alî ibn Wahf Al-Qahtânî · ' + HISN.length + ' chapitres · ' + HISN.reduce((s, c) => s + c.d.length, 0) + ' invocations</span></div>';
  if (last !== null && HISN[last]) h += '<button class="qresume" data-c="' + last + '"><span class="qr-l"><small>Reprendre</small><b>' + (last + 1) + '. ' + esc(HISN[last].t[1]) + '</b></span></button>';
  const fs = favSummary();
  h += '<button class="qresume mark" id="hFav"><span class="qr-l"><small>Mes favoris</small><b>' + (fs || 'Touchez l’étoile d’un chapitre ou d’une invocation') + '</b></span>' + STAR(true) + '</button>';
  h += '<input class="qsearch" id="hSearch" type="search" placeholder="Rechercher (voyage, pluie, colère, numéro…)" value="' + esc(hv.filter) + '"><div class="qlist" id="hList"></div></div>';
  main.innerHTML = h;
  main.querySelectorAll(".qresume[data-c]").forEach(b => b.onclick = () => openHisn(+b.dataset.c));
  $("hFav").onclick = openHisnFav;
  const inp = $("hSearch"); inp.oninput = () => { hv.filter = inp.value; fillHisnList(); };
  fillHisnList();
}
export function fillHisnList(){
  const box = $("hList"); if (!box) return;
  const raw = hv.filter.trim(), f = norm(raw), num = /^\d+$/.test(raw) ? +raw : 0;
  let h = "";
  HISN.forEach((c, i) => {
    if (f && !(num && (num === i + 1 || c.d.some(x => x.k === num))) && !norm(c.t[1]).includes(f) && !norm(c.t[0]).includes(f) && !c.d.some(x => norm(x.fr).includes(f) || norm(x.ar).includes(f))) return;
    h += hisnRow(c, i);
  });
  box.innerHTML = h || '<p class="qmsg">Aucun chapitre trouvé.</p>';
  box.querySelectorAll(".qrow").forEach(b => b.onclick = () => openHisn(+b.dataset.c));
}
export const STAR = on => '<svg width="18" height="18" viewBox="0 0 24 24" fill="' + (on ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>';
export const hisnFav = () => store.get("wirdi-hisn-fav", []);
export function toggleHisnFav(k){
  const f = hisnFav(), i = f.indexOf(k);
  if (i < 0) f.unshift(k); else f.splice(i, 1);
  store.set("wirdi-hisn-fav", f);
  return i < 0;
}
// Chapitres favoris : indices de chapitre, du plus récent au plus ancien
export const hisnFavC = () => store.get("wirdi-hisn-favc", []);
export function toggleHisnFavC(i){
  const f = hisnFavC(), j = f.indexOf(i);
  if (j < 0) f.unshift(i); else f.splice(j, 1);
  store.set("wirdi-hisn-favc", f);
  return j < 0;
}
export const plural = (n, w) => n + " " + w + (n > 1 ? "s" : "");
export function favSummary(){
  const nc = HISN ? hisnFavC().filter(i => HISN[i]).length : 0, ni = HISN ? hisnFavItems().length : 0, p = [];
  if (nc) p.push(plural(nc, "chapitre"));
  if (ni) p.push(plural(ni, "invocation"));
  return p.join(" · ");
}
export function hisnRow(c, i){
  return '<button class="qrow" data-c="' + i + '"><span class="qn">' + (i + 1) + '</span><span class="qt"><b class="ht">' + esc(c.t[1]) + (hisnFavC().includes(i) ? ' <span class="qstar">' + STAR(true) + '</span>' : '') + '</b><small>' + (c.d.length > 1 ? c.d.length + ' invocations' : '1 invocation') + '</small></span><span class="qa ha" lang="ar">' + esc(c.t[0]) + '</span></button>';
}
export function hisnCard(x, ci){
  const done = hisnCounts[x.k] || 0, fav = hisnFav().includes(x.k);
  let h = '<article class="card" data-card="' + x.k + '"><div class="meta' + (x.n ? ' hcm' : '') + '"><span class="num">' + x.k + '</span>';
  if (x.n){
    const d = Math.min(done, x.n), left = x.n - d;
    h += '<span class="hcz"><button class="counter hc' + (left ? '' : ' done') + '" data-k="' + x.k + '" data-n="' + x.n + '" aria-label="' + (left ? 'Compter, ' + left + ' restant' : 'Terminé') + '"><svg viewBox="0 0 112 112" width="64" height="64"><circle class="ring-bg" cx="56" cy="56" r="52" fill="none" stroke-width="8"/><circle class="ring" cx="56" cy="56" r="52" fill="none" stroke-width="8" stroke-linecap="round" style="stroke-dasharray:' + C + ';stroke-dashoffset:' + C * (1 - d / x.n) + '"/></svg><span class="face"><span class="big">' + (left ? left : '✓') + '</span><span class="sm">' + (left ? 'sur ' + x.n : 'fini') + '</span></span></button>' + (IOS_HAPTIC ? '<input type="checkbox" switch class="hapt" tabindex="-1" aria-hidden="true"' + (prefs.vib ? '' : ' hidden') + '>' : '') + '</span>';
    h += '<button class="hreset"' + (d ? '' : ' hidden') + ' data-k="' + x.k + '" aria-label="Recommencer le comptage">↺</button>';
  }
  h += '<button class="fav' + (fav ? ' on' : '') + '" data-fav="' + x.k + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Retirer des favoris' : 'Ajouter aux favoris') + '">' + STAR(fav) + '</button>';
  h += '<button class="share" data-share="' + x.k + '" data-c="' + ci + '" aria-label="Partager"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7.5 7.5L12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></button></div>';
  x.ar.split("\n").forEach(p => { h += '<p class="ar" lang="ar">' + esc(p) + '</p>'; });
  if (x.tr) h += '<p class="tr">' + esc(x.tr) + '</p>';
  x.fr.split("\n").forEach(p => { h += '<p class="fr">' + esc(p) + '</p>'; });
  if (x.src) h += '<div class="src"><span class="l">' + esc(x.src) + '</span></div>';
  return h + '</article>';
}
export function bindHisnCards(onUnfav){
  main.querySelectorAll("[data-share]").forEach(b => b.onclick = () => { const c = HISN[+b.dataset.c], x = c.d.find(y => y.k === +b.dataset.share); if (x) shareDua({title: c.t, ar: x.ar, tr: x.tr, fr: x.fr, src: x.src}); });
  main.querySelectorAll("[data-fav]").forEach(b => b.onclick = () => {
    const on = toggleHisnFav(+b.dataset.fav);
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "Retirer des favoris" : "Ajouter aux favoris"); b.innerHTML = STAR(on);
    buzz(on);
    if (!on && onUnfav) onUnfav(b);
  });
  main.querySelectorAll(".hcm").forEach(box => {
    const b = box.querySelector(".counter"), sw = box.querySelector(".hapt"), rs = box.querySelector(".hreset"), k = +b.dataset.k, n = +b.dataset.n;
    const paint = () => {
      const d = Math.min(hisnCounts[k] || 0, n), left = n - d;
      b.querySelector(".ring").style.strokeDashoffset = C * (1 - d / n);
      b.querySelector(".big").textContent = left ? left : "✓";
      b.querySelector(".sm").textContent = left ? "sur " + n : "fini";
      b.classList.toggle("done", !left); b.setAttribute("aria-label", left ? "Compter, " + left + " restant" : "Terminé");
      rs.hidden = !d;
    };
    const count = () => {
      const d = hisnCounts[k] || 0; if (d >= n) return;
      hisnCounts[k] = d + 1; paint(); buzz(d + 1 >= n);
      if (d + 1 >= n) setTimeout(() => hisnNext(b.closest(".card")), 700);
      b.classList.remove("pulse"); void b.offsetWidth; b.classList.add("pulse");
      const rp = document.createElement("span"); rp.className = "ripple"; b.appendChild(rp); setTimeout(() => rp.remove(), 650);
    };
    b.onclick = count;
    // iOS : le vrai toucher sur l'interrupteur invisible déclenche le retour haptique
    if (sw) sw.addEventListener("click", () => { setHapticTap(true); count(); setHapticTap(false); });
    rs.onclick = () => { hisnCounts[k] = 0; paint(); };
  });
}
// Compteur terminé : on fait défiler jusqu'à l'invocation suivante (ou aux boutons de chapitre)
export function hisnNext(card){
  if (!card || !card.isConnected) return;
  let nx = card.nextElementSibling;
  while (nx && !nx.classList.contains("card") && !nx.classList.contains("qnav")) nx = nx.nextElementSibling;
  if (!nx) return;
  const top = main.scrollTop + nx.getBoundingClientRect().top - main.getBoundingClientRect().top - 8;
  main.scrollTo({top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
}
export function renderHisnChap(){
  const i = hv.c, c = HISN[i];
  let h = '<div class="qread"><div class="sura-head small"><span class="sh-ar" lang="ar">' + esc(c.t[0]) + '</span><span class="sh-fr">' + (i + 1) + '. ' + esc(c.t[1]) + '</span></div>';
  h += favCBtn(i);
  c.d.forEach(x => { h += hisnCard(x, i); });
  h += '<div class="qnav">' + (i > 0 ? '<button class="btn ghost" data-c="' + (i - 1) + '">‹ Précédent</button>' : '<span></span>') + (i < HISN.length - 1 ? '<button class="btn" data-c="' + (i + 1) + '">Suivant ›</button>' : '<span></span>') + '</div></div>';
  main.innerHTML = h;
  main.querySelectorAll(".qnav [data-c]").forEach(b => b.onclick = () => openHisn(+b.dataset.c));
  bindFavC();
  bindHisnCards();
}
export function favCBtn(i){
  const on = hisnFavC().includes(i);
  return '<button class="favc' + (on ? ' on' : '') + '" data-favc="' + i + '" aria-pressed="' + on + '">' + STAR(on) + '<span>' + (on ? 'Chapitre dans mes favoris' : 'Ajouter le chapitre aux favoris') + '</span></button>';
}
export function bindFavC(){
  main.querySelectorAll("[data-favc]").forEach(b => b.onclick = () => {
    const on = toggleHisnFavC(+b.dataset.favc);
    b.outerHTML = favCBtn(+b.dataset.favc); bindFavC(); buzz(on);
  });
}
// Favoris : invocations repérées par leur numéro (k), du plus récent au plus ancien
export function hisnFavItems(){
  const at = {};
  HISN.forEach((c, ci) => c.d.forEach(x => { at[x.k] = [x, ci]; }));
  return hisnFav().filter(k => at[k]).map(k => at[k]);
}
export function openHisnFav(){
  clearTimeout(advTimer); setAutoChain(false); stopAudio();
  setCur("hisn"); hv.mode = "fav";
  render(); main.scrollTop = 0;
}
export function renderHisnFav(){
  const items = hisnFavItems(), chaps = hisnFavC().filter(i => HISN[i]);
  let h = '<div class="qread"><div class="sura-head small"><span class="sh-ar" lang="ar">الْمُفَضَّلَةُ</span><span class="sh-fr">Mes favoris' + (favSummary() ? ' · ' + favSummary() : '') + '</span></div>';
  if (!items.length && !chaps.length) h += '<p class="qmsg">Aucun favori pour le moment. Touchez l’étoile ' + STAR(false) + ' en haut d’un chapitre ou sur une invocation pour la retrouver ici.</p>';
  if (chaps.length) h += '<h3 class="favh">Chapitres</h3><div class="qlist favcl">' + chaps.map(i => hisnRow(HISN[i], i)).join("") + '</div>';
  if (items.length) h += '<h3 class="favh">Invocations</h3>';
  items.forEach(([x, ci]) => { h += '<button class="favchap" data-c="' + ci + '">' + (ci + 1) + '. ' + esc(HISN[ci].t[1]) + ' ›</button>' + hisnCard(x, ci); });
  main.innerHTML = h + '</div>';
  main.querySelectorAll(".favchap, .favcl .qrow").forEach(b => b.onclick = () => openHisn(+b.dataset.c));
  bindHisnCards(b => {
    const card = b.closest(".card"), lab = card.previousElementSibling;
    card.remove(); if (lab && lab.classList.contains("favchap")) lab.remove();
    if (!main.querySelector(".card")){ const y = main.scrollTop; renderHisnFav(); main.scrollTop = y; return; }
    const sf = main.querySelector(".sura-head .sh-fr");
    if (sf) sf.textContent = "Mes favoris · " + favSummary();
  });
}
