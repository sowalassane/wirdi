// Wirdî · Horaires de prière et qibla
import { $, SESS, app, cur, esc, main, root, store } from "./base.js";
import { HISN, hv } from "./citadelle.js";
import { SURA_TR, norm, qToast, qv } from "./coran.js";
import { LTITLE, PHR, lv } from "./apprendre.js";
import { buzz, render } from "./app.js";

// ---------- Horaires de prière & qibla ----------
export const PRAYERS = [
 ["fajr", "الْفَجْر", "Fajr"], ["sunrise", "الشُّرُوق", "Lever du soleil"], ["dhuhr", "الظُّهْر", "Dhuhr"],
 ["asr", "الْعَصْر", "Asr"], ["maghrib", "الْمَغْرِب", "Maghrib"], ["isha", "الْعِشَاء", "Isha"]
];
export const METHODS = {
 custom: {name: "Personnalisée", fajr: 18, isha: 15},
 uoif: {name: "UOIF / Musulmans de France (12°)", fajr: 12, isha: 12},
 paris: {name: "Grande Mosquée de Paris (18°)", fajr: 18, isha: 18},
 mwl: {name: "Ligue islamique mondiale (18° / 17°)", fajr: 18, isha: 17},
 isna: {name: "Amérique du Nord – ISNA (15°)", fajr: 15, isha: 15},
 egypt: {name: "Égypte (19,5° / 17,5°)", fajr: 19.5, isha: 17.5},
 makkah: {name: "Umm al-Qura, La Mecque (18,5° / +90 min)", fajr: 18.5, ishaMin: 90}
};
export const CITIES = [
 ["Houilles", 48.923, 2.189, "Europe/Paris"], ["Paris", 48.857, 2.352, "Europe/Paris"], ["Sartrouville", 48.937, 2.164, "Europe/Paris"],
 ["Argenteuil", 48.947, 2.248, "Europe/Paris"], ["Nanterre", 48.892, 2.207, "Europe/Paris"], ["Saint-Denis", 48.936, 2.357, "Europe/Paris"],
 ["Créteil", 48.790, 2.455, "Europe/Paris"], ["Évry", 48.629, 2.441, "Europe/Paris"], ["Cergy", 49.036, 2.063, "Europe/Paris"],
 ["Mantes-la-Jolie", 48.991, 1.718, "Europe/Paris"], ["Versailles", 48.805, 2.120, "Europe/Paris"], ["Lyon", 45.764, 4.836, "Europe/Paris"],
 ["Marseille", 43.296, 5.370, "Europe/Paris"], ["Lille", 50.629, 3.057, "Europe/Paris"], ["Toulouse", 43.605, 1.444, "Europe/Paris"],
 ["Bordeaux", 44.838, -0.579, "Europe/Paris"], ["Nantes", 47.218, -1.554, "Europe/Paris"], ["Strasbourg", 48.573, 7.752, "Europe/Paris"],
 ["Montpellier", 43.611, 3.877, "Europe/Paris"], ["Nice", 43.710, 7.262, "Europe/Paris"], ["Rouen", 49.443, 1.099, "Europe/Paris"],
 ["Rennes", 48.117, -1.678, "Europe/Paris"], ["Grenoble", 45.188, 5.724, "Europe/Paris"], ["Le Havre", 49.494, 0.108, "Europe/Paris"],
 ["Bruxelles", 50.850, 4.352, "Europe/Brussels"], ["Genève", 46.204, 6.143, "Europe/Zurich"], ["Montréal", 45.502, -73.567, "America/Toronto"],
 ["Dakar", 14.716, -17.467, "Africa/Dakar"], ["Thiès", 14.790, -16.926, "Africa/Dakar"], ["Touba", 14.850, -15.883, "Africa/Dakar"],
 ["Saint-Louis (Sénégal)", 16.018, -16.489, "Africa/Dakar"], ["Kaolack", 14.152, -16.073, "Africa/Dakar"], ["Ziguinchor", 12.583, -16.272, "Africa/Dakar"],
 ["Bamako", 12.639, -8.003, "Africa/Bamako"], ["Nouakchott", 18.079, -15.965, "Africa/Nouakchott"], ["Conakry", 9.641, -13.578, "Africa/Conakry"],
 ["Abidjan", 5.360, -4.008, "Africa/Abidjan"], ["Casablanca", 33.573, -7.590, "Africa/Casablanca"], ["Rabat", 34.020, -6.841, "Africa/Casablanca"],
 ["Alger", 36.754, 3.059, "Africa/Algiers"], ["Tunis", 36.806, 10.181, "Africa/Tunis"], ["La Mecque", 21.423, 39.826, "Asia/Riyadh"],
 ["Médine", 24.467, 39.611, "Asia/Riyadh"],
 ["Pikine", 14.755, -17.390, "Africa/Dakar"], ["Guédiawaye", 14.777, -17.399, "Africa/Dakar"], ["Rufisque", 14.716, -17.273, "Africa/Dakar"],
 ["Mbour", 14.420, -16.964, "Africa/Dakar"], ["Tivaouane", 14.951, -16.817, "Africa/Dakar"], ["Mbacké", 14.791, -15.908, "Africa/Dakar"],
 ["Diourbel", 14.655, -16.231, "Africa/Dakar"], ["Louga", 15.619, -16.224, "Africa/Dakar"], ["Fatick", 14.339, -16.411, "Africa/Dakar"],
 ["Kaffrine", 14.106, -15.550, "Africa/Dakar"], ["Tambacounda", 13.771, -13.668, "Africa/Dakar"], ["Kolda", 12.894, -14.941, "Africa/Dakar"],
 ["Sédhiou", 12.708, -15.557, "Africa/Dakar"], ["Kédougou", 12.557, -12.175, "Africa/Dakar"], ["Matam", 15.656, -13.255, "Africa/Dakar"],
 ["Richard-Toll", 16.462, -15.700, "Africa/Dakar"], ["Podor", 16.652, -14.959, "Africa/Dakar"], ["Médina Baye (Kaolack)", 14.155, -16.085, "Africa/Dakar"],
 ["Ndiassane", 14.930, -16.810, "Africa/Dakar"], ["Darou Mousty", 15.050, -16.050, "Africa/Dakar"], ["Banjul", 13.454, -16.579, "Africa/Banjul"],
 ["Serekunda", 13.438, -16.678, "Africa/Banjul"], ["Bissau", 11.864, -15.598, "Africa/Bissau"], ["Praia", 14.933, -23.513, "Atlantic/Cape_Verde"],
 ["Nouadhibou", 20.942, -17.038, "Africa/Nouakchott"], ["Kaédi", 16.150, -13.505, "Africa/Nouakchott"], ["Rosso", 16.513, -15.805, "Africa/Nouakchott"],
 ["Kiffa", 16.620, -11.404, "Africa/Nouakchott"], ["Kayes", 14.447, -11.445, "Africa/Bamako"], ["Ségou", 13.431, -6.259, "Africa/Bamako"],
 ["Sikasso", 11.317, -5.666, "Africa/Bamako"], ["Mopti", 14.494, -4.182, "Africa/Bamako"], ["Tombouctou", 16.773, -3.007, "Africa/Bamako"],
 ["Gao", 16.272, -0.044, "Africa/Bamako"], ["Koulikoro", 12.863, -7.560, "Africa/Bamako"], ["Labé", 11.318, -12.283, "Africa/Conakry"],
 ["Kankan", 10.385, -9.306, "Africa/Conakry"], ["Kindia", 10.057, -12.865, "Africa/Conakry"], ["Nzérékoré", 7.756, -8.818, "Africa/Conakry"],
 ["Freetown", 8.484, -13.234, "Africa/Freetown"], ["Monrovia", 6.301, -10.797, "Africa/Monrovia"], ["Bouaké", 7.690, -5.031, "Africa/Abidjan"],
 ["Yamoussoukro", 6.828, -5.290, "Africa/Abidjan"], ["Korhogo", 9.458, -5.630, "Africa/Abidjan"], ["Daloa", 6.877, -6.450, "Africa/Abidjan"],
 ["San-Pédro", 4.748, -6.636, "Africa/Abidjan"], ["Ouagadougou", 12.371, -1.520, "Africa/Ouagadougou"], ["Bobo-Dioulasso", 11.177, -4.297, "Africa/Ouagadougou"],
 ["Niamey", 13.512, 2.112, "Africa/Niamey"], ["Zinder", 13.806, 8.988, "Africa/Niamey"], ["Maradi", 13.500, 7.102, "Africa/Niamey"],
 ["Agadez", 16.974, 7.991, "Africa/Niamey"], ["Accra", 5.604, -0.187, "Africa/Accra"], ["Kumasi", 6.688, -1.624, "Africa/Accra"],
 ["Tamale", 9.403, -0.843, "Africa/Accra"], ["Lomé", 6.131, 1.223, "Africa/Lome"], ["Sokodé", 8.983, 1.133, "Africa/Lome"],
 ["Cotonou", 6.366, 2.418, "Africa/Porto-Novo"], ["Porto-Novo", 6.497, 2.605, "Africa/Porto-Novo"], ["Parakou", 9.337, 2.630, "Africa/Porto-Novo"],
 ["Lagos", 6.524, 3.379, "Africa/Lagos"], ["Abuja", 9.076, 7.398, "Africa/Lagos"], ["Kano", 12.002, 8.592, "Africa/Lagos"],
 ["Sokoto", 13.006, 5.247, "Africa/Lagos"], ["Maiduguri", 11.833, 13.151, "Africa/Lagos"], ["Douala", 4.051, 9.768, "Africa/Douala"],
 ["Yaoundé", 3.848, 11.502, "Africa/Douala"], ["Garoua", 9.301, 13.397, "Africa/Douala"], ["Maroua", 10.591, 14.316, "Africa/Douala"],
 ["Ngaoundéré", 7.323, 13.584, "Africa/Douala"], ["N’Djamena", 12.134, 15.056, "Africa/Ndjamena"], ["Abéché", 13.829, 20.832, "Africa/Ndjamena"],
 ["Bangui", 4.394, 18.558, "Africa/Bangui"], ["Libreville", 0.416, 9.467, "Africa/Libreville"], ["Brazzaville", -4.263, 15.242, "Africa/Brazzaville"],
 ["Pointe-Noire", -4.778, 11.863, "Africa/Brazzaville"], ["Kinshasa", -4.441, 15.266, "Africa/Kinshasa"], ["Lubumbashi", -11.664, 27.483, "Africa/Lubumbashi"],
 ["Kigali", -1.944, 30.062, "Africa/Kigali"], ["Bujumbura", -3.382, 29.361, "Africa/Bujumbura"], ["Marrakech", 31.629, -7.981, "Africa/Casablanca"],
 ["Fès", 34.033, -5.000, "Africa/Casablanca"], ["Tanger", 35.759, -5.834, "Africa/Casablanca"], ["Agadir", 30.428, -9.598, "Africa/Casablanca"],
 ["Oujda", 34.682, -1.908, "Africa/Casablanca"], ["Meknès", 33.895, -5.555, "Africa/Casablanca"], ["Laâyoune", 27.125, -13.163, "Africa/El_Aaiun"],
 ["Oran", 35.697, -0.633, "Africa/Algiers"], ["Constantine", 36.365, 6.615, "Africa/Algiers"], ["Annaba", 36.900, 7.767, "Africa/Algiers"],
 ["Tlemcen", 34.878, -1.315, "Africa/Algiers"], ["Sfax", 34.740, 10.760, "Africa/Tunis"], ["Sousse", 35.826, 10.637, "Africa/Tunis"],
 ["Kairouan", 35.678, 10.096, "Africa/Tunis"], ["Tripoli", 32.887, 13.191, "Africa/Tripoli"], ["Benghazi", 32.117, 20.067, "Africa/Tripoli"],
 ["Le Caire", 30.044, 31.236, "Africa/Cairo"], ["Alexandrie", 31.201, 29.919, "Africa/Cairo"], ["Khartoum", 15.501, 32.560, "Africa/Khartoum"],
 ["Addis-Abeba", 9.005, 38.763, "Africa/Addis_Ababa"], ["Djibouti", 11.589, 43.145, "Africa/Djibouti"], ["Mogadiscio", 2.047, 45.318, "Africa/Mogadishu"],
 ["Hargeisa", 9.560, 44.065, "Africa/Mogadishu"], ["Nairobi", -1.286, 36.817, "Africa/Nairobi"], ["Mombasa", -4.043, 39.668, "Africa/Nairobi"],
 ["Kampala", 0.347, 32.582, "Africa/Kampala"], ["Dar es Salaam", -6.792, 39.208, "Africa/Dar_es_Salaam"], ["Zanzibar", -6.165, 39.199, "Africa/Dar_es_Salaam"],
 ["Moroni", -11.702, 43.256, "Indian/Comoro"], ["Mamoudzou", -12.781, 45.228, "Indian/Mayotte"], ["Antananarivo", -18.879, 47.508, "Indian/Antananarivo"],
 ["Port-Louis", -20.161, 57.499, "Indian/Mauritius"], ["Saint-Denis (La Réunion)", -20.882, 55.451, "Indian/Reunion"], ["Maputo", -25.966, 32.573, "Africa/Maputo"],
 ["Johannesburg", -26.204, 28.047, "Africa/Johannesburg"], ["Le Cap", -33.925, 18.424, "Africa/Johannesburg"]
];
export const COUNTRY = {"Europe/Paris": "France", "Europe/Brussels": "Belgique", "Europe/Zurich": "Suisse", "America/Toronto": "Canada", "Asia/Riyadh": "Arabie saoudite", "Africa/Dakar": "Sénégal", "Africa/Banjul": "Gambie", "Africa/Bissau": "Guinée-Bissau", "Atlantic/Cape_Verde": "Cap-Vert", "Africa/Nouakchott": "Mauritanie", "Africa/Bamako": "Mali", "Africa/Conakry": "Guinée", "Africa/Freetown": "Sierra Leone", "Africa/Monrovia": "Liberia", "Africa/Abidjan": "Côte d’Ivoire", "Africa/Ouagadougou": "Burkina Faso", "Africa/Niamey": "Niger", "Africa/Accra": "Ghana", "Africa/Lome": "Togo", "Africa/Porto-Novo": "Bénin", "Africa/Lagos": "Nigeria", "Africa/Douala": "Cameroun", "Africa/Ndjamena": "Tchad", "Africa/Bangui": "Centrafrique", "Africa/Libreville": "Gabon", "Africa/Brazzaville": "Congo", "Africa/Kinshasa": "RD Congo", "Africa/Lubumbashi": "RD Congo", "Africa/Kigali": "Rwanda", "Africa/Bujumbura": "Burundi", "Africa/Casablanca": "Maroc", "Africa/El_Aaiun": "Maroc", "Africa/Algiers": "Algérie", "Africa/Tunis": "Tunisie", "Africa/Tripoli": "Libye", "Africa/Cairo": "Égypte", "Africa/Khartoum": "Soudan", "Africa/Addis_Ababa": "Éthiopie", "Africa/Djibouti": "Djibouti", "Africa/Mogadishu": "Somalie", "Africa/Nairobi": "Kenya", "Africa/Kampala": "Ouganda", "Africa/Dar_es_Salaam": "Tanzanie", "Indian/Comoro": "Comores", "Indian/Mayotte": "Mayotte", "Indian/Antananarivo": "Madagascar", "Indian/Mauritius": "Maurice", "Indian/Reunion": "La Réunion", "Africa/Maputo": "Mozambique", "Africa/Johannesburg": "Afrique du Sud"};
export const cityCountry = c => COUNTRY[c[3]] || "";
export const KAABA = [21.4225, 39.8262];
export const PT_DEF = {method: "custom", fajr: 18, isha: 15, asr: 1, adj: {fajr: 0, sunrise: 0, dhuhr: 1, asr: 0, maghrib: 3, isha: 0}, ishaMinTime: "19:20", iqama: false, iq: {fajr: 20, dhuhr: 10, asr: 10, maghrib: 5, isha: 0}};
export function ptGet(){ const s = store.get("wirdi-pt", {}); return Object.assign({}, PT_DEF, s, {adj: Object.assign({}, PT_DEF.adj, s.adj || {}), iq: Object.assign({}, PT_DEF.iq, s.iq || {})}); }
export function ptSet(p){ store.set("wirdi-pt", p); }
export function locGet(){ return store.get("wirdi-loc", null); }
export function locSet(l){ store.set("wirdi-loc", l); }

