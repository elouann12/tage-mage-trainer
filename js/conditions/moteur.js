// Moteur des conditions minimales.
// Une question = des « situations » possibles, une chose demandée (ask) et des informations (chacune un test vrai / faux).
// Une information suffit quand toutes les situations qui la respectent donnent la même réponse.
// La lettre A à E est donc calculée, jamais écrite à la main, et les corrections citent de vrais contre-exemples.
import { rnd, shuf } from '../lib.js';

export const CHOIX = ['(1) seule suffit', '(2) seule suffit', 'Les deux ensemble', 'Chacune seule suffit', 'Même ensemble, insuffisant'];
export const lettre = v => 'ABCDE'[CHOIX.indexOf(v)] || '';
const key = v => typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : String(v);
export const eq = (a, b) => Math.abs(a - b) < 1e-7;

// Deux situations compatibles qui donnent des réponses différentes, ou null si la réponse est unique.
export function conflit(ws, ask, w0 = ws[0]) { const k = key(ask(w0)), w = ws.find(x => key(ask(x)) !== k); return w ? [w0, w] : null; }

// spec : { q, worlds, hid, ask, infos: [{ id, t, p, y?, n? }], show, ans?, idem?, both?, big? }
//   hid : la situation cachée (toutes les infos proposées y sont vraies) ; show : comment l'écrire ; ans : comment écrire la réponse
//   idem : la chose demandée est exactement ce que show affiche ; y / n : pourquoi l'info suffit / ne suffit pas
//   both(idA, idB) : explication quand les deux ensemble suffisent ; big : situations de contrôle en plus (tests seulement)
export function cm(spec) {
  const { worlds, hid, ask, show } = spec, ans = spec.ans || (v => String(v)), fin = ans(ask(hid), hid);
  const infos = spec.infos.filter(i => i && i.p(hid)).map(i => { const ws = worlds.filter(i.p); ws.push(hid); return { ...i, ws, ko: conflit(ws, ask, hid) }; });
  const by = { A: [], C: [], D: [], E: [] };
  for (let a = 0; a < infos.length; a++) for (let b = a + 1; b < infos.length; b++) {
    const I = infos[a], K = infos[b]; if (I.t === K.t) continue;
    let L, ko = null;
    if (!I.ko && !K.ko) L = 'D'; else if (!I.ko || !K.ko) L = 'A';
    else { ko = conflit(I.ws.filter(K.p), ask, hid); L = ko ? 'E' : 'C'; }
    by[L].push({ I, K, ko });
  }
  const dispo = [['A', by.A], ['B', by.A], ['C', by.C], ['D', by.D], ['E', by.E]].filter(x => x[1].length);
  if (!dispo.length) return null;
  const [L, list] = rnd(dispo), pick = rnd(list);
  let [un, deux] = L === 'A' ? (pick.I.ko ? [pick.K, pick.I] : [pick.I, pick.K]) : L === 'B' ? (pick.I.ko ? [pick.I, pick.K] : [pick.K, pick.I]) : shuf([pick.I, pick.K]);
  const cite = ([a, b]) => spec.idem ? `on peut avoir ${show(a)} ou ${show(b)}` : `avec ${show(a)}, on trouve ${ans(ask(a), a)} ; avec ${show(b)}, ${ans(ask(b), b)}`;
  const seule = i => i.ko ? `ne suffit pas. ${i.n ? i.n + ' ' : ''}Par exemple, ${cite(i.ko)}.` : `suffit. ${i.y || `Toutes les situations possibles donnent la même réponse : ${fin}.`}`;
  let ens = '';
  if (L === 'C') ens = spec.both?.(un.id, deux.id) || spec.both?.(deux.id, un.id) || (spec.idem ? `il ne reste que ${show(hid)}.` : `une seule réponse reste possible : ${fin}.`);
  if (L === 'E') { const meme = un.ws.every(deux.p) && deux.ws.every(un.p); ens = `${meme ? 'les deux informations disent la même chose, donc la seconde n’apporte rien. ' : 'il reste plusieurs réponses : '}${meme ? cite(pick.ko)[0].toUpperCase() + cite(pick.ko).slice(1) : cite(pick.ko)}.`; }
  const v = CHOIX['ABCDE'.indexOf(L)];
  const x = `<br><b>(1) seule</b> ${seule(un)}<br><b>(2) seule</b> ${seule(deux)}${ens ? `<br><b>Ensemble</b> : ${ens}` : ''}<br>Réponse <b>${L}</b>.`;
  return { q: `${spec.q} <span class="cmi"><b>(1)</b> ${un.t}</span> <span class="cmi"><b>(2)</b> ${deux.t}</span>`, t: 'qcm', c: CHOIX.slice(), v, a: `${L} · ${v}`, x, cm: true,
    parts: { q: spec.q, i: [un, deux].map(i => ({ t: i.t, ok: !i.ko, x: seule(i) })) }, chk: { spec, un, deux, L } };
}
// Relance un modèle jusqu'à obtenir une question valable.
export const gen = f => () => { for (let t = 0; t < 40; t++) { const it = cm(f()); if (it) return it; } throw new Error('modèle sans question'); };

// Jeu « Suffisant ou pas ? » : une seule information à juger.
export function suffit(it) {
  const i = rnd(it.parts.i);
  return { q: `${it.parts.q} <span class="cmi"><b>Info</b> ${i.t}</span> <span class="cma">Cette information suffit-elle ?</span>`, t: 'yn', v: i.ok, a: i.ok ? 'Oui, elle suffit' : 'Non, elle ne suffit pas', x: `Cette information ${i.x}`, cm: true };
}
export const grille = (a, b, pas = 1) => { const o = []; for (let x = a; x <= b + 1e-9; x += pas) o.push(+x.toFixed(4)); return o; };
// Range une liste autour d'une valeur courante : les contre-exemples cités restent des nombres naturels.
export const autour = (l, c = 0) => l.slice().sort((a, b) => Math.abs(a - c) - Math.abs(b - c));
export const produit = (...ls) => ls.reduce((acc, l) => acc.flatMap(a => l.map(x => [...a, x])), [[]]);
export const oui = v => v ? '« oui »' : '« non »';
