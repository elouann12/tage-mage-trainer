import { CHAPTERS, PARTS } from './chapters/index.js';
import { S, save, replace, reset, today, streak, last7, markDay, xpFor, level, rank, answer, mastery, stars, errList, BADGES, newBadges, srsUpdate, dueList, nextDue, daysUntil, spdRec, speed, GAPS, dailyStreak } from './store.js';
import { plan, groupOf, buildCours, buildMeth, buildTest, qDue, qLater, qMark, STEPS } from './jour.js';
import { methodItem, methodsOf } from './methodes.js';
import { rnd, shuf, g, fr, esc, check, wrongs, toTest } from './lib.js';
import { CM } from './conditions/index.js';
import { lettre, suffit } from './conditions/moteur.js';

const $ = s => document.querySelector(s);
const app = $('#app');
const CH = Object.fromEntries([...CHAPTERS, ...CM].map(c => [c.id, c]));
// Deux sous-tests : 'calc' (jaune) et 'cm' (conditions minimales, rouge). Les identifiants des chapitres de CM commencent par « cm- ».
const isCm = id => id.startsWith('cm-');
const dueOf = sub => dueList().filter(id => CH[id] && isCm(id) === (sub === 'cm'));
const errOf = sub => errList().filter(([id]) => isCm(id) === (sub === 'cm'));
let SUB = '';   // sous-test affiché, '' sur l'accueil
const PT = Object.fromEntries(PARTS.map((p, i) => [p.id, { ...p, n: i + 1 }]));
const partName = c => { const p = PT[c.part]; return p ? (p.id === 'bonus' ? p.title : `Partie ${p.n} · ${p.title}`) : ''; };
const IDS = [...CHAPTERS, ...CM].map(c => c.id);
const CORE = CHAPTERS.filter(c => !c.bonus);   // chapitres du programme (sans le bonus Alphabet)
const TEST_N = 15, TEST_MS = 20 * 60000;      // format officiel d’un sous-test : 15 questions en 20 minutes
const ICON = {
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2c.6 3.6 5.5 5.7 5.5 11.4A6.5 6.5 0 0 1 5.5 14c0-3 1.6-5 3.1-6.2.1 2 1 3.4 2.4 3.7C10.4 7.8 11 4.6 13 2z" fill="currentColor"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="currentColor"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.2" fill="none" stroke="currentColor" stroke-width="3.6" stroke-dasharray="3.4 2.25"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h1v11H6V10h1zm2 0h6V8a3 3 0 0 0-6 0v2z" fill="currentColor"/></svg>',
};
const GAMES = {
  quiz: { name: 'Quiz', sub: '10 questions, correction détaillée à chaque erreur', xp: 10 },
  chrono: { name: 'Contre-la-montre', sub: '60 secondes pour un maximum de bonnes réponses', xp: 5 },
  vf: { name: 'Vrai ou faux', sub: '45 secondes d’affirmations : tranche vite', xp: 5 },
  paires: { name: 'Paires', sub: 'Associe 6 questions à leur réponse', xp: 3 },
  intrus: { name: 'Trouve l’intrus', sub: '8 séries : une seule réponse ne colle pas', xp: 8 },
  mise: { name: 'Mise en équation', sub: '8 problèmes écrits à traduire en équation, sans calculer', xp: 10 },
  methode: { name: 'Quelle méthode ?', sub: '10 énoncés : reconnais l’outil à utiliser, sans calculer', xp: 8 },
  suffit: { name: 'Suffisant ou pas ?', sub: '10 questions, une seule information à juger à chaque fois', xp: 6 },
};
const GCM = { quiz: { name: 'Série A à E', sub: '10 questions complètes, corrigées étape par étape' }, suffit: GAMES.suffit };
const gname = (c, k) => (c?.cm && GCM[k] ? GCM[k] : GAMES[k]).name;
const avecLettre = (it, v) => it.cm && lettre(v) ? `${lettre(v)} · ${v}` : v;
const dueTxt = d => { const n = daysUntil(d); return n <= 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} jours`; };
const dateFr = d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
const starRow = n => `<span class="stars" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${ICON.star}</i>`).join('')}</span>`;
// Typographie française : espace insécable avant % € ? ! : ; », après «, et entre un nombre et son unité (60 km/h, 30 min, 25 cm²), pour qu'aucun signe ne se retrouve seul en début de ligne.
const nb = t => String(t ?? '').replace(/ ([%€?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (km\/h|m\/s|L\/min|km|cm²|cm³|cm|dm³|m²|m³|mL|cL|dL|min|h|ans|g|L|m|jours|pièces|pages)(?![\wà-ÿ])/g, '$1\u00a0$2');
const qsize = q => { const n = q.replace(/<[^>]+>/g, '').length; return n > 48 ? ' xs' : n > 9 ? ' sm' : ''; };
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function toast(html) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; $('#toasts').append(t); setTimeout(() => t.remove(), 4200); }
function addXp(n) { const L = level(S.xp); S.xp += n; const L2 = level(S.xp); if (L2 > L) toast(`<b>Niveau ${L2}</b> atteint : ${rank(L2)}`); }
function badges() { newBadges(IDS).forEach(n => toast(`<b>Trophée débloqué</b> ${n}`)); }

/* ---------- Barre du haut ---------- */
function topbar() {
  const L = level(S.xp), st = streak(), h = location.hash.slice(1) || 'accueil';
  const gear = ['reglages', ICON.gear + '<span class="dsk"> Réglages</span>'];
  document.body.dataset.sub = SUB;
  const nav = !SUB ? [['calcul', 'Calcul'], ['conditions', 'Conditions minimales'], ['progres', 'Progrès'], gear]
    : SUB === 'cm' ? [['conditions', 'Parcours'], ['conditions-fiches', 'Fiches'], ['conditions-test', 'Test'], ['progres', 'Progrès'], gear] : [['calcul', 'Parcours'], ['jour', 'Séance<span class="dsk"> du jour</span>'], ['revision', 'Fiches'], ['test', 'Test'], ['progres', 'Progrès'], gear];
  $('#tb').innerHTML = `<a class="brand" href="#accueil"><span class="flag" aria-hidden="true"></span><span>Circuit <b>TAGE MAGE</b></span></a>
  <nav aria-label="Navigation">${nav.map(([k, l]) => `<a href="#${k}" ${h === k ? 'aria-current="page"' : ''}${k === 'reglages' ? ' aria-label="Réglages"' : ''}>${l}</a>`).join('')}</nav>
  <div class="pills"><span class="pill fl" title="Jours d’affilée">${ICON.flame}${st}</span><span class="pill lv" title="${g(S.xp)} XP">Niv. ${L}</span></div>`;
}

/* ---------- Accueil : le choix du sous-test ---------- */
function landing() {
  const ms = CORE.map(c => mastery(c.id)).filter(m => m !== null), avg = ms.length ? Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) : null;
  const mcm = CM.map(c => mastery(c.id)).filter(m => m !== null);
  const jc = curJ(), jd = S.daily.hist.some(h => h.d === today()), ex = S.set.exam, jx = ex ? daysUntil(ex) : null;
  app.innerHTML = nb(`<section class="band hero land"><div class="wrap">
  <h1>Révision TAGE MAGE</h1><p class="lead">Choisis le sous-test que tu veux travailler.${jx !== null && jx >= 0 ? ` <b>J − ${jx}</b> avant l’examen.` : ''}</p>
  <div class="doors">
    <article class="door dy"><div class="tiles" aria-hidden="true"><i>%</i><i>÷</i><i>√</i><i>π</i><i>x²</i></div><h2>Calcul</h2>
      <p>${CORE.length} chapitres de cours et de jeux, la séance du jour, les fiches et les tests chronométrés.</p>
      <p class="sm">${avg === null ? 'Pas encore commencé' : `${ms.length} chapitre${ms.length > 1 ? 's' : ''} travaillé${ms.length > 1 ? 's' : ''} · maîtrise ${avg} %`}</p>
      <div class="row"><a class="btn dk" href="#calcul">Ouvrir le calcul</a><a class="btn dl" href="#jour">${jc ? 'Reprendre ma séance' : jd ? 'Séance du jour faite' : 'Séance du jour'}</a></div></article>
    <article class="door dr"><div class="tiles" aria-hidden="true"><i>A</i><i>B</i><i>C</i><i>D</i><i>E</i></div><h2>Conditions minimales</h2>
      <p>Décider si les informations suffisent pour répondre, sans forcément faire le calcul.</p>
      <p class="sm">${CM.length} chapitres pour l’instant${mcm.length ? ` · ${mcm.length} travaillé${mcm.length > 1 ? 's' : ''} · maîtrise ${Math.round(mcm.reduce((a, b) => a + b, 0) / mcm.length)} %` : ''}</p>
      <div class="row"><a class="btn dw" href="#conditions">Ouvrir les conditions minimales</a></div></article>
  </div></div></section>`);
}

/* ---------- Conditions minimales ---------- */
const REP = [['A', 'L’info (1) suffit seule', 'l’info (2) seule ne suffit pas'], ['B', 'L’info (2) suffit seule', 'l’info (1) seule ne suffit pas'], ['C', 'Il faut les deux ensemble', 'aucune ne suffit seule'], ['D', 'Chacune suffit seule', 'l’info (1) comme l’info (2)'], ['E', 'Même ensemble, ça ne suffit pas', 'plusieurs réponses restent possibles']];
const cmRep = () => `<ul class="cmr">${REP.map(([l, a, b]) => `<li><b>${l}</b><span><strong>${a}</strong><br><span class="mut">${b}</span></span></li>`).join('')}</ul>`;
function conditions() {
  const ms = CM.map(c => mastery(c.id)).filter(m => m !== null), avg = ms.length ? Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) : null, lus = CM.filter(c => S.read[c.id]).length;
  const due = dueOf('cm'), errs = errOf('cm').length, last = S.tests.filter(t => t.pool === 'cm').pop();
  app.innerHTML = nb(`<section class="band hero"><div class="wrap"><a class="back" href="#accueil">← Accueil</a><h1>Conditions minimales</h1></div><div class="wrap cmh">
    <div class="hc defi"><p class="sm">Tous les chapitres mélangés</p><h2>Série A à E</h2><p class="sm">10 questions complètes. La correction détaille chaque étape, même quand tu as juste.</p><button class="btn y" data-go="mix" data-sub="cm">Lancer la série</button></div>
    <div class="hc"><p class="sm">Le réflexe de base</p><h2>Suffisant ou pas ?</h2><p class="sm">Une question, une seule information : suffit-elle ? Commence par là.</p><button class="btn y" data-go="mix" data-sub="cm" data-gm="suffit">Jouer</button></div>
    <div class="hc"><p class="sm">15 questions, 20 minutes</p><h2>Test chronométré</h2><p class="sm">${last ? `Dernier : ${last.ok}/${last.n} le ${dateFr(last.d)}.` : 'Le format exact du sous-test. Garde-le pour quand tu auras vu les 6 chapitres.'}</p><a class="btn y" href="#conditions-test">Préparer un test</a></div>
  </div></section>
  <section class="band"><div class="wrap">
    ${due.length ? `<div class="card pad due hot"><h2>À revoir aujourd’hui</h2><div class="chips">${due.map(id => `<span class="chip">${CH[id].short} · ${CH[id].title}</span>`).join('')}</div><button class="btn y" data-go="srs" data-sub="cm">Lancer la révision espacée</button></div>` : ''}
    ${errs ? `<div class="revc"><div><b>${errs} type${errs > 1 ? 's' : ''} de questions à revoir</b><p class="sm mut">Tes erreurs reviennent ici jusqu’à ce que tu y répondes juste.</p></div><button class="btn k" data-go="rev" data-sub="cm">Réviser mes erreurs</button></div>` : ''}
    <div class="sh"><h2>Ton parcours</h2><p class="mut">Dans l’ordre d’AST Prep. ${lus} cours lu${lus > 1 ? 's' : ''} sur ${CM.length}${avg !== null ? ` · maîtrise ${avg} %` : ''}. La suite s’ajoutera au fil de tes cours.</p></div>
    <ol class="track">${CM.map(chapRow).join('')}</ol>
    <article class="blk cmmemo"><h2>Les 5 réponses, toujours les mêmes</h2>${cmRep()}</article>
  </div></section>`);
}
function cmFiches() {
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><a class="back noprint" href="#conditions">← Conditions minimales</a><h1>Fiches</h1>
  <p class="lead">L’essentiel et les pièges de chaque chapitre. Relis une fiche à voix haute, puis fais ses 5 questions.</p><div class="row l noprint"><button class="btn" data-print>Imprimer ou enregistrer en PDF</button></div></div></section>
  <section class="band"><div class="wrap"><div class="revgrid">${CM.map(ficheCh).join('')}</div></div></section>`);
}
function cmTest() {
  const hist = S.tests.filter(t => t.pool === 'cm').slice(-10).reverse();
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><a class="back" href="#conditions">← Conditions minimales</a><h1>Test chronométré</h1>
  <p class="lead">Le format du sous-test : 15 questions en 20 minutes, soit 80 secondes par question en moyenne. Pas de correction avant la fin.</p></div></section>
  <section class="band"><div class="wrap narrow">
   <div class="card pad"><h2>Avant de commencer</h2><ul class="rl"><li>Juge (1) seule, puis (2) seule en oubliant (1), puis les deux seulement si aucune ne suffit.</li><li>Dès que tu sais qu’une information suffit, passe à la suite : le calcul exact ne rapporte rien.</li><li>Une mauvaise réponse ne retire pas de points : ne laisse aucune case vide.</li><li>Le score affiché est ton nombre de bonnes réponses sur 15, pas une note officielle.</li></ul>
    <div class="row l"><button class="btn y" data-test="cm">Lancer le test · ${CM.length} chapitres</button></div></div>
   <div class="card pad"><h2>Mes tests</h2>${hist.length ? `<ul class="thist">${hist.map(testLi).join('')}</ul>` : '<p class="mut">Aucun test pour l’instant.</p>'}</div>
  </div></section>`);
}
const testLi = t => `<li><span>${dateFr(t.d)}</span><span class="tbar"><i style="width:${t.ok / t.n * 100}%"></i></span><b>${t.ok}/${t.n}</b><span class="sm mut">${t.blank ? t.blank + ' vide' + (t.blank > 1 ? 's' : '') + ' · ' : ''}${mmss(t.dur * 1000)}</span></li>`;
const ficheCh = c => `<article class="rev" id="r-${c.id}">
    <div class="revh"><span class="rnode">${c.short}</span><div><p class="sm mut">${c.label} · ${c.tag}</p><h2>${c.title}</h2></div></div>
    <ul class="ess">${(c.essentiel || []).map(([k, v]) => `<li><b>${k}</b><span>${v}</span></li>`).join('')}</ul>
    ${c.pieges?.length ? `<div class="pie"><b>Pièges</b><ul>${c.pieges.map(p => `<li>${p}</li>`).join('')}</ul></div>` : ''}
    <div class="row l noprint"><button class="btn k sm" data-q5="${c.id}">5 questions</button><a class="btn sm" href="#${c.id}">Cours complet</a></div></article>`;

