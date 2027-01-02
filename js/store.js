// Progression : XP, niveaux, série de jours, erreurs, records, badges.
// Tout est gardé dans le navigateur (localStorage). Export / import dans les Réglages.
const KEY = 'tmt-v1';
const BASE = () => ({
  xp: 0, days: [], read: {}, best: {}, chap: {}, err: {}, badges: {},
  stats: { ok: 0, n: 0, fixed: 0 }, set: { sq: 20, cu: 12 },
  sessions: 0, perfect: 0, defi: null, defis: 0, maxStreak: 0, pairsFast: 0,
  // Ajouts (déc. 2026) : révision espacée, temps de réponse, tests chronométrés.
  // Champs nouveaux avec valeur par défaut : une ancienne progression se charge sans perte.
  srs: {}, spd: {}, tests: [],
  // Séance du jour (déc. 2026) : nombre de séances, historique, carnet d'erreurs, cartes de cours vues, séance en cours.
  daily: { n: 0, hist: [], q: [], cs: {}, cur: null },
  // Programme de 30 minutes (janv. 2027) : séances faites, historique, séance en cours.
  prog: { n: 0, hist: [], cur: null },
});
function load() {
  const d = BASE();
  try { const t = JSON.parse(localStorage.getItem(KEY) || 'null'); if (t) return { ...d, ...t, set: { ...d.set, ...t.set }, stats: { ...d.stats, ...t.stats }, daily: { ...d.daily, ...t.daily }, prog: { ...d.prog, ...t.prog } }; } catch (e) { /* stockage indisponible */ }
  return d;
}
export const S = load();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* rien */ } }
export function replace(data) { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, BASE(), data); save(); }
export function reset() { replace({}); }

