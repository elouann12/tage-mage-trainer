import { rnd, ri, g, shuf, nz, sup, problemSet } from '../lib.js';

const seq = (a, step, n, geo) => Array.from({ length: n }, (_, i) => geo ? a * step ** i : a + step * i);
const show = l => l.map(g).join(' ; ');
const ord = k => k === 1 ? '1er' : k + 'e';

const T = [
  () => { const a = ri(2, 12), r = ri(2, 9), k = ri(5, 14), last = a + (k - 1) * r;
    return { txt: `Tu ranges ${a} € dans ta tirelire la 1re semaine, puis chaque semaine ${r} € de plus que la précédente.`, def: 'Avec k le numéro de la semaine où tu ranges ' + last + ' € :', ask: `Quelle semaine ranges-tu exactement ${last} € ?`,
      eq: `${a} + (k − 1) × ${r} = ${last}`, traps: [`${a} + k × ${r} = ${last}`, `${a}k + ${r} = ${last}`, `${a} × ${r}^(k − 1) = ${last}`], sol: k, unit: '',
      steps: `(k − 1) × ${r} = ${last - a}, donc k − 1 = ${(last - a) / r} et k = ${k}.`, why: `La 1re semaine, on n’a encore rien ajouté : à la semaine k, on a ajouté ${r} € seulement (k − 1) fois.` }; },
  () => { const P0 = rnd([100, 200, 250, 500, 1000, 3000]), h = rnd([1, 2, 3, 4, 5, 6]), n = ri(3, 6), t = h * n, P = P0 * 2 ** n;
    return { txt: `Une culture compte ${g(P0)} bactéries et leur nombre double ${h > 1 ? `toutes les ${h} heures` : 'toutes les heures'}.`, def: `Avec P le nombre de bactéries au bout de ${t} h :`, ask: `Combien y a-t-il de bactéries au bout de ${t} heures ?`,
      eq: `P = ${g(P0)} × 2${sup(n)}`, traps: [`P = ${g(P0)} × 2 × ${n}`, `P = ${g(P0)} × 2${sup(t)}`, `P = ${g(P0)} + 2${sup(n)}`], sol: P, unit: '',
      steps: `${t} h = ${n} périodes de ${h} h, donc ${n} doublements : ${g(P0)} × ${2 ** n} = ${g(P)}.`, why: `On compte le nombre de doublements (${t} ÷ ${h} = ${n}) : c’est l’exposant de la suite géométrique de raison 2.` }; },
  () => { const A = ri(12, 140), B = A + ri(15, 90), N = B - A + 1;
    return { txt: `Pour demain, tu dois lire de la page ${A} à la page ${B} incluses.`, def: 'Avec N le nombre de pages à lire :', ask: 'Combien de pages dois-tu lire ?',
      eq: `N = ${B} − ${A} + 1`, traps: [`N = ${B} − ${A}`, `N = ${B} − ${A} − 1`, `N = (${B} − ${A}) ÷ 2`], sol: N, unit: 'pages',
      steps: `${B} − ${A} = ${B - A} écarts, donc ${N} pages.`, why: 'Entre A et B inclus, il y a B − A + 1 éléments : la soustraction compte les écarts, on ajoute 1 pour la première page.' }; },
  () => { const a = rnd([20, 25, 30, 40, 50]), r = rnd([5, 10, 15]), n = ri(5, 12), last = a + (n - 1) * r, S = n * (a + last) / 2;
    return { txt: `Un abonnement coûte ${a} € le 1er mois, puis ${r} € de plus chaque mois.`, def: `Avec S le total payé sur ${n} mois :`, ask: `Combien as-tu payé en tout au bout de ${n} mois ?`,
      eq: `S = ${n} × (${a} + ${last}) ÷ 2`, traps: [`S = ${n} × ${last}`, `S = ${n} × (${a} + ${r}) ÷ 2`, `S = (${a} + ${last}) ÷ 2`], sol: S, unit: '€',
      steps: `Dernier mois : ${a} + ${n - 1} × ${r} = ${last} €. S = ${n} × ${a + last} ÷ 2 = ${g(S)} €.`, why: 'Somme d’une suite arithmétique : nombre de termes × (premier + dernier) ÷ 2.' }; },
];
const P = problemSet(T);

