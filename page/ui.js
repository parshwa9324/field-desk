(function () {
'use strict';
const F = window.Field, { T, PEOPLE, ASK } = window.Words, $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms)), KEY = 'field-desk-2', OPEN = 480, SHUT = 1080;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, stage = $('stage'), rs = n => '₹' + n.toLocaleString('en-IN'), hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0'), clamp = (a, x, b) => Math.max(a, Math.min(b, x));
const CAMS = [10, 10, 10, 3, 10, 9, 10, 6];                             // hours of charge in the morning, invented
const ICON = {
  cut: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 15.8 16.5 3.5M16 15.8 7.5 3.5"/>', tie: '<path d="M2 12h5c3 0 3-5 6-5s3 5 0 5-3 5 0 5 3-5 6-5h3"/>', weak: '<path d="M2 12h3M8 12h2.4M13.4 12h2M18.6 12h3.4M11 8l1.6-2M15 16l-1.4 2.2"/>', kill: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="m9.6 9 4.8 5M14.4 9l-4.8 5"/>',
  hurt: '<path d="M6 3h8l4 4v14H6z"/><path d="m13 9-3 3.4h4L11 16"/>', same: '<circle cx="8.5" cy="12" r="5.5"/><circle cx="15.5" cy="12" r="5.5"/>', eve: '<circle cx="12" cy="12" r="9"/><path d="M12 6.6V12l3.4 4"/>', again: '<path d="M4 12a8 8 0 1 0 2.6-5.9M4 3.6V8h4.4"/>', stop: '<path d="M9 11.5V5.4a1.6 1.6 0 0 1 3.2 0V11l4.6 1.1a2.4 2.4 0 0 1 1.8 2.7l-.7 4A2.9 2.9 0 0 1 15 21.200h-3.200a3 3 0 0 1-2.3-1.100l-3.9-4.900a1.5 1.5 0 0 1 2.2-2z"/>', ear: '<path d="M4 9.500v5h3.200L12 19V5L7.2 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a7.8 7.8 0 0 1 0 11"/>',
}, icon = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

/* ---- words ---- */
let tongue = 0; const t = (k, v) => T[k][tongue].replace(/\{(\w)\}/g, (_, x) => v[x]).replace(/\b1 (note|video)s\b/g, '1 $1'), person = w => PEOPLE.find(p => p[0] === w), called = w => person(w) ? person(w)[1][tongue] : w, long = m => { m = Math.max(0, Math.round(m)); return m >= 60 ? t('hm', { h: Math.floor(m / 60), m: m % 60 }) : t('m', { m }); };

/* ---- what survives: the phone's disk and the office. Kept in this browser, so a reload is just another crash ---- */
let W, phone, second, net = 'good', busy = {}, log = [], epoch = 0, mine = false, gone = false, tale = null, taps = {};
function film(x) { const v = F.footage(x.seed, x.size); if (x.hurt) v[7] ^= 9; return v; }
function disk(name) {
  const d = { video: {}, seeds: W.disks[name].video };
  for (const k in d.seeds) d.video[k] = film(d.seeds[k]);
  Object.defineProperty(d, 'm', { get() { return W.disks[name].m; }, set(v) { W.disks[name].m = v; for (const k in d.seeds) if (!d.video[k]) delete d.seeds[k]; keep(); } });
  d.add = (k, x) => { d.seeds[k] = x; d.video[k] = film(x); W.pieces[k] = Math.ceil(x.size / F.PIECE); }; return d;
}
function keep() { try { localStorage.setItem(KEY, JSON.stringify({ mine, net, knots: thread.knots, clock: W.clock, told: W.told, n: W.n, disks: W.disks, breaks: W.breaks, pieces: W.pieces, log, office: { s: W.office.s, heard: [...W.office.heard], files: Object.fromEntries(Object.entries(W.office.files).filter(([, f]) => f.ok).map(([k, f]) => [k, { shift: f.shift, ok: true, min: f.min, got: {} }])), money: W.office.money, flags: W.office.flags, twice: W.office.twice } })); } catch (e) { /* private window: all works, only a reload forgets */ } }
function load(fresh) {
  epoch++; let old = null; try { old = fresh ? null : JSON.parse(localStorage.getItem(KEY)); } catch (e) { old = null; } if (old && !old.mine) old = null;
  W = { clock: OPEN, told: OPEN, n: 0, disks: { A: { m: null, video: {} }, B: { m: null, video: {} } }, office: new F.Office(), breaks: {}, pieces: {} }; log = []; mine = !!old;
  if (old) { for (const k of ['clock', 'told', 'n', 'disks', 'breaks', 'pieces']) W[k] = old[k]; log = old.log || []; net = old.net || 'good'; thread.knots = old.knots || []; thread.cut = net === 'off' ? 12 : -1; Object.assign(W.office, old.office, { heard: new Map(old.office.heard) }); }
  boot('A'); boot('B'); busy = {}; taps = {}; if (!old) morning(); cloth.reset(); keep();
}
function morning() {                                                   // three people were asked before you came
  const n = (o, at) => { W.clock = at; phone.note({ ...o, at }); };
  n({ kind: 'yes', worker: 'Asha', lang: 'gu' }, 482); n({ kind: 'out', shift: 'S' + (++W.n), worker: 'Asha', cam: 'Cam 3' }, 484); n({ kind: 'yes', worker: 'Bharat', lang: 'hi' }, 487); n({ kind: 'out', shift: 'S' + (++W.n), worker: 'Bharat', cam: 'Cam 5' }, 489); n({ kind: 'no', worker: 'Chandrika', lang: 'gu' }, 492); W.clock = 494;
  const g = phone.work(); for (let i = 0; i < 99 && !g.next().done; i++); W.told = 494;
}
function boot(name) { const p = new F.Phone(disk(name), m => send(m), name); if (name === 'A') phone = p; else second = p; return p; }

/* ---- the line ---- */
let lost = null;
function send(m) {
  lost = null; if (net === 'off') { lost = 'question'; throw Error('no line'); }
  if (net === 'bad' && Math.random() < .2) { lost = 'question'; throw Error('lost'); }
  if (net === 'bad' && m.data && Math.random() < .1) { m = { ...m, data: m.data.slice() }; m.data[0] ^= 77; }
  const before = W.office.twice, a = W.office.hear(m); hear(m, a, W.office.twice > before); keep();
  if (net === 'bad' && Math.random() < .2) { lost = 'answer'; throw Error('lost'); } return a;
}
const cam = c => 'Camera ' + c.slice(4);
function hear(m, a, twice) {
  const s = W.office.s, x = s.shifts[m.shift], who = m.worker || (x && x.worker); let e = null;
  if (m.kind === 'yes') e = who + ' said yes, in ' + ASK[m.lang][1]; else if (m.kind === 'no') e = who + ' said no'; else if (m.kind === 'out') e = cam(m.cam) + ' to ' + who; else if (m.kind === 'pause') e = who + ' on a break'; else if (m.kind === 'resume') e = who + ' back at work'; else if (m.kind === 'back') e = cam(x.cam) + ' back from ' + who; else if (m.kind === 'stop') e = who + ' took the yes back, video deleted'; else if (m.kind === 'broken') e = 'One video of ' + who + ' is broken'; else if (m.kind === 'pay' && a.rupees !== undefined) e = who + ' is paid ' + rs(a.rupees); else if (a.bad) e = 'A damaged piece came. Asked for it again';
  if (!twice) { const b = W.breaks[m.shift] || (W.breaks[m.shift] = []), last = b[b.length - 1]; if (m.kind === 'pause') b.push([m.at, null]); else if ((m.kind === 'resume' || m.kind === 'back') && last && last[1] === null) last[1] = m.at; if (m.at) W.told = Math.max(W.told, m.at); }
  if (!e) return; log.unshift({ e: twice ? e + ': came twice, counted once' : (m.at ? hhmm(m.at) + '  ' : '') + e, twice }); log.length = Math.min(log.length, 8);
}
/* the phone works through what it owes. A crash simply drops this loop */
const TRIP = 430, later = f => { const e = epoch; setTimeout(() => { if (e === epoch) f(); }, calm ? 0 : TRIP); };
async function work(name) {
  const at = epoch, id = {}; busy[name] = id; const p = name === 'A' ? phone : second; let g = p.work(), kind = 'note';
  while (busy[name] === id && at === epoch) {
    let r; try { r = g.next(); } catch (e) { console.error(e); return; }
    if (r.done) { draw(); if (!p.m.out.length && !p.m.trash.length && !Object.values(p.m.card).some(f => f.state !== 'broken')) { busy[name] = null; if (net === 'good') W.told = W.clock; later(draw); return; } await wait(net === 'good' ? 160 : 700); g = p.work(); continue; }
    if (r.value === 'send') { kind = p.m.out.length ? 'note' : 'video'; await wait(net === 'good' ? 34 : net === 'bad' ? 190 : 60); }
    else if (r.value === 'answer') { thread.bead(kind, 1); if (kind === 'note' || net === 'bad') later(() => thread.bead('answer', -1)); drawPhone(); later(drawOffice); await wait(net === 'good' ? (kind === 'note' ? 120 : 16) : 160); }
    else if (r.value === 'nothing') { if (lost === 'answer') { thread.bead(kind, 1); later(() => { drawOffice(); thread.bead('answer', -1, .3 + Math.random() * .4); }); } else thread.bead(kind, 1, net === 'off' ? 1 : .25 + Math.random() * .5); drawPhone(); await wait(net === 'off' ? 1500 : 420); }
    else drawPhone();
  }
}
function go(name) { name = name || 'A'; if (!busy[name]) work(name); draw(); }

