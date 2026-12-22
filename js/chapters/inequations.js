import { rnd, ri, nz, g, fr, par, lin, shuf, problemSet } from '../lib.js';

const FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
const dec = v => fr(Number.isInteger(v) ? v : +v.toFixed(2));
const exact = v => Number.isInteger(Math.round(v * 1e6) / 1e4);
const approx = v => (exact(v) ? '= ' : '≈ ') + dec(v); // « = 3,5 » ou « ≈ 6,33 »
const val = v => (exact(v) ? '' : '≈ ') + dec(v);
const T = [
  () => { const a = ri(2, 6), b = a + ri(2, 6), f = ri(8, 60), t = f / (b - a), n = Math.floor(t) + 1;
    return { txt: `Salle A : abonnement de ${f} €, puis ${a} € la séance. Salle B : ${b} € la séance, sans abonnement.`, def: 'Avec x le nombre de séances, la salle A est moins chère quand :', ask: 'À partir de combien de séances la salle A devient-elle moins chère ?',
      eq: `${f} + ${a}x < ${b}x`, traps: [`${f} + ${a}x > ${b}x`, `${f} + ${b}x < ${a}x`, `(${f} + ${a})x < ${b}x`], sol: n, unit: 'séances',
      steps: `${f} < ${b - a}x, donc x > ${f} ÷ ${b - a} ${approx(t)}. Il faut un nombre entier STRICTEMENT plus grand : ${n}.`, why: `Coût A = ${f} + ${a}x (l’abonnement ne se paie qu’une fois), coût B = ${b}x. « A moins chère » : coût A &lt; coût B.` }; },
  () => { const B = 10 * ri(5, 15), p = ri(10, Math.floor(B / 2)), j = ri(5, 20), m = Math.floor((B - p) / j);
    return { txt: `Tu as ${B} €. Tu achètes un casque à ${p} €, puis des jeux à ${j} € pièce.`, def: 'Avec x le nombre de jeux :', ask: 'Combien de jeux au maximum ?',
      eq: `${p} + ${j}x ≤ ${B}`, traps: [`${p} + ${j}x ≥ ${B}`, `${j}(${p} + x) ≤ ${B}`, `${p}x + ${j} ≤ ${B}`], sol: m, unit: 'jeux',
      steps: `${j}x ≤ ${B - p}, donc x ≤ ${val((B - p) / j)} : au maximum ${m} jeux.`, why: `Dépense totale = ${p} + ${j}x, et elle ne doit pas dépasser ton budget : « ≤ ».` }; },
  () => { let n1, n2, m, x; do { n1 = ri(5, 18); n2 = ri(5, 18); m = ri(10, 14); x = 3 * m - n1 - n2; } while (x < 1 || x > 20);
    return { txt: `Tu as eu ${n1} et ${n2} à deux contrôles de même coefficient.`, def: `Avec x la note du 3ᵉ contrôle, pour avoir au moins ${m} de moyenne :`, ask: `Quelle note minimale au 3ᵉ contrôle pour avoir au moins ${m} de moyenne ?`,
      eq: `(${n1} + ${n2} + x) ÷ 3 ≥ ${m}`, traps: [`(${n1} + ${n2}) ÷ 2 + x ≥ ${m}`, `(${n1} + ${n2} + x) ÷ 3 ≤ ${m}`, `${n1} + ${n2} + x ≥ ${m}`], sol: x,
      steps: `${n1} + ${n2} + x ≥ ${3 * m}, donc x ≥ ${3 * m} − ${n1 + n2} = ${x}.`, why: '« Au moins » se traduit par « ≥ ». La moyenne porte sur les 3 notes : (somme des 3) ÷ 3.' }; },
  () => { const f = ri(2, 6), k = rnd([1.5, 2, 2.5, 3]), B = f + k * ri(4, 20) + ri(0, 1), m = Math.floor((B - f) / k);
    return { txt: `Un taxi facture ${f} € de prise en charge puis ${fr(k)} € par kilomètre. Tu disposes de ${fr(B)} €.`, def: 'Avec x le nombre de kilomètres :', ask: 'Combien de kilomètres entiers au maximum ?',
      eq: `${f} + ${fr(k)}x ≤ ${fr(B)}`, traps: [`${fr(f + k)}x ≤ ${fr(B)}`, `${f}x + ${fr(k)} ≤ ${fr(B)}`, `${f} + ${fr(k)}x ≥ ${fr(B)}`], sol: m, unit: 'km',
      steps: `${fr(k)}x ≤ ${fr(B - f)}, donc x ≤ ${val((B - f) / k)} : ${m} km au maximum.`, why: 'La prise en charge se paie une seule fois, le prix au kilomètre se multiplie par x.' }; },
];
const P = problemSet(T);

