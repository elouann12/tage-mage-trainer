import { rnd, ri, g, fr, fs, red } from '../lib.js';
import { gen, grille, autour, produit, eq, oui } from './moteur.js';

const pc = v => `${v > 0 ? '+' : ''}${fr(+v.toFixed(2))} %`;
const PR = produit(autour(grille(20, 400, 20), 100), autour(grille(20, 700, 20), 150)).filter(([a, b]) => b > a);
const evolution = gen(() => {
  const p = rnd([10, 20, 25, 40, 50, 60, 75, 100]); let a; do a = 20 * ri(2, 10); while (Math.round(a * p / 100) % 10 || a * p % 1000); const b = Math.round(a * (100 + p)) / 100;
  const taux = rnd([true, false]), H = b - a, W = [...PR, ...grille(20, 400, 20).flatMap(x => [[x, x + H], [x, a + b - x], [x, b]]).filter(w => w[1] > w[0]), ...grille(20, 400, 20).map(x => [x, x * (1 + p / 100)]), ...grille(20, 700, 20).map(y => [y / (1 + p / 100), y])];
  return { q: taux ? 'Le prix d’un article a augmenté. De quel pourcentage ?' : 'Le prix d’un article a augmenté. Quel était l’ancien prix ?', worlds: W, big: () => produit(grille(10, 900, 10), grille(10, 1200, 10)).filter(([x, y]) => y > x), hid: [a, b],
    ask: ([x, y]) => taux ? (y / x - 1) * 100 : x, ans: v => taux ? pc(v) : `${fr(+v.toFixed(2))} €`, show: ([x, y]) => `un prix passé de ${fr(+x.toFixed(2))} € à ${fr(+y.toFixed(2))} €`,
    infos: [
      taux && { id: 'av', t: `L’ancien prix était de ${a} €`, p: w => eq(w[0], a) },
      { id: 'ap', t: `Le nouveau prix est de ${fr(b)} €`, p: w => eq(w[1], b) },
      { id: 'ha', t: `Le prix a augmenté de ${fr(H)} €`, p: w => eq(w[1] - w[0], H), n: 'Une hausse en euros ne dit rien sans un des deux prix.' },
      { id: 'hb', t: `Le nouveau prix dépasse l’ancien de ${fr(H)} €`, p: w => eq(w[1] - w[0], H), n: 'Une hausse en euros ne dit rien sans un des deux prix.' },
      { id: 'co', t: `Le nouveau prix vaut ${fr(1 + p / 100)} fois l’ancien`, p: w => eq(w[1], w[0] * (1 + p / 100)), y: `Le coefficient ${fr(1 + p / 100)} correspond à une hausse de ${p} %, quel que soit le prix.`, n: 'Un coefficient donne le taux, pas les prix.' },
      { id: 'pa', t: `La hausse représente ${fs(H, b)} du nouveau prix`, p: w => eq((w[1] - w[0]) * b, H * w[1]), y: `L’ancien prix vaut alors ${fs(a, b)} du nouveau : le rapport entre les deux est fixé, donc le taux aussi (${p} %).`, n: 'Elle fixe le rapport des prix, pas les prix.' },
      { id: 'so', t: `La somme des deux prix est de ${fr(a + b)} €`, p: w => eq(w[0] + w[1], a + b) },
    ],
    both: () => `on retrouve les deux prix, ${a} € et ${fr(b)} €. ${taux ? `La hausse est de ${p} %.` : ''}` };
});

