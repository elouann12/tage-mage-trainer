import { rnd, ri, g, fr, shuf, problemSet, gcd } from '../lib.js';

const r2 = v => Math.round(v * 100) / 100;              // arrondi au centime / centième
const P = v => `${v > 0 ? '+' : ''}${fr(r2(v))} %`;     // « +25 % », « −5,4 % »
const cm = p => fr(r2(1 + p / 100));                    // coefficient multiplicateur
const sp = n => g(n);                                   // grands nombres avec espace
const money = v => (Number.isInteger(v) ? g(v) : fr(v));
const pts = n => `${fr(n)} point${n >= 2 ? 's' : ''}`;
const c4 = v => fr(Math.round(v * 1e4) / 1e4);         // coefficient à 4 décimales au plus

// Base 100 : opérations exprimées en fractions [libellé, numérateur, dénominateur]
const OPS = [['baisse d’un quart', 3, 4], ['baisse d’un tiers', 2, 3], ['baisse de moitié', 1, 2], ['augmente de moitié', 3, 2], ['double', 2, 1], ['triple', 3, 1], ['augmente d’un quart', 5, 4], ['augmente de 20 %', 6, 5], ['baisse de 20 %', 4, 5], ['augmente d’un tiers', 4, 3]];
const TAXES = [[10, 21], [20, 26], [0, 20], [5, 26], [25, 50], [10, 32], [20, 50], [60, 100], [0, 25], [20, 32]];
const SHARE = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10], [3, 10]];
const RECIP = [[25, 20], [100, 50], [50, 100 / 3], [20, 50 / 3], [300, 75], [400, 80], [150, 60], [10, 100 / 11]];
const INTRUS = [
  { e: '+20 %', good: ['× 1,2', 'ajouter 1/5', '× 6/5'], bad: [['+10 % puis +10 %', '1,1 × 1,1 = 1,21, soit +21 %'], ['× 0,2', 'c’est prendre 20 %, pas ajouter 20 %'], ['÷ 0,8', '÷ 0,8 = × 1,25, soit +25 %']] },
  { e: '−20 %', good: ['× 0,8', 'retirer 1/5', '× 4/5'], bad: [['−10 % puis −10 %', '0,9 × 0,9 = 0,81, soit −19 %'], ['÷ 1,2', '÷ 1,2 ≈ × 0,833, soit −16,7 %'], ['× 0,2', 'il ne resterait que 20 %']] },
  { e: '+50 %', good: ['× 1,5', 'ajouter la moitié', '× 3/2'], bad: [['+25 % puis +25 %', '1,25 × 1,25 = 1,5625, soit +56,25 %'], ['× 0,5', 'c’est diviser par 2'], ['÷ 0,5', '÷ 0,5 = × 2, soit +100 %']] },
  { e: '−25 %', good: ['× 0,75', 'retirer 1/4', '× 3/4'], bad: [['÷ 1,25', '÷ 1,25 = × 0,8, soit −20 %'], ['× 0,25', 'il ne resterait que 25 %'], ['+25 % puis −50 %', '1,25 × 0,5 = 0,625, soit −37,5 %']] },
  { e: '+100 %', good: ['× 2', 'doubler', '÷ 0,5'], bad: [['+50 % puis +50 %', '1,5 × 1,5 = 2,25, soit +125 %'], ['× 1,1', 'c’est +10 %'], ['× 100', 'c’est multiplier par 100']] },
];

