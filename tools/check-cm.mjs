// Vérifie les conditions minimales : node tools/check-cm.mjs
// Chaque réponse A à E est recalculée sur un ensemble de situations plus large que celui du site,
// et chaque contre-exemple cité dans une correction doit exister vraiment.
import { CM } from '../js/conditions/index.js';
import { conflit, CHOIX, suffit } from '../js/conditions/moteur.js';
const N = +(process.argv[2] || 250); let n = 0, bad = 0; const t0 = Date.now(); let tg = 0;
const fail = (m, it) => { if (++bad < 25) console.log('ERREUR', m, '|', it?.q?.replace(/<[^>]+>/g, ''), '|', it?.a, '|', it?.x?.replace(/<[^>]+>/g, ' ')); };
for (const c of CM) {
  if (!c.id.startsWith('cm-') || !c.essentiel?.length || !c.pieges?.length || !c.lesson?.length) fail('chapitre incomplet ' + c.id);
  for (const [k, f] of Object.entries(c.gens)) {
    const L = {};
    for (let i = 0; i < N; i++) {
      const a = performance.now(); let it; try { it = f(); } catch (e) { fail(`${c.id}/${k} ${e.message}`); break; } tg += performance.now() - a; n++;
      const { spec, un, deux, L: lettre } = it.chk; L[lettre] = (L[lettre] || 0) + 1;
      const W = [...spec.worlds, ...(spec.big ? spec.big() : []), spec.hid];
      const w1 = W.filter(un.p), w2 = W.filter(deux.p), w12 = w1.filter(deux.p), s = [w1, w2, w12].map(w => !conflit(w, spec.ask, spec.hid));
      const vrai = s[0] ? (s[1] ? 'D' : 'A') : s[1] ? 'B' : s[2] ? 'C' : 'E';
      if (vrai !== lettre) fail(`${c.id}/${k} attendu ${vrai}, affiché ${lettre}`, it);
      if (it.v !== CHOIX['ABCDE'.indexOf(lettre)] || it.c.length !== 5) fail('choix', it);
      if (/undefined|NaN|Infinity|null|\[object/.test(it.q + it.x + it.a)) fail('texte', it);
      const y = suffit(it); if (typeof y.v !== 'boolean' || /undefined|NaN/.test(y.q + y.x)) fail('suffit', y);
    }
    console.log(`${c.id}/${k}`.padEnd(32), 'ABCDE'.split('').map(l => `${l} ${String(Math.round((L[l] || 0) / N * 100)).padStart(2)} %`).join('  '));
  }
}
console.log('conditions minimales', n, 'erreurs', bad, '|', (tg / n).toFixed(1), 'ms par question'); if (bad) process.exitCode = 1;
