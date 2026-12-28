// Séance du jour : une trentaine de minutes chaque jour, en 3 étapes.
//   1. Cours appliqué : 6 calculs directs, un par notion, avec un rappel du cours si besoin et la correction tout de suite.
//   2. Méthode puis calcul : 5 énoncés ; on choisit l'outil, puis on fait le calcul.
//   3. Test : 15 questions à 5 choix en 20 minutes (le temps d'un sous-test), surtout des problèmes rédigés.
// Les chapitres tournent (tout le programme revient en 5 séances) et les points faibles s'ajoutent.
// Chaque erreur entre dans un carnet : elle revient le lendemain, puis 3 jours plus tard, avec d'autres nombres.
// Ce fichier ne touche pas à l'affichage : il prépare les questions et tient le carnet.
import { CHAPTERS } from './chapters/index.js';
import { S, today, inDays, dueList, mastery, errList, speed } from './store.js';
import { rnd, shuf } from './lib.js';
import { methodItem, methodById, methodsOf } from './methodes.js';

export const CORE = CHAPTERS.filter(c => !c.bonus);
const CH = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
export const GROUPS = 5;                              // tout le programme revient en 5 séances
export const SIZE = { cours: 6, meth: 5, test: 15, pb: 11 };
export const STEPS = [
  { k: 'cours', name: 'Cours appliqué', min: 5, sub: '6 calculs, un par notion du jour : un rappel du cours si tu bloques, la correction tout de suite' },
  { k: 'meth', name: 'Méthode puis calcul', min: 8, sub: '5 énoncés : tu choisis l’outil, puis tu fais le calcul jusqu’au bout' },
  { k: 'test', name: 'Test type TAGE MAGE', min: 20, sub: '15 questions à 5 choix en 20 minutes, le temps d’un sous-test : surtout des problèmes rédigés, du plus court au plus long, correction à la fin' },
];

/* ---------- Quels chapitres aujourd'hui ---------- */
// Groupe de rotation : chapitres 1, 6, 11, 16, 21 ensemble, puis 2, 7, 12…, pour mélanger les parties.
export const groupOf = n => CORE.filter((c, i) => i % GROUPS === ((n % GROUPS) + GROUPS) % GROUPS).map(c => c.id);
// Points faibles : chapitres déjà travaillés où l'on se trompe le plus (maîtrise, erreurs en attente, révision due, vitesse).
export function weakList(exclude = [], k = 2) {
  const due = new Set(dueList());
  return CORE.filter(c => !exclude.includes(c.id)).map(c => {
    const m = mastery(c.id), e = errList(c.id).length, sp = speed(c.id);
    if (m === null && !e) return null;
    const s = (100 - (m ?? 70)) / 100 + Math.min(e, 6) * 0.08 + (due.has(c.id) ? 0.3 : 0) + (sp && sp.n >= 5 && sp.pct < 70 ? 0.2 : 0);
    return { id: c.id, s };
  }).filter(x => x && x.s > 0.15).sort((a, b) => b.s - a.s).slice(0, k).map(x => x.id);
}
export function plan(n = S.daily.n) { const rot = groupOf(n); return { rot, weak: weakList(rot) }; }

/* ---------- Carnet d'erreurs ---------- */
// Clés : cours:<carte>, meth:<méthode>, test:<chapitre>:<générateur>. Raté → demain ; juste une fois → dans 3 jours ; juste deux fois → sorti.
export const qDue = (prefix = '') => S.daily.q.filter(e => e.due <= today() && e.k.startsWith(prefix));
export const qLater = () => S.daily.q.filter(e => e.due > today());
export function qMark(k, ok) {
  const q = S.daily.q, e = q.find(x => x.k === k);
  if (ok) { if (e && e.due <= today()) { if (e.st >= 1) q.splice(q.indexOf(e), 1); else { e.st = 1; e.due = inDays(3); } } return; }
  if (e) { e.st = 0; e.due = inDays(1); } else { q.push({ k, st: 0, due: inDays(1) }); if (q.length > 80) q.shift(); }
}
export const qDrop = k => { const q = S.daily.q, i = q.findIndex(x => x.k === k); if (i >= 0) q.splice(i, 1); };

