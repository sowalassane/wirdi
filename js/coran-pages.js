// Wirdî · Coran : pages, mushaf, versets, écoute
import { $, an, app, cur, esc, main, prefs, savePrefs, store } from "./base.js";
import { player, stopAudio } from "./audio.js";
import { BASM_RE, JUZ, Q, arHtml, basmSplit, bindTjBar, tjBar, SURA_AR, SURA_TR, juzOf, openSura, qLast, qMark, qToast, qv } from "./coran.js";
import { lpReset } from "./apprendre.js";
import { render } from "./app.js";

// ---------- Coran par page (métadonnées Tanzil : quran-data.js) ----------
export let META = null, metaLoading = null;
export function loadMeta(){
  if (META) return Promise.resolve(META);
  if (window.QuranData && window.QuranData.Page){ META = window.QuranData; return Promise.resolve(META); }
  if (metaLoading) return metaLoading;
  metaLoading = new Promise((res, rej) => {
    const sc = document.createElement("script");
    sc.src = "quran-data.js";
    sc.onload = () => { if (window.QuranData && window.QuranData.Page){ META = window.QuranData; res(META); } else { metaLoading = null; rej(new Error("format")); } };
    sc.onerror = () => { metaLoading = null; rej(new Error("absent")); };
    document.head.appendChild(sc);
  });
  return metaLoading;
}
export function pageCount(){ let n = 0; for (let p = 1; p < META.Page.length; p++){ const x = META.Page[p]; if (x && x[0] >= 1 && x[0] <= 114) n = p; } return n; }
export function pageOf(s, a){
  let r = 1;
  for (let p = 1; p < META.Page.length; p++){ const x = META.Page[p]; if (!x || !x.length || x[0] > 114) break; if (x[0] < s || (x[0] === s && x[1] <= a)) r = p; else break; }
  return r;
}
export function pageRange(p){
  const st = META.Page[p], nx = META.Page[p + 1];
  const out = []; let s = st[0], a = st[1];
  while (s <= 114){
    if (nx && nx.length && nx[0] <= 114 && (s > nx[0] || (s === nx[0] && a >= nx[1]))) break;
    out.push([s, a]);
    a++; if (a > Q[s].length){ s++; a = 1; }
  }
  return out;
}
export function openPage(p, target){
  const np = Math.max(1, Math.min(pageCount(), p));
  qv.dir = qv.mode === "page" && qv.p ? Math.sign(np - qv.p) : 0;
  qv.mode = "page"; qv.p = np; qv.target = target || null;
  render(); main.scrollTop = 0;
  if (target){
    const el = main.querySelector('.aya[data-s="' + target.s + '"][data-a="' + target.a + '"]');
    if (el && target.a > 1){ requestAnimationFrame(() => { main.scrollTop = Math.max(0, el.offsetTop - main.offsetTop - 60); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600); }); }
  }
}
export function renderPagesTab(box){
  box.innerHTML = '<p class="qmsg">Chargement…</p>';
  loadMeta().then(() => {
    const N = pageCount();
    let h = '<div class="pgo"><input id="pgIn" type="number" inputmode="numeric" min="1" max="' + N + '" placeholder="Numéro de page (1 à ' + N + ')"><button class="btn" id="pgGo">Ouvrir</button></div>';
    JUZ.forEach((x, i) => { const p = pageOf(x[0], x[1]); h += '<button class="qrow" data-p="' + p + '"><span class="qn">' + (i + 1) + '</span><span class="qt"><b>Page ' + p + '</b><small>Début du juz’ ' + (i + 1) + ' · ' + esc(SURA_TR[x[0] - 1]) + '</small></span><span class="qa" lang="ar">الجزء ' + an(i + 1) + '</span></button>'; });
    box.innerHTML = h;
    box.querySelectorAll("[data-p]").forEach(b => b.onclick = () => openPage(+b.dataset.p));
    const go = () => { const v = +$("pgIn").value; if (v >= 1 && v <= N) openPage(v); else qToast("Entrez un numéro entre 1 et " + N); };
    $("pgGo").onclick = go; $("pgIn").onkeydown = e => { if (e.key === "Enter") go(); };
  }).catch(() => {
    box.innerHTML = '<div class="qmsg"><b>Le découpage par page n’est pas encore disponible.</b><br>Pour l’administrateur : ajoutez le fichier <code>quran-data.js</code> (métadonnées Tanzil) à la racine du site.</div>';
  });
}
export function renderPage(){
  if (!META){ loadMeta().then(render).catch(() => { qv.mode = "list"; render(); }); main.innerHTML = '<div class="qwrap"><p class="qmsg">Chargement…</p></div>'; return; }
  const p = qv.p, N = pageCount(), R = pageRange(p), mark = qMark();
  let h = modeBar() + tjBar() + '<div class="qread' + slideCls() + '">';
  h += '<div class="pg-top"><span>' + esc(SURA_TR[R[0][0] - 1]) + '</span><span>Juz’ ' + juzOf(R[0][0], R[0][1]) + '</span></div>';
  let body = "";
  const flush = () => { if (body){ h += '<div class="mushaf" lang="ar" dir="rtl">' + body + '</div>'; body = ""; } };
  R.forEach(([s, a]) => {
    let from = 0;
    if (a === 1){
      flush();
      h += '<div class="sura-head small"><span class="sh-ar" lang="ar">سُورَةُ ' + SURA_AR[s - 1] + '</span></div>';
      const B = basmSplit(s, 1); if (B){ h += '<p class="basmala" lang="ar">' + B[0] + '</p>'; from = B[1]; }
    }
    const isMark = mark && mark.s === s && mark.a === a;
    body += '<span class="aya' + (isMark ? " marked" : "") + '" data-s="' + s + '" data-a="' + a + '">' + arHtml(s, a, from) + ' <span class="an">﴿' + an(a) + '﴾</span></span> ';
  });
  flush();
  h += '<div class="pg-num">' + an(p) + '</div>';
  h += '<p class="qcredit">Texte et découpage : Tanzil (mushaf de Médine) · tanzil.net<br>Glissez vers la droite (ou vers le haut en bas de page) pour la page suivante, vers la gauche (ou vers le bas en haut de page) pour revenir. Touchez un verset pour le marque-page.</p></div>';
  main.innerHTML = h;
  bindModeBar(); bindTjBar(renderPage);
  main.querySelectorAll(".aya").forEach(el => el.onclick = () => {
    const s = +el.dataset.s, a = +el.dataset.a;
    store.set("wirdi-quran-mark", {s, a});
    main.querySelectorAll(".aya.marked").forEach(x => x.classList.remove("marked"));
    el.classList.add("marked");
    qToast("🔖 Marque-page : " + SURA_TR[s - 1] + ", verset " + a);
  });
  store.set("wirdi-quran-last", {s: R[0][0], a: R[0][1], p});
  $("sTitleF").textContent = SURA_TR[R[0][0] - 1] + " · page " + p;
}


