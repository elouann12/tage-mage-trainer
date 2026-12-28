import { rnd, ri, g, fr, fs } from '../lib.js';
import { gen, grille, autour, produit, eq, oui } from './moteur.js';

const eur = v => `${g(+(+v).toFixed(2))} €`;
const TX = autour(grille(0.5, 12, 0.5), 3), CA = autour(grille(250, 6000, 250), 2000), SI = produit(CA, TX, autour(grille(1, 12), 5));
const simple = gen(() => {
  const C = 500 * ri(1, 6), t = ri(2, 6), n = ri(2, 6), A = rnd(['t', 't', 'C', 'I']), an = C * t / 100, I = an * n;
  return { q: `Un capital est placé à intérêts simples pendant un nombre entier d’années. ${{ t: 'Quel est le taux annuel ?', C: 'Quel est ce capital ?', I: 'Quel est le montant total des intérêts ?' }[A]}`, worlds: SI,
    big: () => produit(grille(100, 6000, 100), grille(0.5, 15, 0.5), grille(1, 15)), hid: [C, t, n], ask: ([c, u, m]) => A === 't' ? u : A === 'C' ? c : c * u * m / 100, ans: v => A === 't' ? `un taux de ${fr(v)} %` : eur(v), show: ([c, u, m]) => `${g(c)} € à ${fr(u)} % pendant ${m} an${m > 1 ? 's' : ''}`,
    infos: [
      A !== 'C' && { id: 'C', t: `Le capital est de ${g(C)} €`, p: w => w[0] === C }, A !== 't' && { id: 't', t: `Le taux annuel est de ${t} %`, p: w => w[1] === t }, { id: 'n', t: `Le placement dure ${n} ans`, p: w => w[2] === n },
      { id: 'a', t: `Chaque année rapporte ${eur(an)}`, p: w => eq(w[0] * w[1], C * t), n: A === 'I' ? 'Il manque la durée.' : 'Un gros capital à petit taux peut rapporter autant qu’un petit capital à gros taux.' },
      A !== 'I' && { id: 'I', t: `Les intérêts s’élèvent à ${eur(I)} au total`, p: w => eq(w[0] * w[1] * w[2], C * t * n), n: 'Le total dépend de trois choses : capital, taux et durée.' },
      { id: 'p', t: `Le capital a augmenté de ${t * n} % au total`, p: w => eq(w[1] * w[2], t * n), n: A === 't' ? 'Il faut la durée pour ramener ce total à une année.' : 'Un pourcentage seul ne donne aucun montant.' },
      { id: 'f', t: `Les intérêts d’une année représentent ${fs(t, 100)} du capital`, p: w => w[1] === t, y: `C’est la définition du taux : ${fs(t, 100)} = ${t} %.` },
      100 % t === 0 && { id: 'd', t: `À ce rythme, il faut ${100 / t} ans pour doubler le capital`, p: w => w[1] === t, y: `À intérêts simples, doubler demande 100 % d’intérêts : 100 ÷ ${100 / t} = ${t} % par an.` },
    ],
    both: () => `on obtient ${A === 't' ? `un taux de ${t} %` : A === 'C' ? `un capital de ${eur(C)}` : `${eur(I)} d’intérêts`}, et aucune autre réponse n’est possible.` };
});

