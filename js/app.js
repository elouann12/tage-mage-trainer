import { CHAPTERS, PARTS } from './chapters/index.js';
import { S, save, replace, reset, today, streak, last7, markDay, xpFor, level, rank, answer, mastery, stars, errList, BADGES, newBadges, srsUpdate, dueList, nextDue, daysUntil, spdRec, speed, GAPS } from './store.js';
import { methodItem, methodsOf } from './methodes.js';
import { rnd, shuf, g, fr, esc, check, wrongs, toTest } from './lib.js';

const $ = s => document.querySelector(s);
const app = $('#app');
const CH = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
const PT = Object.fromEntries(PARTS.map((p, i) => [p.id, { ...p, n: i + 1 }]));
const partName = c => { const p = PT[c.part]; return p ? (p.id === 'bonus' ? p.title : `Partie ${p.n} · ${p.title}`) : ''; };
const IDS = CHAPTERS.map(c => c.id);
const CORE = CHAPTERS.filter(c => !c.bonus);   // chapitres du programme (sans le bonus Alphabet)
const TEST_N = 15, TEST_MS = 20 * 60000;      // format officiel d’un sous-test : 15 questions en 20 minutes
const ICON = {
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2c.6 3.6 5.5 5.7 5.5 11.4A6.5 6.5 0 0 1 5.5 14c0-3 1.6-5 3.1-6.2.1 2 1 3.4 2.4 3.7C10.4 7.8 11 4.6 13 2z" fill="currentColor"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="currentColor"/></svg>',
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
};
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
  const nav = [['accueil', 'Parcours'], ['revision', 'Révision'], ['test', 'Test'], ['progres', 'Progrès'], ['reglages', 'Réglages']];
  $('#tb').innerHTML = `<a class="brand" href="#accueil"><span class="flag" aria-hidden="true"></span><span>Circuit <b>TAGE MAGE</b></span></a>
  <nav aria-label="Navigation">${nav.map(([k, l]) => `<a href="#${k}" ${h === k ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
  <div class="pills"><span class="pill fl" title="Jours d’affilée">${ICON.flame}${st}</span><span class="pill lv" title="${g(S.xp)} XP">Niv. ${L}</span></div>`;
}

/* ---------- Accueil ---------- */
function home() {
  const L = level(S.xp), cur = S.xp - xpFor(L), need = xpFor(L + 1) - xpFor(L), st = streak(), done = S.defi === today(), errs = errList().length;
  const got = BADGES.filter(b => S.badges[b[0]]);
  app.innerHTML = `
  <section class="band hero"><div class="wrap hg">
    <div class="hc lvl"><p class="sm">${rank(L)}</p><p class="hbig">Niveau ${L}</p><div class="xpbar"><i style="width:${cur / need * 100}%"></i></div><p class="sm">${g(S.xp)} XP · encore ${g(need - cur)} pour le niveau ${L + 1}</p></div>
    <div class="hc stk"><div class="fl">${ICON.flame}<span class="hbig">${st}</span></div><p class="sm">jour${st > 1 ? 's' : ''} d’affilée${st ? '' : ' : lance une session aujourd’hui'}</p><div class="week">${last7().map(d => `<span class="${S.days.includes(d.k) ? 'on' : ''} ${d.k === today() ? 'td' : ''}" title="${d.l}">${d.l.slice(0, 2)}</span>`).join('')}</div></div>
    <div class="hc defi"><p class="sm">Défi du jour</p><h2>10 questions mélangées, tous chapitres</h2><p class="sm">${done ? 'Défi fait aujourd’hui. Tu peux rejouer, XP normaux.' : 'XP doublés sur ta première partie du jour.'}</p><button class="btn y" data-go="defi">${done ? 'Rejouer le défi' : 'Lancer le défi'}</button></div>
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
  const due = dueList().filter(id => CH[id]), nx = nextDue(), last = S.tests[S.tests.length - 1];
  const dueBox = due.length ? `<h2>À revoir aujourd’hui</h2><p class="sm">${due.length} chapitre${due.length > 1 ? 's' : ''} arrivé${due.length > 1 ? 's' : ''} à échéance : c’est le bon moment pour les ancrer.</p><div class="chips">${due.slice(0, 6).map(id => `<span class="chip">${CH[id].short} · ${CH[id].title}</span>`).join('')}${due.length > 6 ? `<span class="chip">+ ${due.length - 6}</span>` : ''}</div><button class="btn y" data-go="srs">Lancer la révision du jour</button>`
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
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><a class="back" href="#accueil">← Parcours</a>
    <p class="sm">${c.label} · ${partName(c)}</p><h1>${c.title}</h1><p class="lead">${c.intro}</p>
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
  const list = Object.entries(GAMES).filter(([k]) => (k !== 'intrus' || c.intrus) && (k !== 'mise' || c.mise) && (k !== 'paires' || !c.noPairs) && (k !== 'methode' || methodsOf(c.id).length > 1));
  const rec = k => { const v = S.best[c.id + ':' + k]; if (v == null) return 'Pas encore joué'; return k === 'quiz' ? `Meilleur : ${v} %` : k === 'paires' ? `Record : ${mmss(v)}` : `Record : ${v}`; };
  const e = errList(c.id).length;
  return `<div class="games">${list.map(([k, gm]) => `<button class="game card" data-game="${k}" data-ch="${c.id}"><span class="gn">${gm.name}</span><span class="mut">${gm.sub}</span><span class="sm grec">${rec(k)}</span></button>`).join('')}
  ${e ? `<button class="game card dark" data-go="rev" data-only="${c.id}"><span class="gn">Mes erreurs</span><span>${e} type${e > 1 ? 's' : ''} de questions ratées dans ce chapitre</span><span class="sm grec">Une erreur disparaît quand tu y réponds juste</span></button>` : ''}</div>`;
}