// ---------- Mushaf : pages imprimées de Médine (images dans /mushaf, cache 'wirdi-mushaf') ----------
export const MP = 604, MCACHE = "wirdi-mushaf";
// Deux jeux de pages : noir (mushaf/) et tajwid en couleurs (mushaf-tajwid/, polices QPC V4 tajwid du Complexe du Roi Fahd)
export const mTj = () => !!prefs.mtj;
export const mDir = () => mTj() ? "mushaf-tajwid/" : "mushaf/";
export const mImg = p => mDir() + String(p).padStart(3, "0") + ".png";
// Hauteur (px) de chaque page tajwid, recadrée au plus près du texte ; largeur 1040
export const MTJ_H = "950,992,1635,1642,1649,1657,1633,1623,1635,1648,1643,1641,1641,1646,1642,1633,1645,1633,1637,1631,1640,1638,1643,1639,1639,1656,1661,1640,1636,1636,1651,1645,1642,1652,1649,1648,1659,1641,1630,1646,1642,1657,1646,1651,1637,1646,1640,1639,1651,1747,1640,1641,1644,1637,1639,1627,1642,1647,1638,1633,1647,1638,1639,1653,1647,1641,1630,1639,1640,1636,1640,1651,1638,1644,1648,1644,1745,1640,1647,1633,1641,1643,1654,1633,1640,1638,1644,1643,1638,1634,1654,1644,1642,1644,1642,1640,1643,1644,1636,1643,1636,1657,1640,1640,1649,1792,1647,1634,1655,1641,1639,1645,1641,1660,1649,1630,1639,1635,1649,1647,1646,1646,1645,1637,1644,1647,1644,1742,1645,1646,1649,1640,1649,1651,1642,1636,1637,1643,1645,1634,1663,1651,1638,1645,1638,1646,1656,1648,1640,1648,1744,1641,1640,1631,1645,1641,1636,1649,1639,1640,1640,1639,1641,1647,1637,1653,1635,1633,1642,1636,1665,1653,1639,1639,1645,1640,1747,1644,1632,1644,1637,1637,1642,1650,1642,1643,1703,1635,1637,1649,1657,1653,1644,1650,1651,1634,1634,1638,1632,1653,1650,1640,1644,1636,1636,1642,1641,1745,1637,1646,1649,1648,1657,1658,1647,1640,1636,1638,1647,1642,1803,1642,1663,1646,1653,1650,1638,1654,1637,1651,1642,1637,1643,1644,1799,1643,1638,1646,1650,1635,1643,1642,1643,1634,1657,1633,1639,1647,1760,1640,1642,1657,1643,1643,1795,1644,1641,1638,1650,1652,1637,1742,1640,1641,1640,1636,1800,1647,1643,1648,1643,1648,1638,1652,1632,1635,1637,1640,1638,1638,1647,1742,1653,1636,1637,1639,1640,1645,1639,1637,1643,1636,1797,1665,1639,1637,1637,1649,1652,1636,1631,1643,1635,1653,1746,1642,1648,1629,1635,1632,1637,1801,1640,1647,1654,1639,1644,1653,1638,1653,1643,1742,1648,1643,1642,1643,1638,1641,1632,1639,1645,1748,1648,1643,1643,1637,1642,1636,1640,1638,1639,1758,1641,1639,1658,1635,1637,1645,1635,1742,1642,1633,1638,1652,1640,1641,1648,1634,1793,1638,1641,1644,1640,1642,1646,1637,1750,1640,1637,1646,1630,1635,1642,1635,1642,1645,1745,1667,1647,1640,1634,1653,1645,1642,1779,1629,1641,1634,1642,1636,1636,1638,1640,1648,1646,1789,1636,1644,1650,1652,1640,1654,1644,1799,1646,1637,1655,1638,1641,1642,1753,1643,1644,1636,1754,1642,1636,1745,1633,1646,1642,1635,1643,1643,1650,1636,1641,1753,1656,1663,1639,1640,1649,1782,1647,1628,1638,1649,1639,1789,1640,1639,1639,1643,1647,1755,1637,1638,1626,1642,1636,1638,1749,1647,1652,1644,1643,1795,1639,1647,1646,1636,1640,1633,1644,1630,1781,1649,1643,1651,1634,1642,1641,1644,1634,1643,1742,1651,1644,1642,1637,1638,1751,1655,1638,1648,1650,1642,1790,1641,1642,1640,1647,1631,1642,1744,1658,1631,1749,1653,1654,1779,1636,1652,1639,1655,1745,1637,1659,1636,1753,1637,1646,1642,1794,1648,1636,1756,1652,1794,1635,1653,1803,1641,1663,1747,1635,1796,1632,1653,1792,1647,1634,1793,1645,1658,1791,1640,1639,1647,1643,1748,1635,1643,1785,1656,1638,1643,1745,1661,1797,1628,1745,1793,1636,1745,1650,1747,1643,1742,1638,1756,1639,1791,1641,1809,1639,1804,1632,1790,1647,1750,1647,1747,1785,1640,1792,1782,1636,1795,1665,1754,1790,1647,1745,1790,1894,1638,1796,1808,1890,1800,1786,1792,1936,1935,1938,1938,1938,1933,2055,2041,2059,2041".split(",").map(Number);
export const mSize = () => mTj() ? "≈ 95 Mo" : "≈ 57 Mo";
export const mRe = () => mTj() ? /\/mushaf-tajwid\/\d{3}\.png$/ : /\/mushaf\/\d{3}\.png$/;
export const md = {busy: false, stop: false, done: 0};
// Animation du changement de page : latérale (glissé gauche/droite, boutons) ou verticale (glissé haut/bas)
export function slideCls(){ const v = qv.vert; qv.vert = false; return qv.dir > 0 ? (v ? ' slide-up' : ' slide-next') : qv.dir < 0 ? (v ? ' slide-down' : ' slide-prev') : ''; }
// Garde en mémoire les images préchargées (sinon le navigateur peut les jeter avant usage) et les décode d'avance
export const mPre = new Map();
export function mPreload(p){
  const want = [p + 1, p + 2, p + 3, p - 1, p - 2].filter(n => n >= 1 && n <= MP);
  want.forEach(n => {
    if (mPre.has(n) && mPre.get(n).src.includes(mDir())) return;
    const im = new Image(); im.decoding = "async"; im.src = mImg(n);
    if (im.decode) im.decode().catch(() => {});
    mPre.set(n, im);
  });
  for (const [n, im] of mPre) if ((n !== p && !want.includes(n)) || !im.src.includes(mDir())) mPre.delete(n);
}
export function openMushaf(p){
  const np = Math.max(1, Math.min(MP, p || 1));
  qv.dir = qv.mode === "mushaf" && qv.p ? Math.sign(np - qv.p) : 0;
  qv.mode = "mushaf"; qv.p = np;
  render(); main.scrollTop = 0;
}
export function suraOfPage(p){ let s = 1; for (let k = 1; k <= 114; k++) if (pageOf(k, 1) <= p) s = k; return s; }
export function renderMushaf(){
  if (!META){ loadMeta().then(render).catch(() => { prefs.qmode = "page"; qv.mode = "list"; render(); }); main.innerHTML = '<div class="qwrap"><p class="qmsg">Chargement…</p></div>'; return; }
  const p = qv.p, R = pageRange(p), s0 = R[0][0], mark = qMark();
  const marked = mark && mark.p === p;
  let h = modeBar() + '<div class="qread' + slideCls() + '">';
  h += '<div class="mtools"><button class="btn ghost" id="mMark">' + (marked ? '🔖 Page marquée' : '🔖 Marquer') + '</button><button class="btn ghost' + (mTj() ? ' on' : '') + '" id="mTj" aria-pressed="' + mTj() + '" title="Pages du mushaf avec les règles de tajwid en couleurs">🎨 Tajwid</button><button class="btn" id="mSig">📑 Signets</button></div>';
  h += '<div class="mhead"><span lang="ar">سُورَةُ ' + SURA_AR[s0 - 1] + '</span><span lang="ar">الجزء ' + an(juzOf(s0, R[0][1])) + '</span></div>';
  const W = 1040, H = MTJ_H[p - 1] || 1650;
  h += '<figure class="mpage' + (mTj() ? ' tj' : '') + '"' + (mTj() ? ' style="--ar:' + W + '/' + H + '"' : '') + '><img id="mImg" src="' + mImg(p) + '" alt="Page ' + p + ' du Coran' + (mTj() ? ' (tajwid en couleurs)' : '') + '" width="' + (mTj() ? W : 1024) + '" height="' + (mTj() ? H : 1656) + '"><p class="qmsg" id="mErr" hidden>Cette page n’est pas encore enregistrée sur l’appareil.<br>Connectez-vous, ou téléchargez le mushaf depuis <b>📑 Signets</b>.</p><figcaption class="mnum"><span class="pg-num">' + an(p) + '</span><small>Page ' + p + ' / ' + MP + '</small></figcaption></figure>';
  h += '<p class="qcredit">' + (mTj() ? 'Mushaf de Médine (Hafs) en tajwid, polices QPC V4 du Complexe du Roi Fahd (via la Quranic Universal Library) · pages SakinaDevGroup' : 'Mushaf de Médine (Hafs), pages du Complexe du Roi Fahd · images quran.com') + '<br>Glissez vers la droite (ou vers le haut en bas de page) pour la page suivante, vers la gauche (ou vers le bas en haut de page) pour revenir.</p></div>';
  main.innerHTML = h;
  bindModeBar();
  const img = $("mImg");
  img.onerror = () => { img.hidden = true; $("mErr").hidden = false; };
  $("mSig").onclick = openSignets;
  // Tajwid : bascule entre les pages noires et les pages en couleurs, sans quitter le Mushaf
  $("mTj").onclick = () => { prefs.mtj = !mTj(); savePrefs(); qv.dir = 0; render(); if (mTj()) qToast("🎨 Pages du mushaf en couleurs tajwid"); };
  $("mMark").onclick = () => {
    store.set("wirdi-quran-mark", {s: R[0][0], a: R[0][1], p});
    $("mMark").textContent = "🔖 Page marquée";
    qToast("🔖 Marque-page : page " + p + " (" + SURA_TR[s0 - 1] + ")");
  };
  // Pages voisines préchargées et décodées à l'avance pour tourner sans attente (retour testeur : défilement lent)
  mPreload(p);
  store.set("wirdi-quran-last", {s: R[0][0], a: R[0][1], p});
  $("sTitleF").textContent = SURA_TR[s0 - 1] + " · page " + p;
}