/* ---- the phone ---- */
const shiftOf = w => { const s = phone.m.s.shifts, k = Object.keys(s).filter(k => s[k].worker === w); return k.length ? k[k.length - 1] : null; };
const worked = x => (x.back === null ? W.clock : x.back) - x.out - x.pause - (x.since !== null ? W.clock - x.since : 0), due = x => Math.round(Math.max(0, F.minutes(x)) * F.RATE / 60);
const TICK = 'M-7.5 .5-2.5 5.5 8-5.5', tag = (kind, n, p) => `<svg class="tag" viewBox="-22 -22 44 44" aria-hidden="true">` + ({
  none: '<circle r="19.5" fill="none" stroke="#a9b0cf" stroke-width="1.8" stroke-dasharray="4 4.17"/>', no: '<circle r="20.5" fill="#e9ecf8"/><path d="M-6 0H6" stroke="#555c7f" stroke-width="2.6" stroke-linecap="round"/>', yes: `<circle r="20.5" fill="#e9ecf8"/><path d="${TICK}" fill="none" stroke="#212e86" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  out: `<circle r="21" fill="#212e86"/><circle r="17.3" fill="none" stroke="#7884cf" stroke-width="1.4"/><text y="7" fill="#fff">${n}</text>`, rest: `<circle r="19.7" fill="#fff" stroke="#212e86" stroke-width="2.6" stroke-dasharray="7 3.3"/><text y="7" fill="#212e86">${n}</text>`,
  ring: `<circle r="18.5" fill="none" stroke="#dfe3f4" stroke-width="5"/><circle r="18.5" fill="none" stroke="#212e86" stroke-width="5" pathLength="100" stroke-dasharray="${(p * 100).toFixed(1)} 100" transform="rotate(-90)"/><text y="7" fill="#11173c">${n}</text>`, safe: `<circle r="21" fill="#212e86"/><path d="${TICK}" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  hurt: '<circle r="19.7" fill="#fff" stroke="#df3527" stroke-width="2.6"/><path d="M0-8.500V2M0 7.800v.4" stroke="#df3527" stroke-width="3.4" stroke-linecap="round"/>', gone: '<circle r="20.5" fill="#e9ecf8"/><circle cx="-6" r="2.2" fill="#8990b3"/><circle cx="6" r="2.2" fill="#8990b3"/>' }[kind]) + '</svg>';
