// Wirdî · Apprendre l’arabe
import { $, an, cur, esc, main, prefs, store } from "./base.js";
import { QA, player, stopAudio } from "./audio.js";
import { BASM_RE, Q, SURA_TR, loadQuran } from "./coran.js";
import { QS, qp } from "./coran-pages.js";
import { buzz, render } from "./app.js";

// ---------- Apprendre l'arabe ----------
export const TAT = "ـ";
export const LET = [
 ["ا","أَلِف","Alif","â","Support de voyelle. Avec une fatha avant lui, il allonge le son « a » en « â ».","أَرْض","arḍ","la terre"],
 ["ب","بَاء","Bâ'","b","Comme le « b » français.","بَدَن","badan","le corps"],
 ["ت","تَاء","Tâ'","t","Comme le « t » français.","تَوْبَة","tawba","le repentir"],
 ["ث","ثَاء","Thâ'","th","Comme le « th » anglais de « think » : la langue entre les dents, sans voix.","ثَلَاثَة","thalâtha","trois"],
 ["ج","جِيم","Jîm","j","Comme « dj » dans « djembé ».","جَنَّة","janna","le paradis"],
 ["ح","حَاء","Ḥâ'","ḥ","Un « h » soufflé, profond, venant du milieu de la gorge, comme pour embuer une vitre.","حَمْد","ḥamd","la louange"],
 ["خ","خَاء","Khâ'","kh","Comme la « jota » espagnole ou le « ch » allemand de « Bach ».","خَيْر","khayr","le bien"],
 ["د","دَال","Dâl","d","Comme le « d » français.","دِين","dîn","la religion"],
 ["ذ","ذَال","Dhâl","dh","Comme le « th » anglais de « this » : la langue entre les dents, avec la voix.","ذَنْب","dhanb","le péché"],
 ["ر","رَاء","Râ'","r","Un « r » roulé, du bout de la langue.","رَبّ","rabb","le Seigneur"],
 ["ز","زَاي","Zây","z","Comme le « z » français.","زَوْج","zawj","l’époux"],
 ["س","سِين","Sîn","s","Comme le « s » français de « sol ».","سَمَاء","samâ'","le ciel"],
 ["ش","شِين","Shîn","sh","Comme le « ch » français de « chat ».","شُكْر","shukr","la gratitude"],
 ["ص","صَاد","Ṣâd","ṣ","Un « s » emphatique : la langue s’abaisse, la voix devient plus grave.","صَبَاح","ṣabâḥ","le matin"],
 ["ض","ضَاد","Ḍâd","ḍ","Un « d » emphatique, grave et appuyé. On appelle l’arabe « la langue du ḍâd ».","ضُحَى","ḍuḥâ","la matinée"],
 ["ط","طَاء","Ṭâ'","ṭ","Un « t » emphatique, grave et appuyé.","طَيِّب","ṭayyib","bon, pur"],
 ["ظ","ظَاء","Ẓâ'","ẓ","Un « dh » emphatique : langue entre les dents, voix grave.","ظُلْم","ẓulm","l’injustice"],
 ["ع","عَيْن","'Ayn","'","Son sans équivalent en français : une contraction du fond de la gorge, avec la voix.","عِلْم","'ilm","la science"],
 ["غ","غَيْن","Ghayn","gh","Comme le « r » grasseyé parisien de « Paris ».","غَفُور","ghafûr","Celui qui pardonne"],
 ["ف","فَاء","Fâ'","f","Comme le « f » français.","فَجْر","fajr","l’aube"],
 ["ق","قَاف","Qâf","q","Un « k » prononcé tout au fond de la gorge.","قَلْب","qalb","le cœur"],
 ["ك","كَاف","Kâf","k","Comme le « k » français.","كِتَاب","kitâb","le livre"],
 ["ل","لَام","Lâm","l","Comme le « l » français.","لَيْل","layl","la nuit"],
 ["م","مِيم","Mîm","m","Comme le « m » français.","مَسَاء","masâ'","le soir"],
 ["ن","نُون","Nûn","n","Comme le « n » français.","نُور","nûr","la lumière"],
 ["ه","هَاء","Hâ'","h","Un « h » expiré léger, comme dans l’anglais « hello ».","هُدَى","hudâ","la guidée"],
 ["و","وَاو","Wâw","w","Comme le « w » de « week-end ». Après une damma, il allonge le son en « û ».","وَجْه","wajh","le visage"],
 ["ي","يَاء","Yâ'","y","Comme le « y » de « yoga ». Après une kasra, il allonge le son en « î ».","يَوْم","yawm","le jour"]
];
export const NOJOIN = "ادذرزو";
export function forms(ch){
  const nj = NOJOIN.includes(ch);
  return [ch, nj ? ch : ch + TAT, nj ? TAT + ch : TAT + ch + TAT, TAT + ch];
}
export const VOC = [
 ["اللَّه","Allâh","Allah"],["رَبّ","rabb","le Seigneur"],["حَمْد","ḥamd","la louange"],["رَحْمَة","raḥma","la miséricorde"],
 ["عَفْو","'afw","le pardon"],["مَغْفِرَة","maghfira","le pardon des péchés"],["نِعْمَة","ni'ma","le bienfait"],["شُكْر","shukr","la gratitude"],
 ["خَيْر","khayr","le bien"],["شَرّ","sharr","le mal"],["يَوْم","yawm","le jour"],["لَيْلَة","layla","la nuit"],
 ["صَبَاح","ṣabâḥ","le matin"],["مَسَاء","masâ'","le soir"],["مُلْك","mulk","la royauté"],["دِين","dîn","la religion"],
 ["عِلْم","'ilm","la science"],["رِزْق","rizq","la subsistance"],["عَمَل","'amal","l’œuvre, l’action"],["نَفْس","nafs","l’âme, soi-même"],
 ["قَلْب","qalb","le cœur"],["جَنَّة","janna","le paradis"],["نَار","nâr","le feu"],["قَبْر","qabr","la tombe"],
 ["سَمَاء","samâ'","le ciel"],["أَرْض","arḍ","la terre"],["عَبْد","'abd","le serviteur"],["رَسُول","rasûl","le messager"],
 ["نَبِيّ","nabiyy","le prophète"],["سَمِيع","samî'","Celui qui entend tout"],["عَلِيم","'alîm","Celui qui sait tout"],["قَدِير","qadîr","l’Omnipotent"]
];
export const PHR = {
 salut: ["Salutations et politesse", [
  ["السَّلَامُ عَلَيْكُمْ","As-salâmu 'alaykum","Que la paix soit sur vous"],
  ["وَعَلَيْكُمُ السَّلَامُ","Wa 'alaykumu-s-salâm","Et sur vous la paix (réponse)"],
  ["صَبَاحُ الْخَيْرِ","Ṣabâḥu-l-khayr","Bonjour (le matin)"],
  ["صَبَاحُ النُّورِ","Ṣabâḥu-n-nûr","Bonjour (réponse)"],
  ["مَسَاءُ الْخَيْرِ","Masâ'u-l-khayr","Bonsoir"],
  ["كَيْفَ حَالُكَ؟","Kayfa ḥâluka ?","Comment vas-tu ? (à un homme)"],
  ["كَيْفَ حَالُكِ؟","Kayfa ḥâluki ?","Comment vas-tu ? (à une femme)"],
  ["بِخَيْرٍ، وَالْحَمْدُ لِلَّهِ","Bi-khayr, wa-l-ḥamdu lillâh","Bien, louange à Allah"],
  ["شُكْرًا","Shukran","Merci"],
  ["عَفْوًا","'Afwan","De rien / Pardon"],
  ["مِنْ فَضْلِكَ","Min faḍlika","S’il te plaît"],
  ["نَعَمْ / لَا","Na'am / Lâ","Oui / Non"],
  ["جَزَاكَ اللَّهُ خَيْرًا","Jazâka-llâhu khayran","Qu’Allah te récompense par le bien"],
  ["بَارَكَ اللَّهُ فِيكَ","Bâraka-llâhu fîk","Qu’Allah te bénisse"],
  ["إِنْ شَاءَ اللَّهُ","In shâ'a-llâh","Si Allah le veut"],
  ["مَا شَاءَ اللَّهُ","Mâ shâ'a-llâh","Ce qu’Allah a voulu (admiration)"],
  ["مَعَ السَّلَامَةِ","Ma'a-s-salâma","Au revoir"]]],
 pres: ["Se présenter", [
  ["مَا اسْمُكَ؟","Ma-smuka ?","Comment t’appelles-tu ?"],
  ["اسْمِي ...","Ismî ...","Je m’appelle ..."],
  ["مِنْ أَيْنَ أَنْتَ؟","Min ayna anta ?","D’où viens-tu ?"],
  ["أَنَا مِنْ فَرَنْسَا","Anâ min Faransâ","Je viens de France"],
  ["أَيْنَ تَسْكُنُ؟","Ayna taskunu ?","Où habites-tu ?"],
  ["أَسْكُنُ فِي بَارِيس","Askunu fî Bârîs","J’habite à Paris"],
  ["أَنَا طَالِبٌ / أَنَا طَالِبَةٌ","Anâ ṭâlibun / Anâ ṭâlibatun","Je suis étudiant / étudiante"],
  ["أَتَعَلَّمُ الْعَرَبِيَّةَ","Ata'allamu-l-'arabiyya","J’apprends l’arabe"],
  ["تَشَرَّفْنَا","Tasharrafnâ","Enchanté(e)"]]],
 num: ["Les nombres de 1 à 10", [
  ["١ · وَاحِد","wâḥid","un"],["٢ · اِثْنَان","ithnân","deux"],["٣ · ثَلَاثَة","thalâtha","trois"],["٤ · أَرْبَعَة","arba'a","quatre"],["٥ · خَمْسَة","khamsa","cinq"],
  ["٦ · سِتَّة","sitta","six"],["٧ · سَبْعَة","sab'a","sept"],["٨ · ثَمَانِيَة","thamâniya","huit"],["٩ · تِسْعَة","tis'a","neuf"],["١٠ · عَشَرَة","'ashara","dix"]]]
};
export const READ = [
 {s:1, t:["Bismi-llâhi-r-raḥmâni-r-raḥîm","Al-ḥamdu lillâhi rabbi-l-'âlamîn","Ar-raḥmâni-r-raḥîm","Mâliki yawmi-d-dîn","Iyyâka na'budu wa iyyâka nasta'în","Ihdina-ṣ-ṣirâṭa-l-mustaqîm","Ṣirâṭa-lladhîna an'amta 'alayhim ghayri-l-maghḍûbi 'alayhim wa la-ḍ-ḍâllîn"], g:1},
 {s:112, t:["Qul huwa-llâhu aḥad","Allâhu-ṣ-ṣamad","Lam yalid wa lam yûlad","Wa lam yakun lahu kufuwan aḥad"], g:6222},
 {s:113, t:["Qul a'ûdhu bi rabbi-l-falaq","Min sharri mâ khalaq","Wa min sharri ghâsiqin idhâ waqab","Wa min sharri-n-naffâthâti fi-l-'uqad","Wa min sharri ḥâsidin idhâ ḥasad"], g:6226},
 {s:114, t:["Qul a'ûdhu bi rabbi-n-nâs","Maliki-n-nâs","Ilâhi-n-nâs","Min sharri-l-waswâsi-l-khannâs","Alladhî yuwaswisu fî ṣudûri-n-nâs","Mina-l-jinnati wa-n-nâs"], g:6231}
];
export const lv = {mode: "home", i: 0, vl: 1, r: 0};
export const LS = () => Object.assign({seen: {}, miss: {}, best: 0}, store.get("wirdi-learn", {}));
export function lsave(st){ store.set("wirdi-learn", st); }

