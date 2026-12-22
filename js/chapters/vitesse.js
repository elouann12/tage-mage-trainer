import { rnd, ri, g, fr, shuf, lcm, problemSet } from '../lib.js';

const h = t => fr(t);                                         // heures : 1,5
const hm = t => { const H = Math.floor(t), M = Math.round((t - H) * 60); return H ? `${H} h${M ? ' ' + String(M).padStart(2, '0') : ''}` : `${M} min`; }; // 1 h 30
const MIN = [[6, '0,1'], [12, '0,2'], [15, '0,25'], [20, '1/3'], [30, '0,5'], [36, '0,6'], [40, '2/3'], [45, '0,75'], [48, '0,8'], [90, '1,5']];
const KMH = [[36, 10], [54, 15], [72, 20], [90, 25], [108, 30], [18, 5], [144, 40]];
const MOY = [[60, 40], [30, 60], [60, 90], [20, 30], [12, 6], [100, 150], [80, 120], [60, 120], [40, 120], [90, 45]];
const INTRUS = [
  { v: 72, good: ['20 m/s', '1,2 km par minute', '36 km en 30 min', '18 km en 15 min'], bad: [['72 m/s', '72 × 3,6 = 259,2 km/h (72 km/h ne fait que 20 m/s)'], ['25 m/s', '25 × 3,6 = 90 km/h'], ['30 km en 20 min', '30 × 3 = 90 km/h']] },
  { v: 36, good: ['10 m/s', '600 m par minute', '9 km en 15 min', '12 km en 20 min'], bad: [['36 m/s', '36 × 3,6 = 129,6 km/h'], ['6 km en 15 min', '6 × 4 = 24 km/h'], ['1 km par minute', '1 km/min = 60 km/h']] },
  { v: 90, good: ['25 m/s', '1,5 km par minute', '45 km en 30 min', '30 km en 20 min'], bad: [['9 m/s', '9 × 3,6 = 32,4 km/h'], ['20 m/s', '20 × 3,6 = 72 km/h'], ['60 km en 45 min', '60 ÷ 0,75 = 80 km/h']] },
  { v: 60, good: ['1 km par minute', '15 km en 15 min', '40 km en 40 min', '30 km en 30 min'], bad: [['60 m/s', '60 × 3,6 = 216 km/h'], ['6 m/s', '6 × 3,6 = 21,6 km/h'], ['45 km en 30 min', '45 × 2 = 90 km/h']] },
];

