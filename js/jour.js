// Séance du jour : 30 minutes chaque jour, en 3 étapes.
//   1. Cours : 8 questions de cours (règles à reconnaître, « Teste-toi » à se rappeler).
//   2. Méthode : 6 énoncés « Quelle méthode ? », sans calculer.
//   3. Test : 15 questions à 5 choix en 20 minutes, correction à la fin.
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
export const SIZE = { cours: 8, flash: 2, meth: 6, test: 15 };
export const STEPS = [
  { k: 'cours', name: 'Cours', min: 5, sub: '8 questions : reconnaître une règle, se rappeler une réponse du cours' },
  { k: 'meth', name: 'Quelle méthode ?', min: 5, sub: '6 énoncés : trouver le type de problème et l’outil, sans calculer' },
  { k: 'test', name: 'Test chronométré', min: 20, sub: '15 questions à 5 choix en 20 minutes, correction à la fin' },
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

/* ---------- Questions de cours ---------- */
// Une carte par règle des cours (« Nom → règle ») et une carte par « Teste-toi ».
// Les mauvais choix viennent d'abord du même bloc de cours (notions voisines à ne pas confondre),
// puis de chapitres d'une autre partie (jamais d'un autre bloc du même chapitre, où une règle peut se répéter).
const clean = h => String(h).replace(/^\d+\s*·\s*/, '');
// Règles écartées des cartes : exemples chiffrés, étapes numérotées, intitulés trop vagues sans leur contexte.
const SKIP = (ch, name, block) => /^(Exemple|Au TAGE MAGE|Tableaux?)$/.test(name) || /^Les bases 100$/.test(block) || ((ch === 'equations' || ch === 'systemes') && /^\d$/.test(name));
// Formulation de la question quand l'intitulé seul ne suffit pas.
const ASK = { divisibilite: n => [`Divisible par ${n}`, 'Quel critère ?'], premiers: n => [`${n} n’est pas premier`, 'Quelle décomposition ?'] };
let BANK = null;
export function bank() {
  if (BANK) return BANK; BANK = {};
  for (const c of CORE) {
    const list = [];
    c.lesson.forEach((b, bi) => {
      const seen = new Set();
      (b.rules || []).forEach(([name, rule, ex], ri) => { if (seen.has(rule) || SKIP(c.id, name, clean(b.h))) return; seen.add(rule); const [nm, ask] = ASK[c.id] ? ASK[c.id](name) : [name, 'Quelle est la règle ?']; list.push({ id: `${c.id}#${bi}#${ri}`, ch: c.id, bi, name: nm, ask, rule, ex, block: clean(b.h) }); });
      if (b.check) list.push({ id: `${c.id}#${bi}#c`, ch: c.id, bi, fc: true, q: b.check.q, a: b.check.a, block: clean(b.h) });
    });
    BANK[c.id] = list;
  }
  return BANK;
}
export const cardById = id => { const ch = id.split('#')[0]; return (bank()[ch] || []).find(x => x.id === id) || null; };
export function cardItem(card) {
  if (card.fc) return { kind: 'fc', id: card.id, ch: card.ch, block: card.block, q: card.q, a: card.a };
  const B = bank(), part = CH[card.ch].part, d = [];
  const push = r => { if (d.length < 4 && r !== card.rule && !d.includes(r)) d.push(r); };
  shuf(B[card.ch].filter(x => !x.fc && x.bi === card.bi && x.id !== card.id).map(x => x.rule)).forEach(push);
  shuf(CORE.filter(c => c.part !== part).flatMap(c => B[c.id].filter(x => !x.fc).map(x => x.rule))).forEach(push);
  return { kind: 'rule', id: card.id, ch: card.ch, block: card.block, name: card.name, ask: card.ask, ex: card.ex || '', c: shuf([card.rule, ...d]), v: card.rule, a: card.rule };
}
export function buildCours(p, n = SIZE.cours, nfc = SIZE.flash) {
  const out = [], cs = S.daily.cs;
  for (const e of qDue('cours:')) { if (out.length >= 3) break; const c = cardById(e.k.slice(6)); if (c) out.push({ ...cardItem(c), rk: e.k }); else qDrop(e.k); }
  const chs = shuf([...new Set([...p.rot, ...p.weak])]).filter(id => bank()[id]);
  // Les cartes les moins revues passent en premier : au fil des séances, tout le cours y passe.
  const pools = chs.map(id => shuf(bank()[id]).sort((a, b) => (cs[a.id] ?? -1) - (cs[b.id] ?? -1)));
  const take = (fc, max) => { let i = 0, guard = 0; while (out.filter(x => (x.kind === 'fc') === fc).length < max && guard++ < 200 && pools.length) { const pool = pools[i++ % pools.length], c = pool.find(x => !!x.fc === fc && !out.some(o => o.id === x.id)); if (c) out.push(cardItem(c)); } };
  const fcNow = out.filter(x => x.kind === 'fc').length;
  take(true, Math.max(fcNow, nfc)); take(false, n - Math.max(fcNow, nfc));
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

/* ---------- Test de 15 questions ---------- */
// mk(chapitre, générateur?) fabrique une question ; toTest la met au format 5 choix.
export function buildTest(p, mk, toTest, N = SIZE.test) {
  const out = [];
  const add = (ch, gk, rk) => { for (let t = 0; t < 15; t++) { const it = toTest(mk(ch, gk)); if (it && !out.some(o => o.q === it.q)) { if (rk) it.rk = rk; out.push(it); return true; } } return false; };
  for (const e of shuf(qDue('test:')).slice(0, 4)) { const [, ch, gk] = e.k.split(':'); if (!CH[ch] || !add(ch, gk, e.k)) qDrop(e.k); }
  for (const ch of p.weak) for (let j = 0; j < 2 && out.length < N; j++) add(ch);
  const rot = shuf(p.rot); let i = 0, guard = 0;
  while (out.length < N && guard++ < 300) add(rot[i++ % rot.length]);
  guard = 0; while (out.length < N && guard++ < 300) add(rnd(CORE).id);   // filet de sécurité
  return shuf(out).slice(0, N);
}