export let lp = null;
export function lpReset(){ if (lp) lp.classList.remove("playing"); lp = null; }
export function learnPlay(btn, urls){
  const same = lp === btn;
  stopAudio(); lpReset();
  if (same) return;
  if (typeof QS !== "undefined" && QS.on) qp.pause();
  lp = btn; lp._u = urls; lp._a = 0; btn.classList.add("playing"); btn.classList.remove("err");
  player.src = urls[0]; player.playbackRate = prefs.rate;
  const p = player.play(); if (p && p.catch) p.catch(() => {});
}

export const LTITLE = {home:"Apprendre l’arabe", alpha:"L’alphabet", letter:"L’alphabet", vowels:"Voyelles et signes", syll:"Lire des syllabes", vocab:"Vocabulaire des invocations", read:"Lire avec la récitation", quiz:"Quiz des lettres", phr:"L’arabe courant"};
export function openLearn(mode, extra){ stopAudio(); lpReset(); lv.mode = mode; Object.assign(lv, extra || {}); render(); main.scrollTop = 0; }
export function renderLearn(){
  const m = lv.mode;
  if (m === "home") return learnHome();
  if (m === "alpha") return learnAlpha();
  if (m === "letter") return learnLetter();
  if (m === "vowels") return learnVowels();
  if (m === "syll") return learnSyll();
  if (m === "vocab") return learnList(VOC.map(v => [v[0], v[1], v[2]]), "Les mots-clés des invocations et du Coran. Touchez une carte pour afficher la réponse.", true);
  if (m === "phr") return learnList(PHR[lv.p][1], "Lisez chaque expression à voix haute en vous aidant de la translittération.", false);
  if (m === "read") return learnRead();
  if (m === "quiz") return learnQuiz();
}
export function lrow(mode, icon, t, sub, extra){
  return '<button class="lrow" data-m="' + mode + '"' + (extra ? ' data-x="' + extra + '"' : '') + '><span class="li" lang="ar">' + icon + '</span><span class="lt"><b>' + t + '</b><small>' + sub + '</small></span><span class="lgo">›</span></button>';
}
export function learnHome(){
  const st = LS(), seen = Object.keys(st.seen).length;
  let h = '<div class="lwrap"><section class="lhero"><p class="lh-ar" lang="ar">تَعَلَّمِ الْعَرَبِيَّةَ</p><p class="lh-fr">Apprendre à lire le Coran et les invocations, pas à pas.</p>'
    + '<div class="lprog"><span class="bar"><i style="width:' + (100 * seen / 28) + '%"></i></span><span>' + seen + ' / 28 lettres découvertes</span></div></section>';
  h += '<h3 class="lsec">1. Lire le Coran et les invocations</h3>';
  h += lrow("alpha", "أ ب", "L’alphabet", "Les 28 lettres, leurs formes et leur son");
  h += lrow("vowels", "بَ بِ", "Voyelles et signes", "Fatha, kasra, damma, soukoun, chadda…");
  h += lrow("syll", "بُو", "Lire des syllabes", "Entraînement à la lecture");
  h += lrow("quiz", "؟", "Quiz des lettres", st.best ? "Meilleur score : " + st.best + " / 10" : "10 questions pour vous tester");
  h += lrow("vocab", "رَبّ", "Vocabulaire des invocations", VOC.length + " mots-clés à comprendre");
  h += lrow("read", "﴿﴾", "Lire avec la récitation", "Al-Fâtiha et les sourates protectrices");
  h += '<h3 class="lsec">2. Pour aller plus loin : l’arabe courant</h3>';
  h += lrow("phr", "سَلَام", "Salutations et politesse", "Les expressions du quotidien", "salut");
  h += lrow("phr", "أَنَا", "Se présenter", "Nom, origine, études…", "pres");
  h += lrow("phr", "١٢٣", "Les nombres", "De 1 à 10", "num");
  h += '<p class="lnote">Les sons des lettres seront ajoutés prochainement. La lecture avec récitation utilise la voix de Mishary Al-Afasy.</p></div>';
  main.innerHTML = h;
  main.querySelectorAll(".lrow").forEach(b => b.onclick = () => openLearn(b.dataset.m, b.dataset.x ? {p: b.dataset.x} : null));
}
export function learnAlpha(){
  const st = LS();
  let h = '<div class="lwrap"><p class="lintro">L’arabe s’écrit de droite à gauche. La plupart des lettres s’attachent à la suivante et changent légèrement de forme selon leur place dans le mot. Touchez une lettre pour la découvrir.</p><div class="lgrid" dir="rtl">';
  LET.forEach((L, i) => { h += '<button class="lcell' + (st.seen[i] ? " seen" : "") + '" data-i="' + i + '"><span class="lc-ar" lang="ar">' + L[0] + '</span><span class="lc-n">' + L[2] + '</span></button>'; });
  h += '</div></div>';
  main.innerHTML = h;
  main.querySelectorAll(".lcell").forEach(b => b.onclick = () => openLearn("letter", {i: +b.dataset.i}));
}
export function learnLetter(){
  const i = lv.i, L = LET[i], F = forms(L[0]);
  const st = LS(); if (!st.seen[i]){ st.seen[i] = 1; lsave(st); }
  let h = '<div class="lwrap"><div class="lbig"><span class="lb-ar" lang="ar">' + L[0] + '</span><span class="lb-name"><span lang="ar">' + L[1] + '</span> · ' + L[2] + '</span><span class="lb-snd">Son : <b>' + L[3] + '</b></span></div>';
  h += '<p class="ltip">' + esc(L[4]) + '</p>';
  h += '<h3 class="lsec">Ses formes dans un mot</h3><div class="lforms" dir="rtl">';
  ["Isolée","Début","Milieu","Fin"].forEach((n, k) => { h += '<div class="lf"><span class="lf-ar" lang="ar">' + F[k] + '</span><small>' + n + '</small></div>'; });
  h += '</div>';
  if (NOJOIN.includes(L[0])) h += '<p class="lnote">Cette lettre ne s’attache jamais à la lettre qui suit : la lettre suivante reprend sa forme de début.</p>';
  h += '<h3 class="lsec">Exemple</h3><div class="lex"><span class="lex-ar" lang="ar">' + L[5] + '</span><span class="lex-t"><b>' + L[6] + '</b><small>' + L[7] + '</small></span></div>';
  h += '<div class="qnav">' + (i > 0 ? '<button class="btn ghost" data-l="' + (i - 1) + '">‹ ' + LET[i - 1][2] + '</button>' : '<span></span>') + (i < 27 ? '<button class="btn" data-l="' + (i + 1) + '">' + LET[i + 1][2] + ' ›</button>' : '<button class="btn" id="lQuiz">Faire le quiz ›</button>') + '</div></div>';
  main.innerHTML = h;
  main.querySelectorAll("[data-l]").forEach(b => b.onclick = () => openLearn("letter", {i: +b.dataset.l}));
  const q = $("lQuiz"); if (q) q.onclick = () => openLearn("quiz", {qz: null});
}
export const HARAKAT = [
 ["َ","Fatha","a","Petit trait au-dessus de la lettre : son « a »."],
 ["ِ","Kasra","i","Petit trait au-dessous : son « i »."],
 ["ُ","Damma","u","Petit « و » au-dessus : son « ou »."],
 ["ْ","Soukoun","","Petit rond : la lettre se prononce sans voyelle."],
 ["َّ","Chadda","","Petit « w » : la lettre est doublée (appuyée)."],
 ["ً","Tanwîn fatha","an","Deux fathas : son « an » en fin de mot."],
 ["ٍ","Tanwîn kasra","in","Deux kasras : son « in » en fin de mot."],
 ["ٌ","Tanwîn damma","un","Deux dammas : son « oun » en fin de mot."]
];
export function learnVowels(){
  const L = LET[lv.vl], c = L[0], lat = L[3];
  let h = '<div class="lwrap"><p class="lintro">Les voyelles courtes ne sont pas des lettres mais de petits signes placés au-dessus ou au-dessous des lettres. Le Coran et les invocations sont toujours écrits avec ces signes.</p>';
  h += '<div class="lpick" dir="rtl">';
  LET.forEach((x, i) => { if (i === 0) return; h += '<button class="' + (i === lv.vl ? "on" : "") + '" data-v="' + i + '" lang="ar">' + x[0] + '</button>'; });
  h += '</div><div class="vtable">';
  HARAKAT.forEach(v => {
    const shown = v[1] === "Chadda" ? c + "َّ" : c + v[0];
    const tr = v[1] === "Soukoun" ? lat : v[1] === "Chadda" ? lat + lat + "a" : lat + v[2];
    h += '<div class="vrow"><span class="v-ar" lang="ar">' + shown + '</span><span class="v-t"><b>' + v[1] + ' · ' + tr + '</b><small>' + v[3] + '</small></span></div>';
  });
  h += '</div><h3 class="lsec">Les voyelles longues</h3><div class="vtable">';
  [[c + "َا","â","Fatha + alif : « a » long"],[c + "ِي","î","Kasra + yâ' : « i » long"],[c + "ُو","û","Damma + wâw : « ou » long"]].forEach(v => {
    h += '<div class="vrow"><span class="v-ar" lang="ar">' + v[0] + '</span><span class="v-t"><b>' + lat + v[1] + '</b><small>' + v[2] + '</small></span></div>';
  });
  h += '</div><h3 class="lsec">Bon à savoir</h3><div class="vtable">'
    + '<div class="vrow"><span class="v-ar" lang="ar">ء</span><span class="v-t"><b>Hamza</b><small>Un coup de glotte, comme la coupure dans « ah-oh ». Elle se pose souvent sur un alif (أ إ), un wâw (ؤ) ou un yâ\' (ئ).</small></span></div>'
    + '<div class="vrow"><span class="v-ar" lang="ar">ة</span><span class="v-t"><b>Tâ\' marbûṭa</b><small>Un « t » en fin de mot, souvent prononcé « a » quand on s’arrête (رَحْمَة : raḥma).</small></span></div>'
    + '<div class="vrow"><span class="v-ar" lang="ar">لا</span><span class="v-t"><b>Lâm-alif</b><small>Quand lâm est suivi d’alif, les deux lettres forment ce signe unique : « lâ ».</small></span></div>'
    + '<div class="vrow"><span class="v-ar" lang="ar">ال</span><span class="v-t"><b>L’article « al »</b><small>Devant certaines lettres (dites solaires, comme ر س ش ن), le « l » ne se prononce pas et la lettre suivante est doublée : الرَّحْمَن se lit ar-raḥmân.</small></span></div></div></div>';
  main.innerHTML = h;
  main.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { lv.vl = +b.dataset.v; const y = main.scrollTop; learnVowels(); main.scrollTop = y; });
}
export let syl = null;
export function newSyl(){
  const pool = [];
  for (let n = 0; n < 2 + Math.floor(Math.random() * 2); n++){
    const i = 1 + Math.floor(Math.random() * 27), L = LET[i];
    const k = Math.floor(Math.random() * 6);
    const V = [["َ","a"],["ِ","i"],["ُ","u"],["َا","â"],["ِي","î"],["ُو","û"]][k];
    pool.push([L[0] + V[0], L[3] + V[1]]);
  }
  syl = {ar: pool.map(p => p[0]).join(""), tr: pool.map(p => p[1]).join("-"), shown: false};
}
export function learnSyll(){
  if (!syl) newSyl();
  let h = '<div class="lwrap"><p class="lintro">Lisez la syllabe à voix haute, puis vérifiez la réponse. Ces combinaisons servent à s’entraîner et ne sont pas toujours de vrais mots.</p>';
  h += '<div class="scard"><span class="sy-ar" lang="ar">' + syl.ar + '</span><span class="sy-tr">' + (syl.shown ? syl.tr : "?") + '</span></div>';
  h += '<div class="qnav"><button class="btn ghost" id="sShow">Voir la réponse</button><button class="btn" id="sNext">Suivante ›</button></div></div>';
  main.innerHTML = h;
  $("sShow").onclick = () => { syl.shown = true; learnSyll(); };
  $("sNext").onclick = () => { newSyl(); learnSyll(); };
}
export function learnList(rows, intro, flip){
  let h = '<div class="lwrap"><p class="lintro">' + esc(intro) + '</p><div class="plist">';
  rows.forEach((r, i) => { h += '<button class="pcard' + (flip ? " flip" : "") + '" data-i="' + i + '"><span class="p-ar" lang="ar">' + r[0] + '</span><span class="p-tr">' + esc(r[1]) + '</span><span class="p-fr">' + esc(r[2]) + '</span></button>'; });
  h += '</div></div>';
  main.innerHTML = h;
  if (flip) main.querySelectorAll(".pcard").forEach(b => b.onclick = () => b.classList.toggle("open"));
}
export function learnRead(){
  if (!Q){
    main.innerHTML = '<div class="qwrap"><p class="qmsg">Chargement…</p></div>';
    loadQuran().then(() => { if (cur === "learn" && lv.mode === "read") learnRead(); }).catch(() => { main.innerHTML = '<div class="qwrap"><p class="qmsg">Le texte du Coran n’est pas disponible pour le moment.</p></div>'; });
    return;
  }
  const R = READ[lv.r];
  let h = '<div class="lwrap"><div class="qtabs">';
  READ.forEach((x, i) => { h += '<button data-r="' + i + '" class="' + (i === lv.r ? "on" : "") + '">' + SURA_TR[x.s - 1] + '</button>'; });
  h += '</div><p class="lintro">Touchez ▶ pour écouter chaque verset, puis répétez en suivant le texte arabe et sa translittération.</p><div class="rlist">';
  Q[R.s].forEach((t, i) => {
    let txt = t; if (i === 0 && R.s !== 1){ const m = txt.match(BASM_RE); if (m) txt = txt.slice(m[0].length); }
    h += '<div class="rrow"><button class="rplay" data-g="' + (R.g + i) + '" aria-label="Écouter le verset ' + (i + 1) + '">▶</button><div class="rtx"><p class="r-ar" lang="ar">' + esc(txt) + ' <span class="an">﴿' + an(i + 1) + '﴾</span></p><p class="r-tr">' + esc(R.t[i] || "") + '</p></div></div>';
  });
  h += '</div><p class="qcredit">Texte : Tanzil · Récitation : Mishary Rashid Al-Afasy</p></div>';
  main.innerHTML = h;
  main.querySelectorAll("[data-r]").forEach(b => b.onclick = () => openLearn("read", {r: +b.dataset.r}));
  main.querySelectorAll(".rplay").forEach(b => b.onclick = () => learnPlay(b, QA(+b.dataset.g)));
}
export function pickLetter(st){
  const w = LET.map((_, i) => 1 + 3 * (st.miss[i] || 0));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 28; i++){ r -= w[i]; if (r <= 0) return i; }
  return 27;
}
export function newQ(qz){
  const st = LS(), i = pickLetter(st), fi = Math.floor(Math.random() * 4);
  const ch = new Set([i]); while (ch.size < 4) ch.add(Math.floor(Math.random() * 28));
  qz.cur = {i, fi, choices: [...ch].sort(() => Math.random() - .5), ans: null};
}
export function learnQuiz(){
  if (!lv.qz){ lv.qz = {n: 0, score: 0}; newQ(lv.qz); }
  const qz = lv.qz;
  if (qz.n >= 10){
    const st = LS(); if (qz.score > st.best){ st.best = qz.score; lsave(st); }
    main.innerHTML = '<div class="lwrap"><div class="scard"><span class="sy-ar">' + qz.score + ' / 10</span><span class="sy-tr">' + (qz.score >= 8 ? "Excellent, mâ shâ'a-llâh !" : qz.score >= 5 ? "Bien ! Continuez à réviser." : "Revoyez l’alphabet, puis réessayez.") + '</span></div><div class="qnav"><button class="btn ghost" id="qzA">Revoir l’alphabet</button><button class="btn" id="qzR">Recommencer</button></div><p class="lnote">Les lettres ratées reviendront plus souvent dans les prochains quiz.</p></div>';
    $("qzA").onclick = () => openLearn("alpha");
    $("qzR").onclick = () => openLearn("quiz", {qz: null});
    return;
  }
  const c = qz.cur, L = LET[c.i], form = forms(L[0])[c.fi];
  let h = '<div class="lwrap"><div class="lprog"><span class="bar"><i style="width:' + (qz.n * 10) + '%"></i></span><span>Question ' + (qz.n + 1) + ' / 10 · score ' + qz.score + '</span></div>';
  h += '<div class="scard"><span class="sy-ar" lang="ar">' + form + '</span><span class="sy-tr">Quelle est cette lettre ? <small>(forme ' + ["isolée","de début","du milieu","de fin"][c.fi] + ')</small></span></div><div class="qchoices">';
  c.choices.forEach(k => {
    let cls = "";
    if (c.ans !== null){ if (k === c.i) cls = "ok"; else if (k === c.ans) cls = "ko"; }
    h += '<button class="qc ' + cls + '" data-k="' + k + '"' + (c.ans !== null ? " disabled" : "") + '>' + LET[k][2] + ' <small>(' + LET[k][3] + ')</small></button>';
  });
  h += '</div>';
  if (c.ans !== null) h += '<div class="qnav"><span></span><button class="btn" id="qzN">' + (qz.n === 9 ? "Voir le résultat" : "Suivante") + ' ›</button></div>';
  h += '</div>';
  main.innerHTML = h;
  main.querySelectorAll(".qc").forEach(b => b.onclick = () => {
    const k = +b.dataset.k; c.ans = k;
    const st = LS();
    if (k === c.i){ qz.score++; if (st.miss[c.i]) st.miss[c.i]--; buzz(false); }
    else { st.miss[c.i] = (st.miss[c.i] || 0) + 1; }
    lsave(st); learnQuiz();
  });
  const nx = $("qzN"); if (nx) nx.onclick = () => { qz.n++; if (qz.n < 10) newQ(qz); learnQuiz(); };
}

// Mise en route : appelée par app.js au démarrage, dans l’ordre d’origine
export function init(){
  player.addEventListener("ended", () => { if (lp) lpReset(); });
  player.addEventListener("error", () => {
    if (!lp) return;
    if (lp._a < lp._u.length - 1){ lp._a++; player.src = lp._u[lp._a]; const p = player.play(); if (p && p.catch) p.catch(() => {}); }
    else { lp.classList.add("err"); lpReset(); }
  });
}
