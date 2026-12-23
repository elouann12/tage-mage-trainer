import { rnd, ri, g, shuf, problemSet } from '../lib.js';

const F = n => n <= 1 ? 1 : n * F(n - 1);
const A = (n, p) => F(n) / F(n - p);
const C = (n, p) => A(n, p) / F(p);
const prod = (n, p) => Array.from({ length: p }, (_, i) => n - i).join(' × ');
// Mots courants pour les anagrammes : on compte les lettres répétées.
const WORDS = ['CARTE', 'BALLE', 'RADAR', 'ANANAS', 'LETTRE', 'MAMAN', 'ELEVE', 'PAPA', 'SALLE', 'TENNIS', 'ARBRE', 'CACAO', 'POMME', 'NOTE', 'CALCUL', 'TAGE', 'MAGE', 'COLLEGE', 'BONBON', 'PIZZA', 'TOMATE', 'SOLEIL', 'POULE', 'CINEMA'];
function anag(w) { const c = {}; for (const ch of w) c[ch] = (c[ch] || 0) + 1; const rep = Object.entries(c).filter(([, k]) => k > 1); return { n: w.length, rep, v: F(w.length) / rep.reduce((s, [, k]) => s * F(k), 1) }; }

const T = [
  () => { const N = ri(5, 16), H = N * (N - 1) / 2;
    return { txt: `À une soirée, chaque invité serre une fois la main de chacun des autres. On compte ${H} poignées de main.`, def: 'Avec N le nombre d’invités :', ask: 'Combien y a-t-il d’invités ?',
      eq: `N(N − 1) ÷ 2 = ${H}`, traps: [`N(N − 1) = ${H}`, `N² = ${H}`, `N(N + 1) ÷ 2 = ${H}`], sol: N, unit: 'invités',
      steps: `N(N − 1) = ${2 * H} = ${N} × ${N - 1}, donc N = ${N}.`, why: 'Chaque invité serre N − 1 mains, et chaque poignée de main est comptée deux fois (une par personne) : on divise par 2.' }; },
  () => { const N = ri(6, 20), M = N * (N - 1);
    return { txt: `Dans un championnat aller-retour, chaque équipe reçoit une fois chacune des autres. On joue ${M} matchs.`, def: 'Avec N le nombre d’équipes :', ask: 'Combien d’équipes participent ?',
      eq: `N(N − 1) = ${M}`, traps: [`N(N − 1) ÷ 2 = ${M}`, `N − 1 = ${M}`, `2N = ${M}`], sol: N, unit: 'équipes',
      steps: `N(N − 1) = ${M} = ${N} × ${N - 1}, donc N = ${N}.`, why: 'Aller ET retour : chaque paire d’équipes joue deux fois, donc on ne divise pas par 2.' }; },
  () => { const n = ri(6, 12), p = ri(2, 4), v = C(n, p);
    return { txt: `On choisit ${p} délégués parmi ${n} élèves, tous avec le même rôle.`, def: 'Avec D le nombre de groupes possibles :', ask: 'Combien de groupes de délégués différents ?',
      eq: `D = ${prod(n, p)} ÷ ${p}!`, traps: [`D = ${prod(n, p)}`, `D = ${n}${p === 2 ? '²' : p === 3 ? '³' : '⁴'}`, `D = ${n} × ${p}`], sol: v, unit: 'groupes',
      steps: `${prod(n, p)} = ${g(A(n, p))}, ÷ ${p}! = ${F(p)} : ${g(v)} groupes.`, why: 'Même rôle pour tous : l’ordre ne compte pas, c’est une combinaison. On compte les listes ordonnées, puis on divise par les p! façons de ranger le même groupe.' }; },
  () => { const n = ri(6, 12), p = 3, v = A(n, p);
    return { txt: `Une course réunit ${n} coureurs. On note le podium : 1er, 2e et 3e.`, def: 'Avec P le nombre de podiums possibles :', ask: 'Combien de podiums différents ?',
      eq: `P = ${prod(n, p)}`, traps: [`P = ${prod(n, p)} ÷ 6`, `P = ${n}³`, `P = ${n} × 3`], sol: v, unit: 'podiums',
      steps: `${n} choix pour le 1er, ${n - 1} pour le 2e, ${n - 2} pour le 3e : ${g(v)}.`, why: 'Les places sont différentes : l’ordre compte, c’est un arrangement. On ne divise pas.' }; },
];
const P = problemSet(T);