function state(w) {
  const me = phone.m.s.workers[w], k = shiftOf(w), x = k && phone.m.s.shifts[k];
  if (!x || (x.back !== null && x.erased === false && me && me.at > x.back && me.yes)) { if (!me) return { tag: tag('none'), line: t('notAsked'), btn: ['ask', t('ask')] }; if (!me.yes) return { tag: tag('no'), line: t('saidNo') }; return { tag: tag('yes'), line: t('saidYes'), btn: ['give', t('give')] }; }
  const c = x.cam.slice(4);
  if (x.back === null) return { k, x, tag: tag(x.since !== null ? 'rest' : 'out', c), line: x.erased ? t('gone') : x.since !== null ? t('onBreak') : long(worked(x)), btn: x.since !== null ? ['resume', t('resume')] : ['back', t('back')] };
  const f = Object.values(phone.m.card).filter(f => f.shift === k), hurt = f.filter(f => f.state === 'broken').length, on = f.filter(f => f.state !== 'broken'), all = x.files.length, part = all ? (all - on.length - hurt + on.reduce((s, f) => s + (f.state === 'safe' ? 1 : f.sent || 0), 0)) / all : 1, r = { k, x, hurt };
  if (x.erased) { r.tag = tag('gone'); r.line = t('gone'); } else if (on.length) { r.tag = tag('ring', c, part); r.line = t('onCard', { n: on.length }); } else if (hurt) { r.tag = tag('hurt'); r.line = t('hurt', { n: hurt }); } else { r.tag = tag('safe'); r.line = t('safe'); }
  const paid = phone.m.paid[k], asked = phone.m.out.some(o => o.id === 'pay-' + k); r.btn = paid !== undefined ? [null, t('paid', { r: rs(paid) })] : asked ? ['pay', t('waits', { r: rs(due(x)) })] : ['pay', t('pay', { r: rs(due(x)) })]; r.quiet = asked; return r;
}
const put = (el, html) => { if (el._h !== html) { const f = document.activeElement, key = f && f !== el && el.contains(f) ? f.dataset.do : null; el.innerHTML = el._h = html; if (key) { const n = el.querySelector(`[data-do="${key}"]`) || el.querySelector('button:not([disabled])'); if (n) n.focus({ preventScroll: true }); } } };
function drawPhone() {
  $('clock').textContent = hhmm(W.clock); $('unit').textContent = t('unit'); const lang = ['en', 'hi', 'gu'][tongue]; $('screen').lang = lang; $('screen').className = 'screen ' + net; $('none').textContent = net === 'off' ? t('offline') : ''; for (const b of stage.querySelectorAll('[data-l]')) b.setAttribute('aria-pressed', b.dataset.l === lang);
  for (const li of $('people').children) { const w = li.dataset.w, r = state(w); put(li.firstChild, `<button class="who" data-do="card"${r.k ? '' : ' disabled'}>${r.tag}<b>${called(w)}</b><small>${r.line}</small></button>`); put(li.lastChild, !r.btn ? '' : r.btn[0] ? `<button class="btn${r.quiet || r.btn[0] === 'resume' ? '' : ' main'}" data-do="${r.btn[0]}">${r.btn[1]}</button>` : `<span class="btn done">${r.btn[1]}</span>`); }
  const o = phone.m.out.length, c = Object.values(phone.m.card).filter(f => f.state !== 'broken'), any = o || c.length;
  $('out').className = 'out' + (any ? '' : ' clear'); put($('out'), `<p><span>${any ? t(!o ? 'waitV' : !c.length ? 'waitN' : 'wait', { a: o, b: c.length }) : t('allIn')}</span></p><div class="slips" aria-hidden="true">${any ? '<i class="n"></i>'.repeat(Math.min(o, 12)) + c.slice(0, 12).map(f => `<i${f.state === 'safe' ? ' class="s"' : ''}></i>`).join('') : '<i class="s"></i>'.repeat(6)}</div>`);
}
/* ---- sheets on the phone ---- */
function sheet(html) { const s = $('sheet'); s.innerHTML = '<div>' + html + '</div>'; s.classList.add('on'); const b = s.querySelector('button'); if (b && !tale) b.focus({ preventScroll: true }); if (innerWidth < 660 && !tale) document.querySelector('.phone').scrollIntoView({ block: 'end', behavior: calm ? 'auto' : 'smooth' }); }
const shut = () => $('sheet').classList.remove('on'), isOpen = () => $('sheet').classList.contains('on');
const voice = l => { try { return speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(l)); } catch (e) { return null; } };
function ask(w, l) { const L = ASK[l]; sheet(`<h3 id="sh">${t('read', { w: called(w) })}</h3><div class="tongue">${Object.keys(ASK).map(k => `<button data-lang="${k}" data-w="${w}" aria-pressed="${k === l}" lang="${k}">${ASK[k][0]}</button>`).join('')}${voice(l) ? `<button data-ear="${l}" aria-label="${T.listen[['en', 'hi', 'gu'].indexOf(l)]}">${icon('ear')}</button>` : ''}</div><h4 lang="${l}">${L[2]}</h4><p lang="${l}">${L[3]}</p><div class="two"><button class="btn" data-say="no" data-w="${w}" data-lg="${l}" lang="${l}">${L[5]}</button><button class="btn main" data-say="yes" data-w="${w}" data-lg="${l}" lang="${l}">${L[4]}</button></div>`); }
const CAM = (n, h) => `<svg viewBox="0 0 38 30" aria-hidden="true"><path d="M3 9c5-7 27-7 32 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".45"/><rect x="6" y="8" width="26" height="20" rx="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><text x="19" y="22.5" fill="currentColor">${n}</text></svg>${h}`;
function give(w) {
  const left = i => Math.max(0, CAMS[i] - Object.values(phone.m.s.shifts).filter(x => x.cam === 'Cam ' + (i + 1)).reduce((a, x) => a + ((x.back === null ? W.clock : x.back) - x.out) / 60, 0)), need = (SHUT - W.clock) / 60, free = CAMS.map((_, i) => { const s = phone.m.s.cams['Cam ' + (i + 1)]; return s && s.shift && phone.m.s.shifts[s.shift].back === null ? phone.m.s.shifts[s.shift].worker : null; });
  let best = CAMS.findIndex((_, i) => !free[i] && left(i) >= need); if (best < 0) best = CAMS.map((_, i) => i).filter(i => !free[i]).sort((a, b) => left(b) - left(a))[0];
  sheet(`<h3 id="sh">${t('which', { w: called(w) })}</h3><div class="cams">${CAMS.map((_, i) => `<button class="cam${i === best ? ' best' : ''}" data-cam="Cam ${i + 1}" data-w="${w}"${free[i] ? ' disabled' : ''}>${CAM(i + 1, free[i] ? called(free[i]) : `<i class="chg"><b style="width:${Math.min(100, left(i) * 10)}%"></b></i>` + t('charge', { n: Math.floor(left(i)) }))}</button>`).join('')}</div><button class="btn" data-shut="1">${t('notNow')}</button>`);
}
function card(w) {
  const { k, x, hurt } = state(w), me = phone.m.s.workers[w]; if (!x) return; const c = x.cam.slice(4), job = person(w)[2][tongue];
  sheet(`<div><h4 id="sh">${called(w)}, ${job}</h4><p>${me && me.yes ? t('yesAt', { t: hhmm(me.at) }) + '<br>' : ''}${x.back === null ? t('camSince', { c, t: hhmm(x.out) }) : t('camWas', { c, t: hhmm(x.out), u: hhmm(x.back) })}<br>${long(worked(x))}${hurt ? '<br>' + t('hurtLong', { n: hurt }) : ''}</p></div>${x.back === null ? `<div class="two" style="grid-template-columns:1fr 1fr"><button class="btn" style="font-size:1rem" data-act="${x.since !== null ? 'resume' : 'pause'}" data-w="${w}">${t(x.since !== null ? 'resume' : 'pause')}</button><button class="btn main" style="font-size:1rem" data-act="back" data-w="${w}">${t('back')}</button></div>` : ''}${x.erased ? '' : `<div><button class="btn no" style="width:100%;white-space:normal" data-act="stop" data-w="${w}">${t('stop', { w: called(w) })}</button><p style="margin-top:7px;font-size:.9375rem;color:var(--soft)">${t('stopNote')}</p></div>`}<button class="btn" data-shut="1">${t('close')}</button>`);
}
function did(o) { const why = phone.note({ ...o, at: W.clock }); if (why) say(why + '. The phone says no.'); W.clock = Math.min(SHUT, W.clock + 1); go(); return why; }
function act(d, w) {
  const k = shiftOf(w);
  if (d === 'ask') ask(w, 'gu'); else if (d === 'give') give(w); else if (d === 'card') card(w); else if (d === 'pause' || d === 'resume') did({ kind: d, shift: k }); else if (d === 'stop') { did({ kind: d, shift: k }); hint(w + ' took the yes back. The video is gone, here and in the office. The hours are still paid.'); }
  else if (d === 'pay') { const n = taps[k] = (taps[k] || 0) + 1; phone.pay(k); if (n > 1) hint(`Pay was pressed ${n} times for ${w}. It is still one payment.`); go(); }
  else if (d === 'back') {
    const x = phone.m.s.shifts[k], min = Math.max(1, Math.round(worked(x))), n = clamp(1, Math.ceil(min / 110), 5), files = [];
    for (let i = 0; i < n; i++) { const id = 'f' + (++W.n), size = 4300 + (W.n * 977) % 3300; phone.disk.add(id, { seed: W.n * 31 + 7, size, hurt: false }); files.push({ file: id, sha: F.sha(phone.disk.video[id]), min: Math.round(min / n) }); }
    did({ kind: 'back', shift: k, files }); if (net === 'off') hint(`${w}'s video waits on the card. The office doesn't know yet that the camera is back.`);
  }
}