const T = [
  () => { const v1 = 10 * ri(4, 12), v2 = 10 * ri(4, 12), t = rnd([0.5, 1, 1.5, 2, 2.5, 3]), D = (v1 + v2) * t;
    return { txt: `Deux villes sont à ${g(D)} km l’une de l’autre. Au même moment, une voiture part de la première à ${v1} km/h et une autre part de la seconde, en sens inverse, à ${v2} km/h.`, def: 'Avec t le temps (en heures) jusqu’à la rencontre :', ask: 'Au bout de combien d’heures se croisent-elles ?',
      eq: `${v1}t + ${v2}t = ${g(D)}`, traps: [`${v2}t − ${v1}t = ${g(D)}`, `(${v1} + ${v2}) ÷ t = ${g(D)}`, `${v1}t = ${v2}t + ${g(D)}`], sol: t, unit: 'h',
      steps: `Elles se rapprochent de ${v1} + ${v2} = ${v1 + v2} km par heure : t = ${g(D)} ÷ ${v1 + v2} = ${h(t)} h (${hm(t)}).`, why: 'En sens inverse, les deux distances parcourues s’additionnent pour couvrir toute la distance.' }; },
  () => { const v1 = 5 * ri(2, 8), v2 = v1 + 5 * ri(1, 6), d = rnd([0.5, 1, 1.5, 2]), t = v1 * d / (v2 - v1);
    if (!Number.isInteger(t * 4)) return T[1]();
    return { txt: `Un cycliste part à ${v1} km/h. ${hm(d)} plus tard, une moto part du même endroit, dans la même direction, à ${v2} km/h.`, def: 'Avec t le temps (en heures) roulé par la moto jusqu’au rattrapage :', ask: 'Au bout de combien d’heures la moto rattrape-t-elle le cycliste ?',
      eq: `${v2}t = ${v1}(t + ${h(d)})`, traps: [`${v2}t = ${v1}t`, `${v2}(t + ${h(d)}) = ${v1}t`, `${v2}t + ${v1}t = ${g(v1 * d)}`], sol: t, unit: 'h',
      steps: `Avance du cycliste : ${v1} × ${h(d)} = ${g(v1 * d)} km. La moto la grignote à ${v2} − ${v1} = ${v2 - v1} km/h : t = ${g(v1 * d)} ÷ ${v2 - v1} = ${h(t)} h (${hm(t)}).`, why: `Au rattrapage, les deux ont parcouru la même distance ; le cycliste roule depuis ${h(d)} h de plus.` }; },
  () => { const [v1, v2] = rnd(MOY), D = lcm(v1, v2), V = 2 * v1 * v2 / (v1 + v2);
    return { txt: `Tu fais l’aller d’un trajet à ${v1} km/h et le retour, sur la même route, à ${v2} km/h.`, def: 'Avec V la vitesse moyenne sur l’aller-retour :', ask: 'Quelle est ta vitesse moyenne sur l’aller-retour ?',
      eq: 'V = distance totale ÷ temps total', traps: [`V = (${v1} + ${v2}) ÷ 2`, `V = ${v1} × ${v2} ÷ (${v1} + ${v2})`, 'V = temps total ÷ distance totale'], sol: V, unit: 'km/h',
      steps: `Sur ${g(D)} km : aller ${fr(+(D / v1).toFixed(2))} h, retour ${fr(+(D / v2).toFixed(2))} h. V = ${g(2 * D)} ÷ ${fr(+(D / v1 + D / v2).toFixed(2))} = ${g(V)} km/h (et non ${fr((v1 + v2) / 2)}).`, why: 'Une vitesse moyenne se calcule toujours avec la distance totale et le temps total. On passe plus de temps à la vitesse lente, donc la moyenne est plus proche de la vitesse lente.' }; },
  () => { const [m] = rnd(MIN.filter(x => x[0] <= 48)), V = rnd([6, 9, 12, 15, 18, 24, 30, 45, 60, 75, 90].filter(v => Number.isInteger(v * m / 60))), D = V * m / 60;
    return { txt: `Un coureur parcourt ${fr(D)} km en ${m} minutes à vitesse constante.`, def: 'Avec V sa vitesse en km/h :', ask: 'Quelle est sa vitesse en km/h ?',
      eq: `V = ${fr(D)} ÷ (${m}/60)`, traps: [`V = ${fr(D)} ÷ ${m}`, `V = ${fr(D)} × ${m} ÷ 60`, `V = ${m} ÷ ${fr(D)}`], sol: V, unit: 'km/h',
      steps: `${m} min = ${m}/60 h. V = ${fr(D)} × 60 ÷ ${m} = ${g(V)} km/h.`, why: 'Pour une vitesse en km/h, le temps doit être en heures : on divise les minutes par 60.' }; },
];
const P = problemSet(T);

