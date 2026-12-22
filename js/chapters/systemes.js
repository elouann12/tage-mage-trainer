import { rnd, ri, nz, g, par, lin2, problemSet } from '../lib.js';

const sys = (a, b) => `${a}  et  ${b}`;
const T = [
  () => { const a = ri(8, 12), e = ri(4, a - 2), x = ri(2, 10), y = ri(2, 10), n = x + y, t = a * x + e * y;
    return { txt: `Au cinéma, une place adulte coûte ${a} € et une place enfant ${e} €. Un groupe de ${n} personnes paie ${t} €.`, def: 'Avec x le nombre d’adultes et y le nombre d’enfants :', ask: 'Combien d’adultes dans le groupe ?',
      eq: sys(`x + y = ${n}`, `${a}x + ${e}y = ${t}`), traps: [sys(`x + y = ${t}`, `${a}x + ${e}y = ${n}`), sys(`x + y = ${n}`, `${e}x + ${a}y = ${t}`), sys(`x + y = ${n}`, `${a + e}(x + y) = ${t}`)], sol: x,
      steps: `On remplace y par ${n} − x : ${a}x + ${e}(${n} − x) = ${t}, soit ${a - e}x = ${t - e * n}, donc x = ${x} (et y = ${y}).`, why: 'Une équation pour compter les personnes (x + y), une autre pour l’argent : chaque groupe multiplié par SON prix.' }; },
  () => { const x = ri(3, 20), y = ri(3, 20), h = x + y, p = 2 * x + 4 * y;
    return { txt: `Dans une ferme, il y a des poules et des lapins : ${h} têtes et ${p} pattes au total.`, def: 'Avec x le nombre de poules et y le nombre de lapins :', ask: 'Combien de lapins ?',
      eq: sys(`x + y = ${h}`, `2x + 4y = ${p}`), traps: [sys(`x + y = ${p}`, `2x + 4y = ${h}`), sys(`x + y = ${h}`, `4x + 2y = ${p}`), sys(`x + y = ${h}`, `6(x + y) = ${p}`)], sol: y,
      steps: `Astuce : si les ${h} animaux étaient des poules, il y aurait ${2 * h} pattes. Il en manque ${p - 2 * h} et chaque lapin en ajoute 2, donc y = ${y}.`, why: 'Une tête par animal (x + y), 2 pattes par poule et 4 par lapin (2x + 4y).' }; },
  () => { const y = ri(3, 40), x = y + ri(2, 30), s = x + y, d = x - y;
    return { txt: `La somme de deux nombres vaut ${s} et leur différence vaut ${d}.`, def: 'Avec x le plus grand et y le plus petit :', ask: 'Quel est le plus grand ?',
      eq: sys(`x + y = ${s}`, `x − y = ${d}`), traps: [sys(`x + y = ${d}`, `x − y = ${s}`), sys(`x + y = ${s}`, `y − x = ${d}`), sys(`x × y = ${s}`, `x − y = ${d}`)], sol: x,
      steps: `On additionne les deux : 2x = ${s} + ${d} = ${s + d}, donc x = ${x} (et y = ${y}).`, why: 'x est le plus grand, donc la différence positive s’écrit x − y.' }; },
  () => { const x = ri(3, 25), y = ri(3, 25), n = x + y, t = x + 2 * y;
    return { txt: `Une tirelire contient ${n} pièces de 1 € et de 2 €, pour ${t} € au total.`, def: 'Avec x le nombre de pièces de 1 € et y celui de pièces de 2 € :', ask: 'Combien de pièces de 2 € ?',
      eq: sys(`x + y = ${n}`, `x + 2y = ${t}`), traps: [sys(`x + y = ${t}`, `x + 2y = ${n}`), sys(`x + y = ${n}`, `2x + y = ${t}`), sys(`x + y = ${n}`, `3(x + y) = ${t}`)], sol: y,
      steps: `On soustrait : (x + 2y) − (x + y) = ${t} − ${n}, donc y = ${y}.`, why: 'On compte les pièces (x + y), puis leur valeur : 1 € × x + 2 € × y.' }; },
  () => { const k = rnd([3, 4, 5]), n = rnd([2, 3, 4, 5, 6]), y = n * (k - 2), x = k * y;
    return { txt: `Un père a ${k} fois l’âge de son fils. Dans ${n} ans, il n’aura plus que ${k - 1} fois son âge.`, def: 'Avec x l’âge du père et y celui du fils :', ask: 'Quel âge a le fils ?',
      eq: sys(`x = ${k}y`, `x + ${n} = ${k - 1}(y + ${n})`), traps: [sys(`y = ${k}x`, `x + ${n} = ${k - 1}(y + ${n})`), sys(`x = ${k}y`, `x + ${n} = ${k - 1}y + ${n}`), sys(`x = ${k}y`, `x = ${k - 1}(y + ${n})`)], sol: y, unit: 'ans',
      steps: `On remplace x : ${k}y + ${n} = ${k - 1}y + ${(k - 1) * n}, donc y = ${y} (et le père a ${x} ans).`, why: `Dans ${n} ans, LES DEUX ont vieilli de ${n} ans : x + ${n} et y + ${n}.` }; },
];
const P = problemSet(T);

