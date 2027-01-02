// Vérifie tous les générateurs : node tools/check.mjs
import { CHAPTERS } from '../js/chapters/index.js';
import { check, wrongs, pn } from '../js/lib.js';
let errs=0, n=0;
for (const c of CHAPTERS) {
  if (!Array.isArray(c.essentiel) || !c.essentiel.length || !Array.isArray(c.pieges)) { errs++; console.log('ESSENTIEL manquant', c.id); }
  for (const b of c.lesson) { if (typeof b.html==='function') b.html(); }
  const keys=[...Object.keys(c.gens), ...(c.intrus?['intrus']:[]), ...(c.mise?['mise']:[])];
  for (const k of keys) for (let i=0;i<400;i++) {
    let it; try { it = (k==='intrus'||k==='mise')? c[k]() : c.gens[k](); } catch(e){ errs++; console.log('THROW',c.id,k,e.message); break; }
    n++;
    const bad = m => { errs++; if(errs<40) console.log('BAD',c.id,k,m,JSON.stringify(it).slice(0,300)); };
    if (!it.q || it.a==null || !it.t) bad('missing');
    if (/undefined|NaN|Infinity/.test(it.q+it.a+(it.x||'')+(it.c||[]).join())) bad('undef/NaN');
    if (it.t==='qcm') { if (!it.c.includes(it.v)) bad('v not in c'); if (new Set(it.c).size!==it.c.length) bad('dup choices'); if(it.c.length<2) bad('few'); }
    if (it.t==='num') { if (typeof it.v!=='number'||!Number.isFinite(it.v)) bad('v not num'); const typed=String(it.s??it.a).replace('≈ ',''); if(!check(it, typed.split(' ')[0]) && !check(it,typed)) bad('answer display fails check: '+typed); }
    if (it.t==='yn' && typeof it.v!=='boolean') bad('yn');
    if (it.t!=='yn' && k!=='intrus' && k!=='mise') { const w=wrongs({...it,s:it.s??it.a},1); if (w[0]!==undefined && w[0]===(it.s??it.a)) bad('wrong equals right'); }
  }
}
console.log("questions", n, "erreurs", errs); if (errs) process.exit(1);

// « Quelle méthode ? » et conversion en QCM du test chronométré
{
  const { METHODS, methodItem } = await import('../js/methodes.js');
  const { toTest, rnd } = await import('../js/lib.js');
  const ids = new Set(CHAPTERS.map(c => c.id)); let bad = 0, n = 0;
  for (const m of METHODS) { if (!ids.has(m.ch)) { bad++; console.log('méthode sans chapitre', m.id); } for (let i = 0; i < 50; i++) { const q = m.q(); if (typeof q.q !== 'string' || /undefined|NaN/.test(JSON.stringify(q))) { bad++; console.log('énoncé', m.id, q); break; } } }
  for (let i = 0; i < 3000; i++) { const it = methodItem(i % 2 ? null : rnd(METHODS).ch); n++; if (it.c.length !== 5 || new Set(it.c).size !== 5 || !it.c.includes(it.v)) { bad++; console.log('qcm méthode', it); break; } }
  const conv = {};
  for (const c of CHAPTERS) { let okc = 0; for (let i = 0; i < 200; i++) { const raw = c.gens[rnd(Object.keys(c.gens))](); const it = toTest({ ...raw, s: raw.s ?? raw.a }); if (!it) continue; okc++; n++; if (new Set(it.c).size !== it.c.length || !it.c.includes(it.v) || it.c.some(x => /undefined|NaN/.test(x))) { bad++; console.log('qcm test', c.id, it.q, it.c, it.v); break; } } conv[c.id] = okc / 2; }
  console.log('méthodes/test', n, 'erreurs', bad, '| % convertible en QCM :', Object.entries(conv).map(([k, v]) => k + ' ' + v).join(', '));
  if (bad) process.exitCode = 1;
}

