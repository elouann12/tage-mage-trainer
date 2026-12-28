import { rnd, ri, nz, g, fr, lin, terms, gcd, par } from '../lib.js';
import { gen, grille, autour, produit, eq, oui } from './moteur.js';

const X = autour(grille(-40, 40, 0.5)), XB = grille(-300, 300, 0.25);
const fact = r => r === 0 ? 'x' : `(x ${r > 0 ? '−' : '+'} ${g(Math.abs(r))})`;

const equation = gen(() => {
  const h = nz(-9, 9), a = ri(2, 7), b = nz(-12, 12), k = ri(2, 5), m = ri(1, 6), lim = h + rnd([-1, 1]) * ri(1, 4);
  let r; do r = nz(-9, 9); while (r === h || r === -h);
  return { q: 'x est un nombre réel. Combien vaut x ?', worlds: [...X], big: () => XB, hid: h, ask: x => x, show: x => `x = ${fr(x)}`, idem: true,
    infos: [
      { id: 'lin', t: `${lin(a, b)} = ${g(a * h + b)}`, p: x => eq(a * x + b, a * h + b), y: `Équation du premier degré : une seule solution, x = ${g(h)}.` },
      { id: 'car', t: `x² = ${h * h}`, p: x => eq(x * x, h * h), n: 'Un carré positif a deux racines.' },
      { id: 'pro', t: `${fact(h)}${fact(r)} = 0`, p: x => eq(x, h) || eq(x, r), n: 'Un produit est nul dès qu’un des facteurs est nul : deux solutions.' },
      { id: 'dbl', t: `${fact(h)}² = 0`, p: x => eq(x, h), y: `Un carré nul n’a qu’une solution : x = ${g(h)}.` },
      { id: 'xx', t: `x² = ${g(h)}x`, p: x => eq(x * x, h * x), n: 'Ne divise pas par x : x = 0 est aussi solution.' },
      { id: 'cub', t: `x³ = ${g(h ** 3)}`, p: x => eq(x ** 3, h ** 3), y: `Une seule racine cubique : x = ${g(h)}.` },
      { id: 'ine', t: `x ${lim < h ? '>' : '&lt;'} ${g(lim)}`, p: x => lim < h ? x > lim : x < lim, n: 'Une inégalité laisse une infinité de valeurs.' },
      { id: 'sgn', t: h > 0 ? 'x > 0' : 'x &lt; 0', p: x => h > 0 ? x > 0 : x < 0, n: 'Le signe seul laisse une infinité de valeurs.' },
      { id: 'ide', t: `${k}(x + ${m}) = ${k}x + ${k * m}`, p: () => true, n: 'Vrai pour tout x : c’est un développement, pas une information.' },
    ] };
});

const GR = produit(autour(grille(-30, 30)), autour(grille(-30, 30))), txt2 = (a, b) => terms([[a, 'x'], [b, 'y']]);
const systeme = gen(() => {
  const x0 = nz(-8, 9), y0 = nz(-8, 9), A = rnd([['x', [1, 0]], ['y', [0, 1]], ['x + y', [1, 1]], ['x + y', [1, 1]], ['x − y', [1, -1]]]), [al, [u, v]] = A;
  let a, b, c, d; do { a = ri(1, 6); b = nz(-6, 6); } while (gcd(a, b) !== 1 || a * v === b * u); do { c = ri(1, 6); d = nz(-6, 6); } while (a * d === b * c || c * v === d * u);
  const k = ri(2, 4), m = ri(2, 6), E = (p, q) => p * x0 + q * y0, on = (p, q) => ([x, y]) => p * x + q * y === E(p, q), z = E(u, v);
  const eqn = (id, p, q, o) => ({ id, t: `${txt2(p, q)} = ${g(E(p, q))}`, p: on(p, q), ...o }), N = 'Une seule équation pour deux inconnues.';
  return { q: `x et y sont deux nombres. Combien vaut ${al} ?`, worlds: GR, big: () => produit(grille(-70, 70), grille(-70, 70)), hid: [x0, y0], ask: ([x, y]) => u * x + v * y, show: ([x, y]) => `x = ${g(x)} et y = ${g(y)}`, ans: n => `${al} = ${g(n)}`,
    infos: [eqn('e1', a, b, { n: N }), eqn('e1k', a * k, b * k, { n: N }), eqn('e2', c, d, { n: N }),
      eqn('dir', u * m, v * m, { y: `On divise par ${m} : ${al} = ${g(z)}.${u && v ? ' Pas besoin de connaître x et y séparément.' : ''}` }),
      { id: 'dir2', t: u && v > 0 ? `y = ${g(z)} − x` : u && v ? `x = y + ${par(z)}` : `${al} + ${m} = ${g(z + m)}`, p: on(u, v), y: `On isole l’expression demandée : ${al} = ${g(z)}.` },
      u && v ? eqn('sol', 1, 0, { n: 'Il manque y.' }) : eqn('sol', v, u, { n: `Elle ne parle que de ${u ? 'y' : 'x'}.` })],
    both: () => `deux équations vraiment différentes pour deux inconnues, donc une seule solution : x = ${g(x0)} et y = ${g(y0)}. On en tire ${al} = ${g(z)}.` };
});