/* ---------- Moteur de jeu ---------- */
let R = null, tick = null, tmo = null;
function stopRun() { clearInterval(tick); clearTimeout(tmo); R = null; }
function wkey(c) { const w = c.w || {}, ks = Object.keys(c.gens), tot = ks.reduce((s, k) => s + (w[k] || 1), 0); let r = Math.random() * tot; for (const k of ks) { r -= w[k] || 1; if (r < 0) return k; } return ks[0]; }
function mkItem(c, k) {
  if (k === 'methode') return methodsOf(c.id).length ? methodItem(c.id) : methodItem();
  if (k === 'intrus' || k === 'mise') { if (!c[k]) k = null; else return { ...c[k](), ch: c.id, gk: k }; }
  if (!k || !c.gens[k]) k = wkey(c);
  const it = c.gens[k](); return { ...it, ch: c.id, gk: k, s: it.s ?? it.a };
}
function genItem() {
  const s = R.src;
  if (s.kind === 'rev') { const e = errList(s.only); if (e.length) { const tot = e.reduce((a, b) => a + b[1], 0); let r = Math.random() * tot, id = e[0][0]; for (const [k, n] of e) { r -= n; if (r < 0) { id = k; break; } } const i = id.indexOf(':'), c = CH[id.slice(0, i)]; if (c) return mkItem(c, id.slice(i + 1)); } }
  if (R.game === 'methode') return methodItem(s.kind === 'chap' ? s.id : null);
  if (s.kind === 'srs') { if (!R.rot) { R.rot = shuf(dueList().filter(id => CH[id])); R.gi = 0; } const id = R.rot[R.gi++ % R.rot.length], e = errList(id); return e.length && Math.random() < 0.5 ? mkItem(CH[id], rnd(e)[0].split(':')[1]) : mkItem(CH[id]); }
  if (s.kind === 'mix' && !R.rot) { R.rot = shuf(CHAPTERS); R.gi = 0; }
  const c = s.kind === 'chap' ? CH[s.id] : s.kind === 'mix' ? R.rot[R.gi++ % R.rot.length] : rnd(CHAPTERS);
  return R.game === 'intrus' || R.game === 'mise' ? mkItem(c, R.game) : mkItem(c);
}
function uniqueItems(n) { const out = []; for (let i = 0; i < n; i++) { let it, t = 0; do it = genItem(); while (out.some(o => o.q === it.q) && ++t < 8); out.push(it); } return out; }
function title() { return R.src.kind === 'meth' ? 'Quelle méthode ? · tous chapitres' : R.src.kind === 'srs' ? 'Révision du jour' : R.src.kind === 'test' ? 'Test chronométré · 15 questions' : R.src.kind === 'defi' ? 'Défi du jour' : R.src.kind === 'mix' ? 'Révision express' : R.src.kind === 'rev' ? 'Révision des erreurs' : R.src.n ? `${CH[R.src.id].title} · ${R.src.n} questions` : `${CH[R.src.id].title} · ${GAMES[R.game].name}`; }
function start(src, game) {
  stopRun();
  if (src.kind === 'rev' && !errList(src.only).length) { toast('Aucune erreur à revoir pour l’instant.'); return; }
  if (src.kind === 'srs' && !dueList().some(id => CH[id])) { toast('Rien à revoir aujourd’hui.'); return; }
  R = { src, game, i: 0, res: [], t0: Date.now(), ans: false, items: [] };
  app.innerHTML = `<section class="band play"><div class="wrap pw"><div class="ptop"><button class="lnk" data-quit>← Quitter</button><span>${title()}</span></div><div class="stage" id="stage" aria-live="polite"></div></div></section>`;
  window.scrollTo(0, 0);
  if (game === 'paires') return startPairs();
  if (game === 'test') return startTest();
  if (game === 'chrono' || game === 'vf') R.end = Date.now() + (game === 'vf' ? 45000 : 60000);
  else R.items = uniqueItems(game === 'intrus' || game === 'mise' ? 8 : src.kind === 'rev' ? Math.min(10, Math.max(5, errList(src.only).length * 2)) : src.kind === 'srs' ? Math.min(20, Math.max(8, dueList().length * 4)) : src.kind === 'mix' ? 20 : src.n || 10);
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
  const xp = R.src.kind === 'chap' || R.game === 'methode' ? GAMES[R.game].xp : 10;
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
function testPool() { const played = CORE.filter(c => S.chap[c.id]); return R.src.pool === 'played' && played.length >= 3 ? played : CORE; }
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
  <div class="bar"><b id="bar"></b></div>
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
  if (!left) finishTest();
}
function testMove(to) { if (R.done) return; leaveQ(); R.i = Math.max(0, Math.min(R.items.length - 1, to)); drawTest(); }
function testPick(j) {
  if (R.done) return; const it = R.items[R.i]; R.sel[R.i] = it.c[j];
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
  const prev = S.tests.length ? Math.max(...S.tests.map(x => x.ok)) : null;
  S.tests.push({ d: today(), ok, n, blank, dur: Math.round(dur / 1000), pool: R.src.pool }); if (S.tests.length > 30) S.tests.shift();
  const xp = ok * 10 + (ok === n ? 50 : 0); S.sessions++; markDay(); addXp(xp); badges(); save(); topbar();
  const slow = [...R.res].sort((a, b) => b.dt - a.dt).slice(0, 3).filter(r => r.dt > 0);
  const vd = blank ? `Tu as laissé ${blank} question${blank > 1 ? 's' : ''} vide${blank > 1 ? 's' : ''}. Avec la règle officielle actuelle (pas de pénalité), mieux vaut toujours cocher : une réponse au hasard a 1 chance sur 5 d’être juste.`
    : ok >= 12 ? 'Très solide sous chrono. Vise maintenant le 15/15 en moins de 15 minutes.' : ok >= 9 ? 'Correct sous pression. Regarde les questions où tu as passé le plus de temps : c’est là que se joue le score.' : 'Le chrono fait mal : refais les chapitres concernés en quiz, puis retente un test dans quelques jours.';
  R.bilan = `Bilan test chronométré Circuit TAGE MAGE · ${new Date().toLocaleDateString('fr-FR')}\nScore : ${ok}/${n} · ${wrong} faux · ${blank} sans réponse · ${mmss(dur)} (${fr(+avg.toFixed(0))} s par question)\n` + R.res.filter(r => !r.ok).map(r => `- [${CH[r.it.ch].title}] ${r.it.q.replace(/<[^>]+>/g, '')} : ${r.blank ? 'sans réponse' : 'répondu ' + String(r.val).replace(/<[^>]+>/g, '')}, attendu ${String(r.it.a).replace(/<[^>]+>/g, '')} (${Math.round(r.dt / 1000)} s)`).join('\n');
  $('#stage').innerHTML = nb(`<div class="sum"><div class="finish" aria-hidden="true"></div>
  <div class="sumhead"><div class="big">${ok}<small>/${n}</small></div><div><p class="xpg">+${xp} XP</p><p class="mut">${wrong} faux · ${blank} sans réponse · ${mmss(dur)} au total, ${fr(+avg.toFixed(0))} s par question (repère examen : 80 s)</p>${prev != null && ok > prev ? `<p class="rec">Nouveau meilleur test (avant : ${prev}/${n})</p>` : ''}</div></div>
  <p class="verdict">${vd}</p>
  <p class="sm mut">Les questions viennent de tes chapitres : elles sont souvent plus courtes que celles du vrai test. Ce score mesure ta régularité sous chrono, ce n’est pas une prédiction de score TAGE MAGE.</p>
  ${slow.length ? `<h3>Là où tu as passé le plus de temps</h3><ul class="errl">${slow.map(r => `<li><span class="eq">${r.it.q}</span><span>${Math.round(r.dt / 1000)} s · ${r.ok ? 'juste' : r.blank ? 'sans réponse' : 'faux'} · ${CH[r.it.ch].title}</span></li>`).join('')}</ul>` : ''}
  <h3>Correction</h3><ul class="errl">${R.res.map((r, j) => `<li><span class="eq">${j + 1}. ${r.it.q}</span><span>${r.ok ? '<b class="okt">Juste</b>' : r.blank ? 'Sans réponse' : 'Ta réponse : ' + esc(String(r.val).replace(/<[^>]+>/g, ''))} · attendu : <b>${r.it.a}</b> · ${Math.round(r.dt / 1000)} s</span>${!r.ok && r.it.x ? `<small>${r.it.x}</small>` : ''}</li>`).join('')}</ul>
  <div class="row"><a class="btn k" href="#test">Nouveau test</a>${ok < n ? '<button class="btn" data-act="redo">Revoir mes erreurs</button>' : ''}<a class="btn" href="#progres">Voir mes progrès</a><button class="btn" data-act="copy">Copier le bilan</button></div><p class="hint" id="cpm"></p></div>`);
}