export default {
  id: 'denombrement', tag: 'Calcul · Logique', title: 'Dénombrement : rencontres, factorielles, anagrammes',
  intro: 'Compter des poignées de main, des matchs, des podiums, des groupes et des anagrammes sans les lister, en se posant les deux bonnes questions : l’ordre compte-t-il ? Peut-on répéter ?',
  essentiel: [['Poignées de main · championnat aller', 'N(N − 1) ÷ 2'], ['Bises · championnat aller-retour', 'N(N − 1)'], ['Tournoi à élimination directe', 'N − 1 matchs'], ['Factorielle', 'n! = n × (n − 1) × … × 1 ; 5! = 120, 6! = 720'], ['Arrangement (ordre compte)', 'A(n ; p) = n × (n − 1) × … (p facteurs)'], ['Combinaison (ordre ne compte pas)', 'C(n ; p) = A(n ; p) ÷ p!'], ['Avec répétition', 'n × n × … = nᵖ (codes, plaques)'], ['Anagrammes', 'n! ÷ (répétitions de chaque lettre)!']],
  pieges: ['Poignées de main : n’oublie pas le ÷ 2 (chaque poignée est comptée deux fois).', 'Ordre qui compte (podium, code, président/trésorier) → arrangement ; simple groupe → combinaison.', 'Codes à chiffres répétables : 10³, pas 10 × 9 × 8.', 'Anagrammes : divise par la factorielle de CHAQUE lettre répétée.'],
  lesson: [
    { h: '1 · Rencontres et salutations', p: 'Le réflexe : combien de fois chaque personne agit, et chaque action est-elle comptée deux fois ?',
      rules: [['Poignées de main', 'chacun serre N − 1 mains, chaque poignée compte pour deux : N(N − 1) ÷ 2', '20 invités : 20 × 19 ÷ 2 = 190'], ['Championnat (aller seul)', 'même formule : une rencontre par paire', '10 équipes : 45 matchs'], ['Bises · aller-retour', 'chaque paire agit deux fois : N(N − 1)', '10 équipes en aller-retour : 90 matchs'], ['Élimination directe', 'chaque match élimine un joueur, un seul gagnant : N − 1', '64 joueurs : 63 matchs'], ['Deux groupes qui se saluent', 'seulement d’un groupe à l’autre : a × b', '7 joueurs contre 7 : 49 poignées']],
      tip: 'Dans l’autre sens (on te donne le nombre de poignées de main), double-le et cherche deux entiers consécutifs : 105 poignées → 210 = 15 × 14, donc 15 personnes.',
      check: { q: 'Deux équipes de même taille : chacun serre la main de tous les autres joueurs, coéquipiers compris. 66 poignées en tout. Combien de joueurs par équipe ?', a: '66 × 2 = 132 = 12 × 11 : 12 joueurs au total, donc 6 par équipe.' } },
    { h: '2 · Factorielles, arrangements, combinaisons', p: '<b>n!</b> (factorielle n) = n × (n − 1) × … × 2 × 1 : c’est le nombre de façons de ranger n objets différents. À connaître : 3! = 6, 4! = 24, 5! = 120, 6! = 720, 7! = 5 040.',
      rules: [['Ranger tout', 'n objets dans n places : n!', '5 livres sur une étagère : 120'], ['Arrangement : l’ordre compte', 'p places différentes parmi n : n × (n − 1) × … (p facteurs)', 'président, trésorier, secrétaire parmi 10 : 10 × 9 × 8 = 720'], ['Combinaison : l’ordre ne compte pas', 'on divise l’arrangement par p!', '3 délégués parmi 10 : 720 ÷ 6 = 120'], ['Avec répétition', 'chaque position a toutes les options : nᵖ', 'code à 4 chiffres : 10⁴ = 10 000'], ['Symétrie', 'C(n ; p) = C(n ; n − p)', 'choisir 8 parmi 10 = en écarter 2 : 45']],
      trap: 'Pour trancher, échange deux personnes du résultat : si ça donne une situation différente (président ↔ trésorier), l’ordre compte. Sinon (deux délégués), c’est une combinaison.',
      check: { q: 'Combien de mains de 2 cartes différentes avec un jeu de 32 cartes ?', a: 'L’ordre ne compte pas : 32 × 31 ÷ 2 = 496.' } },
    { h: '3 · Les anagrammes', p: 'Une anagramme est un mot (qui a un sens ou non) formé avec les mêmes lettres. Avec n lettres toutes différentes : <b>n!</b>. Si des lettres se répètent, échanger deux lettres identiques ne crée rien de nouveau : on divise par la factorielle de chaque répétition.',
      rules: [['Lettres toutes différentes', 'n!', 'NOTE : 4! = 24'], ['Une lettre répétée', 'n! ÷ k!', 'BALLE (L deux fois) : 120 ÷ 2 = 60'], ['Plusieurs lettres répétées', 'n! ÷ (k₁! × k₂! × …)', 'MAMAN (M ×2, A ×2) : 120 ÷ (2 × 2) = 30']],
      tip: 'Simplifie avant de multiplier : 6! ÷ (3! × 2!) = 720 ÷ 12 = 60 pour ANANAS. Écrire 6 × 5 × 4 ÷ 2 évite de calculer 720.',
      check: { q: 'Nombre d’anagrammes de RADAR ?', a: '5 lettres, R deux fois, A deux fois : 120 ÷ (2 × 2) = 30.' } },
  ],
  w: { poignees: 3, rencontres: 2, inverse: 2, fact: 2, arr: 3, comb: 3, choix: 2, code: 2, anag: 3, pb: 3 },
  gens: {
    poignees: () => { const N = ri(5, 30), k = ri(0, 2);
      if (k === 0) return { q: `${N} personnes se serrent toutes la main une fois. Combien de poignées de main ?`, t: 'num', v: N * (N - 1) / 2, a: g(N * (N - 1) / 2), d: [N * (N - 1), N * N / 2, N * (N + 1) / 2].filter(z => Number.isInteger(z) && z !== N * (N - 1) / 2), x: `Chacun serre ${N - 1} mains, chaque poignée comptée deux fois : ${N} × ${N - 1} ÷ 2 = ${g(N * (N - 1) / 2)}.` };
      if (k === 1) return { q: `${N} personnes se font toutes 2 bises (une fois chacune avec chacune). Combien de bises en tout ?`, t: 'num', v: N * (N - 1), a: g(N * (N - 1)), d: [N * (N - 1) / 2, 2 * N * (N - 1)].filter(z => Number.isInteger(z) && z !== N * (N - 1)), x: `Chaque paire échange 2 bises : 2 × ${N} × ${N - 1} ÷ 2 = ${N} × ${N - 1} = ${g(N * (N - 1))}.` };
      const a = ri(4, 15), b = ri(4, 15); return { q: `Avant un match, chacun des ${a} joueurs d’une équipe serre la main de chacun des ${b} joueurs adverses (pas de ses coéquipiers). Combien de poignées de main ?`, t: 'num', v: a * b, a: String(a * b), d: [(a + b) * (a + b - 1) / 2, a + b, a * b / 2].filter(z => Number.isInteger(z) && z !== a * b), x: `Chaque joueur de la 1re équipe serre ${b} mains : ${a} × ${b} = ${a * b}. Pas de ÷ 2 : une poignée relie toujours un joueur de chaque équipe.` }; },
    rencontres: () => { const N = ri(6, 24), k = ri(0, 2);
      if (k === 0) return { q: `Championnat de ${N} équipes : chacune rencontre une fois chacune des autres. Combien de matchs ?`, t: 'num', v: N * (N - 1) / 2, a: g(N * (N - 1) / 2), d: [N * (N - 1), N - 1].filter(z => z !== N * (N - 1) / 2), x: `${N} × ${N - 1} ÷ 2 = ${g(N * (N - 1) / 2)} (une rencontre par paire d’équipes).` };
      if (k === 1) return { q: `Championnat aller-retour de ${N} équipes. Combien de matchs ?`, t: 'num', v: N * (N - 1), a: g(N * (N - 1)), d: [N * (N - 1) / 2, N * N].filter(z => Number.isInteger(z) && z !== N * (N - 1)), x: `Chaque paire joue deux fois : ${N} × ${N - 1} = ${g(N * (N - 1))}.` };
      const M = rnd([8, 16, 32, 64, 128, 24, 40, 100]); return { q: `Un tournoi à élimination directe réunit ${M} joueurs. Combien de matchs pour désigner le vainqueur ?`, t: 'num', v: M - 1, a: String(M - 1), d: [M / 2, M, Math.log2(M)].filter(z => Number.isInteger(z) && z !== M - 1), x: `Chaque match élimine exactement un joueur, et il faut en éliminer ${M - 1} : ${M - 1} matchs.` }; },
    inverse: () => { const N = ri(5, 25);
      if (Math.random() < 0.5) { const H = N * (N - 1) / 2; return { q: `À une réunion, il y a eu ${g(H)} poignées de main (chacun a salué tous les autres une fois). Combien de personnes ?`, t: 'num', v: N, a: String(N), d: [N - 1, N + 1, Math.round(Math.sqrt(H))].filter(z => z !== N), x: `N(N − 1) = 2 × ${g(H)} = ${g(2 * H)} = ${N} × ${N - 1}. Donc ${N} personnes.` }; }
      const M = N * (N - 1); return { q: `Un championnat aller-retour compte ${g(M)} matchs. Combien d’équipes ?`, t: 'num', v: N, a: String(N), d: [N - 1, N + 1].filter(z => z !== N), x: `N(N − 1) = ${g(M)} = ${N} × ${N - 1}, donc ${N} équipes.` }; },
    fact: () => { const k = ri(0, 2);
      if (k === 0) { const n = ri(3, 7); return { q: `${n}! = ?`, t: 'num', v: F(n), a: g(F(n)), d: [F(n - 1), n * (n + 1) / 2, F(n + 1)].filter(z => z !== F(n)), x: `${prod(n, n)} = ${g(F(n))}.` }; }
      if (k === 1) { const n = ri(6, 12), m = n - ri(1, 3); return { q: `${n}! ÷ ${m}! = ?`, t: 'num', v: F(n) / F(m), a: g(F(n) / F(m)), d: [n - m, F(n - m), n * m].filter(z => z !== F(n) / F(m)), x: `Tout se simplifie jusqu’à ${m} : il reste ${prod(n, n - m)} = ${g(F(n) / F(m))}.` }; }
      const n = ri(3, 7); return { q: `De combien de façons peut-on ranger ${n} livres différents sur une étagère ?`, t: 'num', v: F(n), a: g(F(n)), d: [n * n, n * (n - 1), F(n - 1)].filter(z => z !== F(n)), x: `${n} choix pour la 1re place, ${n - 1} pour la 2e… : ${n}! = ${g(F(n))}.` }; },
    arr: () => { const n = ri(5, 12), p = ri(2, 4), v = A(n, p), roles = ['un président', 'un trésorier', 'un secrétaire', 'un porte-parole'].slice(0, p);
      if (Math.random() < 0.5) return { q: `Parmi ${n} membres d’une association, on élit ${roles.join(', ').replace(/, ([^,]*)$/, ' et $1')}. Combien de bureaux possibles ?`, t: 'num', v, a: g(v), d: [C(n, p), n ** p, n * p].filter(z => z !== v), x: `Les postes sont différents : l’ordre compte. ${prod(n, p)} = ${g(v)}.` };
      return { q: `${n} chevaux au départ d’une course. Combien de tiercés dans l’ordre (les 3 premiers, dans l’ordre d’arrivée) ?`, t: 'num', v: A(n, 3), a: g(A(n, 3)), d: [C(n, 3), n ** 3].filter(z => z !== A(n, 3)), x: `L’ordre compte : ${prod(n, 3)} = ${g(A(n, 3))}.` }; },
    comb: () => { const n = ri(5, 14), p = ri(2, 4), v = C(n, p), it = rnd([['délégués parmi', 'élèves'], ['cartes parmi', 'cartes différentes'], ['garnitures parmi', 'garnitures'], ['joueurs parmi', 'joueurs pour former une équipe']]);
      return { q: `Combien de façons de choisir ${p} ${it[0]} ${n} ${it[1]} (l’ordre ne compte pas) ?`, t: 'num', v, a: g(v), d: [A(n, p), n * p, C(n, p + 1)].filter(z => z !== v), x: `Arrangements : ${prod(n, p)} = ${g(A(n, p))}. L’ordre ne compte pas : ÷ ${p}! = ${F(p)}, soit ${g(v)}.` }; },
    choix: () => { const P = [['Élire un président et un vice-président parmi 12 personnes', 'Arrangement (l’ordre compte)', 'Les deux postes sont différents : échanger les deux élus donne un autre bureau.'], ['Choisir 3 délégués de classe parmi 25 élèves', 'Combinaison (l’ordre ne compte pas)', 'Les trois délégués ont le même rôle : le groupe compte, pas l’ordre.'], ['Composer un code de carte bancaire à 4 chiffres', 'Avec répétition (nᵖ)', 'Un chiffre peut revenir : 10 options à chaque position.'], ['Ranger 6 personnes dans une file d’attente', 'Permutation (n!)', 'On place tout le monde, l’ordre compte : 6!.'], ['Tirer une main de 5 cartes', 'Combinaison (l’ordre ne compte pas)', 'Une main est un ensemble : l’ordre dans lequel on reçoit les cartes ne change rien.'], ['Le podium (or, argent, bronze) d’une finale de 8 athlètes', 'Arrangement (l’ordre compte)', 'Les trois médailles sont différentes.'], ['Une plaque de 3 lettres', 'Avec répétition (nᵖ)', 'Une lettre peut se répéter : 26³.'], ['Les mots formés avec les lettres de BALLE', 'Anagrammes (n! ÷ répétitions)', 'On range toutes les lettres, dont deux L identiques.']], [q, ok, why] = rnd(P);
      return { q: `Quel outil ? ${q}.`, t: 'qcm', c: shuf(['Arrangement (l’ordre compte)', 'Combinaison (l’ordre ne compte pas)', 'Avec répétition (nᵖ)', ok.startsWith('Perm') || ok.startsWith('Anag') ? ok : 'Permutation (n!)']), v: ok, a: ok, x: why }; },
    code: () => { const k = ri(0, 2);
      if (k === 0) { const p = ri(3, 5); return { q: `Combien de codes à ${p} chiffres (de 0 à 9, répétitions permises) ?`, t: 'num', v: 10 ** p, a: g(10 ** p), d: [A(10, p), 10 * p, 9 ** p].filter(z => z !== 10 ** p), x: `10 choix par position : 10${'⁰¹²³⁴⁵'[p]} = ${g(10 ** p)}.` }; }
      if (k === 1) { const p = 3; return { q: `Combien de codes à ${p} chiffres tous différents (de 0 à 9) ?`, t: 'num', v: A(10, p), a: g(A(10, p)), d: [10 ** p, C(10, p)].filter(z => z !== A(10, p)), x: `Chiffres différents et l’ordre compte : 10 × 9 × 8 = ${A(10, p)}.` }; }
      const L = ri(2, 3), D = ri(2, 3), v = 26 ** L * 10 ** D; return { q: `Combien de plaques formées de ${L} lettres (26 possibles) suivies de ${D} chiffres, répétitions permises ?`, t: 'num', v, a: g(v), d: [26 * L * 10 * D, A(26, L) * A(10, D)].filter(z => z !== v), x: `26${L === 2 ? '²' : '³'} × 10${D === 2 ? '²' : '³'} = ${g(26 ** L)} × ${g(10 ** D)} = ${g(v)}.` }; },
    anag: () => { const w = rnd(WORDS), { n, rep, v } = anag(w);
      return { q: `Nombre d’anagrammes du mot ${w} ?`, t: 'num', v, a: g(v), d: [F(n), v * 2, v / 2].filter(z => Number.isInteger(z) && z !== v), x: rep.length ? `${n} lettres, dont ${rep.map(([l, k]) => `${l} ×${k}`).join(', ')} : ${n}! ÷ (${rep.map(([, k]) => k + '!').join(' × ')}) = ${g(F(n))} ÷ ${rep.reduce((s, [, k]) => s * F(k), 1)} = ${g(v)}.` : `${n} lettres toutes différentes : ${n}! = ${g(v)}.` }; },
    pb: P.pb,
  },
  mise: P.mise,
  intrus: () => { const n = ri(6, 12), p = ri(2, 3), v = C(n, p), good = [...new Set([`C(${n} ; ${p})`, `C(${n} ; ${n - p})`, `${prod(n, p)} ÷ ${p}!`, `${g(v)}`])], bads = [[`A(${n} ; ${p})`, A(n, p)], [`C(${n} ; ${p + 1})`, C(n, p + 1)], [`${n}${p === 2 ? '²' : '³'} ÷ ${p}!`, n ** p / F(p)]].filter(([, x]) => x !== v), [bad, bv] = rnd(bads), g3 = shuf(good).slice(0, 3);
    return { q: `Trois de ces expressions ont la même valeur. Laquelle est l’intrus ?`, t: 'qcm', c: shuf([...g3, bad]), v: bad, a: bad, x: `${bad} = ${g(+bv.toFixed(2))}, alors que les autres valent ${g(v)} (choisir ${p} parmi ${n} = en écarter ${n - p}).` }; },
};