/* ---- the office: a piece of cloth. One stitch is ten to thirty minutes, by the size of the screen ---- */
const NAMES = PEOPLE.map(p => p[0]).concat('Kiran');
const cloth = {
  shown: OPEN, seen: new Map(), raf: 0,
  reset() { this.shown = W.told; this.seen.clear(); },
  size() { const c = $('cv'), r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.5); if (!r.width) return; this.w = r.width; this.h = r.height; c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); this.d = d; this.unit = [10, 15, 20, 30].find(u => r.width * u / 600 >= 13) || 30; this.seen.clear(); this.wake(); },
  wake() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(n => this.frame(n)); } },
  frame(n) {
    const dt = Math.min(.05, (n - this.last) / 1000); this.last = n; this.raf = 0; const gap = W.told - this.shown; if (calm || Math.abs(gap) < .6 || gap < 0) this.shown = W.told; else this.shown += Math.max(gap * Math.min(1, dt * 3.4), dt * 60);
    if (this.shown > W.told) this.shown = W.told; const more = this.paint(n); if (more || this.shown !== W.told) this.wake();
  },
  paint(n) {
    if (!this.w) return false; const g = $('cv').getContext('2d'), { w, h, d, unit } = this, X = m => (m - OPEN) / (SHUT - OPEN) * w, rh = h / NAMES.length, pitch = w * unit / (SHUT - OPEN), sw = sw_(pitch), sh = clamp(4.6, Math.min(rh * .235, sw_(pitch) * .6), 9), s = W.office.s, clash = {}; let more = false;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = 'round';
    g.fillStyle = 'rgba(255,255,255,.2)'; for (let m = OPEN; m <= SHUT; m += 60) for (let y = 3; y < h; y += 7) g.fillRect(X(m) - .5, y, 1, 1.6);
    if (W.clock - this.shown > 6) { g.fillStyle = 'rgba(10,15,60,.34)'; g.fillRect(X(this.shown), 0, X(W.clock) - X(this.shown), h); g.strokeStyle = '#ff8b7e'; g.lineWidth = 1.6; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(X(this.shown), 0); g.lineTo(X(this.shown), h); g.stroke(); g.setLineDash([]); }
    for (const c of F.clashes(s)) { const a = s.shifts[c.a], b = s.shifts[c.b], from = Math.max(a.out, b.out), to = Math.min(a.back === null ? SHUT : a.back, b.back === null ? SHUT : b.back); for (const k of [c.a, c.b]) (clash[k] = clash[k] || []).push([from, to]); }
    for (const [k, x] of Object.entries(s.shifts)) {
      const row = NAMES.indexOf(x.worker); if (row < 0) continue; const y = (row + .5) * rh, end = Math.min(x.back === null ? this.shown : x.back, this.shown), br = W.breaks[k] || [], total = Math.max(1, F.minutes({ ...x, back: x.back === null ? end : x.back }));
      for (let i = Math.floor((x.out - OPEN) / unit); i < (SHUT - OPEN) / unit; i++) {
        const m = OPEN + (i + .5) * unit; if (m < x.out - unit * .3 || m > end + unit * .1) continue; if (br.some(([a, b]) => m > a && m < (b === null ? 1e9 : b))) continue;
        let st = 'o'; if (x.erased) st = 'h'; else if (x.back !== null && x.files.length) { const rest = br.reduce((a, [p, q]) => a + (p < m ? Math.min(m, q === null ? m : q) - p : 0), 0), pos = clamp(0, (m - x.out - rest) / total * x.files.length, x.files.length - .001), f = x.files[Math.floor(pos)], o = W.office.files[f.file]; st = o && o.ok ? 'f' : W.office.flags.some(q => q.startsWith(f.file + ' ')) ? 'x' : o && Object.keys(o.got).length / (W.pieces[f.file] || 9) > pos % 1 ? 'f' : 'o'; } else if (x.back !== null) st = 'f';
        const key = k + '.' + i, old = this.seen.get(key); let a = old; if (!old) { a = { st, born: n, turned: 0 }; this.seen.set(key, a); } else if (old.st !== st) { old.st = st; old.turned = n; }
        const grow = calm ? 1 : clamp(0, (n - a.born) / 190, 1), turn = calm || !a.turned ? 1 : clamp(0, (n - a.turned) / 260, 1); if (grow < 1 || turn < 1) more = true;
        const j = Math.sin(row * 91.7 + i * 47.3), cx = X(m), cy = y + j * .7, red = (clash[k] || []).some(([p, q]) => m >= p && m <= q); g.save(); g.translate(cx, cy); g.rotate(j * .045); const L = sw * (.35 + .65 * grow), H = sh * (st === 'f' && turn < 1 ? 1 + .7 * Math.sin(Math.PI * turn) : 1);
        if (st === 'h') { g.fillStyle = 'rgba(214,220,250,' + (.35 + .4 * turn) + ')'; for (const q of [-1, 1]) { g.beginPath(); g.arc(q * sw * .42, 0, 1.25, 0, 7); g.fill(); } }
        else if (st === 'f') { g.fillStyle = 'rgba(9,14,58,.5)'; pill(g, L, H, 1.3); g.fill(); g.fillStyle = red ? '#ffb4ab' : '#fff'; pill(g, L, H, 0); g.fill(); }
        else { g.strokeStyle = st === 'x' ? '#ff8b7e' : red ? '#ff8b7e' : 'rgba(224,229,255,.86)'; g.lineWidth = red || st === 'x' ? 1.8 : 1.4; pill(g, L, H - 1, 0); g.stroke(); if (st === 'x') { g.beginPath(); g.moveTo(-sw * .3, sh * .75); g.lineTo(sw * .3, -sh * .75); g.stroke(); } }
        g.restore();
      }
    }
    g.fillStyle = '#fff'; g.fillRect(clamp(0, X(W.clock) - .75, w - 1.5), 0, 1.5, h); return more;
  },
};
const sw_ = p => p * .76;
function pill(g, L, H, dy) { const r = H / 2; g.beginPath(); g.moveTo(-L / 2 + r, -r + dy); g.lineTo(L / 2 - r, -r + dy); g.arc(L / 2 - r, dy, r, -Math.PI / 2, Math.PI / 2); g.lineTo(-L / 2 + r, r + dy); g.arc(-L / 2 + r, dy, r, Math.PI / 2, -Math.PI / 2); g.closePath(); }
function sums() {
  const s = W.office.s, sh = Object.values(s.shifts), ok = f => W.office.files[f.file] && W.office.files[f.file].ok, told = sh.filter(x => x.back !== null && !x.erased).flatMap(x => x.files), safe = told.filter(ok).reduce((a, f) => a + f.min, 0), work = sh.reduce((a, x) => a + Math.max(0, x.back === null ? Math.min(cloth.shown, W.told) - x.out - x.pause - (x.since !== null ? Math.max(0, W.told - x.since) : 0) : F.minutes(x)), 0), paid = W.office.money.reduce((a, m) => a + m.rupees, 0);
  return { work: work / 60, safe: safe / 60, paid, people: new Set(W.office.money.map(m => m.worker)).size, videos: told.filter(ok).length };
}
function drawOffice() {
  const s = W.office.s, z = sums(), late = W.clock - W.told; $('word').textContent = net === 'off' ? 'Silent since ' + hhmm(W.told) : late > 8 ? 'Heard up to ' + hhmm(W.told) : 'Heard just now, ' + hhmm(W.clock); $('word').classList.toggle('late', net === 'off' || late > 8);
  const cl = F.clashes(s), bad = new Set(cl.flatMap(c => [s.shifts[c.a].worker, s.shifts[c.b].worker]));
  put($('rows'), NAMES.map(n => { const x = Object.values(s.shifts).filter(x => x.worker === n).pop(), me = s.workers[n]; return `<li class="${bad.has(n) ? 'red' : !x ? 'dim' : ''}">${n === 'Kiran' && !me ? '2nd phone' : n} <em>${x ? x.cam.slice(4) : me && !me.yes ? 'no' : ''}</em></li>`; }).join(''));
  put($('figs'), [[z.work.toFixed(1), 'hours worked'], [z.safe.toFixed(1), 'hours of video safe'], [rs(z.paid), 'paid'], [z.safe > .4 && z.paid ? rs(Math.round(z.paid / z.safe)) : '–', 'for one safe hour']].map(([b, c]) => `<div><b>${b}</b><span>${c}</span></div>`).join(''));
  const fl = [...cl.map(c => c.text.replace(/^Cam /, 'Camera ')), ...W.office.flags.map(f => f.replace(/^f\d+ is broken on the card/, k => { const id = k.split(' ')[0], y = Object.values(s.shifts).find(x => x.files.some(q => q.file === id)); return 'One video of ' + (y ? y.worker : 'somebody') + ' is broken on the card. The hours are paid'; }))]; put($('flags'), fl.length ? fl.slice(0, 3).map(f => `<li class="flag">${f}</li>`).join('') : '<li>Nothing right now</li>');
  put($('log'), log.length ? log.slice(0, 3).map(l => `<li${l.twice ? ' class="twice"' : ''}>${l.e}</li>`).join('') : '<li>Nothing yet</li>'); cloth.wake();
}
function draw() { drawPhone(); drawOffice(); buttons(); }