const R6 = autour(grille(-6, 6, 0.5).filter(Boolean), 0.1), XY = produit(R6, R6), R12 = grille(-14, 14, 0.5).filter(Boolean);
const comparer = gen(() => {
  const [x, y] = rnd(XY), d = x - y, sup = x > y, k = x / y;
  const fin = `La réponse est ${oui(sup)}.`, md = ri(2, 9);
  return { q: 'x et y sont deux nombres non nuls. A-t-on x > y ?', worlds: XY, big: () => produit(R12, R12), hid: [x, y], ask: ([a, b]) => a > b, ans: oui, show: ([a, b]) => `x = ${fr(a)} et y = ${fr(b)}`,
    infos: [
      d && { id: 'dif', t: `x − y = ${fr(d)}`, p: w => eq(w[0] - w[1], d), y: `La différence est ${d > 0 ? 'positive, donc x > y' : 'négative, donc x &lt; y'}. ${fin}` },
      d && { id: 'dec', t: `x + ${md} ${sup ? '>' : '&lt;'} y + ${md}`, p: w => (w[0] - w[1]) * d > 0, y: `Ajouter le même nombre des deux côtés ne change pas l’ordre : x ${sup ? '>' : '&lt;'} y. ${fin}` },
      k > 1 && { id: 'rat', t: 'x ÷ y > 1', p: w => w[0] / w[1] > 1, n: 'On ne peut pas multiplier par y sans connaître son signe.' },
      k < 1 && k > 0 && { id: 'rat', t: '0 &lt; x ÷ y &lt; 1', p: w => w[0] / w[1] < 1 && w[0] / w[1] > 0, n: 'On ne peut pas multiplier par y sans connaître son signe.' },
      { id: 'sy', t: y > 0 ? 'y > 0' : 'y &lt; 0', p: w => y > 0 ? w[1] > 0 : w[1] < 0 },
      { id: 'sx', t: x > 0 ? 'x > 0' : 'x &lt; 0', p: w => x > 0 ? w[0] > 0 : w[0] < 0 },
      x * x !== y * y && { id: 'car', t: `x² ${x * x > y * y ? '>' : '&lt;'} y²`, p: w => (w[0] ** 2 - w[1] ** 2) * (x * x - y * y) > 0, n: 'Les carrés effacent les signes.' },
      [2, 3, 4].includes(k) && { id: 'mul', t: `x = ${k}y`, p: w => eq(w[0], k * w[1]), n: 'Avec un nombre négatif, le multiple est plus petit.' },
      x * y < 0 && { id: 'sgn', t: 'xy &lt; 0', p: w => w[0] * w[1] < 0, n: 'x et y sont de signes contraires, mais lequel est positif ?' },
    ],
    both: (a, b) => {
      if ((a === 'rat' || a === 'mul') && (b === 'sx' || b === 'sy')) return `x et y ont le même signe, ici ${y > 0 ? 'positif. L’ordre du quotient est conservé' : 'négatif. L’ordre du quotient s’inverse'} : x ${sup ? '>' : '&lt;'} y. ${fin}`;
      if (a === 'car' && (b === 'sx' || b === 'sy')) return `le plus éloigné de zéro est ${x * x > y * y ? 'x' : 'y'}, et son signe est connu. ${fin}`;
      if (a === 'sgn' || (a === 'sx' && b === 'sy')) return `un des nombres est positif et l’autre négatif, et on sait lequel. ${fin}`;
      return null; } };
});