export function openSignets(){
  closeSignets();
  const p = qv.p, cs = suraOfPage(p);
  const ov = document.createElement("div"); ov.className = "sig-ov"; ov.id = "sigOv";
  let h = '<aside class="sig" role="dialog" aria-label="Signets"><div class="sig-h"><b>Signets</b><button class="qb-btn" id="sigX" aria-label="Fermer">✕</button></div>';
  h += '<div class="qtabs"><button data-st="s" class="' + (qv.sigTab !== "j" ? "on" : "") + '">Sourates</button><button data-st="j" class="' + (qv.sigTab === "j" ? "on" : "") + '">Juz’</button></div><div class="sig-list" id="sigList">';
  if (qv.sigTab === "j") JUZ.forEach((x, i) => { const jp = pageOf(x[0], x[1]); const on = jp <= p && (i === 29 || pageOf(JUZ[i + 1][0], JUZ[i + 1][1]) > p); h += '<button class="sig-row' + (on ? ' on' : '') + '" data-mp="' + jp + '"><span class="sig-p">' + jp + '</span><span lang="ar">الجزء ' + an(i + 1) + '</span></button>'; });
  else for (let s = 1; s <= 114; s++){ const sp = pageOf(s, 1); h += '<button class="sig-row' + (s === cs ? ' on' : '') + '" data-mp="' + sp + '"><span class="sig-p">' + sp + '</span><span lang="ar">' + SURA_AR[s - 1] + '</span></button>'; }
  h += '</div><div class="sig-dl" id="sigDl"></div></aside>';
  ov.innerHTML = h;
  document.body.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add("show"));
  ov.onclick = e => { if (e.target === ov) closeSignets(); };
  $("sigX").onclick = closeSignets;
  ov.querySelectorAll("[data-st]").forEach(b => b.onclick = () => { qv.sigTab = b.dataset.st; openSignets(); });
  ov.querySelectorAll(".sig-row").forEach(b => b.onclick = () => { closeSignets(); openMushaf(+b.dataset.mp); });
  const on = ov.querySelector(".sig-row.on"); if (on) on.scrollIntoView({block: "center"});
  dlUI();
}
export function closeSignets(){ const o = $("sigOv"); if (o) o.remove(); }

