import { rnd, ri, g, fr, shuf, fs, isP, range } from '../lib.js';

const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
// Choix d'un QCM : la bonne fraction, les pièges, puis des fractions voisines jusqu'à 5 propositions (format TAGE MAGE).
function opts(ok, traps) {
  const s = new Set([ok]);
  const val = t => { const [a, b] = String(t).split('/').map(Number); return b ? a / b : a; };
  for (const t of traps) if (s.size < 5 && t && val(t) > 0 && val(t) < 1) s.add(t); // une probabilité proposée reste entre 0 et 1
  const [n, d] = ok.includes('/') ? ok.split('/').map(Number) : [+ok, 1];
  for (const [a, b] of shuf([[n + 1, d], [n, d + 1], [Math.max(1, n - 1), d], [n * 2, d * 3], [n, d * 2], [n + 2, d + 1]])) { if (s.size >= 5) break; if (a > 0 && a < b) s.add(fs(a, b)); }
  return shuf([...s]);
}
const plural = (n, w) => `${n} ${w.split(' ').map(x => x + (n > 1 ? 's' : '')).join(' ')}`; // « 2 boules rouges »

// Cartes : jeu de 52 (13 valeurs × 4 couleurs) ou de 32 (8 valeurs : 7 à 10, valet, dame, roi, as).
const DECK = {
  52: { v: 13, desc: '52 cartes' },
  32: { v: 8, desc: '32 cartes' },
};
const CARD1 = [
  ['un cœur', d => d.v, 'une couleur sur 4'],
  ['une carte rouge', d => 2 * d.v, 'cœurs et carreaux : la moitié du jeu'],
  ['un roi', () => 4, 'un roi par couleur, donc 4'],
  ['une figure (valet, dame ou roi)', () => 12, '3 figures × 4 couleurs = 12'],
  ['le roi de cœur', () => 1, 'une seule carte'],
  ['un as ou un cœur', d => d.v + 3, `les ${'{v}'} cœurs + les 3 as qui ne sont pas des cœurs`],
  ['une figure rouge', () => 6, '3 figures × 2 couleurs rouges = 6'],
];
// Événements de référence pour l'intrus [libellé, numérateur, dénominateur]
const EVENTS = {
  '1/2': ['tirer une carte rouge (52 cartes)', 'obtenir pile avec une pièce', 'obtenir un nombre pair avec un dé', 'exactement 1 pile en 2 lancers', 'tirer un numéro pair entre 1 et 10'],
  '1/4': ['tirer un cœur (52 cartes)', 'obtenir 2 piles en 2 lancers', 'avoir 2 filles sur 2 enfants', 'tirer un pique (32 cartes)'],
  '1/6': ['obtenir un 6 avec un dé', 'faire une somme de 7 avec 2 dés', 'obtenir un double avec 2 dés'],
  '1/8': ['obtenir 3 piles en 3 lancers', 'tirer un roi (32 cartes)', 'avoir 3 garçons sur 3 enfants'],
  '3/8': ['exactement 2 piles en 3 lancers', 'exactement 1 fille sur 3 enfants', 'tirer une figure (32 cartes)'],
  '1/13': ['tirer un roi (52 cartes)', 'tirer un as (52 cartes)', 'tirer un 7 (52 cartes)'],
};
const PROPS = [
  ['un multiple de ', k => n => n % k === 0, () => rnd([3, 4, 5, 6, 7, 9, 11, 13])],
  ['un nombre premier', () => isP, () => 0],
  ['un carré parfait', () => n => Number.isInteger(Math.sqrt(n)), () => 0],
  ['un nombre pair multiple de ', k => n => n % 2 === 0 && n % k === 0, () => rnd([3, 5, 7, 13])],
];