// Séance du jour : cours appliqué, méthode puis calcul, test de 15 questions
{
  const J = await import('../js/jour.js');
  const { toTest } = await import('../js/lib.js');
  const { methodItem, METHODS: MS } = await import('../js/methodes.js');
  const CH = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
  const wk = c => { const ks = Object.keys(c.gens), w = c.w || {}, tot = ks.reduce((s, k) => s + (w[k] || 1), 0); let r = Math.random() * tot; for (const k of ks) { r -= w[k] || 1; if (r < 0) return k; } return ks[0]; };
  const mk = (ch, gk) => { const c = CH[ch]; if (!gk || !c.gens[gk]) gk = wk(c); const it = c.gens[gk](); return { ...it, ch, gk, s: it.s ?? it.a }; };
  let bad = 0, n = 0;
  const fail = (m, o) => { bad++; if (bad < 20) console.log('JOUR', m, JSON.stringify(o).slice(0, 300)); };
  const okQcm = x => x && x.t === 'qcm' && x.c.length === 5 && new Set(x.c).size === 5 && x.c.includes(x.v) && !/undefined|NaN|Infinity/.test(JSON.stringify(x));
  // Méthode puis calcul : chaque énoncé a un calcul à 5 choix et une correction chiffrée
  for (const m of MS) for (let i = 0; i < 300; i++) { const it = methodItem(null, m.id); n++; if (it.mid !== m.id || !okQcm(it) || !okQcm(it.calc) || !it.calc.x || it.calc.q !== it.q) { fail('méthode ' + m.id, it); break; } if (/(\d+)\/20/.test(it.calc.c.join(' ')) && it.calc.c.some(c => /^(\d+)\/20$/.test(c) && +c.split('/')[0] > 20)) { fail('note > 20', it.calc.c); break; } }
  for (let s = 0; s < 60; s++) {
    const p = J.plan(s);
    if (p.rot.length < 4 || p.rot.some(id => !CH[id])) fail('plan', p);
    const co = J.buildCours(p, mk, toTest), me = J.buildMeth(p), te = J.buildTest(p, mk, toTest);
    if (co.length !== J.SIZE.cours || co.some(x => !okQcm({ ...x, c: x.c }) && !(x.t === 'qcm' && x.c.includes(x.v))) || new Set(co.map(x => x.q)).size !== co.length) fail('cours', co.map(x => x.q));
    if (co.some(x => !x.x || !CH[x.ch] || !x.gk)) fail('cours sans correction', co.find(x => !x.x));
    if (me.length !== J.SIZE.meth || new Set(me.map(x => x.mid)).size !== me.length || me.some(x => !x.calc)) fail('méthode', me.map(x => x.mid));
    if (te.length !== J.SIZE.test || new Set(te.map(x => x.q)).size !== te.length || te.some(x => x.t !== 'qcm' || !x.c.includes(x.v) || new Set(x.c).size !== x.c.length)) fail('test', te.map(x => x.q));
    const pb = te.filter(x => J.kindOf(x) === 'pb').length; if (pb < 8) fail('test pas assez de problèmes ' + pb, te.map(x => x.gk));
    const firstPb = te.findIndex(x => J.kindOf(x) === 'pb'); if (te.slice(firstPb).some(x => J.kindOf(x) !== 'pb')) fail('ordre du test', te.map(x => J.kindOf(x)));
    n += co.length + me.length + te.length;
  }
  // Tous les chapitres reviennent en 5 séances
  const cov = new Set(); for (let s = 0; s < J.GROUPS; s++) J.groupOf(s).forEach(id => cov.add(id));
  if (cov.size !== J.CORE.length) fail('rotation incomplète', [...cov]);
  // Carnet d'erreurs : raté → demain ; puis juste deux fois (à échéance) → sorti ; ancienne carte de règle retirée
  const { S } = await import('../js/store.js');
  J.qMark('test:vitesse:moy', false); const e = S.daily.q.find(x => x.k === 'test:vitesse:moy');
  if (!e || e.st !== 0) fail('carnet ajout', S.daily.q);
  e.due = '2000-01-01'; J.qMark('test:vitesse:moy', true); if (e.st !== 1) fail('carnet palier', e);
  e.due = '2000-01-01'; J.qMark('test:vitesse:moy', true); if (S.daily.q.some(x => x.k === 'test:vitesse:moy')) fail('carnet sortie', S.daily.q);
  S.daily.q.push({ k: 'cours:geometrie#3#1', st: 0, due: '2000-01-01' }, { k: 'cours:vitesse:moy', st: 0, due: '2000-01-01' });
  const co = J.buildCours(J.plan(0), mk, toTest);
  if (S.daily.q.some(x => x.k.includes('#'))) fail('ancienne carte gardée', S.daily.q);
  if (!co.some(x => x.rk === 'cours:vitesse:moy')) fail('carnet non reposé au cours', co.map(x => x.rk));
  console.log('séance du jour', n, 'erreurs', bad);
  if (bad) process.exitCode = 1;
}