const EL = produit(autour(grille(10, 400, 10), 60), autour(grille(10, 400, 10), 60));
const groupe = gen(() => {
  const [r, s] = rnd([[3, 2], [2, 3], [1, 3], [3, 1], [1, 4], [4, 1], [7, 3], [3, 7]]), k = 10 * ri(2, 4), F = r * k, G = s * k, N = F + G, A = rnd(['pct', 'pct', 'tot', 'gar']), pf = F / N * 100, plus = F > G;
  const T = 'Un taux seul ne donne aucun effectif.', E = 'Un effectif seul ne donne pas de proportion.';
  return { q: { pct: 'Un lycée accueille des filles et des garçons. Quel est le pourcentage de filles ?', tot: 'Un lycée accueille des filles et des garçons. Combien y a-t-il d’élèves en tout ?', gar: 'Un lycée accueille des filles et des garçons. Combien y a-t-il de garçons ?' }[A],
    worlds: EL, big: () => produit(grille(5, 600, 5), grille(5, 600, 5)), hid: [F, G], ask: ([f, m]) => A === 'pct' ? f / (f + m) * 100 : A === 'tot' ? f + m : m, ans: v => A === 'pct' ? `${fr(+v.toFixed(1))} % de filles` : A === 'tot' ? `${g(v)} élèves` : `${g(v)} garçons`, show: ([f, m]) => `${f} filles et ${m} garçons`,
    infos: [
      { id: 'f', t: `Il y a ${F} filles`, p: w => w[0] === F, n: A === 'pct' ? E : '' }, A !== 'gar' && { id: 'g', t: `Il y a ${G} garçons`, p: w => w[1] === G, n: A === 'pct' ? E : '' },
      A !== 'tot' && { id: 't', t: `Le lycée compte ${N} élèves`, p: w => w[0] + w[1] === N, n: A === 'pct' ? E : '' },
      { id: 'd', t: `Il y a ${Math.abs(F - G)} ${plus ? 'filles' : 'garçons'} de plus que de ${plus ? 'garçons' : 'filles'}`, p: w => w[0] - w[1] === F - G, n: 'Un écart ne fixe ni les effectifs ni les proportions.' },
      A !== 'pct' && { id: 'p', t: `Les filles représentent ${fr(pf)} % des élèves`, p: w => eq(w[0] * N, F * (w[0] + w[1])), n: T },
      { id: 'q', t: `Les garçons représentent ${fr(100 - pf)} % des élèves`, p: w => eq(w[1] * N, G * (w[0] + w[1])), y: `Les filles sont le reste : 100 − ${fr(100 - pf)} = ${fr(pf)} %.`, n: T },
      { id: 'r', t: `Il y a ${r} fille${r > 1 ? 's' : ''} pour ${s} garçon${s > 1 ? 's' : ''}`, p: w => w[0] * s === w[1] * r, y: `Sur ${r + s} élèves, ${r} ${r > 1 ? 'sont des filles' : 'est une fille'} : ${fr(pf)} %, quel que soit le total.`, n: 'Un rapport seul ne donne aucun effectif.' },
    ],
    both: () => `il y a ${F} filles et ${G} garçons, donc ${A === 'pct' ? `${fr(pf)} % de filles` : A === 'tot' ? `${N} élèves` : `${G} garçons`}.` };
});

const taux = grille(5, 60, 5), PQ = produit([...taux, 1, 100, 150, 250], [...taux, 1, 70, 90], [80, 120, 200]).concat(taux.flatMap(x => [80, 120, 200].flatMap(P => [[+(x + 0.2).toFixed(1), x, P], [x, +(x - 0.2).toFixed(1), P]])));
const deuxtaux = gen(() => {
  const p = 5 * ri(1, 10), q = rnd([p, 5 * ri(1, 10), 5 * ri(1, 10)]), P = rnd([80, 120, 200]), val = rnd([true, false]), K = (a, b) => (1 + a / 100) * (1 - b / 100), k = K(p, q);
  return { q: val ? 'Un prix subit une hausse, puis une baisse. De quel pourcentage a-t-il varié au total ?' : 'Un prix subit une hausse, puis une baisse. Le prix final est-il inférieur au prix de départ ?', worlds: PQ, big: () => produit(grille(2.5, 80, 2.5), grille(2.5, 80, 2.5), [80, 120, 200, 350]), hid: [p, q, P],
    ask: ([a, b]) => val ? (K(a, b) - 1) * 100 : K(a, b) < 1 - 1e-9, ans: v => val ? pc(v) : oui(v), show: ([a, b]) => `+${fr(a)} % puis −${fr(b)} % (coefficient ${fr(+K(a, b).toFixed(4))})`,
    infos: [
      { id: 'p', t: `La hausse est de ${p} %`, p: w => w[0] === p }, { id: 'q', t: `La baisse est de ${q} %`, p: w => w[1] === q },
      { id: 'P', t: `Le prix de départ est de ${P} €`, p: w => w[2] === P, n: 'Le prix de départ ne change rien aux taux.' },
      p === q && { id: 'e', t: 'La hausse et la baisse ont le même taux', p: w => w[0] === w[1], y: 'Avec un même taux t, le coefficient est (1 + t)(1 − t) = 1 − t², toujours plus petit que 1. La réponse est « oui ».', n: 'On ne connaît pas ce taux.' },
      q > p && { id: 's', t: 'Le taux de la baisse est plus grand que celui de la hausse', p: w => w[1] > w[0], y: 'À taux égal on finit déjà plus bas, donc avec une baisse plus forte aussi. La réponse est « oui ».' },
      p > q && { id: 'i', t: 'Le taux de la hausse est plus grand que celui de la baisse', p: w => w[0] > w[1], n: 'La baisse s’applique à un prix plus élevé : elle peut l’emporter même avec un taux plus petit.' },
    ],
    both: (a, b) => `les deux taux sont connus : ${p} % puis ${q} %. Le coefficient est ${fr(1 + p / 100)} × ${fr(1 - q / 100)} = ${fr(+k.toFixed(4))}. ${val ? '' : `La réponse est ${oui(k < 1 - 1e-9)}.`}` };
});