const T = [
  () => { const p = rnd([10, 20, 25, 30, 40, 50]), x = 20 * ri(2, 25), B = x * (100 - p) / 100;
    return { txt: `Après une remise de ${p} %, un article coûte ${B} €.`, def: 'Avec x le prix avant remise :', ask: 'Quel était le prix avant remise ?', eq: `x × ${cm(-p)} = ${B}`, traps: [`x − ${p} = ${B}`, `x = ${B} × ${cm(p)}`, `x × ${fr(p / 100)} = ${B}`], sol: x, unit: '€',
      steps: `x = ${B} ÷ ${cm(-p)} = ${x}. Piège : ajouter ${p} % à ${B} donnerait ${fr(r2(B * (1 + p / 100)))} €, pas ${x} €.`, why: `Une remise de ${p} % multiplie le prix de départ (inconnu) par ${cm(-p)}.` }; },
  () => { const a = rnd([10, 20, 25, 50]), b = rnd([10, 20, 25, 50]), x = 400 * ri(1, 5), F = r2(x * (1 + a / 100) * (1 - b / 100));
    return { txt: `Un prix augmente de ${a} %, puis baisse de ${b} %. Il vaut alors ${money(F)} €.`, def: 'Avec x le prix de départ :', ask: 'Quel était le prix de départ ?', eq: `x × ${cm(a)} × ${cm(-b)} = ${money(F)}`, traps: [`x × ${cm(a - b)} = ${money(F)}`, `x + ${a} − ${b} = ${money(F)}`, `x × ${cm(a)} + x × ${cm(-b)} = ${money(F)}`], sol: x, unit: '€',
      steps: `${cm(a)} × ${cm(-b)} = ${c4((1 + a / 100) * (1 - b / 100))}, donc x = ${money(F)} ÷ ${c4((1 + a / 100) * (1 - b / 100))} = ${g(x)}.`, why: 'Deux évolutions successives : on MULTIPLIE les coefficients, on n’additionne jamais les pourcentages.' }; },
  () => { const t = rnd([2, 3, 4, 5, 6]), n = ri(2, 8), x = 100 * ri(5, 50), F = x * (1 + n * t / 100);
    return { txt: `Tu places une somme à ${t} % par an en intérêts simples. Au bout de ${n} ans, tu as ${sp(F)} €.`, def: 'Avec x la somme placée :', ask: 'Quelle somme as-tu placée ?', eq: `x(1 + ${n} × ${fr(t / 100)}) = ${sp(F)}`, traps: [`x × ${cm(t)}${n === 2 ? '²' : n === 3 ? '³' : '^' + n} = ${sp(F)}`, `x + ${n} × ${t} = ${sp(F)}`, `x × ${n} × ${fr(t / 100)} = ${sp(F)}`], sol: x, unit: '€',
      steps: `1 + ${n} × ${fr(t / 100)} = ${fr(1 + n * t / 100)}, donc x = ${sp(F)} ÷ ${fr(1 + n * t / 100)} = ${sp(x)}.`, why: `Intérêts simples : chaque année rapporte ${t} % du capital DE DÉPART, donc ${n} × ${t} % = ${n * t} % en tout.` }; },
  () => { const t = rnd([10, 20]), x = 100 * ri(2, 40), F = r2(x * (1 + t / 100) ** 2);
    return { txt: `Tu places une somme à ${t} % par an, intérêts composés. Après 2 ans, tu as ${sp(F)} €.`, def: 'Avec x la somme placée :', ask: 'Quelle somme as-tu placée ?', eq: `x × ${cm(t)}² = ${sp(F)}`, traps: [`x × (1 + 2 × ${fr(t / 100)}) = ${sp(F)}`, `x × ${cm(t)} × 2 = ${sp(F)}`, `x + ${fr(t / 100)}² = ${sp(F)}`], sol: x, unit: '€',
      steps: `${cm(t)}² = ${fr(r2((1 + t / 100) ** 2))}, donc x = ${sp(F)} ÷ ${fr(r2((1 + t / 100) ** 2))} = ${sp(x)}.`, why: 'Intérêts composés : chaque année, on multiplie par le même coefficient, d’où une puissance.' }; },
  () => { const a = rnd([2, 3, 4]), b = rnd([5, 6, 8]), C = 1000 * ri(10, 40), x = 1000 * ri(1, C / 1000 - 1), I = (a * x + b * (C - x)) / 100;
    return { txt: `Tu places ${sp(C)} € : une partie à ${a} % et le reste à ${b} %. Au bout d’un an, tu touches ${sp(I)} € d’intérêts.`, def: `Avec x la somme placée à ${a} % :`, ask: `Quelle somme as-tu placée à ${a} % ?`, eq: `${fr(a / 100)}x + ${fr(b / 100)}(${sp(C)} − x) = ${sp(I)}`, traps: [`${fr(a / 100)}x + ${fr(b / 100)}x = ${sp(I)}`, `${a}x + ${b}(${sp(C)} − x) = ${sp(I)}`, `${fr(a / 100)}(${sp(C)} − x) + ${fr(b / 100)}x = ${sp(I)}`], sol: x, unit: '€',
      steps: `${fr(a / 100)}x + ${sp(b * C / 100)} − ${fr(b / 100)}x = ${sp(I)}, donc ${fr((b - a) / 100)}x = ${sp(b * C / 100 - I)} et x = ${sp(x)}.`, why: `Le reste vaut ${sp(C)} − x. Chaque part rapporte SON taux : ${a} % s’écrit ${fr(a / 100)}.` }; },
];
const PB = problemSet(T);

