import { rnd, ri, g, fr, shuf, red, problemSet } from '../lib.js';

const sum = l => l.reduce((s, x) => s + x, 0);
const half = x => Number.isInteger(x * 2);
const GR = [['les garçons', 'les filles', 'élèves', 'ont', 'de moyenne', 0], ['les femmes', 'les hommes', 'salariés', 'mesurent', 'cm en moyenne', 158], ['les nouveaux clients', 'les clients fidèles', 'clients', 'dépensent', '€ en moyenne', 20]];

const T = [
  () => { let n, m, M, x; do { n = ri(3, 6); m = ri(9, 14); M = m + rnd([0.5, 1, 1.5, 2]); x = M * (n + 1) - m * n; } while (!half(x) || x > 20 || x < 0);
    return { txt: `Après ${n} contrôles, ta moyenne est de ${g(m)}/20. Tu veux ${fr(M)} de moyenne après le ${n + 1}e.`, def: 'Avec x la note à obtenir :', ask: `Quelle note dois-tu avoir au ${n + 1}e contrôle ?`,
      eq: `(${n} × ${g(m)} + x) ÷ ${n + 1} = ${fr(M)}`, traps: [`(${g(m)} + x) ÷ 2 = ${fr(M)}`, `(${n} × ${g(m)} + x) ÷ ${n} = ${fr(M)}`, `${g(m)} + x ÷ ${n + 1} = ${fr(M)}`], sol: x, unit: '',
      steps: `Total voulu : ${fr(M)} × ${n + 1} = ${fr(M * (n + 1))}. Total actuel : ${n} × ${g(m)} = ${n * m}. x = ${fr(M * (n + 1))} − ${n * m} = ${fr(x)}.`, why: 'Pour une moyenne, raisonne en totaux : somme = moyenne × nombre de notes.' }; },
  () => { let n1, n2, m1, m2, N, M; do { n1 = ri(2, 30); n2 = ri(2, 30); m1 = ri(5, 15); m2 = m1 + ri(2, 8); N = n1 + n2; M = (n1 * m1 + n2 * m2) / N; } while (!Number.isInteger(M) || N > 50);
    return { txt: `Dans une classe de ${N} élèves, les garçons ont ${m1} de moyenne, les filles ${m2}, et la classe ${M}.`, def: 'Avec x le nombre de garçons :', ask: 'Combien y a-t-il de garçons ?',
      eq: `${m1}x + ${m2}(${N} − x) = ${M} × ${N}`, traps: [`${m1}x + ${m2}x = ${M} × ${N}`, `(${m1} + ${m2}) ÷ 2 = ${M}`, `${m2}x + ${m1}(${N} − x) = ${M} × ${N}`], sol: n1, unit: '',
      steps: `${m1}x + ${g(m2 * N)} − ${m2}x = ${g(M * N)}, donc ${m2 - m1}x = ${g(m2 * N - M * N)} et x = ${n1}. Barycentre : part des garçons = (${m2} − ${M}) ÷ (${m2} − ${m1}) = ${n1}/${N}.`, why: 'Chaque groupe apporte (effectif × moyenne) au total de la classe.' }; },
  () => { let m, h, P, m2, h2, x; do { m = ri(2, 8); h = ri(2, 10); P = m * h * ri(5, 30); m2 = ri(2, 12); h2 = ri(2, 12); x = P * m2 * h2 / (m * h); } while (!Number.isInteger(x) || m2 === m && h2 === h);
    return { txt: `${m} machines produisent ${g(P)} pièces en ${h} heures.`, def: `Avec x le nombre de pièces produites par ${m2} machines en ${h2} heures :`, ask: `Combien de pièces produisent ${m2} machines en ${h2} heures ?`,
      eq: `x = ${g(P)} × (${m2}/${m}) × (${h2}/${h})`, traps: [`x = ${g(P)} × (${m}/${m2}) × (${h}/${h2})`, `x = ${g(P)} × (${m2}/${m}) × (${h}/${h2})`, `x = ${g(P)} × (${m2} + ${h2}) ÷ (${m} + ${h})`], sol: x, unit: 'pièces',
      steps: `Une machine en 1 h : ${g(P)} ÷ (${m} × ${h}) = ${g(P / (m * h))} pièces. × ${m2} × ${h2} = ${g(x)}.`, why: 'La production est proportionnelle au nombre de machines ET au temps : on applique les deux rapports.' }; },
];
const P = problemSet(T);

