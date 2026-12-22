import { rnd, ri, nz, g, par, sup, shuf, fr } from '../lib.js';

const FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };

export default {
  id: 'relatifs', short: '5', label: 'Chapitre 5', tag: 'Calcul', title: 'Nombres positifs & négatifs',
  intro: 'Les règles de signes pour additionner, multiplier, élever à une puissance et manipuler une inégalité.',
  essentiel: [["Addition", "même signe : on additionne et on garde le signe ; signes contraires : on soustrait, signe du plus éloigné de 0"], ["Soustraction", "a − (−b) = a + b : 3 − (−8) = 11"], ["× et ÷", "nombre pair de facteurs négatifs → positif, impair → négatif"], ["Puissance", "(−3)² = 9, (−2)³ = −8"], ["Inégalité", "× ou ÷ par un négatif inverse le sens : −2x < 6 ⇔ x > −3"]],
  pieges: ["−3² = −9 : sans parenthèses, la puissance passe avant le signe.", "Entre deux négatifs, le plus petit est le plus loin de 0 : −15 < −4."],
  lesson: [
    { h: 'La droite des nombres', p: 'Plus un nombre est à gauche, plus il est petit : −12 &lt; −3 &lt; 0 &lt; 2. La <b>valeur absolue</b> d’un nombre, c’est sa distance à 0 : |−7| = 7.',
      trap: 'Entre deux négatifs, le plus petit est celui qui a la plus grande distance à 0 : −15 &lt; −4.' },
    { h: 'Additionner et soustraire', rules: [['Même signe', 'on additionne les distances et on garde le signe', '−7 + (−5) = −12'], ['Signes contraires', 'on soustrait les distances, on prend le signe du plus éloigné de 0', '−9 + 4 = −5'], ['Soustraire', 'c’est ajouter l’opposé', '3 − (−8) = 3 + 8 = 11']],
      tip: 'Deux signes « − » qui se suivent font un « + » : 6 − (−2) = 6 + 2.',
      check: { q: '−14 − (−6) = ?', a: '−14 + 6 = −8.' } },
    { h: 'Multiplier et diviser', rules: [['+ × +', 'résultat positif', '3 × 4 = 12'], ['− × −', 'résultat positif', '(−3) × (−4) = 12'], ['+ × −', 'résultat négatif', '3 × (−4) = −12']],
      tip: 'Avec plusieurs facteurs, compte les signes « − » : un nombre pair donne un résultat positif, un nombre impair un résultat négatif.',
      check: { q: 'Signe de (−2) × 3 × (−1) × (−5) ?', a: 'Trois facteurs négatifs, nombre impair : négatif (−30).' } },
    { h: 'Puissances de nombres négatifs', rules: [['Exposant pair', 'résultat positif', '(−2)⁴ = 16'], ['Exposant impair', 'le signe reste', '(−2)³ = −8']],
      trap: 'Sans parenthèses, la puissance passe avant le signe : −3² = −9, alors que (−3)² = 9.',
      check: { q: '(−1)²⁰²⁷ = ? et −2⁴ = ?', a: '−1 (exposant impair) et −16 (pas de parenthèses).' } },
    { h: 'Inégalités : le piège du négatif', p: 'On peut ajouter ou retirer le même nombre des deux côtés sans rien changer. Mais <b>multiplier ou diviser par un négatif inverse le sens</b> de l’inégalité.',
      rules: [['Exemple', '−2x &lt; 6 ⇔ x &gt; −3', 'on divise par −2 : le « &lt; » devient « &gt; »']],
      tip: 'Indispensable en Conditions minimales, où les inconnues peuvent être négatives.' },
  ],
  w: { add: 3, mul: 2, sign: 1, pow: 2, cmp: 1, ineq: 1 },
  gens: {
    add: () => {
      const a = nz(-20, 20), b = nz(-20, 20), op = rnd(['+', '−']), v = op === '+' ? a + b : a - b;
      const A = Math.abs(a), B = Math.abs(b);
      const x = op === '−' ? `Soustraire, c’est ajouter l’opposé : ${g(a)} − ${par(b)} = ${g(a)} + ${par(-b)} = ${g(v)}.`
        : Math.sign(a) === Math.sign(b) ? `Même signe : ${A} + ${B} = ${A + B}, on garde le signe → ${g(v)}.`
          : `Signes contraires : ${Math.max(A, B)} − ${Math.min(A, B)} = ${Math.abs(v)}, signe du plus éloigné de 0 → ${g(v)}.`;
      return { q: `${g(a)} ${op} ${par(b)}`, t: 'num', neg: true, v, a: g(v), d: [-v, op === '−' ? a + b : (A + B) * Math.sign(v || 1)], x };
    },
    mul: () => {
      const a = rnd([-1, 1]) * ri(2, 12), b = rnd([-1, 1]) * ri(2, 12), div = Math.random() < 0.4, s = Math.sign(a) === Math.sign(b);
      if (div) { const N = a * b; return { q: `${g(N)} ÷ ${par(b)}`, t: 'num', neg: true, v: a, a: g(a), d: [-a], x: `${Math.sign(N) === Math.sign(b) ? 'Même signe → positif' : 'Signes contraires → négatif'} ; ${Math.abs(N)} ÷ ${Math.abs(b)} = ${Math.abs(a)} → ${g(a)}.` }; }
      const v = a * b; return { q: `${par(a)} × ${par(b)}`, t: 'num', neg: true, v, a: g(v), d: [-v], x: `${s ? 'Même signe → positif' : 'Signes contraires → négatif'} ; ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(v)} → ${g(v)}.` };
    },
    sign: () => {
      const k = ri(3, 5); let f; do f = Array.from({ length: k }, () => rnd([-1, 1]) * ri(1, 9)); while (!f.some(x => x < 0));
      const n = f.filter(x => x < 0).length, v = n % 2 ? 'Négatif' : 'Positif';
      return { q: `Signe de ${f.map(par).join(' × ')} ?`, t: 'qcm', c: ['Positif', 'Négatif'], v, a: v, x: `${n} facteur${n > 1 ? 's' : ''} négatif${n > 1 ? 's' : ''} : nombre ${n % 2 ? 'impair' : 'pair'} → ${v.toLowerCase()}.` };
    },
    pow: () => {
      const [n, k] = rnd([[2, ri(2, 6)], [3, ri(2, 4)], [1, rnd([7, 10, 15, 2026, 2027])], [5, ri(2, 3)], [10, ri(2, 4)], [4, ri(2, 3)]]);
      const p = Math.random() < 0.65, v = p ? (-n) ** k : -(n ** k);
      return { q: p ? `(−${n})${sup(k)}` : `−${n}${sup(k)}`, t: 'num', neg: true, v, a: g(v), d: [-v],
        x: p ? `Exposant ${k} ${k % 2 ? 'impair : le signe « − » reste' : 'pair : le résultat est positif'} → ${g(v)}.` : `Pas de parenthèses : la puissance passe avant le signe, −(${n}${sup(k)}) = ${g(v)}.` };
    },
    cmp: () => {
      const big = Math.random() < 0.5, set = new Set();
      while (set.size < 4) set.add(Math.random() < 0.3 ? rnd([-1, 1]) * (ri(1, 19) + 0.5) : nz(-20, 20));
      const arr = [...set], v = big ? Math.max(...arr) : Math.min(...arr), sorted = arr.slice().sort((x, y) => x - y);
      return { q: `Le plus ${big ? 'grand' : 'petit'} : ${arr.map(fr).join(' ; ')} ?`, t: 'qcm', c: arr.map(fr), v: fr(v), a: fr(v), x: `Dans l’ordre : ${sorted.map(fr).join(' &lt; ')}.` };
    },
    ineq: () => {
      const a = -ri(2, 6), s = rnd(Object.keys(FLIP)), k = nz(-6, 6), b = a * k, f = FLIP[s];
      const ok = `x ${f} ${g(k)}`, c = shuf([ok, `x ${s} ${g(k)}`, `x ${f} ${g(-k)}`, `x ${s} ${g(-k)}`]);
      return { q: `${g(a)}x ${s} ${g(b)} ⇔ ?`, t: 'qcm', c, v: ok, a: ok, x: `On divise par ${g(a)}, un nombre négatif : le sens s’inverse. x ${f} ${g(b)} ÷ ${par(a)} = ${g(k)}.` };
    },
  },
  intrus: () => {
    const T = rnd([-1, 1]) * rnd([6, 8, 12, 18, 20, 24]), k = ri(2, 9), m = ri(2, 9);
    const [a, b] = rnd([2, 3, 4, 6].filter(f => Number.isInteger(T / f)).map(f => [f, T / f])), s = rnd([-1, 1]);
    const good = shuf([`${par(s * a)} × ${par(s * b)}`, `${g(T + k)} − ${k}`, `${g(T - m)} − ${par(-m)}`, `${g(2 * T)} ÷ 2`]).slice(0, 3);
    const bad = Math.random() < 0.5 ? [`${par(-s * a)} × ${par(s * b)}`, -T] : [`${g(T - m)} − ${m}`, T - 2 * m];
    return { q: `Trois expressions valent ${g(T)}. Laquelle ne vaut pas ${g(T)} ?`, t: 'qcm', c: shuf([...good, bad[0]]), v: bad[0], a: bad[0], x: `${bad[0]} = ${g(bad[1])}. Les trois autres valent bien ${g(T)}.` };
  },
};