/* ---- the thread: a small rope that hangs, can be cut anywhere and is tied with a knot ---- */
const thread = {
  N: 26, p: [], cut: -1, knots: [], beads: [], drops: [], join: 0, raf: 0, calmFor: 0, el: {},
  ends() { const s = stage.getBoundingClientRect(), c = e => { const r = e.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2]; }; return [c($('pa')), c($('oa'))]; },
  lay() {
    const [[ax, ay], [bx, by]] = this.ends(), d = Math.hypot(bx - ax, by - ay), n = this.N, slack = innerWidth >= 1240 ? 1.55 : innerWidth >= 660 ? 1.3 : 1.12; this.seg = d * slack / (n - 1); this.wide = innerWidth;
    if (this.p.length !== n || this.moved) { this.p = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), x = ax + (bx - ax) * u, y = ay + (by - ay) * u + Math.sin(Math.PI * u) * d * (slack - 1) * 1.15; return { x, y, u: x, v: y }; }); this.moved = false; for (let i = 0; i < 500; i++) this.step(ax, ay, bx, by); }
    this.a = [ax, ay]; this.b = [bx, by]; this.paint();
  },
  make() { $('line').innerHTML = '<path class="grab"/><path class="ply"/><path class="ply2"/><path class="ply"/><path class="ply2"/><g></g><g></g>'; const c = $('line').children; this.el = { grab: c[0], a: [c[1], c[2]], b: [c[3], c[4]], knots: c[5], beads: c[6] }; for (const id of ['pa', 'oa']) $(id).innerHTML = '<svg viewBox="-11 -11 22 22"><circle r="9.5" fill="#fff" stroke="#11173c" stroke-width="1.8"/><circle cx="-2.9" cy="-2.9" r="1.45" fill="#11173c"/><circle cx="2.9" cy="-2.9" r="1.45" fill="#11173c"/><circle cx="-2.9" cy="2.9" r="1.45" fill="#11173c"/><circle cx="2.9" cy="2.9" r="1.45" fill="#11173c"/><path d="M-2.9-2.9 2.9 2.900M2.9-2.9-2.9 2.9" stroke="#df3527" stroke-width="2.2" stroke-linecap="round"/></svg>'; },
  step(ax, ay, bx, by) {
    const p = this.p, n = this.N, c = this.cut; let fast = 0;
    for (const q of p) { const vx = (q.x - q.u) * .978, vy = (q.y - q.v) * .978; q.u = q.x; q.v = q.y; q.x += vx; q.y += vy + .3; fast = Math.max(fast, Math.abs(vx) + Math.abs(vy)); }
    if (this.join) { const a = p[c], b = p[c + 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, k = clamp(.04, (performance.now() - this.join) / 1500, .5); a.x += (mx - a.x) * k; a.y += (my - a.y) * k; b.x += (mx - b.x) * k; b.y += (my - b.y) * k; if (Math.hypot(a.x - b.x, a.y - b.y) < 9 || performance.now() - this.join > 1300) { this.join = 0; this.cut = -1; this.knots.push(c); if (this.knots.length > 6) this.knots.shift(); if (this.tied) { const f = this.tied; this.tied = null; f(); } } }
    for (let r = 0; r < 14; r++) {
      p[0].x = ax; p[0].y = ay; p[n - 1].x = bx; p[n - 1].y = by;
      for (let i = 0; i < n - 1; i++) { if (i === this.cut) continue; const a = p[i], b = p[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, k = (d - this.seg) / d / 2, wa = i === 0 ? 0 : i + 1 === n - 1 ? 2 : 1, wb = 2 - wa; a.x += dx * k * wa; a.y += dy * k * wa; b.x -= dx * k * wb; b.y -= dy * k * wb; }
    }
    p[0].x = ax; p[0].y = ay; p[n - 1].x = bx; p[n - 1].y = by; return fast;
  },
  at(f) { const i = clamp(0, Math.floor(f), this.N - 2), k = f - i, a = this.p[i], b = this.p[i + 1]; return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k]; },
  curve(i0, i1) { const p = this.p, f = x => x.toFixed(1); if (i1 <= i0) return ''; let s = `M${f(p[i0].x)} ${f(p[i0].y)}`; for (let i = i0; i < i1; i++) { const a = p[Math.max(i0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(i1, i + 2)]; s += `C${f(b.x + (c.x - a.x) / 6)} ${f(b.y + (c.y - a.y) / 6)} ${f(c.x - (d.x - b.x) / 6)} ${f(c.y - (d.y - b.y) / 6)} ${f(c.x)} ${f(c.y)}`; } return s; },
  paint() {
    const n = this.N, c = this.cut, A = c < 0 ? this.curve(0, n - 1) : this.curve(0, c), B = c < 0 ? '' : this.curve(c + 1, n - 1); for (const q of this.el.a) q.setAttribute('d', A); for (const q of this.el.b) q.setAttribute('d', B); this.el.grab.setAttribute('d', c < 0 ? A : ''); $('line').classList.toggle('weak', net === 'bad');
    let k = ''; for (const i of this.knots) { const [x, y] = this.at(i + .5), [x2, y2] = this.at(Math.min(n - 1, i + 1.4)), r = Math.atan2(y2 - y, x2 - x) * 57.3; k += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)})"><path d="M-1-3-6-11M2-3 8-10" stroke="#df3527" stroke-width="2.6"/><ellipse rx="6.5" ry="5.6" fill="#df3527"/><path d="M-3.5-2.500C-1 0 1 0 3.5 2.5" stroke="#ff9d92" stroke-width="1.7"/></g>`; }
    if (c >= 0 && !this.join) for (const [i, j] of [[c, c - 1], [c + 1, c + 2]]) { const q = this.p[i], w = this.p[clamp(0, j, n - 1)], r = Math.atan2(q.y - w.y, q.x - w.x) * 57.3; k += `<path transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${r.toFixed(0)})" d="M0 0 9-4M0 0 11 .5M0 0 8 5" stroke="#df3527" stroke-width="1.7"/>`; } this.el.knots.innerHTML = k;
    const s = $('snip'), m = c < 0 ? this.at((n - 1) / 2) : [(this.a[0] + this.b[0]) / 2, (this.a[1] + this.b[1]) / 2], w = s.offsetWidth || 80; s.style.transform = `translate(${(m[0] - w / 2).toFixed(1)}px,${(m[1] + (c < 0 && this.wide >= 1240 ? 18 : -20)).toFixed(1)}px)`;
  },
  bead(kind, dir, falls) {
    if (calm || document.hidden || this.beads.length > 34) return; const e = document.createElementNS('http://www.w3.org/2000/svg', kind === 'note' ? 'rect' : 'circle'); if (kind === 'note') { for (const [a, v] of [['x', -5.5], ['y', -5.5], ['width', 11], ['height', 11], ['rx', 2.5], ['fill', '#212e86'], ['stroke', '#fff'], ['stroke-width', 1.6]]) e.setAttribute(a, v); } else { e.setAttribute('r', kind === 'video' ? 5.4 : 3.4); e.setAttribute('fill', kind === 'video' ? '#fff' : '#11173c'); e.setAttribute('stroke', kind === 'video' ? '#212e86' : '#fff'); e.setAttribute('stroke-width', kind === 'video' ? 2.4 : 1.2); }
    this.el.beads.appendChild(e); this.beads.push({ e, f: dir > 0 ? 0 : this.N - 1, dir, falls: falls === undefined ? -1 : dir > 0 ? falls * (this.N - 1) : (1 - falls) * (this.N - 1) }); this.wake();
  },
  fall(b, vx) { const [x, y] = this.at(clamp(0, b.f, this.N - 1)); this.drops.push({ e: b.e, x, y, vx: vx || (Math.random() - .5) * 60, vy: 20, age: 0 }); },
  wake() { this.calmFor = 0; if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(t => this.frame(t)); } },
  frame(n) {
    const dt = Math.min(.04, (n - this.last) / 1000); this.last = n; this.raf = 0; let fast = 0; for (let i = 0; i < Math.max(1, Math.round(dt * 120)); i++) fast = this.step(...this.a, ...this.b); const speed = (this.N - 1) / (TRIP / 1000);
    this.beads = this.beads.filter(b => { b.f += b.dir * speed * dt; const c = this.cut; if (c >= 0 && (b.dir > 0 ? b.f > c && b.f < c + 1.5 : b.f < c + 1 && b.f > c - .5)) { b.f = b.dir > 0 ? c : c + 1; this.fall(b, b.dir * 46); return false; } if (b.falls >= 0 && (b.f - b.falls) * b.dir >= 0) { this.fall(b); return false; } if (b.f < 0 || b.f > this.N - 1) { b.e.remove(); return false; } const [x, y] = this.at(b.f); b.e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); return true; });
    this.drops = this.drops.filter(d => { d.age += dt; d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.e.setAttribute('transform', `translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${(d.age * 300).toFixed(0)})`); d.e.setAttribute('opacity', clamp(0, 1.5 - d.age * 1.9, 1)); if (d.age > .8) { d.e.remove(); return false; } return true; });
    this.paint(); this.calmFor = fast < .045 && !this.join && !this.beads.length && !this.drops.length ? this.calmFor + 1 : 0; if (this.calmFor < 24) { this.raf = requestAnimationFrame(t => this.frame(t)); }
  },
  snipAt(k) {
    if (this.cut >= 0) return; while (this.knots.includes(k)) k = k + 1 < this.N - 3 ? k + 1 : 4; k = clamp(2, k, this.N - 4); this.cut = k; const a = this.p[k], b = this.p[k + 1]; a.u = a.x + 5; a.v = a.y + 4; b.u = b.x - 5; b.v = b.y + 4;
    if (!calm) for (let i = 0; i < 6; i++) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', 'M-3 0 3 1'); e.setAttribute('stroke', '#df3527'); e.setAttribute('stroke-width', 1.8); this.el.beads.appendChild(e); this.drops.push({ e, x: a.x, y: a.y, vx: (Math.random() - .5) * 260, vy: -60 - Math.random() * 160, age: 0 }); }
    if (calm) { this.lay(); for (let i = 0; i < 400; i++) this.step(...this.a, ...this.b); this.paint(); } else this.wake();
  },
  tie(then) { if (this.cut < 0 || this.join) return; if (calm) { const c = this.cut; this.cut = -1; this.knots.push(c); this.moved = true; this.lay(); then(); return; } this.join = performance.now(); this.tied = then; this.wake(); },
};
const near = e => { const s = stage.getBoundingClientRect(), x = e.clientX - s.left, y = e.clientY - s.top; let best = 0, d = 1e9; thread.p.forEach((q, i) => { const k = Math.hypot(q.x - x, q.y - y); if (k < d) { d = k; best = i; } }); return best; };

