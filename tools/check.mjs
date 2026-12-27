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
  for (const m of METHODS) { if (!ids.has(m.ch)) { bad++; console.log('méthode sans chapitre', m.id); } for (let i = 0; i < 50; i++) { const q = m.q(); if (typeof q !== 'string' || /undefined|NaN/.test(q)) { bad++; console.log('énoncé', m.id, q); break; } } }
  for (let i = 0; i < 3000; i++) { const it = methodItem(i % 2 ? null : rnd(METHODS).ch); n++; if (it.c.length !== 5 || new Set(it.c).size !== 5 || !it.c.includes(it.v)) { bad++; console.log('qcm méthode', it); break; } }
  const conv = {};
  for (const c of CHAPTERS) { let okc = 0; for (let i = 0; i < 200; i++) { const raw = c.gens[rnd(Object.keys(c.gens))](); const it = toTest({ ...raw, s: raw.s ?? raw.a }); if (!it) continue; okc++; n++; if (new Set(it.c).size !== it.c.length || !it.c.includes(it.v) || it.c.some(x => /undefined|NaN/.test(x))) { bad++; console.log('qcm test', c.id, it.q, it.c, it.v); break; } } conv[c.id] = okc / 2; }
  console.log('méthodes/test', n, 'erreurs', bad, '| % convertible en QCM :', Object.entries(conv).map(([k, v]) => k + ' ' + v).join(', '));
  if (bad) process.exitCode = 1;
}

// Séance du jour : cartes de cours, méthodes, test de 15 questions
{
  const J = await import('../js/jour.js');
  const { toTest } = await import('../js/lib.js');
  const { methodItem, methodsOf } = await import('../js/methodes.js');
  const CH = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
  const wk = c => { const ks = Object.keys(c.gens), w = c.w || {}, tot = ks.reduce((s, k) => s + (w[k] || 1), 0); let r = Math.random() * tot; for (const k of ks) { r -= w[k] || 1; if (r < 0) return k; } return ks[0]; };
  const mk = (ch, gk) => { const c = CH[ch]; if (!gk || !c.gens[gk]) gk = wk(c); const it = c.gens[gk](); return { ...it, ch, gk, s: it.s ?? it.a }; };
  let bad = 0, n = 0; const B = J.bank();
  const fail = (m, o) => { bad++; if (bad < 20) console.log('JOUR', m, JSON.stringify(o).slice(0, 300)); };
  for (const [ch, list] of Object.entries(B)) for (const card of list) for (let i = 0; i < 5; i++) {
    const it = J.cardItem(card); n++;
    if (it.kind === 'fc') { if (!it.q || !it.a) fail('fc vide', it); break; }
    if (it.c.length !== 5 || new Set(it.c).size !== 5 || !it.c.includes(it.v) || it.c.some(x => !x || /undefined|NaN/.test(x)) || !it.name) fail('carte', it);
  }
  for (let s = 0; s < 40; s++) {
    const p = J.plan(s);
    if (p.rot.length < 4 || p.rot.some(id => !CH[id])) fail('plan', p);
    const co = J.buildCours(p), me = J.buildMeth(p), te = J.buildTest(p, mk, toTest);
    if (co.length !== J.SIZE.cours || new Set(co.map(x => x.id)).size !== co.length || co.filter(x => x.kind === 'fc').length < 1) fail('cours', co.map(x => x.id));
    if (me.length !== J.SIZE.meth || new Set(me.map(x => x.mid)).size !== me.length) fail('méthode', me.map(x => x.mid));
    if (te.length !== J.SIZE.test || new Set(te.map(x => x.q)).size !== te.length || te.some(x => x.t !== 'qcm' || !x.c.includes(x.v) || new Set(x.c).size !== x.c.length)) fail('test', te.map(x => x.q));
    n += co.length + me.length + te.length;
  }
  // Tous les chapitres reviennent en 5 séances
  const cov = new Set(); for (let s = 0; s < J.GROUPS; s++) J.groupOf(s).forEach(id => cov.add(id));
  if (cov.size !== J.CORE.length) fail('rotation incomplète', [...cov]);
  // Carnet d'erreurs : raté → demain ; puis juste deux fois (à échéance) → sorti
  const { S } = await import('../js/store.js');
  J.qMark('test:vitesse:moy', false); const e = S.daily.q.find(x => x.k === 'test:vitesse:moy');
  if (!e || e.st !== 0) fail('carnet ajout', S.daily.q);
  e.due = '2000-01-01'; J.qMark('test:vitesse:moy', true); if (e.st !== 1) fail('carnet palier', e);
  e.due = '2000-01-01'; J.qMark('test:vitesse:moy', true); if (S.daily.q.some(x => x.k === 'test:vitesse:moy')) fail('carnet sortie', S.daily.q);
  // Méthode reposée à l'identique
  for (const m of (await import('../js/methodes.js')).METHODS) { const it = methodItem(null, m.id); if (it.mid !== m.id) fail('méthode id', m.id); }
  console.log('séance du jour', n, 'erreurs', bad, '| cartes', Object.values(B).flat().length);
  if (bad) process.exitCode = 1;
}