/* ---------- Calcul : tableau de bord et parcours ---------- */
function home() {
  const L = level(S.xp), cur = S.xp - xpFor(L), need = xpFor(L + 1) - xpFor(L), st = streak(), errs = errOf('calc').length;
  const jc = curJ(), jd = S.daily.hist.some(h => h.d === today()), jp = jc ? jc.plan : plan();
  const got = BADGES.filter(b => S.badges[b[0]]);
  app.innerHTML = `
  <section class="band hero"><div class="wrap"><a class="back" href="#accueil">← Accueil</a><h1>Calcul</h1></div><div class="wrap hg">
    <div class="hc lvl"><p class="sm">${rank(L)}</p><p class="hbig">Niveau ${L}</p><div class="xpbar"><i style="width:${cur / need * 100}%"></i></div><p class="sm">${g(S.xp)} XP · encore ${g(need - cur)} pour le niveau ${L + 1}</p></div>
    <div class="hc stk"><div class="fl">${ICON.flame}<span class="hbig">${st}</span></div><p class="sm">jour${st > 1 ? 's' : ''} d’affilée${st ? '' : ' : lance une session aujourd’hui'}</p><div class="week">${last7().map(d => `<span class="${S.days.includes(d.k) ? 'on' : ''} ${d.k === today() ? 'td' : ''}" title="${d.l}">${d.l.slice(0, 2)}</span>`).join('')}</div></div>
    <div class="hc defi"><p class="sm">Séance du jour · 30 min</p><h2>${jc ? `En cours : étape ${Math.min(jc.step, 2) + 1} sur 3` : jd ? 'Séance faite aujourd’hui' : 'Cours, méthode, puis test de 15 questions'}</h2><p class="sm">${jp.rot.map(id => CH[id].title).join(', ')}${jp.weak.length ? ' + tes points faibles' : ''}</p><a class="btn y" href="#jour">${jc ? 'Reprendre la séance' : jd ? 'Voir ma séance' : 'Commencer la séance'}</a></div>
  </div></section>
  ${smartBand()}
  <section class="band revcta"><div class="wrap"><div class="ctabox"><div><h2>Tu reprends après une pause ?</h2><p class="mut">Révision express : l’essentiel et les pièges de tous les chapitres sur une seule page, puis un quiz de 20 questions qui les fait tous tourner.</p></div><div class="row"><a class="btn k" href="#revision">Ouvrir la révision</a><button class="btn y" data-go="mix">Quiz de révision</button></div></div></div></section>
  <section class="band"><div class="wrap">
    <div class="sh"><h2>Ton parcours</h2><p class="mut">${PARTS.length - 1} grandes parties, des automatismes aux problèmes. Dans chaque chapitre : lis le cours, puis joue jusqu’aux 3 étoiles (10/10 au quiz).</p></div>
    <nav class="pnav" aria-label="Parties">${PARTS.map(p => `<button class="chipb" data-to="p-${p.id}"><b>${p.id === 'bonus' ? '★' : PT[p.id].n}</b> ${p.title}</button>`).join('')}</nav>
    ${errs ? `<div class="revc"><div><b>${errs} type${errs > 1 ? 's' : ''} de questions à revoir</b><p class="sm mut">Tes erreurs reviennent ici jusqu’à ce que tu y répondes juste.</p></div><button class="btn k" data-go="rev">Réviser mes erreurs</button></div>` : ''}
    ${PARTS.map(partBlock).join('')}
  </div></section>
  <section class="band alt"><div class="wrap"><div class="sh row2"><h2>Trophées</h2><a href="#progres">${got.length} / ${BADGES.length} · tout voir</a></div>
    <div class="bdg">${BADGES.slice(0, 8).map(badge).join('')}</div></div></section>`;
}
function smartBand() {
  const due = dueOf('calc'), nx = CHAPTERS.map(c => S.srs[c.id]?.due).filter(d => d > today()).sort()[0], last = S.tests.filter(t => t.pool !== 'cm').pop();
  const dueBox = due.length ? `<h2>À revoir aujourd’hui</h2><p class="sm">${due.length} chapitre${due.length > 1 ? 's' : ''} arrivé${due.length > 1 ? 's' : ''} à échéance : c’est le bon moment pour les ancrer.</p><div class="chips">${due.slice(0, 6).map(id => `<span class="chip">${CH[id].short} · ${CH[id].title}</span>`).join('')}${due.length > 6 ? `<span class="chip">+ ${due.length - 6}</span>` : ''}</div><button class="btn y" data-go="srs">Lancer la révision espacée</button>`
    : nx ? `<h2>Rien à revoir aujourd’hui</h2><p class="sm">Prochain rappel ${dueTxt(nx)} (${dateFr(nx)}). Profite-en pour avancer dans le parcours.</p>`
      : `<h2>Révision espacée</h2><p class="sm">Dès ta première partie, chaque chapitre joué revient au bon moment : 1, 3, 7, 14, 30 puis 60 jours si tu le réussis, le lendemain si tu le rates.</p>`;
  return `<section class="band smart"><div class="wrap sg">
    <div class="card pad due ${due.length ? 'hot' : ''}">${dueBox}</div>
    <div class="card pad"><h2>Quelle méthode ?</h2><p class="sm mut">Lis l’énoncé, choisis l’outil, sans calculer. Le réflexe qui fait gagner du temps le jour J.</p><button class="btn k" data-go="meth">10 énoncés mélangés</button></div>
    <div class="card pad"><h2>Test chronométré</h2><p class="sm mut">15 questions en 20 minutes, comme un sous-test.${last ? ` Dernier : ${last.ok}/${last.n} le ${dateFr(last.d)}.` : ''}</p><a class="btn k" href="#test">Préparer un test</a></div>
  </div></section>`;
}
function partBlock(p) {
  const cs = p.list, full = cs.filter(c => stars(c.id) === 3).length, ms = cs.map(c => mastery(c.id)).filter(m => m !== null), avg = ms.length ? Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) : null;
  return `<section class="part" id="p-${p.id}"><div class="ph"><span class="pn">${p.id === 'bonus' ? '★' : PT[p.id].n}</span><div><p class="sm mut">${p.id === 'bonus' ? 'Bonus' : 'Partie ' + PT[p.id].n} · ${cs.length} chapitre${cs.length > 1 ? 's' : ''}${avg !== null ? ` · maîtrise ${avg} %` : ''}${full ? ` · ${full} à 3 étoiles` : ''}</p><h3>${p.title}</h3><p class="sm mut">${p.sub}</p></div></div>
  <ol class="track">${cs.map(chapRow).join('')}</ol></section>`;
}
function chapRow(c) {
  const st = stars(c.id), m = mastery(c.id);
  return `<li class="tr ${st ? 'lit' : ''} ${st === 3 ? 'full' : ''}"><a class="node" href="#${c.id}" aria-label="${c.label}">${c.short}</a>
  <div class="card trc"><div class="trh"><div><p class="sm mut">${c.label} · ${c.tag}</p><h3><a href="#${c.id}">${c.title}</a></h3></div>${starRow(st)}</div>
  <p class="mut">${c.intro}</p>
  <div class="mbar" title="Maîtrise"><i style="width:${m ?? 0}%"></i></div>
  <div class="trf"><p class="sm mut">${m === null ? 'Pas encore joué' : `Maîtrise ${m} %`}${S.read[c.id] ? ' · cours lu' : ''}</p><div class="row"><a class="btn" href="#${c.id}">Cours</a><a class="btn k" href="#${c.id}-jeux">Jouer</a></div></div></div></li>`;
}
function badge([id, name, how]) { const d = S.badges[id]; return `<div class="badge ${d ? 'on' : ''}"><span class="bi">${d ? ICON.star : ICON.lock}</span><div><b>${name}</b><p class="sm mut">${how}${d ? ' · ' + new Date(d + 'T12:00').toLocaleDateString('fr-FR') : ''}</p></div></div>`; }