export default {
  id: 'cm-pourcentages', tag: 'Proportions', title: 'Les pourcentages',
  intro: 'Distinguer ce qui donne un taux de ce qui donne une valeur, et repérer les informations inutiles.',
  essentiel: [['On demande un taux', 'il suffit d’un rapport : coefficient, fraction, « 3 pour 2 »'], ['On demande une valeur', 'il faut au moins une valeur réelle (€, élèves…)'], ['Taux seul', 'jamais suffisant pour un effectif'], ['Hausse en euros', 'jamais suffisante seule pour un taux'], ['Même taux en hausse puis en baisse', 'on finit toujours plus bas']],
  pieges: ['Répondre C parce que tu veux « voir des euros » : un rapport suffit pour un taux.', 'Croire que le prix de départ compte quand on demande une variation en %.', 'Deux informations différentes qui donnent le même rapport : réponse E si on demande une valeur.'],
  lesson: [
    { h: 'Taux ou valeur ?', p: 'Avant de lire les informations, classe la question. C’est elle qui décide de ce qu’il te faut.', rules: [['Un taux', 'il faut le rapport entre deux quantités', '« le nouveau prix vaut 1,3 fois l’ancien » : +30 %, suffisant'], ['Une valeur', 'il faut un rapport et une valeur réelle', '« 40 % de filles » et « 60 filles » : 150 élèves']],
      check: { q: 'Quel est le pourcentage de cadres dans une entreprise ? Info : il y a 1 cadre pour 4 autres salariés.', a: 'Suffisant. 1 personne sur 5 est cadre, soit 20 %, quel que soit l’effectif.' } },
    { h: 'Les évolutions', rules: [['Coefficient', 'il donne le taux à lui seul', '× 1,08 : +8 %'], ['Écart en euros', 'il faut aussi l’un des deux prix', '+12 € : sur 24 € c’est +50 %, sur 120 € c’est +10 %'], ['Part du nouveau prix', 'elle donne aussi le taux', 'la hausse vaut 1/6 du nouveau prix : l’ancien en vaut 5/6, soit +20 %']] },
    { h: 'Deux évolutions successives', p: 'Le résultat ne dépend que des deux coefficients. Le prix de départ ne sert à rien si on demande un pourcentage.', rules: [['Même taux', '(1 + t)(1 − t) = 1 − t², toujours sous 1', '+10 % puis −10 % : −1 %'], ['Hausse plus forte que la baisse', 'on ne peut pas conclure', '+50 % puis −10 % : on monte ; +50 % puis −40 % : on descend']],
      trap: '« La hausse est plus forte que la baisse, donc le prix a augmenté » est faux. La baisse porte sur un prix déjà gonflé.' },
    { h: 'Deux infos qui disent la même chose', p: '« 60 % de filles » et « 3 filles pour 2 garçons » sont la même information. Si on te demande un effectif, tu restes bloqué : réponse E.', tip: 'Traduis chaque information en rapport ou en valeur. Deux rapports identiques ne valent qu’une seule information.' },
  ],
  w: { evolution: 2, groupe: 2, deuxtaux: 1 }, noPairs: true, gens: { evolution, groupe, deuxtaux },
};