// Programme de 30 minutes : premières lignes, couverture de tous les chapitres, séances complètes
{
  const M = await import('../js/methodes.js'), PR = await import('../js/programme.js'), { S } = await import('../js/store.js'), { toTest } = await import('../js/lib.js');
  const CH = Object.fromEntries(CHAPTERS.map(c => [c.id, c])); let bad = 0, n = 0;
  const fail = (m, o) => { bad++; if (bad < 20) console.log('PROGRAMME', m, JSON.stringify(o).slice(0, 300)); };
  const mk = (ch, gk) => { const c = CH[ch], k = gk && c.gens[gk] ? gk : Object.keys(c.gens)[Math.floor(Math.random() * Object.keys(c.gens).length)], it = c.gens[k](); return { ...it, ch, gk: k, s: it.s ?? it.a }; };
  const okL = it => it.c.length === 4 && new Set(it.c).size === 4 && it.c.includes(it.v) && it.calc.c.length === 5 && new Set(it.calc.c).size === 5 && it.calc.c.includes(it.calc.v) && it.calc.x && !/undefined|NaN|Infinity/.test(JSON.stringify(it));
  for (const m of M.METHODS) { if (!M.SIG[m.id]) fail('signal manquant', m.id); for (let i = 0; i < 400; i++) { const it = M.lineItem(m.id); n++; if (!okL(it)) { fail('première ligne ' + m.id, it); break; } } }
  const ms = PR.SEANCES.flatMap(s => s.m), cs = new Set(PR.SEANCES.flatMap(s => s.ch));
  if (new Set(ms).size !== ms.length || ms.length !== M.METHODS.length || ms.some(id => !M.methodById(id))) fail('méthodes des séances', ms.length + ' / ' + M.METHODS.length);
  for (const c of CHAPTERS) if (!c.bonus && !cs.has(c.id)) fail('chapitre oublié', c.id);
  for (let r = 0; r < 20; r++) for (let k = 0; k < PR.TOTAL; k++) {
    const C = PR.build(k, mk, toTest); n++;
    if (C.obj.items.length !== PR.NB.obj || C.auto.items.length !== PR.NB.auto || (k > 1 && C.rap.items.length !== PR.NB.rap) || (k === 0 && C.pas[0] !== 'sig')) fail('séance ' + k, { o: C.obj.items.length, a: C.auto.items.length, r: C.rap.items.length, p: C.pas });
    if (k < PR.N && PR.SEANCES[k].m.some(id => !C.obj.items.some(it => it.mid === id))) fail('méthode absente, séance ' + k, C.obj.items.map(x => x.mid));
    if ([...C.rap.items, ...C.obj.items].some(it => !okL(it))) fail('énoncé, séance ' + k, C.obj.items.find(it => !okL(it)));
  }
  S.prog.n = 0; const D = PR.dates(); if (Object.keys(D).length !== PR.TOTAL) fail('dates', D);
  console.log('programme', n, 'erreurs', bad); if (bad) process.exitCode = 1;
}
