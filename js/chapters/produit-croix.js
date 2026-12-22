import { rnd, ri, g, fr, gcd } from '../lib.js';

const OBJ = ['cahiers', 'places de concert', 'litres d’huile moteur', 'billets de train', 'maillots'];

export default {
  id: 'produit-croix', short: '11', label: 'Chapitre 11', tag: 'Calcul · Conditions minimales', title: 'Les produits en croix',
  intro: 'Résoudre une proportionnalité en deux lignes, et repérer le piège de la proportionnalité inverse.',
  essentiel: [["Méthode", "a → b, c → ? : ? = b × c ÷ a"], ["Astuce", "simplifie avant de multiplier, et retire les zéros en trop (milliers, millions)"], ["Pourcentage", "18 sur 24 : 18 × 100 ÷ 24 = 75 %"]],
  pieges: ["Proportionnalité inverse (ouvriers/jours, vitesse/temps) : c’est le produit qui reste constant, pas un produit en croix.", "Garde la même unité dans chaque colonne du tableau."],
  lesson: [
    { h: 'Quand l’utiliser', p: 'Dès que deux grandeurs sont <b>proportionnelles</b> (doubler l’une double l’autre) et que tu connais 3 valeurs sur 4. Prix et quantité, distance et temps à vitesse constante, recette et nombre de personnes, échelle d’une carte…' },
    { h: 'La méthode', html: '<div class="cross"><span>a</span><span>b</span><span>c</span><span class="cq">?</span></div>', rules: [['Tableau', 'une colonne par grandeur, même unité dans chaque colonne', 'a → b, c → ?'], ['Formule', 'a × ? = b × c, donc ? = b × c ÷ a', '4 → 10, 6 → 10 × 6 ÷ 4 = 15']],
      tip: 'Simplifie avant de multiplier : 10 ÷ 4 = 2,5 puis × 6. Et supprime les zéros en trop quand on parle en milliers ou en millions.' },
    { h: 'Exemple type', p: '25 chocolats coûtent 15 €. Combien de chocolats pour 21 € ? → 25 × 21 ÷ 15 = 25 × 7 ÷ 5 = 35.',
      check: { q: 'Sur une carte, 3 cm représentent 12 km. Combien de km pour 7 cm ?', a: '12 × 7 ÷ 3 = 4 × 7 = 28 km.' } },
    { h: 'Les pourcentages sont des produits en croix', p: '18 sur 24, c’est combien sur 100 ? 18 × 100 ÷ 24 = 75 %.' },
    { h: 'Le piège : la proportionnalité inverse', p: 'Si l’une double quand l’autre est divisée par deux, ce n’est PAS un produit en croix. C’est le <b>produit</b> qui reste constant.',
      rules: [['Ouvriers / durée', '4 ouvriers mettent 6 jours → 4 × 6 = 24 jours-ouvrier', '8 ouvriers : 24 ÷ 8 = 3 jours'], ['Vitesse / temps', 'à 60 km/h il faut 2 h → distance 120 km', 'à 80 km/h : 120 ÷ 80 = 1,5 h']],
      trap: 'Avant de calculer, demande-toi : si j’augmente l’une, l’autre augmente-t-elle ou diminue-t-elle ?' },
  ],
  w: { table: 2, word: 3, inv: 2, pct: 2 },
  gens: {
    table: () => { const p = ri(2, 9), q = ri(2, 9), k = gcd(p, q), P = p / k, Q = q / k, m = ri(2, 6), n = ri(2, 9); const a = Q * m, b = P * m, c = Q * n, v = P * n; return { q: `Si ${a} → ${b}, alors ${c} → ?`, t: 'num', v, a: g(v), d: [v + P, c + b - a, Math.round(a * c / b)], x: Q === 1 ? `? = ${b} × ${c} ÷ ${a}. Or ${b} ÷ ${a} = ${P}, donc ${P} × ${c} = ${g(v)}.` : `? = ${b} × ${c} ÷ ${a}. On simplifie ${b}/${a} = ${P}/${Q} : ${P} × ${c} ÷ ${Q} = ${g(v)}.` }; },
    word: () => {
      const t = ri(0, 4);
      if (t === 0) { const u = ri(2, 9), a = ri(2, 6), c = ri(3, 12), o = rnd(OBJ); return { q: `${a} ${o} coûtent ${a * u} €. Combien coûtent ${c} ${o} ?`, t: 'num', v: c * u, a: g(c * u) + ' €', s: g(c * u), x: `${a * u} × ${c} ÷ ${a} = ${u} × ${c} = ${g(c * u)} €.` }; }
      if (t === 1) { const a = rnd([2, 4, 6]), f = 25 * ri(2, 6), c = rnd([3, 5, 8, 10, 12].filter(x => x !== a)); return { q: `Pour ${a} personnes, il faut ${f * a} g de farine. Combien pour ${c} personnes ?`, t: 'num', v: f * c, a: g(f * c) + ' g', s: g(f * c), x: `${f * a} ÷ ${a} = ${f} g par personne, × ${c} = ${g(f * c)} g.` }; }
      if (t === 2) { const s = 10 * ri(4, 12), h1 = ri(2, 4), h2 = rnd([1, 3, 5, 6].filter(x => x !== h1)); return { q: `Une voiture parcourt ${s * h1} km en ${h1} h. Quelle distance en ${h2} h à la même vitesse ?`, t: 'num', v: s * h2, a: g(s * h2) + ' km', s: g(s * h2), x: `${s * h1} ÷ ${h1} = ${s} km/h, × ${h2} = ${g(s * h2)} km.` }; }
      if (t === 3) { const m = ri(3, 7), tt = ri(2, 9); return { q: `Une boîte de ${5 * m} chocolats coûte ${3 * m} €. Combien de chocolats pour ${3 * tt} € ?`, t: 'num', v: 5 * tt, a: String(5 * tt), d: [5 * tt + 5, 3 * tt], x: `${5 * m} × ${3 * tt} ÷ ${3 * m} = 5 × ${tt} = ${5 * tt}.` }; }
      const a = ri(2, 5), k = rnd([2, 3, 4, 5, 10]), c = ri(2, 12); return { q: `Sur une carte, ${a} cm représentent ${a * k} km. Combien de km pour ${c} cm ?`, t: 'num', v: c * k, a: g(c * k) + ' km', s: g(c * k), x: `${a * k} ÷ ${a} = ${k} km par cm, × ${c} = ${g(c * k)} km.` };
    },
    inv: () => {
      if (Math.random() < 0.6) { const w = rnd([2, 3, 4, 6]), d = rnd([4, 6, 8, 12]), P = w * d, w2 = rnd([2, 3, 4, 6, 8, 12, 24].filter(x => x !== w && P % x === 0)); return { q: `${w} ouvriers construisent un mur en ${d} jours. Combien de jours pour ${w2} ouvriers (même rythme) ?`, t: 'num', v: P / w2, a: fr(P / w2) + ' jours', s: fr(P / w2), d: [d * w2 / w].filter(x => x !== P / w2), x: `Proportionnalité inverse : ${w} × ${d} = ${P} jours-ouvrier, ${P} ÷ ${w2} = ${fr(P / w2)}. Piège : ${fr(d * w2 / w)} jours si on fait un produit en croix.` }; }
      const [v1, t1, v2] = rnd([[60, 2, 80], [90, 2, 60], [50, 3, 75], [100, 3, 120], [40, 3, 60]]), D = v1 * t1, r = D / v2;
      return { q: `À ${v1} km/h, un trajet dure ${t1} h. Combien d’heures à ${v2} km/h ?`, t: 'num', v: r, a: fr(r) + ' h', s: fr(r), d: [t1 * v2 / v1], x: `Distance = ${v1} × ${t1} = ${D} km ; ${D} ÷ ${v2} = ${fr(r)} h. Plus vite, donc moins longtemps.` };
    },
    pct: () => { const b = rnd([20, 25, 40, 50, 80, 200, 24, 16]), p = rnd([5, 10, 12.5, 20, 25, 30, 40, 50, 60, 75].filter(x => (b * x / 100) % 1 === 0)), a = b * p / 100; return { q: `${g(a)} sur ${b}, ça fait combien de % ?`, t: 'num', pct: true, v: p, a: fr(p) + ' %', s: fr(p), x: `${g(a)} × 100 ÷ ${b} = ${fr(p)} %.` }; },
  },
};
