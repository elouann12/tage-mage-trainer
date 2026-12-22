import { rnd, ri, g, sup, shuf } from '../lib.js';

const P = '<sup>?</sup>';
const ID = [
  ['(a + b)²', 'a² + 2ab + b²', ['a² + b²', 'a² + ab + b²', '2a + 2b']],
  ['(a − b)²', 'a² − 2ab + b²', ['a² − b²', 'a² + b²', 'a² − ab + b²']],
  ['(a + b)(a − b)', 'a² − b²', ['a² + b²', '(a − b)²', 'a² − 2ab + b²']],
];
const NEG = [
  ['7⁰', '1', ['0', '7', '−1']], ['2⁻³', '1/8', ['−8', '−6', '1/6']], ['10⁻²', '0,01', ['−100', '−20', '0,1']],
  ['5⁻¹', '1/5', ['−5', '0,5', '−1/5']], ['(1/2)⁻²', '4', ['1/4', '−4', '−1/4']], ['3⁻²', '1/9', ['−9', '−6', '1/6']], ['(−4)⁰', '1', ['−1', '0', '−4']],
];

export default {
  id: 'puissances', short: '9', label: 'Chapitre 9', tag: 'Calcul', title: 'Les puissances',
  intro: 'Les règles de calcul sur les exposants, les puissances de 2 et de 3 à reconnaître, et les identités remarquables.',
  essentiel: [["Même base", "aⁿ × aᵖ = aⁿ⁺ᵖ ; aⁿ ÷ aᵖ = aⁿ⁻ᵖ ; (aⁿ)ᵖ = aⁿˣᵖ"], ["Exposants spéciaux", "a⁰ = 1 ; a⁻ⁿ = 1/aⁿ : 2⁻³ = 1/8"], ["Même exposant", "aⁿ × bⁿ = (ab)ⁿ : 4³ × 25³ = 100³"], ["À connaître", "2¹⁰ = 1 024 ; 3⁶ = 729 ; 5⁴ = 625"], ["Identités", "(a ± b)² = a² ± 2ab + b² ; a² − b² = (a + b)(a − b) : 51² − 49² = 200"]],
  pieges: ["Produit : on additionne les exposants ; puissance de puissance : on les multiplie.", "Un exposant négatif ne rend pas le résultat négatif."],
  lesson: [
    { h: 'Définitions', rules: [['aⁿ', 'a multiplié n fois par lui-même', '2⁵ = 32'], ['a⁰', 'vaut 1 (pour a ≠ 0)', '7⁰ = 1'], ['a⁻ⁿ', 'vaut 1 / aⁿ', '2⁻³ = 1/8']] },
    { h: 'Même base : on travaille sur les exposants', rules: [['Produit', 'aⁿ × aᵖ = aⁿ⁺ᵖ', '2⁵ × 2³ = 2⁸'], ['Quotient', 'aⁿ ÷ aᵖ = aⁿ⁻ᵖ', '5⁷ ÷ 5⁴ = 5³'], ['Puissance', '(aⁿ)ᵖ = aⁿˣᵖ', '(3²)⁴ = 3⁸']],
      trap: 'Ne pas confondre : on ADDITIONNE les exposants pour un produit, on les MULTIPLIE pour une puissance de puissance.',
      check: { q: '(2³)² × 2⁴ = 2^?', a: '2⁶ × 2⁴ = 2¹⁰.' } },
    { h: 'Même exposant : on travaille sur les bases', rules: [['Produit', 'aⁿ × bⁿ = (a × b)ⁿ', '4³ × 25³ = 100³ = 1 000 000'], ['Quotient', 'aⁿ ÷ bⁿ = (a ÷ b)ⁿ', '15² ÷ 5² = 3² = 9']] },
    { h: 'À connaître par cœur', rules: [['Puissances de 2', '2, 4, 8, 16, 32, 64, 128, 256, 512, 1 024', '2¹⁰ = 1 024 ≈ 1 000'], ['Puissances de 3', '3, 9, 27, 81, 243, 729', '3⁶ = 729'], ['Puissances de 5', '5, 25, 125, 625', '5⁴ = 625']] },
    { h: 'Les identités remarquables', rules: [['(a + b)²', 'a² + 2ab + b²', '21² = 400 + 40 + 1 = 441'], ['(a − b)²', 'a² − 2ab + b²', '19² = 400 − 40 + 1 = 361'], ['(a + b)(a − b)', 'a² − b²', '21² − 19² = 40 × 2 = 80']],
      check: { q: '51² − 49² = ?', a: '(51 + 49)(51 − 49) = 100 × 2 = 200.' } },
    { h: 'Le signe', p: 'Exposant pair : toujours positif, (−3)² = 9. Exposant impair : le signe reste, (−3)³ = −27. Voir le chapitre 5.' },
  ],
  w: { pow: 3, exp: 3, neg: 1, same: 1, id: 1, diff: 1 },
  gens: {
    pow: () => { const [b, n] = rnd([[2, ri(4, 10)], [3, ri(3, 6)], [5, ri(2, 4)]]), v = b ** n; return { q: `${b}${sup(n)}`, t: 'num', v, a: g(v), d: [b ** (n - 1), b ** (n + 1), b * n], x: `${b}${sup(n - 1)} × ${b} = ${g(b ** (n - 1))} × ${b} = ${g(v)}.` }; },
    exp: () => {
      const b = rnd([2, 3, 5, 7, 10]), n = ri(2, 9), p = ri(2, 6), k = rnd(['mul', 'div', 'pow']);
      if (k === 'mul') return { q: `${b}${sup(n)} × ${b}${sup(p)} = ${b}${P}`, t: 'num', v: n + p, a: String(n + p), d: [n * p], x: `Même base, produit : on additionne les exposants, ${n} + ${p} = ${n + p}.` };
      if (k === 'div') { const m = n + p; return { q: `${b}${sup(m)} ÷ ${b}${sup(p)} = ${b}${P}`, t: 'num', v: n, a: String(n), d: [m + p, n + 1], x: `Même base, quotient : on soustrait les exposants, ${m} − ${p} = ${n}.` }; }
      return { q: `(${b}${sup(n)})${sup(p)} = ${b}${P}`, t: 'num', v: n * p, a: String(n * p), d: [n + p], x: `Puissance de puissance : on multiplie les exposants, ${n} × ${p} = ${n * p}.` };
    },
    neg: () => { const [q, ok, w] = rnd(NEG); return { q: `${q} = ?`, t: 'qcm', c: shuf([ok, ...w]), v: ok, a: ok, x: q.includes('⁰') ? 'Tout nombre non nul puissance 0 vaut 1.' : 'Exposant négatif : a⁻ⁿ = 1 / aⁿ. Le résultat n’est jamais négatif à cause de l’exposant.' }; },
    same: () => { const [a, b] = rnd([[2, 5], [4, 25], [5, 20], [2, 50], [25, 4], [8, 125]]), n = ri(2, 3), v = (a * b) ** n; return { q: `${a}${sup(n)} × ${b}${sup(n)}`, t: 'num', v, a: g(v), d: [v * 10, v / 10, (a + b) ** n], x: `Même exposant : (${a} × ${b})${sup(n)} = ${a * b}${sup(n)} = ${g(v)}.` }; },
    id: () => { const [q, ok, w] = rnd(ID); return { q: `${q} = ?`, t: 'qcm', c: shuf([ok, ...w]), v: ok, a: ok, x: `Identité remarquable : ${q} = ${ok}.` }; },
    diff: () => { const a = ri(11, 60), b = a - ri(1, 4), v = (a + b) * (a - b); return { q: `${a}² − ${b}²`, t: 'num', v, a: g(v), d: [(a - b) ** 2, v + 1, (a + b)], x: `a² − b² = (a + b)(a − b) = ${a + b} × ${a - b} = ${g(v)}.` }; },
  },
  intrus: () => {
    const base = Math.random() < 0.7 ? 2 : 3, good = shuf(base === 2 ? [16, 32, 64, 128, 256, 512, 1024] : [9, 27, 81, 243, 729]).slice(0, 3);
    const bad = rnd(base === 2 ? [48, 96, 192, 384, 768, 640, 320] : [54, 162, 72, 108, 486]);
    return { q: `Trois sont des puissances de ${base}. Lequel n’en est pas une ?`, t: 'qcm', c: shuf([...good, bad]).map(g), v: g(bad), a: g(bad), x: (() => { let o = bad; while (o % base === 0) o /= base; return `${g(bad)} = ${o} × ${g(bad / o)} : le facteur ${o} empêche d’être une puissance de ${base}.`; })() };
  },
};