/* ---- what you can do to it ---- */
const say = s => { $('say').textContent = s; }, hint = s => { if (!tale) say(s); };
function buttons() {
  const off = net === 'off', set = (id, k, s) => put($(id), icon(k) + `<span>${s}</span>`); set('cut', off ? 'tie' : 'cut', off ? 'Tie it again' : 'Cut the line'); set('weak', 'weak', 'Weak line'); $('weak').setAttribute('aria-pressed', net === 'bad'); set('kill', 'kill', 'Kill the app'); set('hurt', 'hurt', 'Break a card'); set('same', 'same', 'Camera twice'); set('eve', 'eve', 'Skip to 5 pm'); set('again', 'again', 'New day'); if (!tale) put($('beats'), '<button id="replay">Play the day by itself</button>'); const wide = innerWidth >= 1240; set('snip', off ? 'tie' : 'cut', off ? (wide ? 'Tie it again' : 'Tie') : wide ? 'Cut the line' : 'Cut'); $('snip').setAttribute('aria-label', off ? 'Tie the line again' : 'Cut the line');
}
function cutLine(k) { if (net === 'off' || thread.join) return; net = 'off'; $('snip').classList.remove('ask'); thread.snipAt(k === undefined ? (small() ? 4 : 9) + Math.floor(Math.random() * 7) : k); hint('Cut. Go on working on the phone: bring a camera back, press Pay. The office hears nothing.'); go(); go('B'); }
function tieLine() { if (net !== 'off' || thread.join) return; thread.tie(() => { net = 'good'; hint('Tied. The phone sends what it kept, and the office catches up.'); go(); go('B'); }); }
$('cut').onclick = $('snip').onclick = () => net === 'off' ? tieLine() : cutLine();
$('weak').onclick = () => { if (net === 'off') { thread.tie(() => { net = 'bad'; go(); go('B'); thread.wake(); }); } else net = net === 'bad' ? 'good' : 'bad'; hint(net === 'good' ? 'A good line again.' : 'Weak line: one question or answer in three falls off now, and some video arrives damaged. Watch the notes that come twice.'); thread.wake(); go(); go('B'); };
$('kill').onclick = async () => {
  if (gone) return; gone = true; busy.A = null; shut(); const d = $('dead'); d.children[0].textContent = t('again'); d.className = 'dead on'; hint('The app died in the middle of its work.'); await wait(620); d.classList.add('mid'); await wait(520); boot('A'); const c = Object.values(phone.m.card).filter(f => f.state !== 'broken').length;
  d.children[1].textContent = phone.m.out.length || c ? t('still', { a: phone.m.out.length, b: c }) : t('allIn'); d.classList.add('up'); await wait(1250); d.className = 'dead'; gone = false; hint('It starts again from what it had written down. Nothing is missing.'); go();
};
$('hurt').onclick = () => { const k = Object.keys(phone.m.card).find(k => phone.m.card[k].state === 'card' && !phone.m.card[k].sent && phone.disk.video[k] && !phone.disk.seeds[k].hurt); if (!k) return hint('There is no video on a card right now. Cut the line, bring a camera back, then press this.'); const who = phone.m.s.shifts[phone.m.card[k].shift].worker; phone.disk.seeds[k].hurt = true; phone.disk.video[k] = film(phone.disk.seeds[k]); keep(); hint(`One byte on ${who}'s card is different now. The phone will notice, tell the office, and still pay the hours.`); go(); };
$('same').onclick = () => { const s = phone.m.s.shifts, k = Object.keys(s).find(k => s[k].back === null); if (!k) return hint('First give somebody a camera.'); if (second.m.s.workers.Kiran) return hint('The second phone did that already. Look at Kiran in the office.'); second.note({ kind: 'yes', worker: 'Kiran', lang: 'hi', at: W.clock }); second.note({ kind: 'out', shift: 'T' + (++W.n), worker: 'Kiran', cam: s[k].cam, at: Math.min(SHUT - 1, W.clock + 1) }); hint(`A second lead typed ${cam(s[k].cam).toLowerCase()} for Kiran. ${net === 'off' ? 'Nobody can know yet. Tie the line.' : 'Both phones say it is theirs, so the office asks a person.'}`); go('B'); };
$('eve').onclick = () => { if (tale) return; W.clock = Math.max(W.clock, 1020); if (net === 'good' && !phone.m.out.length) W.told = W.clock; keep(); hint('5 in the afternoon. Bring the cameras back and pay.'); draw(); };
$('again').onclick = () => { tale = null; finger.classList.remove('on'); net = 'good'; thread.cut = -1; thread.join = 0; thread.knots = []; thread.moved = true; load(true); mine = true; keep(); thread.lay(); shut(); hint('A new day. Cut the line, bring a camera back, press Pay three times. Then tie it again.'); $('snip').classList.add('ask'); draw(); };
$('beats').addEventListener('click', e => { if (e.target.closest('#replay')) play(); else if (e.target.closest('#mine')) take(); });
$('people').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !gone) act(b.dataset.do, b.closest('li').dataset.w); });
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) { if (e.target === $('sheet')) shut(); return; } const w = b.dataset.w;
  if (b.dataset.lang) return ask(w, b.dataset.lang); if (b.dataset.ear) { const l = b.dataset.ear, u = new SpeechSynthesisUtterance(ASK[l][2] + ' ' + ASK[l][3]); u.voice = voice(l); u.lang = u.voice.lang; u.rate = .92; speechSynthesis.cancel(); speechSynthesis.speak(u); return; }
  shut(); if (b.dataset.say) { did({ kind: b.dataset.say, worker: w, lang: b.dataset.lg }); if (b.dataset.say === 'yes') give(w); else hint(w + ' said no. No camera, and nobody asks twice today.'); } else if (b.dataset.cam) did({ kind: 'out', shift: 'S' + (++W.n), worker: w, cam: b.dataset.cam }); else if (b.dataset.act) act(b.dataset.act, w);
});
for (const b of stage.querySelectorAll('.top [data-l]')) b.onclick = () => { tongue = ['en', 'hi', 'gu'].indexOf(b.dataset.l); shut(); draw(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
$('line').addEventListener('pointerdown', e => { if (e.target.classList.contains('grab') && net !== 'off') { if (e.isTrusted) take(true); cutLine(near(e)); } });
stage.addEventListener('pointerdown', e => { if (e.isTrusted && tale && e.target.closest('button') && !e.target.closest('#again, #mine, .top')) take(true); }, true);
stage.addEventListener('keydown', e => { if (e.isTrusted && tale && (e.key === 'Enter' || e.key === ' ') && e.target.closest('button') && !e.target.closest('#again, #mine, .top')) take(true); }, true);
stage.addEventListener('click', e => { if (e.isTrusted && !mine) { mine = true; keep(); } }, true);

/* ---- the day plays by itself first. It presses the same buttons you can press ---- */
const HALT = {}, small = () => innerWidth < 660, look = (el, block) => { if (small() && follow) el.scrollIntoView({ block, behavior: calm ? 'auto' : 'smooth' }); }; let follow = true; for (const n of ['touchmove', 'wheel']) addEventListener(n, () => { follow = false; }, { passive: true });
const finger = $('finger'); let seenStage = true, pos = [0, 0];
function take(quiet) { if (!tale) return; tale = null; mine = true; finger.classList.remove('on'); if (!quiet) say('Yours. Cut the line, bring a camera back, press Pay three times. Then tie it again.'); if (!quiet && !gone) shut(); $('snip').classList.add('ask'); draw(); }
function point(x, y, ms) { finger.classList.add('on'); if (calm) { finger.style.transform = `translate(${x}px,${y}px)`; return; } finger.animate([{ transform: `translate(${pos[0]}px,${pos[1]}px)` }, { transform: `translate(${x}px,${y}px)` }], { duration: ms, easing: 'cubic-bezier(.5,.05,.2,1)', fill: 'forwards' }); pos = [x, y]; }
async function play() {
  const me = {}, on = () => { if (tale !== me) throw HALT; }, STEPS = 9; let beat = 0;
  net = 'good'; thread.cut = -1; thread.join = 0; thread.knots = []; thread.moved = true; tongue = 0; shut(); load(true); tale = me; mine = false; thread.lay(); $('snip').classList.remove('ask'); draw();
  const hold = async ms => { const e = performance.now() + ms; while (performance.now() < e) { await wait(40); on(); while (document.hidden || !seenStage) { await wait(200); on(); } } on(); };
  const tell = async (s, ms) => { on(); say(s); beat++; put($('beats'), Array.from({ length: STEPS }, (_, i) => `<i class="${i < beat ? 'on' : ''}"></i>`).join('') + '<button id="mine">Let me try</button>'); await hold(ms); };
  const tick = () => { if (net === 'good' && !phone.m.out.length) W.told = W.clock; draw(); };
  const sweep = async (to, ms) => { const from = W.clock, t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); W.clock = Math.round(from + (to - from) * k); tick(); if (k === 1) break; await wait(33); on(); } };
  const tap = async (sel, n) => { on(); const e = stage.querySelector(sel); if (!e) return; const s = stage.getBoundingClientRect(), r = e.getBoundingClientRect(); point(r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, 460); await hold(520); for (let i = 0; i < (n || 1); i++) { const q = stage.querySelector(sel) || e; q.classList.add('hit'); await hold(110); q.classList.remove('hit'); q.click(); await hold(n ? 210 : 90); } };
  const row = (w, d) => `li[data-w="${w}"] [data-do="${d}"]`;
  try {
    const s0 = stage.getBoundingClientRect(); pos = [s0.width * .3, Math.min(s0.height, innerHeight) * .8];
    await tell('8:14 in the morning. Asha and Bharat wear a camera. Chandrika said no, and that is fine.', 2900);
    look(document.querySelector('.up'), 'start'); if (small()) await hold(700); await tap(row('Dinesh', 'ask')); look(document.querySelector('.phone'), 'end'); await tell('Dinesh is asked in his own language, and told what the video is for. No yes, no camera.', 3100); await tap('#sheet [data-say="yes"]'); await hold(500);
    await tap('#sheet .cam.best'); await tell(`He gets camera ${phone.m.s.shifts[shiftOf('Dinesh')].cam.slice(4)}. Every tap is written on the phone first, then sent.`, 700); finger.classList.remove('on'); look(document.querySelector('.up'), 'start'); await sweep(640, 2600);
    await tap('#snip'); await tell('10:40. Somebody cuts the line. The office goes blind.', 1900); finger.classList.remove('on'); await sweep(748, 2200);
    await tap(row('Bharat', 'back')); await tell('The phone goes on. Bharat brings his camera back, and his video waits on the card.', 2400); finger.classList.remove('on'); await sweep(800, 900);
    await tap('#kill'); await tell('Now the app dies too. It starts again from what it wrote down.', 3300); finger.classList.remove('on'); await sweep(1022, 2600);
    await tap(row('Asha', 'back')); await tap(row('Dinesh', 'back')); await tell('5 pm. Everybody is back. Pay is pressed three times for Asha.', 400); await tap(row('Asha', 'pay'), 3); await hold(500); await tap(row('Bharat', 'pay')); await tap(row('Dinesh', 'pay')); await hold(300);
    await tap('#snip'); await tell('The line is tied again. Watch the office catch up.', 900); finger.classList.remove('on'); for (let i = 0; i < 400; i++) { await hold(60); if (!busy.A && !phone.m.out.length && net === 'good') break; } await hold(1100);
    const z = sums(); await tell(`${z.safe.toFixed(1)} hours of video, all safe. ${['Nobody', 'One person', 'Two people', 'Three people'][z.people]} paid, each once. Phone and office say the same.`, 4200);
    on(); tale = null; finger.classList.remove('on'); say('That was the real app, not a film. Your turn: start a new day and cut the line yourself.'); $('snip').classList.add('ask'); draw();
  } catch (e) { if (e !== HALT) { console.error(e); tale = null; draw(); } }
}
setInterval(() => {                                                    // your own day: one hour takes eight seconds
  if (tale || document.hidden || gone || !seenStage || isOpen()) return; const k2 = Object.keys(second.m.s.shifts).find(k => second.m.s.shifts[k].back === null); if (k2 && W.clock >= second.m.s.shifts[k2].out + 60) { second.note({ kind: 'back', shift: k2, at: second.m.s.shifts[k2].out + 60, files: [] }); second.pay(k2); go('B'); }
  if (W.clock >= SHUT || !Object.values(phone.m.s.shifts).some(x => x.back === null)) return; W.clock++; if (!phone.m.out.length && (net === 'good' || (net === 'bad' && Math.random() < .3))) W.told = W.clock; if (W.clock % 5 === 0) keep(); if (W.clock === SHUT) hint('6 pm. Bring the cameras back and pay.'); draw();
}, 133);

