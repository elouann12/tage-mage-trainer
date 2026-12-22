import { rnd, ri, g, fr, shuf, range, isP, minF, ds, PRIMES, sup } from '../lib.js';

const CAND = range(2, 101).filter(n => n === 2 || n === 5 || (n % 2 && n % 5));
const TRAPS = [49, 51, 57, 77, 87, 91, 93, 119];
const ODDC = range(9, 199).filter(n => n % 2 && n % 5 && !isP(n));
function fact(n) { const f = {}; let m = n; for (let p = 2; m > 1; p++) while (m % p === 0) { f[p] = (f[p] || 0) + 1; m /= p; } return f; }
const fstr = f => Object.entries(f).map(([p, e]) => p + (e > 1 ? sup(e) : '')).join(' × ');
const fval = f => Object.entries(f).reduce((s, [p, e]) => s * p ** e, 1);

export default {
  id: 'premiers', short: '6', label: 'Chapitre 6', tag: 'Calcul · Logique', title: 'Les nombres premiers',
  intro: 'Reconnaître instantanément les 26 nombres premiers jusqu’à 101, les faux amis, et décomposer un nombre.',
  essentiel: [["Liste", "2 3 5 7 · 11 13 17 19 · 23 29 · 31 37 · 41 43 47 · 53 59 · 61 67 · 71 73 79 · 83 89 · 97 · 101"], ["Tester N", "essaie les premiers ≤ √N ; jusqu’à 120, 2, 3, 5 et 7 suffisent"], ["Décomposer", "divise par 2, puis 3, 5, 7… : 360 = 2³ × 3² × 5"], ["Définition", "exactement 2 diviseurs : 1 n’est pas premier, 2 est le seul pair"]],
  pieges: ["Faux amis : 51 = 3 × 17, 57 = 3 × 19, 87 = 3 × 29, 91 = 7 × 13, 119 = 7 × 17.", "En Logique, le premier peut se cacher sur 2 chiffres d’un nombre (23 dans 238)."],
  lesson: [
    { h: 'Définition', p: 'Un nombre premier a <b>exactement deux diviseurs</b> : 1 et lui-même. 1 n’est donc pas premier. 2 est le seul nombre premier pair.' },
    { h: 'Les 26 premiers jusqu’à 101', html: () => `<div class="pg">${range(1, 101).map(n => `<span class="${isP(n) ? 'p' : TRAPS.includes(n) ? 't' : ''}">${n}</span>`).join('')}</div>`,
      tip: 'Par dizaine : 4, 4, 2, 2, 3, 2, 2, 3, 2, 1, puis 101. Pour la dizaine 1–10 : 2, 3, 5, 7 ; pour 11–20 : 11, 13, 17, 19.' },
    { h: 'Tester un nombre', p: 'Il suffit d’essayer les nombres premiers inférieurs ou égaux à √N. <b>Jusqu’à 120, tester 2, 3, 5 et 7 suffit</b>, car 11² = 121.',
      check: { q: '119 est-il premier ?', a: 'Non : 119 = 7 × 17.' } },
    { h: 'Les faux amis', p: 'Impairs, ne finissent pas par 5, et pourtant pas premiers (en pointillé dans la grille) :',
      rules: TRAPS.map(n => [String(n), `${n} = ${minF(n)} × ${n / minF(n)}`, minF(n) === 3 ? `somme des chiffres ${ds(n)}` : 'divisible par 7']) },
    { h: 'Décomposer en facteurs premiers', p: 'Divise par 2 tant que possible, puis par 3, 5, 7… Exemple : 360 → 180 → 90 → 45 → 15 → 5 → 1, donc 360 = 2³ × 3² × 5. Sert à simplifier des fractions et à trouver PGCD et PPCM.',
      check: { q: 'Décompose 84.', a: '84 = 2² × 3 × 7.' } },
    { h: 'En Logique', tip: 'Une série peut cacher des premiers sur seulement deux chiffres d’un nombre : dans 238, 23 est premier ; dans 371, 71 l’est.' },
  ],
  w: { isp: 3, next: 2, fac: 2, count: 1, decomp: 1 },
  gens: {
    isp: () => {
      const n = Math.random() < 0.35 ? rnd(TRAPS.filter(t => t <= 101)) : rnd(CAND), p = isP(n), f = minF(n), t = PRIMES.filter(q => q * q <= n);
      return { q: `${n} est-il premier ?`, t: 'yn', v: p, a: p ? 'Oui' : 'Non', vf: `${n} est premier`,
        x: p ? (t.length ? `On teste ${t.join(', ')} (premiers ≤ √${n} ≈ ${fr(Math.sqrt(n).toFixed(1))}) : aucun ne divise ${n}.` : `${n} est premier.`) : `${n} = ${f} × ${n / f}.` };
    },
    next: () => { const n = rnd(PRIMES.filter(p => p < 101)), nx = PRIMES.find(q => q > n); return { q: `Nombre premier suivant ${n} ?`, t: 'num', v: nx, a: String(nx), d: [nx + 2, nx - 2, nx + 4].filter(x => x > n), x: `Entre ${n} et ${nx} : ${range(n + 1, nx - 1).map(m => `${m} = ${minF(m)} × ${m / minF(m)}`).join(' ; ')}.` }; },
    fac: () => { const n = rnd(ODDC), f = minF(n); return { q: `Plus petit diviseur premier de ${n} ?`, t: 'num', v: f, a: String(f), d: [3, 7, 11, 13].filter(x => x !== f), x: `${n} = ${f} × ${n / f}` + (f === 3 ? ` (somme des chiffres ${ds(n)}).` : f === 7 ? ` (pas divisible par 3 : somme ${ds(n)}).` : '.') }; },
    count: () => { const a = rnd([1, 11, 21, 31, 41, 51, 61, 71, 81]), b = a + rnd([9, 19]), l = PRIMES.filter(p => p >= a && p <= b); return { q: `Combien de nombres premiers entre ${a} et ${b} ?`, t: 'num', v: l.length, a: String(l.length), x: `${l.join(', ')}.` }; },
    decomp: () => {
      let f, n; do { f = {}; [[2, ri(0, 4)], [3, ri(0, 3)], [5, ri(0, 2)], [7, ri(0, 1)]].forEach(([p, e]) => { if (e) f[p] = e; }); n = fval(f); } while (n < 24 || n > 1000 || Object.keys(f).length < 2);
      const ok = fstr(f), opts = new Set([ok]);
      while (opts.size < 4) { const h = { ...f }, p = rnd(Object.keys(h)); h[p] += rnd([-1, 1]); if (!h[p]) delete h[p]; if (Math.random() < 0.3) { const q = rnd(['2', '3', '5', '7']); h[q] = (h[q] || 0) + 1; } if (Object.keys(h).length) opts.add(fstr(h)); }
      return { q: `Décomposition de ${g(n)} ?`, t: 'qcm', c: shuf([...opts]), v: ok, a: ok, x: `${g(n)} = ${ok}.` };
    },
  },
  intrus: () => { const bad = rnd(TRAPS), good = shuf(PRIMES.filter(p => p > 10)).slice(0, 3); return { q: 'Trois sont premiers. Lequel ne l’est pas ?', t: 'qcm', c: shuf([...good, bad].map(String)), v: String(bad), a: String(bad), x: `${bad} = ${minF(bad)} × ${bad / minF(bad)}.` }; },
};
