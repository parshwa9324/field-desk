/* Field Desk engine. Runs in the browser and in Node.
   The phone never waits for the network: every step is written down on the phone first and sent later.
   The office may hear a note twice or late. It counts it once. */
(function (root) {
'use strict';
const RATE = 130, PIECE = 1024;                                   // rupees an hour (invented), bytes per piece

/* ---- SHA-256, short and plain ---- */
const K = [], H0 = [];
for (let n = 2, c = 0; c < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (c < 8) H0[c] = (Math.sqrt(n) % 1 * 2 ** 32) | 0; K[c++] = (Math.cbrt(n) % 1 * 2 ** 32) | 0; } }
function sha(bytes) {
  const L = bytes.length, N = ((L + 8) >> 6) + 1, W = new Int32Array(64), H = H0.slice(), M = new Uint8Array(N * 64);
  M.set(bytes); M[L] = 128; const v = new DataView(M.buffer); v.setUint32(N * 64 - 4, L * 8); v.setUint32(N * 64 - 8, Math.floor(L / 2 ** 29));
  const r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let b = 0; b < N; b++) {
    for (let i = 0; i < 16; i++) W[i] = v.getInt32(b * 64 + i * 4);
    for (let i = 16; i < 64; i++) { const x = W[i - 15], y = W[i - 2]; W[i] = (W[i - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + W[i - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) | 0; }
    let [a, e2, c, d, e, f, g, h] = [H[0], H[1], H[2], H[3], H[4], H[5], H[6], H[7]];
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & e2) ^ (a & c) ^ (e2 & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = e2; e2 = a; a = (t1 + t2) | 0;
    }
    [a, e2, c, d, e, f, g, h].forEach((x, i) => H[i] = (H[i] + x) | 0);
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function footage(seed, size) { const r = rng(seed), b = new Uint8Array(size); for (let i = 0; i < size; i++) b[i] = r() * 256; return b; }

/* ---- The rules. The same function runs on the phone and in the office. ---- */
function empty() { return { workers: {}, cams: {}, shifts: {} }; }
function open(s, worker) { return Object.keys(s.shifts).find(k => s.shifts[k].worker === worker && s.shifts[k].back === null); }
function minutes(x) { return Math.max(0, Math.round(x.back - x.out - x.pause)); }
function apply(s, o, office) {                                     // null = fine, text = something is wrong. The phone then refuses, the office writes it down and asks a person
  const w = s.workers[o.worker], x = s.shifts[o.shift];
  if (o.kind === 'yes') { s.workers[o.worker] = { yes: true, lang: o.lang, at: o.at }; return null; }
  if (o.kind === 'no') { s.workers[o.worker] = { yes: false, lang: o.lang, at: o.at }; return null; }
  if (o.kind === 'out') {
    const c = s.cams[o.cam]; let flag = null;
    if (!w || !w.yes) flag = 'no yes from ' + o.worker;
    else if (open(s, o.worker)) flag = o.worker + ' has a camera already';
    else if (c && c.shift && s.shifts[c.shift].back === null) flag = o.cam + ' is with ' + s.shifts[c.shift].worker + ' and with ' + o.worker;
    if (flag && !office) return flag;                               // the phone refuses. The office keeps the note and shows the clash (see clashes)
    s.shifts[o.shift] = { worker: o.worker, cam: o.cam, out: o.at, back: null, pause: 0, since: null, files: [], erased: false };
    s.cams[o.cam] = { shift: o.shift }; return w && w.yes ? null : flag;
  }
  if (!x) return 'unknown shift ' + o.shift;
  if (o.kind === 'pause') { if (x.since === null) x.since = o.at; return null; }
  if (o.kind === 'resume') { if (x.since !== null) { x.pause += o.at - x.since; x.since = null; } return null; }
  if (o.kind === 'back') {
    if (x.back !== null) return 'camera came back twice';
    if (x.since !== null) { x.pause += o.at - x.since; x.since = null; }
    x.back = o.at; x.files = o.files; if (s.cams[x.cam].shift === o.shift) s.cams[x.cam] = { shift: null }; return null;
  }
  if (o.kind === 'stop') { s.workers[x.worker] = { yes: false, at: o.at }; x.erased = true; return null; }   // the worker takes the yes back
  if (o.kind === 'broken') { return o.file + ' is broken on the card'; }
  return 'unknown note';
}

/* Two shifts with the same camera or the same person at the same time. Worked out from the times, so it does not matter which note came first. */
function clashes(s) {
  const k = Object.keys(s.shifts), out = [], end = x => x.back === null ? Infinity : x.back;
  for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) {
    const a = s.shifts[k[i]], b = s.shifts[k[j]]; if (a.out >= end(b) || b.out >= end(a)) continue;
    if (a.cam === b.cam) out.push({ a: k[i], b: k[j], text: a.cam + ' was with ' + a.worker + ' and with ' + b.worker + ' at the same time' });
    else if (a.worker === b.worker) out.push({ a: k[i], b: k[j], text: a.worker + ' had two cameras at the same time' });
  }
  return out;
}

/* ---- The office ---- */
class Office {
  constructor() { this.s = empty(); this.heard = new Map(); this.files = {}; this.money = []; this.flags = []; this.twice = 0; }
  hear(m) {
    if (m.kind === 'missing') { const f = this.files[m.file]; if (f && f.ok) return { ok: true }; const have = f ? f.got : {}; return { need: Array.from({ length: m.n }, (_, i) => i).filter(i => !have[i]) }; }
    if (m.kind === 'piece') {
      if (this.s.shifts[m.shift] && this.s.shifts[m.shift].erased) return { gone: true };
      if (sha(m.data) !== m.sha) return { bad: true };                       // damaged on the way
      const f = this.files[m.file] || (this.files[m.file] = { shift: m.shift, got: {}, ok: false }); if (f.ok) return { ok: true }; f.got[m.i] = m.data; return { got: m.i };
    }
    if (this.heard.has(m.id)) { this.twice++; return this.heard.get(m.id); }   // heard before: same answer, nothing happens again
    let a;
    if (m.kind === 'whole') {
      const f = this.files[m.file], parts = f ? Array.from({ length: m.n }, (_, i) => f.got[i]) : [];
      if (!f || parts.some(p => !p)) return { ok: false };
      const all = new Uint8Array(m.size); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
      if (sha(all) !== m.sha) { delete this.files[m.file]; return { ok: false }; }
      f.ok = true; f.bytes = all; f.got = {}; f.min = m.min; a = { ok: true };
    } else if (m.kind === 'pay') {
      const x = this.s.shifts[m.shift]; if (!x || x.back === null) return { wait: true };
      a = { rupees: Math.round(minutes(x) * RATE / 60) }; this.money.push({ shift: m.shift, worker: x.worker, rupees: a.rupees });
    } else {
      const flag = apply(this.s, m, true); if (flag) this.flags.push(flag);
      if (m.kind === 'stop') for (const k in this.files) if (this.files[k].shift === m.shift) delete this.files[k];
      a = { flag };
    }
    this.heard.set(m.id, a); return a;
  }
}

/* ---- The phone. Everything it knows is in `disk`; the rest may disappear at any moment. ---- */
class Phone {
  constructor(disk, send, name) { this.disk = disk; this.send = send; this.name = name || 'A'; this.m = disk.m ? JSON.parse(disk.m) : { s: empty(), out: [], n: 0, card: {}, trash: [], paid: {}, flags: [] }; }
  save() { this.disk.m = JSON.stringify(this.m); }                      // one write: the note and what it changes, together
  note(o) {
    const o2 = { ...o, id: this.name + '-' + (this.m.n + 1) }, trial = JSON.parse(JSON.stringify(this.m.s)), why = apply(trial, o2);
    if (why) return why;                                                  // the phone says no by itself, also without network
    this.m.n++; this.m.s = trial; this.m.out.push(o2);
    if (o.kind === 'back') for (const f of o.files) if (trial.shifts[o.shift].erased) this.m.trash.push(f.file); else this.m.card[f.file] = { ...f, shift: o.shift, state: 'card', sent: 0 };
    if (o.kind === 'stop') for (const k in this.m.card) if (this.m.card[k].shift === o.shift) { delete this.m.card[k]; this.m.trash.push(k); }
    this.save(); return null;
  }
  pay(shift) { const x = this.m.s.shifts[shift]; if (!x || x.back === null) return 'camera is not back'; if (!this.m.paid[shift] && !this.m.out.some(o => o.id === 'pay-' + shift)) { this.m.out.push({ kind: 'pay', shift, id: 'pay-' + shift }); this.save(); } return null; }
  *ask(m) { yield 'send'; let a; try { a = this.send(m); } catch (e) { a = null; } yield a ? 'answer' : 'nothing'; return a; }
  *work() {                                                               // all that is still owed to the office; may die at every yield
    for (;;) {
      if (this.m.trash.length) { for (const k of this.m.trash) delete this.disk.video[k]; this.m.trash = []; this.save(); yield 'erased'; continue; }
      const o = this.m.out[0];
      if (o) {
        const a = yield* this.ask(o); if (!a || a.wait) return false;
        if (a.flag) this.m.flags.push(a.flag); if (o.kind === 'pay') this.m.paid[o.shift] = a.rupees;
        this.m.out.shift(); this.save(); yield 'saved'; continue;
      }
      const k = Object.keys(this.m.card).find(k => this.m.card[k].state !== 'broken'); if (!k) return true;
      const f = this.m.card[k];
      if (f.state === 'safe') { delete this.disk.video[k]; yield 'wiped'; delete this.m.card[k]; this.save(); continue; }        // the office has it, now the card may be emptied
      const v = this.disk.video[k];
      if (sha(v) !== f.sha) { f.state = 'broken'; this.m.n++; this.m.out.push({ kind: 'broken', shift: f.shift, file: k, id: this.name + '-' + this.m.n }); this.save(); continue; }
      const n = Math.ceil(v.length / PIECE), a = yield* this.ask({ kind: 'missing', file: k, n }); if (!a) return false;
      if (a.need) f.sent = (n - a.need.length) / n;
      if (a.need) for (const i of a.need) {
        const data = v.slice(i * PIECE, (i + 1) * PIECE); const b = yield* this.ask({ kind: 'piece', shift: f.shift, file: k, i, data, sha: sha(data) }); if (!b) return false;
        if (b.gone && this.m.card[k]) { delete this.m.card[k]; this.m.trash.push(k); this.save(); }
        if (!this.m.card[k]) break; f.sent = (n - a.need.length + a.need.indexOf(i) + 1) / n;
      }
      if (!this.m.card[k]) continue;
      const c = yield* this.ask({ kind: 'whole', file: k, n, size: v.length, sha: f.sha, min: f.min, id: 'whole-' + k }); if (!c) return false;
      if (c.ok && this.m.card[k]) { f.state = 'safe'; this.save(); yield 'saved'; }
    }
  }
}
root.Field = { RATE, PIECE, sha, rng, footage, empty, apply, minutes, open, clashes, Office, Phone };
})(typeof module !== 'undefined' ? module.exports : window);
