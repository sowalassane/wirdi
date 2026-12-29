// Wirdî · Coran : texte, liste des sourates, lecture
import { $, an, cur, esc, main, prefs, savePrefs, setCur, store } from "./base.js";
import { stopAudio } from "./audio.js";
import { META, loadMeta, openMushaf, openPage, openVerse, pageCount, pageOf, renderMushaf, renderPage, renderVerse } from "./coran-pages.js";
import { render } from "./app.js";

// ---------- Coran (texte Tanzil, fichier quran-uthmani.txt à la racine du site) ----------
export const SURA_AR = "الفاتحة|البقرة|آل عمران|النساء|المائدة|الأنعام|الأعراف|الأنفال|التوبة|يونس|هود|يوسف|الرعد|إبراهيم|الحجر|النحل|الإسراء|الكهف|مريم|طه|الأنبياء|الحج|المؤمنون|النور|الفرقان|الشعراء|النمل|القصص|العنكبوت|الروم|لقمان|السجدة|الأحزاب|سبأ|فاطر|يس|الصافات|ص|الزمر|غافر|فصلت|الشورى|الزخرف|الدخان|الجاثية|الأحقاف|محمد|الفتح|الحجرات|ق|الذاريات|الطور|النجم|القمر|الرحمن|الواقعة|الحديد|المجادلة|الحشر|الممتحنة|الصف|الجمعة|المنافقون|التغابن|الطلاق|التحريم|الملك|القلم|الحاقة|المعارج|نوح|الجن|المزمل|المدثر|القيامة|الإنسان|المرسلات|النبأ|النازعات|عبس|التكوير|الانفطار|المطففين|الانشقاق|البروج|الطارق|الأعلى|الغاشية|الفجر|البلد|الشمس|الليل|الضحى|الشرح|التين|العلق|القدر|البينة|الزلزلة|العاديات|القارعة|التكاثر|العصر|الهمزة|الفيل|قريش|الماعون|الكوثر|الكافرون|النصر|المسد|الإخلاص|الفلق|الناس".split("|");
export const SURA_TR = "Al-Fâtiha|Al-Baqara|Âl 'Imrân|An-Nisâ'|Al-Mâ'ida|Al-An'âm|Al-A'râf|Al-Anfâl|At-Tawba|Yûnus|Hûd|Yûsuf|Ar-Ra'd|Ibrâhîm|Al-Hijr|An-Nahl|Al-Isrâ'|Al-Kahf|Maryam|Tâ-Hâ|Al-Anbiyâ'|Al-Hajj|Al-Mu'minûn|An-Nûr|Al-Furqân|Ash-Shu'arâ'|An-Naml|Al-Qasas|Al-'Ankabût|Ar-Rûm|Luqmân|As-Sajda|Al-Ahzâb|Saba'|Fâtir|Yâ-Sîn|As-Sâffât|Sâd|Az-Zumar|Ghâfir|Fussilat|Ash-Shûrâ|Az-Zukhruf|Ad-Dukhân|Al-Jâthiya|Al-Ahqâf|Muhammad|Al-Fath|Al-Hujurât|Qâf|Adh-Dhâriyât|At-Tûr|An-Najm|Al-Qamar|Ar-Rahmân|Al-Wâqi'a|Al-Hadîd|Al-Mujâdala|Al-Hashr|Al-Mumtahana|As-Saff|Al-Jumu'a|Al-Munâfiqûn|At-Taghâbun|At-Talâq|At-Tahrîm|Al-Mulk|Al-Qalam|Al-Hâqqa|Al-Ma'ârij|Nûh|Al-Jinn|Al-Muzzammil|Al-Muddaththir|Al-Qiyâma|Al-Insân|Al-Mursalât|An-Naba'|An-Nâzi'ât|'Abasa|At-Takwîr|Al-Infitâr|Al-Mutaffifîn|Al-Inshiqâq|Al-Burûj|At-Târiq|Al-A'lâ|Al-Ghâshiya|Al-Fajr|Al-Balad|Ash-Shams|Al-Layl|Ad-Duhâ|Ash-Sharh|At-Tîn|Al-'Alaq|Al-Qadr|Al-Bayyina|Az-Zalzala|Al-'Âdiyât|Al-Qâri'a|At-Takâthur|Al-'Asr|Al-Humaza|Al-Fîl|Quraysh|Al-Mâ'ûn|Al-Kawthar|Al-Kâfirûn|An-Nasr|Al-Masad|Al-Ikhlâs|Al-Falaq|An-Nâs".split("|");
export const JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
export let Q = null, qLoading = null, qErr = false;
export const qv = {mode: "list", tab: "s", s: 1, a: 1, filter: ""};
export function loadQuran(){
  if (Q) return Promise.resolve(Q);
  if (qLoading) return qLoading;
  qLoading = fetch("quran-uthmani.txt", {cache: "no-cache"}).then(r => { if (!r.ok) throw new Error("absent"); return r.text(); }).then(txt => {
    const S = Array.from({length: 115}, () => []);
    let n = 0;
    for (const line of txt.split(/\r?\n/)){
      if (!line || line[0] === "#") continue;
      const p = line.split("|"); if (p.length < 3) continue;
      const s = +p[0], a = +p[1]; if (!(s >= 1 && s <= 114)) continue;
      S[s][a - 1] = p.slice(2).join("|").trim(); n++;
    }
    if (n < 6000) throw new Error("incomplet");
    Q = S; return Q;
  }).catch(e => { qErr = true; qLoading = null; throw e; });
  return qLoading;
}
// ---------- Tajwid : règles colorées (données cpfair/quran-tajweed, CC BY 4.0, alignées sur quran-uthmani.txt) ----------
// tajwid.json : {rules: [...], v: [[règle, début, longueur, ...] par verset dans l’ordre du Coran]}
// Couleurs alignées sur le mushaf tajwid (polices QPC V4) : classe CSS par règle
// Règles (ordre de tajwid.json) : hamzat_wasl, lam_shamsiyyah, silent, madd_2, madd_246, madd_muttasil, madd_munfasil, madd_6, qalqalah,
// ghunnah, ikhfa, ikhfa_shafawi, iqlab, idghaam_ghunnah, idghaam_no_ghunnah, idghaam_shafawi, idghaam_mutajanisayn, idghaam_mutaqaribayn
// [classe, cible] : cible "b" = lettres de base couvertes, "1" = 1re lettre (noûn, tanwîn, mîm), "2" = dernière lettre (celle qui reçoit l’idghâm)
const TJ_RULE = [["hw", "b"], ["sl", "b"], ["sl", "b"], ["m2", "b"], ["m246", "b"], ["m45", "b"], ["m45", "b"], ["m6", "b"], ["qq", "b"],
  ["gh", "b"], ["gh", "1"], ["gh", "1"], ["gh", "1"], ["sl", "1", "gh", "2"], ["sl", "1"], ["gh", "2"], ["sl", "1"], ["sl", "1"]];