export default {
  id: 'suites', short: 'S', label: 'Suites', tag: 'Calcul · Logique', title: 'Suites arithmétiques et géométriques',
  intro: 'Trouver n’importe quel terme, compter les éléments sans erreur d’une unité, et additionner une suite en une ligne.',
  essentiel: [['Arithmétique', 'on ajoute r : k-ième terme = 1er + (k − 1) × r'], ['Somme arithmétique', 'nombre de termes × (1er + dernier) ÷ 2'], ['1 + 2 + … + N', 'N × (N + 1) ÷ 2 : jusqu’à 100 → 5 050'], ['Compter de A à B inclus', 'B − A + 1 (de la page 40 à 80 : 41 pages)'], ['Géométrique', 'on multiplie par q : k-ième terme = 1er × q^(k − 1)'], ['Somme géométrique', '1er × (q^n − 1) ÷ (q − 1) ; si q = 2 : 2 × dernier − 1er']],
  pieges: ['Le 10e terme n’ajoute que 9 fois la raison.', 'De A à B inclus : B − A + 1, pas B − A.', 'Suite de nombres consécutifs : la somme vaut le nombre de termes × le terme du milieu.'],
  lesson: [
    { h: '1 · Suites arithmétiques', p: 'On passe d’un terme au suivant en <b>ajoutant toujours le même nombre r</b> (la raison), positif ou négatif. Exemple : 4 ; 11 ; 18 ; 25 ; … (r = 7).',
      rules: [['Un terme', 'k-ième terme = 1er + (k − 1) × r', '20e terme de 4 ; 11 ; 18 … : 4 + 19 × 7 = 137'], ['Notation U₀', 'si le 1er terme s’appelle U₀, alors Uₙ = U₀ + n × r', 'U₀ = 4 : U₁₉ = 4 + 19 × 7 = 137'], ['Raison', '(terme j − terme i) ÷ (j − i)', '3e = 10 et 8e = 35 : r = 25 ÷ 5 = 5']],
      trap: 'Attention au décalage : selon que la suite commence à U₀ ou U₁, le même terme n’a pas le même indice. Compte les « sauts », pas les termes.' },
    { h: 'Compter et additionner', rules: [['Nombre de termes', '(dernier − premier) ÷ r + 1', '7 ; 11 ; … ; 63 : 56 ÷ 4 + 1 = 15 termes'], ['De A à B inclus', 'B − A + 1', 'pages 40 à 80 : 41 pages'], ['Somme', 'nombre de termes × (premier + dernier) ÷ 2', '7 + 11 + … + 63 : 15 × 70 ÷ 2 = 525'], ['1 + 2 + … + N', 'N(N + 1) ÷ 2', '1 + … + 40 = 820']],
      tip: 'Nombres consécutifs : la somme = nombre de termes × terme du milieu. 5 nombres consécutifs autour de 30 : 28 + 29 + 30 + 31 + 32 = 5 × 30 = 150.',
      check: { q: 'Somme 5 + 9 + 13 + … + 41 ?', a: '(41 − 5) ÷ 4 + 1 = 10 termes. 10 × 46 ÷ 2 = 230.' } },
    { h: '2 · Suites géométriques', p: 'On passe d’un terme au suivant en <b>multipliant toujours par le même nombre q</b>. Exemple : 3 ; 6 ; 12 ; 24 ; … (q = 2). Ce sont les doublements, les intérêts composés, les tournois à élimination.',
      rules: [['Un terme', 'k-ième terme = 1er × q^(k − 1)', '7e terme de 3 ; 6 ; 12 … : 3 × 2⁶ = 192'], ['Somme', '1er × (q^n − 1) ÷ (q − 1)', '2 + 6 + 18 + 54 : 2 × (3⁴ − 1) ÷ 2 = 80'], ['Raccourci q = 2', 'somme = 2 × dernier − premier', '5 + 10 + … + 320 : 640 − 5 = 635']],
      trap: 'Doubler 5 fois, c’est multiplier par 2⁵ = 32, pas par 2 × 5 = 10.',
      check: { q: 'Un tournoi élimine la moitié des joueurs à chaque tour. Il reste 4 joueurs après 5 tours. Combien au départ ?', a: '4 × 2⁵ = 128 joueurs.' } },
  ],
  w: { terme: 3, raison: 2, compte: 2, somme: 3, sommeN: 2, consec: 2, geoTerme: 3, geoSomme: 2, suivant: 2, pb: 3 },
  gens: {
    terme: () => { const a = ri(-10, 20), r = nz(-6, 9), k = ri(8, 40), v = a + (k - 1) * r;
      return { q: `Suite arithmétique : ${show(seq(a, r, 4))} ; … Quel est le ${ord(k)} terme ?`, t: 'num', neg: v < 0, v, a: g(v), d: [a + k * r, a + (k + 1) * r, k * r], x: `Raison ${g(r)}. ${ord(k)} terme = ${g(a)} + ${k - 1} × ${g(r)} = ${g(v)} (on ajoute la raison ${k - 1} fois, pas ${k}).` }; },
    raison: () => { const a = ri(-5, 20), r = nz(-7, 9), i = ri(2, 6), j = i + ri(3, 9), ui = a + (i - 1) * r, uj = a + (j - 1) * r, k = j + ri(2, 8), v = a + (k - 1) * r;
      if (Math.random() < 0.5) return { q: `Dans une suite arithmétique, le ${ord(i)} terme vaut ${g(ui)} et le ${ord(j)} vaut ${g(uj)}. Quelle est la raison ?`, t: 'num', neg: r < 0, v: r, a: g(r), d: [uj - ui, r + 1], x: `Du ${ord(i)} au ${ord(j)} terme : ${j - i} sauts. r = (${g(uj)} − ${g(ui)}) ÷ ${j - i} = ${g(uj - ui)} ÷ ${j - i} = ${g(r)}.` };
      return { q: `Suite arithmétique : le ${ord(i)} terme vaut ${g(ui)} et le ${ord(j)} vaut ${g(uj)}. Que vaut le ${ord(k)} ?`, t: 'num', neg: v < 0, v, a: g(v), d: [v + r, v - r], x: `r = ${g(uj - ui)} ÷ ${j - i} = ${g(r)}. Du ${ord(j)} au ${ord(k)} : ${k - j} sauts, ${g(uj)} + ${k - j} × ${g(r)} = ${g(v)}.` }; },
    compte: () => { if (Math.random() < 0.5) { const A = ri(10, 200), B = A + ri(10, 150); return { q: `Combien de nombres entiers de ${A} à ${B} inclus ?`, t: 'num', v: B - A + 1, a: g(B - A + 1), d: [B - A, B - A - 1], x: `${B} − ${A} + 1 = ${B - A + 1}. La soustraction compte les écarts ; on ajoute 1 pour ${A}.` }; }
      const r = rnd([3, 4, 5, 6, 7, 8]), a = r * ri(2, 10), n = ri(8, 30), b = a + (n - 1) * r; return { q: `Combien de termes dans la suite ${show(seq(a, r, 3))} ; … ; ${g(b)} ?`, t: 'num', v: n, a: String(n), d: [n - 1, n + 1, Math.round(b / r)], x: `(${g(b)} − ${a}) ÷ ${r} + 1 = ${(b - a) / r} + 1 = ${n} termes.` }; },
    somme: () => { const a = ri(1, 15), r = ri(2, 7), n = ri(5, 15), last = a + (n - 1) * r, S = n * (a + last) / 2;
      return { q: `${seq(a, r, 3).map(g).join(' + ')} + … + ${g(last)} = ?`, t: 'num', v: S, a: g(S), d: [n * last, (n - 1) * (a + last) / 2, (n + 1) * (a + last) / 2].filter(Number.isInteger), x: `Nombre de termes : (${last} − ${a}) ÷ ${r} + 1 = ${n}. Somme = ${n} × (${a} + ${last}) ÷ 2 = ${g(S)}.` }; },
    sommeN: () => { const N = rnd([10, 12, 15, 20, 25, 30, 40, 50, 60, 99, 100]), S = N * (N + 1) / 2;
      return { q: `1 + 2 + 3 + … + ${N} = ?`, t: 'num', v: S, a: g(S), d: [N * N / 2, N * (N - 1) / 2].filter(Number.isInteger), x: `${N} × ${N + 1} ÷ 2 = ${g(S)}.` }; },
    consec: () => { const k = rnd([3, 5, 7, 9]), m = ri(8, 80), S = k * m, big = m + (k - 1) / 2;
      if (Math.random() < 0.5) return { q: `La somme de ${k} nombres entiers consécutifs vaut ${g(S)}. Quel est le plus grand ?`, t: 'num', v: big, a: String(big), d: [m, big + 1, big - 1], x: `Le terme du milieu vaut ${g(S)} ÷ ${k} = ${m}. Le plus grand est ${(k - 1) / 2} plus loin : ${big}.` };
      return { q: `On prend ${k} nombres consécutifs. La moyenne du plus petit et du plus grand vaut ${m}. Quelle est leur somme ?`, t: 'num', v: S, a: g(S), d: [2 * m, S + k, (k - 1) * m], x: `Pour une suite arithmétique, la moyenne du premier et du dernier = la moyenne de tous les termes = ${m}. Somme = ${k} × ${m} = ${g(S)}.` }; },
    geoTerme: () => { const q = rnd([2, 2, 3, 3, 4, 5, 10]), a = rnd([1, 2, 3, 5, 7]), k = q > 3 ? ri(3, 5) : ri(4, 8), v = a * q ** (k - 1);
      return { q: `Suite géométrique : ${show(seq(a, q, 3, true))} ; … Quel est le ${ord(k)} terme ?`, t: 'num', v, a: g(v), d: [a * q ** k, a * q * (k - 1), a * q ** (k - 2)], x: `On multiplie par ${q}. ${ord(k)} terme = ${a} × ${q}${sup(k - 1)} = ${a} × ${g(q ** (k - 1))} = ${g(v)}.` }; },
    geoSomme: () => { const q = rnd([2, 2, 3]), a = rnd([1, 2, 3, 4, 5]), n = q === 2 ? ri(5, 8) : ri(4, 5), l = seq(a, q, n, true), S = a * (q ** n - 1) / (q - 1), last = l[n - 1];
      return { q: `${show(l)} : somme de ces ${n} termes ?`, t: 'num', v: S, a: g(S), d: [2 * last, S - a, n * last], x: q === 2 ? `Raison 2 : somme = 2 × dernier − premier = 2 × ${g(last)} − ${a} = ${g(S)}.` : `Somme = ${a} × (3${sup(n)} − 1) ÷ 2 = ${a} × ${g(3 ** n - 1)} ÷ 2 = ${g(S)}.` }; },
    suivant: () => { const geo = Math.random() < 0.45, l = geo ? seq(rnd([1, 2, 3, 5]), rnd([2, 3]), 6, true) : seq(ri(-20, 30), nz(-9, 12), 6), v = l.pop(), step = geo ? l[1] / l[0] : l[1] - l[0];
      return { q: `Terme suivant : ${show(l)} ; ?`, t: 'num', neg: v < 0, v, a: g(v), d: geo ? [l[4] + (l[4] - l[3]), v + l[0]] : [v + step, l[4] * 2], x: geo ? `Géométrique : on multiplie par ${step}. ${g(l[4])} × ${step} = ${g(v)}.` : `Arithmétique : on ajoute ${g(step)}. ${g(l[4])} ${step < 0 ? '−' : '+'} ${g(Math.abs(step))} = ${g(v)}.` }; },
    pb: P.pb,
  },
  mise: P.mise,
  intrus: () => { const ari = Math.random() < 0.5, mk = geo => geo ? show(seq(rnd([1, 2, 3, 4, 5]), rnd([2, 3, 4]), 4, true)) : show(seq(ri(-5, 25), nz(-8, 12), 4));
    const good = new Set(); while (good.size < 3) good.add(mk(ari)); let bad; do bad = mk(!ari); while (good.has(bad));
    return { q: `Trois de ces suites sont ${ari ? 'géométriques' : 'arithmétiques'}. Laquelle est l’intrus ?`, t: 'qcm', c: shuf([...good, bad]), v: bad, a: bad, x: ari ? `${bad} : on ajoute toujours le même nombre, elle est arithmétique. Les autres se multiplient par un même nombre.` : `${bad} : on multiplie par un même nombre, elle est géométrique (les écarts grandissent). Les autres ont des écarts constants.` }; },
};