// Téléchargement de toutes les pages pour la lecture hors connexion
export function dlCount(){
  if (!("caches" in window)) return Promise.resolve(-1);
  return caches.open(MCACHE).then(c => c.keys()).then(k => { const re = mRe(); return k.filter(r => re.test(r.url)).length; }).catch(() => -1);
}
export function dlUI(){
  const box = $("sigDl"); if (!box) return;
  if (md.busy){
    box.innerHTML = '<p>Téléchargement : <b>' + md.done + ' / ' + MP + '</b> pages</p><div class="lprog"><span class="bar"><i style="width:' + Math.round(md.done * 100 / MP) + '%"></i></span></div><button class="btn ghost" id="dlStop">Interrompre</button>';
    $("dlStop").onclick = () => { md.stop = true; };
    return;
  }
  dlCount().then(n => {
    if (!$("sigDl") || md.busy) return;
    if (n < 0){ box.innerHTML = '<p>Le téléchargement hors connexion n’est pas disponible sur ce navigateur.</p>'; return; }
    const nom = mTj() ? "mushaf tajwid" : "mushaf";
    if (n >= MP){ box.innerHTML = '<p>✓ Le ' + nom + ' complet est enregistré : lecture possible sans connexion.</p><button class="btn ghost" id="dlDel">Supprimer (libère ' + mSize() + ')</button>'; $("dlDel").onclick = () => { if (confirm("Supprimer les pages du " + nom + " de cet appareil ?")){ const re = mRe(); caches.open(MCACHE).then(c => c.keys().then(k => Promise.all(k.filter(r => re.test(r.url)).map(r => c.delete(r))))).then(dlUI); } }; return; }
    box.innerHTML = '<p>' + (n ? n + ' pages sur ' + MP + ' déjà enregistrées. ' : '') + 'Téléchargez le ' + nom + ' pour le lire sans connexion.</p><button class="btn" id="dlGo">⬇ Télécharger le ' + nom + ' (' + mSize() + ')</button>';
    $("dlGo").onclick = dlAll;
  });
}
export function dlAll(){
  if (md.busy || !("caches" in window)) return;
  md.busy = true; md.stop = false; md.done = 0;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  dlUI();
  let next = 1, fails = 0;
  caches.open(MCACHE).then(c => {
    const worker = () => {
      if (md.stop || next > MP) return Promise.resolve();
      const url = new URL(mImg(next++), location.href).href;
      return c.match(url).then(hit => hit || fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return c.put(url, r); }))
        .then(() => { md.done++; }, () => { fails++; })
        .then(() => { if (md.done % 8 === 0) dlUI(); return worker(); });
    };
    return Promise.all([1, 2, 3, 4, 5, 6].map(worker));
  }).catch(() => { fails++; }).then(() => {
    md.busy = false;
    if (md.stop) qToast("Téléchargement interrompu (" + md.done + " pages enregistrées)");
    else if (fails) qToast("Certaines pages n’ont pas pu être téléchargées. Réessayez avec une meilleure connexion.");
    else qToast("✓ " + (mTj() ? "Mushaf tajwid" : "Mushaf") + " téléchargé : lecture hors connexion possible");
    dlUI();
  });
}