/* ---------- Types de questions ---------- */
// Chaque générateur est classé une fois : « pb » si ses énoncés sont des problèmes rédigés (70 caractères ou plus en moyenne),
// « calc » sinon (calcul direct). L'étape 1 prend des calculs directs, le test surtout des problèmes.
let KIND = null; const LEN = {};
export function kinds() {
  if (KIND) return KIND; KIND = {};
  for (const c of CORE) { KIND[c.id] = {}; for (const [k, f] of Object.entries(c.gens)) { let L = 0, n = 0; for (let i = 0; i < 6; i++) { try { L += String(f().q).replace(/<[^>]+>/g, '').length; n++; } catch (e) { /* générateur à éviter */ } } if (n) { KIND[c.id][k] = L / n >= 70 ? 'pb' : 'calc'; (LEN[c.id] ||= {})[k] = L / n; } } }
  return KIND;
}
export const kindOf = it => kinds()[it.ch]?.[it.gk] || 'calc';
// Tire un générateur du chapitre, du type voulu si possible, selon les poids du chapitre.
// minLen écarte les calculs trop courts (« 14 + 28 ») là où il faut des questions du niveau de l'examen.
export function pickGen(ch, kind, minLen = 0) {
  const K = kinds()[ch] || {}, w = CH[ch].w || {}, ks = Object.keys(K).filter(k => (!kind || K[k] === kind) && LEN[ch][k] >= minLen);
  if (!ks.length) return null;
  let r = Math.random() * ks.reduce((s, k) => s + (w[k] || 1), 0);
  for (const k of ks) { r -= w[k] || 1; if (r < 0) return k; }
  return ks[0];
}
const hasKind = (ch, kind, minLen = 0) => !!pickGen(ch, kind, minLen);
// Ajoute une question au format 5 choix, sans doublon d'énoncé.
// Pas plus de maxSame questions du même type (chapitre + générateur), ni de maxCh du même chapitre.
function adder(out, mk, toTest, maxSame = 1, maxCh = 3, minLen = 0) {
  return (ch, kind, gk, rk) => {
    if (out.filter(o => o.ch === ch).length >= maxCh) return false;
    for (let t = 0; t < 15; t++) {
      const k = gk || pickGen(ch, kind, minLen) || pickGen(ch, null, minLen) || pickGen(ch);
      if (!gk && out.filter(o => o.ch === ch && o.gk === k).length >= maxSame) continue;
      const it = toTest(mk(ch, k)); if (it && !out.some(o => o.q === it.q)) { if (rk) it.rk = rk; out.push(it); return true; }
    }
    return false;
  };
}

/* ---------- Étape 1 : cours appliqué ---------- */
// Un calcul direct par chapitre du jour (rotation + points faibles), d'abord ceux du carnet d'erreurs.
export function buildCours(p, mk, toTest, n = SIZE.cours) {
  const out = [], add = adder(out, mk, toTest);
  for (const e of qDue('cours:')) {
    if (out.length >= 2) break;
    const [, ch, gk] = e.k.split(':');
    if (e.k.includes('#') || !CH[ch] || !add(ch, null, gk, e.k)) qDrop(e.k);   // '#' : ancienne carte de règle, retirée
  }
  const chs = shuf([...new Set([...p.rot, ...p.weak])]).filter(ch => !out.some(o => o.ch === ch));
  let i = 0, guard = 0;
  while (out.length < n && guard++ < 60) { const ch = chs[i++ % chs.length]; add(ch, hasKind(ch, 'calc') ? 'calc' : null); }
  return shuf(out).slice(0, n);
}

/* ---------- Quelle méthode ? ---------- */
export function buildMeth(p, n = SIZE.meth) {
  const out = [];
  for (const e of qDue('meth:').slice(0, 2)) { const m = methodById(e.k.slice(5)); if (m) out.push({ ...methodItem(null, m.id), rk: e.k }); else qDrop(e.k); }
  const chs = [...p.rot, ...p.weak].filter(id => methodsOf(id).length);
  let guard = 0;
  while (out.length < n && guard++ < 100) { const it = chs.length && Math.random() < 0.6 ? methodItem(rnd(chs)) : methodItem(); if (!out.some(o => o.mid === it.mid)) out.push(it); }
  return shuf(out);
}

/* ---------- Étape 3 : test de 15 questions ---------- */
// Comme un sous-test de calcul : tout le programme peut tomber, avec une majorité de problèmes rédigés.
// Composition : jusqu'à 4 questions du carnet, 2 par point faible, puis les chapitres du jour et le reste du programme.
// Ordre : les calculs directs d'abord, puis les problèmes du plus court au plus long.
export function buildTest(p, mk, toTest, N = SIZE.test) {
  const MIN = 15, out = [], add = adder(out, mk, toTest, 1, 3, MIN), nPb = () => out.filter(it => kindOf(it) === 'pb').length;
  for (const e of shuf(qDue('test:')).slice(0, 4)) { const [, ch, gk] = e.k.split(':'); if (!CH[ch] || !add(ch, null, gk, e.k)) qDrop(e.k); }
  for (const ch of p.weak) for (let j = 0; j < 2 && out.length < N; j++) add(ch, hasKind(ch, 'pb') ? 'pb' : null);
  const rot = shuf(p.rot); let i = 0, guard = 0;
  while (out.length < N && guard++ < 300) {
    const want = nPb() < SIZE.pb ? 'pb' : 'calc', useRot = Math.random() < 0.5;
    let ch = useRot ? rot[i++ % rot.length] : rnd(CORE).id;
    if (!hasKind(ch, want, MIN)) { const alt = shuf(useRot ? rot : CORE.map(c => c.id)).find(id => hasKind(id, want, MIN)) || shuf(CORE.map(c => c.id)).find(id => hasKind(id, want, MIN)); if (alt) ch = alt; }
    add(ch, want);
  }
  const len = it => String(it.q).replace(/<[^>]+>/g, '').length;
  return out.slice(0, N).sort((a, b) => (kindOf(a) === 'pb') - (kindOf(b) === 'pb') || len(a) - len(b));
}
