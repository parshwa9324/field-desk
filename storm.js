/* One bad day, made by chance: people, cameras, breaks, two leads with a phone each, a network that loses questions and answers,
   damages pieces, and an app that dies at any point. Afterwards five promises are checked. */
(function (root) {
'use strict';
const F = root.Field || root;
function day(seed, E) {
  E = E || F; const r = F.rng(seed), pick = a => a[Math.floor(r() * a.length)], W = Array.from({ length: 3 + Math.floor(r() * 5) }, (_, i) => 'W' + (i + 1)), C = Array.from({ length: W.length + 1 }, (_, i) => 'Cam ' + (i + 1));
  const office = new E.Office(), n = { shifts: 0, deaths: 0, lostQ: 0, lostA: 0, damaged: 0, stops: 0, brokenCards: 0 }, truth = { shifts: {}, files: {}, yes: {}, erased: new Set() }, wrong = [];
  let calm = false, t = 480, fileNo = 0, shiftNo = 0;
  const send = m => {
    if (!calm && r() < .22) { n.lostQ++; throw Error('lost'); }
    if (m.data && !calm && r() < .2) { n.damaged++; m = { ...m, data: m.data.slice() }; m.data[Math.floor(r() * m.data.length)] ^= 1 + Math.floor(r() * 255); }
    const a = office.hear(m); if (!calm && r() < .22) { n.lostA++; throw Error('lost'); } return a;
  };
  const make = name => { const disk = { kept: null, video: {}, get m() { return this.kept; }, set m(v) { this.kept = v; if (!calm && r() < .05) throw Error('dead'); } }; return { name, disk, phone: new E.Phone(disk, send, name), job: null }; }, P = [make('A'), make('B')];
  const promise = () => { for (const k in truth.files) { const f = truth.files[k], o = office.files[k]; if (!P.some(p => k in p.disk.video) && !truth.erased.has(f.shift) && !(o && o.ok && F.sha(o.bytes) === f.sha)) wrong.push('lost ' + k); } };
  const run = (p, steps) => { while (steps-- > 0) { if (!p.job) p.job = p.phone.work(); let x; try { x = p.job.next(); } catch (e) { if (e.message !== 'dead') throw e; die(p); promise(); continue; } promise(); if (x.done) { p.job = null; return; } } };
  const note = (p, o) => { try { return p.phone.note(o); } catch (e) { if (e.message !== 'dead') throw e; die(p); return null; } };   // it was written down before the app died
  const pay = (p, k) => { try { p.phone.pay(k); } catch (e) { if (e.message !== 'dead') throw e; die(p); } };
  const die = p => { n.deaths++; p.job = null; p.phone = new E.Phone(p.disk, send, p.name); };
  const mine = p => Object.keys(p.phone.m.s.shifts).filter(k => p.phone.m.s.shifts[k].back === null);
  for (let step = 0; step < 70; step++) {
    t += Math.floor(r() * 14); const p = pick(P), q = r();
    if (q < .14) { const w = pick(W); if (truth.yes[w] === undefined) { const y = r() < .85; truth.yes[w] = y; const by = p; note(by, { kind: y ? 'yes' : 'no', worker: w, lang: pick(['hi', 'gu', 'en']), at: t }); truth['by' + w] = by.name; } }
    else if (q < .36) {
      const w = pick(W), c = pick(C); if (Object.values(truth.shifts).some(x => x.worker === w && x.back === null)) continue;
      const id = 'S' + (++shiftNo), why = note(p, { kind: 'out', shift: id, worker: w, cam: c, at: t });
      if (!why) { if (truth['by' + w] !== p.name || !truth.yes[w]) wrong.push('camera without a yes'); truth.shifts[id] = { worker: w, cam: c, out: t, back: null, pause: 0, since: null, by: p.name }; n.shifts++; }
    }
    else if (q < .44) { const k = pick(mine(p)); if (k) { const x = truth.shifts[k]; if (x.since === null) { note(p, { kind: 'pause', shift: k, at: t }); x.since = t; } else { note(p, { kind: 'resume', shift: k, at: t }); x.pause += t - x.since; x.since = null; } } }
    else if (q < .60) { const k = pick(mine(p)); if (k) back(p, k); }
    else if (q < .64) { const all = Object.keys(truth.shifts).filter(k => truth.shifts[k].by === p.name && !truth.erased.has(k)); const k = pick(all); if (k) { truth.erased.add(k); truth.yes[truth.shifts[k].worker] = false; n.stops++; note(p, { kind: 'stop', shift: k, at: t }); } }
    else if (q < .72) { const k = pick(Object.keys(truth.shifts).filter(k => truth.shifts[k].by === p.name)); if (k) { pay(p, k); if (r() < .5) pay(p, k); } }
    else if (q < .80) die(p);
    else run(p, 1 + Math.floor(r() * 25));
    promise();
  }
  function back(p, k) {
    const x = truth.shifts[k]; t += 5; if (x.since !== null) { x.pause += t - x.since; x.since = null; } x.back = t; const files = [];
    for (let i = 0; i < 1 + Math.floor(r() * 3); i++) {
      const id = 'f' + (++fileNo), v = F.footage(seed * 1000 + fileNo, 600 + Math.floor(r() * 5200)), h = F.sha(v), hurt = r() < .05; p.disk.video[id] = v;
      if (hurt) { v[3] ^= 5; n.brokenCards++; } else truth.files[id] = { shift: k, sha: h }; files.push({ file: id, sha: h, min: 60 });
    }
    note(p, { kind: 'back', shift: k, at: t, files });
  }
  calm = true;                                                         // evening: the network is fine again
  for (const p of P) { for (const k of mine(p)) back(p, k); for (const k in truth.shifts) if (truth.shifts[k].by === p.name) pay(p, k); }
  for (let i = 0; i < 6; i++) for (const p of P) run(p, 100000);
  promise();
  for (const k in truth.files) if (!truth.erased.has(truth.files[k].shift) && !(office.files[k] && office.files[k].ok)) wrong.push('never arrived ' + k);
  for (const k in truth.shifts) { const x = truth.shifts[k], got = office.money.filter(m => m.shift === k), due = Math.round(Math.max(0, x.back - x.out - x.pause) * F.RATE / 60); if (got.length !== 1) wrong.push(k + ' paid ' + got.length + ' times'); else if (got[0].rupees !== due) wrong.push(k + ' got ' + got[0].rupees + ' instead of ' + due); }
  for (const k in office.files) if (truth.erased.has(office.files[k].shift)) wrong.push('kept footage of someone who took the yes back');
  for (const p of P) for (const k in p.disk.video) if (p.phone.m.card[k] === undefined) wrong.push('footage forgotten on a card ' + k);
  for (const k in office.s.shifts) { const x = office.s.shifts[k]; if (!truth.shifts[k] || truth.shifts[k].cam !== x.cam) wrong.push('shift mixed up'); }
  const ids = Object.keys(truth.shifts), real = []; for (const a of ids) for (const b of ids) { const x = truth.shifts[a], y = truth.shifts[b]; if (a < b && x.cam === y.cam && x.out < y.back && y.out < x.back) real.push(a + b); }
  const seen = E.clashes(office.s).map(c => [c.a, c.b].sort().join('')).sort(); if (seen.join() !== real.sort().join()) wrong.push('camera with two people: ' + real.length + ' real, ' + seen.length + ' shown');
  n.clashes = real.length;
  return { wrong: [...new Set(wrong)], n, files: Object.keys(truth.files).length, twice: office.twice, flags: office.flags };
}
root.day = day;
})(typeof module !== 'undefined' ? module.exports : window);