/* ---------- Chapitre : cours et jeux ---------- */
function chapter(c, tab) {
  const m = mastery(c.id), e = errList(c.id).length;
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><a class="back" href="${c.cm ? '#conditions' : '#calcul'}">← ${c.cm ? 'Conditions minimales' : 'Calcul'}</a>
    <p class="sm">${c.label} · ${c.cm ? c.tag : partName(c)}</p><h1>${c.title}</h1><p class="lead">${c.intro}</p>
    <div class="chs">${starRow(stars(c.id))}<span>${m === null ? 'Pas encore joué' : `Maîtrise ${m} %`}</span>${e ? `<span>${e} erreur${e > 1 ? 's' : ''} à revoir</span>` : ''}${S.srs[c.id] ? `<span>Prochaine révision : ${dueTxt(S.srs[c.id].due)}</span>` : ''}</div>
    <div class="tabs" role="tablist"><a role="tab" href="#${c.id}" aria-selected="${tab !== 'jeux'}">Cours</a><a role="tab" href="#${c.id}-jeux" aria-selected="${tab === 'jeux'}">Jeux</a></div></div></section>
  <section class="band"><div class="wrap">${tab === 'jeux' ? gamesGrid(c) : lesson(c)}</div></section>`);
}
function block(b) {
  const html = typeof b.html === 'function' ? b.html() : b.html || '';
  return `<article class="blk"><h2>${b.h}</h2>${b.p ? `<p>${b.p}</p>` : ''}
  ${b.rules ? `<div class="rules">${b.rules.map(([k, r, e]) => `<div class="rule"><b class="rk">${k}</b><div><p>${r}</p>${e ? `<p class="ex">${e}</p>` : ''}</div></div>`).join('')}</div>` : ''}
  ${html}${b.tip ? `<p class="call tip"><b>Astuce</b> ${b.tip}</p>` : ''}${b.trap ? `<p class="call trap"><b>Piège</b> ${b.trap}</p>` : ''}
  ${b.check ? `<div class="chk"><p><b>Teste-toi</b> ${b.check.q}</p><button class="btn sm" data-reveal>Voir la réponse</button><p class="ans" hidden>${b.check.a}</p></div>` : ''}</article>`;
}
function lesson(c) {
  return `<div class="lesson">${c.lesson.map(block).join('')}
  <div class="endl">${S.read[c.id] ? `<p>Cours lu le ${new Date(S.read[c.id] + 'T12:00').toLocaleDateString('fr-FR')}.</p>` : '<p>Tu as tout lu ? Valide pour gagner 20 XP.</p>'}
  <div class="row">${S.read[c.id] ? '' : `<button class="btn" data-read="${c.id}">J’ai lu ce cours · +20 XP</button>`}<a class="btn k" href="#${c.id}-jeux">Passer aux jeux</a></div></div></div>`;
}
function gamesGrid(c) {
  const list = c.cm ? Object.entries(GCM) : Object.entries(GAMES).filter(([k]) => k !== 'suffit' && (k !== 'intrus' || c.intrus) && (k !== 'mise' || c.mise) && (k !== 'paires' || !c.noPairs) && (k !== 'methode' || methodsOf(c.id).length > 1));
  const rec = k => { const v = S.best[c.id + ':' + k]; if (v == null) return 'Pas encore joué'; return k === 'quiz' ? `Meilleur : ${v} %` : k === 'paires' ? `Record : ${mmss(v)}` : `Record : ${v}`; };
  const e = errList(c.id).length;
  return `<div class="games">${list.map(([k, gm]) => `<button class="game card" data-game="${k}" data-ch="${c.id}"><span class="gn">${gm.name}</span><span class="mut">${gm.sub}</span><span class="sm grec">${rec(k)}</span></button>`).join('')}
  ${e ? `<button class="game card dark" data-go="rev" data-only="${c.id}"><span class="gn">Mes erreurs</span><span>${e} type${e > 1 ? 's' : ''} de questions ratées dans ce chapitre</span><span class="sm grec">Une erreur disparaît quand tu y réponds juste</span></button>` : ''}</div>`;
}

/* ---------- Moteur de jeu ---------- */
let R = null, tick = null, tmo = null, J = null;   // J : carte en cours de la séance du jour
function stopRun() { clearInterval(tick); clearTimeout(tmo); R = null; J = null; }
function wkey(c) { const w = c.w || {}, ks = Object.keys(c.gens), tot = ks.reduce((s, k) => s + (w[k] || 1), 0); let r = Math.random() * tot; for (const k of ks) { r -= w[k] || 1; if (r < 0) return k; } return ks[0]; }
function mkItem(c, k) {
  if (k === 'methode') return methodsOf(c.id).length ? methodItem(c.id) : methodItem();
  if (k === 'intrus' || k === 'mise') { if (!c[k]) k = null; else return { ...c[k](), ch: c.id, gk: k }; }
  const une = k === 'suffit'; if (!k || !c.gens[k]) k = wkey(c);
  if (une) return { ...suffit(c.gens[k]()), ch: c.id, gk: k };
  const it = c.gens[k](); return { ...it, ch: c.id, gk: k, s: it.s ?? it.a };
}
function genItem() {
  const s = R.src;
  if (s.kind === 'rev') { const e = s.only ? errList(s.only) : errOf(s.sub); if (e.length) { const tot = e.reduce((a, b) => a + b[1], 0); let r = Math.random() * tot, id = e[0][0]; for (const [k, n] of e) { r -= n; if (r < 0) { id = k; break; } } const i = id.indexOf(':'), c = CH[id.slice(0, i)]; if (c) return mkItem(c, id.slice(i + 1)); } }
  if (R.game === 'methode') return methodItem(s.kind === 'chap' ? s.id : null);
  if (s.kind === 'srs') { if (!R.rot) { R.rot = shuf(dueOf(s.sub)); R.gi = 0; } const id = R.rot[R.gi++ % R.rot.length], e = errList(id); return e.length && Math.random() < 0.5 ? mkItem(CH[id], rnd(e)[0].split(':')[1]) : mkItem(CH[id]); }
  if (s.kind === 'mix' && !R.rot) { R.rot = shuf(s.sub === 'cm' ? CM : CHAPTERS); R.gi = 0; }
  const c = s.kind === 'chap' ? CH[s.id] : s.kind === 'mix' ? R.rot[R.gi++ % R.rot.length] : rnd(CHAPTERS);
  return R.game === 'intrus' || R.game === 'mise' || R.game === 'suffit' ? mkItem(c, R.game) : mkItem(c);
}
function uniqueItems(n) { const out = []; for (let i = 0; i < n; i++) { let it, t = 0; do it = genItem(); while (out.some(o => o.q === it.q) && ++t < 8); out.push(it); } return out; }
function title() { return R.src.kind === 'mix' && R.src.sub === 'cm' ? `${GCM[R.game]?.name || 'Série A à E'} · tous chapitres` : R.src.kind === 'meth' ? 'Quelle méthode ? · tous chapitres' : R.src.kind === 'srs' ? 'Révision espacée' : R.src.kind === 'test' ? 'Test chronométré · 15 questions' : R.src.kind === 'defi' ? 'Défi du jour' : R.src.kind === 'mix' ? 'Révision express' : R.src.kind === 'rev' ? 'Révision des erreurs' : R.src.n ? `${CH[R.src.id].title} · ${R.src.n} questions` : `${CH[R.src.id].title} · ${gname(CH[R.src.id], R.game)}`; }
function start(src, game) {
  stopRun();
  if (src.kind === 'rev' && !(src.only ? errList(src.only) : errOf(src.sub)).length) { toast('Aucune erreur à revoir pour l’instant.'); return; }
  if (src.kind === 'srs' && !dueOf(src.sub).length) { toast('Rien à revoir aujourd’hui.'); return; }
  R = { src, game, i: 0, res: [], t0: Date.now(), ans: false, items: [] };
  app.innerHTML = `<section class="band play"><div class="wrap pw"><div class="ptop"><button class="lnk" data-quit>← Quitter</button><span>${title()}</span></div><div class="stage" id="stage" aria-live="polite"></div></div></section>`;
  window.scrollTo(0, 0);
  if (game === 'paires') return startPairs();
  if (game === 'test') return startTest();
  if (game === 'chrono' || game === 'vf') R.end = Date.now() + (game === 'vf' ? 45000 : 60000);
  else R.items = uniqueItems(game === 'intrus' || game === 'mise' ? 8 : src.kind === 'rev' ? Math.min(10, Math.max(5, (src.only ? errList(src.only) : errOf(src.sub)).length * 2)) : src.kind === 'srs' ? Math.min(20, Math.max(8, dueOf(src.sub).length * 4)) : src.kind === 'mix' ? (src.sub === 'cm' ? 10 : 20) : src.n || 10);
  tick = setInterval(clock, 200);
  game === 'vf' ? askVF() : ask();
}
const timed = () => R && (R.game === 'chrono' || R.game === 'vf');
function progress() {
  if (timed()) return `<div class="bar"><b id="bar"></b></div>`;
  return `<div class="scale">${R.items.map((_, j) => `<i class="${j < R.res.length ? (R.res[j].ok ? 'ok' : 'ko') : j === R.i ? 'now' : ''}"></i>`).join('')}</div>`;
}
function head() {
  const ok = R.res.filter(r => r.ok).length;
  return timed() ? `<span>${ok} bonne${ok > 1 ? 's' : ''} réponse${ok > 1 ? 's' : ''}</span>` : `<span>Question ${R.i + 1} / ${R.items.length}${R.src.kind !== 'chap' ? ' · ' + CH[R.items[R.i].ch].title : ''}</span>`;
}
function ask() {
  if (R.game === 'chrono' && R.i >= R.items.length) R.items.push(genItem());
  const it = R.items[R.i]; R.ans = false; R.tq = Date.now();
  const L = 'ABCDE';
  const zone = it.t === 'yn' ? `<div class="yn"><button data-yn="1">Oui <small class="kbd">O</small></button><button data-yn="0">Non <small class="kbd">N</small></button></div>`
    : it.t === 'qcm' ? `<div class="qcm">${it.c.map((c, j) => `<button data-qc="${j}"><b>${L[j]}</b><span>${c}</span></button>`).join('')}</div>`
      : `<form class="ans" id="f" autocomplete="off">${it.neg ? '<button type="button" class="neg" data-neg aria-label="Changer le signe">±</button>' : ''}<input id="in" ${it.t === 'num' ? 'inputmode="decimal"' : 'autocapitalize="characters" maxlength="1"'} aria-label="Ta réponse" placeholder="${it.t === 'let' ? 'Une lettre' : it.pct ? 'En % (ex. 25)' : 'Ta réponse'}"><button class="btn k" id="go">Valider</button></form>`;
  $('#stage').innerHTML = nb(`<div class="top">${head()}<span class="clock" id="clock"></span></div>${progress()}
  <div class="read"><div class="q${qsize(it.q)}">${it.q}</div></div>${zone}<div class="fb" id="fb"></div>
  <p class="hint kbd">${it.t === 'yn' ? 'Touches O / N' : it.t === 'qcm' ? 'Touches ' + 'ABCDE'.slice(0, it.c.length).split('').join(', ') : 'Entrée pour valider'}</p>`);
  clock(); const inp = $('#in'); if (inp) inp.focus({ preventScroll: true });
}
function respond(val) {
  if (!R || R.done) return; const it = R.items[R.i];
  if (R.ans) return next();
  if ((it.t === 'num' || it.t === 'let') && String(val).trim() === '') return;
  const ok = check(it, val); R.ans = true;
  const dt = Date.now() - R.tq; R.res.push({ it, ok, val, dt }); answer(it.ch, it.gk, ok);
  if (R.game === 'quiz' || R.game === 'chrono') spdRec(it.ch, dt, ok);   // vitesse de calcul (pas la lecture des jeux de méthode)
  save();
  const inp = $('#in'); if (inp) { inp.classList.add(ok ? 'ok' : 'ko'); inp.readOnly = true; $('#go').textContent = 'Suivant'; }
  document.querySelectorAll('[data-yn]').forEach(b => { if ((b.dataset.yn === '1') === val) b.classList.add(ok ? 'ok' : 'ko'); else if (!ok && (b.dataset.yn === '1') === it.v) b.classList.add('ok'); });
  document.querySelectorAll('[data-qc]').forEach(b => { const c = it.c[+b.dataset.qc]; if (c === it.v) b.classList.add('ok'); else if (c === val) b.classList.add('ko'); });
  const xp = R.src.kind === 'chap' || R.game === 'methode' || R.game === 'suffit' ? GAMES[R.game].xp : 10;
  if (it.cm) {   // conditions minimales : la correction s'affiche toujours, même juste (on peut tomber sur la bonne lettre par hasard)
    $('#fb').innerHTML = nb(`<div class="cmx">${ok ? `<span class="ok">Juste</span> <span class="xpf">+${xp} XP</span>` : `<span class="ko">Faux.</span> Réponse : <b>${it.a}</b>.`} ${it.x}</div><button class="btn k" data-nx>Suivant</button>`);
    return;
  }
  $('#fb').innerHTML = nb(ok ? `<span class="ok">Juste</span> <span class="xpf">+${xp} XP</span>` : `<span class="ko">Faux.</span> Réponse : <b>${it.a}</b>. ${it.x || ''}${R.game === 'chrono' ? '' : '<br><button class="btn k" data-nx>Suivant</button>'}`);
  if (ok || R.game === 'chrono') tmo = setTimeout(next, ok ? (R.game === 'chrono' ? 250 : 550) : 1800);
}
function next() {
  clearTimeout(tmo); if (!R || R.done) return; R.i++;
  if (timed() ? Date.now() >= R.end : R.i >= R.items.length) return finish();
  R.game === 'vf' ? askVF() : ask();
}
function clock() {
  if (!R || R.done) return; const c = $('#clock');
  if (R.end) { const left = Math.max(0, R.end - Date.now()), tot = R.game === 'vf' ? 45000 : 60000; if (c) c.textContent = Math.ceil(left / 1000) + ' s'; const b = $('#bar'); if (b) b.style.width = (left / tot * 100) + '%'; if (!left) finish(); }
  else if (c) c.textContent = mmss(Date.now() - R.t0);
}

// Révision espacée : chaque chapitre touché par la partie est replanifié selon son taux de réussite.
function srsFrom(res) { const by = {}; for (const r of res) { const ch = r.it.ch; if (!CH[ch] || CH[ch].bonus) continue; (by[ch] = by[ch] || [0, 0])[1]++; if (r.ok) by[ch][0]++; } for (const [ch, [o, n]] of Object.entries(by)) srsUpdate(ch, o, n); }

/* Vrai ou faux */
function askVF() {
  const it = genItem(); R.ans = false; R.tq = Date.now();
  let stmt, truth;
  if (it.t === 'yn') { stmt = it.vf || it.q; truth = it.v; }
  else { const w = wrongs(it, 1); truth = !w.length || Math.random() < 0.5; stmt = `${it.q.replace(/ \?$/, '')} → <b>${truth ? it.s : w[0]}</b>`; }
  R.cur = { it, truth, stmt };
  $('#stage').innerHTML = `<div class="top">${head()}<span class="clock" id="clock"></span></div>${progress()}
  <div class="read"><div class="q sm">${nb(stmt)}</div></div>
  <div class="vf"><button data-vf="0" class="f">Faux <small class="kbd">F</small></button><button data-vf="1" class="v">Vrai <small class="kbd">V</small></button></div><div class="fb" id="fb"></div><p class="hint kbd">Touches F / V ou flèches ← →</p>`;
  clock();
}
function respondVF(b) {
  if (!R || R.done || R.ans) return; const { it, truth, stmt } = R.cur, ok = b === truth; R.ans = true;
  R.res.push({ it: { ...it, q: stmt, a: truth ? 'Vrai' : `Faux (bonne réponse : ${it.a})` }, ok, val: b ? 'Vrai' : 'Faux', dt: Date.now() - R.tq });
  answer(it.ch, it.gk, ok); save();
  const st = $('#stage'); st.classList.remove('fok', 'fko'); void st.offsetWidth; st.classList.add(ok ? 'fok' : 'fko');
  $('#fb').innerHTML = nb(ok ? '<span class="ok">Juste</span> <span class="xpf">+5 XP</span>' : `<span class="ko">Faux.</span> ${truth ? 'C’était vrai.' : `Bonne réponse : <b>${it.a}</b>.`}`);
  tmo = setTimeout(next, ok ? 300 : 1400);
}

/* Paires */
function startPairs() {
  const c = CH[R.src.id], pool = []; let t = 0;
  while (pool.length < 6 && t++ < 300) { const it = mkItem(c); if (!['num', 'let'].includes(it.t) || String(it.s).length > 12 || it.q.length > 40) continue; if (pool.some(p => p.q === it.q || p.s === it.s)) continue; pool.push(it); }
  R.pairs = pool; R.left = shuf(pool.map((_, i) => i)); R.right = shuf(pool.map((_, i) => i)); R.done2 = new Set(); R.sel = null; R.miss = 0;
  tick = setInterval(() => { const c2 = $('#clock'); if (c2 && R) c2.textContent = mmss(Date.now() - R.t0); }, 250);
  drawPairs();
}
function drawPairs() {
  $('#stage').innerHTML = `<div class="top"><span>${R.done2.size} / ${R.pairs.length} paires · ${R.miss} erreur${R.miss > 1 ? 's' : ''}</span><span class="clock" id="clock">${mmss(Date.now() - R.t0)}</span></div>
  <p class="hint" style="margin:14px 0">Touche une question, puis sa réponse.</p>
  <div class="pairs"><div class="pcol">${R.left.map(i => `<button data-pl="${i}" class="${R.done2.has(i) ? 'done' : ''} ${R.sel === i ? 'sel' : ''}" ${R.done2.has(i) ? 'disabled' : ''}>${nb(R.pairs[i].q)}</button>`).join('')}</div>
  <div class="pcol">${R.right.map(i => `<button data-pr="${i}" class="${R.done2.has(i) ? 'done' : ''}" ${R.done2.has(i) ? 'disabled' : ''}>${nb(R.pairs[i].s)}</button>`).join('')}</div></div>`;
}
function pickPair(side, i) {
  if (side === 'l') { R.sel = i; return drawPairs(); }
  if (R.sel === null) return;
  const l = R.sel, it = R.pairs[l];
  if (i === l) { R.done2.add(i); R.res.push({ it, ok: true, val: it.s, dt: 0 }); answer(it.ch, it.gk, true); }
  else { R.miss++; R.res.push({ it, ok: false, val: R.pairs[i].s, dt: 0 }); answer(it.ch, it.gk, false); const b = document.querySelector(`[data-pr="${i}"]`); if (b) { b.classList.add('shake', 'ko'); setTimeout(drawPairs, 350); } }
  R.sel = null; save();
  if (R.done2.size === R.pairs.length) return finish();
  if (i === l) drawPairs();
}

/* Test chronométré : 15 questions à 5 choix en 20 minutes, sans correction avant la fin. */
function testPool() { if (R.src.pool === 'cm') return CM; const played = CORE.filter(c => S.chap[c.id]); return R.src.pool === 'played' && played.length >= 3 ? played : CORE; }
function startTest() {
  const pool = shuf(testPool()), out = []; let k = 0, t = 0;
  while (out.length < TEST_N && t++ < 400) { const c = pool[k++ % pool.length], it = toTest(mkItem(c)); if (it && !out.some(o => o.q === it.q)) out.push(it); }
  R.items = out; R.sel = out.map(() => null); R.spent = out.map(() => 0); R.end = R.t0 + TEST_MS; R.tq = Date.now();
  tick = setInterval(testClock, 250); drawTest();
}
function leaveQ() { R.spent[R.i] += Date.now() - R.tq; R.tq = Date.now(); }
function drawTest() {
  const it = R.items[R.i], L = 'ABCDE', nAns = R.sel.filter(x => x !== null).length;
  $('#stage').innerHTML = nb(`<div class="top"><span>Question ${R.i + 1} / ${R.items.length} · ${nAns} répondue${nAns > 1 ? 's' : ''}</span><span class="clock" id="clock"></span></div>
  <div class="bar"><b id="bar"></b></div><p class="pace" id="pace"></p>
  <div class="tnav" aria-label="Aller à la question">${R.items.map((_, j) => `<button data-tq="${j}" class="${R.sel[j] !== null ? 'done' : ''} ${j === R.i ? 'cur' : ''}" aria-label="Question ${j + 1}${R.sel[j] !== null ? ', répondue' : ''}">${j + 1}</button>`).join('')}</div>
  <div class="read"><div class="q${qsize(it.q)}">${it.q}</div></div>
  <div class="qcm">${it.c.map((c, j) => `<button data-tc="${j}" class="${R.sel[R.i] === c ? 'sel' : ''}"><b>${L[j]}</b><span>${c}</span></button>`).join('')}</div>
  <div class="row tbtn"><button class="btn" data-tmv="-1" ${R.i ? '' : 'disabled'}>← Précédente</button><button class="btn k" data-tmv="1">${R.sel[R.i] === null ? 'Passer' : 'Suivante'} →</button><button class="btn" data-tend>Terminer le test</button></div><div id="tconf"></div>
  <p class="hint kbd">Touches A à E pour choisir, flèches ← → pour naviguer</p>`);
  testClock();
}
function testClock() {
  if (!R || R.done || R.game !== 'test') return; const left = Math.max(0, R.end - Date.now()), c = $('#clock'), b = $('#bar');
  if (c) { c.textContent = mmss(left); c.classList.toggle('late', left < 120000); } if (b) b.style.width = (left / TEST_MS * 100) + '%';
  const pc = $('#pace'); if (pc) { const per = TEST_MS / R.items.length, exp = Math.min(R.items.length, Math.floor((TEST_MS - left) / per)), na = R.sel.filter(x => x !== null).length, late = exp - na, rt = `${Math.floor(per / 60000)} min ${Math.round(per / 1000) % 60}`;
    pc.textContent = late > 0 ? `En retard de ${late} question${late > 1 ? 's' : ''} sur le rythme (${rt} par question)` : `Dans le rythme : ${rt} par question en moyenne`; pc.classList.toggle('late', late > 1); }
  if (!left) finishTest();
}
function testMove(to) { if (R.done) return; leaveQ(); R.i = Math.max(0, Math.min(R.items.length - 1, to)); if (R.src.kind === 'jour') save(); drawTest(); }
function testPick(j) {
  if (R.done) return; const it = R.items[R.i]; R.sel[R.i] = it.c[j]; if (R.src.kind === 'jour') save();
  document.querySelectorAll('[data-tc]').forEach(b => b.classList.toggle('sel', +b.dataset.tc === j));
  clearTimeout(tmo); tmo = setTimeout(() => { if (!R || R.done) return; const nx = R.sel.findIndex((x, k) => x === null && k > R.i); testMove(nx >= 0 ? nx : R.i + 1 < R.items.length ? R.i + 1 : R.i); }, 280);
}
function askEnd() {
  const blank = R.sel.filter(x => x === null).length;
  if (!blank) return finishTest();
  $('#tconf').innerHTML = `<div class="tconf"><p><b>${blank} question${blank > 1 ? 's' : ''} sans réponse.</b> Selon le site officiel, une mauvaise réponse n’est pas pénalisée : coche quand même au moindre doute.</p><div class="row l"><button class="btn k" data-tblank>Aller à la première question vide</button><button class="btn" data-tfin>Terminer quand même</button></div></div>`;
}
function finishTest() {
  if (!R || R.done) return; leaveQ(); R.done = true; clearInterval(tick); clearTimeout(tmo);
  const n = R.items.length, dur = Math.min(Date.now() - R.t0, TEST_MS);
  R.res = R.items.map((it, j) => ({ it, val: R.sel[j], ok: R.sel[j] === it.v, blank: R.sel[j] === null, dt: R.spent[j] }));
  for (const r of R.res) if (!r.blank) { answer(r.it.ch, r.it.gk, r.ok); spdRec(r.it.ch, r.dt, r.ok); }
  srsFrom(R.res.filter(r => !r.blank));
  const ok = R.res.filter(r => r.ok).length, blank = R.res.filter(r => r.blank).length, wrong = n - ok - blank, avg = dur / 1000 / n;
  const tcm = R.src.pool === 'cm', same = S.tests.filter(x => (x.pool === 'cm') === tcm), prev = same.length ? Math.max(...same.map(x => x.ok)) : null;
  S.tests.push({ d: today(), ok, n, blank, dur: Math.round(dur / 1000), pool: R.src.pool || R.src.kind }); if (S.tests.length > 30) S.tests.shift();
  const xp = ok * 10 + (ok === n ? 50 : 0); S.sessions++; markDay(); addXp(xp); badges(); save(); topbar();
  if (R.src.kind === 'jour') return jourDone(ok, n, blank, dur, xp);
  const slow = [...R.res].sort((a, b) => b.dt - a.dt).slice(0, 3).filter(r => r.dt > 0);
  const vd = blank ? `Tu as laissé ${blank} question${blank > 1 ? 's' : ''} vide${blank > 1 ? 's' : ''}. Avec la règle officielle actuelle (pas de pénalité), mieux vaut toujours cocher : une réponse au hasard a 1 chance sur 5 d’être juste.`
    : ok >= 12 ? 'Très solide sous chrono. Vise maintenant le 15/15 en moins de 15 minutes.' : ok >= 9 ? 'Correct sous pression. Regarde les questions où tu as passé le plus de temps : c’est là que se joue le score.' : 'Le chrono fait mal : refais les chapitres concernés en quiz, puis retente un test dans quelques jours.';
  R.bilan = `Bilan test chronométré${tcm ? ' de conditions minimales' : ''} Circuit TAGE MAGE · ${new Date().toLocaleDateString('fr-FR')}\nScore : ${ok}/${n} · ${wrong} faux · ${blank} sans réponse · ${mmss(dur)} (${fr(+avg.toFixed(0))} s par question)\n` + R.res.filter(r => !r.ok).map(r => `- [${CH[r.it.ch].title}] ${r.it.q.replace(/<[^>]+>/g, '')} : ${r.blank ? 'sans réponse' : 'répondu ' + String(avecLettre(r.it, r.val)).replace(/<[^>]+>/g, '')}, attendu ${String(r.it.a).replace(/<[^>]+>/g, '')} (${Math.round(r.dt / 1000)} s)`).join('\n');
  $('#stage').innerHTML = nb(`<div class="sum"><div class="finish" aria-hidden="true"></div>
  <div class="sumhead"><div class="big">${ok}<small>/${n}</small></div><div><p class="xpg">+${xp} XP</p><p class="mut">${wrong} faux · ${blank} sans réponse · ${mmss(dur)} au total, ${fr(+avg.toFixed(0))} s par question (repère examen : 80 s)</p>${prev != null && ok > prev ? `<p class="rec">Nouveau meilleur test (avant : ${prev}/${n})</p>` : ''}</div></div>
  <p class="verdict">${vd}</p>
  <p class="sm mut">Les questions viennent de tes chapitres : elles sont souvent plus courtes que celles du vrai test. Ce score mesure ta régularité sous chrono, ce n’est pas une prédiction de score TAGE MAGE.</p>
  ${slow.length ? `<h3>Là où tu as passé le plus de temps</h3><ul class="errl">${slow.map(r => `<li><span class="eq">${r.it.q}</span><span>${Math.round(r.dt / 1000)} s · ${r.ok ? 'juste' : r.blank ? 'sans réponse' : 'faux'} · ${CH[r.it.ch].title}</span></li>`).join('')}</ul>` : ''}
  <h3>Correction</h3><ul class="errl">${R.res.map((r, j) => `<li><span class="eq">${j + 1}. ${r.it.q}</span><span>${r.ok ? '<b class="okt">Juste</b>' : r.blank ? 'Sans réponse' : 'Ta réponse : ' + esc(String(avecLettre(r.it, r.val)).replace(/<[^>]+>/g, ''))} · attendu : <b>${r.it.a}</b> · ${Math.round(r.dt / 1000)} s</span>${!r.ok && r.it.x ? `<small>${r.it.x}</small>` : ''}</li>`).join('')}</ul>
  <div class="row"><a class="btn k" href="${tcm ? '#conditions-test' : '#test'}">Nouveau test</a>${ok < n ? '<button class="btn" data-act="redo">Revoir mes erreurs</button>' : ''}<a class="btn" href="#progres">Voir mes progrès</a><button class="btn" data-act="copy">Copier le bilan</button></div><p class="hint" id="cpm"></p></div>`);
}

/* ---------- Séance du jour : une trentaine de minutes en 3 étapes ---------- */
// La séance est gardée dans la progression (S.daily.cur, version 2) : on peut quitter et reprendre dans la journée.
const REPLAY = 9;   // questions du carnet reposées par séance au plus (2 au cours, 2 en méthode, 4 au test)
const curJ = () => { const c = S.daily.cur; return c && c.d === today() && c.v === 2 ? c : null; };
const stepOf = C => C.step === 0 ? C.cours : C.meth;
const okOf = st => st.res.filter(r => r.ok).length;
const nOf = (st, k) => st.res.filter(r => r[k]).length;
const chipCh = (id, w) => `<span class="chip${w ? ' wk' : ''}">${CH[id].short} · ${CH[id].title}${w ? ' · point faible' : ''}</span>`;
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const mkFor = (ch, gk) => mkItem(CH[ch], gk);
const methTxt = h => h.mc ? `Méthode ${h.mc[0]}/${h.m[1]} · calcul ${h.mc[1]}/${h.m[1]}` : `Méthode ${h.m[0]}/${h.m[1]}`;
function jourPage() {
  const D = S.daily, cur = curJ(), done = D.hist.some(h => h.d === today()), p = cur ? cur.plan : plan(), st = dailyStreak();
  const due = qDue().length, later = qLater().length, ex = S.set.exam, jx = ex ? daysUntil(ex) : null, hist = D.hist.slice(-10).reverse(), nxt = groupOf(D.n);
  const tot = STEPS.reduce((s, x) => s + x.min, 0), off = done && !cur;
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><a class="back" href="#calcul">← Calcul</a><h1>Séance du jour</h1>
  <p class="lead">Environ ${tot} minutes chaque jour. D’abord des calculs directs sur les notions du jour, puis des problèmes où tu choisis l’outil avant de faire le calcul, enfin un test de 15 questions dans le temps d’un sous-test. Les chapitres tournent et tes erreurs reviennent jusqu’à ce qu’elles soient acquises.</p>
  <div class="chs">${st ? `<span>${plural(st, 'séance')} d’affilée</span>` : ''}${jx !== null && jx >= 0 ? `<span>J − ${jx} avant le TAGE MAGE</span>` : ''}<span>${plural(D.n, 'séance')} au total</span></div></div></section>
  <section class="band"><div class="wrap narrow">
   <div class="card pad jgo${off ? '' : ' hot'}">
    <h2>${cur ? `Séance en cours : étape ${Math.min(cur.step, 2) + 1} sur 3` : done ? 'Séance faite aujourd’hui' : 'Au programme aujourd’hui'}</h2>
    <p class="sm mut">${off ? 'Prochaine séance' : 'Chapitres du jour'}${p.weak.length && !off ? ', plus tes points faibles' : ''} :</p>
    <div class="chips">${(off ? nxt : p.rot).map(id => chipCh(id)).join('')}${off ? '' : p.weak.map(id => chipCh(id, 1)).join('')}</div>
    ${due ? `<p class="sm">${plural(Math.min(due, REPLAY), 'question')} de ton carnet d’erreurs ${Math.min(due, REPLAY) > 1 ? 'reviennent' : 'revient'} aujourd’hui, avec d’autres nombres.</p>` : ''}
    <div class="row l">${cur ? `<button class="btn y" data-jstart="resume">Reprendre la séance</button><button class="btn" data-jstart="new">Recommencer à zéro</button>` : done ? `<button class="btn k" data-jstart="new">Faire une séance de plus</button>` : `<button class="btn y" data-jstart="new">Commencer la séance</button>`}</div>
   </div>
   <div class="card pad"><h2>Le déroulé</h2><ol class="jsteps">${STEPS.map((x, i) => `<li><span class="jn">${i + 1}</span><div><b>${x.name}</b> · ${x.min} min<p class="sm mut">${x.sub}.</p></div></li>`).join('')}</ol>
    <p class="sm mut">Tu peux quitter et reprendre dans la journée : ta séance est gardée. Seul le test garde son chrono en marche, comme à l’examen.</p></div>
   <div class="card pad"><h2>Mes séances</h2>${hist.length ? `<ul class="thist jh">${hist.map(h => `<li><span>${dateFr(h.d)}</span><span>Cours ${h.c[0]}/${h.c[1]}</span><span>${methTxt(h)}</span><b>Test ${h.t[0]}/${h.t[1]}</b></li>`).join('')}</ul>` : '<p class="mut">Ta première séance te donnera ton point de départ.</p>'}
    <p class="sm mut">Carnet d’erreurs : ${due} à revoir aujourd’hui, ${later} plus tard. Une erreur revient le lendemain, puis 3 jours après ; deux bonnes réponses et elle sort du carnet.${ex ? '' : ' Indique la date de ton examen dans les Réglages pour voir le compte à rebours.'}</p></div>
  </div></section>`);
}
function jourStart(mode) {
  stopRun(); const D = S.daily;
  if (mode === 'new' || !curJ()) { const p = plan(); D.cur = { v: 2, d: today(), n: D.n, plan: p, step: 0, t0: Date.now(), cours: { items: buildCours(p, mkFor, toTest), res: [] }, meth: { items: buildMeth(p), res: [] }, test: null }; save(); }
  app.innerHTML = `<section class="band play"><div class="wrap pw"><div class="ptop"><button class="lnk" data-quit>← Quitter (séance gardée)</button><span id="jst">Séance du jour</span></div><div class="stage" id="stage" aria-live="polite"></div></div></section>`;
  window.scrollTo(0, 0); jourGo();
}
function jourGo() {   // affiche la suite : une question, une transition ou le test
  clearInterval(tick); clearTimeout(tmo);
  const C = curJ(); if (!C) return route();
  const lab = $('#jst'), k = Math.min(C.step, 2); if (lab) lab.textContent = `Étape ${k + 1} sur 3 · ${STEPS[k].name}`;
  if (C.step < 2) {
    const st = stepOf(C);
    if (st.res.length >= st.items.length) { C.step++; save(); return jourGo(); }
    if (C.step === 1 && !st.res.length && C.go !== 1) return jourInter();
    if (!st.t0) { st.t0 = Date.now(); save(); }
    return cardDraw();
  }
  return C.test ? jourTest() : jourInter();
}
function jourInter() {
  const C = curJ(), prev = C.step === 1 ? C.cours : C.meth, n = prev.items.length, x = STEPS[C.step];
  const sc = C.step === 1 ? `${okOf(prev)}<small>/${n}</small>` : `${nOf(prev, 'c')}<small>/${n}</small>`;
  const ko = C.step === 1 ? n - okOf(prev) : n - okOf(prev);
  const sub = C.step === 1 ? 'bonnes réponses' : `calculs justes · méthode ${nOf(prev, 'm')}/${n}`;
  $('#stage').innerHTML = nb(`<div class="jint"><p class="sm mut">Étape ${C.step} sur 3 terminée · ${STEPS[C.step - 1].name}</p>
  <div class="sumhead"><div class="big">${sc}</div><div><p><b>${sub}</b></p><p class="mut">${ko ? `${plural(ko, 'question')} à revoir : ${ko > 1 ? 'elles reviendront' : 'elle reviendra'} demain dans ton carnet.` : 'Sans faute.'}</p></div></div>
  <div class="card pad"><p class="sm mut">Étape ${C.step + 1} sur 3 · ${x.min} min</p><h2>${x.name}</h2><p>${x.sub}.</p>
  ${C.step === 2 ? `<ul class="rl"><li>20 minutes pour 15 questions, soit 1 min 20 par question en moyenne : le rythme d’un sous-test. Un repère te dit si tu es dans le rythme.</li><li>Tu peux passer une question et y revenir. Pas de correction avant la fin.</li><li>Une mauvaise réponse ne retire pas de points : ne laisse rien vide.</li><li>Une fois lancé, le chrono tourne même si tu quittes la page.</li></ul>` : '<p class="sm mut">D’abord tu repères le type de problème et tu choisis l’outil, sans calculer. Ensuite tu fais le calcul. Chaque réponse est corrigée tout de suite, avec le calcul complet.</p>'}
  <button class="btn y" data-jgo>${C.step === 2 ? 'Lancer le test · 20 min' : 'Continuer'}</button></div></div>`);
}
const jq = () => (J.it.mid && J.ph === 'c' ? J.it.calc : J.it);   // la question affichée (méthode ou calcul)
function cardDraw() {
  const C = curJ(), st = stepOf(C), it = st.items[st.res.length];
  J = { it, ans: false, ph: it.mid ? 'm' : 'c', hint: false, tq: Date.now() };
  cardRender();
  tick = setInterval(jourClock, 500); jourClock();
}
function cardRender() {
  const C = curJ(), st = stepOf(C), i = st.res.length, n = st.items.length, it = J.it, Q = jq(), L = 'ABCDE';
  const ctx = it.mid ? (J.ph === 'm' ? 'A · Quel outil utiliser ? Ne calcule pas encore.' : `B · Le calcul, avec : ${it.v}`) : `${CH[it.ch].short} · ${CH[it.ch].title}`;
  $('#stage').innerHTML = nb(`<div class="top"><span>${it.mid ? 'Énoncé' : 'Question'} ${i + 1} / ${n}</span><span class="clock" id="clock"></span></div>
  <div class="scale">${st.items.map((_, j) => `<i class="${j < st.res.length ? (st.res[j].ok ? 'ok' : 'ko') : j === i ? 'now' : ''}"></i>`).join('')}</div>
  <div class="read"><div><p class="ctx">${ctx}</p><div class="q${qsize(it.q)}">${it.q}</div></div></div>
  <div class="qcm">${Q.c.map((c, j) => `<button data-jc="${j}"><b>${L[j]}</b><span>${c}</span></button>`).join('')}</div>
  ${!it.mid ? `<div id="jh" class="jhint">${J.hint ? hintBox(it.ch) : '<button class="lnk" data-jhint>Je bloque : voir le rappel du cours</button>'}</div>` : ''}
  <div class="fb" id="fb"></div><p class="hint kbd">Touches A à E${it.mid ? '' : ' · R pour le rappel du cours'}</p>`);
}
const hintBox = ch => `<div class="hbox"><p class="sm mut">Rappel · ${CH[ch].title}</p><ul class="ess">${(CH[ch].essentiel || []).map(([k, v]) => `<li><b>${k}</b><span>${v}</span></li>`).join('')}</ul></div>`;
function cardHint() { if (!J || J.ans || J.it.mid || J.hint) return; J.hint = true; $('#jh').innerHTML = nb(hintBox(J.it.ch)); }
function jourClock() {
  const C = curJ(), c = $('#clock'); if (!C || !c || C.step > 1) return;
  const st = stepOf(C), t = Date.now() - st.t0, lim = STEPS[C.step].min * 60000;
  c.textContent = `${mmss(t)} / ${STEPS[C.step].min}:00`; c.classList.toggle('late', t > lim);
}
function cardAnswer(val) {
  if (!J || J.ans) return; J.ans = true;
  const C = curJ(), st = stepOf(C), it = J.it, Q = jq(), ok = val === Q.v, dt = Date.now() - J.tq;
  document.querySelectorAll('[data-jc]').forEach(b => { const c = Q.c[+b.dataset.jc]; if (c === Q.v) b.classList.add('ok'); else if (c === val) b.classList.add('ko'); });
  const nx = '<br><button class="btn k" data-jnx>Suivant</button>';
  if (!it.mid) {   // étape 1 : calcul direct
    st.res.push({ ok, hint: J.hint, dt });
    qMark(`cours:${it.ch}:${it.gk}`, ok && !J.hint); answer(it.ch, it.gk, ok); spdRec(it.ch, dt, ok); save();
    $('#fb').innerHTML = nb(`${ok ? (J.hint ? '<span class="ok">Juste</span>, avec le rappel du cours : cette notion reviendra demain pour vérifier qu’elle est acquise.' : '<span class="ok">Juste.</span>') : `<span class="ko">Faux.</span> Réponse : <b>${Q.a}</b>.`} ${it.x || ''} <a href="#${it.ch}">Revoir ce cours</a>${nx}`);
    if (ok && !J.hint) tmo = setTimeout(cardNext, 1800);
    return;
  }
  if (J.ph === 'm') {   // étape 2, partie A : l'outil
    J.mOk = ok; answer(it.ch, 'methode', ok); save();
    $('#fb').innerHTML = nb(`${ok ? '<span class="ok">Bon outil.</span>' : `<span class="ko">Pas le bon outil.</span> Il fallait : <b>${it.v}</b>.`} ${it.x}<br><button class="btn y" data-jcalc>Maintenant, fais le calcul</button>`);
    return;
  }
  st.res.push({ ok: J.mOk && ok, m: J.mOk, c: ok, dt });   // partie B : le calcul
  qMark('meth:' + it.mid, J.mOk && ok); save();
  $('#fb').innerHTML = nb(`${ok ? '<span class="ok">Calcul juste.</span>' : `<span class="ko">Calcul faux.</span> Réponse : <b>${Q.a}</b>.`} ${Q.x}${nx}`);
}
function cardCalc() { if (!J || !J.it.mid || J.ph !== 'm' || !J.ans) return; J.ph = 'c'; J.ans = false; J.tq = Date.now(); cardRender(); jourClock(); window.scrollTo(0, 0); }
function cardNext() { clearTimeout(tmo); if (!J) return; J = null; jourGo(); }
function jourTest() {
  const T = curJ().test;
  R = { src: { kind: 'jour' }, game: 'test', i: Math.max(0, T.sel.indexOf(null)), res: [], t0: T.t0, items: T.items, sel: T.sel, spent: T.spent, end: T.t0 + TEST_MS, tq: Date.now() };
  if (Date.now() >= R.end) return finishTest();
  tick = setInterval(testClock, 250); drawTest();
}
function jourDone(ok, n, blank, dur, xpT) {
  const D = S.daily, C = D.cur, co = okOf(C.cours), cn = C.cours.items.length, mn = C.meth.items.length, mm = nOf(C.meth, 'm'), mc = nOf(C.meth, 'c'), both = okOf(C.meth);
  for (const r of R.res) qMark(`test:${r.it.ch}:${r.it.gk}`, r.ok);
  const good = co + mc + ok, tot = cn + mn + n, pct = Math.round(good / tot * 100), total = Math.round((Date.now() - C.t0) / 1000);
  D.hist.push({ d: today(), c: [co, cn], m: [both, mn], mc: [mm, mc], t: [ok, n, blank], dur: total }); if (D.hist.length > 120) D.hist.shift();
  D.n++; D.cur = null;
  if (pct >= 70 && S.defi !== today()) { S.defi = today(); S.defis++; }
  const xp = co * 6 + mm * 4 + mc * 6 + 50; addXp(xp); badges(); save(); topbar();
  const ce = C.cours.res.map((r, i) => r.ok && !r.hint ? null : { it: C.cours.items[i], r }).filter(Boolean), me = C.meth.res.map((r, i) => r.ok ? null : { it: C.meth.items[i], r }).filter(Boolean);
  const byCh = {}; for (const it of [...ce.filter(e => !e.r.ok).map(e => e.it), ...me.map(e => e.it), ...R.res.filter(r => !r.ok).map(r => r.it)]) byCh[it.ch] = (byCh[it.ch] || 0) + 1;
  const top = Object.entries(byCh).filter(([id]) => CH[id]).sort((a, b) => b[1] - a[1]), st = dailyStreak(), tomorrow = qDue().length + qLater().filter(e => daysUntil(e.due) <= 1).length;
  const vd = (ok >= 12 ? 'Très bon test. Garde ce rythme : c’est la régularité qui fait monter le score.' : ok >= 9 ? 'Test correct. Tes erreurs reviennent demain avec d’autres nombres : relis d’ici là les chapitres listés ci-dessous.' : 'Test difficile, c’est normal au début. Relis les chapitres listés ci-dessous : leurs questions reviennent demain avec d’autres nombres.')
    + (co / cn < 0.6 ? ' Sur les calculs directs, plusieurs notions ne sont pas revenues : relis leurs fiches (onglet Fiches).' : '') + (mm / mn < 0.6 ? ' Pour mieux reconnaître les types de problèmes, refais un « Quelle méthode ? » depuis la page Calcul.' : mc / mn < 0.6 ? ' Tu reconnais l’outil mais le calcul coince : refais les exercices des chapitres listés, en écrivant chaque étape.' : '');
  const txt = s => String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  R.bilan = `Bilan séance du jour · Circuit TAGE MAGE · ${new Date().toLocaleDateString('fr-FR')}\nChapitres : ${C.plan.rot.map(id => CH[id].title).join(', ')}${C.plan.weak.length ? ' + points faibles : ' + C.plan.weak.map(id => CH[id].title).join(', ') : ''}\nCours appliqué ${co}/${cn} · Méthode ${mm}/${mn} · Calcul ${mc}/${mn} · Test ${ok}/${n}${blank ? ` (${blank} sans réponse)` : ''} en ${mmss(dur)} · séance ${mmss(total * 1000)}\n`
    + (ce.length ? 'Cours appliqué, à revoir :\n' + ce.map(({ it, r }) => `- [${CH[it.ch].title}] ${txt(it.q)} → ${txt(it.a)}${r.ok ? ' (juste avec le rappel du cours)' : ''}`).join('\n') + '\n' : '')
    + (me.length ? 'Méthode et calcul, à revoir :\n' + me.map(({ it, r }) => `- ${txt(it.q)} → ${r.m ? 'outil juste' : 'outil attendu : ' + txt(it.v)} ; ${r.c ? 'calcul juste' : 'calcul attendu : ' + txt(it.calc.a)}`).join('\n') + '\n' : '')
    + (ok < n ? 'Test, erreurs :\n' + R.res.filter(r => !r.ok).map(r => `- [${CH[r.it.ch].title}] ${txt(r.it.q)} : ${r.blank ? 'sans réponse' : 'répondu ' + txt(r.val)}, attendu ${txt(r.it.a)} (${Math.round(r.dt / 1000)} s)`).join('\n') : 'Test : aucune erreur');
  const li = (q, a, x) => `<li><span class="eq">${q}</span><span>${a}</span>${x ? `<small>${x}</small>` : ''}</li>`;
  if ($('#jst')) $('#jst').textContent = 'Séance terminée';
  $('#stage').innerHTML = nb(`<div class="sum"><div class="finish" aria-hidden="true"></div>
  <div class="sumhead"><div class="big">${pct}<small> %</small></div><div><p class="xpg">+${xp + xpT} XP</p><p class="mut">Séance terminée en ${mmss(total * 1000)}${st ? ` · ${plural(st, 'séance')} d’affilée` : ''}</p></div></div>
  <div class="jsc"><div><span class="sm mut">Cours appliqué</span><b>${co}/${cn}</b></div><div><span class="sm mut">Méthode</span><b>${mm}/${mn}</b></div><div><span class="sm mut">Calcul</span><b>${mc}/${mn}</b></div><div><span class="sm mut">Test</span><b>${ok}/${n}</b><span class="sm mut">${blank ? plural(blank, 'vide') + ' · ' : ''}${mmss(dur)}</span></div></div>
  <p class="verdict">${vd}</p>
  ${top.length ? `<h3>À revoir dans le cours</h3><p class="sm mut">Les chapitres où tu t’es trompé aujourd’hui. Relire le bloc concerné prend 5 minutes.</p><div class="chips jl">${top.map(([id, k]) => `<a class="chip" href="#${id}">${CH[id].title} · ${plural(k, 'erreur')}</a>`).join('')}</div>` : ''}
  <p class="sm mut">Demain : ${groupOf(D.n).map(id => CH[id].title).join(', ')}${tomorrow ? `, et ${plural(Math.min(tomorrow, REPLAY), 'question')} de ton carnet d’erreurs` : ''}.</p>
  ${ce.length || me.length ? `<h3>Étapes 1 et 2 : à revoir</h3><ul class="errl">${ce.map(({ it, r }) => li(`${it.q} <span class="mut">(${CH[it.ch].title})</span>`, `${r.ok ? 'juste avec le rappel · ' : ''}réponse : <b>${it.a}</b>`, it.x)).join('')}${me.map(({ it, r }) => li(it.q, `${r.m ? 'outil juste' : `outil : <b>${it.v}</b>`} · ${r.c ? 'calcul juste' : `réponse : <b>${it.calc.a}</b>`}`, it.calc.x)).join('')}</ul>` : ''}
  <h3>Correction du test</h3><ul class="errl">${R.res.map((r, j) => `<li><span class="eq">${j + 1}. ${r.it.q}</span><span>${r.ok ? '<b class="okt">Juste</b>' : r.blank ? 'Sans réponse' : 'Ta réponse : ' + esc(txt(r.val))} · attendu : <b>${r.it.a}</b> · ${Math.round(r.dt / 1000)} s</span>${!r.ok && r.it.x ? `<small>${r.it.x}</small>` : ''}</li>`).join('')}</ul>
  <div class="row"><a class="btn k" href="#jour">Terminer</a><button class="btn" data-act="copy">Copier le bilan pour Claude</button></div><p class="hint" id="cpm"></p></div>`);
  window.scrollTo(0, 0);
}