const compose = gen(() => {
  const C = 500 * ri(2, 10), t = rnd([2, 4, 5, 10]), A = rnd(['F', 'F', 'k', 't']), i1 = C * t / 100, c1 = C + i1, d = C * t * t / 1e4, k = 1 + t / 100;
  const W = [...produit(CA, TX), ...TX.flatMap(u => [[i1 * 100 / u, u], [c1 / (1 + u / 100), u], [d * 1e4 / u / u, u]])];
  const qs = { F: 'Quel sera le capital au bout de 2 ans ?', k: 'Par combien sera-t-il multiplié en 2 ans ?', t: 'Quel est le taux annuel ?' };
  return { q: `Un capital est placé à intérêts composés, à taux annuel constant. ${qs[A]}`, worlds: W, big: () => [...produit(grille(100, 9000, 100), grille(0.25, 15, 0.25)), ...grille(0.25, 15, 0.25).flatMap(u => [[i1 * 100 / u, u], [c1 / (1 + u / 100), u], [d * 1e4 / u / u, u]])], hid: [C, t],
    ask: ([c, u]) => A === 'F' ? c * (1 + u / 100) ** 2 : u, ans: (v, w) => A === 'F' ? eur(v) : A === 'k' ? `un coefficient de ${fr(+((1 + w[1] / 100) ** 2).toFixed(4))}` : `un taux de ${fr(v)} %`, show: ([c, u]) => `${eur(c)} à ${fr(u)} %`,
    infos: [
      { id: 'C', t: `Le capital de départ est de ${g(C)} €`, p: w => eq(w[0], C), n: A === 'F' ? 'Il manque le taux.' : 'Le montant placé ne dit rien du taux.' },
      A !== 't' && { id: 't', t: `Le taux annuel est de ${t} %`, p: w => w[1] === t, y: `En 2 ans : ${fr(k)}² = ${fr(+(k * k).toFixed(4))}, quel que soit le capital.`, n: 'Il manque le capital.' },
      { id: 'i', t: `La première année rapporte ${eur(i1)}`, p: w => Math.abs(w[0] * w[1] - C * t) < 1e-4 },
      { id: 'c', t: `Au bout d’un an, le capital atteint ${eur(c1)}`, p: w => Math.abs(w[0] * (1 + w[1] / 100) - c1) < 1e-5 },
      { id: 'd', t: `La deuxième année rapporte ${eur(d)} de plus que la première`, p: w => Math.abs(w[0] * w[1] ** 2 - C * t * t) < 1e-2, n: 'Cet écart vient des intérêts des intérêts, mais il dépend du capital et du taux.' },
      { id: 'm', t: `Chaque année, le capital est multiplié par ${fr(k)}`, p: w => w[1] === t, y: `Le coefficient annuel est connu, donc le taux est de ${t} %.`, n: 'C’est une autre façon de donner le taux : il manque le capital.' },
    ],
    both: () => `on retrouve ${eur(C)} placés à ${t} %. ${A === 'F' ? `Au bout de 2 ans : ${g(C)} × ${fr(k)}² = ${eur(C * k * k)}.` : A === 'k' ? `Le coefficient sur 2 ans est ${fr(k)}² = ${fr(+(k * k).toFixed(4))}.` : ''}` };
});

const comparer = gen(() => {
  const n = ri(3, 5), a = ri(2, 12), b = rnd([a, ri(2, 12), ri(2, 12)]), P = 1000 * ri(1, 3), s = x => x * n, c = x => ((1 + x / 100) ** n - 1) * 100, B = c(b) > s(a);
  const U = autour(grille(1, 16), 5), W = [...produit(U, U, [1000, 2000, 3000]), ...U.flatMap(x => [[x + 0.01, x, P], [x, x - 0.01, P]])];
  return { q: `La même somme est placée ${n} ans : placement A à intérêts simples, placement B à intérêts composés. B rapporte-t-il plus que A ?`, worlds: W, big: () => produit(grille(0.5, 20, 0.5), grille(0.5, 20, 0.5), [1000, 2000, 3000, 7000]), hid: [a, b, P],
    ask: w => c(w[1]) > s(w[0]), ans: oui, show: w => `A à ${fr(w[0])} % et B à ${fr(w[1])} % (gains de ${fr(+s(w[0]).toFixed(2))} % et ${fr(+c(w[1]).toFixed(2))} %)`,
    infos: [
      { id: 'a', t: `Le taux de A est de ${a} %`, p: w => w[0] === a }, { id: 'b', t: `Le taux de B est de ${b} %`, p: w => w[1] === b }, { id: 'P', t: `La somme placée est de ${g(P)} €`, p: w => w[2] === P, n: 'La somme est la même des deux côtés : elle ne départage rien.' },
      a === b && { id: 'e', t: 'Les deux taux sont égaux', p: w => w[0] === w[1], y: 'À taux égal et sur plus d’un an, les intérêts composés gagnent toujours. La réponse est « oui ».' },
      b > a && { id: 's', t: 'Le taux de B est plus élevé que celui de A', p: w => w[1] > w[0], y: 'À taux égal, B gagne déjà ; avec un taux plus élevé aussi. La réponse est « oui ».' },
      a > b && { id: 'i', t: 'Le taux de A est plus élevé que celui de B', p: w => w[0] > w[1], n: 'Un taux un peu plus faible peut être compensé par les intérêts composés.' },
    ],
    both: () => `les deux taux sont connus, donc les deux gains se calculent et se comparent. La réponse est ${oui(B)}.` };
});

