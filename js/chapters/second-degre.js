import { rnd, ri, nz, g, fr, par, poly2, shuf, problemSet } from '../lib.js';

const D = (a, b, c) => b * b - 4 * a * c;
const dWhy = (a, b, c) => { const p = 4 * a * c; return `Δ = b² − 4ac = ${par(b)}² − 4 × ${par(a)} × ${par(c)} = ${g(b * b)} ${p < 0 ? '+' : '−'} ${g(Math.abs(p))} = ${g(D(a, b, c))}`; };
const T = [
  () => { const l = ri(2, 15), L = l + ri(1, 12), P = 2 * (L + l), A = L * l, S = L + l;
    return { txt: `Un rectangle a un périmètre de ${P} cm et une aire de ${A} cm².`, def: 'Avec x la longueur (le plus grand côté) :', ask: 'Quelle est sa longueur ?',
      eq: `x(${S} − x) = ${A}`, traps: [`x(${P} − x) = ${A}`, `x + (${S} − x) = ${A}`, `2x + 2(${P} − x) = ${A}`], sol: L, unit: 'cm',
      steps: `Longueur + largeur = ${P} ÷ 2 = ${S}, et longueur × largeur = ${A}. Deux nombres de somme ${S} et de produit ${A} : ${L} et ${l} (ou résous x² − ${S}x + ${A} = 0).`, why: `Le périmètre vaut 2 × (L + l), donc L + l = ${S} et la largeur vaut ${S} − x. L’aire est le produit des deux côtés.` }; },
  () => { const y = ri(2, 15), x = y + ri(1, 12), S = x + y, Pr = x * y;
    return { txt: `Deux nombres positifs ont pour somme ${S} et pour produit ${Pr}.`, def: 'Avec x le plus grand :', ask: 'Quel est le plus grand ?',
      eq: `x(${S} − x) = ${Pr}`, traps: [`x + ${S} = ${Pr}`, `x(x − ${S}) = ${Pr}`, `x² = ${Pr} − ${S}`], sol: x,
      steps: `x² − ${S}x + ${Pr} = 0. Cherche deux nombres de somme ${S} et de produit ${Pr} : ${x} et ${y}.`, why: `Si l’un vaut x, l’autre vaut ${S} − x (leur somme fait ${S}). Leur produit donne l’équation.` }; },
  () => { const n = ri(4, 30), N = n * (n + 1);
    return { txt: `Le produit de deux entiers positifs consécutifs vaut ${N}.`, def: 'Avec x le plus petit :', ask: 'Quel est le plus petit des deux ?',
      eq: `x(x + 1) = ${N}`, traps: [`x + (x + 1) = ${N}`, `x² + 1 = ${N}`, `2x(x + 1) = ${N}`], sol: n,
      steps: `√${N} ≈ ${fr(Math.sqrt(N).toFixed(1))} : on essaie ${n} × ${n + 1} = ${N}.`, why: 'Consécutifs : x et x + 1. « Produit » : on les multiplie.' }; },
  () => { const k = ri(1, 5), x = ri(3, 20), d = 2 * k * x + k * k;
    return { txt: `Si on allonge de ${k} cm le côté d’un carré, son aire augmente de ${d} cm².`, def: 'Avec x le côté de départ :', ask: 'Quel est le côté de départ ?',
      eq: `(x + ${k})² = x² + ${d}`, traps: [`x² + ${k}² = x² + ${d}`, `(x + ${k})² = ${d}`, `4(x + ${k}) = 4x + ${d}`], sol: x, unit: 'cm',
      steps: `(x + ${k})² = x² + ${2 * k}x + ${k * k}. Les x² s’annulent : ${2 * k}x + ${k * k} = ${d}, donc x = ${x}.`, why: `Nouvelle aire = (x + ${k})², ancienne aire = x², et la nouvelle dépasse l’ancienne de ${d}. Attention : (x + ${k})² ≠ x² + ${k}².` }; },
];
const P = problemSet(T);
const roots = () => { let r1, r2; do { r1 = ri(-9, 9); r2 = ri(-9, 9); } while (r1 === r2); return [Math.min(r1, r2), Math.max(r1, r2)]; };

