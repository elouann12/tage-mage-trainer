import { rnd, ri, g, fr, fs } from '../lib.js';
import { gen, grille, autour, produit, eq } from './moteur.js';

const n1 = v => fr(+(+v).toFixed(1)), H = t => { let h = Math.floor(t + 1e-9), m = Math.round((t - h) * 60); if (m === 60) { h++; m = 0; } return h ? `${h} h${m ? ' ' + String(m).padStart(2, '0') : ''}` : `${m} min`; };
const V = autour(grille(10, 150, 10), 80), TT = autour(grille(0.5, 9, 0.5), 2);
const trajet = gen(() => {
  const v = 10 * ri(4, 12), t = rnd([1.5, 2, 2.5, 3, 4, 5]), d = v * t, A = rnd(['v', 'v', 'd', 't']), e = rnd([10, 20, 30]), G = t - d / (v + e), okG = Number.isInteger(Math.round(G * 1e6) / 1e6 * 60), m = rnd([15, 20, 30]);
  const cur = L => L.flatMap(x => [[x, d / x], [x, G * (x + e) / e]]);
  return { q: `Une voiture roule à vitesse constante. ${{ v: 'Quelle est sa vitesse ?', d: 'Quelle distance parcourt-elle ?', t: 'Combien de temps dure le trajet ?' }[A]}`, worlds: [...produit(V, TT), ...cur(V)], big: () => [...produit(grille(5, 200, 5), grille(0.25, 12, 0.25)), ...cur(grille(5, 200, 5))], hid: [v, t],
    ask: w => A === 'v' ? w[0] : A === 'd' ? w[0] * w[1] : w[1], ans: x => A === 'v' ? `${n1(x)} km/h` : A === 'd' ? `${n1(x)} km` : H(x), show: w => `${n1(w[0] * w[1])} km en ${H(w[1])} (${n1(w[0])} km/h)`,
    infos: [
      A !== 'd' && { id: 'd', t: `Le trajet fait ${fr(d)} km`, p: w => Math.abs(w[0] * w[1] - d) < 1e-6, n: A === 'v' ? 'Il manque la durée.' : 'Il manque la vitesse.' }, A !== 't' && { id: 't', t: `Le trajet dure ${H(t)}`, p: w => eq(w[1], t), n: A === 'v' ? 'Il manque la distance.' : 'Il manque la vitesse.' },
      A !== 'v' && { id: 'v', t: `Elle roule à ${v} km/h`, p: w => eq(w[0], v), n: A === 'd' ? 'Il manque la durée.' : 'Il manque la distance.' },
      { id: 'r', t: `Elle parcourt ${fr(v * m / 60)} km toutes les ${m} minutes`, p: w => eq(w[0], v), y: `En une heure : ${fr(v * m / 60)} × ${60 / m} = ${v} km, donc ${v} km/h.`, n: 'C’est la vitesse, sous une autre forme.' },
      600 % v === 0 && { id: 'r2', t: `Elle met ${600 / v} minutes pour faire 10 km`, p: w => eq(w[0], v), y: `Cela donne la vitesse : ${v} km/h.`, n: `Elle donne seulement la vitesse : ${v} km/h.` },
      { id: 'h', t: `Partie à 8 h, elle arrive à ${H(8 + t)}`, p: w => eq(w[1], t), y: `Le trajet dure donc ${H(t)}.`, n: 'Elle ne donne que la durée.' },
      { id: 'x', t: `En roulant deux fois plus vite, elle aurait mis ${H(t / 2)}`, p: w => eq(w[1], t), y: `À vitesse double, la durée est divisée par deux : elle met donc ${H(t)}.`, n: 'Elle ne donne que la durée réelle.' },
      okG && { id: 'g', t: `En roulant ${e} km/h plus vite, elle aurait gagné ${H(G)}`, p: w => Math.abs(w[1] - w[0] * w[1] / (w[0] + e) - G) < 1e-6, n: 'Elle relie la vitesse et la durée, sans fixer l’une ni l’autre.' },
    ].filter(Boolean),
    both: () => `une seule situation convient : ${fr(d)} km en ${H(t)}, à ${v} km/h.` };
});

