import { rnd, ri, g, fr, shuf, gcd, lcm, fs } from '../lib.js';

const FR = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [1, 7], [1, 8], [3, 8], [5, 8], [7, 8], [1, 9], [1, 11], [1, 12], [1, 20]];
const exact = b => [2, 4, 5, 8, 20].includes(b);
const decS = (a, b) => exact(b) ? fr(+(a / b).toFixed(4)) : '≈ ' + fr((a / b).toFixed(3));
const pctS = (a, b) => exact(b) ? fr(+(a / b * 100).toFixed(2)) + ' %' : '≈ ' + fr((a / b * 100).toFixed(1)) + ' %';
const PCT = [['50 %', 2], ['25 %', 4], ['20 %', 5], ['12,5 %', 8], ['10 %', 10], ['5 %', 20], ['4 %', 25], ['2 %', 50], ['≈ 33,3 %', 3], ['≈ 16,7 %', 6], ['≈ 11,1 %', 9]];
const SIMPLE = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [3, 8], [5, 8], [5, 6], [4, 7], [5, 7], [2, 9], [7, 9], [3, 10], [7, 12]];
function opts(ok, wr) { const s = new Set([ok]); for (const w of wr) if (s.size < 4) s.add(w); while (s.size < 4) { const [a, b] = rnd(SIMPLE); s.add(fs(a, b)); } return shuf([...s]); }

