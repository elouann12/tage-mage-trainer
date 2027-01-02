// Programme de 30 minutes : 11 séances qui couvrent tous les chapitres de calcul, puis deux autres tours.
// Chaque énoncé se fait en deux temps : choisir la première ligne à écrire, puis faire le calcul.
//   Tour 1 : les signaux du jour (« quand je lis… j'écris… ») sont présentés avant les énoncés.
//   Tour 2 : les mêmes thèmes, sans les signaux au départ.
//   Tour 3 : tous les thèmes mélangés, comme à l'examen.
// Ce fichier prépare les séances ; l'affichage est dans programme-vue.js.
import { S, today, inDays, mastery, errList } from './store.js';
import { rnd, shuf } from './lib.js';
import { lineItem, METHODS, methodById } from './methodes.js';
import { buildCours, qDue } from './jour.js';

export const SEANCES = [
  { t: 'Moyennes et proportions', ch: ['rapports', 'produit-croix'], m: ['total', 'totdeux', 'bary', 'croix', 'pmult'] },
  { t: 'Pourcentages et fractions', ch: ['pourcentages', 'fractions'], m: ['coef', 'recip', 'ajout', 'compose', 'fracreste'] },
  { t: 'Dénombrement : ranger et choisir', ch: ['denombrement', 'calcul-mental'], m: ['cases', 'extrem', 'arr', 'comb', 'rep'] },
  { t: 'Dénombrement : compter malin', ch: ['denombrement', 'carres-cubes'], m: ['aumoins', 'segments', 'anag', 'chemins', 'elim'] },
  { t: 'Probabilités', ch: ['probabilites', 'relatifs'], m: ['pfav', 'contraire', 'produit', 'cond'] },
  { t: 'Vitesses', ch: ['vitesse', 'calcul-mental'], m: ['croise', 'partage', 'rattrape', 'vmoy'] },
  { t: 'Mélanges et travail', ch: ['contenance', 'productivite'], m: ['conc', 'debit', 'rythmes', 'jh'] },
  { t: 'Équations', ch: ['equations', 'systemes', 'inequations'], m: ['eqx', 'systeme', 'seuil'] },
  { t: 'Géométrie', ch: ['geometrie', 'racines'], m: ['pyth', 'thales', 'equilat', 'secteur', 'soustr', 'grille'] },
  { t: 'Nombres entiers', ch: ['divisibilite', 'premiers', 'pgcd-ppcm'], m: ['tester', 'pgcd', 'ppcm'] },
  { t: 'Suites, puissances, second degré', ch: ['suites', 'puissances', 'second-degre'], m: ['sarith', 'sgeo', 'compte', 'unites', 'sompro'] },
];
export const N = SEANCES.length, TOURS = 3, TOTAL = N * TOURS;
export const TOUR = [
  { n: 'Tour 1', s: 'Les signaux d’abord, puis les énoncés' },
  { n: 'Tour 2', s: 'Les mêmes thèmes, sans les signaux au départ' },
  { n: 'Tour 3', s: 'Tous les thèmes mélangés, comme à l’examen' },
];
export const NB = { rap: 3, obj: 8, auto: 6 };
export const ETAPES = {
  rap: { name: 'Rappel', min: 5, sub: 'les questions ratées les jours d’avant, avec d’autres nombres' },
  sig: { name: 'Les signaux du jour', min: 3, sub: 'quand je lis ceci, j’écris d’abord cela' },
  obj: { name: 'Première ligne, puis calcul', min: 16, sub: '8 énoncés : tu choisis ce que tu écris en premier, puis tu fais le calcul' },
  auto: { name: 'Calculs rapides', min: 5, sub: '6 calculs directs pour garder les automatismes' },
};
export const tourOf = n => Math.min(Math.floor(n / N), TOURS - 1);
export const seanceOf = n => SEANCES[n % N];

// Date prévue de chaque séance du tour en cours, à raison d'une par jour à partir de la prochaine.
export function dates(n = S.prog.n) {
  const fait = S.prog.hist.some(h => h.d === today()) && !S.prog.cur, out = {};
  for (let k = n; k < TOTAL; k++) out[k] = inDays(k - n + (fait ? 1 : 0));
  return out;
}

// Énoncés sans doublon : une liste d'identifiants de méthode → des énoncés « première ligne ».
// Si une méthode a trop peu de variantes, on complète avec les autres de la liste.
function enonces(ids) {
  const out = [], add = id => { for (let t = 0; t < 12; t++) { const it = lineItem(id); if (!out.some(o => o.q === it.q)) return out.push(it); } };
  ids.forEach(add);
  for (let t = 0; t < 30 && out.length < ids.length; t++) add(rnd(ids));
  return out;
}
// Rappel : le carnet d'erreurs d'abord, puis les méthodes des deux séances précédentes.
export function buildRap(n) {
  const ids = qDue('meth:').map(e => e.k.slice(5)).filter(id => methodById(id)), out = [...new Set(ids)].slice(0, NB.rap);
  const avant = shuf([n - 2, n - 1].filter(k => k >= 0).flatMap(k => seanceOf(k).m)).filter(id => !out.includes(id));
  while (out.length < NB.rap && avant.length) out.push(avant.pop());
  return enonces(out);
}
// Énoncés du jour : chaque méthode du thème au moins une fois, puis on recommence la liste dans un autre ordre. Au tour 3, tout est mélangé et les points faibles reviennent plus souvent.
export function buildObj(n) {
  const tr = tourOf(n);
  if (tr < 2) { const m = seanceOf(n).m, ids = shuf(m); while (ids.length < NB.obj) ids.push(...shuf(m)); return enonces(ids.slice(0, NB.obj)); }
  const poids = m => 1 + Math.min(errList(m.ch).length, 4) * 0.5 + (100 - (mastery(m.ch) ?? 60)) / 50, left = METHODS.slice(), ids = [];
  while (ids.length < NB.obj) { let r = Math.random() * left.reduce((s, m) => s + poids(m), 0), i = 0; for (; i < left.length - 1; i++) { r -= poids(left[i]); if (r < 0) break; } ids.push(left.splice(i, 1)[0].id); }
  return enonces(ids);
}
// Calculs rapides : ceux du thème du jour, complétés par les automatismes si le thème en a peu.
export function buildAuto(n, mk, toTest) {
  const out = buildCours({ rot: seanceOf(n).ch, weak: [] }, mk, toTest, NB.auto), base = shuf(['calcul-mental', 'fractions', 'carres-cubes', 'puissances', 'relatifs']);
  for (const it of out.length < NB.auto ? buildCours({ rot: base, weak: [] }, mk, toTest, NB.auto) : []) if (out.length < NB.auto && !out.some(o => o.q === it.q)) out.push(it);
  return out;
}
export function build(n, mk, toTest) {
  const rap = buildRap(n), pas = [];
  if (rap.length) pas.push('rap');
  if (tourOf(n) === 0) pas.push('sig');
  pas.push('obj', 'auto');
  return { v: 1, n, d: today(), t0: Date.now(), dur: 0, pas, i: 0, go: false,
    rap: { items: rap, res: [] }, obj: { items: buildObj(n), res: [] }, auto: { items: buildAuto(n, mk, toTest), res: [] } };
}