export const TJ_LEG = [["m6", "Madd lâzim : 6 temps"], ["m45", "Madd muttasil ou munfasil : 4 ou 5 temps"], ["m246", "Madd ‘ârid ou lîn : 2, 4 ou 6 temps"], ["m2", "Madd naturel : 2 temps"], ["gh", "Ghunna : ikhfâ’, iqlâb, idghâm avec ghunna (2 temps)"], ["qq", "Qalqala (rebond)"], ["tf", "Lettres emphatiques (tafkhîm)"], ["sl", "Non prononcé : lâm shamsiyya, lettre muette, idghâm"], ["hw", "Hamzat al-wasl"]];
export let TJ = null, tjLoading = null, TJG = null;
export function loadTajwid(){
  if (TJ) return Promise.resolve(TJ);
  if (tjLoading) return tjLoading;
  tjLoading = fetch("tajwid.json").then(r => { if (!r.ok) throw new Error("absent"); return r.json(); }).then(d => {
    if (!d || !d.v || d.v.length < 6236) throw new Error("format");
    TJ = d.v; return TJ;
  }).catch(e => { tjLoading = null; throw e; });
  return tjLoading;
}
// Signes qui se posent sur une lettre (harakât, shadda, sukûn, petites lettres, alif suscrit…)
const isMark = c => /[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/.test(c);
const HEAVY = "خصضغطقظ";
// Grappes : une lettre de base et ses signes. Safari colore les signes comme leur lettre, donc on colore des lettres entières
function clusters(t){
  const C = []; let i = 0;
  while (i < t.length){ let j = i + 1; while (j < t.length && isMark(t[j])) j++; C.push([i, j]); i = j; }
  return C;
}
const vowelOf = m => /[\u064E\u064B\u064F\u064C]/.test(m) ? "h" : /[\u0650\u064D]/.test(m) ? "k" : /[\u0652\u06E1]/.test(m) ? "s" : "";
// Classe de chaque grappe d’un verset entier (mise en cache)
const TJC = new Map();
function tjClasses(s, a){
  const key = s * 1000 + a; if (TJC.has(key)) return TJC.get(key);
  const t = Q[s][a - 1], C = clusters(t), cc = new Array(C.length).fill(null);
  const at = i => { let lo = 0, hi = C.length - 1; while (lo < hi){ const m = (lo + hi + 1) >> 1; if (C[m][0] <= i) lo = m; else hi = m - 1; } return lo; };
  const isLetter = k => t[C[k][0]] !== " " && !/[\u06D6-\u06DC]/.test(t[C[k][0]]);
  const A = TJ[TJG[s] + a - 1] || [];
  for (let k = 0; k < A.length; k += 3){
    const R = TJ_RULE[A[k]], st = A[k + 1], en = st + A[k + 2];
    const k0 = at(st); let k1 = at(en - 1); while (k1 > k0 && !isLetter(k1)) k1--;
    for (let r = 0; r < R.length; r += 2){
      const cl = R[r], tg = R[r + 1];
      if (tg === "1"){ if (!cc[k0]) cc[k0] = cl; }
      else if (tg === "2"){ if (k1 !== k0 && !cc[k1]) cc[k1] = cl; }
      else {
        let any = false;
        for (let q = k0; q <= k1; q++) if (C[q][0] >= st && isLetter(q)){ any = true; if (!cc[q] || cl.startsWith("m")) cc[q] = cl; }
        if (!any && !cc[k0]) cc[k0] = cl;
      }
    }
  }
  // Tafkhîm (pas dans les données) : lettres toujours emphatiques, rā’ selon sa voyelle, lām du nom d’Allah après fatha ou damma
  let prevV = "h";
  for (let q = 0; q < C.length; q++){
    const b = t[C[q][0]], m = t.slice(C[q][0] + 1, C[q][1]), v = vowelOf(m);
    if (!cc[q] && isLetter(q)){
      if (HEAVY.includes(b)) cc[q] = "tf";
      else if (b === "ر"){
        if (v === "h" || (v !== "k" && prevV === "h")) cc[q] = "tf";
      } else if (b === "ل" && m.includes("\u0651") && m.includes("\u064E") && t[C[q][0] - 1] === "ل" && t[C[q][1]] === "ه" && prevV === "h") cc[q] = "tf";
    }
    // Voyelle de référence pour la lettre suivante (les lettres sans voyelle et les espaces ne la changent pas)
    if (v === "h" || v === "k") prevV = v;
    else if (b === "ٱ" || b === "ا" || b === "و" || b === "ى" || b === "ي"){ if (b === "ي" && v === "s" && prevV !== "k") prevV = "k"; }
  }
  const out = {C, cc}; TJC.set(key, out); return out;
}
export const tjOn = () => prefs.tajwid !== false;
// Texte arabe d’un verset (ou d’une partie, de from à to) en HTML, colorié selon le tajwid si activé et chargé
export function arHtml(s, a, from, to){
  const full = Q[s][a - 1]; from = from || 0; to = to == null ? full.length : to;
  const txt = full.slice(from, to);
  if (!tjOn() || !TJ) return esc(txt);
  if (!TJG){ TJG = [0, 0]; for (let k = 1; k <= 114; k++) TJG[k + 1] = TJG[k] + Q[k].length; }
  const {C, cc} = tjClasses(s, a);
  let h = "", cur = null, buf = "";
  const flush = () => { if (buf) h += cur ? '<span class="tj-' + cur + '">' + esc(buf) + '</span>' : esc(buf); buf = ""; };
  for (let q = 0; q < C.length; q++){
    const st = Math.max(C[q][0], from), en = Math.min(C[q][1], to); if (st >= en) continue;
    if (cc[q] !== cur){ flush(); cur = cc[q]; }
    buf += full.slice(st, en);
  }
  flush();
  return h;
}
// Basmala en tête de sourate : [html de la basmala, début du reste du verset] (ou null)
export function basmSplit(s, a){
  if (a !== 1 || s === 1 || s === 9) return null;
  const m = Q[s][0].match(BASM_RE); if (!m) return null;
  // La basmala n’a pas d’annotations en tête de sourate : on reprend celles du verset 1:1, identique
  return [Q[1][0] === m[1] ? arHtml(1, 1) : arHtml(s, 1, 0, m[1].length), m[0].length];
}
// Barre Tajwid : interrupteur + légende repliable
export function tjBar(){
  const on = tjOn();
  return '<div class="tjbar"><button class="tjtog' + (on ? ' on' : '') + '" id="tjTog" aria-pressed="' + on + '"><span class="tjdot" aria-hidden="true"></span>Tajwid en couleurs</button>'
    + (on ? '<details class="tjleg"><summary>Légende</summary><ul>' + TJ_LEG.map(([c, l]) => '<li><span class="tjsw tj-' + c + '">●</span>' + esc(l) + '</li>').join("") + '</ul><p class="tjsrc">Règles : projet quran-tajweed (cpfair, CC BY 4.0). Couleurs alignées sur le mushaf tajwid ; lettres emphatiques calculées par l’appli.</p></details>' : '')
    + '</div>';
}
export function bindTjBar(rerender){
  const b = $("tjTog"); if (!b) return;
  b.onclick = () => { prefs.tajwid = !tjOn(); savePrefs(); const y = main.scrollTop; rerender(); main.scrollTop = y; };
  if (tjOn() && !TJ) loadTajwid().then(() => { if (cur === "coran"){ const y = main.scrollTop; rerender(); main.scrollTop = y; } }).catch(() => {});
}
export const BASM_RE = /^(بِسْمِ\s+\S+\s+\S+\s+\S+)\s+/;
export function juzOf(s, a){ let j = 1; JUZ.forEach((x, i) => { if (s > x[0] || (s === x[0] && a >= x[1])) j = i + 1; }); return j; }
export const qLast = () => store.get("wirdi-quran-last", null);
export const qMark = () => store.get("wirdi-quran-mark", null);
export function qToast(msg){
  let t = $("qToast"); if (!t){ t = document.createElement("div"); t.id = "qToast"; t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200);
}
export function openQuran(){ stopAudio(); setCur("coran"); qv.mode = "list"; render(); }
export function openSuraText(s, a){ qv.mode = "read"; qv.s = s; qv.a = a || 1; render(); }
export function openSura(s, a){
  a = a || 1;
  if ((prefs.qmode || "page") === "verse") return openVerse(s, a);
  if (prefs.qmode === "mushaf") return META ? openMushaf(pageOf(s, a)) : loadMeta().then(() => openMushaf(pageOf(s, a))).catch(() => openSuraText(s, a));
  if (META) return openPage(pageOf(s, a), {s, a});
  loadMeta().then(() => openPage(pageOf(s, a), {s, a})).catch(() => openSuraText(s, a));
}

export function renderQuran(){
  if (!Q){
    main.innerHTML = '<div class="qwrap"><p class="qmsg">Chargement du Coran…</p></div>';
    loadQuran().then(() => { if (cur === "coran") render(); }).catch(() => {
      if (cur !== "coran") return;
      main.innerHTML = '<div class="qwrap"><div class="qmsg"><b>Le texte du Coran n’est pas disponible.</b><br>Vérifiez votre connexion. Pour l’administrateur : le fichier <code>quran-uthmani.txt</code> (Tanzil) doit se trouver à la racine du site.</div></div>';
    });
    return;
  }
  if (qv.mode === "read") return renderSura();
  if (qv.mode === "page") return renderPage();
  if (qv.mode === "mushaf") return renderMushaf();
  if (qv.mode === "verse") return renderVerse();
  const last = qLast(), mark = qMark();
  let h = '<div class="qwrap">';
  if (last) h += '<button class="qresume" data-s="' + last.s + '" data-a="' + last.a + '"' + (last.p ? ' data-p="' + last.p + '"' : '') + '><span class="qr-l"><small>Reprendre la lecture</small><b>' + (last.p ? 'Page ' + last.p + ' · ' : '') + esc(SURA_TR[last.s - 1]) + ' · verset ' + last.a + '</b></span><span class="qr-ar" lang="ar">' + SURA_AR[last.s - 1] + '</span></button>';
  if (mark) h += '<button class="qresume mark" data-s="' + mark.s + '" data-a="' + mark.a + '"><span class="qr-l"><small>🔖 Marque-page</small><b>' + esc(SURA_TR[mark.s - 1]) + ' · verset ' + mark.a + '</b></span><span class="qr-ar" lang="ar">' + SURA_AR[mark.s - 1] + '</span></button>';
  h += '<div class="qtabs"><button data-tab="s" class="' + (qv.tab === "s" ? "on" : "") + '">Sourates</button><button data-tab="j" class="' + (qv.tab === "j" ? "on" : "") + '">Juz’</button></div>';
  if (qv.tab === "s") h += '<input class="qsearch" id="qSearch" type="search" placeholder="Rechercher une sourate (nom ou numéro)" value="' + esc(qv.filter) + '"><div class="pgo" id="pgoBox" hidden><input id="pgIn" type="number" inputmode="numeric" min="1" max="604" placeholder="Aller à la page…"><button class="btn" id="pgGo">Ouvrir</button></div>';
  h += '<div class="qlist" id="qList"></div></div>';
  main.innerHTML = h;
  main.querySelectorAll(".qresume").forEach(b => b.onclick = () => openSura(+b.dataset.s, +b.dataset.a));
  main.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { qv.tab = b.dataset.tab; render(); });
  const inp = $("qSearch"); if (inp) inp.oninput = () => { qv.filter = inp.value; fillQList(); };
  fillQList();
  if (qv.tab === "s") loadMeta().then(() => {
    const box = $("pgoBox"); if (!box) return; box.hidden = false;
    const N = pageCount();
    const go = () => { const v = +$("pgIn").value; if (v >= 1 && v <= N){ const x = META.Page[v]; openSura(x[0], x[1]); } else qToast("Entrez un numéro de page entre 1 et " + N); };
    $("pgGo").onclick = go; $("pgIn").onkeydown = e => { if (e.key === "Enter") go(); };
    fillQList();
  }).catch(() => {});
  else loadMeta().then(fillQList).catch(() => {});
}
export function norm(s){ return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’\- ]/g, "").replace(/[\u064B-\u0652\u0670]/g, "").replace(/[أإآ]/g, "ا"); }
export function fillQList(){
  const box = $("qList"); if (!box) return;
  let h = "";
  if (qv.tab === "s"){
    const f = norm(qv.filter.trim());
    for (let s = 1; s <= 114; s++){
      if (f && !(String(s) === qv.filter.trim() || norm(SURA_TR[s - 1]).includes(f) || norm(SURA_AR[s - 1]).includes(f))) continue;
      h += '<button class="qrow" data-s="' + s + '"><span class="qn">' + s + '</span><span class="qt"><b>' + esc(SURA_TR[s - 1]) + '</b><small>' + Q[s].length + ' versets' + (META ? ' · page ' + pageOf(s, 1) : '') + '</small></span><span class="qa" lang="ar">' + SURA_AR[s - 1] + '</span></button>';
    }
    if (!h) h = '<p class="qmsg">Aucune sourate trouvée.</p>';
  } else {
    JUZ.forEach((x, i) => {
      h += '<button class="qrow" data-s="' + x[0] + '" data-a="' + x[1] + '"><span class="qn">' + (i + 1) + '</span><span class="qt"><b>Juz’ ' + (i + 1) + '</b><small>' + esc(SURA_TR[x[0] - 1]) + ' ' + x[0] + ':' + x[1] + (META ? ' · page ' + pageOf(x[0], x[1]) : '') + '</small></span><span class="qa" lang="ar">الجزء ' + an(i + 1) + '</span></button>';
    });
  }
  box.innerHTML = h;
  box.querySelectorAll(".qrow").forEach(b => b.onclick = () => openSura(+b.dataset.s, +(b.dataset.a || 1)));
}

