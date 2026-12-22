import { rnd, ri, g, fr, shuf } from '../lib.js';
import { S } from '../store.js';

const APX = { 2: 1.414, 3: 1.732, 5: 2.236, 7: 2.646, 10: 3.162 };
const SIMP = [[8, 2, 2], [12, 2, 3], [18, 3, 2], [20, 2, 5], [27, 3, 3], [32, 4, 2], [45, 3, 5], [48, 4, 3], [50, 5, 2], [72, 6, 2], [75, 5, 3], [98, 7, 2], [200, 10, 2], [28, 2, 7], [63, 3, 7]];
const PROD = [[2, 8], [3, 12], [2, 18], [5, 20], [3, 27], [2, 32], [6, 24], [7, 28], [2, 50], [5, 45], [3, 48]];
const TRUE = ['√(a × b) = √a × √b', '√(a ÷ b) = √a ÷ √b', '(√a)² = a', '√(a²) = a si a ≥ 0'];
const FALSE = ['√(a + b) = √a + √b', '√(a − b) = √a − √b', '√(2a) = 2√a', '√a × √a = 2a', '√(a²) = −a si a ≥ 0'];
const cells = a => `<div class="cells">${a.map(([l, r]) => `<div><span>${l}</span><b>${r}</b></div>`).join('')}</div>`;

export default {
  id: 'racines', short: '8', label: 'Chapitre 8', tag: 'Calcul', title: 'Les racines carrées',
  intro: 'Racines parfaites, valeurs approchées, simplification et les règles de calcul (et leurs pièges).',
  essentiel: [["Produit, quotient", "√(a × b) = √a × √b ; √(a ÷ b) = √a ÷ √b"], ["Simplifier", "plus grand carré qui divise : √72 = √36 × √2 = 6√2"], ["Encadrer", "√50 : 49 < 50 < 64, donc entre 7 et 8"], ["Valeurs", "√2 ≈ 1,414 · √3 ≈ 1,732 · √5 ≈ 2,236"]],
  pieges: ["√(a + b) ≠ √a + √b : √(9 + 16) = 5, pas 7.", "Une racine carrée est toujours positive."],
  lesson: [
    { h: 'Définition', p: '√a est le nombre <b>positif</b> dont le carré vaut a : √49 = 7 (et pas −7). On ne prend la racine que d’un nombre positif ou nul.' },
    { h: 'Les racines parfaites', html: () => cells(Array.from({ length: S.set.sq }, (_, i) => ['√' + g((i + 1) ** 2), i + 1])) },
    { h: 'Les règles', rules: [['Produit', '√(a × b) = √a × √b', '√8 × √2 = √16 = 4'], ['Quotient', '√(a ÷ b) = √a ÷ √b', '√(49/4) = 7/2'], ['Carré', '(√a)² = a', '(√5)² = 5']],
      trap: '√(a + b) ≠ √a + √b : √(9 + 16) = √25 = 5, alors que √9 + √16 = 7.' },
    { h: 'Encadrer une racine', p: 'Pour situer √N, cherche les deux carrés qui l’entourent : 49 &lt; 50 &lt; 64, donc 7 &lt; √50 &lt; 8 (et √50 est tout près de 7).',
      check: { q: '√200 est entre quels entiers ?', a: '196 < 200 < 225 : entre 14 et 15.' } },
    { h: 'Valeurs approchées à connaître', html: cells(Object.entries(APX).map(([n, v]) => ['√' + n, '≈ ' + fr(v)])) },
    { h: 'Simplifier', p: 'Cherche le <b>plus grand carré parfait</b> qui divise le nombre : 72 = 36 × 2, donc √72 = 6√2.', html: cells(SIMP.map(([s, c, r]) => ['√' + s, c + '√' + r])),
      check: { q: 'Simplifie √48.', a: '48 = 16 × 3 → 4√3.' } },
  ],
  w: { perf: 3, apx: 1, simp: 2, floor: 2, prod: 1, rule: 1 },
  gens: {
    perf: () => { const n = ri(2, S.set.sq); return { q: `√${g(n * n)}`, t: 'num', v: n, a: String(n), d: [n + 1, n - 1], x: `${n}² = ${g(n * n)}.` }; },
    apx: () => { const n = +rnd(Object.keys(APX)), v = APX[n]; return { q: `√${n} ≈ ?`, t: 'num', v, tol: 0.006, a: fr(v), s: fr(v), d: Object.values(APX).filter(x => x !== v).map(fr), x: `À connaître : √${n} ≈ ${fr(v)} (deux décimales suffisent).` }; },
    simp: () => { const [s, c, r] = rnd(SIMP); return { q: `√${s} = ?√${r}`, t: 'num', v: c, a: `${c}√${r}`, s: String(c), d: [c + 1, c * c, r], x: `${s} = ${c * c} × ${r}, donc √${s} = ${c}√${r}.` }; },
    floor: () => { let N; do N = ri(5, S.set.sq ** 2); while (Number.isInteger(Math.sqrt(N))); const r = Math.floor(Math.sqrt(N)); return { q: `√${g(N)} est compris entre quel entier et le suivant ?`, t: 'num', v: r, a: String(r), d: [r + 1, r - 1], x: `${r}² = ${g(r * r)} &lt; ${g(N)} &lt; ${g((r + 1) ** 2)} = ${r + 1}², donc ${r} &lt; √${g(N)} &lt; ${r + 1}.` }; },
    prod: () => { const [a, b] = rnd(PROD), v = Math.sqrt(a * b); return { q: `√${a} × √${b}`, t: 'num', v, a: String(v), d: [v + 1, a + b, v * 2], x: `√${a} × √${b} = √${a * b} = ${v}.` }; },
    rule: () => { const ok = rnd(TRUE), c = shuf([ok, ...shuf(FALSE).slice(0, 3)]); return { q: 'Laquelle de ces égalités est toujours vraie ?', t: 'qcm', c, v: ok, a: ok, x: 'À retenir : la racine se distribue sur × et ÷, jamais sur + et −.' }; },
  },
  intrus: () => {
    const n = ri(4, Math.min(S.set.sq, 20)), lo = n * n, hi = (n + 1) ** 2, set = new Set();
    while (set.size < 3) set.add(ri(lo + 1, hi - 1));
    const b = rnd([hi + ri(1, 2 * n), lo - ri(1, 2 * n - 2)]);
    return { q: `Trois racines sont entre ${n} et ${n + 1}. Laquelle n’y est pas ?`, t: 'qcm', c: shuf([...set, b]).map(x => '√' + g(x)), v: '√' + g(b), a: '√' + g(b), x: `${n}² = ${lo} et ${n + 1}² = ${hi} : ${g(b)} est ${b > hi ? 'au-dessus' : 'en dessous'}.` };
  },
};