/* Fin de partie */
function verdict(pct, avg, n, cmin) {
  if (!n) return 'Aucune réponse : relance quand tu es prêt.';
  if (cmin) return pct >= 90 ? (avg <= 80 ? 'Méthode acquise, et dans le temps de l’examen (80 s par question).' : 'Méthode acquise. Il reste à accélérer : l’examen laisse 80 s par question.') : pct >= 70 ? 'En bonne voie. Regarde à quelle étape tu te trompes : info (1), info (2) ou les deux ensemble.' : 'Reprends la méthode en 3 étapes et joue à « Suffisant ou pas ? » : juger une seule information est la base de tout le reste.';
  if (pct >= 90 && avg <= 4) return 'Automatisme acquis : juste et rapide. Passe au chapitre suivant ou vise le record.';
  if (pct >= 90) return 'Juste, mais encore un peu lent. Enchaîne des contre-la-montre pour gagner en vitesse.';
  if (pct >= 70) return 'En bonne voie. Relis les corrections ci-dessous, puis refais tes erreurs.';
  return 'Pas encore acquis. Repasse par le cours (et les « Teste-toi »), puis reviens.';
}
function finish() {
  if (!R || R.done) return; R.done = true; clearInterval(tick); clearTimeout(tmo);
  const n = R.res.length, ok = R.res.filter(r => r.ok).length, pct = n ? Math.round(ok / n * 100) : 0, dur = Date.now() - R.t0;
  const timedRes = R.res.filter(r => r.dt), avg = timedRes.length ? timedRes.reduce((s, r) => s + r.dt, 0) / timedRes.length / 1000 : 0;
  const key = (R.src.kind === 'chap' ? R.src.id : (R.src.sub ? R.src.sub + '-' : '') + R.src.kind) + ':' + R.game + (R.src.n ? R.src.n : ''), prev = S.best[key];
  let xp = ok * (R.src.kind === 'chap' || R.game === 'methode' || R.game === 'suffit' ? GAMES[R.game].xp : 10), rec = '';
  if (R.game !== 'methode') srsFrom(R.res);
  if (R.game === 'quiz' || R.game === 'intrus' || R.game === 'mise' || R.game === 'methode' || R.game === 'suffit') { if (n && ok === n) { xp += 30; if (R.game === 'quiz' && !R.src.n && R.src.kind !== 'mix') S.perfect++; } if (prev == null || pct > prev) { S.best[key] = pct; if (prev != null) rec = `Nouveau meilleur score (avant : ${prev} %)`; } }
  else if (R.game === 'paires') { if (!R.miss) xp += 10; if (!R.miss && dur < 30000) S.pairsFast++; if (prev == null || dur < prev) { S.best[key] = dur; if (prev != null) rec = `Nouveau record (avant : ${mmss(prev)})`; } }
  else if (prev == null || ok > prev) { S.best[key] = ok; if (prev != null) rec = `Nouveau record (avant : ${prev})`; else if (ok) rec = 'Premier record enregistré'; }
  if (R.src.kind === 'defi' && S.defi !== today()) { xp *= 2; S.defi = today(); if (pct >= 70) S.defis++; rec = (rec ? rec + ' · ' : '') + 'XP doublés (défi du jour)'; }
  const st = R.src.kind === 'chap' && R.game === 'quiz' && !R.src.n ? stars(R.src.id) : null;
  S.sessions++; markDay(); addXp(xp); badges(); save(); topbar();
  const bad = R.res.filter(r => !r.ok), uniq = [...new Map(bad.map(r => [r.it.q, r])).values()];
  const vd = R.game === 'paires' ? (R.miss ? `${R.miss} erreur${R.miss > 1 ? 's' : ''} d’association : refais la série pour la boucler sans faute.` : 'Sans faute. Vise moins de 30 secondes.') : verdict(pct, avg, n, R.res[0]?.it.cm);
  const ans = r => r.val === true ? 'Oui' : r.val === false ? 'Non' : avecLettre(r.it, r.val);
  R.bilan = `Bilan Circuit TAGE MAGE · ${new Date().toLocaleDateString('fr-FR')}\n${title()}\nScore : ${ok}/${n} (${pct} %) · durée ${mmss(dur)}${avg ? ` · ${fr(avg.toFixed(1))} s par question` : ''}\n` + (uniq.length ? 'Erreurs :\n' + uniq.map(r => `- ${r.it.q.replace(/<[^>]+>/g, '')} : répondu ${String(ans(r)).replace(/<[^>]+>/g, '')}, attendu ${String(r.it.a).replace(/<[^>]+>/g, '')}`).join('\n') : 'Aucune erreur') + `\nVerdict : ${vd}`;
  const back = R.src.sub === 'cm' ? '#conditions' : R.src.n && isCm(R.src.id) ? '#conditions-fiches' : R.src.n || R.src.kind === 'mix' ? '#revision' : R.src.kind === 'chap' ? `#${R.src.id}-jeux` : '#calcul';
  $('#stage').innerHTML = nb(`<div class="sum"><div class="finish" aria-hidden="true"></div>
  <div class="sumhead"><div class="big">${R.game === 'paires' ? mmss(dur) : `${ok}<small>/${n}</small>`}</div>
  <div><p class="xpg">+${xp} XP</p>${st !== null ? starRow(st) : ''}<p class="mut">${R.game === 'paires' ? `${R.pairs.length} paires · ${R.miss} erreur${R.miss > 1 ? 's' : ''}` : `${pct} % de réussite${avg ? ` · ${fr(avg.toFixed(1))} s par question` : ''}`}</p>${rec ? `<p class="rec">${rec}</p>` : ''}</div></div>
  <p class="verdict">${vd}</p>
  ${uniq.length ? `<h3>À retenir</h3><ul class="errl">${uniq.map(r => `<li><span class="eq">${r.it.q}</span><span>ta réponse : ${esc(String(ans(r)).replace(/<[^>]+>/g, ''))} · attendu : <b>${r.it.a}</b></span>${r.it.x ? `<small>${r.it.x}</small>` : ''}</li>`).join('')}</ul>` : ''}
  <div class="row"><button class="btn k" data-act="again">Rejouer</button>${bad.length && R.game !== 'paires' ? '<button class="btn" data-act="redo">Revoir mes erreurs</button>' : ''}<a class="btn" href="${back}">${back === '#revision' || back === '#conditions-fiches' ? 'Retour aux fiches' : R.src.kind === 'chap' ? 'Autres jeux' : 'Parcours'}</a><button class="btn" data-act="copy">Copier le bilan</button></div><p class="hint" id="cpm"></p></div>`);
}