export function renderSura(){
  const s = qv.s, V = Q[s];
  const mark = qMark();
  if (!META) loadMeta().then(() => { if (cur === "coran" && qv.mode === "read" && qv.s === s) { const y = main.scrollTop; renderSura(); main.scrollTop = y; } }).catch(() => {});
  let h = '<div class="qread"><div class="sura-head"><span class="sh-ar" lang="ar">سُورَةُ ' + SURA_AR[s - 1] + '</span><span class="sh-fr">' + s + '. ' + esc(SURA_TR[s - 1]) + ' · ' + V.length + ' versets · juz’ ' + juzOf(s, 1) + (META ? ' · page ' + pageOf(s, 1) : '') + '</span></div>';
  let body = "";
  V.forEach((t, i) => {
    let from = 0;
    if (i === 0){ const B = basmSplit(s, 1); if (B){ h += '<p class="basmala" lang="ar">' + B[0] + '</p>'; from = B[1]; } }
    if (META && i > 0){ const pg = META.Page.findIndex((x, k) => k > 0 && x && x[0] === s && x[1] === i + 1); if (pg > 0) body += '</div><div class="pg-sep"><span>page ' + pg + '</span></div><div class="mushaf" lang="ar" dir="rtl">'; }
    const isMark = mark && mark.s === s && mark.a === i + 1;
    body += '<span class="aya' + (isMark ? " marked" : "") + '" data-a="' + (i + 1) + '">' + arHtml(s, i + 1, from) + ' <span class="an">﴿' + an(i + 1) + '﴾</span></span> ';
  });
  if (s === 9) h += '<p class="qnote">Cette sourate ne commence pas par la basmala.</p>';
  h += '<div class="mushaf" lang="ar" dir="rtl">' + body + '</div>';
  h += '<div class="qnav">'
    + (s < 114 ? '<button class="btn" data-go="' + (s + 1) + '">‹ ' + esc(SURA_TR[s]) + '</button>' : '<span></span>')
    + (s > 1 ? '<button class="btn ghost" data-go="' + (s - 1) + '">' + esc(SURA_TR[s - 2]) + ' ›</button>' : '<span></span>') + '</div>';
  h += '<p class="qcredit">Texte : Tanzil Quran Text (Uthmani) · tanzil.net<br>Touchez un verset pour y placer le marque-page.</p></div>';
  main.innerHTML = h;
  main.querySelectorAll("[data-go]").forEach(b => b.onclick = () => openSura(+b.dataset.go, 1));
  main.querySelectorAll(".aya").forEach(el => el.onclick = () => {
    const a = +el.dataset.a;
    store.set("wirdi-quran-mark", {s, a});
    main.querySelectorAll(".aya.marked").forEach(x => x.classList.remove("marked"));
    el.classList.add("marked");
    qToast("🔖 Marque-page : " + SURA_TR[s - 1] + ", verset " + a);
  });
  const target = main.querySelector('.aya[data-a="' + qv.a + '"]');
  if (target && qv.a > 1) requestAnimationFrame(() => { main.scrollTop = target.offsetTop - main.offsetTop - 20; });
  else main.scrollTop = 0;
  store.set("wirdi-quran-last", {s, a: qv.a, p: META ? pageOf(s, qv.a) : 0});
  if (META) $("sTitleF").textContent = SURA_TR[s - 1] + " · page " + pageOf(s, qv.a);
}
export let qScrollT = null;

// Mise en route : appelée par app.js au démarrage, dans l’ordre d’origine
export function init(){
  main.addEventListener("scroll", () => {
    if (cur !== "coran" || (qv.mode !== "read" && qv.mode !== "verse")) return;
    clearTimeout(qScrollT);
    qScrollT = setTimeout(() => {
      const top = main.getBoundingClientRect().top + 10;
      for (const el of main.querySelectorAll(qv.mode === "verse" ? ".vcard" : ".aya")){
        const r = el.getBoundingClientRect();
        if (r.bottom > top){ const a = +el.dataset.a; qv.a = a; const p = META ? pageOf(qv.s, a) : 0; store.set("wirdi-quran-last", {s: qv.s, a, p}); if (p) $("sTitleF").textContent = SURA_TR[qv.s - 1] + " · page " + p; break; }
      }
    }, 300);
  }, {passive: true});
}