export default {
  id: 'probabilites', short: 'P', label: 'Probabilités', tag: 'Calcul', title: 'Les probabilités',
  intro: 'Compter les cas favorables, urnes et loteries, pile ou face, cartes, dés, « tous différents » et probabilités conditionnelles (« sachant que »).',
  essentiel: [["Base", "favorables ÷ possibles ; contraire = 1 − P"], ["ET / OU", "ET indépendants : × ; OU : P(A) + P(B) − P(A et B)"], ["Au moins un", "1 − P(aucun) ; au moins deux identiques = 1 − P(tous différents)"], ["Sans remise", "2ᵉ tirage : une boule de moins ; « une rouge et une bleue » : × 2 (deux ordres)"], ["Pièces, enfants", "2ⁿ cas ; triangle 1-3-3-1, 1-4-6-4-1 ; pièce truquée : arbre"], ["Cartes, dés", "52 cartes = 4 × 13, 32 = 4 × 8 ; 2 dés = 36 cas"], ["Sachant que", "ne garde que le groupe de la condition : P(A et B) ÷ P(B), en base 100"]],
  pieges: ["Le dénominateur d’une conditionnelle est le groupe « sachant que », pas l’effectif total.", "De 0 à 104 il y a 105 numéros, et 0 est multiple de tout."],
  noPairs: true,
  lesson: [
    { h: '1 · Les généralités', p: 'Quand tous les résultats ont la même chance : <b>P = nombre de cas favorables ÷ nombre de cas possibles</b>. Une probabilité est toujours entre 0 (impossible) et 1 (certain).',
      rules: [['Contraire', 'P(pas A) = 1 − P(A)', 'P(pas de 6) = 1 − 1/6 = 5/6'], ['A ET B', 'indépendants : on multiplie', 'pile puis 6 : 1/2 × 1/6 = 1/12'], ['A OU B', 'P(A) + P(B) − P(A et B)', 'roi ou cœur : 4/52 + 13/52 − 1/52 = 16/52'], ['Au moins un', '1 − P(aucun)', 'au moins un pile en 3 lancers : 1 − 1/8 = 7/8']],
      tip: 'Dès que tu lis « au moins un », passe par le contraire : c’est presque toujours plus court.' },
    { h: 'Tous différents, au moins deux identiques', p: 'Quand n personnes choisissent chacune au hasard parmi k possibilités (mois, jours, tests…), compte les cas « tous différents » : k × (k − 1) × (k − 2)… sur kⁿ cas en tout.',
      rules: [['Tous différents', 'k × (k − 1) × … ÷ kⁿ', '3 étudiants, 3 tests : 3 × 2 × 1 ÷ 3³ = 6/27 = 2/9'], ['Au moins deux identiques', '1 − P(tous différents)', '3 personnes, 12 mois : 1 − (12 × 11 × 10) ÷ 12³ = 1 − 55/72 = 17/72'], ['Machines indépendantes', 'au moins une fonctionne = 1 − P(toutes en panne)', 'pannes 0,2 et 0,3 : 1 − 0,2 × 0,3 = 0,94']],
      tip: '« Au moins deux pareils » est presque toujours plus court par le contraire « tous différents ».' },
    { h: '2 · Les cas généraux : boules et loterie', rules: [['Compter les numéros', 'de a à b, il y a b − a + 1 nombres', 'de 0 à 104 : 105 boules'], ['Avec remise', 'le 2ᵉ tirage se fait dans l’urne complète', '5 rouges sur 8 : 5/8 × 5/8'], ['Sans remise', 'au 2ᵉ tirage, une boule de moins (et une rouge de moins)', '5/8 × 4/7 = 20/56 = 5/14']],
      trap: '0 est un multiple de tous les nombres. Et « une rouge et une bleue » sans ordre : il y a 2 ordres (RB ou BR), on double.',
      check: { q: 'Boules de 1 à 40 : probabilité de tirer un multiple de 6 ?', a: '6, 12, 18, 24, 30, 36 : 6 cas sur 40, soit 3/20.' } },
    { h: '3 · Les cas binaires : pièces et naissances', p: 'Pile/face ou garçon/fille : 2 issues de probabilité 1/2. Avec n lancers (ou n enfants), il y a <b>2ⁿ cas</b> équiprobables.',
      html: `<table class="tb"><thead><tr><th>n</th><th class="n">cas</th><th>nombre de cas avec 0, 1, 2… piles</th></tr></thead><tbody><tr><td>2</td><td class="n">4</td><td>1 · 2 · 1</td></tr><tr><td>3</td><td class="n">8</td><td>1 · 3 · 3 · 1</td></tr><tr><td>4</td><td class="n">16</td><td>1 · 4 · 6 · 4 · 1</td></tr><tr><td>5</td><td class="n">32</td><td>1 · 5 · 10 · 10 · 5 · 1</td></tr></tbody></table>`,
      tip: 'Chaque ligne se construit en additionnant les deux nombres au-dessus (triangle de Pascal). Exactement 2 piles en 4 lancers : 6/16 = 3/8.',
      trap: 'Si la pièce est truquée (pile à 0,6 par exemple), les cas ne sont plus équiprobables : dessine l’arbre et multiplie le long des branches. Exactement un pile en 2 lancers : PF ou FP, soit 0,6 × 0,4 + 0,4 × 0,6 = 0,48 (n’oublie pas les 2 ordres).',
      check: { q: 'Une famille a 4 enfants. Probabilité d’avoir au moins une fille ?', a: '1 − P(4 garçons) = 1 − 1/16 = 15/16.' } },
    { h: '4 · Le cas particulier des cartes', rules: [['52 cartes', '4 couleurs × 13 valeurs (as, 2 à 10, valet, dame, roi)', 'cœur et carreau rouges, pique et trèfle noirs'], ['32 cartes', '4 couleurs × 8 valeurs (7 à 10, valet, dame, roi, as)', 'pas de 2 à 6'], ['Figures', 'valet, dame, roi : 12 dans les deux jeux', '12/52 = 3/13 et 12/32 = 3/8']],
      trap: 'Vérifie toujours la taille du jeu dans l’énoncé : un roi, c’est 1/13 avec 52 cartes mais 1/8 avec 32.',
      check: { q: 'Deux cartes tirées sans remise dans un jeu de 52 : probabilité d’avoir deux as ?', a: '4/52 × 3/51 = 12/2 652 = 1/221.' } },
    { h: '5 · Les dés', p: 'Un dé : 6 cas. Deux dés : 6 × 6 = 36 cas, en distinguant le premier et le second dé.', rules: [['Somme 7', '(1,6) (2,5) (3,4) (4,3) (5,2) (6,1)', '6/36 = 1/6, la somme la plus probable'], ['Somme 2 ou 12', 'un seul cas', '1/36']],
      trap: 'Les 11 sommes possibles (de 2 à 12) n’ont PAS la même probabilité : il faut compter les couples.' },
    { h: 'Les dés pipés', p: 'Si certaines faces sortent plus souvent, donne un <b>poids</b> à chaque face, additionne les poids, puis divise : P(face) = poids de la face ÷ total des poids.',
      rules: [['Pairs 2 fois plus probables', 'poids 1, 2, 1, 2, 1, 2 : total 9', 'P(6) = 2/9 ; P(pair) = 6/9 = 2/3'], ['Proba proportionnelle au numéro', 'poids 1 à 6 : total 21', 'P(5) = 5/21 ; P(pair) = 12/21 = 4/7']],
      check: { q: 'Le 6 sort 3 fois plus souvent que chacune des autres faces. P(6) ?', a: 'Poids 1, 1, 1, 1, 1, 3 : total 8. P(6) = 3/8.' } },
    { h: '6 · Les probabilités conditionnelles', p: '« Sachant que… » : on ne regarde plus que le groupe décrit après « sachant que ». <b>P(A sachant B) = P(A et B) ÷ P(B)</b>. En pratique, pars d’une base 100 (ou d’un tableau) et compte.',
      rules: [['Tableau', 'filtre la ligne ou la colonne de la condition', '200 élèves, 60 filles et 30 garçons à lunettes : P(fille sachant lunettes) = 60 ÷ 90 = 2/3'], ['Base 100 (arbre)', 'calcule chaque branche en effectifs', '40 % action dont 75 % pop-corn → 30 ; 60 % autres dont 20 % pop-corn → 12. P(action sachant pop-corn) = 30 ÷ 42 = 5/7'], ['Information déjà connue', 'elle n’est plus aléatoire', 'le chat aîné est de race : P(exactement un de race) = P(le cadet ne l’est pas) = 1/2']],
      trap: 'Le dénominateur, c’est le groupe de la condition (tous ceux qui ont des lunettes, tous ceux qui ont du pop-corn), pas l’effectif total.',
      check: { q: '30 % des élèves sont en prépa, 90 % d’entre eux font de l’éco ; 55 % des élèves font de l’éco. P(prépa sachant éco) ?', a: 'Base 100 : 27 font prépa et éco, 55 font éco. 27/55.' } },
  ],
  w: { loto: 2, urne1: 1, urne2: 2, bin: 2, biais: 2, carte: 2, carte2: 1, des: 2, pipe: 1, cases: 1, cond: 3, condPct: 3, diff: 2, indep: 2, tir3: 1, de2col: 1 },
  gens: {
    loto: () => {
      let a, b, lab, k, f, fav; do { a = rnd([0, 1]); b = rnd([20, 30, 40, 50, 60, 100]); const P = rnd(PROPS); lab = P[0]; k = P[2](); f = P[1](k); fav = range(a, b).filter(f); } while (fav.length < 2);
      const N = b - a + 1;
      const ok = fs(fav.length, N), zero = a === 0 && f(0);
      return { q: `Boules numérotées de ${a} à ${b}. Probabilité de tirer ${lab}${k || ''} ?`, t: 'qcm', c: opts(ok, [fs(fav.length, N - 1), zero ? fs(fav.length - 1, N) : fs(fav.length + 1, N)]), v: ok, a: ok,
        x: `${N} boules (${b} − ${a} + 1). Cas favorables : ${fav.length <= 12 ? fav.join(', ') : fav.slice(0, 6).join(', ') + '… (' + fav.length + ')'}${zero ? ' (0 compte !)' : ''}. P = ${fav.length}/${N}${ok !== `${fav.length}/${N}` ? ' = ' + ok : ''}.` };
    },
    urne1: () => { const r = ri(2, 9), b = ri(2, 9), v = ri(0, 5), T = r + b + v, col = rnd([['rouge', r], ['bleue', b]]), ok = fs(col[1], T);
      return { q: `Une urne contient ${plural(r, 'boule rouge')}${v ? ', ' : ' et '}${plural(b, 'bleue')}${v ? ` et ${plural(v, 'verte')}` : ''}. Probabilité de tirer une boule ${col[0]} ?`, t: 'qcm', c: opts(ok, [fs(col[1], T - col[1]), fs(1, v ? 3 : 2), fs(col[1], T + 1)]), v: ok, a: ok, x: `${col[1]} boules ${col[0]}s sur ${T} en tout : ${col[1]}/${T}${ok !== `${col[1]}/${T}` ? ' = ' + ok : ''}. (${col[1]}/${T - col[1]} serait une « cote », pas une probabilité.)` }; },
    urne2: () => {
      const r = ri(3, 7), b = ri(2, 6), T = r + b, rem = Math.random() < 0.4, mix = !rem && Math.random() < 0.5;
      if (mix) { const ok = fs(2 * r * b, T * (T - 1)); return { q: `Urne : ${r} rouges et ${b} bleues. On tire 2 boules sans remise. Probabilité d’avoir une rouge et une bleue ?`, t: 'qcm', c: opts(ok, [fs(r * b, T * (T - 1)), fs(2 * r * b, T * T), fs(r * b, T * T)]), v: ok, a: ok, x: `Deux ordres possibles : RB (${r}/${T} × ${b}/${T - 1}) ou BR (${b}/${T} × ${r}/${T - 1}). Total : 2 × ${r * b}/${T * (T - 1)} = ${ok}.` }; }
      const ok = rem ? fs(r * r, T * T) : fs(r * (r - 1), T * (T - 1)), other = rem ? fs(r * (r - 1), T * (T - 1)) : fs(r * r, T * T);
      return { q: `Urne : ${r} rouges et ${b} bleues. On tire 2 boules ${rem ? 'avec' : 'sans'} remise. Probabilité d’avoir 2 rouges ?`, t: 'qcm', c: opts(ok, [other, fs(r, T), fs(2 * r, T * 2 - 1)]), v: ok, a: ok,
        x: rem ? `Avec remise, l’urne est identique au 2ᵉ tirage : ${r}/${T} × ${r}/${T} = ${ok}.` : `Sans remise : ${r}/${T} × ${r - 1}/${T - 1} = ${r * (r - 1)}/${T * (T - 1)} = ${ok}.` };
    },
    bin: () => {
      const n = ri(2, 5), w = rnd([['pièce', 'lancers', 'pile', 'piles'], ['enfant', 'enfants', 'fille', 'filles']]), kind = rnd(['exact', 'exact', 'least1', 'atleast']), tot = 2 ** n;
      if (kind === 'least1') { const ok = fs(tot - 1, tot); return { q: `${w[0] === 'pièce' ? `On lance une pièce ${n} fois` : `Une famille a ${n} enfants`}. Probabilité d’avoir au moins ${w[0] === 'pièce' ? 'un pile' : 'une fille'} ?`, t: 'qcm', c: opts(ok, [fs(1, tot), fs(n, tot), fs(1, 2), fs(n - 1, n)]), v: ok, a: ok, x: `Contraire : ${w[0] === 'pièce' ? 'aucun pile' : 'aucune fille'}, soit 1 cas sur ${tot}. P = 1 − 1/${tot} = ${ok}.` }; }
      if (kind === 'atleast') { const k = ri(1, n - 1), fav = range(k, n).reduce((s, j) => s + C(n, j), 0), ok = fs(fav, tot); return { q: `${w[0] === 'pièce' ? `${n} lancers d’une pièce` : `Une famille a ${n} enfants`}. Probabilité d’avoir au moins ${k} ${k > 1 ? w[3] : w[2]} ?`, t: 'qcm', c: opts(ok, [fs(C(n, k), tot), fs(fav - 1, tot), fs(k, n)]), v: ok, a: ok, x: `Au moins ${k} : ${range(k, n).map(j => `${C(n, j)} cas avec ${j}`).join(' + ')} = ${fav} cas sur ${tot}, soit ${ok}.` }; }
      const k = ri(0, n), ok = fs(C(n, k), tot);
      return { q: `${w[0] === 'pièce' ? `${n} lancers d’une pièce` : `Une famille a ${n} enfants`}. Probabilité d’avoir exactement ${k} ${k > 1 ? w[3] : w[2]} ?`, t: 'qcm', c: opts(ok, [fs(1, tot), fs(k || 1, n + 1), fs(C(n, k), 2 * n)]), v: ok, a: ok, x: `${tot} cas en tout (2${n === 2 ? '²' : n === 3 ? '³' : n === 4 ? '⁴' : '⁵'}). Cas avec exactement ${k} ${k > 1 ? w[3] : w[2]} : ${C(n, k)} (ligne ${n} du triangle). P = ${C(n, k)}/${tot}${ok !== `${C(n, k)}/${tot}` ? ' = ' + ok : ''}.` };
    },
    biais: () => { const p = rnd([0.6, 0.7, 0.4, 0.3, 0.8]), q = +(1 - p).toFixed(1), kind = rnd(['two', 'least', 'one']), v = kind === 'two' ? +(p * p).toFixed(2) : kind === 'one' ? +(2 * p * q).toFixed(2) : +(1 - q * q).toFixed(2);
      return { q: `Une pièce truquée tombe sur pile avec une probabilité de ${fr(p)}. On la lance 2 fois. Probabilité ${kind === 'two' ? 'd’obtenir 2 piles' : kind === 'one' ? 'd’obtenir exactement un pile' : 'd’obtenir au moins un pile'} ?`, t: 'num', v, tol: 0.001, a: fr(v), s: fr(v), d: [fr(p), fr(+(p * q).toFixed(2)), fr(+(2 * p * q).toFixed(2))],
        x: kind === 'two' ? `Les lancers sont indépendants : ${fr(p)} × ${fr(p)} = ${fr(v)}.` : kind === 'one' ? `Deux ordres : PF (${fr(p)} × ${fr(q)}) ou FP (${fr(q)} × ${fr(p)}). 2 × ${fr(+(p * q).toFixed(2))} = ${fr(v)}.` : `Contraire : 2 faces, soit ${fr(q)} × ${fr(q)} = ${fr(+(q * q).toFixed(2))}. P = 1 − ${fr(+(q * q).toFixed(2))} = ${fr(v)}.` }; },
    carte: () => { const n = rnd([52, 52, 32]), d = DECK[n], [lab, f, why] = rnd(CARD1), fav = f(d), ok = fs(fav, n), alt = fs(fav, n === 52 ? 32 : 52);
      return { q: `Jeu de ${d.desc}. Probabilité de tirer ${lab} ?`, t: 'qcm', c: opts(ok, [alt, lab.includes(' ou ') ? fs(fav + 1, n) : fs(fav, n - fav), fs(1, 4)]), v: ok, a: ok, x: `${why.replace('{v}', d.v)} : ${fav} carte${fav > 1 ? 's' : ''} sur ${n}, soit ${ok}.` }; },
    carte2: () => { const n = rnd([52, 32]), d = DECK[n], which = rnd([['deux as', 4], ['deux cœurs', d.v], ['deux rois', 4], ['deux cartes rouges', 2 * d.v]]), rem = Math.random() < 0.3, m = which[1];
      const ok = rem ? fs(m * m, n * n) : fs(m * (m - 1), n * (n - 1)), other = rem ? fs(m * (m - 1), n * (n - 1)) : fs(m * m, n * n);
      return { q: `On tire 2 cartes ${rem ? 'avec' : 'sans'} remise dans un jeu de ${d.desc}. Probabilité d’avoir ${which[0]} ?`, t: 'qcm', c: opts(ok, [other, fs(2 * m, n), fs(m, n)]), v: ok, a: ok,
        x: rem ? `${m}/${n} × ${m}/${n} = ${ok}.` : `${m}/${n} × ${m - 1}/${n - 1} = ${m * (m - 1)}/${g(n * (n - 1))} = ${ok}.` }; },
    des: () => { const s = ri(2, 12), pairs = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) pairs.push(`(${a},${b})`); const ok = fs(pairs.length, 36);
      return { q: `On lance 2 dés. Probabilité que la somme fasse ${s} ?`, t: 'qcm', c: opts(ok, [fs(1, 11), fs(pairs.length, 12), fs(Math.ceil(pairs.length / 2), 36)]), v: ok, a: ok, x: `${pairs.join(' ')} : ${pairs.length} cas sur 36, soit ${ok}. Les sommes ne sont pas équiprobables (1/11 est un piège).` }; },
    pipe: () => {
      const kind = rnd(['pair', 'num', 'six']), W = kind === 'pair' ? [1, 2, 1, 2, 1, 2] : kind === 'num' ? [1, 2, 3, 4, 5, 6] : [1, 1, 1, 1, 1, rnd([2, 3, 4, 5])], tot = W.reduce((a, b) => a + b, 0);
      const desc = kind === 'pair' ? 'les faces paires sortent 2 fois plus souvent que les impaires' : kind === 'num' ? 'la probabilité de chaque face est proportionnelle à son numéro' : `le 6 sort ${W[5]} fois plus souvent que chacune des autres faces`;
      const ev = rnd([['un 6', [6]], ['un nombre pair', [2, 4, 6]], ['un 1', [1]], ['un nombre supérieur ou égal à 5', [5, 6]]]), fav = ev[1].reduce((a, f) => a + W[f - 1], 0), ok = fs(fav, tot);
      return { q: `Un dé est truqué : ${desc}. Probabilité d’obtenir ${ev[0]} ?`, t: 'qcm', c: opts(ok, [fs(ev[1].length, 6), fs(fav, 6), fs(fav, tot + 1)]), v: ok, a: ok, x: `Poids des faces 1 à 6 : ${W.join(', ')}, total ${tot}. ${ev[1].length > 1 ? `Faces ${ev[1].join(', ')} : ${ev[1].map(f => W[f - 1]).join(' + ')} = ${fav}` : `Face ${ev[1][0]} : poids ${fav}`}. P = ${fav}/${tot}${ok !== `${fav}/${tot}` ? ' = ' + ok : ''}.` };
    },
    cond: () => {
      let N, a, p, q; do { N = rnd([100, 200, 300, 400]); a = N / 2 + rnd([-1, 0, 1]) * N / 10; p = ri(2, 9) * N / 20; q = ri(2, 9) * N / 20; } while (p >= a || q >= N - a || p === q);
      const fille = Math.random() < 0.5, num = fille ? p : q, ok = fs(num, p + q);
      return { q: `Un lycée compte ${N} élèves : ${a} filles et ${N - a} garçons. ${p} filles et ${q} garçons portent des lunettes. On choisit un élève qui porte des lunettes : probabilité que ce soit ${fille ? 'une fille' : 'un garçon'} ?`, t: 'qcm', c: opts(ok, [fs(num, fille ? a : N - a), fs(num, N), fs(p + q, N), fs(fille ? q : p, p + q)]), v: ok, a: ok,
        x: `Sachant « lunettes » : on ne garde que les ${p + q} élèves à lunettes, dont ${num} ${fille ? 'filles' : 'garçons'}. P = ${num}/${p + q}${ok !== `${num}/${p + q}` ? ' = ' + ok : ''}.` };
    },
    condPct: () => {
      let x, y, z, A, B; do { x = rnd([20, 25, 30, 40, 50, 60]); y = rnd([50, 60, 75, 80, 90]); z = rnd([10, 20, 25, 30, 40]); A = x * y / 100; B = (100 - x) * z / 100; } while (!Number.isInteger(A * 2) || !Number.isInteger(B * 2));
      const ok = fs(A * 2, (A + B) * 2);
      return { q: `${x} % des clients d’un club choisissent l’offre premium. ${y} % des clients premium renouvellent leur abonnement, contre ${z} % des autres. Un client a renouvelé : probabilité qu’il soit premium ?`, t: 'qcm', c: opts(ok, [fs(y, 100), fs(A * 2, 200), fs(x, 100), fs(B * 2, (A + B) * 2)]), v: ok, a: ok,
        x: `Base 100 clients : ${x} premium dont ${fr(A)} renouvellent ; ${100 - x} autres dont ${fr(B)} renouvellent. Sachant « renouvelé » : ${fr(A)} ÷ (${fr(A)} + ${fr(B)}) = ${fr(A)} ÷ ${fr(A + B)} = ${ok}.` };
    },
    diff: () => {
      const [n, k, lab] = rnd([[3, 3, ['étudiants', 'un test parmi 3']], [2, 6, ['amis', 'une face d’un dé']], [3, 6, ['joueurs', 'une face d’un dé (chacun lance le sien)']], [3, 12, ['personnes', 'un mois de naissance']], [2, 7, ['personnes', 'un jour de la semaine']], [3, 4, ['clients', 'une caisse parmi 4']], [3, 5, ['amis', 'une salle parmi 5']]]);
      let fav = 1; for (let i = 0; i < n; i++) fav *= k - i; const tot = k ** n, same = Math.random() < 0.5, ok = same ? fs(tot - fav, tot) : fs(fav, tot);
      return { q: `${n} ${lab[0]} choisissent chacun au hasard ${lab[1]}, indépendamment. Probabilité ${same ? 'qu’au moins deux fassent le même choix' : 'qu’ils fassent tous des choix différents'} ?`, t: 'qcm', c: opts(ok, [same ? fs(fav, tot) : fs(tot - fav, tot), fs(1, k), fs(n, k + n), fs(1, k ** (n - 1))]), v: ok, a: ok,
        x: `Cas en tout : ${k}${n === 2 ? '²' : '³'} = ${tot}. Tous différents : ${Array.from({ length: n }, (_, i) => k - i).join(' × ')} = ${fav}.${same ? ` Au moins deux identiques = 1 − ${fav}/${tot} = ${ok}.` : ` P = ${fav}/${tot} = ${ok}.`}` };
    },
    indep: () => { const a = rnd([0.1, 0.2, 0.3, 0.4]), b = rnd([0.1, 0.2, 0.3, 0.5]), kind = rnd(['least', 'both', 'one']), A = +(1 - a).toFixed(1), Bf = +(1 - b).toFixed(1);
      const v = kind === 'least' ? +(1 - a * b).toFixed(2) : kind === 'both' ? +(A * Bf).toFixed(2) : +(a * Bf + A * b).toFixed(2);
      return { q: `Deux machines indépendantes tombent en panne avec des probabilités de ${fr(a)} et ${fr(b)}. Probabilité ${kind === 'least' ? 'qu’au moins l’une des deux fonctionne' : kind === 'both' ? 'que les deux fonctionnent' : 'qu’exactement une des deux soit en panne'} ?`, t: 'num', v, tol: 0.001, a: fr(v), s: fr(v), d: [fr(+(a * b).toFixed(2)), fr(+(1 - a - b).toFixed(2)), fr(+(A + Bf - 1).toFixed(2))],
        x: kind === 'least' ? `Contraire : les deux en panne, ${fr(a)} × ${fr(b)} = ${fr(+(a * b).toFixed(2))}. P = 1 − ${fr(+(a * b).toFixed(2))} = ${fr(v)}.` : kind === 'both' ? `Chacune fonctionne : ${fr(A)} et ${fr(Bf)}. ${fr(A)} × ${fr(Bf)} = ${fr(v)}.` : `A en panne et B marche (${fr(a)} × ${fr(Bf)}) ou l’inverse (${fr(A)} × ${fr(b)}) : ${fr(+(a * Bf).toFixed(2))} + ${fr(+(A * b).toFixed(2))} = ${fr(v)}.` }; },
    tir3: () => { let c; do c = [ri(2, 5), ri(2, 4), ri(2, 4)]; while (c[0] + c[1] + c[2] > 11); const T = c[0] + c[1] + c[2], f3 = n => n * (n - 1) * (n - 2), fav = c.reduce((s, n) => s + f3(n), 0), tot = T * (T - 1) * (T - 2), ok = fs(fav, tot);
      return { q: `Un sac contient ${c[0]} boules rouges, ${c[1]} bleues et ${c[2]} vertes. On tire 3 boules sans remise. Probabilité qu’elles soient toutes de la même couleur ?`, t: 'qcm', c: opts(ok, [fs(c.reduce((s, n) => s + n ** 3, 0), T ** 3), fs(f3(c[0]), tot), fs(3, T)]), v: ok, a: ok,
        x: `On additionne les couleurs : ${c.map(n => `${n} × ${n - 1} × ${n - 2}`).join(' + ')} = ${fav}, sur ${T} × ${T - 1} × ${T - 2} = ${tot}. P = ${ok}.${c.some(n => n < 3) ? ' (Une couleur à moins de 3 boules compte pour 0.)' : ''}` }; },
    de2col: () => { const A = shuf([[2, 2, 2], [3, 2, 1], [1, 1, 4], [3, 3, 0], [4, 1, 1]])[0], B = shuf([[4, 1, 1], [3, 2, 1], [2, 3, 1], [1, 4, 1], [3, 1, 2]])[0], fav = A[0] * B[0] + A[1] * B[1] + A[2] * B[2], ok = fs(fav, 36), d = x => `${x[0]} rouge${x[0] > 1 ? 's' : ''}, ${x[1]} verte${x[1] > 1 ? 's' : ''}, ${x[2]} bleue${x[2] > 1 ? 's' : ''}`;
      return { q: `Dé A : ${d(A)}. Dé B : ${d(B)}. On lance les deux : probabilité d’obtenir la même couleur ?`, t: 'qcm', c: opts(ok, [fs(1, 3), fs(A[0] + B[0], 12), fs(fav, 12)]), v: ok, a: ok,
        x: `Rouge-rouge ${A[0]}/6 × ${B[0]}/6, vert-vert ${A[1]}/6 × ${B[1]}/6, bleu-bleu ${A[2]}/6 × ${B[2]}/6 : (${A[0] * B[0]} + ${A[1] * B[1]} + ${A[2] * B[2]})/36 = ${fav}/36${ok !== `${fav}/36` ? ' = ' + ok : ''}.` }; },
    cases: () => { const t = rnd(['range', 'coins', 'dice']);
      if (t === 'range') { const a = rnd([0, 1, 5, 10, 20]), b = a + ri(15, 120); return { q: `Combien de boules numérotées de ${a} à ${b} ?`, t: 'num', v: b - a + 1, a: String(b - a + 1), d: [b - a, b - a + 2], x: `${b} − ${a} + 1 = ${b - a + 1}. Le « + 1 » compte la première boule.` }; }
      if (t === 'coins') { const n = ri(3, 7); return { q: `Combien de résultats possibles pour ${n} lancers de pièce ?`, t: 'num', v: 2 ** n, a: String(2 ** n), d: [2 * n, n * n], x: `2 issues à chaque lancer : 2${['', '', '²', '³', '⁴', '⁵', '⁶', '⁷'][n]} = ${2 ** n}.` }; }
      const n = ri(2, 3); return { q: `Combien de résultats possibles pour ${n} dés ?`, t: 'num', v: 6 ** n, a: String(6 ** n), d: [6 * n, 6 + n], x: `6 faces par dé : 6${n === 2 ? '²' : '³'} = ${6 ** n}.` };
    },
  },
  intrus: () => {
    const keys = Object.keys(EVENTS), k = rnd(keys.filter(x => EVENTS[x].length >= 3)), good = shuf(EVENTS[k]).slice(0, 3), ok2 = rnd(keys.filter(x => x !== k)), bad = rnd(EVENTS[ok2]);
    return { q: `Trois événements ont une probabilité de ${k}. Lequel est l’intrus ?`, t: 'qcm', c: shuf([...good, bad]), v: bad, a: bad, x: `« ${bad} » a une probabilité de ${ok2}, pas ${k}.` };
  },
};