export default {
  id: 'cm-interets', tag: 'Finance', title: 'Intérêts simples et composés',
  intro: 'Compter ce qui manque : capital, taux, durée. Et savoir quand l’un des trois ne sert à rien.',
  essentiel: [['Simples', 'intérêts = capital × taux × durée : 4 grandeurs, il en faut 3'], ['Composés', 'capital final = capital × (1 + t)ⁿ'], ['On demande un coefficient ou un taux', 'le capital est inutile'], ['On demande un montant', 'il faut au moins un montant en euros'], ['Même taux, plus d’un an', 'les composés rapportent toujours plus']],
  pieges: ['Chaque année rapporte 60 € : ce n’est ni le taux ni le capital.', '« +20 % en tout » ne donne pas le taux annuel sans la durée.', 'Répondre C sans voir que le montant placé est le même des deux côtés.'],
  lesson: [
    { h: 'Intérêts simples : compter les inconnues', p: 'Intérêts = capital × taux × durée. La formule relie <b>quatre grandeurs</b> : pour en trouver une, il te faut les trois autres, ou des combinaisons qui les remplacent.',
      rules: [['Intérêts d’un an', 'capital × taux', '« 60 € par an » laisse 1 000 € à 6 % ou 2 000 € à 3 %'], ['Hausse totale en %', 'taux × durée', '« +20 % en tout » : 4 % sur 5 ans ou 5 % sur 4 ans']],
      check: { q: 'Capital à intérêts simples. Quel est le taux ? Info : il faut 25 ans pour doubler le capital.', a: 'Suffisant. Doubler, c’est gagner 100 % : 100 ÷ 25 = 4 % par an, quel que soit le capital.' } },
    { h: 'Intérêts composés : penser coefficient', p: 'Chaque année multiplie le capital par (1 + t). Le coefficient total ne dépend que du <b>taux</b> et de la <b>durée</b>.', rules: [['Coefficient demandé', 'le taux et la durée suffisent', '3 % pendant 2 ans : 1,03² = 1,0609'], ['Montant demandé', 'il faut aussi un montant', '2 000 € × 1,0609 = 2 121,80 €']],
      tip: 'Deux montants d’années qui se suivent donnent le taux : 2 000 € puis 2 100 €, c’est × 1,05.' },
    { h: 'Comparer deux placements', rules: [['Même taux, plus d’un an', 'les composés gagnent'], ['Sur un an exactement', 'égalité'], ['Taux simple plus élevé', 'on ne peut pas conclure sans les taux', 'sur 5 ans : 10 % simples (+50 %) battus par 9 % composés (+53,9 %), mais pas par 5 % composés (+27,6 %)']],
      trap: 'La somme placée ne sert à rien quand elle est identique des deux côtés. C’est l’information décorative typique.' },
  ],
  w: { simple: 2, compose: 2, comparer: 1 }, noPairs: true, gens: { simple, compose, comparer },
};