/* ---- 300 bad days: one cross for each ---- */
const P = F.Phone, O = F.Office, BUG = {
  pay: { ...F, Phone: class extends P { pay(k) { const x = this.m.s.shifts[k]; if (!x || x.back === null) return null; this.m.n++; this.m.out.push({ kind: 'pay', shift: k, id: this.name + 'pay' + this.m.n }); this.save(); return null; } } },
  deaf: { ...F, Office: class extends O { hear(m) { const a = super.hear(m); this.heard.delete(m.id); return a; } } },
  half: { ...F, Phone: class extends P { note(o) { const o2 = { ...o, id: this.name + '-' + (this.m.n + 1) }, t2 = JSON.parse(JSON.stringify(this.m.s)), why = F.apply(t2, o2); if (why) return why; this.m.n++; this.m.out.push(o2); this.save(); this.m.s = t2; if (o.kind === 'back') for (const f of o.files) if (t2.shifts[o.shift].erased) this.m.trash.push(f.file); else this.m.card[f.file] = { ...f, shift: o.shift, state: 'card', sent: 0 }; if (o.kind === 'stop') for (const k in this.m.card) if (this.m.card[k].shift === o.shift) { delete this.m.card[k]; this.m.trash.push(k); } this.save(); return null; } } },
};
const days = {
  list: [], run: 0, cols: 25,
  frame() { const c = this.cols = $('sampler').clientWidth >= 520 ? 25 : 15, r = 300 / c; let h = ''; for (let y = 0; y <= r; y++) for (let x = 0; x <= c; x++) h += `M${x * 24} ${y * 24}h.01`; $('sampler').innerHTML = `<svg viewBox="-3 -3 ${c * 24 + 6} ${r * 24 + 6}" role="img" aria-label="300 crosses, one for each day"><path d="${h}" stroke="#c3c9e2" stroke-width="2.6" stroke-linecap="round"/><g></g></svg><div class="tip"></div>`; this.g = $('sampler').querySelector('g'); this.list.forEach((d, i) => this.cross(i, d)); },
  spot(i) { const y = Math.floor(i / this.cols), k = i % this.cols; return [(y % 2 ? this.cols - 1 - k : k) * 24 + 12, y * 24 + 12]; },
  cross(i, d) { const [x, y] = this.spot(i), w = d.wrong ? 6.4 : 1.4 + Math.min(d.deaths, 14) * .32, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), leg = (dx, c, k) => `<path d="M${x - 7 * dx} ${y - 7}l${14 * dx} 14" stroke="${c}" stroke-width="${k.toFixed(2)}"/>`, c = d.wrong ? '#df3527' : '#212e86'; g.innerHTML = leg(1, c, w) + leg(-1, '#fff', w + 2.2) + leg(-1, c, w); this.g.appendChild(g); if (!calm) g.animate([{ opacity: 0 }, { opacity: 1 }], 160); },
  tally(s, bad) {
    const n = x => x.toLocaleString('en-IN'), hit = re => bad && re.test(bad) ? 1 : 0, cell = (k, v, w) => `<div class="${k}"><b>${n(v)}</b><span>${w}</span></div>`, zero = (re, w) => cell('z' + (hit(re) ? ' r' : ''), hit(re), w);
    put($('tally'), '<h3>What went wrong</h3>' + cell('', s.deaths, 'times the app died') + cell('', s.lost, 'questions or answers lost') + cell('', s.hurt, 'pieces of video damaged') + cell('', s.twice, 'notes came twice') + '<h3>What got lost</h3>' + zero(/^(lost|never|footage)/, 'videos') + zero(/paid|got|crash/, 'paid twice or too little') + zero(/without/, 'cameras without a yes') + zero(/kept|shift mixed|two people/, 'videos kept after a no'));
  },
  async go() {
    const id = ++this.run, bug = document.querySelector('[name=bug]:checked').value, start = 1 + Math.floor(Math.random() * 1e6), sum = { shifts: 0, deaths: 0, lost: 0, twice: 0, videos: 0, hurt: 0 }; $('run').disabled = true; this.list = []; this.frame(); $('res').textContent = '\u00a0'; let t0 = performance.now(), bad = null;
    for (let i = 0; i < 300 && !bad; i++) { const d = window.day(start + i, BUG[bug] || F), o = { shifts: d.n.shifts, deaths: d.n.deaths, lost: d.n.lostQ + d.n.lostA, twice: d.twice, videos: d.files, hurt: d.n.damaged + d.n.brokenCards, wrong: d.wrong[0] }; for (const k in sum) sum[k] += o[k]; this.list.push(o); this.cross(i, o); if (o.wrong) bad = { i, why: o.wrong }; if (performance.now() - t0 > 11) { this.tally(sum); $('res').textContent = `Day ${i + 1} of 300`; await new Promise(r => requestAnimationFrame(r)); if (id !== this.run) return; t0 = performance.now(); } }
    const n = x => x.toLocaleString('en-IN'), plain = w => w.replace(/^\w+ paid (\d+) times$/, 'one shift was paid $1 times').replace(/^lost f\d+$/, 'a video was lost').replace(/^never arrived f\d+$/, 'a video never arrived').replace(/^\w+ got (\d+) instead of (\d+)$/, 'somebody got ₹$1 instead of ₹$2').replace(/^footage forgotten on a card f\d+$/, 'a video was forgotten on a card'); this.tally(sum, bad && bad.why);
    $('res').textContent = bad ? `Day ${bad.i + 1} breaks: ${plain(bad.why)}. So the test does see this mistake.` : `300 days with ${n(sum.shifts)} shifts and ${n(sum.videos)} videos. No promise broken.`; $('run').disabled = false;
  },
  tip(e) { const s = $('sampler').querySelector('svg'), r = s.getBoundingClientRect(), k = (this.cols * 24 + 6) / r.width, x = Math.floor(((e.clientX - r.left) * k - 3) / 24), y = Math.floor(((e.clientY - r.top) * k - 3) / 24), i = y * this.cols + (y % 2 ? this.cols - 1 - x : x), d = this.list[i], b = $('sampler').querySelector('.tip'); if (!d || x < 0 || x >= this.cols || y < 0) { b.classList.remove('on'); return; } b.innerHTML = `Day ${i + 1}: ${d.shifts} shifts, ${d.videos} videos. The app died ${d.deaths} times, ${d.lost} questions or answers got lost, ${d.twice} notes came twice.` + (d.wrong ? ' Broken.' : ' All kept.'); const px = clamp(0, e.clientX - r.left - 124, r.width - 248), py = e.clientY - r.top; b.style.transform = `translate(${px}px,${py > 130 ? py - b.offsetHeight - 16 : py + 22}px)`; b.classList.add('on'); },
};
$('run').onclick = () => days.go(); for (const r of document.querySelectorAll('[name=bug]')) r.onchange = () => days.go();
$('sampler').addEventListener('pointermove', e => days.tip(e)); $('sampler').addEventListener('pointerdown', e => days.tip(e)); $('sampler').addEventListener('pointerleave', () => { const b = $('sampler').querySelector('.tip'); if (b) b.classList.remove('on'); });