// ---------- Coran : mode verset (traduction + translittération Tanzil) ----------
export const TRANS = {fr: {file: "fr.hamidullah.txt", data: null, p: null, err: false}, tl: {file: "en.transliteration.txt", data: null, p: null, err: false}};
export function loadTrans(k){
  const T = TRANS[k];
  if (T.data) return Promise.resolve(T.data);
  if (T.p) return T.p;
  T.p = fetch(T.file, {cache: "no-cache"}).then(r => { if (!r.ok) throw new Error("absent"); return r.text(); }).then(txt => {
    const S = Array.from({length: 115}, () => []); let n = 0;
    for (const line of txt.split(/\r?\n/)){
      if (!line || line[0] === "#") continue;
      const p = line.split("|"); if (p.length < 3) continue;
      const s = +p[0], a = +p[1]; if (!(s >= 1 && s <= 114)) continue;
      S[s][a - 1] = p.slice(2).join("|").trim(); n++;
    }
    if (n < 6000 && Q){
      // Format sans numéros de versets : une ligne par verset, dans l'ordre du mushaf
      const lines = txt.split(/\r?\n/).filter(l => l.trim() && l[0] !== "#");
      if (lines.length >= 6236){ let i = 0; for (let s = 1; s <= 114; s++) for (let a = 0; a < Q[s].length; a++) S[s][a] = lines[i++].trim(); n = i; }
    }
    if (n < 6000) throw new Error("incomplet");
    T.data = S; return S;
  }).catch(e => { T.err = true; T.p = null; throw e; });
  return T.p;
}

export function retryTrans(){
  TRANS.fr.err = TRANS.tl.err = false;
  if (cur === "coran" && qv.mode === "verse"){ const y = main.scrollTop; renderVerse(); main.scrollTop = y; }
}

