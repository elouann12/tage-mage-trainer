// Affichage du programme de 30 minutes : la page du planning, puis la séance guidée (rappel, signaux, énoncés, calculs).
// La séance en cours est gardée dans S.prog.cur : on peut quitter et reprendre, même un autre jour.
import { S, save, today, daysUntil, answer, spdRec, srsUpdate, markDay } from './store.js';
import { toTest, esc } from './lib.js';
import { qMark } from './jour.js';
import { SIG, methodById } from './methodes.js';
import { SEANCES, N, TOURS, TOTAL, TOUR, ETAPES, tourOf, seanceOf, dates, build } from './programme.js';

let X = null;      // outils fournis par app.js : app, $, nb, CH, mkItem, topbar, addXp, badges, hintBox, qsize, mmss, plural, toast, route
let P = null;      // carte affichée pendant une séance
let bilan = '', tick = null, tmo = null;
export const stop = () => { clearInterval(tick); clearTimeout(tmo); P = null; };
const cur = () => (S.prog.cur && S.prog.cur.v === 1 ? S.prog.cur : null);
const jourFr = d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const num = n => n % N + 1;
const cnt = (st, k) => st.res.filter(r => r[k]).length;
const txt = s => String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/* ---------- Ce que montrent l'accueil et la page Calcul ---------- */
export function resume() {
  const C = cur(), n = C ? C.n : S.prog.n, fait = !C && S.prog.hist.some(h => h.d === today());
  if (!C && n >= TOTAL) return { fini: true, titre: 'Programme terminé', sous: 'Passe à la séance du jour, avec son test de 15 questions.', btn: 'Voir le programme' };
  return { titre: `Séance ${num(n)} sur ${N} : ${tourOf(n) < 2 ? seanceOf(n).t : 'thèmes mélangés'}`, sous: C ? 'En cours : reprends où tu t’es arrêté.' : fait ? 'Séance faite aujourd’hui. Voici la prochaine.' : 'Tu choisis la première ligne à écrire, puis tu fais le calcul.', btn: C ? 'Reprendre ma séance' : fait ? 'Voir mon programme' : 'Commencer la séance' };
}

