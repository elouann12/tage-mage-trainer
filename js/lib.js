// Outils partagés par le moteur et par tous les chapitres.
export const rnd = a => a[Math.floor(Math.random() * a.length)];
export const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const nz = (a, b) => { let x; do x = ri(a, b); while (!x); return x; };

// Affichage à la française : virgule décimale, espace des milliers, vrai signe moins.
export const fr = x => String(x).replace('.', ',').replace('-', '−');
export const g = n => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 6 }).replace('-', '−');
export const par = n => (n < 0 ? `(${g(n)})` : g(n));
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => SUP[d]);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Arithmétique
export const isP = n => { if (n < 2) return false; for (let p = 2; p * p <= n; p++) if (n % p === 0) return false; return true; };
export const minF = n => { for (let p = 2; p * p <= n; p++) if (n % p === 0) return p; return n; };
export const ds = n => String(Math.abs(n)).split('').reduce((s, c) => s + +c, 0);
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const lcm = (a, b) => a / gcd(a, b) * b;
export const red = (a, b) => { const k = gcd(a, b); return [a / k, b / k]; };
export const fs = (a, b) => { [a, b] = red(a, b); return b === 1 ? String(a) : `${a}/${b}`; };
export const PRIMES = range(2, 101).filter(isP);

// Lecture d'une réponse tapée : accepte espaces, virgule, signe −, et le %.
// Si la question demande un pourcentage (it.pct), « 25 % » et « 25 » valent tous deux 25.
export function pn(s) {
  s = String(s).replace(/[\s  ]/g, '').replace(/[−–]/g, '-').replace(',', '.');
  const pc = s.endsWith('%'); if (pc) s = s.slice(0, -1);
  if (!/^[-+]?\d*\.?\d+$/.test(s)) return NaN;
  const n = parseFloat(s); return pc ? n / 100 : n;
}
export function check(it, v) {
  if (it.t === 'yn' || it.t === 'qcm') return v === it.v;
  if (it.t === 'let') return String(v).trim().toUpperCase() === it.v;
  const n = pn(it.pct ? String(v).replace('%', '') : v); return Number.isFinite(n) && Math.abs(n - it.v) <= (it.tol || 1e-9);
}

// Mauvaises réponses plausibles (vrai/faux, paires) : celles du chapitre d'abord, puis des voisines.
const swap = v => { const s = String(Math.abs(v)); if (s.length < 2) return v + 3; const t = s.slice(0, -2) + s.slice(-1) + s.slice(-2, -1); return Math.sign(v) * +t; };
export function wrongs(it, k = 3) {
  const right = it.s ?? it.a;
  if (it.t === 'qcm') return shuf(it.c.filter(c => c !== it.v)).slice(0, k);
  if (it.t === 'let') { const i = it.v.charCodeAt(0) - 65; return shuf([-2, -1, 1, 2].map(d => String.fromCharCode(65 + (i + d + 26) % 26))).slice(0, k); }
  const out = new Set();
  for (const x of shuf(it.d || [])) { const s = typeof x === 'number' ? g(x) : x; if (s !== right && (typeof x !== 'number' || x !== it.v)) out.add(s); if (out.size >= k) return [...out]; }
  const v = it.v, dec = Number.isInteger(v) ? 0 : Math.min(3, (String(v).split('.')[1] || '').length), st = 10 ** -dec;
  const c = dec ? [v + st, v - st, v * 10, v / 10, v + 5 * st, v - 5 * st] : [v + 1, v - 1, v + 2, v - 2, v + 10, v - 10, swap(v), v + ri(3, 9), v - ri(3, 9)];
  for (const x of shuf(c)) { const y = +(+x).toFixed(dec); const s = dec ? fr(y) : g(y); if (y !== v && (v < 0 || y >= 0) && s !== right) out.add(s); if (out.size >= k) break; }
  return [...out];
}

// Écriture d'expressions : 3x − 5, −x + 7, 2x + 3y = 17, x² − 7x + 10
const co = (a, v, first) => { if (!a) return ''; const s = a < 0 ? '−' : '+', m = Math.abs(a), t = (m === 1 && v ? '' : g(m)) + v; return first ? (a < 0 ? '−' : '') + t : ` ${s} ${t}`; };
export function terms(list) { let out = '', first = true; for (const [a, v] of list) { if (!a) continue; out += co(a, v, first); first = false; } return out || '0'; }
export const lin = (a, b) => terms([[a, 'x'], [b, '']]);
export const lin2 = (a, b, c) => `${terms([[a, 'x'], [b, 'y']])} = ${g(c)}`;
export const poly2 = (a, b, c) => terms([[a, 'x²'], [b, 'x'], [c, '']]);

// Problèmes écrits : chaque modèle renvoie { txt, def, ask, eq, traps, sol, unit, steps, why }.
// On en tire deux exercices : traduire l'énoncé (mise) et le résoudre (pb).
export function problemSet(T) {
  return {
    mise: () => { const t = rnd(T)(), traps = shuf([...new Set(t.traps)].filter(x => x !== t.eq)).slice(0, 3); return { q: `${t.txt} ${t.def}`, t: 'qcm', c: shuf([t.eq, ...traps]), v: t.eq, a: t.eq, x: t.why }; },
    pb: () => { const t = rnd(T)(); return { q: `${t.txt} ${t.ask}`, t: 'num', neg: t.sol < 0, v: t.sol, a: g(t.sol) + (t.unit ? ' ' + t.unit : ''), s: g(t.sol), x: `${t.def} ${t.eq}. ${t.steps}` }; },
  };
}

// Test chronométré : transforme une question en QCM à 5 choix (format TAGE MAGE).
// Renvoie null si la question ne s'y prête pas (oui/non, lettre, pas assez de leurres crédibles).
export function toTest(it) {
  if (it.t === 'qcm') return it.c.length >= 3 ? { ...it } : null;
  if (it.t !== 'num') return null;
  const s = String(it.s ?? it.a), a = String(it.a), unit = a.startsWith(s) ? a.slice(s.length) : '';
  const w = wrongs(it, 4); if (w.length < 3) return null;
  const v = s + unit, c = shuf([v, ...w.map(x => x + unit)]);
  return new Set(c).size === c.length ? { ...it, t: 'qcm', c, v, a: v } : null;
}