// Dates locales (jamais toISOString : on veut le jour de l'utilisateur)
const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const today = () => key(new Date());
export const inDays = k => { const d = new Date(); d.setDate(d.getDate() + k); return key(d); };
export const daysUntil = k => Math.round((new Date(k + 'T12:00') - new Date(today() + 'T12:00')) / 864e5);
// Séances du jour faites d'affilée (aujourd'hui compris s'il est fait, sinon jusqu'à hier).
export function dailyStreak(s = S) {
  const set = new Set((s.daily?.hist || []).map(h => h.d)); let n = 0, i = set.has(today()) ? 0 : 1;
  while (set.has(inDays(-i))) { n++; i++; }
  return n;
}
export function streak() {
  const set = new Set(S.days); const d = new Date(); let n = 0;
  if (!set.has(key(d))) { d.setDate(d.getDate() - 1); if (!set.has(key(d))) return 0; }
  while (set.has(key(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export function last7() {
  const out = []; const d = new Date(); d.setDate(d.getDate() - 6);
  for (let i = 0; i < 7; i++) { out.push({ k: key(d), l: d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '') }); d.setDate(d.getDate() + 1); }
  return out;
}
export function markDay() {
  const t = today(); if (!S.days.includes(t)) S.days.push(t);
  if (S.days.length > 400) S.days = S.days.slice(-400);
  S.maxStreak = Math.max(S.maxStreak || 0, streak());
}

// Niveaux : il faut 50 × L × (L − 1) XP pour atteindre le niveau L.
export const xpFor = L => 50 * L * (L - 1);
export const level = xp => { let L = 1; while (xpFor(L + 1) <= xp) L++; return L; };
const RANKS = [[1, 'Karting'], [3, 'Formule 4'], [5, 'Formule 3'], [7, 'Formule 2'], [9, 'Formule 1'], [12, 'Champion du monde']];
export const rank = L => RANKS.filter(r => L >= r[0]).pop()[1];

// Réponses et erreurs. Une erreur est rangée par type de question (chapitre:générateur).
export function answer(ch, gk, ok) {
  const c = S.chap[ch] || (S.chap[ch] = { hist: [] });
  c.hist.push(ok ? 1 : 0); if (c.hist.length > 60) c.hist.shift();
  S.stats.n++; if (ok) S.stats.ok++;
  const id = ch + ':' + gk, e = S.err[id] || 0;
  if (ok) { if (e) { S.stats.fixed++; if (e > 1) S.err[id] = e - 1; else delete S.err[id]; } }
  else S.err[id] = Math.min(e + 1, 9);
}
export const mastery = ch => { const h = S.chap[ch]?.hist; return h && h.length ? Math.round(h.reduce((a, b) => a + b, 0) / h.length * 100) : null; };
export const stars = ch => { const p = S.best[ch + ':quiz']; return p == null ? 0 : p >= 100 ? 3 : p >= 80 ? 2 : p >= 60 ? 1 : 0; };
export const errList = ch => Object.entries(S.err).filter(([id, c]) => c > 0 && (!ch || id.startsWith(ch + ':')));

// Badges : [id, nom, comment l'obtenir, test]
export const BADGES = [
  ['depart', 'Feu vert', 'Terminer une première session', s => s.sessions >= 1],
  ['lecteur', 'Studieux', 'Lire 3 cours', s => Object.keys(s.read).length >= 3],
  ['bibli', 'Rat de bibliothèque', 'Lire tous les cours', (s, n) => Object.keys(s.read).length >= n],
  ['parfait', 'Sans faute', 'Faire un quiz à 10/10', s => s.perfect >= 1],
  ['parfait5', 'Machine', 'Faire 5 quiz à 10/10', s => s.perfect >= 5],
  ['serie3', 'Régulier', '3 jours d’entraînement d’affilée', s => s.maxStreak >= 3],
  ['serie7', 'Semaine complète', '7 jours d’affilée', s => s.maxStreak >= 7],
  ['serie14', 'Endurance', '14 jours d’affilée', s => s.maxStreak >= 14],
  ['chrono20', 'Pied au plancher', '20 bonnes réponses en contre-la-montre', s => Object.entries(s.best).some(([k, v]) => k.endsWith(':chrono') && v >= 20)],
  ['paires', 'Mémoire d’éléphant', 'Finir les paires sans erreur en moins de 30 s', s => s.pairsFast >= 1],
  ['cent', 'Centurion', '100 bonnes réponses', s => s.stats.ok >= 100],
  ['mille', 'Moteur rodé', '1 000 bonnes réponses', s => s.stats.ok >= 1000],
  ['mecano', 'Mécano', 'Corriger 20 erreurs', s => s.stats.fixed >= 20],
  ['jour1', 'Premier rendez-vous', 'Terminer une séance du jour', s => (s.daily?.hist || []).length >= 1],
  ['jour7', 'Rituel', '7 séances du jour d’affilée', s => dailyStreak(s) >= 7],
  ['defi7', 'Fidèle au poste', 'Réussir 7 séances du jour à 70 % ou plus', s => s.defis >= 7],
  ['test1', 'Grille de départ', 'Terminer un test chronométré', s => (s.tests || []).length >= 1],
  ['test12', 'Sous pression', '12/15 ou plus à un test chronométré', s => (s.tests || []).some(t => t.ok >= 12)],
  ['methode', 'Stratège', '10/10 à « Quelle méthode ? » (tous chapitres)', s => (s.best['meth:methode'] ?? 0) >= 100],
  ['podium', 'Podium', '3 étoiles sur 3 chapitres', (s, n, ids) => ids.filter(id => stars(id) === 3).length >= 3],
];
export function newBadges(chapIds) {
  const got = [];
  for (const [id, name, , test] of BADGES) if (!S.badges[id] && test(S, chapIds.length, chapIds)) { S.badges[id] = today(); got.push(name); }
  return got;
}

// Révision espacée (système de Leitner) : un chapitre réussi revient de plus en plus tard,
// un chapitre raté revient le lendemain. Intervalles en jours.
export const GAPS = [1, 3, 7, 14, 30, 60];
// ok / n : bonnes réponses du chapitre pendant la session qui vient de se terminer.
export function srsUpdate(ch, ok, n) {
  if (!n) return; const r = ok / n, t = today(), c = S.srs[ch];
  if (!c) { S.srs[ch] = r >= 0.8 ? { lvl: 0, due: inDays(GAPS[0]) } : { lvl: 0, due: inDays(1) }; return; }
  if (r >= 0.8 && n >= 2) { if (c.due <= t) { c.lvl = Math.min(c.lvl + 1, GAPS.length - 1); c.due = inDays(GAPS[c.lvl]); } }
  else if (r < 0.6) { c.lvl = 0; c.due = inDays(1); }
  else if (c.due <= t) c.due = inDays(1);
}
export const dueList = () => Object.entries(S.srs).filter(([, c]) => c.due <= today()).sort((a, b) => a[1].due < b[1].due ? -1 : 1).map(([k]) => k);
export const nextDue = () => Object.values(S.srs).map(c => c.due).filter(d => d > today()).sort()[0] || null;

// Temps de réponse : les 40 derniers par chapitre, en secondes (plafonnés à 180 s pour ignorer les pauses).
export function spdRec(ch, ms, ok) {
  if (!ms) return; const a = S.spd[ch] || (S.spd[ch] = []);
  a.push([Math.min(180, Math.round(ms / 100) / 10), ok ? 1 : 0]); if (a.length > 40) a.shift();
}
export function speed(ch) {
  const a = S.spd[ch]; if (!a || !a.length) return null;
  const t = a.map(x => x[0]).sort((x, y) => x - y), m = t.length, med = m % 2 ? t[(m - 1) / 2] : (t[m / 2 - 1] + t[m / 2]) / 2;
  return { med, n: m, pct: Math.round(a.reduce((s, x) => s + x[1], 0) / m * 100) };
}
