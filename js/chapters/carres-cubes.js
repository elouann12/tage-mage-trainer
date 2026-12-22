import { rnd, ri, g, shuf, range } from '../lib.js';
import { S } from '../store.js';

const cells = a => `<div class="cells">${a.map(([l, r, h]) => `<div class="${h ? 'hi' : ''}"><span>${l}</span><b>${r}</b></div>`).join('')}</div>`;
const isSq = n => Number.isInteger(Math.sqrt(n));
const sqWhy = (n, v) => {
  if (isSq(v)) return `${Math.sqrt(v)}² = ${g(v)}.`;
  const u = v % 10; if ([2, 3, 7, 8].includes(u)) return `Un carré ne se termine jamais par ${u}.`;
  const r = Math.floor(Math.sqrt(v)); return `${r}² = ${g(r * r)} et ${r + 1}² = ${g((r + 1) ** 2)} : ${g(v)} tombe entre les deux.`;
};

export default {
  id: 'carres-cubes', short: '7', label: 'Chapitre 7', tag: 'Calcul · Logique', title: 'Carrés & cubes',
  intro: 'Les carrés et les cubes à connaître par cœur, et les astuces pour reconnaître un carré ou retrouver une racine cubique.',
  essentiel: [["Carrés 11 à 25", "121 144 169 196 225 256 289 324 361 400 441 484 529 576 625"], ["Cubes 2 à 12", "8 27 64 125 216 343 512 729 1 000 1 331 1 728"], ["Carrés consécutifs", "(n + 1)² = n² + 2n + 1 : 16² = 225 + 31 = 256"], ["Racine cubique", "unité du cube → unité de la racine (2↔8, 3↔7, les autres identiques)"]],
  pieges: ["Un carré ne finit jamais par 2, 3, 7 ou 8.", "Le Grand Manuel recommande les carrés jusqu’à 25 et les cubes jusqu’à 20."],
  lesson: [
    { h: 'Pourquoi par cœur', p: 'En Logique, une série entière peut être faite de carrés ou de cubes (parfois seulement pairs ou impairs). En Calcul, ils servent à toutes les astuces. Le Grand Manuel conseille les <b>carrés jusqu’à 25</b> et les <b>cubes jusqu’à 20</b> : règle ta plage dans les Réglages.' },
    { h: 'Les carrés', html: () => cells(range(1, S.set.sq).map(n => [n + '²', g(n * n), n % 5 === 0])) },
    { h: 'Astuces sur les carrés', rules: [['Finit par 5', 'chiffres de devant × leur suivant, puis on colle 25', '35² → 3 × 4 = 12 → 1 225'], ['Consécutifs', '(n + 1)² = n² + 2n + 1', '16² = 225 + 30 + 1 = 256'], ['Finale', 'un carré ne finit jamais par 2, 3, 7 ou 8', '247 n’est pas un carré'], ['Unité 6', 'chiffre des dizaines impair', '16, 36, 196, 256'], ['Unité 0, 1, 4, 5, 9', 'chiffre des dizaines pair', '81, 144, 289, 225']],
      check: { q: '65² = ?', a: '6 × 7 = 42, puis 25 : 4 225.' } },
    { h: 'Les cubes', html: () => cells(range(1, S.set.cu).map(n => [n + '³', g(n ** 3), n % 5 === 0])) },
    { h: 'Retrouver une racine cubique', html: () => cells([[1, 1], [8, 2], [7, 3], [4, 4], [5, 5], [6, 6], [3, 7], [2, 8], [9, 9], [0, 0]].map(([u, r]) => ['cube finit par ' + u, 'racine → ' + r])),
      tip: '2 et 8 s’échangent, 3 et 7 aussi ; les autres chiffres restent identiques. ∛2 744 : sans les 3 derniers chiffres il reste 2, et 1³ ≤ 2 &lt; 2³, donc dizaine 1 ; finit par 4, donc unité 4 → 14.',
      check: { q: '∛4 913 = ?', a: 'Il reste 4 → dizaine 1 (1³ ≤ 4 < 8) ; finit par 3 → unité 7 : 17.' } },
  ],
  w: { sq: 3, cu: 2, cbrt: 2, issq: 1 },
  gens: {
    sq: () => { const n = ri(2, S.set.sq), v = n * n, t = (n - 5) / 10; return { q: `${n}²`, t: 'num', v, a: g(v), d: [v + n, v - n, (n + 1) ** 2, (n - 1) ** 2], x: n % 10 === 5 && n > 5 ? `Finit par 5 : ${t} × ${t + 1} = ${t * (t + 1)}, on colle 25 → ${g(v)}.` : `(n + 1)² = n² + 2n + 1 : ${g((n - 1) ** 2)} + ${2 * n - 1} = ${g(v)}.` }; },
    cu: () => { const n = ri(2, S.set.cu), v = n ** 3; return { q: `${n}³`, t: 'num', v, a: g(v), d: [(n + 1) ** 3, (n - 1) ** 3, v + n * n], x: `${n}² × ${n} = ${n * n} × ${n} = ${g(v)}.` }; },
    cbrt: () => { const n = ri(2, S.set.cu), c = n ** 3, h = Math.floor(c / 1000); return { q: `∛${g(c)}`, t: 'num', v: n, a: String(n), d: [n + 1, n - 1, 10 - n % 10 + Math.floor(n / 10) * 10], x: `${n}³ = ${g(c)}. Finit par ${c % 10} → racine finit par ${n % 10}` + (c >= 1000 ? `. Sans les 3 derniers chiffres il reste ${h} → dizaine ${Math.floor(n / 10)}.` : '.') }; },
    issq: () => {
      const n = ri(4, S.set.sq), r = Math.random(), v = r < 0.45 ? n * n : r < 0.75 ? n * n + rnd([-1, 1]) * ri(1, 3) : n * n + 1 + ri(0, 2 * n - 1);
      const ok = isSq(v); return { q: `${g(v)} est-il un carré parfait ?`, t: 'yn', v: ok, a: ok ? 'Oui' : 'Non', vf: `${g(v)} est un carré parfait`, x: sqWhy(n, v) };
    },
  },
  intrus: () => {
    const cube = Math.random() < 0.4;
    if (cube) { const good = shuf(range(2, S.set.cu)).slice(0, 3).map(n => n ** 3), b = rnd(range(3, S.set.cu)) ** 3 + rnd([-1, 1]) * ri(1, 9); return { q: 'Trois sont des cubes. Lequel n’en est pas un ?', t: 'qcm', c: shuf([...good, b]).map(g), v: g(b), a: g(b), x: `${g(b)} n’est pas un cube. ${good.map(c => `${g(c)} = ${Math.round(Math.cbrt(c))}³`).join(', ')}.` }; }
    const good = shuf(range(4, S.set.sq)).slice(0, 3).map(n => n * n); let b; do { const n = ri(5, S.set.sq); b = n * n + rnd([-1, 1]) * ri(1, 4); } while (isSq(b) || good.includes(b));
    return { q: 'Trois sont des carrés. Lequel n’en est pas un ?', t: 'qcm', c: shuf([...good, b]).map(g), v: g(b), a: g(b), x: sqWhy(0, b) };
  },
};
