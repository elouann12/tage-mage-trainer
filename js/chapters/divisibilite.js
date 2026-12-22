import { rnd, ri, g, ds, shuf } from '../lib.js';

const DV = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 25];
const RULE = {
  2: 'Il se termine par 0, 2, 4, 6 ou 8.', 3: 'La somme de ses chiffres est un multiple de 3.',
  4: 'Ses 2 derniers chiffres forment un multiple de 4.', 5: 'Il se termine par 0 ou 5.',
  6: 'Il est divisible par 2 ET par 3.', 7: 'Dizaines − 2 × unités donne 0 ou un multiple de 7.',
  8: 'Ses 3 derniers chiffres forment un multiple de 8.', 9: 'La somme de ses chiffres est un multiple de 9.',
  10: 'Il se termine par 0.', 11: 'Somme des rangs impairs − somme des rangs pairs = 0 ou un multiple de 11.',
  12: 'Il est divisible par 3 ET par 4.', 15: 'Il est divisible par 3 ET par 5.', 25: 'Il se termine par 00, 25, 50 ou 75.',
};
const EX = { 2: '1 358', 3: '1 236 (1 + 2 + 3 + 6 = 12)', 4: '7 316 (16 = 4 × 4)', 5: '2 345', 6: '1 236 (pair, somme 12)', 7: '413 (41 − 6 = 35)', 8: '5 104 (104 = 8 × 13)', 9: '4 572 (somme 18)', 10: '3 470', 11: '1 353 ((3 + 3) − (5 + 1) = 0)', 12: '1 236 (somme 12, et 36 = 4 × 9)', 15: '2 145 (finit par 5, somme 12)', 25: '3 175' };

const lim = d => (d === 7 ? [100, 999] : [100, 9999]);
const yes = d => { const [a, b] = lim(d); return d * ri(Math.ceil(a / d), Math.floor(b / d)); };
const TRAP = { 9: [3], 4: [2], 8: [4], 6: [2, 3], 12: [6, 3, 4], 15: [3, 5], 25: [5], 10: [2, 5] };
const no = d => { const [a, b] = lim(d); let N; do { const t = TRAP[d] && Math.random() < 0.7 ? rnd(TRAP[d]) : 0; N = t ? t * ri(Math.ceil(a / t), Math.floor(b / t)) : ri(a, b); } while (N % d === 0); return N; };

function why(N, d) {
  const s = String(N), ok = N % d === 0, by3 = `somme des chiffres ${s.split('').join(' + ')} = ${ds(N)}`;
  let r;
  switch (d) {
    case 2: case 5: case 10: r = `Il se termine par ${s.slice(-1)}`; break;
    case 3: case 9: r = `La ${by3}, ${ds(N) % d ? 'pas un' : 'un'} multiple de ${d}`; break;
    case 4: case 25: { const e = +s.slice(-2); r = `Les 2 derniers chiffres font ${s.slice(-2)}` + (e % d ? `, pas un multiple de ${d}` : ` = ${d} × ${e / d}`); break; }
    case 8: { const e = +s.slice(-3); r = `Les 3 derniers chiffres font ${s.slice(-3)}` + (e % 8 ? ', pas un multiple de 8' : ` = 8 × ${e / 8}`); break; }
    case 6: r = `Par 2 : ${N % 2 ? 'non (impair)' : 'oui'} ; par 3 : ${N % 3 ? 'non' : 'oui'} (${by3})`; break;
    case 12: r = `Par 3 : ${N % 3 ? 'non' : 'oui'} (${by3}) ; par 4 : ${N % 4 ? 'non' : 'oui'} (fin en ${s.slice(-2)})`; break;
    case 15: r = `Par 3 : ${N % 3 ? 'non' : 'oui'} (${by3}) ; par 5 : ${N % 5 ? 'non' : 'oui'}`; break;
    case 7: { const dz = Math.floor(N / 10), u = N % 10, v = dz - 2 * u; r = `${dz} − 2 × ${u} = ${g(v)}, ${v % 7 ? 'pas un' : 'un'} multiple de 7`; break; }
    case 11: { const dg = s.split('').reverse().map(Number), a = dg.filter((_, i) => i % 2 === 0), b = dg.filter((_, i) => i % 2); const A = a.reduce((x, y) => x + y, 0), B = b.reduce((x, y) => x + y, 0); r = `En partant de la droite : (${a.join(' + ')}) − (${b.join(' + ')}) = ${g(A - B)}, ${(A - B) % 11 ? 'pas un' : 'un'} multiple de 11`; break; }
  }
  return `${r} : ${g(N)} ${ok ? 'est' : 'n’est pas'} divisible par ${d}.`;
}

