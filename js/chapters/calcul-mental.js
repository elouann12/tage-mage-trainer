import { rnd, ri, g, fr, shuf } from '../lib.js';

const PCT = { // pourcentage : [fabrique un total qui tombe juste, explication]
  1: [() => 100 * ri(1, 30), (y, v) => `1 % = ÷ 100 : ${g(y)} ÷ 100 = ${g(v)}.`],
  4: [() => 25 * ri(1, 4), (y, v) => `On inverse : 4 % de ${y} = ${y} % de 4 = ${g(v)}.`],
  5: [() => 20 * ri(1, 30), (y, v) => `5 % = la moitié de 10 % : ${g(y / 10)} ÷ 2 = ${g(v)}.`],
  10: [() => 10 * ri(2, 60), (y, v) => `10 % = ÷ 10 : ${g(v)}.`],
  12.5: [() => 8 * ri(2, 25), (y, v) => `12,5 % = 1/8 : ${g(y)} ÷ 8 = ${g(v)}.`],
  15: [() => 20 * ri(1, 30), (y, v) => `15 % = 10 % + 5 % : ${g(y / 10)} + ${g(y / 20)} = ${g(v)}.`],
  20: [() => 5 * ri(4, 60), (y, v) => `20 % = 1/5 : ${g(y)} ÷ 5 = ${g(v)}.`],
  25: [() => 4 * ri(5, 60), (y, v) => `25 % = 1/4 : ${g(y)} ÷ 4 = ${g(v)}.`],
  30: [() => 10 * ri(2, 40), (y, v) => `30 % = 3 × 10 % : 3 × ${g(y / 10)} = ${g(v)}.`],
  40: [() => 5 * ri(4, 40), (y, v) => `40 % = 2 × 20 % : 2 × ${g(y / 5)} = ${g(v)}.`],
  50: [() => 2 * ri(10, 200), (y, v) => `50 % = la moitié : ${g(v)}.`],
  75: [() => 4 * ri(5, 50), (y, v) => `75 % = 3/4 : ${g(y)} ÷ 4 × 3 = ${g(y / 4)} × 3 = ${g(v)}.`],
};

