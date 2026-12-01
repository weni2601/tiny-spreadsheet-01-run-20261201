import fs from 'node:fs';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input', O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const fl = Math.floor, EM = -2209161600000;
const Z = c => { throw { e: c }; };
const NT = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const TK = /\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const RK = v => typeof v == 'number' ? 0 : typeof v == 'string' ? 1 : 2;
const fin = x => Number.isFinite(x) ? x : Z('#NUM!');
const D = { number: 0, string: '', boolean: !1 };
let m, p;
const TN = v => typeof v == 'number' ? v : v == null ? 0 : typeof v == 'boolean' ? +v : (m = NT.exec(v)) ? (m[2] ? m[1] / 100 : +m[1]) : Z('#VALUE!');
const TT = v => typeof v == 'string' ? v : v == null ? '' : v?.e ? Z(v.e) : typeof v == 'boolean' ? (v ? 'TRUE' : 'FALSE') : '' + +v.toPrecision(15);
const TB = v => typeof v == 'boolean' ? v : v == null ? false : typeof v == 'number' ? v !== 0 : ({ TRUE: true, FALSE: false })[v.toUpperCase()] ?? Z('#VALUE!');
const ord = (a, b) => { a ??= D[typeof b]; b ??= D[typeof a]; const x = RK(a), y = RK(b); if (x !== y) return x - y; a = x === 1 ? a.toLowerCase() : +a; b = x === 1 ? b.toLowerCase() : +b; return (a > b) - (a < b); };
const at = s => [s.charCodeAt(0) - 64, +s.slice(1)];
const G = (a, l, h) => a.length < l || a.length > h ? Z('#VALUE!') : 0;
function parse(src) {
const ts = [], gs = [];
let t;
TK.lastIndex = 0;
while ((t = TK.exec(src))) ts.push(t);
let i = 0;
const op = v => ts[i]?.[5] === v;
const bin = (nx, os) => () => { let a = nx(); while (ts[i] && os.includes(ts[i][5])) a = ['b', ts[i++][5], a, nx()]; return a; };
const prim = () => {
const t = ts[i++];
if (t[1]) return ['l', +t[1]];
if (t[2]) return ['l', t[2].slice(1, -1).replaceAll('""', '"')];
if (t[3]) { const [p, q] = t[3].replaceAll('$', '').split(':').map(at), r = q || p, g = ['g', p[0], p[1], r[0], r[1]]; gs.push(g); return g; }
if (t[4]) { const w = t[4].toUpperCase(); if (op('(')) { const a = []; for (i++; !op(')'); op(',') && i++) a.push(cmp()); i++; return ['f', w, a]; } return { TRUE: ['l', true], FALSE: ['l', false] }[w] || ['w', w]; }
const e = cmp(); i++; return e;
};
const un = () => (op('-') || op('+') ? ['n', ts[i++][5], un()] : prim());
const pc = () => { let a = un(); for (; op('%'); i++) a = ['p', a]; return a; };
const cmp = bin(bin(bin(bin(bin(pc, ['^']), ['*', '/']), ['+', '-']), ['&']), ['=', '<>', '<', '>', '<=', '>=']);
const a = cmp(); a.rs = gs; return a;
}
function sheet(text) {
const cells = {}, fo = [];
for (const line of text.split('\n')) { if (!line) continue; const [ref, s] = line.split('\t'), [c, r] = at(ref), x = { c, r, ref }; if (s[0] === '=') { x.a = parse(s.slice(1)); x.f = 1; fo.push(x); } else x.v = s[0] === "'" ? s.slice(1) : ({ TRUE: true, FALSE: false })[s] ?? (/^-?\d+(\.\d+)?$/.test(s) ? +s : s); cells[r * 32 + c] = x; }
for (const f of fo) { const s = new Set(); for (const g of f.a.rs) for (let r = g[2]; r <= g[4]; r++) for (let c = g[1]; c <= g[3]; c++) { const x = cells[r * 32 + c]; if (x && x.f) s.add(x); } f.d = s; }
for (const f of fo) { const s = new Set([f]), q = [...f.d]; for (const g of q) if (g === f) { f.y = 1; break; } else if (!s.has(g)) { s.add(g); q.push(...g.d); } }
const V = (c, r) => { const x = cells[r * 32 + c]; if (!x) return null; if (!x.f) return x.v; if (x.y) return { e: '#CIRC!' }; if (x.v !== undefined) return x.v; try { return x.v = E(x.a) ?? 0; } catch (e) { return x.v = e.e ? e : { e: '#VALUE!' }; } };
const R = (c1, r1, c2, r2) => { const o = []; for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) o.push(V(c, r)); return o; };
const U = a => a.flatMap(n => n[0] === 'g' ? R(n[1], n[2], n[3], n[4]).filter(v => typeof ER(v) == 'number') : [TN(E(n))]);
const K = (v, l, t) => { let f = -1; const rv = RK(v); for (let k = 0; k < l.length; k++) { const x = l[k]; if (x == null || x.e || RK(x) !== rv) continue; const o = ord(x, v); if (t === 0 && o === 0) return k; else if (t && (t === 1 ? o <= 0 : o >= 0)) f = k; else if (t) break; } return f; };
const S = (a, l) => { G(a, 1, 2); const t = TT(E(a[0])); const n = a.length === 2 ? N(a[1]) : 1; if (n < 0) Z('#VALUE!'); return l ? t.slice(0, n) : n === 0 ? '' : t.slice(-n); };
const P = (a, k) => { G(a, 1, 1); const n = fl(TN(E(a[0]))); if (n < 61 || n > 2958465) Z('#NUM!'); const d = new Date(EM + n * 864e5); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()][k]; };
const A = (a, f) => f(U(a));
const N = x => Math.trunc(TN(E(x)));
const ER = v => v?.e ? Z(v.e) : v;
const Q = x => x[0] !== 'g' ? Z('#VALUE!') : x;
const W = (q, c, r) => c < 1 || r < 1 ? Z('#VALUE!') : c > q[3] - q[1] + 1 || r > q[4] - q[2] + 1 ? Z('#REF!') : ER(V(q[1] + c - 1, q[2] + r - 1));
const H = {
SUM: a => A(a, x => fin(x.reduce((s, y) => s + y, 0))),
AVERAGE: a => A(a, x => x.length ? fin(x.reduce((s, y) => s + y, 0) / x.length) : Z('#DIV/0!')),
MIN: a => A(a, x => x.length ? Math.min(...x) : 0),
MAX: a => A(a, x => x.length ? Math.max(...x) : 0),
COUNT: a => { let n = 0; for (const x of a) { if (x[0] === 'g') { for (const v of R(x[1], x[2], x[3], x[4])) if (typeof v == 'number') n++; } else { const v = E(x); if (typeof v == 'number' || typeof v == 'boolean' || NT.test(v)) n++; } } return n; },
IF: a => { G(a, 2, 3); return TB(E(a[0])) ? E(a[1]) : a.length === 3 ? E(a[2]) : false; },
VLOOKUP: a => { G(a, 3, 4); const v = E(a[0]); if (v == null) Z('#N/A'); const q = Q(a[1]), col = N(a[2]), ap = a.length === 4 ? TB(E(a[3])) : true, k = K(v, R(q[1], q[2], q[1], q[4]), ap ? 1 : 0); if (k < 0) Z('#N/A'); return W(q, col, k + 1); },
INDEX: a => { G(a, 2, 3); const q = Q(a[0]); let row = N(a[1]), col = 1; if (a.length === 3) col = N(a[2]); else if (q[2] === q[4] && q[3] > q[1]) { col = row; row = 1; } return W(q, col, row); },
MATCH: a => { G(a, 2, 3); const v = E(a[0]); if (v == null) Z('#N/A'); const q = Q(a[1]), t = a.length === 3 ? Math.sign(N(a[2])) : 1; if (q[2] !== q[4] && q[1] !== q[3]) Z('#N/A'); const k = K(v, R(q[1], q[2], q[3], q[4]), t); return k < 0 ? Z('#N/A') : k + 1; },
CONCAT: a => a.map(x => x[0] === 'g' ? R(x[1], x[2], x[3], x[4]).map(TT).join('') : TT(E(x))).join(''),
LEFT: a => S(a, 1),
RIGHT: a => S(a, 0),
LEN: a => { G(a, 1, 1); return TT(E(a[0])).length; },
DATE: a => { G(a, 3, 3); const [y, mo, d] = a.map(N); const ms = y * 12 + (mo - 1), yy = fl(ms / 12); if (y < 1900 || y > 9999 || yy < 100) Z('#NUM!'); const s = (Date.UTC(yy, ms - yy * 12, d) - EM) / 864e5; if (s < 61 || s > 2958465) Z('#NUM!'); return s; },
YEAR: a => P(a, 0),
MONTH: a => P(a, 1),
DAY: a => P(a, 2),
};
const B = (o, a, b) => { if (o === '&') return TT(a) + TT(b); if (o === '=' || o === '<' || o === '>' || o.length > 1) { const r = ord(a, b); return { '=': !r, '<>': !!r, '<': r < 0, '>': r > 0, '<=': r <= 0, '>=': r >= 0 }[o]; } const x = TN(a), y = TN(b); return { '+': () => fin(x + y), '-': () => fin(x - y), '*': () => fin(x * y), '/': () => y === 0 ? Z('#DIV/0!') : fin(x / y), '^': () => (p = Math.pow(x, y), x === 0 && y <= 0 ? Z(y ? '#DIV/0!' : '#NUM!') : Number.isNaN(p) ? Z('#NUM!') : fin(p)) }[o](); };
function E(n) { const [k, a, b, c, d] = n; if (k === 'l') return a; if (k === 'g') { if (a !== c || b !== d) Z('#VALUE!'); return ER(V(a, b)); } if (k === 'w') Z('#NAME?'); if (k === 'n') { const v = E(b); if (a === '+') return v; return -TN(v); } if (k === 'p') return TN(E(a)) / 100; if (k === 'f') { const f = H[a]; return f ? f(b) : Z('#NAME?'); } return B(a, E(b), E(c)); }
const Y = v => v?.e ? v.e : typeof v == 'string' ? JSON.stringify(v) : typeof v == 'boolean' ? (v ? 'TRUE' : 'FALSE') : '' + (v ?? 0);
return fo.map(x => `${x.ref}\t${Y(V(x.c,x.r))}\n`).join('');
}
for (const id of fs.readdirSync(I)) { const o = `${O}/${id}`; fs.mkdirSync(o, { recursive: true }); fs.writeFileSync(o + '/values.txt', sheet(fs.readFileSync(`${I}/${id}/workbook.txt`, 'utf8'))); }
