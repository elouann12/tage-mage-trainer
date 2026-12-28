import { rnd, ri, nz, g, isP, ds, lcm, shuf } from '../lib.js';
import { gen, grille, autour, eq, oui } from './moteur.js';

const valeur = gen(() => {
  const h = nz(-12, 12), a = ri(2, 15), k = ri(2, 6);
  return { q: 'n est un nombre entier. Combien vaut n ?', worlds: autour(grille(-60, 60)), big: () => grille(-900, 900), hid: h, ask: n => n, show: n => `n = ${g(n)}`, idem: true,
    infos: [
      { id: 'car', t: `n² = ${h * h}`, p: n => n * n === h * h, n: `Deux nombres opposés ont le même carré.` },
      { id: 'cub', t: `n³ = ${g(h ** 3)}`, p: n => n ** 3 === h ** 3, y: `Un cube garde le signe : n = ${g(h)}, et rien d’autre.` },
      { id: 'sig', t: h > 0 ? 'n est positif' : 'n est négatif', p: n => h > 0 ? n > 0 : n < 0 },
      { id: 'par', t: h % 2 ? 'n est impair' : 'n est pair', p: n => Math.abs(n % 2) === Math.abs(h % 2) },
      { id: 'lin', t: `n + ${a} = ${g(h + a)}`, p: n => n === h, y: `Une seule solution : n = ${g(h + a)} − ${a} = ${g(h)}.` },
      { id: 'ide', t: `${k}(n + 1) = ${k}n + ${k}`, p: () => true, n: 'Cette égalité est vraie pour tous les nombres : elle ne dit rien sur n.' },
      { id: 'enc', t: `n est strictement compris entre ${g(h - 1)} et ${g(h + 1)}`, p: n => n > h - 1 && n < h + 1, y: `Entre ces deux bornes exclues, le seul entier est ${g(h)}.` },
    ],
    both: (a, b) => a === 'car' && b === 'sig' ? `n² laisse ${Math.abs(h)} et −${Math.abs(h)}, le signe élimine l’un des deux. Il reste n = ${g(h)}.` : null };
});

const ouinon = gen(() => {
  const D = rnd([2, 3, 4, 6, 6, 10, 12, 15, 20]), h = Math.random() < 0.6 ? D * ri(1, 12) : ri(3, 90), mult = shuf([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 20]).filter(m => h % m === 0 && m !== D).slice(0, 4), u = h % 10, name = D === 2 ? 'pair' : `divisible par ${D}`;
  const non = 'La réponse est « non » à coup sûr. Un « non » certain est une réponse : l’information suffit.';
  const Y = (m) => m % D === 0 ? `Tout multiple de ${m} est ${D === 2 ? 'pair' : `un multiple de ${D}`}, car ${m} = ${D} × ${m / D}. La réponse est « oui ».` : undefined;
  return { q: `n est un entier positif. n est-il ${name} ?`, worlds: grille(1, 3000), big: () => grille(1, 20000), hid: h, ask: n => n % D === 0, ans: oui, show: n => `n = ${g(n)}`,
    infos: [...mult.map(m => ({ id: 'm' + m, t: `n est un multiple de ${m}`, p: n => n % m === 0, y: Y(m) })),
      { id: 'suiv', t: `n + 1 est ${h % 2 ? 'pair' : 'impair'}`, p: n => n % 2 === h % 2, y: h % 2 ? `n est donc impair. ${non}` : 'n est donc pair. La réponse est « oui ».' },
      h > 2 && isP(h) && { id: 'pre', t: 'n est premier et plus grand que 12', p: n => n > 12 && isP(n), y: `Un nombre premier n’a que 1 et lui-même comme diviseurs. ${non}` },
      { id: 'uni', t: `Le chiffre des unités de n est ${u}`, p: n => n % 10 === u, y: `Le chiffre des unités règle la question. ${(h % D === 0) ? 'La réponse est « oui ».' : non}` },
      { id: 'som', t: `La somme des chiffres de n est ${ds(h)}`, p: n => ds(n) === ds(h), y: `La divisibilité par 3 se lit sur cette somme. ${(h % D === 0) ? 'La réponse est « oui ».' : non}` },
      { id: 'gd', t: `n est plus grand que ${Math.max(1, h - 2)}`, p: n => n > Math.max(1, h - 2) }],
    both: (a, b) => { if (a[0] === 'm' && b[0] === 'm') { const x = +a.slice(1), y = +b.slice(1), l = lcm(x, y); return `n est multiple de ${x} et de ${y}, donc de ${l}. Et ${l} est un multiple de ${D} : la réponse est « oui ».`; } return `la réponse est toujours ${oui(h % D === 0)}.`; } };
});