/* Fin de partie */
function verdict(pct, avg, n) {
  if (!n) return 'Aucune réponse : relance quand tu es prêt.';
  if (pct >= 90 && avg <= 4) return 'Automatisme acquis : juste et rapide. Passe au chapitre suivant ou vise le record.';
  if (pct >= 90) return 'Juste, mais encore un peu lent. Enchaîne des contre-la-montre pour gagner en vitesse.';
  if (pct >= 70) return 'En bonne voie. Relis les corrections ci-dessous, puis refais tes erreurs.';
  return 'Pas encore acquis. Repasse par le cours (et les « Teste-toi »), puis reviens.';
}
function finish() {
  if (!R || R.done) return; R.done = true; clearInterval(tick); clearTimeout(tmo);
  const n = R.res.length, ok = R.res.filter(r => r.ok).length, pct = n ? Math.round(ok / n * 100) : 0, dur = Date.now() - R.t0;
  const timedRes = R.res.filter(r => r.dt), avg = timedRes.length ? timedRes.reduce((s, r) => s + r.dt, 0) / timedRes.length / 1000 : 0;
  const key = (R.src.kind === 'chap' ? R.src.id : R.src.kind) + ':' + R.game + (R.src.n ? R.src.n : ''), prev = S.best[key];
  let xp = ok * (R.src.kind === 'chap' || R.game === 'methode' ? GAMES[R.game].xp : 10), rec = '';
  if (R.game !== 'methode') srsFrom(R.res);
  if (R.game === 'quiz' || R.game === 'intrus' || R.game === 'mise' || R.game === 'methode') { if (n && ok === n) { xp += 30; if (R.game === 'quiz' && !R.src.n && R.src.kind !== 'mix') S.perfect++; } if (prev == null || pct > prev) { S.best[key] = pct; if (prev != null) rec = `Nouveau meilleur score (avant : ${prev} %)`; } }
  else if (R.game === 'paires') { if (!R.miss) xp += 10; if (!R.miss && dur < 30000) S.pairsFast++; if (prev == null || dur < prev) { S.best[key] = dur; if (prev != null) rec = `Nouveau record (avant : ${mmss(prev)})`; } }
  else if (prev == null || ok > prev) { S.best[key] = ok; if (prev != null) rec = `Nouveau record (avant : ${prev})`; else if (ok) rec = 'Premier record enregistré'; }
  if (R.src.kind === 'defi' && S.defi !== today()) { xp *= 2; S.defi = today(); if (pct >= 70) S.defis++; rec = (rec ? rec + ' · ' : '') + 'XP doublés (défi du jour)'; }
  const st = R.src.kind === 'chap' && R.game === 'quiz' && !R.src.n ? stars(R.src.id) : null;
  S.sessions++; markDay(); addXp(xp); badges(); save(); topbar();
  const bad = R.res.filter(r => !r.ok), uniq = [...new Map(bad.map(r => [r.it.q, r])).values()];
  const vd = R.game === 'paires' ? (R.miss ? `${R.miss} erreur${R.miss > 1 ? 's' : ''} d’association : refais la série pour la boucler sans faute.` : 'Sans faute. Vise moins de 30 secondes.') : verdict(pct, avg, n);
  const ans = r => r.val === true ? 'Oui' : r.val === false ? 'Non' : r.val;
  R.bilan = `Bilan Circuit TAGE MAGE · ${new Date().toLocaleDateString('fr-FR')}\n${title()}\nScore : ${ok}/${n} (${pct} %) · durée ${mmss(dur)}${avg ? ` · ${fr(avg.toFixed(1))} s par question` : ''}\n` + (uniq.length ? 'Erreurs :\n' + uniq.map(r => `- ${r.it.q.replace(/<[^>]+>/g, '')} : répondu ${String(ans(r)).replace(/<[^>]+>/g, '')}, attendu ${String(r.it.a).replace(/<[^>]+>/g, '')}`).join('\n') : 'Aucune erreur') + `\nVerdict : ${vd}`;
  const back = R.src.n || R.src.kind === 'mix' ? '#revision' : R.src.kind === 'chap' ? `#${R.src.id}-jeux` : '#accueil';
  $('#stage').innerHTML = nb(`<div class="sum"><div class="finish" aria-hidden="true"></div>
  <div class="sumhead"><div class="big">${R.game === 'paires' ? mmss(dur) : `${ok}<small>/${n}</small>`}</div>
  <div><p class="xpg">+${xp} XP</p>${st !== null ? starRow(st) : ''}<p class="mut">${R.game === 'paires' ? `${R.pairs.length} paires · ${R.miss} erreur${R.miss > 1 ? 's' : ''}` : `${pct} % de réussite${avg ? ` · ${fr(avg.toFixed(1))} s par question` : ''}`}</p>${rec ? `<p class="rec">${rec}</p>` : ''}</div></div>
  <p class="verdict">${vd}</p>
  ${uniq.length ? `<h3>À retenir</h3><ul class="errl">${uniq.map(r => `<li><span class="eq">${r.it.q}</span><span>ta réponse : ${esc(String(ans(r)).replace(/<[^>]+>/g, ''))} · attendu : <b>${r.it.a}</b></span>${r.it.x ? `<small>${r.it.x}</small>` : ''}</li>`).join('')}</ul>` : ''}
  <div class="row"><button class="btn k" data-act="again">Rejouer</button>${bad.length && R.game !== 'paires' ? '<button class="btn" data-act="redo">Revoir mes erreurs</button>' : ''}<a class="btn" href="${back}">${back === '#revision' ? 'Retour à la révision' : R.src.kind === 'chap' ? 'Autres jeux' : 'Parcours'}</a><button class="btn" data-act="copy">Copier le bilan</button></div><p class="hint" id="cpm"></p></div>`);
}