export const dr = d => d * Math.PI / 180, rd = r => r * 180 / Math.PI;
export function sunPos(jd){
  const D = jd - 2451545.0;
  const g = (357.529 + 0.98560028 * D) % 360, q = (280.459 + 0.98564736 * D) % 360;
  const L = (q + 1.915 * Math.sin(dr(g)) + 0.020 * Math.sin(dr(2 * g))) % 360;
  const e = 23.439 - 0.00000036 * D;
  let RA = rd(Math.atan2(Math.cos(dr(e)) * Math.sin(dr(L)), Math.cos(dr(L)))) / 15;
  RA = ((RA % 24) + 24) % 24;
  const decl = rd(Math.asin(Math.sin(dr(e)) * Math.sin(dr(L))));
  let eqt = q / 15 - RA; eqt = ((eqt + 12) % 24 + 24) % 24 - 12;
  return {decl, eqt};
}
export function julian(y, m, d){ if (m <= 2){ y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
export function tzOffset(tz, date){
  try {
    const p = new Intl.DateTimeFormat("en-US", {timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit"}).formatToParts(date);
    const g = t => +p.find(x => x.type === t).value;
    return (Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute")) - Math.floor(date.getTime() / 60000) * 60000) / 3600000;
  } catch(e){ return -date.getTimezoneOffset() / 60; }
}
// Renvoie les horaires (objets Date) pour la date civile y-m-d au lieu donné
export function prayerTimes(y, m, d, loc, P){
  const lat = loc.lat, lng = loc.lng;
  const M = METHODS[P.method] || METHODS.custom;
  const fa = P.method === "custom" ? +P.fajr : M.fajr, ia = P.method === "custom" ? +P.isha : M.isha;
  const jd = julian(y, m, d) - lng / (15 * 24);
  const mid = t => (12 - sunPos(jd + t).eqt + 24) % 24;
  const at = (a, t, ccw) => {
    const s = sunPos(jd + t);
    const v = (-Math.sin(dr(a)) - Math.sin(dr(s.decl)) * Math.sin(dr(lat))) / (Math.cos(dr(s.decl)) * Math.cos(dr(lat)));
    if (v < -1 || v > 1) return NaN;
    const T = rd(Math.acos(v)) / 15;
    return mid(t) + (ccw ? -T : T);
  };
  const asrT = (f, t) => { const s = sunPos(jd + t); return at(-rd(Math.atan(1 / (f + Math.tan(dr(Math.abs(lat - s.decl)))))), t, false); };
  const t = {fajr: at(fa, 5 / 24, true), sunrise: at(0.833, 6 / 24, true), dhuhr: mid(12 / 24), asr: asrT(+P.asr || 1, 13 / 24), maghrib: at(0.833, 18 / 24, false)};
  t.isha = M.ishaMin ? t.maghrib + M.ishaMin / 60 : at(ia, 18 / 24, false);
  // Hautes latitudes : méthode des angles (portion de la nuit)
  const night = 24 - (t.maghrib - t.sunrise);
  const fp = fa / 60 * night, ip = (M.ishaMin ? 0 : ia / 60 * night);
  if (isNaN(t.fajr) || t.sunrise - t.fajr > fp) t.fajr = t.sunrise - fp;
  if (!M.ishaMin && (isNaN(t.isha) || t.isha - t.maghrib > ip)) t.isha = t.maghrib + ip;
  const tz = loc.tz ? tzOffset(loc.tz, new Date(Date.UTC(y, m - 1, d, 12))) : -new Date(y, m - 1, d, 12).getTimezoneOffset() / 60;
  const out = {};
  for (const k in t){
    let h = t[k] + tz - lng / 15;
    let mins = Math.round(h * 60) + (+P.adj[k] || 0);
    if (k === "isha" && P.method === "custom" && /^\d{1,2}:\d{2}$/.test(P.ishaMinTime || "")){
      const [hh, mm] = P.ishaMinTime.split(":").map(Number); mins = Math.max(mins, hh * 60 + mm);
    }
    out[k] = new Date(Date.UTC(y, m - 1, d) + (mins - tz * 60) * 60000);
  }
  return out;
}
export function fmtTime(dt, loc){
  try { return new Intl.DateTimeFormat("fr-FR", {hour: "2-digit", minute: "2-digit", timeZone: loc.tz || undefined}).format(dt); }
  catch(e){ return String(dt.getHours()).padStart(2, "0") + ":" + String(dt.getMinutes()).padStart(2, "0"); }
}
export function locDateParts(loc, base){
  try {
    const p = new Intl.DateTimeFormat("en-CA", {timeZone: loc.tz || undefined, year: "numeric", month: "2-digit", day: "2-digit"}).formatToParts(base);
    const g = t => +p.find(x => x.type === t).value; return [g("year"), g("month"), g("day")];
  } catch(e){ return [base.getFullYear(), base.getMonth() + 1, base.getDate()]; }
}
export function qiblaBearing(lat, lng){
  const p1 = dr(lat), p2 = dr(KAABA[0]), dl = dr(KAABA[1] - lng);
  const b = rd(Math.atan2(Math.sin(dl), Math.cos(p1) * Math.tan(p2) - Math.sin(p1) * Math.cos(dl)));
  return (b + 360) % 360;
}
export function cardinal(b){ return ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"][Math.round(b / 45) % 8]; }
export function distKm(a, b, c, d){ const R = 6371, x = dr(c - a), y = dr(d - b); const h = Math.sin(x / 2) ** 2 + Math.cos(dr(a)) * Math.cos(dr(c)) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
export function nearestCity(lat, lng){ let best = null, bd = 1e9; CITIES.forEach(c => { const d = distKm(lat, lng, c[1], c[2]); if (d < bd){ bd = d; best = c; } }); return bd < 25 ? best[0] : null; }

export const pv = {mode: "home", day: 0, q: ""};
export let ptTimer = null;
export function openPray(mode){ pv.mode = mode || "home"; render(); main.scrollTop = 0; }
export function renderPray(){
  clearInterval(ptTimer);
  if (pv.mode === "city") return prayCity();
  if (pv.mode === "settings") return praySettings();
  if (pv.mode === "qibla") return prayQibla();
  stopCompass();
  const loc = locGet();
  if (!loc){
    main.innerHTML = '<div class="pwrap"><section class="pempty"><p class="pe-ar" lang="ar">مَوَاقِيتُ الصَّلَاةِ</p><p>Pour calculer les horaires de prière et la direction de la qibla, Wirdî a besoin de votre ville.</p><button class="btn" id="pGeo">📍 Utiliser ma position</button><button class="btn ghost" id="pCity">Choisir une ville</button><p class="lnote">Votre position reste sur votre téléphone : elle n’est envoyée nulle part.</p></section></div>';
    $("pGeo").onclick = geoLocate; $("pCity").onclick = () => openPray("city");
    return;
  }
  const P = ptGet(), now = new Date();
  const [y, m, d] = locDateParts(loc, new Date(now.getTime() + pv.day * 86400000));
  const T = prayerTimes(y, m, d, loc, P);
  let next = null, nextT = null;
  if (pv.day === 0){
    for (const [k] of PRAYERS){ if (k !== "sunrise" && T[k] > now){ next = k; nextT = T[k]; break; } }
    if (!next){ const [y2, m2, d2] = locDateParts(loc, new Date(now.getTime() + 86400000)); nextT = prayerTimes(y2, m2, d2, loc, P).fajr; next = "fajr"; }
  }
  const dateObj = new Date(Date.UTC(y, m - 1, d, 12));
  const dateFr = new Intl.DateTimeFormat("fr-FR", {weekday: "long", day: "numeric", month: "long", timeZone: "UTC"}).format(dateObj);
  let hj = ""; try { hj = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", {day: "numeric", month: "long", year: "numeric", timeZone: "UTC"}).format(dateObj); } catch(e){}
  let h = '<div class="pwrap">';
  if (next){
    const N = PRAYERS.find(p => p[0] === next), mins = Math.max(0, Math.round((nextT - now) / 60000));
    const cd = mins >= 60 ? Math.floor(mins / 60) + " h " + String(mins % 60).padStart(2, "0") + " min" : mins + " min";
    h += '<section class="pnext p-' + next + '"><span class="pn-l">Prochaine prière</span><span class="pn-ar" lang="ar">' + N[1] + '</span><span class="pn-fr">' + N[2] + ' · ' + fmtTime(nextT, loc) + '</span><span class="pn-cd" id="pCd">dans ' + cd + '</span>'
      + (P.iqama && P.iq[next] != null ? '<span class="pn-iq">Iqâma à ' + fmtTime(new Date(nextT.getTime() + P.iq[next] * 60000), loc) + '</span>' : '') + '</section>';
  }
  h += '<div class="ploc"><span>📍 <b>' + esc(loc.name) + '</b></span><button id="pChg">Changer</button></div>';
  h += '<div class="pday"><button id="pPrev" aria-label="Jour précédent">‹</button><span><b>' + (pv.day === 0 ? "Aujourd’hui" : pv.day === 1 ? "Demain" : pv.day === -1 ? "Hier" : "") + '</b> ' + dateFr + '<small lang="ar">' + esc(hj) + '</small></span><button id="pNext" aria-label="Jour suivant">›</button></div>';
  h += '<div class="plist">';
  let curK = null;
  if (pv.day === 0){ for (const [k] of PRAYERS){ if (k !== "sunrise" && T[k] <= now) curK = k; } }
  PRAYERS.forEach(([k, ar, fr]) => {
    const past = pv.day === 0 && T[k] <= now && k !== curK;
    h += '<div class="prow' + (k === curK ? " cur" : "") + (k === next && pv.day === 0 && T[k] > now ? " nxt" : "") + (past ? " past" : "") + (k === "sunrise" ? " sun" : "") + '"><span class="pr-n"><b>' + fr + '</b><small lang="ar">' + ar + '</small></span>'
      + (P.iqama && P.iq[k] != null ? '<span class="pr-iq">+' + P.iq[k] + '</span>' : '') + '<span class="pr-t">' + fmtTime(T[k], loc) + '</span></div>';
  });
  h += '</div>';
  const qb = qiblaBearing(loc.lat, loc.lng);
  h += '<button class="pqib" id="pQib"><span class="pq-ic"><svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M24 8l6 18h-12z" fill="#E3B65E" transform="rotate(' + Math.round(qb) + ' 24 24)"/><rect x="20.5" y="20.5" width="7" height="7" rx="1" fill="currentColor" transform="rotate(' + Math.round(qb) + ' 24 24)"/></svg></span><span class="pq-t"><b>Direction de la qibla</b><small>' + Math.round(qb) + '° depuis le nord (' + cardinal(qb) + ') · ouvrir la boussole</small></span><span class="lgo">›</span></button>';
  const M = METHODS[P.method] || METHODS.custom;
  h += '<button class="pmeth" id="pSet"><span>⚙︎ Méthode : <b>' + esc(P.method === "custom" ? "Personnalisée (Fajr " + P.fajr + "°, Isha " + P.isha + "°)" : M.name) + '</b></span><span class="lgo">›</span></button>';
  h += '<p class="lnote">Horaires calculés sur votre téléphone. Comparez-les avec ceux de votre mosquée et ajustez-les dans les réglages si besoin.</p></div>';
  main.innerHTML = h;
  $("pChg").onclick = () => openPray("city");
  $("pPrev").onclick = () => { pv.day--; renderPray(); };
  $("pNext").onclick = () => { pv.day++; renderPray(); };
  $("pQib").onclick = () => openPray("qibla");
  $("pSet").onclick = () => openPray("settings");
  if (next) ptTimer = setInterval(() => { if (cur === "pray" && pv.mode === "home") { const y0 = main.scrollTop; renderPray(); main.scrollTop = y0; } else clearInterval(ptTimer); }, 30000);
}
export function geoLocate(){
  if (!navigator.geolocation){ qToast("La localisation n’est pas disponible sur cet appareil."); return; }
  qToast("Recherche de votre position…");
  navigator.geolocation.getCurrentPosition(pos => {
    const lat = +pos.coords.latitude.toFixed(4), lng = +pos.coords.longitude.toFixed(4);
    let tz; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch(e){}
    const near = nearestCity(lat, lng);
    locSet({name: near ? near + " (ma position)" : "Ma position (" + lat.toFixed(2) + "°, " + lng.toFixed(2) + "°)", lat, lng, tz});
    pv.mode = "home"; pv.day = 0; render();
  }, err => {
    qToast(err.code === 1 ? "Localisation refusée. Autorisez-la dans les réglages du téléphone, ou choisissez votre ville dans la liste." : "Position introuvable. Choisissez votre ville dans la liste.");
    if (pv.mode !== "city") openPray("city");
  }, {enableHighAccuracy: false, timeout: 15000, maximumAge: 600000});
}
export function prayCity(){
  let h = '<div class="pwrap"><button class="btn" id="pGeo2">📍 Utiliser ma position actuelle</button><input class="qsearch" id="pQ" type="search" placeholder="Rechercher une ville ou un pays" value="' + esc(pv.q) + '"><div class="qlist" id="pCities"></div></div>';
  main.innerHTML = h;
  $("pGeo2").onclick = geoLocate;
  const fill = () => {
    const f = norm(pv.q.trim()); let s = "";
    CITIES.forEach((c, i) => { if (!f || norm(c[0]).includes(f) || (" " + norm(cityCountry(c))).includes(" " + f)) s += '<button class="qrow" data-c="' + i + '"><span class="qt"><b>' + esc(c[0]) + '</b><small>' + cityCountry(c) + '</small></span><span class="lgo">›</span></button>'; });
    $("pCities").innerHTML = s || '<p class="qmsg">Ville absente de la liste : utilisez « Ma position ».</p>';
    $("pCities").querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const c = CITIES[+b.dataset.c]; locSet({name: c[0], lat: c[1], lng: c[2], tz: c[3]}); pv.mode = "home"; pv.day = 0; render(); });
  };
  $("pQ").oninput = e => { pv.q = e.target.value; fill(); };
  fill();
}
export function praySettings(){
  const P = ptGet();
  let h = '<div class="pwrap psets"><label class="pf"><span>Méthode de calcul</span><select id="sMeth">';
  for (const k in METHODS) h += '<option value="' + k + '"' + (P.method === k ? " selected" : "") + '>' + esc(METHODS[k].name) + '</option>';
  h += '</select></label>';
  if (P.method === "custom"){
    h += '<div class="pgrid"><label class="pf"><span>Angle de Fajr (°)</span><input id="sFa" type="number" step="0.5" min="10" max="20" value="' + P.fajr + '"></label><label class="pf"><span>Angle d’Isha (°)</span><input id="sIa" type="number" step="0.5" min="10" max="20" value="' + P.isha + '"></label></div>';
    h += '<label class="pf"><span>Isha au plus tôt à (laisser vide pour désactiver)</span><input id="sImin" type="time" value="' + esc(P.ishaMinTime || "") + '"></label>';
  }
  h += '<label class="pf"><span>Asr</span><select id="sAsr"><option value="1"' + (+P.asr === 1 ? " selected" : "") + '>Majorité des écoles (ombre = 1)</option><option value="2"' + (+P.asr === 2 ? " selected" : "") + '>Hanafite (ombre = 2)</option></select></label>';
  h += '<h3 class="lsec">Ajustements (minutes)</h3><div class="pgrid">';
  PRAYERS.forEach(([k, , fr]) => { h += '<label class="pf"><span>' + fr + '</span><input data-adj="' + k + '" type="number" step="1" min="-30" max="30" value="' + (P.adj[k] || 0) + '"></label>'; });
  h += '</div><div class="set"><span>Afficher l’iqâma</span><button class="sw" id="sIq" role="switch" aria-checked="' + !!P.iqama + '"></button></div>';
  if (P.iqama){
    h += '<div class="pgrid">';
    PRAYERS.forEach(([k, , fr]) => { if (k === "sunrise") return; h += '<label class="pf"><span>Iqâma ' + fr + ' (+ min)</span><input data-iq="' + k + '" type="number" step="1" min="0" max="60" value="' + (P.iq[k] || 0) + '"></label>'; });
    h += '</div>';
  }
  h += '<button class="btn ghost" id="sReset">Rétablir les réglages par défaut</button><p class="lnote">Astuce : relevez les horaires de Fajr et d’Isha de votre mosquée (calendrier ou application Mawaqit) et ajustez les angles ou les minutes jusqu’à obtenir les mêmes heures.</p></div>';
  main.innerHTML = h;
  const save2 = () => {
    const Q = ptGet();
    Q.method = $("sMeth").value;
    if ($("sFa")) { Q.fajr = +$("sFa").value || 18; Q.isha = +$("sIa").value || 15; Q.ishaMinTime = $("sImin").value || ""; }
    Q.asr = +$("sAsr").value;
    main.querySelectorAll("[data-adj]").forEach(i => Q.adj[i.dataset.adj] = Math.max(-60, Math.min(60, Math.round(+i.value || 0))));
    main.querySelectorAll("[data-iq]").forEach(i => Q.iq[i.dataset.iq] = Math.max(0, Math.min(90, Math.round(+i.value || 0))));
    ptSet(Q);
  };
  main.querySelectorAll("input,select").forEach(el => el.onchange = () => { save2(); if (el.id === "sMeth") { const y0 = main.scrollTop; praySettings(); main.scrollTop = y0; } });
  $("sIq").onclick = () => { save2(); const Q = ptGet(); Q.iqama = !Q.iqama; ptSet(Q); const y0 = main.scrollTop; praySettings(); main.scrollTop = y0; };
  $("sReset").onclick = () => { store.set("wirdi-pt", {}); praySettings(); qToast("Réglages par défaut rétablis"); };
}
// Boussole
export let compassOn = false, lastAligned = false;
export function onOrient(e){
  let hd = null;
  if (typeof e.webkitCompassHeading === "number") hd = e.webkitCompassHeading;
  else if (e.absolute && typeof e.alpha === "number") hd = (360 - e.alpha) % 360;
  if (hd === null) return;
  const so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  hd = (hd + so + 360) % 360;
  const dial = $("cDial"), loc = locGet(); if (!dial || !loc) return;
  const qb = qiblaBearing(loc.lat, loc.lng);
  dial.style.transform = "rotate(" + (-hd) + "deg)";
  const diff = Math.abs(((qb - hd + 540) % 360) - 180);
  const ok = diff < 5;
  $("cWrap").classList.toggle("aligned", ok);
  $("cInfo").textContent = ok ? "✓ Vous êtes face à la qibla" : "Tournez-vous de " + Math.round(diff) + "° " + ((((qb - hd + 360) % 360) < 180) ? "vers la droite" : "vers la gauche");
  if (ok && !lastAligned) buzz(false);
  lastAligned = ok;
}
export function startCompass(){
  const go = () => {
    window.addEventListener("deviceorientationabsolute", onOrient, true);
    window.addEventListener("deviceorientation", onOrient, true);
    compassOn = true; $("cStart").hidden = true; $("cInfo").textContent = "Tenez le téléphone à plat, écran vers le haut.";
    setTimeout(() => { if (compassOn && $("cInfo") && /à plat/.test($("cInfo").textContent)) $("cInfo").textContent = "Boussole indisponible sur cet appareil : utilisez l’angle indiqué ci-dessous avec une boussole classique."; }, 4000);
  };
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function"){
    DeviceOrientationEvent.requestPermission().then(r => { if (r === "granted") go(); else $("cInfo").textContent = "Accès aux capteurs refusé. Autorisez-le dans les réglages du navigateur."; }).catch(() => { $("cInfo").textContent = "Impossible d’activer la boussole."; });
  } else go();
}
export function stopCompass(){ if (!compassOn) return; window.removeEventListener("deviceorientationabsolute", onOrient, true); window.removeEventListener("deviceorientation", onOrient, true); compassOn = false; }
export function prayQibla(){
  const loc = locGet(); if (!loc) return openPray("city");
  const qb = qiblaBearing(loc.lat, loc.lng), km = Math.round(distKm(loc.lat, loc.lng, KAABA[0], KAABA[1]));
  let ticks = "";
  for (let a = 0; a < 360; a += 15) ticks += '<line x1="100" y1="10" x2="100" y2="' + (a % 90 ? 17 : 24) + '" stroke="currentColor" stroke-width="' + (a % 90 ? 1.5 : 3) + '" transform="rotate(' + a + ' 100 100)" opacity=".6"/>';
  const lbl = [["N", 0], ["E", 90], ["S", 180], ["O", 270]].map(([t, a]) => '<text x="100" y="40" text-anchor="middle" font-size="15" font-weight="700" fill="' + (t === "N" ? "#C0392B" : "currentColor") + '" transform="rotate(' + a + ' 100 100)">' + t + '</text>').join("");
  let h = '<div class="pwrap"><div class="cwrap" id="cWrap"><div class="cpointer">▼</div><svg class="cdial" id="cDial" viewBox="0 0 200 200"><circle cx="100" cy="100" r="94" fill="var(--card)" stroke="var(--line)" stroke-width="2"/>' + ticks + lbl
    + '<g transform="rotate(' + qb.toFixed(1) + ' 100 100)"><line x1="100" y1="100" x2="100" y2="34" stroke="#E3B65E" stroke-width="5" stroke-linecap="round"/><rect x="91" y="22" width="18" height="18" rx="3" fill="#1E2B27" stroke="#E3B65E" stroke-width="2"/><rect x="91" y="26" width="18" height="3" fill="#E3B65E"/></g><circle cx="100" cy="100" r="6" fill="var(--green)"/></svg></div>'
    + '<p class="cinfo" id="cInfo">Activez la boussole puis tenez le téléphone à plat.</p><button class="btn" id="cStart">🧭 Activer la boussole</button>'
    + '<div class="cdata"><div><b>' + Math.round(qb) + '°</b><small>depuis le nord (' + cardinal(qb) + ')</small></div><div><b>' + km.toLocaleString("fr-FR") + ' km</b><small>jusqu’à La Mecque</small></div></div>'
    + '<p class="lnote">📍 ' + esc(loc.name) + '. Pour plus de précision : éloignez-vous des objets métalliques et des appareils électriques, et calibrez la boussole en dessinant un « 8 » dans l’air avec le téléphone.</p></div>';
  main.innerHTML = h;
  $("cStart").onclick = startCompass;
  if (compassOn) { $("cStart").hidden = true; }
}

export function setMode(){
  const home = cur === null;
  app.classList.toggle("is-home", home);
  app.classList.toggle("not-home", !home);
  app.classList.toggle("is-quran", cur === "coran");
  app.classList.toggle("is-learn", cur === "learn");
  app.classList.toggle("is-pray", cur === "pray");
  app.classList.toggle("is-hisn", cur === "hisn");
  app.classList.toggle("is-sess", !!(cur && SESS[cur]));
  const top = home || (cur === "coran" && qv.mode === "list") || (cur === "learn" && lv.mode === "home") || (cur === "pray" && pv.mode === "home");
  app.classList.toggle("show-tabs", top || (cur === "hisn" && hv.mode === "list"));
  app.classList.toggle("top-level", top);
  const tab = home ? "adhkar" : cur === "coran" ? "coran" : cur === "learn" ? "apprendre" : cur === "pray" ? "priere" : "adhkar";
  document.querySelectorAll(".tabbar [data-tab]").forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  if (home) root.removeAttribute("data-session"); else root.setAttribute("data-session", cur);
  if (cur === "coran"){ $("sTitleA").textContent = "الْقُرْآنُ الْكَرِيمُ"; $("sTitleF").textContent = qv.mode === "read" ? SURA_TR[qv.s - 1] : qv.mode === "page" || qv.mode === "mushaf" ? "Page " + qv.p : qv.mode === "verse" ? SURA_TR[qv.s - 1] : "Le Coran"; }
  else if (cur === "pray"){ $("sTitleA").textContent = "مَوَاقِيتُ الصَّلَاةِ"; $("sTitleF").textContent = pv.mode === "qibla" ? "Direction de la qibla" : pv.mode === "settings" ? "Réglages des horaires" : pv.mode === "city" ? "Choisir une ville" : "Horaires de prière"; }
  else if (cur === "learn"){ $("sTitleA").textContent = "تَعَلُّمُ الْعَرَبِيَّةِ"; $("sTitleF").textContent = lv.mode === "phr" ? PHR[lv.p][0] : LTITLE[lv.mode]; }
  else if (cur === "hisn"){ $("sTitleA").textContent = "حِصْنُ الْمُسْلِمِ"; $("sTitleF").textContent = hv.mode === "chap" && HISN ? "Chapitre " + (hv.c + 1) : hv.mode === "fav" ? "Mes favoris" : "La Citadelle du musulman"; }
  else if (!home){ $("sTitleA").textContent = SESS[cur].ar; $("sTitleF").textContent = SESS[cur].fr; }
}
