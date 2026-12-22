import { rnd, ri, g, fr, shuf, problemSet } from '../lib.js';

// Paires (T1, T2) dont le temps commun T1 × T2 ÷ (T1 + T2) tombe juste (ou à la demi-unité).
const TOG = []; for (let a = 2; a <= 60; a++) for (let b = a; b <= 90; b++) { const t = a * b / (a + b); if (Number.isInteger(t * 2) && a !== b) TOG.push([a, b, t]); }
// Paires (remplir en a, vider en b > a) dont le temps net a × b ÷ (b − a) tombe juste.
const NET = []; for (let a = 2; a <= 40; a++) for (let b = a + 1; b <= 80; b++) { const t = a * b / (b - a); if (Number.isInteger(t) && t <= 240) NET.push([a, b, t]); }
const ut = () => rnd([['min', 'minutes'], ['h', 'heures']]);
const de = w => (/^[aeiouyéh]/.test(w) ? 'd’' : 'de ') + w;   // « d’heures », « de minutes »
const pl = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const W = ['ouvriers', 'peintres', 'maçons', 'machines', 'imprimantes'];

const T = [
  () => { const [a, b, t] = rnd(TOG.filter(p => Number.isInteger(p[2]))), [u, U] = ut();
    return { txt: `Un premier robinet remplit une baignoire en ${a} ${U}, un second en ${b} ${U}.`, def: `Avec T le temps (en ${U}) pour la remplir avec les deux ouverts :`, ask: `Combien ${de(U)} avec les deux robinets ouverts ?`,
      eq: `1/T = 1/${a} + 1/${b}`, traps: [`T = ${a} + ${b}`, `T = (${a} + ${b}) ÷ 2`, `1/T = 1/${a} − 1/${b}`], sol: t, unit: u,
      steps: `T = ${a} × ${b} ÷ (${a} + ${b}) = ${g(a * b)} ÷ ${a + b} = ${g(t)} ${u}.`, why: 'Ce sont les rythmes (la part de baignoire remplie par minute) qui s’additionnent, pas les temps.' }; },
  () => { const [a, b, t] = rnd(NET), [u, U] = ut();
    return { txt: `Un robinet remplit une cuve en ${a} ${U}. Une vanne, ouverte en même temps, la viderait seule en ${b} ${U}.`, def: `Avec T le temps (en ${U}) pour remplir la cuve vide :`, ask: `En combien ${de(U)} la cuve est-elle pleine ?`,
      eq: `1/T = 1/${a} − 1/${b}`, traps: [`1/T = 1/${a} + 1/${b}`, `T = ${b} − ${a}`, `1/T = 1/${b} − 1/${a}`], sol: t, unit: u,
      steps: `T = ${a} × ${b} ÷ (${b} − ${a}) = ${g(a * b)} ÷ ${b - a} = ${g(t)} ${u}.`, why: 'La vanne travaille contre le robinet : on soustrait son rythme.' }; },
  () => { let w, d, w2, x; do { w = ri(2, 12); d = ri(3, 20); w2 = ri(2, 15); x = w * d / w2; } while (w2 === w || !Number.isInteger(x) || x < 2);
    const o = rnd(W);
    return { txt: `${w} ${o} terminent un chantier en ${d} jours.`, def: `Avec x le nombre de jours pour ${w2} ${o} au même rythme :`, ask: `Combien de jours faut-il à ${w2} ${o} ?`,
      eq: `${w} × ${d} = ${w2} × x`, traps: [`${w} × x = ${w2} × ${d}`, `${w} ÷ ${d} = ${w2} ÷ x`, `x = ${d} + ${w2} − ${w}`], sol: x, unit: 'jours',
      steps: `${w} × ${d} = ${w * d} jours-${o.slice(0, -1)}. x = ${w * d} ÷ ${w2} = ${x} jours.`, why: 'Le travail total (personnes × jours) est fixe : plus on est nombreux, moins c’est long. C’est une proportionnalité inverse.' }; },
  () => { let w, d, k, m, x; do { w = ri(3, 12); d = ri(6, 20); k = ri(1, d - 2); m = ri(1, 8); x = w * (d - k) / (w + m); } while (!Number.isInteger(x) || x < 2);
    return { txt: `${w} ouvriers devaient finir un travail en ${d} jours. Au bout de ${pl(k, 'jour')}, ${pl(m, 'ouvrier')} de plus ${m > 1 ? 'les rejoignent' : 'les rejoint'}.`, def: 'Avec x le nombre de jours restants :', ask: 'Combien de jours faut-il encore pour finir ?',
      eq: `${w} × ${d - k} = ${w + m} × x`, traps: [`${w} × ${d} = ${w + m} × x`, `${w + m} × ${d - k} = ${w} × x`, `${w} × ${d} = ${m} × x`], sol: x, unit: 'jours',
      steps: `Il reste ${w} × ${d - k} = ${w * (d - k)} jours-ouvrier de travail, partagés entre ${w + m} ouvriers : x = ${x} jours.`, why: 'On calcule le travail qui reste (ce que les premiers ouvriers auraient encore fait), puis on le partage entre la nouvelle équipe.' }; },
];
const P = problemSet(T);