const encadrer = gen(() => {
  const h = ri(3, 24), a = ri(2, 5), b = nz(-9, 9), W = autour(grille(-80, 80)), L = p => { const r = W.filter(p); return r.length < 7 ? `Il reste ${r.sort((x, y) => x - y).join(', ')}.` : ''; };
  const e = ri(1, 3), f = ri(1, 3), m = rnd([2, 3, 4, 5].filter(z => h % z === 0).concat([0])), s = a * h + b, hi = s + rnd([1, a + 1]);
  const I = (id, t, p, n) => ({ id, t, p, n: L(p) || n, y: `Un seul entier convient : n = ${h}.` });
  return { q: 'n est un nombre entier. Combien vaut n ?', worlds: W, big: () => grille(-900, 900), hid: h, ask: n => n, show: n => `n = ${g(n)}`, idem: true,
    infos: [
      I('sup', `${lin(a, b).replace('x', 'n')} > ${g(s - a * e + 1)}`, n => a * n + b > s - a * e + 1, `On trouve n > ${fr(+((s - a * e + 1 - b) / a).toFixed(2))}, sans limite au-dessus.`),
      I('inf', `n &lt; ${h + f}`, n => n < h + f, 'Aucune limite en dessous.'),
      I('enc', `${g(s - 1)} &lt; ${lin(a, b).replace('x', 'n')} &lt; ${g(hi)}`, n => a * n + b > s - 1 && a * n + b < hi),
      m && I('mul', m === 2 ? 'n est pair' : `n est un multiple de ${m}`, n => n % m === 0),
    ] };
});

const seuil = gen(() => {
  const T = ri(2, 9), h = rnd([T + ri(1, 8), T - ri(1, 12), T + 0.5]), I = (id) => {
    const up = rnd([true, false]), s = up ? Math.floor(h) - ri(0, 5) - (Number.isInteger(h) ? 1 : 0) : Math.ceil(h) + ri(0, 5) + (Number.isInteger(h) ? 1 : 0), a = rnd([1, 2, 3, -1, -2, -3]), b = nz(-9, 9), gt = up === (a > 0);
    return { id, t: `${lin(a, b)} ${gt ? '>' : '&lt;'} ${g(a * s + b)}`, p: x => up ? x > s : x < s, n: `Elle revient à x ${up ? '>' : '&lt;'} ${g(s)}.`, y: `Elle revient à x ${up ? '>' : '&lt;'} ${g(s)}${a < 0 ? ' (on divise par un négatif, le sens s’inverse)' : ''}. La réponse est ${oui(h > T)}${h > T ? '' : ', et elle est certaine'}.` }; };
  return { q: `x est un nombre réel. x est-il plus grand que ${T} ?`, worlds: X, big: () => XB, hid: h, ask: x => x > T, ans: oui, show: x => `x = ${fr(x)}`,
    infos: [I('i1'), I('i2'), I('i3'), h !== 0 && { id: 'sg', t: h > 0 ? 'x > 0' : 'x &lt; 0', p: x => h > 0 ? x > 0 : x < 0, y: `Un nombre négatif ne dépasse jamais ${T}. La réponse est « non », et elle est certaine.` },
      Math.abs(h) > T && { id: 'ca', t: `x² > ${T * T}`, p: x => x * x > T * T, n: `x peut dépasser ${T}, ou être plus petit que −${T}.` }, Math.abs(h) < T && { id: 'cb', t: `x² &lt; ${T * T}`, p: x => x * x < T * T, y: `x est entre −${T} et ${T}. La réponse est « non », et elle est certaine.` }],
    both: (a, b) => a === 'ca' ? `x² > ${T * T} laisse deux zones, au-dessus de ${T} ou en dessous de −${T}, et l’autre information élimine l’une des deux. La réponse est ${oui(h > T)}.` : null };
});