export default {
  id: 'fractions', short: '10', label: 'Chapitre 10', tag: 'Calcul', title: 'Les fractions',
  intro: 'Opérations, simplification et équivalences fraction / décimal / pourcentage à connaître par cœur.',
  essentiel: [["+ et −", "même dénominateur d’abord : 1/3 + 1/4 = 4/12 + 3/12 = 7/12"], ["× et ÷", "haut × haut, bas × bas ; diviser = multiplier par l’inverse"], ["Simplifier", "divise haut et bas par le même nombre : 35/49 = 5/7"], ["Équivalences", "1/8 = 0,125 = 12,5 % ; 1/3 ≈ 33,3 % ; 3/4 = 75 % ; 1/5 = 20 %"], ["Comparer", "produit en croix : 5/8 vs 3/5 → 25 > 24"]],
  pieges: ["1/3 + 1/4 ≠ 2/7 : on n’additionne jamais les dénominateurs.", "Simplifie en croix avant de multiplier, ça évite les gros nombres."],
  lesson: [
    { h: 'Additionner et soustraire', p: 'On met d’abord <b>au même dénominateur</b>, puis on additionne les numérateurs.', rules: [['Exemple', '1/3 + 1/4 = 4/12 + 3/12 = 7/12', 'dénominateur commun : 12']],
      trap: 'Jamais « haut + haut sur bas + bas » : 1/3 + 1/4 ≠ 2/7.' },
    { h: 'Multiplier et diviser', rules: [['Multiplier', 'haut × haut, bas × bas', '2/3 × 3/4 = 6/12 = 1/2'], ['Diviser', 'multiplier par l’inverse', '2/3 ÷ 4/9 = 2/3 × 9/4 = 3/2']],
      tip: 'Simplifie en croix avant de multiplier : 2/3 × 9/4 → le 3 et le 9 se simplifient, le 2 et le 4 aussi.' },
    { h: 'Simplifier', p: 'Divise le haut et le bas par leur plus grand diviseur commun : 35/49 = (5 × 7)/(7 × 7) = 5/7. Utilise les critères de divisibilité (chapitre 4) pour repérer les facteurs.',
      check: { q: 'Simplifie 84/126.', a: 'Tout est divisible par 42 : 2/3.' } },
    { h: 'Fraction, décimal, pourcentage', html: `<table class="tb"><thead><tr><th>Fraction</th><th class="n">Décimal</th><th class="n">Pourcentage</th></tr></thead><tbody>${FR.map(([a, b]) => `<tr><td>${a}/${b}</td><td class="n">${decS(a, b)}</td><td class="n">${pctS(a, b)}</td></tr>`).join('')}</tbody></table>`,
      tip: 'Les huitièmes vont de 0,125 en 0,125 : 0,125 · 0,25 · 0,375 · 0,5 · 0,625 · 0,75 · 0,875.' },
    { h: 'Comparer des fractions', p: 'Passe en décimal, ou fais le produit en croix : 5/8 et 3/5 → 5 × 5 = 25 contre 3 × 8 = 24, donc 5/8 &gt; 3/5.' },
  ],
  w: { dec: 3, inv: 1, pct: 1, simp: 2, add: 2, mul: 1, div: 1, cmp: 1 },
  gens: {
    dec: () => { const [a, b] = rnd(FR), s = decS(a, b); return { q: `${a}/${b} = ? (en décimal)`, t: 'num', v: a / b, tol: exact(b) ? 1e-9 : 0.0051, a: `${s} (${pctS(a, b)})`, s, d: shuf(FR.filter(f => f[0] / f[1] !== a / b)).slice(0, 4).map(f => decS(...f)), x: exact(b) ? (b === 8 && a > 1 ? `1/8 = 0,125, donc ${a}/8 = ${a} × 0,125 = ${s}.` : `${a}/${b} = ${s} = ${pctS(a, b)}.`) : `Ne tombe pas juste : ${a}/${b} ${s}. Deux ou trois décimales suffisent.` }; },
    inv: () => { const [a, b] = rnd(FR.filter(f => [4, 5, 8].includes(f[1]))), s = decS(a, b); return { q: `${s} = ?/${b}`, t: 'num', v: a, a: `${a}/${b}`, s: String(a), x: `1/${b} = ${fr(1 / b)}, et ${a} × ${fr(1 / b)} = ${s}.` }; },
    pct: () => { const [p, n] = rnd(PCT); return { q: `${p} = 1/?`, t: 'num', v: n, a: String(n), d: [n * 2, n + 1, 100 / n === Math.round(100 / n) ? 100 / n : n - 1], x: `1/${n} = ${decS(1, n)} = ${pctS(1, n)}.` }; },
    simp: () => {
      const [p, q] = rnd(SIMPLE), k = ri(2, 9), N = k * p, D = k * q, ok = `${p}/${q}`, f = [2, 3].find(x => k % x === 0 && k !== x);
      return { q: `Simplifie au maximum ${N}/${D}`, t: 'qcm', c: opts(ok, [f ? `${N / f}/${D / f}` : `${p + 1}/${q}`, `${p}/${q + 1}`, `${q}/${p}`]), v: ok, a: ok, x: `${N} = ${k} × ${p} et ${D} = ${k} × ${q} → ${ok}.` };
    },
    add: () => {
      const b = ri(2, 9), d = ri(2, 9), a = ri(1, b - 1), c = ri(1, d - 1), m = lcm(b, d), sub = Math.random() < 0.35 && a / b > c / d, n = sub ? a * m / b - c * m / d : a * m / b + c * m / d, ok = fs(n, m), op = sub ? '−' : '+';
      return { q: `${a}/${b} ${op} ${c}/${d} = ?`, t: 'qcm', c: opts(ok, [fs(sub ? Math.abs(a - c) || 1 : a + c, b + d), fs(sub ? a * d - c * b + 1 : a * d + c * b + 1, b * d), fs(sub ? a + c : Math.abs(a - c) || 1, m)]), v: ok, a: ok, x: `Même dénominateur ${m} : ${a * m / b}/${m} ${op} ${c * m / d}/${m} = ${n}/${m}${fs(n, m) !== `${n}/${m}` ? ' = ' + ok : ''}.` };
    },
    mul: () => { const [a, b] = rnd(SIMPLE), [c, d] = rnd(SIMPLE), ok = fs(a * c, b * d); return { q: `${a}/${b} × ${c}/${d} = ?`, t: 'qcm', c: opts(ok, [fs(a * d, b * c), fs(a + c, b + d), fs(a * c, b + d)]), v: ok, a: ok, x: `Haut × haut, bas × bas : ${a * c}/${b * d}${fs(a * c, b * d) !== `${a * c}/${b * d}` ? ' = ' + ok : ''}.` }; },
    div: () => { const [a, b] = rnd(SIMPLE), [c, d] = rnd(SIMPLE), ok = fs(a * d, b * c); return { q: `${a}/${b} ÷ ${c}/${d} = ?`, t: 'qcm', c: opts(ok, [fs(a * c, b * d), fs(b * c, a * d), fs(a + d, b + c)]), v: ok, a: ok, x: `Diviser par ${c}/${d}, c’est multiplier par ${d}/${c} : ${a * d}/${b * c}${fs(a * d, b * c) !== `${a * d}/${b * c}` ? ' = ' + ok : ''}.` }; },
    cmp: () => {
      const pick = []; for (const f of shuf(SIMPLE)) { if (!pick.some(p => p[0] / p[1] === f[0] / f[1])) pick.push(f); if (pick.length === 4) break; }
      const big = Math.random() < 0.5, best = pick.reduce((x, y) => ((y[0] / y[1] > x[0] / x[1]) === big ? y : x)), ok = `${best[0]}/${best[1]}`;
      return { q: `La plus ${big ? 'grande' : 'petite'} ?`, t: 'qcm', c: pick.map(f => `${f[0]}/${f[1]}`), v: ok, a: ok, x: pick.map(f => `${f[0]}/${f[1]} ≈ ${fr((f[0] / f[1]).toFixed(2))}`).join(' ; ') + '.' };
    },
  },
  intrus: () => {
    const [a, b] = rnd([[1, 2], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [3, 8], [1, 3], [2, 3]]), ks = shuf([2, 3, 4, 5, 6]);
    const good = [`${a * ks[0]}/${b * ks[0]}`, `${a * ks[1]}/${b * ks[1]}`, exact(b) ? fr(+(a / b).toFixed(3)) : `${a * ks[2]}/${b * ks[2]}`];
    const k = ks[3], bad = rnd([`${a * k + 1}/${b * k}`, `${a * k}/${b * k + 1}`, `${b}/${a}`].filter(s => s !== `${a}/${b}`));
    return { q: `Trois valent ${a}/${b}. Laquelle est l’intrus ?`, t: 'qcm', c: shuf([...good, bad]), v: bad, a: bad, x: `${bad} ne se simplifie pas en ${a}/${b}.` };
  },
};