export default {
  id: 'divisibilite', short: '4', label: 'Chapitre 4', tag: 'Calcul', title: 'Critères de divisibilité',
  intro: 'Savoir en un coup d’œil si un nombre se divise par 2, 3, 4… jusqu’à 25, sans poser la division.',
  essentiel: [["Par 2, 5, 10", "dernier chiffre : pair / 0 ou 5 / 0"], ["Par 4, 8, 25", "2 derniers chiffres (4, 25) ou 3 derniers (8) : 7 316 → 16 = 4 × 4"], ["Par 3, 9", "somme des chiffres : 4 572 → 18, divisible par 3 et par 9"], ["Par 6, 12, 15", "2 ET 3 ; 3 ET 4 ; 3 ET 5"], ["Par 7", "dizaines − 2 × unités : 413 → 41 − 6 = 35"], ["Par 11", "somme alternée des chiffres = 0 ou multiple de 11 : 1 353 → 0"]],
  pieges: ["Divisible par 9 ⇒ par 3, mais pas l’inverse (12).", "Divisible par 2 et par 6 ne veut pas dire par 12 (18)."],
  noPairs: true,
  lesson: [
    { h: 'À quoi ça sert au TAGE MAGE', p: 'Simplifier une fraction en une seconde, éliminer des propositions en Calcul, repérer une série de multiples en Logique. L’objectif : répondre <b>sans poser la division</b>.' },
    { h: 'Regarder la fin du nombre', rules: [['2', 'se termine par 0, 2, 4, 6 ou 8', '1 358'], ['5', 'se termine par 0 ou 5', '2 345'], ['10', 'se termine par 0', '3 470'], ['4', 'ses 2 derniers chiffres forment un multiple de 4', '7 316 → 16 = 4 × 4'], ['25', 'se termine par 00, 25, 50 ou 75', '3 175'], ['8', 'ses 3 derniers chiffres forment un multiple de 8', '5 104 → 104 = 8 × 13']],
      check: { q: '4 732 est-il divisible par 4 ? par 8 ?', a: 'Par 4 : oui, 32 = 4 × 8. Par 8 : non, 732 = 8 × 91,5.' } },
    { h: 'Additionner les chiffres', rules: [['3', 'la somme des chiffres est un multiple de 3', '1 236 → 1 + 2 + 3 + 6 = 12'], ['9', 'la somme des chiffres est un multiple de 9', '4 572 → 18']],
      tip: 'Si la somme est encore grande, recommence : 98 769 → 39 → 12. C’est un multiple de 3, mais pas de 9.' },
    { h: 'Combiner deux critères', rules: [['6', 'divisible par 2 ET par 3', '1 236'], ['12', 'divisible par 3 ET par 4', '1 236 → somme 12 et fin en 36'], ['15', 'divisible par 3 ET par 5', '2 145 → finit par 5, somme 12']],
      trap: 'Les deux diviseurs doivent n’avoir aucun facteur en commun. 18 est divisible par 2 et par 6, mais pas par 12 : 2 et 6 partagent le facteur 2.' },
    { h: 'Les deux critères plus rares : 7 et 11', rules: [['7', 'nombre de dizaines − 2 × chiffre des unités = 0 ou multiple de 7', '413 → 41 − 6 = 35 = 5 × 7'], ['11', '(chiffres de rang impair) − (chiffres de rang pair) = 0 ou multiple de 11, en partant de la droite', '1 353 → (3 + 3) − (5 + 1) = 0']],
      check: { q: '364 est-il divisible par 7 ?', a: 'Oui : 36 − 2 × 4 = 28 = 4 × 7.' } },
    { h: 'Les implications à retenir', p: 'Divisible par 9 ⇒ divisible par 3 (l’inverse est faux : 12). Divisible par 8 ⇒ par 4 ⇒ par 2. Divisible par 10 ⇒ par 2 et par 5.',
      check: { q: '2 016 est-il divisible par 9 ? par 8 ?', a: 'Par 9 : 2 + 0 + 1 + 6 = 9, oui. Par 8 : 016 = 16 = 8 × 2, oui.' } },
  ],
  w: { dv: 3, rule: 1, which: 2 },
  gens: {
    dv: () => { const d = rnd(DV), N = Math.random() < 0.5 ? yes(d) : no(d), ok = N % d === 0; return { q: `${g(N)} est-il divisible par ${d} ?`, t: 'yn', v: ok, a: ok ? 'Oui' : 'Non', vf: `${g(N)} est divisible par ${d}`, x: why(N, d) }; },
    rule: () => { const d = rnd(DV); const c = shuf([RULE[d], ...shuf(DV.filter(e => e !== d)).slice(0, 3).map(e => RULE[e])]); return { q: `Un nombre est divisible par ${d} si…`, t: 'qcm', c, v: RULE[d], a: RULE[d], x: `Exemple : ${EX[d]}.` }; },
    which: () => { const d = rnd([3, 4, 6, 7, 8, 9, 11, 12, 15]), y = yes(d), set = new Set([y]); while (set.size < 4) set.add(no(d)); return { q: `Lequel est divisible par ${d} ?`, t: 'qcm', c: shuf([...set]).map(g), v: g(y), a: g(y), x: why(y, d) }; },
  },
  intrus: () => { const d = rnd([3, 4, 6, 7, 8, 9, 11, 12, 25]), n = no(d), set = new Set([n]); while (set.size < 4) set.add(yes(d)); return { q: `Trois sont divisibles par ${d}. Lequel ne l’est pas ?`, t: 'qcm', c: shuf([...set]).map(g), v: g(n), a: g(n), x: why(n, d) }; },
};
