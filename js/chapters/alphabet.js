import { rnd, ri, range } from '../lib.js';

const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const anchor = i => { const e = Math.min(25, Math.max(5, Math.round(i / 5) * 5)), d = i - e; return `EJOTY : ${AB[e - 1]} = ${e}` + (d ? `, donc ${AB[i - 1]} = ${AB[e - 1]} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${i}.` : '.'); };

export default {
  id: 'alphabet', short: 'L', label: 'Bonus Logique', bonus: true, tag: 'Logique', title: 'Rangs alphabétiques',
  intro: 'Le rang de chaque lettre, instantanément : indispensable pour les séries de lettres en Logique.',
  essentiel: [["EJOTY", "E 5, J 10, O 15, T 20, Y 25 : pars du repère le plus proche"], ["Circulaire", "après Z vient A : X + 4 = B"], ["Symétrique", "rang n ↔ 27 − n (A–Z, M–N)"]],
  pieges: ["Compte sans les doigts : chaque seconde compte en Logique.", "Une série peut jouer sur le rang ou sur la lettre symétrique."],
  lesson: [
    { h: 'Pourquoi c’est indispensable', p: 'En Logique, les séries de lettres se résolvent en remplaçant chaque lettre par son rang (A = 1, B = 2…). Si tu dois compter sur tes doigts, tu perds la question.' },
    { h: 'Les 26 rangs', html: `<div class="cells">${range(1, 26).map(i => `<div class="${i % 5 ? '' : 'hi'}"><span>${AB[i - 1]}</span><b>${i}</b></div>`).join('')}</div>`,
      tip: 'Retiens le mot <b>EJOTY</b> : E = 5, J = 10, O = 15, T = 20, Y = 25. Tout le reste se trouve à 1 ou 2 pas.' },
    { h: 'L’alphabet est circulaire', p: 'Après Z vient A, avant A vient Z. X + 4 = B (24 + 4 = 28, et 28 − 26 = 2).', check: { q: 'C − 5 = ?', a: '3 − 5 = −2, + 26 = 24 : X.' } },
    { h: 'Les lettres symétriques', p: 'Les lettres de rang n et 27 − n se répondent : A–Z, B–Y, M–N. Certaines séries jouent dessus.' },
  ],
  w: { rank: 3, letter: 3, shift: 2, sym: 1 },
  gens: {
    rank: () => { const i = ri(1, 26); return { q: `Rang de ${AB[i - 1]} ?`, t: 'num', v: i, a: String(i), x: anchor(i) }; },
    letter: () => { const i = ri(1, 26); return { q: `Lettre n° ${i} ?`, t: 'let', v: AB[i - 1], a: AB[i - 1], x: anchor(i) }; },
    shift: () => { const i = ri(1, 26), k = rnd([-1, 1]) * ri(2, 7), j = ((i - 1 + k) % 26 + 26) % 26 + 1; return { q: `${AB[i - 1]} ${k > 0 ? '+' : '−'} ${Math.abs(k)} = ?`, t: 'let', v: AB[j - 1], a: AB[j - 1], x: `${AB[i - 1]} = ${i}, ${i} ${k > 0 ? '+' : '−'} ${Math.abs(k)} = ${i + k}` + (i + k !== j ? ` → ${j} (alphabet circulaire)` : '') + ` : ${AB[j - 1]}.` }; },
    sym: () => { const i = ri(1, 26); return { q: `Lettre symétrique de ${AB[i - 1]} ?`, t: 'let', v: AB[26 - i], a: AB[26 - i], x: `${AB[i - 1]} = ${i}, 27 − ${i} = ${27 - i} : ${AB[26 - i]}.` }; },
  },
};