export default {
  id: 'inequations', short: '14', label: 'Chapitre 14', tag: 'Calcul · Conditions minimales', title: 'Les inéquations',
  intro: 'Résoudre comme une équation, sans oublier d’inverser le sens au bon moment, et traduire « au moins », « au plus », « à partir de ».',
  essentiel: [["Règle", "× ou ÷ par un négatif inverse le sens"], ["Strict / large", "x > 5 : plus petit entier 6 ; x ≥ 5 : 5"], ["Traduire", "au moins ≥ ; au plus ≤ ; « à partir de combien » = plus petit entier qui marche"]],
  pieges: ["Vérifie avec une valeur test pour ne pas oublier l’inversion.", "Coût avec abonnement : l’abonnement ne se paie qu’une fois."],
  lesson: [
    { h: 'Comme une équation, à un détail près', p: 'On isole x avec les mêmes gestes que pour une équation. <b>Une seule règle change</b> : multiplier ou diviser par un nombre négatif inverse le sens de l’inégalité.',
      rules: [['Sans danger', 'ajouter, retirer, multiplier ou diviser par un positif', '3x − 4 > 11 → 3x > 15 → x > 5'], ['On inverse', 'multiplier ou diviser par un négatif', '−2x ≤ 8 → x ≥ −4']],
      trap: 'L’oubli de l’inversion est l’erreur la plus fréquente. Vérifie avec une valeur : x = 0 vérifie-t-il −2x ≤ 8 ? Oui, et 0 ≥ −4 aussi : cohérent.' },
    { h: 'Strict ou large', rules: [['&lt; et &gt;', 'strict : la valeur limite est exclue', 'x > 5 : 5 ne marche pas, le plus petit entier est 6'], ['≤ et ≥', 'large : la valeur limite est incluse', 'x ≥ 5 : le plus petit entier est 5']] },
    { h: 'Traduire un énoncé', rules: [['au moins', '≥', 'au moins 12 de moyenne : m ≥ 12'], ['au plus, ne pas dépasser', '≤', 'ne pas dépasser 50 € : coût ≤ 50'], ['plus que, moins que', '&gt;, &lt;', 'A moins chère que B : coût A &lt; coût B'], ['à partir de combien', 'le plus petit entier qui vérifie', 'x > 4,3 → 5']],
      check: { q: 'Forfait A : 30 € + 2 € par séance. Forfait B : 5 € par séance. À partir de combien de séances A est-il moins cher ?', a: '30 + 2x < 5x → 30 < 3x → x > 10 : à partir de 11 séances.' } },
    { h: 'Lire le résultat', p: 'Une inéquation a souvent une infinité de solutions : un intervalle. x > 5 s’écrit aussi x ∈ ]5 ; +∞[. Au TAGE MAGE, on te demande surtout la plus petite ou la plus grande valeur entière.' },
  ],
  w: { solve: 2, minint: 2, maxint: 1, pb: 4 },
  gens: {
    solve: () => {
      const a = rnd([-1, 1]) * ri(2, 7), k = nz(-8, 8), b = nz(-15, 15), c = a * k + b, s = rnd(Object.keys(FLIP)), f = a < 0 ? FLIP[s] : s;
      const ok = `x ${f} ${g(k)}`, set = new Set([ok, `x ${FLIP[f]} ${g(k)}`, `x ${f} ${g(-k)}`, `x ${f} ${dec((c + b) / a)}`, `x ${FLIP[f]} ${g(-k)}`]);
      return { q: `${lin(a, b)} ${s} ${g(c)} ⇔ ?`, t: 'qcm', c: shuf([ok, ...shuf([...set].filter(o => o !== ok)).slice(0, 3)]), v: ok, a: ok,
        x: `${g(a)}x ${s} ${g(c)} − ${par(b)} = ${g(c - b)}. On divise par ${g(a)}${a < 0 ? ', un négatif : le sens s’inverse' : ''} → x ${f} ${g(k)}.` };
    },
    minint: () => { const a = ri(2, 7), b = nz(-15, 15), c = nz(-10, 40), s = rnd(['>', '≥']), t = (c - b) / a, n = s === '>' ? Math.floor(t) + 1 : Math.ceil(t);
      return { q: `Plus petit entier x tel que ${lin(a, b)} ${s} ${g(c)} ?`, t: 'num', neg: true, v: n, a: g(n), d: [n - 1, n + 1], x: `x ${s} ${g(c - b)} ÷ ${a} ${approx(t)}. ${s === '>' ? 'Inégalité stricte' : 'Inégalité large'} : le plus petit entier est ${g(n)}.` }; },
    maxint: () => { const a = -ri(2, 6), b = nz(-15, 15), c = nz(-30, 20), s = rnd(['>', '≥']), f = FLIP[s], t = (c - b) / a, n = s === '>' ? Math.ceil(t) - 1 : Math.floor(t);
      return { q: `Plus grand entier x tel que ${lin(a, b)} ${s} ${g(c)} ?`, t: 'num', neg: true, v: n, a: g(n), d: [n + 1, -n], x: `${g(a)}x ${s} ${g(c - b)}. On divise par ${g(a)}, un négatif : x ${f} ${dec(t)}. Le plus grand entier est donc ${g(n)}.` }; },
    pb: P.pb,
  },
  mise: P.mise,
};
