import { rnd, ri, g, fr, shuf, problemSet } from '../lib.js';

// Chaque unité de volume exprimée en mL.
const U = { 'mL': 1, 'cL': 10, 'dL': 100, 'L': 1000, 'cm³': 1, 'dm³': 1000, 'm³': 1e6 };
const PAIRS = [['L', 'cL'], ['L', 'mL'], ['cL', 'L'], ['mL', 'L'], ['dL', 'cL'], ['dL', 'L'], ['m³', 'L'], ['L', 'm³'], ['dm³', 'L'], ['cm³', 'L'], ['L', 'cm³'], ['cm³', 'cL'], ['dm³', 'cm³'], ['m³', 'dm³'], ['cL', 'mL'], ['mL', 'cL']];
const nice = x => +(+x).toPrecision(10);
const pc = x => fr(nice(x)) + ' %';
const BASE = [0.25, 0.5, 0.75, 1.5, 2, 2.5, 3, 4, 6, 12];

const T = [
  () => { let a, c, d, b, x; do { a = rnd([10, 20, 25, 30]); c = rnd([50, 60, 70, 80, 90]); d = 5 * ri(Math.ceil((a + 5) / 5), Math.floor((c - 5) / 5)); b = ri(1, 6); x = b * (c - d) / (d - a); } while (!Number.isInteger(x * 2) || x > 30 || x <= 0);
    return { txt: `On veut obtenir un sirop à ${d} % de sucre en mélangeant ${b} L d’un sirop à ${c} % avec un sirop à ${a} %.`, def: 'Avec x le volume (en litres) de sirop à ' + a + ' % :', ask: `Quel volume (en L) de sirop à ${a} % faut-il ?`,
      eq: `${fr(a / 100)}x + ${fr(c / 100)} × ${b} = ${fr(d / 100)}(x + ${b})`, traps: [`${fr(a / 100)}x + ${fr(c / 100)} × ${b} = ${fr(d / 100)}`, `${fr(a / 100)} + ${fr(c / 100)} = ${fr(d / 100)}(x + ${b})`, `${fr(a / 100)}x + ${fr(c / 100)} × ${b} = ${fr(d / 100)}x`], sol: x, unit: 'L',
      steps: `${fr(a / 100)}x + ${fr(c * b / 100)} = ${fr(d / 100)}x + ${fr(d * b / 100)}, donc ${fr((d - a) / 100)}x = ${fr((c - d) * b / 100)} et x = ${fr(x)} L.`, why: 'On écrit que la quantité de sucre se conserve : sucre du 1er + sucre du 2e = sucre du mélange (concentration finale × volume total).' }; },
  () => { let V, c, d, x; do { V = rnd([100, 200, 300, 400, 500, 600, 800, 1000]); c = rnd([5, 10, 15, 20, 25, 30]); d = rnd([12, 15, 20, 25, 30, 40, 50, 60].filter(k => k > c)); x = V - c * V / d; } while (!Number.isInteger(x) || x <= 0);
    return { txt: `Une cuve contient ${g(V)} L d’un mélange à ${c} % d’alcool. On laisse s’évaporer de l’eau jusqu’à atteindre ${d} % d’alcool.`, def: 'Avec x le volume d’eau évaporée (en litres) :', ask: 'Combien de litres d’eau se sont évaporés ?',
      eq: `${fr(c / 100)} × ${g(V)} = ${fr(d / 100)}(${g(V)} − x)`, traps: [`${fr(c / 100)}(${g(V)} − x) = ${fr(d / 100)} × ${g(V)}`, `${fr(c / 100)} × ${g(V)} = ${fr(d / 100)}x`, `${fr(d / 100)} × ${g(V)} − x = ${fr(c / 100)} × ${g(V)}`], sol: x, unit: 'L',
      steps: `Alcool : ${fr(c / 100)} × ${g(V)} = ${g(c * V / 100)} L, qui ne bouge pas. ${g(c * V / 100)} = ${fr(d / 100)}(${g(V)} − x) donne ${g(V)} − x = ${g(c * V / d)}, donc x = ${g(x)} L.`, why: 'L’alcool ne s’évapore pas : sa quantité reste la même, seul le volume total diminue.' }; },
  () => { let V, r, f, t; do { r = ri(4, 20); f = ri(1, r - 2); t = rnd([10, 15, 20, 25, 30, 40, 45, 60]); V = (r - f) * t; } while (V > 1500);
    return { txt: `Un robinet remplit une cuve vide de ${g(V)} L à ${r} L/min, mais la cuve fuit de ${f} L/min.`, def: 'Avec t la durée de remplissage (en minutes) :', ask: 'Au bout de combien de minutes est-elle pleine ?',
      eq: `(${r} − ${f})t = ${g(V)}`, traps: [`(${r} + ${f})t = ${g(V)}`, `${r}t = ${g(V)}`, `${r}t − ${f} = ${g(V)}`], sol: t, unit: 'min',
      steps: `Débit net : ${r} − ${f} = ${r - f} L/min. t = ${g(V)} ÷ ${r - f} = ${t} min.`, why: 'La cuve gagne à chaque minute ce qui entre moins ce qui fuit : c’est ce débit net qui compte.' }; },
  () => { let V, c, d, x; do { V = rnd([1, 2, 3, 4, 5, 6, 8, 10]); c = rnd([10, 20, 25, 30, 40]); d = rnd([20, 25, 40, 50, 60, 75, 80].filter(k => k > c)); x = V * (d - c) / (100 - d); } while (!Number.isInteger(x * 4) || x > 20);
    return { txt: `Une bouteille contient ${V} L de jus à ${c} % de pulpe. On ajoute de la pulpe pure pour atteindre ${d} %.`, def: 'Avec x le volume de pulpe ajoutée (en litres) :', ask: 'Combien de litres de pulpe ajoute-t-on ?',
      eq: `${fr(c / 100)} × ${V} + x = ${fr(d / 100)}(${V} + x)`, traps: [`${fr(c / 100)} × ${V} + x = ${fr(d / 100)} × ${V}`, `${fr(c / 100)} × ${V} = ${fr(d / 100)}(${V} + x)`, `${fr(c / 100)}(${V} + x) = ${fr(d / 100)} × ${V}`], sol: x, unit: 'L',
      steps: `${fr(c * V / 100)} + x = ${fr(d * V / 100)} + ${fr(d / 100)}x, donc ${fr((100 - d) / 100)}x = ${fr((d - c) * V / 100)} et x = ${fr(x)} L.`, why: 'La pulpe ajoutée compte deux fois : elle augmente la quantité de pulpe ET le volume total.' }; },
];
const P = problemSet(T);