const croisement = gen(() => {
  const v1 = 10 * ri(4, 12), v2 = 10 * ri(3, 12), D = rnd([120, 180, 240, 300, 360, 420, 480, 600]), S = v1 + v2, d1 = D * v1 / S, k = v1 / v2;
  const cur = L => L.map(x => [x, x * (D - d1) / d1]);
  return { q: `Deux trains partent en même temps de deux villes distantes de ${D} km et roulent l’un vers l’autre. Dans combien de temps se croisent-ils ?`, worlds: [...produit(V, V), ...cur(V)], big: () => [...produit(grille(5, 220, 5), grille(5, 220, 5)), ...cur(grille(5, 200, 5))], hid: [v1, v2], ask: w => D / (w[0] + w[1]), ans: H, show: w => `des vitesses de ${n1(w[0])} et ${n1(w[1])} km/h`,
    infos: [
      { id: 'a', t: `Le premier roule à ${v1} km/h`, p: w => eq(w[0], v1), n: 'Il manque l’autre train.' }, { id: 'b', t: `Le second roule à ${v2} km/h`, p: w => eq(w[1], v2), n: 'Il manque l’autre train.' },
      { id: 's', t: `La somme de leurs vitesses est de ${S} km/h`, p: w => eq(w[0] + w[1], S), y: `L’un vers l’autre, les vitesses s’ajoutent : ${D} ÷ ${S}, soit ${H(D / S)}. Les deux vitesses séparées sont inutiles.` },
      { id: 's2', t: `Chaque heure, la distance qui les sépare diminue de ${S} km`, p: w => eq(w[0] + w[1], S), y: `C’est la somme des vitesses : ${D} ÷ ${S}, soit ${H(D / S)}.` },
      v1 !== v2 && { id: 'd', t: `Le premier roule ${Math.abs(v1 - v2)} km/h ${v1 > v2 ? 'plus vite' : 'moins vite'} que le second`, p: w => eq(w[0] - w[1], v1 - v2), n: 'La différence sert pour un rattrapage, pas pour un croisement.' },
      Number.isInteger(D / v1 * 60) && { id: 'h', t: `Seul, le premier ferait tout le trajet en ${H(D / v1)}`, p: w => eq(w[0], v1), n: `Elle donne seulement sa vitesse : ${v1} km/h.` },
      Number.isInteger(d1) && { id: 'l', t: `Ils se croisent à ${d1} km de la ville de départ du premier`, p: w => Math.abs(w[0] * (D - d1) - w[1] * d1) < 1e-6, n: 'Le lieu donne le rapport des vitesses, pas la durée.' },
      [2, 3].includes(k) && { id: 'k', t: `Le premier roule ${k === 2 ? 'deux' : 'trois'} fois plus vite que le second`, p: w => eq(w[0], k * w[1]), n: 'Un rapport ne donne pas la somme des vitesses.' },
    ],
    both: () => `les vitesses sont ${v1} et ${v2} km/h. ${D} ÷ ${S}, soit ${H(D / S)}.` };
});