/* ---------- Trophées et réglages ---------- */
function revision() {
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><a class="back noprint" href="#accueil">← Parcours</a><h1>Révision express</h1>
  <p class="lead">Tout le programme en un coup d’œil : l’essentiel et les pièges de chaque chapitre. Relis une fiche à voix haute, puis fais ses 5 questions pour vérifier que ça revient.</p>
  <div class="row l noprint"><button class="btn y" data-go="mix">Quiz de révision · 20 questions, tous chapitres</button><button class="btn" data-print>Imprimer ou enregistrer en PDF</button></div>
  <div class="revnav noprint">${CHAPTERS.map(c => `<button class="chipb" data-to="r-${c.id}"><b>${c.short}</b> ${c.title}</button>`).join('')}</div></div></section>
  <section class="band"><div class="wrap">${PARTS.map(p => `<h2 class="rph">${p.id === 'bonus' ? p.title : `Partie ${PT[p.id].n} · ${p.title}`}</h2><div class="revgrid">${p.list.map(c => `<article class="rev" id="r-${c.id}">
    <div class="revh"><span class="rnode">${c.short}</span><div><p class="sm mut">${c.label} · ${c.tag}</p><h2>${c.title}</h2></div></div>
    <ul class="ess">${(c.essentiel || []).map(([k, v]) => `<li><b>${k}</b><span>${v}</span></li>`).join('')}</ul>
    ${c.pieges?.length ? `<div class="pie"><b>Pièges</b><ul>${c.pieges.map(p => `<li>${p}</li>`).join('')}</ul></div>` : ''}
    <div class="row l noprint"><button class="btn k sm" data-q5="${c.id}">5 questions</button><a class="btn sm" href="#${c.id}">Cours complet</a></div></article>`).join('')}</div>`).join('')}</div></section>`);
}
function testPage() {
  const played = CORE.filter(c => S.chap[c.id]).length, hist = S.tests.slice(-10).reverse();
  app.innerHTML = nb(`<section class="band chd"><div class="wrap"><a class="back" href="#accueil">← Parcours</a><h1>Test chronométré</h1>
  <p class="lead">Le format d’un sous-test du TAGE MAGE : 15 questions à choix multiple en 20 minutes, soit 80 secondes par question en moyenne. Pas de correction avant la fin.</p></div></section>
  <section class="band"><div class="wrap narrow">
   <div class="card pad"><h2>Les règles</h2><ul class="rl">
    <li>Tu peux passer une question et y revenir : la grille de numéros te montre ce qui reste.</li>
    <li>Tu peux changer de réponse tant que le temps n’est pas écoulé.</li>
    <li><b>Mauvaise réponse = 0 point, pas de retrait.</b> C’est la règle indiquée aujourd’hui par le site officiel du TAGE MAGE (page « Comprendre son score »), qui remplace l’ancien barème « + 4 / − 1 » encore cité dans les manuels. Donc : ne laisse jamais une case vide.</li>
    <li>Le score affiché est ton nombre de bonnes réponses sur 15. Le site officiel ne publie pas le barème par question, donc pas de note sur 600 inventée ici.</li></ul>
    <div class="row l"><button class="btn y" data-test="all">Tout le programme</button>${played >= 3 ? `<button class="btn k" data-test="played">Seulement mes ${played} chapitres travaillés</button>` : ''}</div></div>
   <div class="card pad"><h2>Mes tests</h2>${hist.length ? `<ul class="thist">${hist.map(t => `<li><span>${dateFr(t.d)}</span><span class="tbar"><i style="width:${t.ok / t.n * 100}%"></i></span><b>${t.ok}/${t.n}</b><span class="sm mut">${t.blank ? t.blank + ' vide' + (t.blank > 1 ? 's' : '') + ' · ' : ''}${mmss(t.dur * 1000)}</span></li>`).join('')}</ul>` : '<p class="mut">Aucun test pour l’instant. Le premier te donnera ton point de départ.</p>'}</div>
  </div></section>`);
}
function progressPage() {
  const n = S.stats.n, p = n ? Math.round(S.stats.ok / n * 100) : 0;
  const rows = CORE.map(c => ({ c, sp: speed(c.id) })).filter(r => r.sp), maxT = Math.max(30, ...rows.map(r => r.sp.med));
  const prio = rows.filter(r => r.sp.n >= 5).map(r => ({ ...r, k: r.sp.med * (1.3 - r.sp.pct / 100) })).sort((a, b) => b.k - a.k).slice(0, 3);
  const sched = CORE.filter(c => S.srs[c.id]).sort((a, b) => S.srs[a.id].due < S.srs[b.id].due ? -1 : 1);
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
   <div class="card pad"><h2>Plages d’entraînement</h2>${seg('sq', [20, 25], 'Carrés (et racines)')}${seg('cu', [12, 20], 'Cubes')}<p class="sm mut">Le Grand Manuel conseille les carrés jusqu’à 25 et les cubes jusqu’à 20 pour la Logique.</p></div>
   <div class="card pad"><h2>Sauvegarde</h2><p class="mut">Copie ce code et colle-le sur ton autre appareil.</p><textarea id="exp" readonly>${esc(btoa(unescape(encodeURIComponent(JSON.stringify(S)))))}</textarea><div class="row l"><button class="btn" data-act="cpexp">Copier le code</button></div>
    <p class="mut" style="margin-top:18px">Importer un code (remplace la progression actuelle) :</p><textarea id="imp" placeholder="Colle ton code ici"></textarea><div class="row l"><button class="btn k" data-act="imp">Importer</button></div><p class="sm" id="impm"></p></div>
   <div class="card pad"><h2>Repartir de zéro</h2><div id="rbox"><button class="btn" data-act="rst">Effacer toute la progression</button></div></div>
  </div></section>`;
}