export default {
  id: 'cm-equations', tag: 'Algèbre', title: 'Équations et inéquations',
  intro: 'Savoir combien de solutions laisse une équation, sans la résoudre jusqu’au bout.',
  essentiel: [['1 équation, 1 inconnue', 'premier degré : une seule solution, suffisant'], ['x² = a (a > 0)', 'deux solutions : insuffisant, sauf si le signe est connu'], ['2 équations, 2 inconnues', 'suffisant si elles ne sont pas proportionnelles'], ['On demande x + y', 'une seule équation peut suffire : 3x + 3y = 12'], ['Inégalité', 'suffit rarement pour une valeur, souvent pour un oui / non']],
  pieges: ['Compter les équations sans vérifier si l’une est un multiple de l’autre.', 'Diviser par x : x² = 5x a deux solutions, 0 et 5.', 'Multiplier une inégalité par un nombre dont on ignore le signe.'],
  lesson: [
    { h: 'Compter les solutions', p: 'Ne cherche pas la valeur : cherche <b>combien</b> il y en a.', rules: [['Une', 'premier degré, cube, carré nul', '4x − 3 = 9 ; x³ = −8 ; (x − 5)² = 0'], ['Deux', 'carré positif, produit nul', 'x² = 16 ; (x − 2)(x + 3) = 0'], ['Infinité', 'égalité toujours vraie, inégalité', '2(x + 1) = 2x + 2 ; x > 3']],
      trap: 'x² = 7x se simplifie trop vite en x = 7. On ne divise jamais par x sans savoir qu’il est non nul : 0 est aussi solution.' },
    { h: 'Deux inconnues', p: 'Une équation seule laisse une infinité de couples. Deux équations donnent un couple unique, <b>à condition de ne pas être proportionnelles</b>.',
      rules: [['Vraiment différentes', 'x + 2y = 8 et 3x − y = 3', 'un seul couple : C'], ['Proportionnelles', 'x + 2y = 8 et 3x + 6y = 24', 'la même équation deux fois : E']],
      tip: 'Compare les coefficients. Si tu passes de la première à la seconde en multipliant tout par le même nombre, tu n’as qu’une seule information.' },
    { h: 'Quand on demande une expression', p: 'Si la question porte sur x + y, tu n’as pas besoin de x et de y séparément. Regarde si l’information contient déjà l’expression demandée.',
      check: { q: 'Combien vaut x + y ? (1) 5x + 5y = 35 (2) x − y = 1', a: 'Réponse A. L’info (1) donne x + y = 7 en divisant par 5. L’info (2) seule laisse une infinité de sommes.' } },
    { h: 'Inégalités et oui / non', rules: [['Valeur demandée', 'une inégalité suffit seulement si elle enferme un seul entier', 'n entier et 4 &lt; n &lt; 6 : n = 5'], ['Oui / non', 'compare la zone autorisée au seuil', 'x > 3 ? Avec x > 5 : oui. Avec x &lt; 1 : non. Avec x > 1 : on ne sait pas']],
      trap: 'De x ÷ y > 1, on ne déduit pas x > y. Si y est négatif, le sens s’inverse : −6 ÷ −2 = 3, et pourtant −6 est plus petit que −2.' },
  ],
  w: { equation: 2, systeme: 3, comparer: 2, encadrer: 1, seuil: 2 }, noPairs: true, gens: { equation, systeme, comparer, encadrer, seuil },
};