const rattrapage = gen(() => {
  const v2 = 10 * ri(3, 9), e = 10 * ri(1, 5), v1 = v2 + e, L = rnd([10, 15, 20, 30, 40, 60]), k = v1 / v2;
  return { q: `Un camion a ${L} km d’avance sur une voiture qui roule plus vite que lui, dans le même sens. En combien de temps la voiture le rattrape-t-elle ?`, worlds: produit(V, V).filter(w => w[0] > w[1]), big: () => produit(grille(5, 220, 5), grille(5, 220, 5)).filter(w => w[0] > w[1]), hid: [v1, v2], ask: w => L / (w[0] - w[1]), ans: H, show: w => `la voiture à ${n1(w[0])} km/h et le camion à ${n1(w[1])} km/h`,
    infos: [
      { id: 'a', t: `La voiture roule à ${v1} km/h`, p: w => w[0] === v1, n: 'Il manque la vitesse du camion.' }, { id: 'b', t: `Le camion roule à ${v2} km/h`, p: w => w[1] === v2, n: 'Il manque la vitesse de la voiture.' },
      { id: 'd', t: `La voiture roule ${e} km/h plus vite que le camion`, p: w => w[0] - w[1] === e, y: `L’écart se réduit de ${e} km par heure : ${L} ÷ ${e}, soit ${H(L / e)}. Les deux vitesses séparées sont inutiles.` },
      { id: 'd2', t: `Chaque heure, la voiture reprend ${e} km au camion`, p: w => w[0] - w[1] === e, y: `C’est la différence des vitesses : ${L} ÷ ${e}, soit ${H(L / e)}.` },
      { id: 's', t: `La somme de leurs vitesses est de ${v1 + v2} km/h`, p: w => w[0] + w[1] === v1 + v2, n: 'La somme sert pour un croisement, pas pour un rattrapage.' },
      [1.25, 1.5, 2].includes(k) && { id: 'k', t: `La vitesse de la voiture vaut ${fr(k)} fois celle du camion`, p: w => eq(w[0], k * w[1]), n: 'Un rapport ne donne pas l’écart entre les vitesses.' },
      { id: 'm', t: `En 30 minutes, le camion parcourt ${v2 / 2} km`, p: w => w[1] === v2, n: `Elle donne seulement la vitesse du camion : ${v2} km/h.` },
    ],
    both: () => `la voiture roule à ${v1} km/h et le camion à ${v2} km/h. L’écart se réduit de ${e} km par heure : ${H(L / e)}.` };
});

const VA = autour(grille(20, 120, 10), 60), DD = [30, 60, 90, 120, 180, 240, 360];
const allerretour = gen(() => {
  const a = rnd([30, 40, 60, 80, 90, 120]), b = rnd([30, 40, 60, 90, 120].filter(x => x !== a)), d = rnd([120, 180, 240, 360]), ta = d / a, T = d / a + d / b, vm = 2 * a * b / (a + b), R = w => 2 * w[0] * w[1] / (w[0] + w[1]), q = a / b;
  const cur = (L, M) => M.flatMap(x => [...L.map(y => [y, x / (T - x / y), x]), [x / ta, x / (T - ta), x], ...L.map(z => [x / ta, z, x]), ...L.map(y => [x / (T - x / y), y, x])]).filter(w => w[0] > 0 && w[1] > 0 && w[1] < 400 && w[0] < 400 && Number.isFinite(w[1]));
  return { q: 'Un livreur fait un aller-retour sur la même route, avec une vitesse constante dans chaque sens. Quelle est sa vitesse moyenne sur l’ensemble ?', worlds: [...produit(VA, VA, DD), ...cur(VA, DD)], big: () => [...produit(grille(10, 150, 10), grille(10, 150, 10), DD), ...cur(grille(10, 150, 5), grille(20, 400, 20))], hid: [a, b, d], ask: R, ans: v => `${n1(v)} km/h`, show: w => `${n1(w[0])} km/h à l’aller et ${n1(w[1])} km/h au retour sur ${n1(w[2])} km`,
    infos: [
      { id: 'a', t: `Il roule à ${a} km/h à l’aller`, p: w => eq(w[0], a), n: 'Il manque le retour.' }, { id: 'b', t: `Il roule à ${b} km/h au retour`, p: w => eq(w[1], b), n: 'Il manque l’aller.' },
      { id: 'd', t: `L’aller fait ${d} km`, p: w => eq(w[2], d), n: 'La distance seule ne dit rien des vitesses.' },
      Number.isInteger(Math.round(T * 6e5) / 1e4) && { id: 'T', t: `L’aller-retour dure ${H(T)} en tout`, p: w => Math.abs(w[2] / w[0] + w[2] / w[1] - T) < 1e-6, n: 'Il manque la distance.' },
      Number.isInteger(ta * 60) && { id: 'ta', t: `L’aller dure ${H(ta)}`, p: w => Math.abs(w[2] / w[0] - ta) < 1e-6 },
      { id: 'm', t: `En roulant à ${n1(vm)} km/h dans les deux sens, il aurait mis le même temps`, p: w => Math.abs(R(w) - vm) < 1e-6, y: 'C’est exactement la définition de la vitesse moyenne.' },
      [2, 3, 1.5].includes(q) && { id: 'q', t: `Le retour dure ${fr(q)} fois plus longtemps que l’aller`, p: w => eq(w[0], q * w[1]), n: 'Elle donne le rapport des vitesses, pas leur valeur.' },
    ],
    both: (x, y) => x === 'a' && y === 'b' ? `la distance n’a pas d’importance. Avec 2 × ${a} × ${b} ÷ (${a} + ${b}), on trouve ${n1(vm)} km/h.` : x === 'd' && y === 'T' ? `vitesse moyenne = distance totale ÷ temps total = ${2 * d} km en ${H(T)}, soit ${n1(vm)} km/h.` : `la vitesse moyenne est fixée : ${n1(vm)} km/h.` };
});