/* ---------- Routeur ---------- */
function route() {
  stopRun(); topbar();
  const h = decodeURIComponent(location.hash.slice(1)) || 'accueil';
  if (h === 'revision') revision();
  else if (h === 'trophees' || h === 'progres') progressPage();
  else if (h === 'test') testPage();
  else if (h === 'reglages') settings();
  else { const tab = h.endsWith('-jeux') ? 'jeux' : 'cours', id = h.replace(/-jeux$/, ''); if (CH[id]) chapter(CH[id], tab); else home(); }
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);

document.addEventListener('click', e => {
  const l = e.target.closest('a[href^="#"]');
  if (l && l.getAttribute('href') === (location.hash || '#accueil')) { e.preventDefault(); return route(); }
  const b = e.target.closest('button, [data-go]'); if (!b) return; const d = b.dataset;
  if (d.reveal !== undefined) { b.nextElementSibling.hidden = false; b.remove(); return; }
  if (d.read) { if (!S.read[d.read]) { S.read[d.read] = today(); addXp(20); badges(); save(); toast('<b>+20 XP</b> Cours validé'); } return route(); }
  if (d.go === 'defi') return start({ kind: 'defi' }, 'quiz');
  if (d.go === 'rev') return start({ kind: 'rev', only: d.only }, 'quiz');
  if (d.go === 'mix') return start({ kind: 'mix' }, 'quiz');
  if (d.go === 'srs') return start({ kind: 'srs' }, 'quiz');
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
  if (a === 'redo') { const items = R.res.filter(r => !r.ok).map(r => mkItem(CH[r.it.ch], r.it.gk)); const src = R.src.kind === 'test' ? { kind: 'mix' } : R.src, g2 = R.game === 'vf' || R.game === 'chrono' || R.game === 'test' ? 'quiz' : R.game; start(src, g2); if (R) { R.items = items.slice(0, 10); R.i = 0; ask(); } return; }
  if (a === 'copy' || a === 'cpexp') { const t = a === 'copy' ? R.bilan : $('#exp').value, m = a === 'copy' ? $('#cpm') : $('#impm'); try { navigator.clipboard.writeText(t).then(() => { m.textContent = a === 'copy' ? 'Bilan copié : colle-le dans ta conversation avec Claude pour le suivi.' : 'Code copié.'; }, () => { m.textContent = 'Copie bloquée : sélectionne le texte à la main.'; }); } catch (err) { m.textContent = 'Copie bloquée : sélectionne le texte à la main.'; } return; }
  if (a === 'imp') { try { const data = JSON.parse(decodeURIComponent(escape(atob($('#imp').value.trim())))); if (typeof data.xp !== 'number') throw 0; replace(data); toast('Progression importée'); route(); } catch (err) { $('#impm').textContent = 'Code invalide : vérifie que tu l’as copié en entier.'; } return; }
  if (a === 'rst') { $('#rbox').innerHTML = '<p>Effacer XP, séries, records, erreurs et trophées ?</p><div class="row l"><button class="btn danger" data-act="rok">Oui, tout effacer</button><button class="btn" data-act="rno">Annuler</button></div>'; return; }
  if (a === 'rok') { reset(); toast('Progression effacée'); return route(); }
  if (a === 'rno') return settings();
});
document.addEventListener('submit', e => { if (e.target.id === 'f') { e.preventDefault(); respond($('#in').value); } });
document.addEventListener('keydown', e => {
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