export default {
  id: 'vitesse', short: 'V', label: 'Vitesse', tag: 'Calcul · Conditions minimales', title: 'Vitesse, distance, temps',
  intro: 'La relation D = V × T, les conversions d’unités, la vitesse moyenne, et les deux grands classiques : croisement et rattrapage.',
  essentiel: [["Relation", "D = V × T"], ["Conversions", "km/h ÷ 3,6 = m/s ; minutes ÷ 60 = heures (20 min = 1/3 h) ; 60 km/h = 1 km/min"], ["Vitesse moyenne", "distance totale ÷ temps total : aller 60, retour 40 → 48 km/h"], ["Croisement", "sens opposés : distance ÷ (v₁ + v₂)"], ["Rattrapage", "même sens : avance ÷ (v₂ − v₁)"]],
  pieges: ["La vitesse moyenne n’est pas la moyenne des vitesses.", "1 h 30 = 1,5 h, pas 1,3 h."],
  lesson: [
    { h: '1 · Les généralités', p: 'Tout repose sur une seule relation : <b>distance = vitesse × temps</b>. Les deux autres s’en déduisent : V = D ÷ T et T = D ÷ V.',
      rules: [['Distance', 'D = V × T', '80 km/h pendant 1 h 30 : 80 × 1,5 = 120 km'], ['Vitesse', 'V = D ÷ T', '150 km en 2 h 30 : 150 ÷ 2,5 = 60 km/h'], ['Temps', 'T = D ÷ V', '210 km à 70 km/h : 3 h']],
      trap: 'Les unités doivent correspondre : km/h avec des heures, m/s avec des secondes. 1 h 30 = 1,5 h, pas 1,3 h.' },
    { h: 'Les conversions à connaître', rules: [['km/h → m/s', 'diviser par 3,6', '72 km/h = 20 m/s ; 36 km/h = 10 m/s'], ['m/s → km/h', 'multiplier par 3,6', '25 m/s = 90 km/h'], ['Minutes → heures', 'diviser par 60', '15 min = 0,25 h ; 20 min = 1/3 h ; 45 min = 0,75 h ; 12 min = 0,2 h']],
      tip: '60 km/h, c’est 1 km par minute : à 90 km/h, on fait 1,5 km par minute ; à 120 km/h, 2 km par minute.',
      check: { q: 'Combien de temps pour faire 25 km à 60 km/h ?', a: '1 km par minute, donc 25 minutes.' } },
    { h: 'La vitesse moyenne', p: '<b>Vitesse moyenne = distance totale ÷ temps total</b>. Ce n’est jamais la moyenne des vitesses, sauf si l’on roule le même temps à chaque vitesse.',
      rules: [['Aller-retour', 'même distance à v₁ puis à v₂ : 2 × v₁ × v₂ ÷ (v₁ + v₂)', 'aller à 60, retour à 40 : 2 × 60 × 40 ÷ 100 = 48 km/h, et non 50']],
      trap: 'On reste plus longtemps à la vitesse lente, donc la vitesse moyenne est toujours plus proche de la vitesse lente.' },
    { h: '2 · Les cas de croisement', p: 'Deux mobiles roulent <b>l’un vers l’autre</b> : la distance qui les sépare diminue de la <b>somme</b> de leurs vitesses.',
      rules: [['Temps de rencontre', 'distance ÷ (v₁ + v₂)', '300 km, 70 et 80 km/h : 300 ÷ 150 = 2 h'], ['Lieu de rencontre', 'v₁ × temps depuis le point de départ du 1er', '70 × 2 = 140 km de la première ville'], ['Départ décalé', 'retire d’abord la distance faite par le premier pendant son avance', 'le 1er part 30 min plus tôt à 60 km/h : 30 km de moins à couvrir']],
      check: { q: 'A et B sont à 180 km. Un train part de A à 100 km/h et un autre de B à 80 km/h, en même temps. Quand se croisent-ils ?', a: '180 ÷ (100 + 80) = 1 h.' } },
    { h: '3 · Les cas de rattrapage', p: 'Deux mobiles vont <b>dans le même sens</b> : l’écart se réduit de la <b>différence</b> de leurs vitesses.',
      rules: [['Temps de rattrapage', 'avance ÷ (v₂ − v₁)', '15 km d’avance, 90 contre 60 km/h : 15 ÷ 30 = 0,5 h'], ['Avance', 'si le 1er part plus tôt : v₁ × temps d’avance', 'parti 1 h 30 plus tôt à 20 km/h : 30 km d’avance']],
      trap: 'Croisement : on ADDITIONNE les vitesses. Rattrapage : on les SOUSTRAIT. Repère d’abord si les mobiles vont l’un vers l’autre ou dans le même sens.',
      check: { q: 'Un piéton part à 5 km/h. 2 h plus tard, un cycliste part du même point à 15 km/h. Quand le rattrape-t-il ?', a: 'Avance : 10 km. 10 ÷ (15 − 5) = 1 h après son départ.' } },
  ],
  w: { vdt: 3, conv: 2, moy: 2, crois: 3, croisLieu: 1, croisDec: 1, rattr: 3, pb: 3 },
  gens: {
    vdt: () => { const [m, hs] = rnd(MIN), V = [20, 40].includes(m) ? 30 * ri(1, 4) : 10 * ri(3, 12), t = m / 60; const D = V * t, kind = Number.isInteger(D * 10) ? rnd(['D', 'V', 'T']) : 'D';
      if (kind === 'D') return { q: `À ${V} km/h pendant ${hm(t)}, quelle distance (en km) ?`, t: 'num', v: +D.toFixed(2), tol: 0.01, a: fr(+D.toFixed(2)) + ' km', s: fr(+D.toFixed(2)), d: [V * m / 100, V + m], x: `${hm(t)} = ${hs} h. D = ${V} × ${hs} = ${fr(+D.toFixed(2))} km.` };
      if (kind === 'V') return { q: `${fr(D)} km en ${hm(t)} : vitesse en km/h ?`, t: 'num', v: V, a: V + ' km/h', s: String(V), d: [+(D / m).toFixed(1), +(D * m / 60).toFixed(1)], x: `${hm(t)} = ${hs} h. V = ${fr(D)} ÷ ${hs} = ${V} km/h.` };
      return { q: `${fr(D)} km à ${V} km/h : combien de minutes ?`, t: 'num', v: m, a: m + ' min', s: String(m), d: [+(D / V).toFixed(2), m + 10], x: `T = ${fr(D)} ÷ ${V} = ${hs} h, soit ${m} minutes.` }; },
    conv: () => { const t = rnd(['kmh', 'ms', 'min']);
      if (t === 'min') { const [m, hs] = rnd(MIN.filter(x => !x[1].includes('/'))); return { q: `${m} minutes, c’est combien d’heures (en décimal) ?`, t: 'num', v: m / 60, tol: 0.001, a: hs + ' h', s: hs, d: [fr(m / 100), fr(m / 10)], x: `${m} ÷ 60 = ${hs} h. Piège : ${m} min ≠ 0,${m} h.` }; }
      const [k, s] = rnd(KMH); return t === 'kmh' ? { q: `${k} km/h = ? m/s`, t: 'num', v: s, a: s + ' m/s', s: String(s), d: [k * 3.6, k / 3], x: `On divise par 3,6 : ${k} ÷ 3,6 = ${s} m/s.` } : { q: `${s} m/s = ? km/h`, t: 'num', v: k, a: k + ' km/h', s: String(k), d: [s * 6, +(s / 3.6).toFixed(1)], x: `On multiplie par 3,6 : ${s} × 3,6 = ${k} km/h.` }; },
    moy: () => { const [v1, v2] = rnd(MOY), V = 2 * v1 * v2 / (v1 + v2); return { q: `Aller à ${v1} km/h, retour (même route) à ${v2} km/h. Vitesse moyenne ?`, t: 'num', v: V, a: g(V) + ' km/h', s: g(V), d: [(v1 + v2) / 2], x: `2 × ${v1} × ${v2} ÷ (${v1} + ${v2}) = ${g(2 * v1 * v2)} ÷ ${v1 + v2} = ${g(V)} km/h. Pas ${fr((v1 + v2) / 2)} : on reste plus longtemps à ${Math.min(v1, v2)} km/h.` }; },
    crois: () => { const v1 = 10 * ri(4, 12), v2 = 10 * ri(4, 12), t = rnd([0.5, 1, 1.5, 2, 2.5, 3, 0.75]), D = (v1 + v2) * t, inMin = !Number.isInteger(t * 2) || Math.random() < 0.4;
      return { q: `Deux voitures à ${g(D)} km l’une de l’autre roulent l’une vers l’autre, à ${v1} et ${v2} km/h. Temps avant de se croiser (en ${inMin ? 'minutes' : 'heures'}) ?`, t: 'num', v: inMin ? t * 60 : t, a: inMin ? `${t * 60} min` : `${h(t)} h`, s: inMin ? String(t * 60) : h(t), d: inMin ? [+(D / Math.abs(v1 - v2 || 10) * 60).toFixed(0), t * 100] : [+(D / Math.abs(v1 - v2 || 10)).toFixed(1), t * 2],
        x: `Sens inverses : on additionne, ${v1} + ${v2} = ${v1 + v2} km/h. ${g(D)} ÷ ${v1 + v2} = ${h(t)} h${inMin ? `, soit ${t * 60} min` : ''}.` }; },
    croisLieu: () => { const v1 = 10 * ri(4, 12), v2 = 10 * ri(4, 12), t = rnd([0.5, 1, 1.5, 2]), D = (v1 + v2) * t;
      return { q: `A et B sont à ${g(D)} km. Un véhicule part de A à ${v1} km/h, un autre de B à ${v2} km/h, en même temps et l’un vers l’autre. À quelle distance de A se croisent-ils (en km) ?`, t: 'num', v: v1 * t, a: g(v1 * t) + ' km', s: g(v1 * t), d: [v2 * t, D / 2], x: `Rencontre après ${g(D)} ÷ ${v1 + v2} = ${h(t)} h. Le véhicule parti de A a fait ${v1} × ${h(t)} = ${g(v1 * t)} km.` }; },
    croisDec: () => { const v1 = 10 * ri(4, 10), v2 = 10 * ri(4, 10), a = rnd([0.5, 1]), t = rnd([0.5, 1, 1.5, 2]), D = v1 * a + (v1 + v2) * t;
      return { q: `A et B sont à ${g(D)} km. Un train part de A à ${v1} km/h. ${hm(a)} plus tard, un autre part de B vers A à ${v2} km/h. Combien d’heures après le départ du second se croisent-ils ?`, t: 'num', v: t, a: h(t) + ' h', s: h(t), d: [+(D / (v1 + v2)).toFixed(2), t + a], x: `Pendant ${hm(a)}, le premier fait ${v1} × ${h(a)} = ${g(v1 * a)} km. Il reste ${g(D - v1 * a)} km à couvrir à ${v1 + v2} km/h : ${g(D - v1 * a)} ÷ ${v1 + v2} = ${h(t)} h.` }; },
    rattr: () => { let v1, v2, a, d, t; do { v1 = 5 * ri(2, 14); v2 = v1 + 5 * ri(1, 8); a = Math.random() < 0.5; d = a ? rnd([0.5, 1, 1.5, 2]) : 5 * ri(1, 8); t = (a ? v1 * d : d) / (v2 - v1); } while (!Number.isInteger(t * 60));
      const inMin = t < 1 || !Number.isInteger(t * 2), lead = a ? v1 * d : d;
      return { q: a ? `Un coureur part à ${v1} km/h. ${hm(d)} plus tard, un autre part du même point à ${v2} km/h. ${inMin ? 'Combien de minutes' : 'Combien d’heures'} lui faut-il pour le rattraper ?` : `Une voiture a ${d} km d’avance et roule à ${v1} km/h. Une autre la suit à ${v2} km/h. ${inMin ? 'Combien de minutes' : 'Combien d’heures'} pour la rattraper ?`,
        t: 'num', v: inMin ? t * 60 : t, a: inMin ? `${g(t * 60)} min` : `${h(t)} h`, s: inMin ? g(t * 60) : h(t), d: inMin ? [g(Math.round(lead / (v1 + v2) * 60)), g(Math.round(lead / v2 * 60))] : [fr(+(lead / (v1 + v2)).toFixed(2)), fr(+(lead / v2).toFixed(2))],
        x: `${a ? `Avance : ${v1} × ${h(d)} = ${g(lead)} km. ` : ''}Même sens : on soustrait, ${v2} − ${v1} = ${v2 - v1} km/h. ${g(lead)} ÷ ${v2 - v1} = ${h(+t.toFixed(4))} h${inMin ? `, soit ${g(t * 60)} min` : ''}.` }; },
    pb: P.pb,
  },
  mise: P.mise,
  intrus: () => { const it = rnd(INTRUS), [bad, why] = rnd(it.bad); return { q: `Trois de ces allures valent ${it.v} km/h. Laquelle est l’intrus ?`, t: 'qcm', c: shuf([...shuf(it.good).slice(0, 3), bad]), v: bad, a: bad, x: `${bad} : ${why}.` }; },
};