export default {
  id: 'cm-vitesse', tag: 'Problèmes', title: 'Vitesse, distance, temps',
  intro: 'Trois grandeurs, il en faut deux. Et dans les croisements ou les rattrapages, une seule information peut suffire.',
  essentiel: [['d = v × t', 'il faut deux grandeurs pour trouver la troisième'], ['Croisement', 'la somme des vitesses suffit'], ['Rattrapage', 'la différence des vitesses suffit'], ['Aller-retour', 'les deux vitesses suffisent, la distance est inutile'], ['« 15 km en 10 min »', 'c’est une vitesse, déguisée']],
  pieges: ['Confondre somme et différence : l’une sert au croisement, l’autre au rattrapage.', 'Réclamer la distance d’un aller-retour alors que les deux vitesses sont connues.', 'Croire que deux informations différentes sont indépendantes : « 80 km/h » et « 40 km en 30 min » disent la même chose.'],
  lesson: [
    { h: 'Deux grandeurs sur trois', p: 'Distance, vitesse, temps : avec deux, tu trouves la troisième. Repère d’abord laquelle est demandée, puis coche celles que les informations te donnent.', rules: [['Vitesse déguisée', '« 20 km toutes les 15 min »', '80 km/h : suffisant si on demande la vitesse'], ['Même grandeur deux fois', '« 90 km/h » et « 45 km en 30 min »', 'une seule information']],
      check: { q: 'Combien de temps dure le trajet ? (1) Il roule à 90 km/h. (2) Il fait 45 km toutes les 30 min.', a: 'Réponse E. Les deux donnent la même vitesse, et la distance manque toujours.' } },
    { h: 'Croisement et rattrapage', rules: [['Croisement', 'temps = distance ÷ somme des vitesses', 'la somme suffit, inutile de connaître chaque vitesse'], ['Rattrapage', 'temps = avance ÷ différence des vitesses', '« 20 km/h de plus » suffit']], tip: 'La question te dit quoi chercher. L’un vers l’autre : somme. Même sens : différence. L’autre combinaison est là pour te piéger.' },
    { h: 'Vitesse moyenne d’un aller-retour', p: 'Vitesse moyenne = distance totale ÷ temps total. Sur un aller-retour, la distance se simplifie : seules les deux vitesses comptent.', rules: [['Suffisant', 'les deux vitesses', '60 et 40 km/h : 48 km/h, quelle que soit la distance'], ['Suffisant', 'la distance et le temps total', '2 × 120 km en 5 h : 48 km/h'], ['Insuffisant', 'une vitesse et la distance', 'le retour reste inconnu']], trap: 'La moyenne n’est pas (60 + 40) ÷ 2 = 50. Mais ici, tu n’as même pas à la calculer : tu dois seulement savoir qu’elle est fixée.' },
    { h: '« S’il avait roulé plus vite… »', p: 'Ce type d’information crée une équation entre la vitesse et le temps. Seule, elle ne suffit pas. Avec la distance, la vitesse ou la durée, elle donne une solution unique.' },
  ],
  w: { trajet: 2, croisement: 1, rattrapage: 1, allerretour: 1 }, noPairs: true, gens: { trajet, croisement, rattrapage, allerretour },
};