export default {
  id: 'rapports', short: 'R', label: 'Rapports', tag: 'Calcul · Conditions minimales', title: 'Moyennes, barycentres, proportionnalités multiples',
  intro: 'Raisonner en totaux pour les moyennes, trouver la part de deux groupes à partir de leurs moyennes, et enchaîner plusieurs proportionnalités à la fois.',
  essentiel: [['Moyenne', 'somme ÷ effectif, donc somme = moyenne × effectif'], ['Moyenne pondérée', 'Σ(valeur × coefficient) ÷ Σ coefficients'], ['Barycentre', 'part du groupe A = (M − m_B) ÷ (m_A − m_B)'], ['Repère', 'le groupe le plus proche de la moyenne générale est le plus nombreux'], ['Proportionnalité multiple', 'résultat = départ × (rapport du facteur 1) × (rapport du facteur 2)…']],
  pieges: ['La moyenne de deux moyennes n’est la moyenne générale que si les groupes ont le même effectif.', 'Facteur inverse (ouvriers ↔ jours pour un même travail) : le rapport s’inverse.'],
  lesson: [
    { h: '1 · Les moyennes', p: 'La <b>moyenne</b> = somme des valeurs ÷ nombre de valeurs. Le réflexe qui débloque presque tout : passer par le <b>total</b>, car <b>total = moyenne × effectif</b>.',
      rules: [['Note manquante', 'total voulu − total actuel', '12 de moyenne sur 4 notes, 13 voulu sur 5 : 65 − 48 = 17'], ['Pondérée', 'Σ(note × coef) ÷ Σ coef', '14 (coef 3) et 8 (coef 1) : 50 ÷ 4 = 12,5'], ['Ajout d’un élément', '(ancien total + nouveau) ÷ (effectif + 1)', '10 personnes de 30 ans + 1 de 52 : 352 ÷ 11 = 32']],
      tip: 'Moyenne rapide : choisis une valeur de référence et fais la moyenne des écarts. 47, 52, 50, 55 autour de 50 : (−3 + 2 + 0 + 5) ÷ 4 = 1, donc 51.',
      check: { q: 'Moyenne de 15, 18, 12, 19 et 16 ?', a: 'Autour de 16 : (−1 + 2 − 4 + 3 + 0) ÷ 5 = 0, donc 16.' } },
    { h: '2 · Les barycentres', p: 'Deux groupes de moyennes différentes forment une moyenne générale <b>entre les deux</b>, plus proche du groupe le plus nombreux. Place les trois nombres sur une ligne : les distances te donnent la répartition.',
      rules: [['Part d’un groupe', '(M − m_mini) ÷ (m_maxi − m_mini) donne la part du groupe de moyenne maxi', 'filles 15, garçons 10, classe 12 : (12 − 10) ÷ 5 = 2/5 de filles'], ['Rapport des effectifs', 'n_A ÷ n_B = distance de B à M ÷ distance de A à M', '3 fois plus près de A que de B → 3 fois plus de A'], ['Moyenne générale', '(n_A × m_A + n_B × m_B) ÷ (n_A + n_B)', '3 hommes à 180 pour 1 femme à 164 : 176']],
      trap: 'Pour savoir à quel groupe correspond la fraction obtenue : si elle dépasse 1/2, c’est le groupe le plus proche de la moyenne générale.',
      check: { q: 'Sur 24 matchs, une équipe marque 3 buts par match en moyenne : 1 but par match sous la pluie, 4 sinon. Combien de matchs sous la pluie ?', a: 'Part des matchs sans pluie (moyenne la plus haute) : (3 − 1) ÷ (4 − 1) = 2/3, soit 16 matchs. Donc 8 sous la pluie.' } },
    { h: '3 · Les proportionnalités multiples', p: 'Quand un résultat dépend de <b>plusieurs facteurs à la fois</b> (machines, heures, jours…), on applique les rapports <b>un par un</b> : chaque facteur qui augmente fait augmenter le résultat dans la même proportion.',
      rules: [['Facteurs directs', 'multiplie par (nouveau ÷ ancien) pour chacun', '4 machines en 5 h : 200 pièces. 6 machines en 3 h : 200 × 6/4 × 3/5 = 180'], ['Par unité', 'ramène à 1 machine pendant 1 h, puis multiplie', '200 ÷ (4 × 5) = 10 pièces par machine-heure'], ['Facteur inverse', 'pour un même travail, plus de monde = moins de temps : le rapport s’inverse', '6 ouvriers, 8 h/jour, 10 jours ; 8 ouvriers à 6 h/jour : 10 × 6/8 × 8/6 = 10 jours']],
      trap: 'Avant de poser chaque rapport, demande-toi si ce facteur fait monter ou baisser le résultat. S’il le fait baisser, mets l’ancienne valeur au numérateur.' },
  ],
  w: { moy: 2, manque: 3, pond: 2, ajout: 2, fusion: 2, bary: 3, ratio: 2, mult: 3, inv: 2, pb: 3 },
  gens: {
    moy: () => { let l, c = ri(12, 75); do { l = Array.from({ length: ri(3, 5) }, () => c + ri(-8, 8)); l.push(c * (l.length + 1) - sum(l)); } while (Math.abs(l[l.length - 1] - c) > 9); l = shuf(l); const m = sum(l) / l.length;
      return { q: `Moyenne de ${l.join(' ; ')} ?`, t: 'num', v: m, a: g(m), d: [m + 1, m - 1, sum(l) / (l.length - 1)].filter(Number.isInteger), x: `Somme ${sum(l)}, ÷ ${l.length} = ${g(m)}. Astuce : fais la moyenne des écarts à ${m} (${l.map(x => (x >= m ? '+' : '−') + Math.abs(x - m)).join(' ; ')} : total 0).` }; },
    manque: () => { let n, m, M, x; do { n = ri(3, 8); m = ri(8, 15); M = m + rnd([-1, 0.5, 1, 1.5, 2]); x = M * (n + 1) - m * n; } while (!half(x) || x > 20 || x < 0);
      return { q: `Après ${n} notes, ta moyenne est ${g(m)}/20. Quelle note au ${n + 1}e devoir pour avoir ${fr(M)} de moyenne ?`, t: 'num', v: x, a: fr(x), s: fr(x), d: [2 * M - m, M + (M - m)].filter(z => z !== x), x: `Total voulu : ${fr(M)} × ${n + 1} = ${fr(M * (n + 1))}. Total actuel : ${n} × ${g(m)} = ${n * m}. Il faut ${fr(x)}.` }; },
    pond: () => { let ns, cs, M; do { ns = [ri(6, 19), ri(6, 19), ri(4, 19)]; cs = [ri(1, 5), ri(1, 5), ri(1, 4)]; M = sum(ns.map((n, i) => n * cs[i])) / sum(cs); } while (!half(M));
      return { q: `Notes ${ns.map((n, i) => `${n} (coef ${cs[i]})`).join(', ')}. Moyenne pondérée ?`, t: 'num', v: M, a: fr(M), s: fr(M), d: [+(sum(ns) / 3).toFixed(1)].filter(z => z !== M), x: `(${ns.map((n, i) => `${n} × ${cs[i]}`).join(' + ')}) ÷ ${sum(cs)} = ${sum(ns.map((n, i) => n * cs[i]))} ÷ ${sum(cs)} = ${fr(M)}.` }; },
    ajout: () => { let n, m, v, M; do { n = ri(4, 19); m = ri(20, 45); v = ri(10, 80); M = (n * m + v) / (n + 1); } while (!Number.isInteger(M) || M === m);
      return { q: `Un groupe de ${n} personnes a ${m} ans de moyenne. Une personne de ${v} ans le rejoint. Nouvelle moyenne ?`, t: 'num', v: M, a: M + ' ans', s: String(M), d: [(m + v) / 2, m + (v > m ? 1 : -1)].filter(z => Number.isInteger(z) && z !== M), x: `Total : ${n} × ${m} = ${n * m}, + ${v} = ${n * m + v}. ÷ ${n + 1} = ${M} ans.` }; },
    fusion: () => { let n1, n2, m1, m2, M; do { n1 = ri(2, 20); n2 = ri(2, 20); m1 = ri(6, 16); m2 = ri(6, 18); M = (n1 * m1 + n2 * m2) / (n1 + n2); } while (n1 === n2 || m1 === m2 || !half(M));
      return { q: `Groupe A : ${n1} élèves, ${m1} de moyenne. Groupe B : ${n2} élèves, ${m2} de moyenne. Moyenne des deux groupes réunis ?`, t: 'num', v: M, a: fr(M), s: fr(M), d: [(m1 + m2) / 2].filter(z => z !== M), x: `(${n1} × ${m1} + ${n2} × ${m2}) ÷ ${n1 + n2} = ${n1 * m1 + n2 * m2} ÷ ${n1 + n2} = ${fr(M)}. Pas ${fr((m1 + m2) / 2)} : les groupes n’ont pas le même effectif.` }; },
    bary: () => { let n1, n2, m1, m2, N, M; do { n1 = ri(2, 40); n2 = ri(2, 40); m1 = ri(3, 9); m2 = m1 + ri(2, 9); N = n1 + n2; M = (n1 * m1 + n2 * m2) / N; } while (!Number.isInteger(M) || n1 === n2 || N > 60);
      const [A, B, pop, verb, unit, o] = rnd(GR), [p, q] = red(M - m1, m2 - m1), a1 = m1 + o, a2 = m2 + o, aM = M + o;
      return { q: `Sur ${N} ${pop}, ${A} ${verb} ${a1} ${unit}, ${B} ${a2}, et l’ensemble ${aM}. Combien y a-t-il ${A.replace(/^les /, 'de ').replace(/^de ([aeiouyé])/, 'd’$1')} ?`, t: 'num', v: n1, a: String(n1), d: [n2, Math.round(N / 2)].filter(z => z !== n1),
        x: `Part ${B.replace(/^les /, 'des ')} (moyenne la plus haute) : (${aM} − ${a1}) ÷ (${a2} − ${a1}) = ${p}/${q}, soit ${n2} sur ${N}. Il reste ${N} − ${n2} = ${n1} pour ${A}.` }; },
    ratio: () => { let a, b, m1, m2, M; do { a = ri(1, 5); b = ri(1, 5); m1 = 5 * ri(31, 33); m2 = m1 + 2 * ri(3, 8); M = (a * m1 + b * m2) / (a + b); } while (a === b || !Number.isInteger(M) || red(a, b)[0] !== a);
      const ok = `${a} pour ${b}`, c = shuf([...new Set([[b, a], [1, 1], [a + 1, b], [a, b + 1], [a + 2, b], [a, b + 2]].filter(([p, q]) => red(p, q)[0] === p).map(([p, q]) => `${p} pour ${q}`))].filter(z => z !== ok)).slice(0, 3);
      return { q: `Dans une entreprise, les femmes mesurent ${m1} cm en moyenne, les hommes ${m2} cm, et l’ensemble ${M} cm. Rapport femmes pour hommes ?`, t: 'qcm', c: shuf([ok, ...c]), v: ok, a: ok,
        x: `Distance des femmes à la moyenne : ${M - m1} ; des hommes : ${m2 - M}. Le groupe le plus proche est le plus nombreux : femmes ÷ hommes = ${m2 - M} ÷ ${M - m1}, soit ${a} pour ${b}.` }; },
    mult: () => { let m, h, P, m2, h2, x; do { m = ri(2, 8); h = ri(2, 10); P = m * h * ri(3, 25); m2 = ri(2, 12); h2 = ri(2, 12); x = P * m2 * h2 / (m * h); } while (!Number.isInteger(x) || m2 === m || h2 === h);
      const o = rnd([['imprimantes', 'pages', 'minutes'], ['machines', 'pièces', 'heures'], ['robots', 'colis', 'heures']]);
      return { q: `${m} ${o[0]} produisent ${g(P)} ${o[1]} en ${h} ${o[2]}. Combien de ${o[1]} pour ${m2} ${o[0]} en ${h2} ${o[2]} ?`, t: 'num', v: x, a: g(x), d: [Math.round(P * m / m2 * h / h2), Math.round(P * m2 / m)].filter(z => z !== x),
        x: `Par ${o[0].slice(0, -1)} et par ${o[2].slice(0, -1)} : ${g(P)} ÷ (${m} × ${h}) = ${g(P / (m * h))}. × ${m2} × ${h2} = ${g(x)}.` }; },
    inv: () => { let w, hj, d, w2, h2, x; do { w = ri(2, 12); hj = rnd([4, 5, 6, 7, 8, 10]); d = ri(3, 20); w2 = ri(2, 15); h2 = rnd([4, 5, 6, 7, 8, 9, 10]); x = w * hj * d / (w2 * h2); } while (!Number.isInteger(x) || w2 === w);
      return { q: `${w} ouvriers travaillant ${hj} h par jour finissent un chantier en ${d} jours. En combien de jours ${w2} ouvriers travaillant ${h2} h par jour le finissent-ils ?`, t: 'num', v: x, a: x + ' jours', s: String(x), d: [+(d * w2 * h2 / (w * hj)).toFixed(1)].filter(z => z !== x),
        x: `Travail total : ${w} × ${hj} × ${d} = ${w * hj * d} heures-ouvrier. Par jour, la nouvelle équipe fait ${w2} × ${h2} = ${w2 * h2} h. ${w * hj * d} ÷ ${w2 * h2} = ${x} jours.` }; },
    pb: P.pb,
  },
  mise: P.mise,
  intrus: () => { const m = ri(8, 16), mk = () => { let l; do { l = [ri(m - 6, m + 6), ri(m - 6, m + 6), ri(m - 6, m + 6)]; l.push(4 * m - sum(l)); } while (l[3] < 0 || l[3] > 20); return l.join(' ; '); };
    const good = new Set(); while (good.size < 3) good.add(mk()); let bad, bl; do { bl = mk().split(' ; ').map(Number); bl[ri(0, 3)] += rnd([-2, -1, 1, 2]); bad = bl.join(' ; '); } while (good.has(bad) || bl.some(x => x < 0));
    return { q: `Trois de ces séries ont ${m} de moyenne. Laquelle est l’intrus ?`, t: 'qcm', c: shuf([...good, bad]), v: bad, a: bad, x: `${bad} : somme ${sum(bl)}, moyenne ${fr(sum(bl) / 4)}. Les autres font ${4 * m} au total, soit ${m} de moyenne.` }; },
};
