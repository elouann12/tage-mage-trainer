import { rnd, ri, nz, g, fr, par, lin, problemSet } from '../lib.js';

const KN = { 2: 'Le double', 3: 'Le triple', 4: 'Le quadruple', 5: 'Le quintuple' };
const T = [
  () => { const k = ri(2, 5), x = ri(4, 15), b = ri(2, k * x - 1), c = k * x - b;
    return { txt: `${KN[k]} d’un nombre, diminué de ${b}, vaut ${c}.`, def: 'Avec x ce nombre :', ask: 'Quel est ce nombre ?', eq: `${k}x − ${b} = ${c}`, traps: [`${k}(x − ${b}) = ${c}`, `${k}x + ${b} = ${c}`, `x − ${k * b} = ${c}`], sol: x,
      steps: `${k}x = ${c} + ${b} = ${c + b}, donc x = ${x}.`, why: `« ${KN[k]} d’un nombre » s’écrit ${k}x ; « diminué de ${b} » retire ${b} à ce résultat, pas au nombre de départ : pas de parenthèses.` }; },
  () => { const k = ri(2, 5), b = ri(2, 7), x = ri(b + 2, 25), c = k * (x - b);
    return { txt: `On retire ${b} à un nombre, puis on multiplie le résultat par ${k} : on obtient ${c}.`, def: 'Avec x ce nombre :', ask: 'Quel est ce nombre ?', eq: `${k}(x − ${b}) = ${c}`, traps: [`${k}x − ${b} = ${c}`, `${k}(x + ${b}) = ${c}`, `x − ${b} = ${k} × ${c}`], sol: x,
      steps: `x − ${b} = ${c} ÷ ${k} = ${x - b}, donc x = ${x}.`, why: `L’ordre des opérations compte : on retire d’abord ${b}, puis on multiplie TOUT le résultat par ${k}. D’où les parenthèses.` }; },
  () => { const d = ri(2, 4), nm = { 2: ['La moitié', 'e'], 3: ['Le tiers', ''], 4: ['Le quart', ''] }[d], x = d * ri(2, 12), b = ri(2, 15), c = x / d + b;
    return { txt: `${nm[0]} d’un nombre, augmenté${nm[1]} de ${b}, est égal${nm[1]} à ${c}.`, def: 'Avec x ce nombre :', ask: 'Quel est ce nombre ?', eq: `x/${d} + ${b} = ${c}`, traps: [`(x + ${b})/${d} = ${c}`, `${d}x + ${b} = ${c}`, `x/${d} − ${b} = ${c}`], sol: x,
      steps: `x/${d} = ${c} − ${b} = ${c - b}, donc x = ${c - b} × ${d} = ${x}.`, why: `On prend d’abord ${nm[0].toLowerCase()} du nombre (x/${d}), puis on ajoute ${b}. Si on avait ajouté ${b} avant de diviser, il faudrait des parenthèses.` }; },
  () => { const d = ri(2, 9), x = ri(5, 30), s = 2 * x + d;
    return { txt: `Paul a ${d} ans de plus que Léa. À eux deux, ils ont ${s} ans.`, def: 'Avec x l’âge de Léa :', ask: 'Quel âge a Léa ?', eq: `x + (x + ${d}) = ${s}`, traps: [`x + (x − ${d}) = ${s}`, `x + ${d} = ${s}`, `2x = ${s} + ${d}`], sol: x, unit: 'ans',
      steps: `2x + ${d} = ${s}, 2x = ${s - d}, x = ${x}. Paul a ${x + d} ans.`, why: `Léa a x ans, Paul a ${d} ans de PLUS, donc x + ${d}. « À eux deux » : on additionne les deux âges.` }; },
  () => { const d = ri(1, 4), x = ri(1, 6), t = 5 * x + 2 * d;
    return { txt: `Un stylo coûte ${d} € de plus qu’un crayon. 3 crayons et 2 stylos coûtent ${t} € en tout.`, def: 'Avec x le prix d’un crayon :', ask: 'Combien coûte un crayon ?', eq: `3x + 2(x + ${d}) = ${t}`, traps: [`3x + 2x + ${d} = ${t}`, `3(x + ${d}) + 2x = ${t}`, `5(x + ${d}) = ${t}`], sol: x, unit: '€',
      steps: `3x + 2x + ${2 * d} = ${t}, 5x = ${t - 2 * d}, x = ${x}.`, why: `Un stylo coûte x + ${d}. Les ${d} € de plus se paient sur CHACUN des 2 stylos : 2(x + ${d}).` }; },
  () => { const x = ri(5, 60), s = 3 * x + 3;
    return { txt: `La somme de trois entiers consécutifs vaut ${s}.`, def: 'Avec x le plus petit :', ask: 'Quel est le plus petit des trois ?', eq: `x + (x + 1) + (x + 2) = ${s}`, traps: [`3x = ${s}`, `x + 2x + 3x = ${s}`, `x + (x + 2) + (x + 4) = ${s}`], sol: x,
      steps: `3x + 3 = ${s}, 3x = ${s - 3}, x = ${x}.`, why: '« Consécutifs » : chaque nombre vaut le précédent + 1 (x, x + 1, x + 2). Les consécutifs PAIRS ou IMPAIRS, eux, vont de 2 en 2.' }; },
  () => { const n = ri(2, 10), m = ri(2, 10), x = n + 2 * m;
    return { txt: `Dans ${n} ans, Marc aura le double de l’âge qu’il avait il y a ${m} ans.`, def: 'Avec x l’âge actuel de Marc :', ask: 'Quel âge a Marc aujourd’hui ?', eq: `x + ${n} = 2(x − ${m})`, traps: [`2(x + ${n}) = x − ${m}`, `x + ${n} = 2x − ${m}`, `x − ${m} = 2(x + ${n})`], sol: x, unit: 'ans',
      steps: `x + ${n} = 2x − ${2 * m}, donc x = ${n} + ${2 * m} = ${x}.`, why: `L’âge futur (x + ${n}) vaut le double de l’âge passé (x − ${m}) : le « 2 × » porte sur l’âge passé, entre parenthèses.` }; },
  () => { const p = rnd([10, 20, 25, 50]), x = 20 * ri(2, 20), c = x * (100 + p) / 100;
    return { txt: `Après une hausse de ${p} %, un article coûte ${c} €.`, def: 'Avec x le prix de départ :', ask: 'Quel était le prix de départ ?', eq: `x × ${fr(1 + p / 100)} = ${c}`, traps: [`x + ${p} = ${c}`, `x × ${fr(p / 100)} = ${c}`, `x = ${c} × ${fr(1 - p / 100)}`], sol: x, unit: '€',
      steps: `x = ${c} ÷ ${fr(1 + p / 100)} = ${x}. Piège : retirer ${p} % à ${c} donnerait ${fr(+(c * (1 - p / 100)).toFixed(2))}, pas ${x}.`, why: `Augmenter de ${p} %, c’est multiplier par ${fr(1 + p / 100)}. On part du prix INCONNU x, et c’est lui qu’on multiplie.` }; },
];
const P = problemSet(T);