export default {
  id: 'pourcentages', short: '%', label: 'Pourcentages', tag: 'Calcul · Conditions minimales', title: 'Pourcentages et intérêts',
  intro: 'Coefficients multiplicateurs, évolutions successives, retour au prix de départ, bases 100 et indices, intérêts simples et composés.',
  essentiel: [["Coefficient", "+p % → × (1 + p/100) ; −p % → × (1 − p/100)"], ["Taux d’évolution", "(arrivée − départ) ÷ départ"], ["Évolutions successives", "on multiplie les coefficients : +10 % puis −10 % = −1 %"], ["Retour au départ", "on divise par le coefficient : annuler +25 % = −20 %"], ["Base 100", "que des % ou des fractions → pars de 100 (partages, HT/TTC, tableaux)"], ["Intérêts", "simples C × (1 + n × t) ; composés C × (1 + t)ⁿ (par défaut)"]],
  pieges: ["De 120 à 150 : +30 points mais +25 %.", "On divise toujours par la valeur de DÉPART."],
  lesson: [
    { h: '1 · Les généralités', p: 'Un pourcentage s’écrit de trois façons : 25 % = 25/100 = 0,25. Prendre p % d’un nombre, c’est le multiplier par p/100 : 30 % de 80 = 0,3 × 80 = 24.',
      tip: 'Pense en fractions quand c’est possible : 25 % = 1/4, 20 % = 1/5, 12,5 % = 1/8, 33,3 % ≈ 1/3 (voir le chapitre Fractions).' },
    { h: 'Le coefficient multiplicateur', p: 'C’est l’outil qui règle presque tout. Une évolution de p % revient à multiplier par un seul nombre :',
      rules: [['Hausse de p %', '× (1 + p/100)', '+15 % → × 1,15'], ['Baisse de p %', '× (1 − p/100)', '−30 % → × 0,7'], ['Trouver l’évolution', 'coefficient − 1', '× 0,85 → −15 %']],
      check: { q: 'Un pull à 60 € est soldé −35 %. Nouveau prix ?', a: '60 × 0,65 = 39 €.' } },
    { h: 'Taux d’évolution', rules: [['Formule', '(valeur d’arrivée − valeur de départ) ÷ valeur de départ × 100', 'de 80 € à 100 € : 20 ÷ 80 = +25 %']],
      trap: 'On divise toujours par la valeur de DÉPART. De 100 € à 80 € : −20 %, et non −25 %.' },
    { h: 'Évolutions successives', p: 'On <b>multiplie les coefficients</b>, on n’additionne jamais les pourcentages.',
      rules: [['+10 % puis −10 %', '1,1 × 0,9 = 0,99', '−1 %, pas 0 %'], ['+20 % puis +20 %', '1,2 × 1,2 = 1,44', '+44 %, pas +40 %'], ['+10 % puis −14 %', '1,1 × 0,86 = 0,946', '−5,4 %']],
      check: { q: '+25 % puis −20 % : évolution globale ?', a: '1,25 × 0,8 = 1 : on revient au prix de départ (0 %).' } },
    { h: 'Revenir en arrière', p: 'Pour retrouver la valeur de départ, on <b>divise</b> par le coefficient. Et pour annuler une hausse, la baisse nécessaire est plus petite que la hausse.',
      rules: [['Valeur de départ', 'valeur d’arrivée ÷ coefficient', 'après +20 % : 240 € → 240 ÷ 1,2 = 200 €'], ['Annuler +25 %', '÷ 1,25 = × 0,8', 'baisse de 20 %'], ['Annuler +100 %', '÷ 2 = × 0,5', 'baisse de 50 %'], ['Annuler +50 %', '÷ 1,5 ≈ × 0,667', 'baisse de 33,3 %']],
      trap: 'Après une hausse de 20 %, retirer 20 % ne ramène PAS au prix de départ : 100 → 120 → 96.' },
    { h: '% ou points de pourcentage', p: 'Quand un taux passe de 10 % à 12 %, il gagne <b>2 points</b>, mais il augmente de <b>20 %</b> (2 ÷ 10). Le TAGE MAGE aime jouer sur cette confusion.' },
    { h: '2 · Les intérêts simples', p: 'Les intérêts sont calculés <b>uniquement sur le capital de départ</b> : chaque année rapporte la même somme.',
      rules: [['Intérêts', 'I = C × t × n', '2 000 € à 3 % pendant 4 ans : 2 000 × 0,03 × 4 = 240 €'], ['Capital final', 'C × (1 + n × t)', '2 000 × 1,12 = 2 240 €'], ['Unités', 'taux et durée dans la même unité', '6 mois à 4 % par an : 0,5 × 4 % = 2 %']],
      check: { q: 'En intérêts simples à 5 %, en combien d’années un capital double-t-il ?', a: 'Il faut gagner 100 % : 100 ÷ 5 = 20 ans.' } },
    { h: '3 · Les intérêts composés', p: 'Les intérêts de chaque année s’ajoutent au capital et rapportent à leur tour : <b>des intérêts sur les intérêts</b>.',
      rules: [['Capital final', 'C × (1 + t)ⁿ', '1 000 € à 10 % pendant 2 ans : 1 000 × 1,21 = 1 210 €'], ['Capital de départ', 'capital final ÷ (1 + t)ⁿ', '1 331 € après 3 ans à 10 % → 1 000 €'], ['Écart avec les simples', 'sur 2 ans : C × t²', '1 000 € à 10 % : 1 210 − 1 200 = 10 €']],
      tip: 'Si l’énoncé ne précise pas « simples » ou « composés », considère des intérêts composés. Pour estimer le temps de doublement en composés, la règle de 72 donne une bonne approximation : 72 ÷ taux (à 8 %, environ 9 ans).' },
    { h: '4 · Les bases 100', p: 'Quand l’énoncé ne donne que des pourcentages ou des fractions, <b>pars de 100</b> (ou de 1 000 si les fractions sont fines) : tu manipules des nombres concrets au lieu de coefficients abstraits.',
      rules: [['Partage', 'B reçoit 40 %, A a 2 fois plus que C', 'sur 100 € : il reste 60 €, donc A = 40 et C = 20 → 20 %'], ['Évolutions', 'baisse d’un quart, puis d’un tiers, puis triple', '100 → 75 → 50 → 150 : +50 %'], ['HT et TTC', 'la taxe passe de 10 % à 21 %', 'sur 100 € HT : 110 → 121 TTC, soit +10 % (et pas +11 %)'], ['Tableaux', '60 % de filles, 1/4 des filles et 1/2 des garçons font du sport', '100 élèves : 15 + 20 = 35 %']],
      tip: 'Avec des tiers, des sixièmes ou des septièmes, choisis une base qui se divise bien : 60, 120, 600 ou 1 200.' },
    { h: 'Les indices base 100', p: 'Un indice compare une valeur à une année de référence, fixée à 100. Indice = valeur ÷ valeur de référence × 100. Un indice de 135 signifie +35 % <b>par rapport à l’année de référence</b>.',
      rules: [['Depuis la référence', 'indice − 100 = évolution en %', 'base 100 en 2020, indice 135 en 2024 : +35 %'], ['Entre deux années', '(indice 2 − indice 1) ÷ indice 1', 'de 120 à 150 : 30 ÷ 120 = +25 %, et non +30 %']],
      trap: 'Passer de 120 à 150, c’est +30 points mais +25 %. On ne soustrait directement les indices que si l’on part de 100.',
      check: { q: 'Base 100 en 2018 : un loyer de 800 €. Indice 112,5 en 2025. Loyer en 2025 ?', a: '800 × 1,125 = 900 €.' } },
  ],
  w: { coef: 1, taux: 2, final: 1, depart: 2, succ: 2, recip: 1, points: 1, b100evo: 2, b100part: 1, b100taxe: 1, b100ind: 1, b100val: 1, b100tab: 1, simple: 2, compose: 2, diff: 1, duree: 1, pb: 3 },
  gens: {
    coef: () => { const p = rnd([5, 12, 15, 30, 35, 40, 60, 75, 3, 8]), up = Math.random() < 0.5, ok = cm(up ? p : -p);
      return { q: `${up ? 'Une hausse' : 'Une baisse'} de ${p} % revient à multiplier par…`, t: 'qcm', c: shuf([ok, cm(up ? -p : p), fr(p / 100), up ? fr((1 + p / 1000).toFixed(3)) : `−${fr(p / 100)}`]), v: ok, a: ok, x: `${up ? '1 + ' : '1 − '}${fr(p / 100)} = ${ok}.` }; },
    taux: () => { const A = 20 * ri(2, 30), p = rnd([-50, -40, -25, -20, -10, -5, 5, 10, 20, 25, 30, 40, 50, 60, 75, 100]), B = A * (1 + p / 100);
      return { q: `Un prix passe de ${A} € à ${fr(B)} €. Évolution en % (négative si baisse) ?`, t: 'num', pct: true, neg: true, v: p, a: P(p), s: P(p), d: [P(-p), P(r2((B - A) / B * 100))], x: `(${fr(B)} − ${A}) ÷ ${A} = ${fr(r2(B - A))} ÷ ${A} = ${fr(p / 100)}, soit ${P(p)}. On divise par la valeur de DÉPART.` }; },
    final: () => { const A = 10 * ri(3, 60), p = rnd([-30, -25, -20, -15, -10, 5, 10, 15, 20, 25, 40]), B = r2(A * (1 + p / 100));
      return { q: `${A} € ${p > 0 ? 'augmente' : 'baisse'} de ${Math.abs(p)} %. Nouveau prix ?`, t: 'num', v: B, tol: 0.001, a: fr(B) + ' €', s: fr(B), d: [fr(r2(A * (1 - p / 100))), fr(A + p)], x: `${A} × ${cm(p)} = ${fr(B)} €.` }; },
    depart: () => { const p = rnd([-50, -25, -20, -10, 10, 20, 25, 50]), A = (p === 10 || p === -10 ? 10 : 4) * ri(5, 40), B = r2(A * (1 + p / 100));
      return { q: `Après ${p > 0 ? 'une hausse' : 'une baisse'} de ${Math.abs(p)} %, un prix vaut ${fr(B)} €. Prix de départ ?`, t: 'num', v: A, a: g(A) + ' €', s: g(A), d: [fr(r2(B * (1 - p / 100)))], x: `Prix de départ = ${fr(B)} ÷ ${cm(p)} = ${g(A)} €. Piège : ${p > 0 ? 'retirer' : 'ajouter'} ${Math.abs(p)} % à ${fr(B)} donne ${fr(r2(B * (1 - p / 100)))} €.` }; },
    succ: () => { const a = rnd([10, 20, 25, 50]) * rnd([1, 1, -1]), b = rnd([10, 20, 25, 50]) * rnd([-1, -1, 1]), c = (1 + a / 100) * (1 + b / 100), v = r2((c - 1) * 100);
      return { q: `${P(a)} puis ${P(b)} : évolution globale en % ?`, t: 'num', pct: true, neg: true, v, tol: 0.01, a: P(v), s: P(v), d: [P(a + b)], x: `${cm(a)} × ${cm(b)} = ${c4(c)}, soit ${P(v)}. Ce n’est pas ${P(a + b)} : on multiplie les coefficients.` }; },
    recip: () => { const [p, q] = rnd(RECIP), ex = Number.isInteger(q);
      return { q: `Après une hausse de ${p} %, quelle baisse (en %) ramène au prix de départ ?`, t: 'num', pct: true, v: q, tol: ex ? 1e-9 : 0.4, a: (ex ? '' : '≈ ') + fr(r2(q)) + ' %', s: (ex ? '' : '≈ ') + fr(r2(q)), d: [String(p)], x: `On divise par ${cm(p)} : 1 ÷ ${cm(p)} ${ex ? '=' : '≈'} ${fr(r2(1 - q / 100))}, soit une baisse de ${ex ? '' : 'environ '}${fr(r2(q))} %.` }; },
    points: () => { const a = rnd([4, 5, 8, 10, 20]), d = rnd([1, 2, 4, 5]), b = a + d, rel = r2(d / a * 100), ok = `${pts(d)}, soit ${P(rel)}`;
      return { q: `Un taux passe de ${a} % à ${b} %. De combien a-t-il augmenté ?`, t: 'qcm', c: shuf([ok, `${d} %, soit ${P(rel)}`, `${pts(rel)}, soit ${P(d)}`, `${pts(d)}, soit ${P(d)}`]), v: ok, a: ok, x: `L’écart entre les deux taux se compte en points (${b} − ${a} = ${d}). L’évolution relative vaut ${d} ÷ ${a} = ${P(rel)}.` }; },
    simple: () => { const C = 100 * ri(10, 100), t = rnd([2, 3, 4, 5, 6, 8]), n = ri(2, 10), I = C * t * n / 100, onlyI = Math.random() < 0.4;
      return { q: `${sp(C)} € placés à ${t} % en intérêts simples pendant ${n} ans. ${onlyI ? 'Intérêts gagnés ?' : 'Capital final ?'}`, t: 'num', v: onlyI ? I : C + I, a: sp(onlyI ? I : C + I) + ' €', s: sp(onlyI ? I : C + I), d: [onlyI ? C + I : I, Math.round(C * (1 + t / 100) ** n) - (onlyI ? C : 0)], x: `Intérêts = ${sp(C)} × ${fr(t / 100)} × ${n} = ${sp(I)} €${onlyI ? '' : `, capital final = ${sp(C)} + ${sp(I)} = ${sp(C + I)} €`}.` }; },
    compose: () => { const [t, n] = rnd([[10, 2], [10, 3], [20, 2], [20, 3], [5, 2], [50, 2]]), C = 1000 * ri(1, 9), F = r2(C * (1 + t / 100) ** n);
      return { q: `${sp(C)} € placés à ${t} % en intérêts composés pendant ${n} ans. Capital final ?`, t: 'num', v: F, tol: 0.01, a: sp(F) + ' €', s: sp(F), d: [C * (1 + n * t / 100)], x: `${sp(C)} × ${cm(t)}${n === 2 ? '²' : '³'} = ${sp(C)} × ${c4((1 + t / 100) ** n)} = ${sp(F)} €. En simples, on aurait ${sp(C * (1 + n * t / 100))} €.` }; },
    diff: () => { const C = 1000 * ri(1, 20), t = rnd([5, 10, 20]), v = r2(C * (t / 100) ** 2);
      return { q: `${sp(C)} € pendant 2 ans à ${t} % : écart entre intérêts composés et simples ?`, t: 'num', v, tol: 0.01, a: sp(v) + ' €', s: sp(v), d: [C * t / 100, 2 * v], x: `Composés : ${sp(C)} × ${cm(t)}² = ${sp(r2(C * (1 + t / 100) ** 2))} €. Simples : ${sp(C)} × ${fr(1 + 2 * t / 100)} = ${sp(C * (1 + 2 * t / 100))} €. Écart = C × t² = ${sp(v)} € (les intérêts de la 1ʳᵉ année ont rapporté à leur tour).` }; },
    duree: () => { const t = rnd([2, 4, 5, 10, 20, 25]), dbl = Math.random() < 0.4, C = 100 * ri(10, 80), n = dbl ? 100 / t : ri(2, 9), I = C * t * n / 100;
      return { q: dbl ? `En intérêts simples à ${t} % par an, en combien d’années un capital double-t-il ?` : `${sp(C)} € à ${t} % en intérêts simples rapportent ${sp(I)} €. Durée en années ?`, t: 'num', v: n, a: `${g(n)} ans`, s: g(n), d: [n + 1, n * 2, Math.round(72 / t)], x: dbl ? `Doubler, c’est gagner 100 % : 100 ÷ ${t} = ${g(n)} ans.` : `Chaque année rapporte ${sp(C)} × ${fr(t / 100)} = ${sp(C * t / 100)} € : ${sp(I)} ÷ ${sp(C * t / 100)} = ${n} ans.` }; },
    b100evo: () => {
      let chain, n, d; do { chain = Array.from({ length: ri(2, 3) }, () => rnd(OPS)); n = chain.reduce((a, o) => a * o[1], 1); d = chain.reduce((a, o) => a * o[2], 1); } while (Number.isInteger(n * 100 / d) === false || n === d);
      const v = Math.round((n / d - 1) * 10000) / 100; let x = 100; const steps = [100];
      for (const o of chain) { x = x * o[1] / o[2]; steps.push(fr(r2(x))); }
      return { q: `Une quantité ${chain.map(o => o[0]).join(', puis ')}. Évolution globale en % ?`, t: 'num', pct: true, neg: true, v, tol: 0.01, a: P(v), s: P(v), d: [P(-v), P(v / 2)], x: `Base 100 : ${steps.join(' → ')}, soit ${P(v)}.` };
    },
    b100part: () => { let p, k, c; do { p = rnd([10, 20, 25, 30, 40, 50, 60, 70]); k = ri(1, 4); c = (100 - p) / (k + 1); } while (!Number.isInteger(c));
      return { q: `A, B et C se partagent une somme. B reçoit ${p} %, et A reçoit ${k === 1 ? 'autant que' : `${k} fois plus que`} C. Quelle part (en %) reçoit C ?`, t: 'num', pct: true, v: c, a: c + ' %', s: c + ' %', d: [String((100 - p) / k), String(100 - p - c)], x: `Base 100 : B a ${p}, il reste ${100 - p} pour A et C. A + C = ${k + 1} parts de C, donc C = ${100 - p} ÷ ${k + 1} = ${c} %.` }; },
    b100taxe: () => { const [a, b] = rnd(TAXES), v = r2((b - a) / (100 + a) * 100);
      return { q: `La taxe sur un produit passe de ${a} % à ${b} %. De combien (en %) augmente le prix TTC ?`, t: 'num', pct: true, v, tol: 0.01, a: P(v), s: P(v), d: [P(b - a)], x: `Base 100 € HT : ${100 + a} € TTC avant, ${100 + b} € après. (${100 + b} − ${100 + a}) ÷ ${100 + a} = ${P(v)}. Ce n’est pas ${b - a} % : ce sont des points de taxe.` }; },
    b100ind: () => { const I1 = rnd([80, 120, 125, 150, 160, 200, 250]), p = rnd([-20, -10, 10, 20, 25, 50]), I2 = r2(I1 * (1 + p / 100));
      return { q: `Un indice (base 100 en 2015) passe de ${fr(I1)} à ${fr(I2)}. Évolution en % ?`, t: 'num', pct: true, neg: true, v: p, a: P(p), s: P(p), d: [P(r2(I2 - I1))], x: `(${fr(I2)} − ${fr(I1)}) ÷ ${fr(I1)} = ${P(p)}. La différence ${fr(r2(I2 - I1))} se compte en points, pas en %.` }; },
    b100val: () => { const V = 20 * ri(2, 40), I = rnd([85, 90, 105, 110, 112.5, 115, 120, 125, 135, 150]), v = r2(V * I / 100);
      return { q: `Base 100 en 2020 : un prix de ${V} €. Indice ${fr(I)} en 2025. Prix en 2025 ?`, t: 'num', v, tol: 0.01, a: money(v) + ' €', s: money(v), d: [money(V + I), money(r2(V * (I - 100) / 100))], x: `${V} × ${fr(I / 100)} = ${money(v)} €.` }; },
    b100tab: () => { let f, a, b, A, B; do { f = rnd([20, 30, 40, 50, 60, 70, 80]); a = rnd(SHARE); b = rnd(SHARE); A = f * a[0] / a[1]; B = (100 - f) * b[0] / b[1]; } while (!Number.isInteger(A) || !Number.isInteger(B) || !(A + B));
      const share = Math.random() < 0.35, tot = A + B, v = share ? r2(A / tot * 100) : tot, ex = !share || Number.isInteger(A * 100 / tot);
      return { q: `Dans une école, ${f} % des élèves sont des filles. ${a[0]}/${a[1]} des filles et ${b[0]}/${b[1]} des garçons font du sport. ${share ? 'Parmi les sportifs, quel % de filles ?' : 'Quel % des élèves fait du sport ?'}`, t: 'num', pct: true, v, tol: ex ? 0.01 : 0.6, a: (ex ? '' : '≈ ') + fr(v) + ' %', s: (ex ? '' : '≈ ') + fr(v), d: [String(r2((a[0] / a[1] + b[0] / b[1]) / 2 * 100)), String(A)],
        x: `Base 100 élèves : ${f} filles dont ${A} sportives, ${100 - f} garçons dont ${B} sportifs. ${share ? `${A} filles sur ${tot} sportifs : ${A} ÷ ${tot} ${ex ? '=' : '≈'} ${fr(v)} %.` : `${A} + ${B} = ${tot} sportifs sur 100 : ${tot} %.`}` }; },
    pb: PB.pb,
  },
  mise: PB.mise,
  intrus: () => { const it = rnd(INTRUS), [bad, why] = rnd(it.bad); return { q: `Trois opérations reviennent à ${it.e}. Laquelle est l’intrus ?`, t: 'qcm', c: shuf([...it.good, bad]), v: bad, a: bad, x: `${bad} : ${why}.` }; },
};
