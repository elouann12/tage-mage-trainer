import { rnd, ri, g, fr, shuf, problemSet } from '../lib.js';

const cm2 = x => `${g(x)} cm²`;

const T = [
  () => { const l = ri(2, 20), e = ri(1, 15), L = l + e, Pm = 2 * (L + l);
    return { txt: `Un rectangle a un périmètre de ${Pm} cm et sa longueur dépasse sa largeur de ${e} cm.`, def: 'Avec x la largeur (en cm) :', ask: 'Quelle est sa largeur (en cm) ?',
      eq: `2(x + x + ${e}) = ${Pm}`, traps: [`x + x + ${e} = ${Pm}`, `x(x + ${e}) = ${Pm}`, `2x + ${e} = ${Pm}`], sol: l, unit: 'cm',
      steps: `x + x + ${e} = ${Pm / 2}, donc 2x = ${Pm / 2 - e} et x = ${l} cm (longueur ${L} cm).`, why: 'Périmètre du rectangle = 2 × (longueur + largeur).' }; },
  () => { let B, b, h, A; do { b = ri(2, 12); B = b + ri(2, 12); h = ri(2, 14); A = (B + b) * h / 2; } while (!Number.isInteger(A));
    return { txt: `Un trapèze a pour bases ${B} cm et ${b} cm, et pour aire ${g(A)} cm².`, def: 'Avec h sa hauteur (en cm) :', ask: 'Quelle est sa hauteur (en cm) ?',
      eq: `(${B} + ${b}) × h ÷ 2 = ${g(A)}`, traps: [`(${B} + ${b}) × h = ${g(A)}`, `${B} × ${b} × h ÷ 2 = ${g(A)}`, `(${B} − ${b}) × h ÷ 2 = ${g(A)}`], sol: h, unit: 'cm',
      steps: `${B + b} × h = ${2 * A}, donc h = ${2 * A} ÷ ${B + b} = ${h} cm.`, why: 'Aire du trapèze = (grande base + petite base) × hauteur ÷ 2.' }; },
  () => { const c = ri(3, 15), e = ri(1, 4), A = (c + 2 * e) ** 2 - c * c;
    return { txt: `Une piscine carrée de ${c} m de côté est entourée d’une allée de largeur constante. L’allée a une aire de ${A} m².`, def: 'Avec x la largeur de l’allée (en m) :', ask: 'Quelle est la largeur de l’allée (en m) ?',
      eq: `(${c} + 2x)² − ${c}² = ${A}`, traps: [`(${c} + x)² − ${c}² = ${A}`, `4 × ${c} × x = ${A}`, `(${c} + 2x)² = ${A}`], sol: e, unit: 'm',
      steps: `(${c} + 2x)² = ${A + c * c} = ${c + 2 * e}², donc ${c} + 2x = ${c + 2 * e} et x = ${e} m.`, why: 'L’allée ajoute sa largeur des DEUX côtés : le grand carré mesure (côté + 2x). Aire de l’allée = grand carré − piscine.' }; },
  () => { let L, l, h, V; do { L = 10 * ri(2, 8); l = 5 * ri(3, 10); h = ri(10, 50); V = L * l * h; } while (V % 500);
    return { txt: `Un aquarium (pavé droit) mesure ${L} cm sur ${l} cm à la base.`, def: `Avec x la hauteur d’eau (en cm) pour y mettre ${fr(V / 1000)} L :`, ask: `Quelle hauteur d’eau (en cm) pour ${fr(V / 1000)} litres ?`,
      eq: `${L} × ${l} × x = ${g(V)}`, traps: [`${L} × ${l} × x = ${fr(V / 1000)}`, `(${L} + ${l}) × x = ${g(V)}`, `2(${L} × ${l} + ${L}x + ${l}x) = ${g(V)}`], sol: h, unit: 'cm',
      steps: `${fr(V / 1000)} L = ${g(V)} cm³. x = ${g(V)} ÷ ${L * l} = ${h} cm.`, why: 'Volume du pavé = longueur × largeur × hauteur, et 1 L = 1 000 cm³ : on convertit avant d’écrire l’équation.' }; },
];
const P = problemSet(T);