export default {
  id: 'contenance', short: 'C', label: 'Contenance', tag: 'Calcul · Conditions minimales', title: 'Contenance, concentration, débit',
  intro: 'Convertir les volumes sans se tromper de zéros, calculer une concentration après mélange ou évaporation, et gérer un remplissage avec fuite.',
  essentiel: [['Litres', '1 L = 10 dL = 100 cL = 1 000 mL'], ['Volumes', '1 dm³ = 1 L ; 1 cm³ = 1 mL ; 1 m³ = 1 000 L'], ['Concentration', 'quantité de produit ÷ volume total'], ['Évaporation ou eau ajoutée', 'la quantité de produit ne change pas, seul le total change'], ['Mélange', 'additionne les quantités de produit, puis divise par le volume total'], ['Débit', 'volume = débit × temps ; débit net = entrée − sortie']],
  pieges: ['Entre m³, dm³ et cm³, chaque cran vaut × 1 000, pas × 10.', 'Mélanger du 20 % et du 60 % ne donne 40 % que si les volumes sont égaux.', 'Réservoirs en cascade : ce qui sort en bas, c’est le débit du dernier trou.'],
  lesson: [
    { h: '1 · Unités et conversions', p: 'Deux familles à relier. Les <b>litres</b> descendent de 10 en 10 (L, dL, cL, mL). Les <b>unités cubes</b> descendent de 1 000 en 1 000 (m³, dm³, cm³). Le pont entre les deux : <b>1 dm³ = 1 L</b> et <b>1 cm³ = 1 mL</b>.',
      rules: [['L → cL', '× 100', '2,5 L = 250 cL'], ['mL → L', '÷ 1 000', '750 mL = 0,75 L'], ['m³ → L', '× 1 000', '1,2 m³ = 1 200 L'], ['cm³ → L', '÷ 1 000', '330 cm³ = 0,33 L']],
      tip: 'Une canette fait 33 cL = 330 mL = 330 cm³. Un m³, c’est un cube d’un mètre de côté : 1 000 bouteilles d’un litre.',
      check: { q: 'Un aquarium de 0,06 m³ contient combien de litres ?', a: '0,06 × 1 000 = 60 L.' } },
    { h: '2 · Concentration de liquides', p: 'La <b>concentration</b> d’un produit, c’est sa part dans le volume total : <b>quantité de produit ÷ volume total</b>. Toute la méthode : calculer d’abord la <b>quantité de produit</b> en litres, puis le nouveau volume total.',
      rules: [['Évaporation', 'le produit reste, le total baisse', '500 L à 8 % de sel, 100 L d’eau s’évaporent : 40 ÷ 400 = 10 %'], ['Eau ajoutée', 'le produit reste, le total monte', '2 L à 30 % + 1 L d’eau : 0,6 ÷ 3 = 20 %'], ['Mélange', '(produit 1 + produit 2) ÷ (volume 1 + volume 2)', '3 L à 10 % + 1 L à 50 % : (0,3 + 0,5) ÷ 4 = 20 %']],
      trap: 'Ne fais jamais la moyenne des deux pourcentages : 3 L à 10 % et 1 L à 50 % donnent 20 %, pas 30 %. Le plus gros volume pèse plus.',
      check: { q: '800 L d’un mélange à 5 % d’essence. 300 L d’eau s’évaporent. Nouvelle concentration ?', a: 'Essence : 40 L. Total : 500 L. 40 ÷ 500 = 8 %.' } },
    { h: '3 · Débit et flux', p: 'Un <b>débit</b> est un volume par unité de temps (L/min). Il se manipule exactement comme une vitesse : <b>volume = débit × temps</b>.',
      rules: [['Remplir', 'temps = volume ÷ débit', '300 L à 15 L/min : 20 min'], ['Remplir avec une fuite', 'débit net = entrée − sortie', '10 L/min entrent, 4 L/min fuient : 6 L/min nets'], ['Réservoirs en cascade', 'le seau ne reçoit que ce qui sort du dernier trou', 'cuve 1 qui fuit à 5 L/min vers cuve 2 qui fuit à 3 L/min : le seau reçoit 3 L/min']],
      trap: 'Dans une cascade, tant que le réservoir du haut envoie plus qu’il n’en sort en bas, c’est le plus petit débit, celui de la sortie, qui compte.',
      check: { q: 'Une piscine de 60 m³ se remplit à 500 L/min. Combien de temps ?', a: '60 m³ = 60 000 L. 60 000 ÷ 500 = 120 min, soit 2 h.' } },
  ],
  w: { conv: 3, conc: 2, evap: 2, melange: 3, eau: 2, debit: 3, pb: 3 },
  gens: {
    conv: () => { const [a, b] = rnd(PAIRS), r = U[a] / U[b]; let x, y; if (r >= 1) { x = rnd(BASE.concat([0.6, 1.2, 0.05])); y = nice(x * r); } else { y = rnd(BASE.concat([0.33, 0.06, 1.2])); x = nice(y / r); }
      return { q: `${g(x)} ${a} = ? ${b}`, t: 'num', v: y, tol: 1e-6, a: `${g(y)} ${b}`, s: g(y), d: [nice(y * 10), nice(y / 10), nice(r >= 1 ? x * r / 100 : y * 100)],
        x: r >= 1 ? `1 ${a} = ${g(r)} ${b} : on multiplie par ${g(r)}, ${g(x)} × ${g(r)} = ${g(y)} ${b}.` : `1 ${b} = ${g(1 / r)} ${a} : on divise par ${g(1 / r)}, ${g(x)} ÷ ${g(1 / r)} = ${g(y)} ${b}.` }; },
    conc: () => { const V = rnd([0.5, 0.75, 1, 1.5, 2, 2.5, 4, 5]), c = rnd([2, 4, 5, 8, 10, 12, 15, 20, 25, 30, 40, 60]), p = nice(V * c / 100);
      if (Number.isInteger(p * 1000) && Math.random() < 0.5) { const ml = nice(p * 1000); return { q: `Une bouteille de ${fr(V)} L contient ${g(ml)} mL de sirop. Concentration en sirop (en %) ?`, t: 'num', pct: true, v: c, a: c + ' %', s: String(c), d: [nice(ml / V / 100), nice(ml / V)], x: `${fr(V)} L = ${g(V * 1000)} mL. ${g(ml)} ÷ ${g(V * 1000)} = ${fr(c / 100)}, soit ${c} %.` }; }
      return { q: `Combien de mL d’alcool dans ${fr(V)} L d’une boisson à ${c} % ?`, t: 'num', v: nice(p * 1000), a: g(nice(p * 1000)) + ' mL', s: g(nice(p * 1000)), d: [nice(p * 100), nice(p * 10)], x: `${c} % de ${fr(V)} L = ${fr(c / 100)} × ${fr(V)} = ${fr(p)} L, soit ${g(nice(p * 1000))} mL.` }; },
    evap: () => { let V, c, d, E; do { V = rnd([100, 200, 400, 500, 600, 800, 1000, 1200]); c = rnd([4, 5, 6, 8, 10, 12, 15, 20]); d = rnd([5, 8, 10, 12, 12.5, 15, 16, 20, 24, 25, 30, 40].filter(k => k > c)); E = V - c * V / d; } while (!Number.isInteger(E) || E <= 0);
      const P0 = c * V / 100; return { q: `Une cuve contient ${g(V)} L d’une solution à ${c} % de sel. ${g(E)} L d’eau s’évaporent. Nouvelle concentration en sel (en %) ?`, t: 'num', pct: true, v: d, a: pc(d), s: fr(d), d: [c + E / 10, nice(c * 2), nice(P0 * 100 / (V + E))].filter(k => k !== d),
        x: `Sel : ${c} % de ${g(V)} = ${g(P0)} L (il ne s’évapore pas). Il reste ${g(V)} − ${g(E)} = ${g(V - E)} L. ${g(P0)} ÷ ${g(V - E)} = ${pc(d)}.` }; },
    melange: () => { let v1, v2, c1, c2, r; do { v1 = ri(1, 6); v2 = ri(1, 6); c1 = 5 * ri(1, 8); c2 = 5 * ri(4, 18); r = (v1 * c1 + v2 * c2) / (v1 + v2); } while (c1 >= c2 || !Number.isInteger(r * 2) || v1 === v2 && Math.random() < 0.7);
      const p1 = nice(v1 * c1 / 100), p2 = nice(v2 * c2 / 100);
      return { q: `On mélange ${v1} L à ${c1} % de vinaigre et ${v2} L à ${c2} %. Concentration du mélange (en %) ?`, t: 'num', pct: true, v: r, a: pc(r), s: fr(r), d: [(c1 + c2) / 2, c1 + c2].filter(k => k !== r),
        x: `Vinaigre : ${fr(p1)} + ${fr(p2)} = ${fr(nice(p1 + p2))} L dans ${v1 + v2} L. ${fr(nice(p1 + p2))} ÷ ${v1 + v2} = ${pc(r)}.${v1 !== v2 ? ` Pas ${fr((c1 + c2) / 2)} % : les volumes ne sont pas égaux.` : ''}` }; },
    eau: () => { let V, c, d, W; do { V = rnd([200, 250, 300, 400, 500, 600, 750, 800, 1000]); c = rnd([20, 25, 30, 40, 50, 60, 80]); d = rnd([10, 12, 15, 16, 20, 24, 25, 30, 40, 50].filter(k => k < c)); W = c * V / d - V; } while (!Number.isInteger(W) || W > 3000);
      return { q: `${g(V)} mL de sirop à ${c} % de sucre. Combien de mL d’eau ajouter pour descendre à ${d} % ?`, t: 'num', v: W, a: g(W) + ' mL', s: g(W), d: [nice(V * (c - d) / 100), nice(V * c / d)],
        x: `Sucre : ${c} % de ${g(V)} = ${g(c * V / 100)} mL. À ${d} %, ce sucre doit représenter ${d} % du total : total = ${g(c * V / 100)} ÷ ${fr(d / 100)} = ${g(c * V / d)} mL. On ajoute ${g(c * V / d)} − ${g(V)} = ${g(W)} mL.` }; },
    debit: () => { const k = ri(0, 2);
      if (k === 0) { const d = rnd([5, 8, 10, 12, 15, 20, 25, 40]), t = rnd([6, 10, 12, 15, 20, 30, 45, 90]), V = d * t; return { q: `Une cuve de ${g(V)} L se remplit à ${d} L/min. Combien de minutes pour la remplir ?`, t: 'num', v: t, a: t + ' min', s: String(t), d: [V * d, t * 10], x: `Temps = volume ÷ débit = ${g(V)} ÷ ${d} = ${t} min.` }; }
      if (k === 1) { const r = ri(6, 20), f = ri(1, r - 2), t = rnd([10, 12, 15, 20, 30, 40, 50, 60]), V = (r - f) * t; return { q: `Un robinet verse ${r} L/min dans une cuve vide de ${g(V)} L qui fuit de ${f} L/min. Combien de minutes pour la remplir ?`, t: 'num', v: t, a: t + ' min', s: String(t), d: [nice(V / (r + f)), nice(V / r)].map(z => +z.toFixed(1)).filter(z => z !== t), x: `Débit net : ${r} − ${f} = ${r - f} L/min. ${g(V)} ÷ ${r - f} = ${t} min.` }; }
      const a = ri(4, 9), b = ri(2, a - 1), t = rnd([1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12].filter(z => Number.isInteger(z * b))), s = b * t;
      return { q: `Une cuve de 1 000 L fuit de ${a} L/min dans une 2e cuve, qui fuit elle-même de ${b} L/min dans un seau. En combien de minutes le seau reçoit-il ${s} L ?`, t: 'num', v: t, a: fr(t) + ' min', s: fr(t), d: [nice(s / a), nice(s / (a + b)), nice(s / (a - b))].map(z => +z.toFixed(2)).filter(z => z !== t),
        x: `La 2e cuve reçoit ${a} L/min mais n’en laisse sortir que ${b} : le seau reçoit ${b} L/min. ${s} ÷ ${b} = ${fr(t)} min.` }; },
    pb: P.pb,
  },
  mise: P.mise,
  intrus: () => { const x = rnd([0.25, 0.5, 0.75, 1.5, 2, 2.5, 3, 4]), us = shuf(['mL', 'cL', 'dL', 'cm³', 'dm³', 'm³']), show = (v, u) => `${g(nice(v))} ${u}`, good = us.slice(0, 3).map(u => show(x * 1000 / U[u], u)), bu = us[3], k = rnd([10, 0.1, bu === 'm³' || bu === 'cm³' ? 1000 : 100]), badV = nice(x * 1000 / U[bu] * k), bad = show(badV, bu);
    return { q: `Trois de ces volumes valent ${fr(x)} L. Lequel est l’intrus ?`, t: 'qcm', c: shuf([...good, bad]), v: bad, a: bad, x: `${bad} = ${fr(nice(badV * U[bu] / 1000))} L. Les autres : ${good.join(' ; ')}, tous égaux à ${fr(x)} L.` }; },
};