// Translittération Tanzil : balises <u>/<b> converties en notation lisible
export const UMAP = {a: "â", i: "î", u: "û", A: "Â", I: "Î", U: "Û", h: "ḥ", H: "Ḥ", s: "ṣ", S: "Ṣ", d: "ḍ", D: "Ḍ", t: "ṭ", T: "Ṭ", z: "ẓ", Z: "Ẓ"};
export function cleanTL(s){
  let t = s.replace(/<b>(.*?)<\/b>/gi, "\u0001$1\u0002");
  t = t.replace(/<u>(.*?)<\/u>/gi, (m, x) => x.replace(/./g, c => UMAP[c] || c));
  t = t.replace(/<[^>]*>/g, "");
  t = t.replace(/AA/g, "'").replace(/ee/g, "î").replace(/oo/g, "û");
  return esc(t).replace(/\u0001/g, '<span class="sil">').replace(/\u0002/g, "</span>");
}
export let GA = null;
export function gAyah(s, a){ if (!GA){ GA = [0, 0]; for (let k = 1; k <= 114; k++) GA[k + 1] = GA[k] + Q[k].length; } return GA[s] + a; }
export function modeBar(){
  const m = prefs.qmode || "page";
  return '<div class="qmode"><button data-qm="mushaf" class="' + (m === "mushaf" ? "on" : "") + '">🕌 Mushaf</button><button data-qm="page" class="' + (m === "page" ? "on" : "") + '">📖 Page</button><button data-qm="verse" class="' + (m === "verse" ? "on" : "") + '">☰ Traduction</button></div>';
}
export function bindModeBar(){
  main.querySelectorAll("[data-qm]").forEach(b => b.onclick = () => {
    if ((prefs.qmode || "page") === b.dataset.qm) return;
    prefs.qmode = b.dataset.qm; savePrefs();
    const L = qLast() || {s: 1, a: 1};
    const s = qv.mode === "verse" ? qv.s : (L.s || 1), a = qv.mode === "verse" ? qv.a : (L.a || 1);
    openSura(s, a);
  });
}
export function openVerse(s, a){
  stopAudio(); lpReset();
  // Un échec de chargement (hors connexion, réseau coupé) ne doit pas bloquer la traduction pour toute la session
  TRANS.fr.err = TRANS.tl.err = false;
  qv.mode = "verse"; qv.s = s; qv.a = a || 1;
  render();
  const el = main.querySelector('.vcard[data-a="' + qv.a + '"]');
  if (el && qv.a > 1) requestAnimationFrame(() => { main.scrollTop = Math.max(0, el.offsetTop - main.offsetTop - 70); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600); });
  else main.scrollTop = 0;
}
export function renderVerse(){
  const s = qv.s, V = Q[s], mark = qMark();
  const FR = TRANS.fr.data, TL = TRANS.tl.data;
  const needFr = prefs.fr && !FR && !TRANS.fr.err, needTl = prefs.tr && !TL && !TRANS.tl.err;
  if (needFr || needTl){
    Promise.allSettled([needFr ? loadTrans("fr") : 0, needTl ? loadTrans("tl") : 0]).then(() => { if (cur === "coran" && qv.mode === "verse" && qv.s === s){ const y = main.scrollTop; renderVerse(); main.scrollTop = y; } });
  }
  let h = modeBar() + tjBar() + '<div class="qread"><div class="sura-head"><span class="sh-ar" lang="ar">سُورَةُ ' + SURA_AR[s - 1] + '</span><span class="sh-fr">' + s + '. ' + esc(SURA_TR[s - 1]) + ' · ' + V.length + ' versets' + (META ? ' · page ' + pageOf(s, 1) : '') + '</span></div>';
  const missFr = prefs.fr && TRANS.fr.err, missTl = prefs.tr && TRANS.tl.err;
  if (missFr || missTl) h += '<p class="qnote">' + (missFr ? "La traduction française" : "La translittération") + (missFr && missTl ? " et la translittération n’ont pas pu être chargées." : " n’a pas pu être chargée.") + ' Vérifiez votre connexion. <button class="btn ghost qretry">Réessayer</button></p>';
  V.forEach((t, i) => {
    let from = 0;
    if (i === 0){ const B = basmSplit(s, 1); if (B){ h += '<p class="basmala" lang="ar">' + B[0] + '</p>'; from = B[1]; } }
    const a = i + 1, isMark = mark && mark.s === s && mark.a === a;
    h += '<div class="vcard' + (isMark ? " marked" : "") + (QS.on && QS.s === s && QS.a === a ? " playing-aya" : "") + '" data-s="' + s + '" data-a="' + a + '"><div class="vc-tools"><button class="vbtn vplay" data-g="' + gAyah(s, a) + '" aria-label="Écouter le verset ' + a + '">▶</button><button class="vbtn vmark" data-a="' + a + '" aria-label="Marque-page">🔖</button></div>'
      + '<p class="vc-ar" lang="ar">' + arHtml(s, a, from) + ' <span class="vnum">' + a + '</span></p>'
      + (prefs.tr && TL && TL[s][i] ? '<p class="vc-tl">' + cleanTL(TL[s][i]) + '</p>' : '')
      + (prefs.fr && FR && FR[s][i] ? '<p class="vc-fr">' + esc(FR[s][i]) + '</p>' : '')
      + '</div>';
  });
  h += '<p class="qcredit">Texte, translittération et traduction (Muhammad Hamidullah) : Tanzil · tanzil.net<br>Récitation : ' + esc(recName()) + ' (' + recSrc() + ')</p></div>';
  main.innerHTML = h;
  bindModeBar(); bindTjBar(renderVerse);
  main.querySelectorAll(".qretry").forEach(b => b.onclick = retryTrans);
  main.querySelectorAll(".vplay").forEach(b => b.onclick = () => { const a = +b.closest(".vcard").dataset.a; if (QS.on && QS.s === s && QS.a === a){ qpToggle(); } else qpStart(s, a); });
  main.querySelectorAll(".vmark").forEach(b => b.onclick = () => {
    const a = +b.dataset.a; store.set("wirdi-quran-mark", {s, a});
    main.querySelectorAll(".vcard.marked").forEach(x => x.classList.remove("marked"));
    b.closest(".vcard").classList.add("marked");
    qToast("🔖 Marque-page : " + SURA_TR[s - 1] + ", verset " + a);
  });
  $("sTitleF").textContent = SURA_TR[s - 1] + (META ? " · page " + pageOf(s, qv.a) : "");
  store.set("wirdi-quran-last", {s, a: qv.a, p: META ? pageOf(s, qv.a) : 0});
}