export default {
  id: 'systemes', short: '13', label: 'Chapitre 13', tag: 'Calcul · Conditions minimales', title: 'Équations à deux inconnues',
  intro: 'Poser un système à partir d’un énoncé, le résoudre par substitution ou combinaison, et repérer les raccourcis.',
  essentiel: [["Substitution", "isole une inconnue, remplace dans l’autre"], ["Combinaison", "même coefficient, puis soustrais les équations"], ["Raccourci", "on demande x + y : additionne les équations"], ["Poules et lapins", "suppose tout du même type, puis corrige l’écart"]],
  pieges: ["Il faut 2 informations indépendantes pour 2 inconnues (Conditions minimales).", "Chaque quantité × SA valeur : 10x + 6y, jamais 16(x + y)."],
  lesson: [
    { h: 'Deux inconnues, deux équations', p: 'Avec deux inconnues (x et y), il faut <b>deux informations indépendantes</b>. Une seule équation ne suffit pas : c’est un réflexe clé en Conditions minimales.' },
    { h: 'Substitution', rules: [['1', 'isole une inconnue dans l’équation la plus simple', 'x + y = 10 → y = 10 − x'], ['2', 'remplace-la dans l’autre équation', '3x + 2(10 − x) = 26'], ['3', 'résous, puis reviens à la première', 'x = 6, y = 4']],
      tip: 'Idéale quand une inconnue a un coefficient 1.' },
    { h: 'Combinaison', rules: [['1', 'multiplie les équations pour avoir le même coefficient devant une inconnue', '2x + 3y = 13 et x + y = 5 → 2x + 2y = 10'], ['2', 'soustrais-les : cette inconnue disparaît', 'y = 13 − 10 = 3'], ['3', 'remplace pour trouver l’autre', 'x = 2']] },
    { h: 'Les raccourcis du TAGE MAGE', rules: [['Somme et différence', 'additionne : 2x = somme + différence', 'x + y = 20, x − y = 6 → x = 13'], ['On demande x + y', 'additionne les équations sans chercher x et y', '3x + 2y = 17 et 2x + 3y = 13 → 5(x + y) = 30 → x + y = 6'], ['Poules et lapins', 'suppose que tout est du même type, puis corrige', '10 têtes, 28 pattes → 20 pattes si 10 poules, il en manque 8 → 4 lapins']],
      check: { q: '4x + y = 23 et x + 4y = 17. Que vaut x + y ?', a: 'On additionne : 5x + 5y = 40, donc x + y = 8.' } },
    { h: 'Mettre en système', p: 'Repère les <b>deux phrases qui donnent chacune une égalité</b> : souvent une qui compte des éléments (personnes, pièces, têtes) et une qui compte une valeur (prix, pattes, âge).',
      trap: 'Chaque quantité se multiplie par SA valeur : x adultes à 10 € et y enfants à 6 € → 10x + 6y, jamais 16(x + y).' },
  ],
  w: { sd: 2, sys: 2, sum: 2, pb: 4 },
  gens: {
    sd: () => { const y = nz(-10, 20), x = y + ri(1, 25), s = x + y, d = x - y; return { q: `x + y = ${g(s)} et x − y = ${d}. x = ?`, t: 'num', neg: true, v: x, a: g(x), d: [y, s - d], x: `On additionne : 2x = ${g(s)} + ${d} = ${g(s + d)}, donc x = ${g(x)}.` }; },
    sys: () => {
      let a1, b1, a2, b2, det; do { a1 = ri(1, 5); b1 = ri(1, 5); a2 = ri(1, 5); b2 = rnd([-1, 1]) * ri(1, 5); det = a1 * b2 - a2 * b1; } while (!det);
      const x = nz(-5, 9), y = nz(-5, 9), c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y, askX = Math.random() < 0.5;
      return { q: `${lin2(a1, b1, c1)} et ${lin2(a2, b2, c2)}. ${askX ? 'x' : 'y'} = ?`, t: 'num', neg: true, v: askX ? x : y, a: g(askX ? x : y), d: [askX ? y : x],
        x: `On élimine y : ${g(b2)} × (1ʳᵉ) − ${b1} × (2ᵉ) donne ${g(det)}x = ${g(c1 * b2 - c2 * b1)}, donc x = ${g(x)}. Puis on remplace : y = ${g(y)}.` };
    },
    sum: () => { const a = ri(2, 7); let b; do b = ri(1, 7); while (b === a); const x = nz(-4, 9), y = nz(-4, 9), c1 = a * x + b * y, c2 = b * x + a * y; return { q: `${lin2(a, b, c1)} et ${lin2(b, a, c2)}. x + y = ?`, t: 'num', neg: true, v: x + y, a: g(x + y), d: [x, y, c1 + c2], x: `On additionne : ${a + b}x + ${a + b}y = ${g(c1 + c2)}, donc x + y = ${g(c1 + c2)} ÷ ${a + b} = ${g(x + y)}. Inutile de calculer x et y.` }; },
    pb: P.pb,
  },
  mise: P.mise,
};