/* ---- line or road ---- */
const LINES = [5, 8, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 300, 500], GB = 1.64;
$('rl').max = LINES.length - 1; $('rl').value = 8;
function road() {
  const c = +$('rc').value, h = +$('rh').value, l = LINES[+$('rl').value], gb = c * h * GB, perHour = l * .45, need = gb / perHour, free = 24 - h, n = Math.min(c, Math.floor(free * perHour / (h * GB))), f = x => x >= 10 ? Math.round(x).toLocaleString('en-IN') : x.toFixed(1);
  $('oc').textContent = c; $('oh').textContent = h; $('ol').textContent = l + ' Mbit'; $('sum').innerHTML = n >= c ? `${f(gb)} GB need ${f(need)} hours. There are ${free} until the next shift. <b>The line is enough. Nobody carries a card.</b>` : `${f(gb)} GB need ${f(need)} hours. There are ${free} until the next shift. <b>${n ? n + ' of ' + c + (n === 1 ? ' cards goes up, ' : ' cards go up, ') : 'No card makes it, all '}<u>${c - n} ${c - n === 1 ? 'goes' : 'go'} by road.</u></b>`;
  $('cards').style.setProperty('--c', (c <= 40 ? 27 : c <= 80 ? 21 : c <= 130 ? 17 : 14) + 'px'); put($('cards'), '<i></i>'.repeat(n) + '<i class="r"></i>'.repeat(c - n));
}
for (const id of ['rc', 'rh', 'rl']) $(id).oninput = road; road();

/* ---- start ---- */
$('people').innerHTML = PEOPLE.map(([w]) => `<li data-w="${w}"><div style="height:100%"></div><div></div></li>`).join('');
load(false); thread.make(); days.frame(); days.tally({ deaths: 0, lost: 0, hurt: 0, twice: 0 }); draw();
const fit = () => { cloth.size(); thread.moved = true; thread.lay(); }; let old = [0, 0]; new ResizeObserver(() => { const n = [stage.clientWidth, stage.clientHeight]; if (n[0] !== old[0] || Math.abs(n[1] - old[1]) > 2) { const w = n[0] !== old[0]; old = n; fit(); if (w) days.frame(); } }).observe(stage); fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
new IntersectionObserver(es => { seenStage = es[0].intersectionRatio > .12; }, { threshold: [0, .12, .3] }).observe(stage);
const ob = new IntersectionObserver(es => { if (es[0].isIntersecting) { ob.disconnect(); days.go(); } }, { threshold: .3 }); ob.observe($('sampler'));
window.addEventListener('pagehide', keep); try { speechSynthesis.getVoices(); } catch (e) { /* no voices here */ }
if (mine) { say(net === 'off' ? 'Welcome back. The page was closed in the middle of it. The line is still cut, and everything is still here.' : 'Welcome back. The page was closed in the middle of it, and everything is still here.'); $('snip').classList.add('ask'); go(); go('B'); } else if (calm) say('8:14 in the morning. Two people wear a camera. Cut the line and go on working on the phone.'); else { tale = {}; const t1 = tale; buttons(); setTimeout(() => { if (tale === t1) play(); }, 900); }
})();