// ---------- Écoute du Coran (récitateurs, lecture continue) ----------
export const RECITERS = [
 ["ar.alafasy", "Mishary Rashid Al-Afasy"],
 ["ea.dossari", "Yasser Ad-Dossari", "Yasser_Ad-Dussary_128kbps"],
 ["ar.abdurrahmaansudais", "Abdurrahmane As-Sudais"],
 ["ar.saoodshuraym", "Saoud Ash-Shuraym"],
 ["ar.mahermuaiqly", "Maher Al-Muaiqly"],
 ["ar.husary", "Mahmoud Khalil Al-Husary"],
 ["ar.minshawi", "Mohamed Siddiq Al-Minshawi"],
 ["ar.abdulbasitmurattal", "Abdul Basit Abdus-Samad"],
 ["ar.shaatree", "Abu Bakr Ash-Shatri"],
 ["ar.hudhaify", "Ali Al-Hudhaify"],
 ["ar.muhammadayyoub", "Muhammad Ayyub"]
];
export const recId = () => prefs.reciter && RECITERS.some(r => r[0] === prefs.reciter) ? prefs.reciter : "ar.alafasy";
export const recName = () => (RECITERS.find(r => r[0] === recId()) || RECITERS[0])[1];
export const recSrc = () => (RECITERS.find(r => r[0] === recId()) || RECITERS[0])[2] ? "EveryAyah" : "Islamic Network";
export function recUrls(n, s, a){
  const id = recId(), out = [], ea = (RECITERS.find(r => r[0] === id) || [])[2];
  if (ea){
    // Récitateurs absents d'Islamic Network : fichiers verset par verset d'EveryAyah (SSSAAA.mp3), avec miroir.
    const f = String(s).padStart(3, "0") + String(a).padStart(3, "0") + ".mp3";
    return ["https://everyayah.com/data/" + ea + "/" + f, "https://mirrors.quranicaudio.com/everyayah/" + ea + "/" + f];
  }
  [128, 64, 192, 48, 40, 32].forEach(b => out.push("https://cdn.islamic.network/quran/audio/" + b + "/" + id + "/" + n + ".mp3"));
  if (id === "ar.alafasy") out.unshift("https://cdn.islamic.app/quran/audio/ar.alafasy/" + n + ".mp3");
  return out;
}
export const qp = new Audio();
export const QS = {on: false, s: 1, a: 1, urls: [], k: 0, playing: false};
export function qpStopOthers(){ try { stopAudio(); } catch(e){} try { lpReset(); } catch(e){} }
export function qpLoad(){
  QS.urls = recUrls(gAyah(QS.s, QS.a), QS.s, QS.a); QS.k = 0;
  qp.src = QS.urls[0]; qp.playbackRate = prefs.rate;
  const p = qp.play(); if (p && p.catch) p.catch(e => { if (e && e.name === "NotAllowedError"){ QS.playing = false; qpUI(); } });
  QS.playing = true; qpUI(); qpFollow();
  if ("mediaSession" in navigator){ try { navigator.mediaSession.metadata = new MediaMetadata({title: SURA_TR[QS.s - 1] + " · verset " + QS.a, artist: recName(), album: "Wirdî · Coran"}); } catch(e){} }
}
export function qpStart(s, a){
  if (!Q) return;
  qpStopOthers();
  QS.on = true; QS.s = s; QS.a = a || 1; qpLoad();
}
export function qpToggle(){
  if (!QS.on){ const st = qpStartPoint(); return qpStart(st.s, st.a); }
  if (qp.paused){ const p = qp.play(); if (p && p.catch) p.catch(() => {}); QS.playing = true; }
  else { qp.pause(); QS.playing = false; }
  qpUI();
}
export function qpStartPoint(){
  if (cur === "coran" && qv.mode === "verse") return {s: qv.s, a: qv.a || 1};
  if (cur === "coran" && (qv.mode === "page" || qv.mode === "mushaf") && META){ const R = pageRange(qv.p); return {s: R[0][0], a: R[0][1]}; }
  const L = qLast(); return L ? {s: L.s, a: L.a} : {s: 1, a: 1};
}
export function qpStep(d){
  if (!QS.on) return;
  let s = QS.s, a = QS.a + d;
  if (a < 1){ if (s > 1){ s--; a = Q[s].length; } else a = 1; }
  if (a > Q[s].length){ if (s < 114){ s++; a = 1; } else { qpClose(); return; } }
  QS.s = s; QS.a = a; qpLoad();
}
export function qpClose(){ qp.pause(); QS.on = false; QS.playing = false; document.querySelectorAll(".playing-aya").forEach(x => x.classList.remove("playing-aya")); qpUI(); }
export function qpFollow(){
  if (cur !== "coran") return;
  const sel = '[data-s="' + QS.s + '"][data-a="' + QS.a + '"]';
  if (qv.mode === "verse"){
    if (qv.s !== QS.s){ openVerse(QS.s, QS.a); }
    document.querySelectorAll(".playing-aya").forEach(x => x.classList.remove("playing-aya"));
    const el = main.querySelector('.vcard[data-a="' + QS.a + '"]');
    if (el){ el.classList.add("playing-aya"); el.scrollIntoView({block: "center", behavior: "smooth"}); qv.a = QS.a; }
  } else if (qv.mode === "mushaf" && META){
    const p = pageOf(QS.s, QS.a);
    if (p !== qv.p) openMushaf(p);
  } else if (qv.mode === "page" && META){
    const p = pageOf(QS.s, QS.a);
    if (p !== qv.p) openPage(p);
    document.querySelectorAll(".playing-aya").forEach(x => x.classList.remove("playing-aya"));
    const el = main.querySelector(".aya" + sel);
    if (el){ el.classList.add("playing-aya"); const r = el.getBoundingClientRect(), m = main.getBoundingClientRect(); if (r.top < m.top + 40 || r.bottom > m.bottom - 90) el.scrollIntoView({block: "center", behavior: "smooth"}); }
  }
}
export let qbar = null;
// Bandeau du bas : sourates (mode Traduction) ou pages (Mushaf, Page), avec accès direct à la première et à la dernière
export function pnavMax(){ return qv.mode === "verse" ? 114 : qv.mode === "mushaf" ? MP : pageCount(); }
export function pnavGo(n){
  n = n === "first" ? 1 : n === "last" ? pnavMax() : +n;
  if (qv.mode === "verse"){ if (n !== qv.s) openVerse(n, 1); }
  else if (n !== qv.p) (qv.mode === "mushaf" ? openMushaf : openPage)(n);
}
export function pnavUI(reading){
  const el = $("pnav"), verse = qv.mode === "verse";
  if (!reading || (!verse && !META)){ el.hidden = true; el.dataset.k = ""; return; }
  el.hidden = false;
  const n = pnavMax(), c = verse ? qv.s : qv.p, key = qv.mode + n, fresh = el.dataset.k !== key;
  if (fresh){
    let h = '<div class="pn-t"></div><div class="pn-row"><button class="pn-end" data-n="last" aria-label="' + (verse ? "Dernière sourate" : "Dernière page") + '">⇤</button><div class="pn-list' + (verse ? " pn-s" : "") + '" dir="rtl">';
    for (let k = 1; k <= n; k++) h += '<button data-n="' + k + '"><b>' + k + '</b>' + (verse ? '<small>' + esc(SURA_TR[k - 1]) + '</small>' : '') + '</button>';
    el.innerHTML = h + '</div><button class="pn-end" data-n="first" aria-label="' + (verse ? "Première sourate" : "Première page") + '">⇥</button></div>';
    el.dataset.k = key;
  }
  el.querySelector(".pn-t").textContent = verse ? "" : SURA_TR[pageRange(c)[0][0] - 1];
  const old = el.querySelector(".pn-list .on"), on = el.querySelector('.pn-list [data-n="' + c + '"]');
  if (old !== on){
    if (old) old.classList.remove("on");
    if (on){ on.classList.add("on"); on.scrollIntoView({inline: "center", block: "nearest", behavior: fresh ? "auto" : "smooth"}); }
  }
}
export function qpUI(){
  if (!qbar){
    qbar = document.createElement("div"); qbar.id = "qbar"; qbar.className = "qbar";
    qbar.innerHTML = '<div class="pnav" id="pnav" hidden></div><div class="qb-row"><button class="qb-btn" id="qbPrev" aria-label="Verset précédent">⏮</button><button class="qb-main" id="qbPlay" aria-label="Lecture">▶</button><button class="qb-btn" id="qbNext" aria-label="Verset suivant">⏭</button>'
      + '<div class="qb-info"><b id="qbTitle">Écouter le Coran</b><select id="qbRec" aria-label="Récitateur"></select></div><button class="qb-btn" id="qbClose" aria-label="Arrêter">✕</button></div>';
    document.body.appendChild(qbar);
    const sel = $("qbRec");
    RECITERS.forEach(r => { const o = document.createElement("option"); o.value = r[0]; o.textContent = r[1]; sel.appendChild(o); });
    sel.onchange = () => { prefs.reciter = sel.value; savePrefs(); if (QS.on){ const wasPlaying = QS.playing; qpLoad(); if (!wasPlaying) qp.pause(); } };
    $("pnav").onclick = e => { const b = e.target.closest("[data-n]"); if (b) pnavGo(b.dataset.n); };
    $("qbPlay").onclick = qpToggle; $("qbPrev").onclick = () => qpStep(-1); $("qbNext").onclick = () => qpStep(1); $("qbClose").onclick = qpClose;
  }
  const reading = cur === "coran" && (qv.mode === "verse" || qv.mode === "page" || qv.mode === "mushaf");
  const show = QS.on || reading;
  qbar.classList.toggle("show", show);
  app.classList.toggle("has-qbar", show);
  pnavUI(reading);
  // Le texte s'arrête au-dessus du bandeau du bas, quelle que soit sa hauteur (encoche, bandeau des pages)
  main.style.paddingBottom = show ? (qbar.offsetHeight + 12) + "px" : "";
  $("qbRec").value = recId();
  $("qbPlay").textContent = QS.on && QS.playing ? "⏸" : "▶";
  $("qbClose").style.visibility = QS.on ? "visible" : "hidden";
  $("qbTitle").textContent = QS.on ? SURA_TR[QS.s - 1] + " · verset " + QS.a : "Écouter à partir d’ici";
}

// Mise en route : appelée par app.js au démarrage, dans l’ordre d’origine
export function init(){
  window.addEventListener("online", () => { if (TRANS.fr.err || TRANS.tl.err) retryTrans(); }); qp.preload = "auto";
  qp.addEventListener("ended", () => qpStep(1));
  qp.addEventListener("error", () => {
    if (!QS.on || !qp.src) return;
    if (QS.k < QS.urls.length - 1){ QS.k++; qp.src = QS.urls[QS.k]; const p = qp.play(); if (p && p.catch) p.catch(() => {}); }
    else { qpClose(); qToast("Audio indisponible pour ce récitateur. Essayez-en un autre."); }
  });
  qp.addEventListener("playing", () => { qp.playbackRate = prefs.rate; QS.playing = true; qpUI(); });
  qp.addEventListener("pause", () => { QS.playing = false; qpUI(); });
  player.addEventListener("play", () => { if (QS.on && !qp.paused) qp.pause(); });
  if ("mediaSession" in navigator){
    try {
      navigator.mediaSession.setActionHandler("nexttrack", () => qpStep(1));
      navigator.mediaSession.setActionHandler("previoustrack", () => qpStep(-1));
    } catch(e){}
  }
}
