import { rnd, ri, fr, fs, red } from '../lib.js';
import { gen, grille, autour, produit, eq } from './moteur.js';

const s = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`, U = autour(grille(1, 16), 4), W3 = produit(autour(grille(1, 26), 5), U, U);
const urne = gen(() => {
  const b = ri(2, 6), v = rnd([b, ri(1, 6)]), r = rnd([b + v, 2 * (b + v), ri(2, 8)]), N = r + b + v, sum = w => w[0] + w[1] + w[2], m = r / (b + v), P = fs(r, N);
  const [b1, n1] = red(b, N), [v1, n2] = red(v, N), cur = grille(1, 30).flatMap(j => [[r, b1 * j, (n1 - b1) * j - r], [r, (n2 - v1) * j - r, v1 * j]]).filter(w => w[1] > 0 && w[2] > 0);
  return { q: 'Une urne contient des boules rouges, bleues et vertes. On tire une boule au hasard. Quelle est la probabilité qu’elle soit rouge ?', worlds: [...W3, ...cur], big: () => produit(grille(1, 34), grille(1, 24), grille(1, 24)), hid: [r, b, v], ask: w => w[0] / sum(w), ans: (_, w) => fs(w[0], sum(w)), show: w => `${s(w[0], 'rouge')}, ${s(w[1], 'bleue')} et ${s(w[2], 'verte')}`,
    infos: [
      { id: 'r', t: `Il y a ${s(r, 'boule')} rouge${r > 1 ? 's' : ''}`, p: w => w[0] === r, n: 'Il manque le total.' }, { id: 'N', t: `L’urne contient ${N} boules`, p: w => sum(w) === N, n: 'Il manque le nombre de rouges.' },
      { id: 'a', t: `Il y a ${b + v} boules qui ne sont pas rouges`, p: w => w[1] + w[2] === b + v, n: 'Il manque le nombre de rouges.' },
      { id: 'pb', t: `La probabilité de tirer une bleue est ${fs(b, N)}`, p: w => w[1] * N === b * sum(w), n: 'Le reste se partage entre rouges et vertes, on ne sait pas comment.' },
      { id: 'pv', t: `La probabilité de tirer une verte est ${fs(v, N)}`, p: w => w[2] * N === v * sum(w), n: 'Le reste se partage entre rouges et bleues, on ne sait pas comment.' },
      b === v && { id: 'e', t: 'Il y a autant de bleues que de vertes', p: w => w[1] === w[2] },
      { id: 'nr', t: `La probabilité de ne pas tirer une rouge est ${fs(b + v, N)}`, p: w => (w[1] + w[2]) * N === (b + v) * sum(w), y: `C’est l’événement contraire : 1 − ${fs(b + v, N)} = ${P}.` },
      (m === 1 || m === 2) && { id: 'k', t: m === 1 ? 'Il y a autant de rouges que de boules des deux autres couleurs réunies' : 'Il y a deux fois plus de rouges que de boules des deux autres couleurs réunies', p: w => w[0] === m * (w[1] + w[2]), y: `Les rouges représentent ${m === 1 ? 'la moitié' : 'les deux tiers'} de l’urne, quel que soit le total : ${P}.` },
    ],
    both: (x, y) => x === 'pb' && y === 'pv' ? `les trois probabilités font 1, donc celle du rouge vaut 1 − ${fs(b, N)} − ${fs(v, N)} = ${P}.` : x === 'e' && (y === 'pb' || y === 'pv') ? `bleues et vertes ont la même probabilité, ${fs(b, N)} chacune. Il reste 1 − 2 × ${fs(b, N)} = ${P}.` : `la probabilité vaut ${P}.` };
});

const D = grille(10, 90, 10), p2 = x => fr(+(x / 100).toFixed(3));
const machines = gen(() => {
  const a = 10 * ri(1, 8), b = rnd([a, 10 * ri(1, 8)]), A = rnd(['deux', 'une', 'une']), les = a * b / 1e4, ni = (100 - a) * (100 - b) / 1e4, f = x => fr(+x.toFixed(4));
  const cur = L => L.flatMap(x => [[x, les * 1e4 / x], [x, 100 - ni * 1e4 / (100 - x)]]).filter(w => w[1] > 0 && w[1] < 100);
  const res = A === 'deux' ? les : 1 - ni;
  return { q: `Deux machines tombent en panne indépendamment l’une de l’autre. Quelle est la probabilité ${A === 'deux' ? 'que les deux tombent en panne' : 'qu’au moins une tombe en panne'} ?`, worlds: [...produit(D, D), ...cur(grille(5, 95, 5))], big: () => [...produit(grille(2.5, 97.5, 2.5), grille(2.5, 97.5, 2.5)), ...cur(grille(1, 99))], hid: [a, b],
    ask: ([x, y]) => A === 'deux' ? x * y / 1e4 : 1 - (100 - x) * (100 - y) / 1e4, ans: f, show: ([x, y]) => `des probabilités de panne de ${p2(x)} et ${p2(y)}`,
    infos: [
      { id: 'a', t: `La probabilité de panne de la première est ${p2(a)}`, p: w => eq(w[0], a), n: 'Il manque la seconde machine.' }, { id: 'b', t: `La probabilité de panne de la seconde est ${p2(b)}`, p: w => eq(w[1], b), n: 'Il manque la première machine.' },
      { id: 'c', t: `La première fonctionne avec une probabilité de ${p2(100 - a)}`, p: w => eq(w[0], a), n: 'C’est la panne de la première vue à l’envers : il manque la seconde.' },
      a === b && { id: 'e', t: 'Les deux machines ont la même probabilité de panne', p: w => eq(w[0], w[1]) },
      { id: 'n', t: `La probabilité qu’aucune ne tombe en panne est ${f(ni)}`, p: w => Math.abs((100 - w[0]) * (100 - w[1]) - ni * 1e4) < 1e-6, y: `« Au moins une » est le contraire de « aucune » : 1 − ${f(ni)} = ${f(1 - ni)}.`, n: 'Plusieurs couples de probabilités donnent ce produit.' },
      A === 'une' && { id: 'n2', t: `Les deux machines fonctionnent en même temps avec une probabilité de ${f(ni)}`, p: w => Math.abs((100 - w[0]) * (100 - w[1]) - ni * 1e4) < 1e-6, y: `C’est « aucune panne », le contraire de « au moins une » : 1 − ${f(ni)} = ${f(1 - ni)}.` },
      A === 'deux' && { id: 'f1', t: `La probabilité qu’au moins une machine fonctionne est ${f(1 - les)}`, p: w => Math.abs(w[0] * w[1] - les * 1e4) < 1e-6, y: `« Au moins une fonctionne » est le contraire de « les deux tombent en panne » : 1 − ${f(1 - les)} = ${f(les)}.` },
      A === 'une' && { id: 'd', t: `La probabilité que les deux tombent en panne est ${f(les)}`, p: w => Math.abs(w[0] * w[1] - les * 1e4) < 1e-6, n: 'Plusieurs couples de probabilités donnent ce produit.' },
    ],
    both: (x, y) => x === 'e' && 'abc'.includes(y) ? `les deux valent ${p2(a)}. La probabilité cherchée est ${f(res)}.` : `les deux probabilités sont fixées, ou leur somme et leur produit le sont. La probabilité cherchée est ${f(res)}.` };
});

const tirage = gen(() => {
  const N = rnd([6, 8, 10, 12]), r = ri(2, N - 2), av = rnd([true, false]), A = (x, m) => m ? [x * x, N * N] : [x * (x - 1), N * (N - 1)], [u, d] = A(r, av), lo = ri(1, r - 1);
  return { q: `Une urne contient ${N} boules, dont certaines sont rouges. On en tire deux. Quelle est la probabilité d’obtenir deux rouges ?`, worlds: produit(grille(1, N - 1), [true, false]), hid: [r, av], ask: ([x, m]) => { const [p, q] = A(x, m); return p / q; }, ans: (_, [x, m]) => fs(...A(x, m)), show: ([x, m]) => `${s(x, 'rouge')} et un tirage ${m ? 'avec' : 'sans'} remise`,
    infos: [
      { id: 'r', t: `${r} boules sont rouges`, p: w => w[0] === r, n: 'Il faut savoir si la première boule est remise.' }, { id: 'nr', t: `${N - r} boules ne sont pas rouges`, p: w => w[0] === r, n: 'Il faut savoir si la première boule est remise.' },
      { id: 'p', t: `La première boule a ${fs(r, N)} de chances d’être rouge`, p: w => w[0] === r, n: 'Elle donne le nombre de rouges, pas le type de tirage.' },
      { id: 'm', t: av ? 'La première boule est remise avant le second tirage' : 'Les deux boules sont tirées en même temps', p: w => w[1] === av, n: 'On ne connaît pas le nombre de rouges.' },
      { id: 'c', t: `La probabilité de ne pas obtenir deux rouges est ${fs(d - u, d)}`, p: w => { const [p, q] = A(...w); return eq(p / q, u / d); }, y: `C’est l’événement contraire : 1 − ${fs(d - u, d)} = ${fs(u, d)}.` },
      { id: 'c2', t: `La probabilité d’obtenir au moins une boule non rouge est ${fs(d - u, d)}`, p: w => { const [p, q] = A(...w); return eq(p / q, u / d); }, y: `C’est le contraire de « deux rouges » : 1 − ${fs(d - u, d)} = ${fs(u, d)}.` },
      { id: 'v', t: `Il y a plus de ${s(lo, 'boule')} rouge${lo > 1 ? 's' : ''}`, p: w => w[0] > lo },
    ],
    both: () => av ? `${r}/${N} × ${r}/${N} = ${fs(u, d)}.` : `${r}/${N} × ${r - 1}/${N - 1} = ${fs(u, d)}.` };
});

export default {
  id: 'cm-probabilites', tag: 'Hasard', title: 'Les probabilités',
  intro: 'Une proportion suffit souvent : pas besoin de connaître tous les effectifs.',
  essentiel: [['Il faut une proportion', 'favorables ÷ total, pas forcément les deux nombres'], ['Le contraire', 'P(non A) donne P(A) à elle seule'], ['« Au moins un »', '= 1 − « aucun » : cette information suffit seule'], ['Deux tirages', 'il faut savoir : avec ou sans remise'], ['Événements indépendants', 'il faut les deux probabilités']],
  pieges: ['Répondre C parce que tu cherches les effectifs exacts.', 'Oublier la question de la remise : le nombre de rouges ne suffit pas.', 'Avec trois couleurs, connaître une seule probabilité ne donne pas les autres.'],
  lesson: [
    { h: 'Une proportion suffit', p: 'Une probabilité est un rapport. Si l’information fixe ce rapport, le nombre exact de boules ne sert à rien.', rules: [['Suffisant', '« 3 rouges pour 5 autres »', '3 sur 8, soit 3/8'], ['Insuffisant', '« 6 boules rouges »', 'sur 10 boules ou sur 30 ?']],
      check: { q: 'Une urne contient des rouges et des noires. Probabilité de tirer une rouge ? Info : il y a trois fois plus de noires que de rouges.', a: 'Suffisant. 1 rouge pour 3 noires : 1/4.' } },
    { h: 'Le réflexe du contraire', rules: [['P(pas rouge)', 'donne P(rouge) directement', 'P(pas rouge) = 5/8 → 3/8'], ['P(aucun)', 'donne P(au moins un) directement', 'P(aucune panne) = 0,72 → 0,28']], trap: 'Le contraire de « les deux tombent en panne » n’est pas « aucune ne tombe en panne » : il reste le cas où une seule tombe en panne.' },
    { h: 'Trois couleurs ou plus', p: 'Les probabilités font 1 au total. Avec trois couleurs, il t’en faut deux pour trouver la troisième, ou une information qui relie les deux autres.', tip: '« Autant de bleues que de vertes » et « P(bleue) = 1/5 » : les deux couleurs prennent 2/5, il reste 3/5 pour le rouge.' },
    { h: 'Deux tirages, deux machines', rules: [['Avec remise', 'les deux tirages sont identiques', '4 rouges sur 10 : 4/10 × 4/10'], ['Sans remise', 'le second tirage dépend du premier', '4/10 × 3/9'], ['Indépendants', 'on multiplie, mais il faut les deux probabilités', '0,3 × 0,2 = 0,06']], trap: 'Si l’énoncé ne précise pas la remise, l’information sur le type de tirage devient indispensable.' },
  ],
  w: { urne: 2, machines: 1, tirage: 1 }, noPairs: true, gens: { urne, machines, tirage },
};