export default {
  id: 'geometrie', short: 'G', label: 'Géométrie', tag: 'Calcul · Conditions minimales', title: 'Géométrie : les quadrilatères',
  intro: 'Les aires et périmètres des quadrilatères, la diagonale du carré, le pavé et le cube, et l’effet d’un agrandissement.',
  essentiel: [['Rectangle', 'P = 2(L + l) ; A = L × l'], ['Carré', 'P = 4c ; A = c² ; diagonale = c√2'], ['Parallélogramme', 'A = base × hauteur (pas × côté oblique)'], ['Losange', 'P = 4c ; A = D × d ÷ 2'], ['Trapèze', 'A = (B + b) × h ÷ 2'], ['Pavé droit', 'V = L × l × h ; surface = 2(Ll + Lh + lh)'], ['Cube', 'V = c³ ; surface = 6c²'], ['Agrandissement × k', 'longueurs × k, aires × k², volumes × k³']],
  pieges: ['Losange et trapèze : n’oublie pas le ÷ 2.', 'Carré inscrit dans un cercle : sa diagonale est le diamètre. Cercle inscrit dans un carré : son diamètre est le côté.', 'Côtés + 10 % → aire + 21 % (1,1² = 1,21), pas + 20 %.'],
  lesson: [
    { h: '1 · Les quadrilatères', p: 'Cinq figures à connaître par cœur. Le losange, le rectangle et le carré sont des parallélogrammes particuliers ; le carré est à la fois un losange et un rectangle.',
      rules: [['Trapèze', '2 côtés parallèles ; A = (B + b) × h ÷ 2', 'bases 9 et 5, hauteur 4 : 14 × 4 ÷ 2 = 28'], ['Parallélogramme', 'côtés opposés parallèles ; A = base × hauteur', 'base 7, hauteur 3 : 21'], ['Losange', '4 côtés égaux ; A = D × d ÷ 2 ; P = 4c', 'diagonales 10 et 6 : 30'], ['Rectangle', '4 angles droits ; P = 2(L + l) ; A = L × l', '8 × 5 : P = 26, A = 40'], ['Carré', 'P = 4c ; A = c²', 'côté 7 : P = 28, A = 49']],
      trap: 'Parallélogramme : la hauteur est perpendiculaire à la base. Le côté penché n’entre jamais dans l’aire.',
      check: { q: 'Un losange a des diagonales de 12 et 7 cm. Aire ?', a: '12 × 7 ÷ 2 = 42 cm².' } },
    { h: 'Diagonales et figures inscrites', rules: [['Diagonale du carré', 'd = c√2', 'côté 5 : 5√2 ≈ 7,07'], ['Carré dans un cercle', 'diagonale du carré = diamètre', 'rayon 3 : diagonale 6, côté 3√2, aire 18'], ['Cercle dans un carré', 'diamètre du cercle = côté du carré', 'carré de 10 : rayon 5']],
      tip: 'Aire d’un carré à partir de sa diagonale d : A = d² ÷ 2. Pas besoin de passer par √2.',
      check: { q: 'Un carré est inscrit dans un cercle de rayon 4 cm. Son aire ?', a: 'Diagonale = 8, aire = 8² ÷ 2 = 32 cm².' } },
    { h: 'Pavé droit et cube', rules: [['Pavé droit', 'V = L × l × h ; surface = 2(L×l + L×h + l×h)', '5 × 4 × 3 : V = 60, surface = 94'], ['Cube', 'V = c³ ; surface = 6c²', 'côté 4 : V = 64, surface = 96'], ['Litres', '1 L = 1 dm³ = 1 000 cm³', 'aquarium 50 × 30 × 20 cm = 30 000 cm³ = 30 L']],
      tip: 'Si on multiplie toutes les longueurs par k, l’aire est multipliée par k² et le volume par k³. Doubler les côtés d’un cube multiplie son volume par 8.' },
  ],
  w: { aire: 4, perim: 2, inv: 2, diag: 2, inscrit: 2, volume: 3, echelle: 2, pb: 3 },
  gens: {
    aire: () => { const k = ri(0, 4);
      if (k === 0) { const L = ri(3, 25), l = ri(2, L); return { q: `Aire d’un rectangle de ${L} cm sur ${l} cm ?`, t: 'num', v: L * l, a: cm2(L * l), s: g(L * l), d: [2 * (L + l), L + l], x: `${L} × ${l} = ${cm2(L * l)}.` }; }
      if (k === 1) { const b = ri(3, 20), h = ri(2, 12), s = h + ri(1, 5); return { q: `Parallélogramme : base ${b} cm, côté oblique ${s} cm, hauteur ${h} cm. Aire ?`, t: 'num', v: b * h, a: cm2(b * h), s: g(b * h), d: [b * s, b * h / 2].filter(Number.isInteger), x: `Base × hauteur = ${b} × ${h} = ${cm2(b * h)}. Le côté oblique (${s}) ne sert pas.` }; }
      if (k === 2) { let D, d; do { D = ri(4, 24); d = ri(2, D); } while (D * d % 2); return { q: `Losange de diagonales ${D} cm et ${d} cm. Aire ?`, t: 'num', v: D * d / 2, a: cm2(D * d / 2), s: g(D * d / 2), d: [D * d, 2 * (D + d)], x: `D × d ÷ 2 = ${D} × ${d} ÷ 2 = ${cm2(D * d / 2)}.` }; }
      if (k === 3) { let B, b, h; do { b = ri(2, 15); B = b + ri(1, 12); h = ri(2, 14); } while ((B + b) * h % 2); const A = (B + b) * h / 2; return { q: `Trapèze de bases ${B} cm et ${b} cm, de hauteur ${h} cm. Aire ?`, t: 'num', v: A, a: cm2(A), s: g(A), d: [(B + b) * h, B * h], x: `(${B} + ${b}) × ${h} ÷ 2 = ${B + b} × ${h} ÷ 2 = ${cm2(A)}.` }; }
      const c = ri(2, 25); return { q: `Aire d’un carré de ${c} cm de côté ?`, t: 'num', v: c * c, a: cm2(c * c), s: g(c * c), d: [4 * c, 2 * c], x: `${c}² = ${cm2(c * c)}.` }; },
    perim: () => { const k = ri(0, 2);
      if (k === 0) { const L = ri(3, 30), l = ri(2, L); return { q: `Périmètre d’un rectangle de ${L} cm sur ${l} cm ?`, t: 'num', v: 2 * (L + l), a: 2 * (L + l) + ' cm', s: String(2 * (L + l)), d: [L + l, L * l], x: `2 × (${L} + ${l}) = ${2 * (L + l)} cm.` }; }
      if (k === 1) { const c = ri(3, 30); return { q: `Un losange a des côtés de ${c} cm. Son périmètre ?`, t: 'num', v: 4 * c, a: 4 * c + ' cm', s: String(4 * c), d: [2 * c, c * c], x: `4 côtés égaux : 4 × ${c} = ${4 * c} cm.` }; }
      const L = ri(4, 30), l = ri(2, L), Pm = 2 * (L + l); return { q: `Un rectangle a un périmètre de ${Pm} cm et une longueur de ${L} cm. Son aire ?`, t: 'num', v: L * l, a: cm2(L * l), s: g(L * l), d: [L * (Pm - 2 * L), L * (Pm / 2)].filter(z => z !== L * l), x: `Demi-périmètre : ${Pm / 2}, donc largeur ${Pm / 2} − ${L} = ${l}. Aire : ${L} × ${l} = ${cm2(L * l)}.` }; },
    inv: () => { const c = ri(3, 20);
      if (Math.random() < 0.5) return { q: `Un carré a une aire de ${c * c} cm². Son périmètre ?`, t: 'num', v: 4 * c, a: 4 * c + ' cm', s: String(4 * c), d: [c, c * c / 4].filter(Number.isInteger), x: `Côté : √${c * c} = ${c} cm. Périmètre : 4 × ${c} = ${4 * c} cm.` };
      return { q: `Un carré a un périmètre de ${4 * c} cm. Son aire ?`, t: 'num', v: c * c, a: cm2(c * c), s: g(c * c), d: [16 * c * c, 4 * c], x: `Côté : ${4 * c} ÷ 4 = ${c} cm. Aire : ${c}² = ${cm2(c * c)}.` }; },
    diag: () => { const c = ri(2, 15);
      if (Math.random() < 0.5) { const ok = `${c}√2 cm`, c2 = shuf([...new Set([`${2 * c} cm`, `${c}√3 cm`, `${c * c} cm`, `${2 * c}√2 cm`])]).slice(0, 3); return { q: `Diagonale d’un carré de ${c} cm de côté ?`, t: 'qcm', c: shuf([ok, ...c2]), v: ok, a: ok, x: `d = c√2 = ${c}√2 cm (≈ ${fr(+(c * Math.SQRT2).toFixed(2))} cm).` }; }
      return { q: `Un carré a une diagonale de ${c}√2 cm. Son aire ?`, t: 'num', v: c * c, a: cm2(c * c), s: g(c * c), d: [2 * c * c, c * c / 2].filter(Number.isInteger), x: `Diagonale c√2 avec c = ${c} : aire ${c}² = ${cm2(c * c)}. (Ou d² ÷ 2 = ${2 * c * c} ÷ 2.)` }; },
    inscrit: () => { const r = ri(2, 12);
      if (Math.random() < 0.5) return { q: `Un carré est inscrit dans un cercle de rayon ${r} cm. Aire du carré ?`, t: 'num', v: 2 * r * r, a: cm2(2 * r * r), s: g(2 * r * r), d: [4 * r * r, r * r], x: `Sa diagonale est le diamètre : ${2 * r} cm. Aire = d² ÷ 2 = ${4 * r * r} ÷ 2 = ${cm2(2 * r * r)}.` };
      const c = 2 * r; return { q: `Un cercle est inscrit dans un carré de ${c} cm de côté. Son rayon ?`, t: 'num', v: r, a: r + ' cm', s: String(r), d: [c, +(r * Math.SQRT2).toFixed(1)], x: `Le diamètre du cercle est le côté du carré : ${c} cm. Rayon : ${r} cm.` }; },
    volume: () => { const k = ri(0, 3);
      if (k === 0) { const L = ri(2, 15), l = ri(2, 12), h = ri(2, 10); return { q: `Volume d’un pavé de ${L} × ${l} × ${h} cm ?`, t: 'num', v: L * l * h, a: `${g(L * l * h)} cm³`, s: g(L * l * h), d: [L * l + l * h + L * h, 2 * (L * l + l * h + L * h)], x: `${L} × ${l} × ${h} = ${g(L * l * h)} cm³.` }; }
      if (k === 1) { const L = ri(2, 12), l = ri(2, 10), h = ri(2, 8), S = 2 * (L * l + L * h + l * h); return { q: `Surface totale d’un pavé de ${L} × ${l} × ${h} cm ?`, t: 'num', v: S, a: cm2(S), s: g(S), d: [S / 2, L * l * h], x: `2 × (${L}×${l} + ${L}×${h} + ${l}×${h}) = 2 × (${L * l} + ${L * h} + ${l * h}) = ${cm2(S)}.` }; }
      if (k === 2) { const c = ri(2, 12), cube = Math.random() < 0.5; return cube ? { q: `Volume d’un cube de ${c} cm d’arête ?`, t: 'num', v: c ** 3, a: `${g(c ** 3)} cm³`, s: g(c ** 3), d: [3 * c, c * c, 6 * c * c], x: `${c}³ = ${g(c ** 3)} cm³.` } : { q: `Surface totale d’un cube de ${c} cm d’arête ?`, t: 'num', v: 6 * c * c, a: cm2(6 * c * c), s: g(6 * c * c), d: [c ** 3, 4 * c * c], x: `6 faces de ${c}² = 6 × ${c * c} = ${cm2(6 * c * c)}.` }; }
      const L = 10 * ri(2, 10), l = 10 * ri(2, 6), h = 10 * ri(2, 6), V = L * l * h; return { q: `Combien de litres contient un aquarium de ${L} × ${l} × ${h} cm ?`, t: 'num', v: V / 1000, a: `${g(V / 1000)} L`, s: g(V / 1000), d: [V / 100, V / 10000], x: `${L} × ${l} × ${h} = ${g(V)} cm³ = ${g(V / 1000)} L (1 L = 1 000 cm³).` }; },
    echelle: () => { const k = ri(0, 2);
      if (k === 0) { const f = rnd([2, 3, 4, 5]), cube = Math.random() < 0.5; return { q: `On multiplie toutes les longueurs d’un ${cube ? 'cube' : 'carré'} par ${f}. Par combien est multiplié${cube ? ' son volume' : 'e son aire'} ?`, t: 'num', v: cube ? f ** 3 : f * f, a: String(cube ? f ** 3 : f * f), d: [f, cube ? f * f : 2 * f], x: cube ? `Volume × ${f}³ = × ${f ** 3}.` : `Aire × ${f}² = × ${f * f}.` }; }
      if (k === 1) { const p = rnd([10, 20, 30, 50]), a = (1 + p / 100) ** 2 * 100 - 100; return { q: `On augmente les côtés d’un carré de ${p} %. De combien de % augmente son aire ?`, t: 'num', pct: true, v: +a.toFixed(2), a: fr(+a.toFixed(2)) + ' %', s: fr(+a.toFixed(2)), d: [2 * p, p], x: `Coefficient ${fr(1 + p / 100)}, au carré : ${fr(+((1 + p / 100) ** 2).toFixed(4))}, soit + ${fr(+a.toFixed(2))} %.` }; }
      const p = rnd([10, 20, 30, 40, 50]), a = 100 - (1 - p / 100) ** 2 * 100; return { q: `On diminue les côtés d’un carré de ${p} %. De combien de % baisse son aire ?`, t: 'num', pct: true, v: +a.toFixed(2), a: fr(+a.toFixed(2)) + ' %', s: fr(+a.toFixed(2)), d: [2 * p, p], x: `Coefficient ${fr(1 - p / 100)}, au carré : ${fr(+((1 - p / 100) ** 2).toFixed(4))}, soit − ${fr(+a.toFixed(2))} %.` }; },
    pb: P.pb,
  },
  mise: P.mise,
  intrus: () => { const A = rnd([24, 30, 36, 40, 48, 60, 72]), opts = [];
    for (let L = 2; L < A; L++) if (A % L === 0 && L > A / L) opts.push(`rectangle ${L} × ${A / L}`);
    for (let D = 2; D <= 2 * A; D++) if ((2 * A) % D === 0 && D > 2 * A / D) opts.push(`losange de diagonales ${D} et ${2 * A / D}`);
    for (let h = 2; h < A; h++) if ((2 * A) % h === 0) { const s = 2 * A / h; if (s >= 5 && s <= 30) { const b = Math.floor(s / 3); opts.push(`trapèze de bases ${s - b} et ${b}, hauteur ${h}`); } }
    const good = shuf(opts).slice(0, 3), kind = ri(0, 1); let bad, why;
    if (kind === 0) { const ds = []; for (let D = 2; D <= A; D++) if (A % D === 0 && D > A / D) ds.push(D); const D = rnd(ds); bad = `losange de diagonales ${D} et ${A / D}`; why = `${D} × ${A / D} ÷ 2 = ${A / 2}`; }
    else { const hs = []; for (let h = 2; h < A; h++) if (A % h === 0 && A / h >= 5) hs.push(h); const h = rnd(hs), s = A / h, b = Math.floor(s / 3); bad = `trapèze de bases ${s - b} et ${b}, hauteur ${h}`; why = `(${s - b} + ${b}) × ${h} ÷ 2 = ${A / 2}`; }
    return { q: `Trois de ces figures ont une aire de ${A} cm². Laquelle est l’intrus ?`, t: 'qcm', c: shuf([...good.filter(x => x !== bad).slice(0, 3), bad]), v: bad, a: bad, x: `${bad} : ${why} cm², il ne faut pas oublier le ÷ 2.` }; },
};