/* ---------- Page « Programme » ---------- */
export function page() {
  const { app, nb, CH, plural, mmss } = X, C = cur(), n = S.prog.n, fini = n >= TOTAL, fait = !C && S.prog.hist.some(h => h.d === today());
  const k = C ? C.n : Math.min(n, TOTAL - 1), tr = tourOf(Math.min(n, TOTAL - 1)), D = dates(), last = Math.min((tr + 1) * N, TOTAL) - 1;
  const ex = S.set.exam, jx = ex ? daysUntil(ex) : null, pas = C ? C.pas : [...(n > 0 ? ['rap'] : []), ...(tr === 0 ? ['sig'] : []), 'obj', 'auto'], min = pas.reduce((s, p) => s + ETAPES[p].min, 0);
  const titre = i => tourOf(i) < 2 ? seanceOf(i).t : 'Thèmes mélangés';
  const row = i => {
    const h = S.prog.hist.filter(x => x.n === i).pop(), now = !fini && i === (C ? C.n : n) && !h;
    return `<li class="${h ? 'done' : now ? 'now' : ''}"><span class="jn">${h ? '✓' : num(i)}</span><div><b>${titre(i)}</b><p class="sm mut">${tourOf(i) < 2 ? seanceOf(i).ch.map(id => CH[id].title).join(' · ') : '8 énoncés tirés de tout le programme'}</p></div>
    <div class="pgd"><span class="sm">${h ? jourFr(h.d) : D[i] === today() ? 'aujourd’hui' : D[i] ? jourFr(D[i]) : ''}</span>${h ? `<b class="sm">${h.l[0]}/${h.l[1]} · ${h.c[0]}/${h.c[1]}</b><button class="lnk sm" data-pg="redo" data-n="${i}">Refaire</button>` : ''}</div></li>`; };
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><a class="back" href="#calcul">← Calcul</a><h1>Programme</h1>
  <p class="lead">${N} séances d’une demi-heure pour revoir tout le calcul. À chaque énoncé, tu choisis d’abord la première ligne à écrire, puis tu fais le calcul.</p>
  <div class="chs"><span>${TOUR[tr].n} sur ${TOURS}</span>${S.prog.hist.length ? `<span>${plural(S.prog.hist.length, 'séance')} au total</span>` : ''}${!fini && D[last] ? `<span>${TOUR[tr].n} fini le ${X.dateFr(D[last])}, à une séance par jour</span>` : ''}${jx !== null && jx >= 0 ? `<span>J − ${jx} avant le TAGE MAGE</span>` : ''}</div></div></section>
  <section class="band"><div class="wrap narrow">
   <div class="card pad jgo${fait || fini ? '' : ' hot'}">${fini ? `<h2>Programme terminé</h2><p>Tu as fait les ${TOURS} tours. Passe à la séance du jour : elle ajoute un test de 15 questions en 20 minutes.</p><div class="row l"><a class="btn y" href="#jour">Ouvrir la séance du jour</a></div>` : `
    <p class="sm mut">${C ? 'Séance en cours' : fait ? 'Séance faite aujourd’hui. La prochaine :' : 'Aujourd’hui'}</p><h2>Séance ${num(k)} sur ${N} : ${titre(k)}</h2>
    <div class="chips">${(tourOf(k) < 2 ? seanceOf(k).ch : []).map(id => `<a class="chip" href="#${id}">${CH[id].title}</a>`).join('')}</div>
    <ol class="jsteps">${pas.map((p, i) => `<li><span class="jn">${i + 1}</span><div><b>${ETAPES[p].name}</b> · ${ETAPES[p].min} min<p class="sm mut">${ETAPES[p].sub[0].toUpperCase() + ETAPES[p].sub.slice(1)}.</p></div></li>`).join('')}</ol>
    <div class="row l">${C ? '<button class="btn y" data-pg="go">Reprendre la séance</button><button class="btn" data-pg="new">Recommencer à zéro</button>' : fait ? '<button class="btn k" data-pg="new">Prendre de l’avance</button>' : `<button class="btn y" data-pg="new">Commencer la séance · ${min} min</button>`}</div>
    <p class="sm mut">Tu peux quitter à tout moment : la séance est gardée.</p>`}</div>
   <div class="card pad"><h2>${TOUR[tr].n}</h2><p class="mut">${TOUR[tr].s}. Si tu sautes un jour, les dates se décalent toutes seules.</p>
    <ol class="pgl">${Array.from({ length: N }, (_, i) => row(tr * N + i)).join('')}</ol>
    ${S.prog.hist.length ? '<p class="sm mut">Scores : premières lignes justes, puis calculs justes.</p>' : ''}</div>
   <div class="card pad"><h2>Ensuite</h2><ul class="rl">${TOUR.map((t, i) => i > tr ? `<li><b>${t.n}.</b> ${t.s}.</li>` : '').join('')}<li><b>Après les ${TOURS} tours.</b> La <a href="#jour">séance du jour</a>, avec un test de 15 questions en 20 minutes.</li></ul></div>
  </div></section>`);
}

/* ---------- Déroulé de la séance ---------- */
function lancer(n) { stop(); S.prog.cur = build(n, (ch, gk) => X.mkItem(X.CH[ch], gk), toTest); save(); ouvrir(); }
function ouvrir() {
  stop();
  X.app.innerHTML = '<section class="band play"><div class="wrap pw"><div class="ptop"><button class="lnk" data-quit>← Quitter (séance gardée)</button><span id="pgt"></span></div><div class="stage" id="stage" aria-live="polite"></div></div></section>';
  window.scrollTo(0, 0); suite();
}
function suite() {
  clearInterval(tick); clearTimeout(tmo); P = null;
  const C = cur(); if (!C) return X.route();
  if (C.i >= C.pas.length) return fin();
  const p = C.pas[C.i], lab = X.$('#pgt'); if (lab) lab.textContent = `Étape ${C.i + 1} sur ${C.pas.length} · ${ETAPES[p].name}`;
  if (p === 'sig') return signaux();
  const st = C[p];
  if (st.res.length >= st.items.length) { C.i++; C.go = false; save(); return suite(); }
  if (!st.res.length && !C.go) return intro();
  carte();
}
const sigRow = id => `<li><div><span class="sm mut">Je lis</span><b>${SIG[id][0]}</b></div><div><span class="sm mut">J’écris d’abord</span><b>${SIG[id][1]}</b></div></li>`;
const sigList = ids => `<ul class="sigs">${ids.map(sigRow).join('')}</ul>`;
function signaux() {
  const C = cur(), s = seanceOf(C.n);
  X.$('#stage').innerHTML = X.nb(`<div class="jint pgi"><h2>${s.t}</h2><p>Lis chaque ligne une fois à voix haute. Le but n’est pas d’apprendre des formules, mais de savoir quoi écrire en premier.</p>${sigList(s.m)}
  <p class="sm mut">Besoin du détail ? ${s.ch.map(id => `<a href="#${id}">${X.CH[id].title}</a>`).join(' · ')}. Ta séance reste gardée.</p><button class="btn y" data-pg="next">C’est lu, je passe aux énoncés</button></div>`);
  window.scrollTo(0, 0);
}
function intro() {
  const C = cur(), p = C.pas[C.i], e = ETAPES[p], n = C[p].items.length;
  const t = { rap: `${X.plural(n, 'énoncé')} des jours d’avant, avec d’autres nombres. Si c’est encore là, c’est acquis.`, obj: 'Pour chaque énoncé, deux temps. D’abord la première ligne : ne calcule pas, cherche ce que tu écrirais en premier. Ensuite le calcul, à partir de cette ligne. Prends une feuille.', auto: 'Des calculs directs pour finir. Vise juste avant de viser vite.' }[p];
  X.$('#stage').innerHTML = X.nb(`<div class="jint pgi"><p class="sm mut">Étape ${C.i + 1} sur ${C.pas.length} · ${e.min} min</p><h2>${e.name}</h2><p>${t}</p><button class="btn y" data-pg="start">C’est parti</button></div>`);
  window.scrollTo(0, 0);
}
const Q = () => (P.ph === 'c' && P.it.mid ? P.it.calc : P.it);
function carte() {
  const C = cur(), p = C.pas[C.i], st = C[p], it = st.items[st.res.length];
  P = { it, p, ph: it.mid ? 'l' : 'c', ans: false, aide: false, t: Date.now(), dt: 0 };
  if (it.mid && C.mi !== undefined && C.mi === `${p}:${st.res.length}`) { P.ph = 'c'; P.lOk = C.ml; }   // reprise entre la première ligne et le calcul
  rendre(); tick = setInterval(horloge, 500); horloge(); window.scrollTo(0, 0);
}
function horloge() { const C = cur(), c = X.$('#clock'); if (!C || !c || !P) return; const t = (C[P.p].t || 0) + (P.ans ? 0 : Date.now() - P.t); c.textContent = `${X.mmss(t)} / ${ETAPES[P.p].min}:00`; }
function temps() { const C = cur(), d = Math.min(Date.now() - P.t, 300000); P.dt += d; C[P.p].t = (C[P.p].t || 0) + d; C.dur += d; return d; }
function rendre() {
  const C = cur(), st = C[P.p], i = st.res.length, it = P.it, q = Q(), L = 'ABCDE', { nb, CH, qsize } = X;
  const ctx = !it.mid ? CH[it.ch].title : P.ph === 'l' ? '1. Qu’est-ce que tu écris en premier ? Ne calcule pas encore.' : '2. Maintenant, le calcul.';
  X.$('#stage').innerHTML = nb(`<div class="top"><span>${it.mid ? 'Énoncé' : 'Calcul'} ${i + 1} / ${st.items.length}</span><span class="clock" id="clock"></span></div>
  <div class="scale">${st.items.map((_, j) => `<i class="${j < i ? (st.res[j].ok ? 'ok' : 'ko') : j === i ? 'now' : ''}"></i>`).join('')}</div>
  <div class="read"><div><p class="ctx">${ctx}</p><div class="q${qsize(it.q)}">${it.q}</div>${it.def && P.ph === 'l' ? `<p class="sm mut">${it.def}</p>` : ''}${it.mid && P.ph === 'c' ? `<p class="l1"><span class="sm">Première ligne</span><b>${it.v}</b></p>` : ''}</div></div>
  <div class="qcm">${q.c.map((c, j) => `<button data-pgc="${j}"><b>${L[j]}</b><span>${c}</span></button>`).join('')}</div>
  <div class="fb" id="fb"></div>
  ${P.ph === 'l' || !it.mid ? `<div id="jh" class="jhint">${P.aide ? aideBox() : `<button class="lnk" data-pg="aide">Je bloque : ${it.mid ? 'voir les signaux' : 'voir le rappel du cours'}</button>`}</div>` : ''}
  <p class="hint kbd">Touches A à ${L[q.c.length - 1]}, puis Entrée</p>`);
}
// Aide : les signaux du thème de l'énoncé, mélangés avec d'autres du même chapitre : ça oriente sans donner la réponse.
function aideBox() {
  if (!P.it.mid) return X.hintBox(P.it.ch);
  const s = SEANCES.find(x => x.m.includes(P.it.mid)); return `<div class="hbox">${sigList(s.m)}</div>`;
}
function aide() { if (!P || P.ans || P.aide) return; P.aide = true; X.$('#jh').innerHTML = X.nb(aideBox()); }
function repondre(v) {
  if (!P || P.ans) return; P.ans = true;
  const C = cur(), st = C[P.p], it = P.it, q = Q(), ok = v === q.v, d = temps(), nb = X.nb;
  document.querySelectorAll('[data-pgc]').forEach(b => { const c = q.c[+b.dataset.pgc]; if (c === q.v) b.classList.add('ok'); else if (c === v) b.classList.add('ko'); });
  const jh = X.$('#jh'); if (jh && !P.aide) jh.innerHTML = '';
  const nx = '<br><button class="btn k" data-pg="card">Suivant</button>', fb = X.$('#fb');
  if (!it.mid) {
    st.res.push({ ok, aide: P.aide, dt: P.dt }); qMark(`cours:${it.ch}:${it.gk}`, ok && !P.aide); answer(it.ch, it.gk, ok); spdRec(it.ch, d, ok); save();
    fb.innerHTML = nb(`${ok ? '<span class="ok">Juste.</span>' : `<span class="ko">Faux.</span> Réponse : <b>${q.a}</b>.`} ${it.x || ''}${nx}`);
    if (ok && !P.aide) tmo = setTimeout(() => P && P.ans && suite(), 1800);
  } else if (P.ph === 'l') {
    P.lOk = ok && !P.aide; P.lJ = ok; C.mi = `${P.p}:${st.res.length}`; C.ml = P.lOk; answer(it.ch, 'methode', ok); save();
    fb.innerHTML = nb(`${ok ? `<span class="ok">Bonne première ligne${P.aide ? ', avec l’aide' : ''}.</span>` : `<span class="ko">Pas celle-là.</span> On écrit : <b>${it.v}</b>.`} ${it.x}<span class="sigl">Je lis <b>${SIG[it.mid][0]}</b> → j’écris <b>${SIG[it.mid][1]}</b></span><button class="btn y" data-pg="calc">Maintenant, fais le calcul</button>`);
  } else {
    st.res.push({ ok: !!P.lOk && ok, l: !!P.lOk, c: ok, dt: P.dt }); delete C.mi; delete C.ml; qMark('meth:' + it.mid, !!P.lOk && ok); save();
    fb.innerHTML = nb(`${ok ? '<span class="ok">Calcul juste.</span>' : `<span class="ko">Calcul faux.</span> Réponse : <b>${q.a}</b>.`} ${q.x}${nx}`);
  }
  fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function calcul() { if (!P || !P.ans || P.ph !== 'l' || !P.it.mid) return; P.ph = 'c'; P.ans = false; P.aide = false; P.t = Date.now(); rendre(); horloge(); window.scrollTo(0, 0); }

/* ---------- Fin de séance ---------- */
function fin() {
  const { nb, CH, plural, mmss } = X, C = cur(), blocs = ['rap', 'obj'].map(k => C[k]), E = blocs.flatMap(b => b.res.map((r, i) => ({ it: b.items[i], r }))), A = C.auto.res.map((r, i) => ({ it: C.auto.items[i], r }));
  const l = E.filter(e => e.r.l).length, c = E.filter(e => e.r.c).length, a = A.filter(e => e.r.ok).length, ne = E.length, na = A.length;
  S.prog.hist.push({ d: today(), n: C.n, l: [l, ne], c: [c, ne], a: [a, na], dur: Math.round(C.dur / 1000) }); if (S.prog.hist.length > 120) S.prog.hist.shift();
  if (C.n === S.prog.n) S.prog.n++;
  S.prog.cur = null;
  const by = {}; for (const e of E) { const b = by[e.it.ch] ||= [0, 0]; b[1]++; if (e.r.ok) b[0]++; } for (const e of A) { const b = by[e.it.ch] ||= [0, 0]; b[1]++; if (e.r.ok) b[0]++; }
  for (const [ch, [o, t]] of Object.entries(by)) if (CH[ch] && !CH[ch].bonus) srsUpdate(ch, o, t);
  const xp = l * 5 + c * 5 + a * 4 + 40; S.sessions++; markDay(); X.addXp(xp); X.badges(); save(); X.topbar();
  const ko = E.filter(e => !e.r.ok), ka = A.filter(e => !e.r.ok), pl = l / ne, pc = c / ne, nx = S.prog.n < TOTAL ? S.prog.n : null;
  const v = pl >= 0.75 && pc >= 0.75 ? 'Thème solide : tu sais quoi écrire, et tu vas au bout du calcul. Il reviendra dans les rappels pour vérifier que ça tient.'
    : pl >= 0.75 ? 'Tu trouves la première ligne, mais le calcul coince. Pose chaque étape sur une feuille, même celles qui paraissent faciles.'
      : pc >= 0.75 ? 'Tu calcules bien, mais le premier pas n’est pas encore automatique. Relis les signaux ci-dessous avant la prochaine séance.'
        : 'Ce thème n’est pas encore acquis, et c’est normal au premier passage. Relis les signaux ci-dessous demain, puis refais la séance si tu as le temps.';
  const mids = [...new Set(E.filter(e => !e.r.l).map(e => e.it.mid))];
  bilan = `Bilan programme 30 min · Circuit TAGE MAGE · ${new Date().toLocaleDateString('fr-FR')}\n${TOUR[tourOf(C.n)].n}, séance ${num(C.n)} : ${tourOf(C.n) < 2 ? seanceOf(C.n).t : 'thèmes mélangés'}\nPremières lignes ${l}/${ne} · Calculs ${c}/${ne} · Calculs rapides ${a}/${na} · ${mmss(C.dur)}\n`
    + (ko.length ? 'À revoir :\n' + ko.map(({ it, r }) => `- [${CH[it.ch].title}] ${txt(it.q)} → ${r.l ? 'première ligne juste' : 'première ligne : ' + txt(it.v)} ; ${r.c ? 'calcul juste' : 'calcul attendu : ' + txt(it.calc.a)}`).join('\n') + '\n' : 'Énoncés : aucune erreur\n') + (ka.length ? 'Calculs rapides ratés :\n' + ka.map(({ it }) => `- [${CH[it.ch].title}] ${txt(it.q)} → ${txt(it.a)}`).join('\n') : '');
  const li = (q, a2, x) => `<li><span class="eq">${q}</span><span>${a2}</span>${x ? `<small>${x}</small>` : ''}</li>`, lab = X.$('#pgt'); if (lab) lab.textContent = 'Séance terminée';
  X.$('#stage').innerHTML = nb(`<div class="sum"><div class="finish" aria-hidden="true"></div>
  <div class="sumhead"><div class="big">${l}<small>/${ne}</small></div><div><p class="xpg">+${xp} XP</p><p class="mut">premières lignes justes, en ${mmss(C.dur)}</p></div></div>
  <div class="jsc pg3"><div><span class="sm mut">Première ligne</span><b>${l}/${ne}</b></div><div><span class="sm mut">Calcul</span><b>${c}/${ne}</b></div><div><span class="sm mut">Calculs rapides</span><b>${a}/${na}</b></div></div>
  <p class="verdict">${v}</p>
  ${mids.length ? `<h3>Les signaux à relire</h3>${sigList(mids)}` : ''}
  ${ko.length || ka.length ? `<h3>Corrections</h3><p class="sm mut">Ces questions reviendront demain, avec d’autres nombres.</p><ul class="errl">${ko.map(({ it, r }) => li(it.q, `${r.l ? 'première ligne juste' : `première ligne : <b>${it.v}</b>`} · ${r.c ? 'calcul juste' : `réponse : <b>${it.calc.a}</b>`}`, it.calc.x)).join('')}${ka.map(({ it }) => li(`${it.q} <span class="mut">(${CH[it.ch].title})</span>`, `réponse : <b>${it.a}</b>`, it.x)).join('')}</ul>` : ''}
  ${nx !== null ? `<p class="sm mut">Prochaine séance : ${tourOf(nx) < 2 ? seanceOf(nx).t : 'thèmes mélangés'}.</p>` : ''}
  <div class="row"><a class="btn k" href="#programme">Terminer</a><button class="btn" data-pg="copy">Copier le bilan pour Claude</button></div><p class="hint" id="pgm"></p></div>`);
  window.scrollTo(0, 0);
}

/* ---------- Branchements ---------- */
const suivant = () => { const C = cur(); if (C) { C.i++; C.go = false; save(); suite(); } };
export function init(ctx) {
  X = ctx;
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.pgc !== undefined && P && !P.ans) return repondre(Q().c[+d.pgc]);
    switch (d.pg) {
      case 'new': { const C = cur(); return lancer(C ? C.n : S.prog.n); }
      case 'redo': { if (cur() && cur().n !== +d.n) return X.toast('Termine d’abord ta séance en cours.'); return lancer(+d.n); }
      case 'go': return ouvrir();
      case 'next': return suivant();
      case 'start': { const C = cur(); if (C) { C.go = true; save(); suite(); } return; }
      case 'aide': return aide();
      case 'calc': return calcul();
      case 'card': return suite();
      case 'copy': { const m = X.$('#pgm'); try { navigator.clipboard.writeText(bilan).then(() => { m.textContent = 'Bilan copié : colle-le dans ta conversation avec Claude pour le suivi.'; }, () => { m.textContent = 'Copie bloquée par le navigateur.'; }); } catch (err) { m.textContent = 'Copie bloquée par le navigateur.'; } }
    }
  });
  document.addEventListener('keydown', e => {
    if (!P || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase();
    if (P.ans) { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); P.ph === 'l' ? calcul() : suite(); } return; }
    const j = 'abcde'.indexOf(k); if (j >= 0 && j < Q().c.length) { e.preventDefault(); repondre(Q().c[j]); }
  });
}
