import { createRequire } from 'module'; import crypto from 'crypto'; import fs from 'fs'; import vm from 'vm';
const require = createRequire(import.meta.url); const { Field } = require('./engine.js');
// 1. SHA-256 against Node's own
for (let i = 0; i < 300; i++) { const b = crypto.randomBytes(i * 3); if (Field.sha(b) !== crypto.createHash('sha256').update(b).digest('hex')) throw Error('sha ' + i); }
console.log('sha-256: 300 of 300 like Node');
function load(patch) { let e = fs.readFileSync('engine.js', 'utf8'); for (const p of patch ? (Array.isArray(patch[0]) ? patch : [patch]) : []) { if (e.split(p[0]).length !== 2) throw Error('patch not found once: ' + p[0]); e = e.replace(p[0], () => p[1]); } const box = { window: {}, module: undefined }; vm.createContext(box); vm.runInContext(e + '\n' + fs.readFileSync('storm.js', 'utf8'), box); return box.window; }
const N = +process.argv[2] || 1000, sum = {}; let bad = 0, files = 0, twice = 0, flags = 0; const w = load(), t0 = Date.now();
for (let s = 1; s <= N; s++) { const d = w.day(s); if (d.wrong.length) { bad++; if (bad < 6) console.log('day', s, d.wrong.slice(0, 4)); } for (const k in d.n) sum[k] = (sum[k] || 0) + d.n[k]; files += d.files; twice += d.twice; flags += d.flags.length; }
console.log(N + ' days in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s, broken days: ' + bad, sum, { files, twice, flags });
// 2. the test itself: put a known mistake into the engine, the days must notice
const bugs = {
  'card emptied before the office has the file': ["const n = Math.ceil(v.length / PIECE), a = yield* this.ask({ kind: 'missing', file: k, n }); if (!a) return false;", "const n = Math.ceil(v.length / PIECE), a = yield* this.ask({ kind: 'missing', file: k, n }); if (!a) return false; delete this.disk.video[k];"],
  'note thrown away before the answer': ['const a = yield* this.ask(o); if (!a || a.wait) return false;', 'this.m.out.shift(); this.save(); const a = yield* this.ask(o); this.m.out.unshift(o); if (!a || a.wait) return false;'],
  'office forgets what it has heard': ['this.heard.set(m.id, a); return a;', 'return a;'],
  'damaged footage is accepted': [["if (sha(m.data) !== m.sha) return { bad: true };", ''], ["if (sha(all) !== m.sha) { delete this.files[m.file]; return { ok: false }; }", '']],
  'footage stays after the yes was taken back': ["if (m.kind === 'stop') for (const k in this.files) if (this.files[k].shift === m.shift) delete this.files[k];", ''],
  'camera without a yes': ["if (!w || !w.yes) flag = 'no yes from ' + o.worker;\n    else if", 'if'],
  'break is paid': ["if (o.kind === 'resume') { if (x.since !== null) { x.pause += o.at - x.since;", "if (o.kind === 'resume') { if (x.since !== null) {"],
  'note and change saved in two steps': ['this.m.n++; this.m.s = trial; this.m.out.push(o2);', 'this.m.n++; this.m.out.push(o2); this.save(); this.m.s = trial;'],
  'payment number made new at every press': ["if (!this.m.paid[shift] && !this.m.out.some(o => o.id === 'pay-' + shift)) { this.m.out.push({ kind: 'pay', shift, id: 'pay-' + shift }); this.save(); }", "{ this.m.n++; this.m.out.push({ kind: 'pay', shift, id: this.name + 'pay' + this.m.n }); this.save(); }"],
  'the office looks at the order of the notes, not at the times': ["if (a.out >= end(b) || b.out >= end(a)) continue;", "if (a.back !== null || b.back !== null) continue;"],
};
for (const [name, p] of Object.entries(bugs)) { const v = load(p); let first = 0, err = ''; for (let s = 1; s <= 300 && !first; s++) { try { const d = v.day(s); if (d.wrong.length) { first = s; err = d.wrong[0]; } } catch (e) { first = s; err = 'crash: ' + e.message; } } console.log((first ? 'noticed on day ' + first : 'NOT NOTICED').padEnd(20), name, err ? '(' + err + ')' : ''); }