export default {
  id: 'productivite', short: 'Pr', label: 'Productivité', tag: 'Calcul · Conditions minimales', title: 'Productivité : temps de travail et jour-homme',
  intro: 'Plusieurs personnes ou machines travaillent ensemble : on additionne des rythmes, jamais des durées. Et le travail total, en jours-homme, reste fixe.',
  essentiel: [['Travailler ensemble', '1/T = 1/T₁ + 1/T₂ + …'], ['À deux', 'T = T₁ × T₂ ÷ (T₁ + T₂) : 3 h et 6 h → 2 h'], ['L’un remplit, l’autre vide', '1/T = 1/T_remplir − 1/T_vider'], ['Jour-homme', 'travail = personnes × durée, constant : 6 ouvriers × 10 jours = 60 jours-homme'], ['Renfort en cours de route', 'calcule le travail restant, puis divise par la nouvelle équipe']],
  pieges: ['Ensemble, on va toujours plus vite que le plus rapide seul : le résultat doit être plus petit que le plus petit des temps.', 'Plus d’ouvriers, moins de jours : ce n’est pas un produit en croix direct.'],
  lesson: [
    { h: '1 · Partage du temps de travail', p: 'Si quelqu’un met <b>T heures</b> pour faire un travail, il en fait <b>1/T par heure</b> : c’est son rythme. À plusieurs, les rythmes s’additionnent : <b>1/T = 1/T₁ + 1/T₂ + …</b>',
      rules: [['Deux personnes', 'T = T₁ × T₂ ÷ (T₁ + T₂)', '4 h et 12 h : 48 ÷ 16 = 3 h'], ['Trois ou plus', 'additionne les fractions', '2 h, 3 h et 6 h : 1/2 + 1/3 + 1/6 = 1, donc 1 h'], ['Identiques', 'n personnes qui mettent chacune T : T ÷ n', '3 robots de 9 h chacun : 3 h'], ['Remplir et vider', '1/T = 1/T_remplir − 1/T_vider', 'remplit en 6 min, vide en 10 : 60 ÷ 4 = 15 min'], ['Retrouver un temps', '1/T₂ = 1/T − 1/T₁', 'ensemble 4 h, A seul 6 h : 1/4 − 1/6 = 1/12, donc 12 h']],
      trap: 'Le temps commun est toujours plus court que celui du plus rapide. Si ton résultat dépasse le plus petit temps, tu as additionné les temps au lieu des rythmes.',
      check: { q: 'Un robinet remplit un bac en 20 min, un autre en 30 min. Ensemble ?', a: '20 × 30 ÷ 50 = 12 min.' } },
    { h: '2 · Le jour-homme', p: 'Un <b>jour-homme</b> (ou heure-machine), c’est le travail d’une personne pendant un jour. Un chantier représente une quantité fixe de jours-homme : <b>personnes × jours = constante</b>.',
      rules: [['Changer l’équipe', 'jours = jours-homme ÷ personnes', '6 ouvriers en 10 jours = 60 jours-homme ; 15 ouvriers : 4 jours'], ['Renfort en cours', 'travail restant ÷ nouvelle équipe', '4 ouvriers pour 12 jours ; après 3 jours, 2 arrivent : 4 × 9 = 36, 36 ÷ 6 = 6 jours'], ['Départs', 'même méthode, avec moins de monde', '8 ouvriers pour 9 jours ; après 3 jours, 2 partent : 8 × 6 = 48, 48 ÷ 6 = 8 jours']],
      tip: 'Repère le sens : plus de monde, moins de jours. Les grandeurs sont inversement proportionnelles, c’est leur produit qui ne bouge pas.',
      check: { q: '9 peintres repeignent une école en 8 jours. Combien de peintres pour finir en 6 jours ?', a: '9 × 8 = 72 jours-peintre ; 72 ÷ 6 = 12 peintres.' } },
  ],
  w: { deux: 3, trois: 2, vider: 2, retrouve: 2, jh: 3, renfort: 2, pb: 3 },
  gens: {
    deux: () => { const [a, b, t] = rnd(TOG), [u, U] = ut(), o = rnd([['Lina', 'Hugo', 'peindre la clôture'], ['une machine A', 'une machine B', 'produire la commande'], ['le robinet 1', 'le robinet 2', 'remplir la cuve']]);
      return { q: `Seul, ${o[0]} met ${a} ${u} pour ${o[2]} ; ${o[1]} met ${b} ${u}. Ensemble, combien ${de(U)} ?`, t: 'num', v: t, a: `${fr(t)} ${u}`, s: fr(t), d: [(a + b) / 2, a + b, b - a].filter(z => z > 0 && z !== t), x: `T = ${a} × ${b} ÷ (${a} + ${b}) = ${g(a * b)} ÷ ${a + b} = ${fr(t)} ${u}. Plus court que ${a} ${u}, c’est cohérent.` }; },
    trois: () => { let L, ts, t; do { L = rnd([12, 24, 30, 36, 60]); const dv = []; for (let i = 2; i < L; i++) if (L % i === 0) dv.push(i); ts = shuf(dv).slice(0, 3).sort((p, q) => p - q); t = L / ts.reduce((s, x) => s + L / x, 0); } while (!Number.isInteger(t * 2));
      return { q: `Trois robinets remplissent seuls une cuve en ${ts.join(', ')} heures. Tous ensemble, combien d’heures ?`, t: 'num', v: t, a: fr(t) + ' h', s: fr(t), d: [ts.reduce((s, x) => s + x, 0) / 3, ts[0] / 3].map(z => +z.toFixed(1)).filter(z => z !== t),
        x: `En 1 h : ${ts.map(x => '1/' + x).join(' + ')} = ${ts.map(x => L / x).join(' + ')} sur ${L} = ${ts.reduce((s, x) => s + L / x, 0)}/${L} de cuve. T = ${L} ÷ ${ts.reduce((s, x) => s + L / x, 0)} = ${fr(t)} h.` }; },
    vider: () => { const [a, b, t] = rnd(NET), [u, U] = ut();
      return { q: `Un robinet remplit un bassin en ${a} ${u}. Une vidange, ouverte en même temps, le vide en ${b} ${u}. Combien ${de(U)} pour remplir le bassin ?`, t: 'num', v: t, a: `${g(t)} ${u}`, s: g(t), d: [+(a * b / (a + b)).toFixed(1), b - a], x: `On soustrait les rythmes : 1/${a} − 1/${b} = ${b - a}/${a * b}. T = ${g(a * b)} ÷ ${b - a} = ${g(t)} ${u}.` }; },
    retrouve: () => { const [a, b, t] = rnd(TOG.filter(p => Number.isInteger(p[2]))), [u, U] = ut();
      return { q: `À deux, Léo et Sam finissent un travail en ${g(t)} ${u}. Léo seul mettrait ${a} ${u}. Combien ${de(U)} pour Sam seul ?`, t: 'num', v: b, a: `${b} ${u}`, s: String(b), d: [a - t, a + t, 2 * t], x: `1/Sam = 1/${g(t)} − 1/${a} = ${a - t}/${g(a * t)}. Sam = ${g(a * t)} ÷ ${a - t} = ${b} ${u}.` }; },
    jh: () => { let w, d, w2, x; do { w = ri(2, 15); d = ri(2, 24); w2 = ri(2, 20); x = w * d / w2; } while (w2 === w || !Number.isInteger(x) || x < 2);
      const o = rnd(W), q = Math.random() < 0.5;
      if (q) return { q: `${w} ${o} font un travail en ${d} jours. En combien de jours ${w2} ${o} le font-${/machines|imprimantes/.test(o) ? 'elles' : 'ils'} ?`, t: 'num', v: x, a: x + ' jours', s: String(x), d: [+(d * w2 / w).toFixed(1)].filter(z => z !== x), x: `${w} × ${d} = ${w * d} jours-homme. ${w * d} ÷ ${w2} = ${x} jours. ${w2 > w ? 'Plus' : 'Moins'} de monde, donc ${w2 > w ? 'moins' : 'plus'} de jours.` };
      return { q: `${w} ${o} font un travail en ${d} jours. Combien ${de(o)} pour le faire en ${x} jours ?`, t: 'num', v: w2, a: String(w2), d: [+(w * x / d).toFixed(1)].filter(z => z !== w2), x: `${w} × ${d} = ${w * d} jours-homme. ${w * d} ÷ ${x} = ${w2} ${o}.` }; },
    renfort: () => { let w, d, k, m, x, out; do { out = Math.random() < 0.35; w = ri(4, 12); d = ri(6, 20); k = ri(1, d - 2); m = out ? ri(1, w - 2) : ri(1, 8); x = w * (d - k) / (out ? w - m : w + m); } while (!Number.isInteger(x) || x < 2);
      return { q: `${w} ouvriers doivent finir un travail en ${d} jours. Après ${pl(k, 'jour')}, ${pl(m, 'ouvrier')} ${out ? (m > 1 ? 'partent' : 'part') : (m > 1 ? 'les rejoignent' : 'les rejoint')}. Combien de jours faut-il encore ?`, t: 'num', v: x, a: x + ' jours', s: String(x), d: [w * d / (out ? w - m : w + m), d - k].map(z => +z.toFixed(1)).filter(z => z !== x),
        x: `Travail restant : ${w} × ${d - k} = ${w * (d - k)} jours-ouvrier. Nouvelle équipe : ${out ? w - m : w + m} ouvriers. ${w * (d - k)} ÷ ${out ? w - m : w + m} = ${x} jours.` }; },
    pb: P.pb,
  },
  mise: P.mise,
  intrus: () => { const J = rnd([24, 36, 48, 60, 72, 90, 120]), pr = []; for (let a = 2; a < J; a++) if (J % a === 0 && J / a > 1 && a <= 30) pr.push([a, J / a]);
    const good = shuf(pr).slice(0, 3), [a, b] = rnd(good.length ? good : pr), bw = rnd([[a + 1, b], [a, b + 1], [a + 2, b - 1]].filter(([p, q]) => q > 1 && p * q !== J)), str = ([p, q]) => `${p} ouvriers en ${q} jours`, bad = str(bw);
    return { q: `Trois de ces équipes représentent le même travail (${J} jours-ouvrier). Laquelle est l’intrus ?`, t: 'qcm', c: shuf([...good.map(str), bad]), v: bad, a: bad, x: `${bw[0]} × ${bw[1]} = ${bw[0] * bw[1]} jours-ouvrier, pas ${J}. Les autres : ${good.map(([p, q]) => `${p} × ${q}`).join(', ')} = ${J}.` }; },
};