export default {
  id: 'second-degre', short: '15', label: 'Chapitre 15', tag: 'Calcul', title: 'Équations du second degré',
  intro: 'Le discriminant, les trois cas, et surtout les raccourcis (somme et produit des racines) qui évitent souvent tout calcul.',
  essentiel: [["Δ", "b² − 4ac : > 0 deux solutions, = 0 une, < 0 aucune"], ["Formules", "(−b ± √Δ) ÷ 2a"], ["Raccourci", "somme des solutions −b/a, produit c/a : x² − 7x + 10 → 2 et 5"], ["Sans Δ", "x² − 5x = 0 → 0 ou 5 ; x² = 49 → ±7"]],
  pieges: ["(−5)² = 25 : b² est toujours positif.", "x² = 49 a deux solutions, 7 et −7."],
  lesson: [
    { h: 'La forme à reconnaître', p: 'Une équation du second degré s’écrit <b>ax² + bx + c = 0</b>, avec a ≠ 0. Commence toujours par tout ramener d’un côté pour obtenir cette forme, puis repère a, b et c (avec leurs signes).',
      check: { q: 'Dans 2x² = 5x − 3, que valent a, b et c ?', a: '2x² − 5x + 3 = 0 : a = 2, b = −5, c = 3.' } },
    { h: 'Le discriminant Δ', rules: [['Calcul', 'Δ = b² − 4ac', 'x² − 5x + 6 : Δ = 25 − 24 = 1'], ['Δ &gt; 0', 'deux solutions : (−b − √Δ) / 2a et (−b + √Δ) / 2a', 'x = (5 ± 1) / 2, soit 2 et 3'], ['Δ = 0', 'une solution double : −b / 2a', 'x² − 6x + 9 : x = 3'], ['Δ &lt; 0', 'aucune solution réelle', 'x² + x + 5 : Δ = −19']],
      trap: 'b² est toujours positif, même si b est négatif : (−5)² = 25.' },
    { h: 'Le raccourci : somme et produit', p: 'Quand il y a deux solutions x₁ et x₂ : <b>x₁ + x₂ = −b/a</b> et <b>x₁ × x₂ = c/a</b>. Avec a = 1, cherche deux nombres dont la somme vaut −b et le produit c.',
      rules: [['Exemple', 'x² − 7x + 10 = 0', 'somme 7, produit 10 → 2 et 5'], ['Au TAGE MAGE', 'si on demande la somme ou le produit des solutions, pas besoin de les calculer', 'x² + 3x − 40 : somme −3, produit −40']],
      check: { q: 'Solutions de x² − x − 12 = 0 ?', a: 'Somme 1, produit −12 : 4 et −3.' } },
    { h: 'Les cas sans Δ', rules: [['Pas de c', 'factorise par x', 'x² − 5x = 0 → x(x − 5) = 0 → 0 ou 5'], ['Pas de b', 'isole x²', 'x² − 49 = 0 → x = −7 ou 7'], ['Racine évidente', 'si a + b + c = 0, alors 1 est solution', '2x² − 5x + 3 : 2 − 5 + 3 = 0 → 1 est solution']],
      trap: 'x² = 49 a DEUX solutions : 7 et −7.' },
    { h: 'Les problèmes typiques', rules: [['Rectangle', 'périmètre et aire → somme et produit des côtés', 'P = 26, A = 40 → côtés de somme 13 et de produit 40 : 8 et 5'], ['Deux nombres', 'somme S et produit P → x(S − x) = P', 'somme 15, produit 56 → 7 et 8'], ['Consécutifs', 'x(x + 1) = N', '156 → 12 × 13']],
      tip: 'Dans ces problèmes, cherche d’abord les deux nombres de tête avec la somme et le produit : c’est souvent plus rapide que Δ.' },
  ],
  w: { delta: 2, nsol: 2, roots: 2, sp: 2, fact: 1, pb: 3 },
  gens: {
    delta: () => { const a = rnd([1, 1, 2, 3, -1]), b = nz(-9, 9), c = nz(-9, 9), d = D(a, b, c); return { q: `Δ de ${poly2(a, b, c)} = 0 ?`, t: 'num', neg: true, v: d, a: g(d), d: [b * b + 4 * a * c, -b * b - 4 * a * c, 2 * b - 4 * a * c], x: `${dWhy(a, b, c)}.` }; },
    nsol: () => { let a, b, c; if (Math.random() < 0.3) { const r = nz(-7, 7); a = 1; b = -2 * r; c = r * r; } else { a = rnd([1, 1, 2, -1]); b = nz(-9, 9); c = nz(-9, 9); } const d = D(a, b, c), n = d > 0 ? '2' : d === 0 ? '1' : '0';
      return { q: `Combien de solutions réelles pour ${poly2(a, b, c)} = 0 ?`, t: 'qcm', c: ['0', '1', '2'], v: n, a: n, x: `${dWhy(a, b, c)} ${d > 0 ? '&gt; 0 : deux solutions.' : d === 0 ? ': une solution double.' : '&lt; 0 : aucune solution réelle.'}` }; },
    roots: () => { const [r1, r2] = roots(), b = -(r1 + r2), c = r1 * r2, big = Math.random() < 0.5, d = D(1, b, c), s = Math.sqrt(d);
      return { q: `${poly2(1, b, c)} = 0 : plus ${big ? 'grande' : 'petite'} solution ?`, t: 'num', neg: true, v: big ? r2 : r1, a: g(big ? r2 : r1), d: [big ? r1 : r2, -(big ? r2 : r1)],
        x: `Raccourci : somme ${g(r1 + r2)}, produit ${g(c)} → ${g(r1)} et ${g(r2)}. Par Δ : ${g(d)} = ${s}², x = (${g(-b)} ± ${s}) ÷ 2.` }; },
    sp: () => { let a, b, c; do { a = rnd([1, 1, 2, 3]); b = a * nz(-8, 8); c = a * nz(-12, 12); } while (D(a, b, c) < 0); const sum = Math.random() < 0.5, v = sum ? -b / a : c / a;
      return { q: `${sum ? 'Somme' : 'Produit'} des solutions de ${poly2(a, b, c)} = 0 ?`, t: 'num', neg: true, v, a: g(v), d: [-v, sum ? b / a : -c / a, sum ? c / a : -b / a], x: sum ? `Somme = −b/a = ${g(-b)} ÷ ${a} = ${g(v)}.` : `Produit = c/a = ${g(c)} ÷ ${a} = ${g(v)}.` }; },
    fact: () => { const k = ri(2, 12), t = Math.random() < 0.5;
      const ok = t ? `x = −${k} ou x = ${k}` : `x = 0 ou x = ${k}`, c = shuf(t ? [ok, `x = ${k}`, `x = ${k * k}`, `x = −${k * k} ou x = ${k * k}`] : [ok, `x = ${k}`, `x = −${k}`, `x = 0 ou x = −${k}`]);
      return { q: t ? `Solutions de x² − ${k * k} = 0 ?` : `Solutions de x² − ${k}x = 0 ?`, t: 'qcm', c, v: ok, a: ok, x: t ? `x² = ${k * k}, donc x = ${k} ou x = −${k} : deux solutions.` : `x(x − ${k}) = 0 : un produit est nul si l’un des facteurs est nul, donc x = 0 ou x = ${k}.` }; },
    pb: P.pb,
  },
  mise: P.mise,
};