/* ---------- Trophées et réglages ---------- */
function revision() {
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><a class="back noprint" href="#calcul">← Calcul</a><h1>Révision express</h1>
  <p class="lead">Tout le programme en un coup d’œil : l’essentiel et les pièges de chaque chapitre. Relis une fiche à voix haute, puis fais ses 5 questions pour vérifier que ça revient.</p>
  <div class="row l noprint"><button class="btn y" data-go="mix">Quiz de révision · 20 questions, tous chapitres</button><button class="btn" data-print>Imprimer ou enregistrer en PDF</button></div>
  <div class="revnav noprint">${CHAPTERS.map(c => `<button class="chipb" data-to="r-${c.id}"><b>${c.short}</b> ${c.title}</button>`).join('')}</div></div></section>
  <section class="band"><div class="wrap">${PARTS.map(p => `<h2 class="rph">${p.id === 'bonus' ? p.title : `Partie ${PT[p.id].n} · ${p.title}`}</h2><div class="revgrid">${p.list.map(ficheCh).join('')}</div>`).join('')}</div></section>`);
}
function testPage() {
  const played = CORE.filter(c => S.chap[c.id]).length, hist = S.tests.filter(t => t.pool !== 'cm').slice(-10).reverse();
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><a class="back" href="#calcul">← Calcul</a><h1>Test chronométré</h1>
  <p class="lead">Le format d’un sous-test du TAGE MAGE : 15 questions à choix multiple en 20 minutes, soit 80 secondes par question en moyenne. Pas de correction avant la fin.</p></div></section>
  <section class="band"><div class="wrap narrow">
   <div class="card pad"><h2>Les règles</h2><ul class="rl">
    <li>Tu peux passer une question et y revenir : la grille de numéros te montre ce qui reste.</li>
    <li>Tu peux changer de réponse tant que le temps n’est pas écoulé.</li>
    <li><b>Mauvaise réponse = 0 point, pas de retrait.</b> C’est la règle indiquée aujourd’hui par le site officiel du TAGE MAGE (page « Comprendre son score »), qui remplace l’ancien barème « + 4 / − 1 » encore cité dans les manuels. Donc : ne laisse jamais une case vide.</li>
    <li>Le score affiché est ton nombre de bonnes réponses sur 15. Le site officiel ne publie pas le barème par question, donc pas de note sur 600 inventée ici.</li></ul>
    <div class="row l"><button class="btn y" data-test="all">Tout le programme</button>${played >= 3 ? `<button class="btn k" data-test="played">Seulement mes ${played} chapitres travaillés</button>` : ''}</div></div>
   <div class="card pad"><h2>Mes tests</h2>${hist.length ? `<ul class="thist">${hist.map(testLi).join('')}</ul>` : '<p class="mut">Aucun test pour l’instant. Le premier te donnera ton point de départ.</p>'}</div>
  </div></section>`);
}
function progressPage() {
  const n = S.stats.n, p = n ? Math.round(S.stats.ok / n * 100) : 0;
  const TOUS = [...CORE, ...CM], rows = TOUS.map(c => ({ c, sp: speed(c.id) })).filter(r => r.sp), maxT = Math.max(30, ...rows.map(r => r.sp.med));
  const prio = rows.filter(r => r.sp.n >= 5).map(r => ({ ...r, k: r.sp.med * (1.3 - r.sp.pct / 100) })).sort((a, b) => b.k - a.k).slice(0, 3);
  const sched = TOUS.filter(c => S.srs[c.id]).sort((a, b) => S.srs[a.id].due < S.srs[b.id].due ? -1 : 1);
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><h1>Progrès</h1><p class="lead">Ta vitesse, ta réussite et ton planning de révision, chapitre par chapitre.</p></div></section>
  <section class="band"><div class="wrap"><div class="kpis">${[[g(S.xp), 'XP au total'], [g(S.stats.ok), 'bonnes réponses'], [n ? p + ' %' : '—', 'de réussite'], [S.maxStreak || 0, 'meilleure série (jours)'], [S.tests.length ? Math.max(...S.tests.map(t => t.ok)) + '/15' : '—', 'meilleur test chronométré']].map(([v, l]) => `<div class="card kpi"><b>${v}</b><span class="sm mut">${l}</span></div>`).join('')}</div>
  <div class="card pad"><h2>Tableau de vitesse</h2><p class="sm mut">Temps médian sur tes 40 dernières réponses par chapitre (quiz, contre-la-montre et tests). Repère examen : 80 s par question, mais les questions du site sont plus courtes : sur les automatismes, vise moins de 15 s.</p>
   ${rows.length ? `${prio.length ? `<p class="prio"><b>Priorités</b> (lent et fragile) : ${prio.map(r => `<a href="#${r.c.id}-jeux">${r.c.title}</a>`).join(', ')}.</p>` : ''}
   <div class="spd" role="table"><div class="sr sh" role="row"><span role="columnheader">Chapitre</span><span role="columnheader">Temps médian</span><span role="columnheader">Réussite</span></div>${rows.map(({ c, sp }) => `<div class="sr" role="row"><span role="cell"><b>${c.short}</b> ${c.title}</span><span role="cell" class="sb"><i style="width:${sp.med / maxT * 100}%"></i><em>${fr(sp.med)} s</em></span><span role="cell" class="${sp.pct < 60 ? 'kot' : sp.pct < 80 ? 'mid' : 'okt'}">${sp.pct} %<small> · ${sp.n} rép.</small></span></div>`).join('')}</div>`
    : '<p class="mut">Joue un quiz ou un contre-la-montre : ton temps de réponse s’enregistre automatiquement.</p>'}</div>
  <div class="card pad"><h2>Planning de révision</h2><p class="sm mut">Chaque chapitre réussi (80 % ou plus) revient après 1, 3, 7, 14, 30 puis 60 jours. En dessous de 60 %, il revient le lendemain.</p>
   ${sched.length ? `<div class="spd">${sched.map(c => { const r = S.srs[c.id]; return `<div class="sr s2"><span><b>${c.short}</b> ${c.title}</span><span>${dueTxt(r.due)}</span><span class="sm mut">palier ${r.lvl + 1} / ${GAPS.length}</span></div>`; }).join('')}</div>` : '<p class="mut">Le planning se remplit au fil de tes parties.</p>'}</div>
  <div class="sh row2"><h2>Trophées</h2><span class="mut">${Object.keys(S.badges).length} sur ${BADGES.length} débloqués</span></div>
  <div class="bdg all">${BADGES.map(badge).join('')}</div></div></section>`);
}
function settings() {
  const seg = (k, vals, lab) => `<div class="set"><p><b>${lab}</b></p><div class="seg">${vals.map(v => `<button data-set="${k}" data-v="${v}" aria-pressed="${S.set[k] === v}">1 → ${v}</button>`).join('')}</div></div>`;
  app.innerHTML = `<section class="band chd"><div class="wrap"><h1>Réglages</h1><p class="lead">Ta progression est enregistrée dans ce navigateur. Pour passer de l’ordinateur au téléphone, exporte puis importe ton code.</p></div></section>
  <section class="band"><div class="wrap narrow">
   <div class="card pad"><h2>Ton examen</h2><p class="mut">La date de ton TAGE MAGE, pour le compte à rebours de la séance du jour.</p><label class="sm" for="exam">Date du TAGE MAGE</label><br><input type="date" id="exam" class="din" value="${S.set.exam || ''}"></div>
   <div class="card pad"><h2>Plages d’entraînement</h2>${seg('sq', [20, 25], 'Carrés (et racines)')}${seg('cu', [12, 20], 'Cubes')}<p class="sm mut">Le Grand Manuel conseille les carrés jusqu’à 25 et les cubes jusqu’à 20 pour la Logique.</p></div>
   <div class="card pad"><h2>Sauvegarde</h2><p class="mut">Copie ce code et colle-le sur ton autre appareil.</p><textarea id="exp" readonly>${esc(btoa(unescape(encodeURIComponent(JSON.stringify(S)))))}</textarea><div class="row l"><button class="btn" data-act="cpexp">Copier le code</button></div>
    <p class="mut" style="margin-top:18px">Importer un code (remplace la progression actuelle) :</p><textarea id="imp" placeholder="Colle ton code ici"></textarea><div class="row l"><button class="btn k" data-act="imp">Importer</button></div><p class="sm" id="impm"></p></div>
   <div class="card pad"><h2>Repartir de zéro</h2><div id="rbox"><button class="btn" data-act="rst">Effacer toute la progression</button></div></div>
  </div></section>`;
}

/* ---------- Routeur ---------- */
function route() {
  stopRun();
  const h = decodeURIComponent(location.hash.slice(1)) || 'accueil', id0 = h.replace(/-jeux$/, '');
  if (h.startsWith('conditions') || (isCm(h) && CH[id0])) SUB = 'cm'; else if (['calcul', 'jour', 'revision', 'test'].includes(h) || CH[id0]) SUB = 'calc'; else if (!['progres', 'trophees', 'reglages'].includes(h)) SUB = '';
  topbar();
  if (h === 'revision') revision();
  else if (h === 'trophees' || h === 'progres') progressPage();
  else if (h === 'test') testPage();
  else if (h === 'jour') jourPage();
  else if (h === 'reglages') settings();
  else if (h === 'calcul') home();
  else if (h === 'conditions') conditions();
  else if (h === 'conditions-fiches') cmFiches();
  else if (h === 'conditions-test') cmTest();
  else { const tab = h.endsWith('-jeux') ? 'jeux' : 'cours', id = h.replace(/-jeux$/, ''); if (CH[id]) chapter(CH[id], tab); else landing(); }
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);

document.addEventListener('click', e => {
  const l = e.target.closest('a[href^="#"]');
  if (l && l.getAttribute('href') === (location.hash || '#accueil')) { e.preventDefault(); return route(); }
  const b = e.target.closest('button, [data-go]'); if (!b) return; const d = b.dataset;
  if (d.jstart) return jourStart(d.jstart);
  if (d.jhint !== undefined) return cardHint();
  if (d.jc !== undefined && J && !J.ans) return cardAnswer(jq().c[+d.jc]);
  if (d.jcalc !== undefined) return cardCalc();
  if (d.jnx !== undefined) return cardNext();
  if (d.jgo !== undefined) { const C = curJ(); if (!C) return route(); C.go = C.step; if (C.step === 2 && !C.test) { const items = buildTest(C.plan, (ch, gk) => mkItem(CH[ch], gk), toTest); C.test = { items, sel: items.map(() => null), spent: items.map(() => 0), t0: Date.now() }; } save(); return jourGo(); }
  if (d.reveal !== undefined) { b.nextElementSibling.hidden = false; b.remove(); return; }
  if (d.read) { if (!S.read[d.read]) { S.read[d.read] = today(); addXp(20); badges(); save(); toast('<b>+20 XP</b> Cours validé'); } return route(); }
  if (d.go === 'defi') return start({ kind: 'defi' }, 'quiz');
  if (d.go === 'rev') return start({ kind: 'rev', only: d.only, sub: d.sub }, 'quiz');
  if (d.go === 'mix') return start({ kind: 'mix', sub: d.sub }, d.gm || 'quiz');
  if (d.go === 'srs') return start({ kind: 'srs', sub: d.sub }, 'quiz');
  if (d.go === 'meth') return start({ kind: 'meth' }, 'methode');
  if (d.test) return start({ kind: 'test', pool: d.test }, 'test');
  if (d.tq !== undefined && R && R.game === 'test') return testMove(+d.tq);
  if (d.tc !== undefined && R && R.game === 'test') return testPick(+d.tc);
  if (d.tmv !== undefined && R && R.game === 'test') return testMove(R.i + +d.tmv);
  if (d.tend !== undefined && R && R.game === 'test') return askEnd();
  if (d.tblank !== undefined && R && R.game === 'test') return testMove(R.sel.indexOf(null));
  if (d.tfin !== undefined && R && R.game === 'test') return finishTest();
  if (d.q5) return start({ kind: 'chap', id: d.q5, n: 5 }, 'quiz');
  if (d.to) { const t = document.getElementById(d.to); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (d.print !== undefined) { try { window.print(); } catch (err) { toast('Impression indisponible ici : ouvre le site dans ton navigateur, puis Cmd + P.'); } return; }
  if (d.game) return start({ kind: 'chap', id: d.ch }, d.game);
  if (d.quit !== undefined) return route();
  if (d.yn) return respond(d.yn === '1');
  if (d.qc && R && !R.ans) return respond(R.items[R.i].c[+d.qc]);
  if (d.vf) return respondVF(d.vf === '1');
  if (d.nx !== undefined) return next();
  if (d.neg !== undefined) { const i = $('#in'); if (i && !i.readOnly) { i.value = i.value.startsWith('-') || i.value.startsWith('−') ? i.value.slice(1) : '−' + i.value; i.focus(); } return; }
  if (d.pl) return pickPair('l', +d.pl);
  if (d.pr) return pickPair('r', +d.pr);
  if (d.set) { S.set[d.set] = +d.v; save(); return settings(); }
  const a = d.act;
  if (a === 'again') return start(R.src, R.game);
  if (a === 'redo') { const items = R.res.filter(r => !r.ok).map(r => mkItem(CH[r.it.ch], r.it.gk)); const src = R.src.kind === 'test' ? { kind: 'mix', sub: R.src.pool === 'cm' ? 'cm' : undefined } : R.src, g2 = R.game === 'vf' || R.game === 'chrono' || R.game === 'test' ? 'quiz' : R.game; start(src, g2); if (R) { R.items = items.slice(0, 10); R.i = 0; ask(); } return; }
  if (a === 'copy' || a === 'cpexp') { const t = a === 'copy' ? R.bilan : $('#exp').value, m = a === 'copy' ? $('#cpm') : $('#impm'); try { navigator.clipboard.writeText(t).then(() => { m.textContent = a === 'copy' ? 'Bilan copié : colle-le dans ta conversation avec Claude pour le suivi.' : 'Code copié.'; }, () => { m.textContent = 'Copie bloquée : sélectionne le texte à la main.'; }); } catch (err) { m.textContent = 'Copie bloquée : sélectionne le texte à la main.'; } return; }
  if (a === 'imp') { try { const data = JSON.parse(decodeURIComponent(escape(atob($('#imp').value.trim())))); if (typeof data.xp !== 'number') throw 0; replace(data); toast('Progression importée'); route(); } catch (err) { $('#impm').textContent = 'Code invalide : vérifie que tu l’as copié en entier.'; } return; }
  if (a === 'rst') { $('#rbox').innerHTML = '<p>Effacer XP, séries, records, erreurs et trophées ?</p><div class="row l"><button class="btn danger" data-act="rok">Oui, tout effacer</button><button class="btn" data-act="rno">Annuler</button></div>'; return; }
  if (a === 'rok') { reset(); toast('Progression effacée'); return route(); }
  if (a === 'rno') return settings();
});
document.addEventListener('submit', e => { if (e.target.id === 'f') { e.preventDefault(); respond($('#in').value); } });
document.addEventListener('change', e => { if (e.target.id === 'exam') { S.set.exam = e.target.value || ''; save(); toast(S.set.exam ? 'Date de l’examen enregistrée' : 'Date effacée'); } });
document.addEventListener('keydown', e => {
  if (J && !R) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (J.ans) { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); J.it.mid && J.ph === 'm' ? cardCalc() : cardNext(); } return; }
    if (k === 'r') { e.preventDefault(); return cardHint(); }
    const j = 'abcde'.indexOf(k), Q = jq(); if (j >= 0 && j < Q.c.length) { e.preventDefault(); cardAnswer(Q.c[j]); }
    return;
  }
  if (!R || R.done || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase(), inInput = e.target.id === 'in';
  if (R.game === 'vf') { if (!R.ans && (k === 'v' || k === 'arrowright')) { e.preventDefault(); respondVF(true); } else if (!R.ans && (k === 'f' || k === 'arrowleft')) { e.preventDefault(); respondVF(false); } return; }
  if (R.game === 'paires') return;
  if (R.game === 'test') { const j = 'abcde'.indexOf(k); if (j >= 0 && j < R.items[R.i].c.length) { e.preventDefault(); testPick(j); } else if (k === 'arrowright') { e.preventDefault(); testMove(R.i + 1); } else if (k === 'arrowleft') { e.preventDefault(); testMove(R.i - 1); } return; }
  const it = R.items[R.i]; if (!it) return;
  if (!R.ans && it.t === 'yn' && (k === 'o' || k === 'n')) { e.preventDefault(); respond(k === 'o'); }
  else if (!R.ans && it.t === 'qcm' && !inInput) { const j = 'abcde'.indexOf(k) >= 0 ? 'abcde'.indexOf(k) : '12345'.indexOf(k); if (j >= 0 && j < it.c.length) { e.preventDefault(); respond(it.c[j]); } }
  else if (R.ans && e.key === 'Enter' && !inInput && e.target.tagName !== 'BUTTON') { e.preventDefault(); next(); }
});

route();