export default {
  id: 'equations', short: '12', label: 'Chapitre 12', tag: 'Calcul · Conditions minimales', title: 'Les équations du 1er degré',
  intro: 'Isoler x en quelques gestes, et surtout traduire un énoncé écrit en équation sans se tromper.',
  essentiel: [["Principe", "même opération des deux côtés ; isole x, puis vérifie en remplaçant"], ["Traduire", "nomme x, exprime le reste avec x, trouve la phrase de l’égalité"], ["Dictionnaire", "« de plus que » +, « le triple » 3x, « la moitié » x/2, « consécutifs » x, x + 1"]],
  pieges: ["« On retire 3 puis on double » = 2(x − 3), pas 2x − 3.", "Relis la question : on demande parfois autre chose que x."],
  lesson: [
    { h: 'Le principe : la balance', p: 'Une équation est une balance en équilibre. Tant que tu fais <b>la même opération des deux côtés</b>, l’égalité reste vraie. Le but : laisser x seul d’un côté.',
      rules: [['+ / −', 'on ajoute ou on retire la même chose des deux côtés', 'x + 7 = 12 → x = 12 − 7 = 5'], ['× / ÷', 'on multiplie ou on divise les deux côtés par le même nombre (non nul)', '4x = 28 → x = 7']] },
    { h: 'La méthode en 3 gestes', rules: [['1', 'développer et regrouper les x d’un côté, les nombres de l’autre', '5x − 3 = 2x + 9 → 3x = 12'], ['2', 'diviser par le coefficient de x', 'x = 12 ÷ 3 = 4'], ['3', 'vérifier en remplaçant', '5 × 4 − 3 = 17 et 2 × 4 + 9 = 17']],
      tip: 'Au TAGE MAGE, la vérification peut remplacer le calcul : teste les réponses proposées dans l’équation.' },
    { h: 'Mettre en équation : la vraie difficulté', p: 'Avant de calculer, il faut traduire la phrase. Quatre réflexes :',
      rules: [['Nommer', 'choisis x pour la quantité demandée (ou la plus petite)', 'x = l’âge de Léa'], ['Exprimer', 'écris toutes les autres quantités avec x', 'Paul a 4 ans de plus → x + 4'], ['Relier', 'trouve la phrase qui donne l’égalité (« vaut », « en tout », « à eux deux »)', 'x + (x + 4) = 30'], ['Répondre', 'relis la question : on demande parfois autre chose que x', 'l’âge de Paul = x + 4']] },
    { h: 'Le dictionnaire français → maths', rules: [['de plus que', '+', 'Paul a 4 ans de plus que Léa : P = L + 4'], ['de moins que', '−', '3 € de moins : x − 3'], ['le double, le triple', '2x, 3x', 'le triple d’un nombre : 3x'], ['la moitié, le tiers', 'x/2, x/3', 'le tiers du prix : x/3'], ['de (après un %)', '×', '20 % de x : 0,2x'], ['augmenter de p %', '× (1 + p/100)', '+ 20 % : × 1,2'], ['consécutifs', 'x, x + 1, x + 2', 'pairs consécutifs : x, x + 2, x + 4']] },
    { h: 'Les parenthèses : le piège n°1', p: '« On retire 3 à un nombre, puis on double » : 2(x − 3). « On double un nombre, puis on retire 3 » : 2x − 3. L’ordre des actions dans la phrase décide des parenthèses.',
      trap: '« 2 stylos qui coûtent chacun x + 1 € » : 2(x + 1), pas 2x + 1.',
      check: { q: 'Dans 5 ans, Inès aura le triple de l’âge qu’elle avait il y a 5 ans. Quelle équation ?', a: 'x + 5 = 3(x − 5), donc x = 10.' } },
  ],
  w: { lin: 2, both: 2, frac: 1, pb: 4 },
  gens: {
    lin: () => { const a = rnd([-1, 1]) * ri(2, 9), x = nz(-10, 12), b = nz(-20, 20), c = a * x + b; return { q: `${lin(a, b)} = ${g(c)}`, t: 'num', neg: true, v: x, a: g(x), d: [-x, c - b], x: `${g(a)}x = ${g(c)} − ${par(b)} = ${g(c - b)}, donc x = ${g(c - b)} ÷ ${par(a)} = ${g(x)}.` }; },
    both: () => { const a = ri(2, 9); let c; do c = ri(1, 9); while (c === a); const x = nz(-9, 12), b = nz(-15, 15), d = (a - c) * x + b; return { q: `${lin(a, b)} = ${lin(c, d)}`, t: 'num', neg: true, v: x, a: g(x), d: [-x], x: `On regroupe : ${a}x − ${c === 1 ? '' : c}x = ${g(d)} − ${par(b)}, soit ${g(a - c)}x = ${g(d - b)}, donc x = ${g(x)}.` }; },
    frac: () => { const d = ri(2, 5), x = d * nz(-6, 10), b = nz(-12, 12), c = x / d + b; return { q: `x/${d} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${g(c)}`, t: 'num', neg: true, v: x, a: g(x), d: [x / d, c - b], x: `x/${d} = ${g(c)} − ${par(b)} = ${g(c - b)}, donc x = ${g(c - b)} × ${d} = ${g(x)}.` }; },
    pb: P.pb,
  },
  mise: P.mise,
};