export default {
  id: 'calcul-mental', short: 'CM', label: 'Calcul mental', tag: 'Calcul', title: 'Calcul mental',
  intro: 'Les raccourcis qui font gagner des secondes sur chaque question de Calcul : ×5, ×9, ×11, ×25, équidistance, pourcentages.',
  essentiel: [["× 5 · × 25", "× 10 puis ÷ 2 ; × 100 puis ÷ 4 : 36 × 25 = 900"], ["× 9 · × 11", "× 10 − le nombre ; glisser la somme des chiffres : 43 × 11 = 473"], ["Équidistance", "(a − b)(a + b) = a² − b² : 48 × 52 = 2 500 − 4 = 2 496"], ["Finit par 5", "35² → 3 × 4 = 12, on colle 25 → 1 225"], ["Pourcentages", "décompose en 10 %, 5 %, 1 % ; x % de y = y % de x (4 % de 75 = 3)"], ["Réflexe QCM", "regarde les 5 propositions avant de calculer : ordre de grandeur, dernier chiffre"]],
  pieges: ["78 × 11 : la somme 15 dépasse 9, on garde 5 et on ajoute 1 devant → 858.", "Simplifie avant de multiplier : (124 × 35) ÷ (62 × 7) = 2 × 5 = 10."],
  lesson: [
    { h: 'Le principe', p: 'Au TAGE MAGE, la calculatrice est interdite et le temps est compté. Chaque astuce ci-dessous transforme un calcul pénible en deux calculs faciles. Le but n’est pas de les connaître : c’est de les <b>utiliser sans y penser</b>.' },
    { h: 'Décomposer', rules: [['Additions', 'ajoute d’abord les dizaines, puis les unités', '57 + 38 = 87 + 8 = 95'], ['× 9', '× 10, puis retire le nombre', '21 × 9 = 210 − 21 = 189'], ['Plusieurs facteurs', 'regroupe d’abord ceux qui font 10 ou 100', '54 × 2 × 5 = 54 × 10 = 540']] },
    { h: 'Les multiplicateurs malins', rules: [['× 5', '× 10, puis ÷ 2', '48 × 5 = 480 ÷ 2 = 240'], ['× 25', '× 100, puis ÷ 4', '36 × 25 = 3 600 ÷ 4 = 900'], ['× 11', 'écarte les deux chiffres et glisse leur somme au milieu', '43 × 11 = 4 (4 + 3) 3 = 473']],
      trap: '× 11 quand la somme dépasse 9 : 78 × 11 → 7 (15) 8, on garde le 5 au milieu et on ajoute 1 devant : 858.',
      check: { q: '64 × 25 = ?', a: '6 400 ÷ 4 = 1 600.' } },
    { h: 'L’équidistance', p: 'Quand deux nombres sont à égale distance d’un nombre rond, utilise (a − b)(a + b) = a² − b².',
      rules: [['Exemple', '13 × 17 = 15² − 2²', '225 − 4 = 221'], ['Exemple', '48 × 52 = 50² − 2²', '2 500 − 4 = 2 496']],
      check: { q: '27 × 33 = ?', a: '30² − 3² = 900 − 9 = 891.' } },
    { h: 'Les tables de 11 à 20', p: 'Elles reviennent partout (séries de multiples en Logique, divisions en Calcul). Pour les retrouver vite : 14 × 17 = 14 × 10 + 14 × 7 = 140 + 98 = 238.' },
    { h: 'Les pourcentages', rules: [['Décomposer', 'en 10 %, 5 % et 1 %', '15 % de 80 = 8 + 4 = 12'], ['Fractions', '25 % = 1/4, 12,5 % = 1/8, 20 % = 1/5', '12,5 % de 64 = 8'], ['Inverser', 'x % de y = y % de x', '4 % de 75 = 75 % de 4 = 3']],
      check: { q: '18 % de 50 = ?', a: '50 % de 18 = 9.' } },
  ],
  w: { add: 2, x5: 1, x25: 1, x11: 1, x9: 1, equi: 2, tab: 2, pct: 2, div: 1 },
  gens: {
    add: () => {
      const a = ri(12, 99), b = ri(12, 99), op = rnd(['+', '−']), v = op === '+' ? a + b : a - b, t = b - b % 10, u = b % 10;
      const x = u === 0 ? `${a} ${op} ${b} = ${g(v)}.` : `Dizaines puis unités : ${a} ${op} ${t} = ${op === '+' ? a + t : a - t}, puis ${op} ${u} = ${g(v)}.`;
      return { q: `${a} ${op} ${b}`, t: 'num', neg: op === '−', v, a: g(v), d: [v + 10, v - 10], x };
    },
    x5: () => { const n = ri(12, 98), v = n * 5; return { q: `${n} × 5`, t: 'num', v, a: g(v), d: [v + 5, v - 5, n * 50], x: `× 5 = × 10 puis ÷ 2 : ${n * 10} ÷ 2 = ${g(v)}.` }; },
    x25: () => { const n = Math.random() < 0.7 ? 4 * ri(3, 30) : ri(12, 48), v = n * 25; return { q: `${n} × 25`, t: 'num', v, a: g(v), d: [v + 25, v - 25, v * 10], x: `× 25 = × 100 puis ÷ 4 : ${g(n * 100)} ÷ 4 = ${g(v)}.` }; },
    x11: () => {
      const n = ri(12, 99), v = n * 11, t = Math.floor(n / 10), u = n % 10, s = t + u;
      return { q: `${n} × 11`, t: 'num', v, a: g(v), d: [t * 100 + (s % 10) * 10 + u, v + 10, v - 10], x: s < 10 ? `On écarte ${t} et ${u}, on glisse ${t} + ${u} = ${s} au milieu : ${g(v)}.` : `${t} + ${u} = ${s} : on glisse le ${s % 10} au milieu et on ajoute 1 devant → ${g(v)}.` };
    },
    x9: () => { const n = ri(12, 99), v = n * 9; return { q: `${n} × 9`, t: 'num', v, a: g(v), d: [v + 9, v - 9, n * 10 - 9], x: `× 9 = × 10 − 1 fois : ${n * 10} − ${n} = ${g(v)}.` }; },
    equi: () => { const m = rnd([15, 20, 25, 30, 40, 50, 60]), k = ri(1, 4), v = (m - k) * (m + k); return { q: `${m - k} × ${m + k}`, t: 'num', v, a: g(v), d: [m * m, v + k * k, v - 2 * k], x: `À égale distance de ${m} : ${m}² − ${k}² = ${g(m * m)} − ${k * k} = ${g(v)}.` }; },
    tab: () => { const a = ri(11, 19), b = ri(11, 19), v = a * b; return { q: `${a} × ${b}`, t: 'num', v, a: g(v), d: [v + a, v - a, v + 10], x: `${a} × 10 + ${a} × ${b - 10} = ${a * 10} + ${a * (b - 10)} = ${g(v)}.` }; },
    pct: () => { const p = +rnd(Object.keys(PCT)), [mk, ex] = PCT[p], y = mk(), v = p * y / 100; return { q: `${fr(p)} % de ${g(y)}`, t: 'num', v, a: g(v), d: [v * 2, v + y / 10, Math.round(v / 2)], x: ex(y, v) }; },
    div: () => { const a = ri(11, 19), b = ri(11, 19), N = a * b; return { q: `${N} ÷ ${b}`, t: 'num', v: a, a: String(a), x: `${b} × ${a} = ${N} (table de ${b}).` }; },
  },
  intrus: () => {
    const T = rnd([120, 150, 180, 200, 240, 300, 360]);
    const good = shuf([`${T / 4} × 4`, `${T / 5} × 5`, `${T * 2} ÷ 2`, `${T - 25} + 25`, `${T + 17} − 17`, `${T / 2} × 2`]).slice(0, 3);
    const [bad, val] = rnd([[`${T / 5 + 1} × 5`, T + 5], [`${T + 17} − 7`, T + 10], [`${T / 4} × 5`, T / 4 * 5], [`${T * 2} ÷ 4`, T / 2]]);
    return { q: `Trois calculs donnent ${T}. Lequel est l’intrus ?`, t: 'qcm', c: shuf([...good, bad]), v: bad, a: bad, x: `${bad} = ${g(val)}, pas ${T}.` };
  },
};