const age = gen(() => {
  const h = rnd([16, 25, 27, 36, 49, 64, 81, ri(12, 98), ri(12, 98)]), k = rnd([3, 4, 7, 9, 11, 13].filter(m => h % m === 0).concat(h % 2 ? [] : [2])), lim = ri(Math.max(11, h - 20), h - 1), W = grille(10, 99);
  const L = p => { const r = W.filter(p); return r.length < 7 ? `Il reste ${r.join(', ')}.` : ''; };
  const I = (id, t, p) => ({ id, t, p, n: L(p), y: `Un seul nombre à deux chiffres convient : ${h}.` });
  const sq = n => Number.isInteger(Math.sqrt(n)), cu = n => [27, 64].includes(n);
  const j = ri(1, Math.floor((h - 1) / 2)), f = h - 2 * j;
  return { q: 'L’âge de Léa est un nombre entier à deux chiffres. Quel est son âge ?', worlds: W, hid: h, ask: n => n, show: n => `${n} ans`, idem: true,
    infos: [sq(h) && I('car', 'Son âge est un carré', sq), cu(h) && I('cub', 'Son âge est un cube', cu), I('som', `La somme des deux chiffres est ${ds(h)}`, n => ds(n) === ds(h)),
      k && I('mul', `Son âge est un multiple de ${k}`, n => n % k === 0), isP(h) && I('pre', 'Son âge est un nombre premier', isP), { id: 'equ', t: `Dans ${f} an${f > 1 ? 's' : ''}, elle aura le double de l’âge qu’elle avait il y a ${j} an${j > 1 ? 's' : ''}`, p: n => n + f === 2 * (n - j), y: `Une équation du premier degré à une inconnue : n + ${f} = 2(n − ${j}). Une seule solution, ${h} ans.` },
      I('pdt', `Le produit des deux chiffres est ${Math.floor(h / 10) * (h % 10)}`, n => Math.floor(n / 10) * (n % 10) === Math.floor(h / 10) * (h % 10)), I('sup', `Elle a plus de ${lim} ans`, n => n > lim),
      I('dif', `Le chiffre des dizaines moins celui des unités donne ${g(Math.floor(h / 10) - h % 10)}`, n => Math.floor(n / 10) - n % 10 === Math.floor(h / 10) - h % 10)] };
});

export default {
  id: 'cm-presentation', tag: 'Méthode', title: 'Présentation et méthode',
  intro: 'Comprendre ce qu’on te demande, connaître les 5 réponses par cœur et suivre toujours le même ordre.',
  essentiel: [['Suffisant', 'une seule réponse possible, sans aucun doute'], ['L’ordre', '(1) seule, puis (2) seule, puis les deux si aucune ne suffit'], ['(1) suffit', 'il reste A ou D'], ['(1) ne suffit pas', 'il reste B, C ou E'], ['Question oui / non', 'un « non » certain est suffisant']],
  pieges: ['Garder (1) en tête quand tu juges (2) : c’est l’erreur la plus fréquente.', 'Répondre « insuffisant » parce que la réponse est « non ».', 'Oublier une contrainte cachée dans l’énoncé : entier, positif, deux chiffres…'],
  lesson: [
    { h: 'Ce qu’on te demande vraiment', p: 'Une question, puis deux informations. Tu n’as pas à donner la réponse : tu dois dire <b>quelles informations suffisent</b> pour la trouver. Une information suffit quand elle ne laisse <b>qu’une seule réponse possible</b>.',
      tip: 'Dès que tu sais qu’une réponse unique existe, arrête-toi. Finir le calcul te coûte du temps et ne rapporte rien.' },
    { h: 'Les 5 réponses', rules: [['A', 'l’info (1) suffit seule, l’info (2) seule ne suffit pas'], ['B', 'l’info (2) suffit seule, l’info (1) seule ne suffit pas'], ['C', 'aucune ne suffit seule, mais les deux ensemble oui'], ['D', 'chacune suffit seule'], ['E', 'même ensemble, elles ne suffisent pas']],
      p: 'Elles ont le même sens à chaque question. Sache-les par cœur pour ne plus jamais les relire.' },
    { h: 'La méthode en 3 étapes', rules: [['1', 'Juge (1) seule', 'elle suffit : A ou D. Elle ne suffit pas : B, C ou E'], ['2', 'Oublie (1), juge (2) seule', 'tu peux déjà conclure A, B ou D'], ['3', 'Les deux ensemble, seulement si aucune ne suffit', 'réponse unique : C. Sinon : E']],
      trap: 'À l’étape 2, repars vraiment de zéro. Cache l’info (1) avec ton doigt si besoin.' },
    { h: 'Deux types de questions', rules: [['Question ouverte', '« Combien vaut… ? » : il faut une seule valeur', 'n² = 49 laisse 7 et −7 : insuffisant'], ['Question oui / non', '« n est-il pair ? » : il faut toujours oui, ou toujours non', 'n + 1 est pair : n est impair, la réponse est « non », donc suffisant']],
      check: { q: 'n est entier. n est-il divisible par 4 ? Info : n est un multiple de 6.', a: 'Insuffisant : 12 est divisible par 4, mais 6 ne l’est pas. On obtient tantôt oui, tantôt non.' } },
    { h: 'Prouver que ça ne suffit pas', p: 'Cherche <b>deux exemples</b> qui respectent l’information et donnent deux réponses différentes. Si tu les trouves, c’est fini : elle ne suffit pas. Essaie en priorité un négatif, zéro, une fraction et un grand nombre.',
      tip: 'Avant de tester, relis l’énoncé. « Entier », « positif » ou « à deux chiffres » éliminent souvent des cas et rendent une information suffisante.',
      check: { q: 'x est un nombre positif. Combien vaut x ? Info : x² = 36.', a: 'Suffisant. x² = 36 donne 6 et −6, mais l’énoncé dit que x est positif : il ne reste que 6.' } },
  ],
  w: { ouinon: 2 }, noPairs: true, gens: { valeur, ouinon, age },
};
