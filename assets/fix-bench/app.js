// Fix Bench: what the visitor sees and does. Math and path are in core.js, drawing in stage3d.js and stage2d.js.
import { FLOOR, solve, pipePath, inch, frac, sixteenths, makeJobs, missBy, dayKey, V } from './core.js';
import { View } from './view.js';
import { Stage2D } from './stage2d.js';
import { count } from './count.js';

const $ = (id) => document.getElementById(id);
const stageEl = $('stage'), view = new View();
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = () => innerWidth >= 860;
const store = { get(k) { try { return JSON.parse(localStorage.getItem('fixbench.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('fixbench.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };

// ---------- what is on the bench right now ----------
const STORY = { offset: 12, roll: 16, angle: 45, nps: 4 };
let job = solve(STORY), path = pipePath(job), mode = 'story', step = 0, stage = null, goal = null, dirty = true;
const bench = { offset: 12, roll: 16, angle: 45, nps: 4, ...(store.get('bench') || {}) };
const st = { pieceOn: false, pieceA: 1, len: 20, out: 30, lift: 0, tip: 0, hot: 0, hotLen: 0, front: -1, midGlass: false, joined: 0, axis: 1, guide: 1, weld: 0, slice: 0, bad: 0, good: 0, pulse: -1, calm };

// ---------- small tween engine ----------
const tweens = new Map();
const ease = { io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), out: (t) => 1 - (1 - t) ** 3, in: (t) => t * t * t, lin: (t) => t, back: (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2 };
function to(key, end, ms, fn = 'io', delay = 0) {
  return new Promise((ok) => { const old = tweens.get(key); if (old) old.ok(); tweens.set(key, { from: null, end, ms: calm ? Math.min(ms, 260) : ms, fn: ease[fn], t: calm ? 0 : -delay, ok }); dirty = true; });
}
const wait = (ms) => new Promise((ok) => setTimeout(ok, calm ? Math.min(ms, 120) : ms));
function stepTweens(dt) { for (const [k, w] of tweens) { w.t += dt * 1000; if (w.t < 0) continue; if (w.from == null) w.from = st[k]; const q = Math.min(1, w.t / w.ms); st[k] = w.from + (w.end - w.from) * w.fn(q); if (q === 1) { tweens.delete(k); w.ok(); } } return tweens.size > 0; }
const stop = () => { for (const w of tweens.values()) w.ok(); tweens.clear(); };
let run = 0; // a new scene cancels the one still playing

// ---------- sound (off until asked for) ----------
const snd = {
  on: false, ctx: null,
  start() { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume(); },
  noise(ms, f0, f1, g, q = 1) { if (!this.on) return; const c = this.ctx, n = c.sampleRate * ms / 1000, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, c.currentTime); f.frequency.exponentialRampToValueAtTime(f1, c.currentTime + ms / 1000); const a = c.createGain(); a.gain.setValueAtTime(g, c.currentTime); a.gain.exponentialRampToValueAtTime(0.001, c.currentTime + ms / 1000); s.connect(f).connect(a).connect(c.destination); s.start(); },
  ring(base, g, ms) { if (!this.on) return; const c = this.ctx; [1, 2.76, 5.4, 8.93].forEach((m, i) => { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = base * m; a.gain.setValueAtTime(g / (i + 1.3), c.currentTime); a.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + ms / 1000 / (1 + i * 0.5)); o.connect(a).connect(c.destination); o.start(); o.stop(c.currentTime + ms / 1000); }); },
  clank() { this.ring(310, 0.16, 620); this.noise(70, 2400, 700, 0.3); }, slice() { this.noise(460, 1200, 6200, 0.22, 3); }, seat() { this.ring(480, 0.1, 900); }, water() { this.noise(2400, 320, 980, 0.2, 0.7); }, tick() { this.noise(12, 3600, 2600, 0.07, 4); }, drop(k) { this.ring(620 + Math.random() * 160, 0.07 * k, 340); }
};
$('sound').onclick = (e) => { snd.on = !snd.on; if (snd.on) { snd.start(); snd.seat(); } e.currentTarget.setAttribute('aria-pressed', snd.on); };
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* not allowed */ } };

// ---------- words ----------
const words = (el, t) => { if (el.dataset.t === t) return; el.dataset.t = t; el.innerHTML = t.replace(/\d+(-\d+\/\d+)?(\/\d+)?"[.,]?/g, '<span class="nb">$&</span>'); }; // keeps 23-5/16" on one line; every string here is ours
function say(h, p) { words($('h'), h); words($('sub'), p); const s = $('say'); s.classList.remove('swap'); void s.offsetWidth; s.classList.add('swap'); refit(); }
function mood(m) { stageEl.dataset.mood = m; to('bad', m === 'bad' ? 1 : 0, 500); to('good', m === 'good' ? 1 : 0, 700); }
function eq(s) { const e = $('eq'); e.dataset.s = s; $('eTravel').textContent = inch(job.travel); $('eT1').textContent = $('eT2').textContent = '\u2212' + inch(job.takeout); $('eCut').textContent = s === 9 ? 'No room' : +s >= 2 ? inch(job.cut) : '?'; }

// ---------- labels pinned to the model ----------
const tags = {};
function tag(id, html, cls = '') { let t = tags[id]; if (!t) { t = tags[id] = { el: document.createElement('span') }; $('labels').append(t.el); } if (t.html !== html) { t.el.innerHTML = html; t.html = html; t.w = 0; } t.el.className = 'tag ' + cls + (t.on ? ' on' : ''); return t; }
function show(...ids) { for (const k in tags) { tags[k].on = ids.includes(k); tags[k].el.classList.toggle('on', tags[k].on); } dirty = true; }
function place() {
  const p = path, px = (q) => view.project(q), mid = V.lerp(p.p1, p.p2, 0.5);
  const a = [p.p2[0], 0, 0], b = [p.p2[0], 0, p.p2[2]];
  const P1 = px(p.p1), P2 = px(p.p2), M = px(mid), r = p.ro * M.k;
  // Square to the travel on screen, to the side away from the guides
  let nx = -(P2.y - P1.y), ny = P2.x - P1.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
  const G = px(b); if ((G.x - M.x) * nx + (G.y - M.y) * ny > 0) { nx = -nx; ny = -ny; }
  const at = { travel: [M.x + nx * (r + 14), M.y + ny * (r + 14), nx], t1: [P1.x + nx * (r + 16), P1.y + ny * (r + 10), nx], t2: [P2.x + nx * (r + 16), P2.y + ny * (r + 10), nx], cut: [M.x + nx * (r + 14), M.y + ny * (r + 14), nx], miss: [M.x + nx * (r + 14), M.y + ny * (r + 14), nx] };
  const g = (u, v, dy) => { const q = px(V.lerp(u, v, 0.5)); return [q.x, q.y + dy, 0]; };
  at.offset = g(V.lerp(p.p1, a, 0.35), a, 20); at.roll = g(a, b, 20); at.rise = (() => { const q = px(V.lerp(b, p.p2, 0.62)); return [q.x + (G.x > M.x ? 10 : -10), q.y, G.x > M.x ? 1 : -1]; })();
  const box = safe();
  const gone = { offset: !job.offset, roll: !job.roll };
  for (const k in tags) { const t = tags[k]; t.el.style.visibility = gone[k] ? 'hidden' : ''; if (!t.on || !at[k] || gone[k]) { t.x = -999; t.y = -999; t.w = t.w || 0; continue; } if (!t.w) { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; }
    let x = at[k][0] - t.w * (at[k][2] > 0.15 ? 0 : at[k][2] < -0.15 ? 1 : 0.5), y = at[k][1] - t.h / 2;
    x = Math.max(8, Math.min(view.w - t.w - 8, x)); y = Math.max(box.y - 6, Math.min(box.y + box.h - t.h + 12, y)); t.x = x; t.y = y; }
  // Nudge apart any two that touch
  const on = Object.values(tags).filter((t) => t.on).sort((m, n) => m.y - n.y);
  for (let i = 1; i < on.length; i++) for (let j = 0; j < i; j++) { const m = on[j], n = on[i]; if (n.x < m.x + m.w && m.x < n.x + n.w && n.y < m.y + m.h + 2 && m.y < n.y + n.h) n.y = m.y + m.h + 4; }
  for (const t of on) t.el.style.transform = `translate(${t.x.toFixed(1)}px,${t.y.toFixed(1)}px)`;
  if (!$('puck').hidden) $('puck').style.transform = `translate(${G.x.toFixed(1)}px,${G.y.toFixed(1)}px)`;
}
const dims = () => { tag('offset', `${frac(job.offset)}"<small>offset</small>`, 'off'); tag('roll', `${frac(job.roll)}"<small>roll</small>`, 'roll'); tag('rise', `${inch(job.rise)}<small>rise</small>`); };

// ---------- framing ----------
function safe() {
  const s = stageEl.getBoundingClientRect(), d = $('dock').getBoundingClientRect(), t = $('say').getBoundingClientRect();
  if (wide() || (innerHeight < 520 && innerWidth > innerHeight)) { const x = Math.max(t.right, d.right) - s.left + 20; return { x, y: 76, w: s.width - x - (wide() ? 110 : 30), h: s.height - 76 - 26 }; }
  const y = t.bottom - s.top + 14; return { x: 26, y, w: s.width - 52, h: Math.max(140, d.top - s.top - y - 8) };
}
function refit(now) {
  if (!path) return; const p = path, r = p.ro, pts = [];
  const low = [0, mode === 'bench' && wide() ? -7 : -FLOOR, 0], high = V.add(p.p2, p.up, p.T + 3.5);
  for (const q of [low, p.p1, p.p2, high, [p.p2[0], 0, 0], [p.p2[0], 0, p.p2[2]]]) for (const dx of [-r, r]) for (const dz of [-r, r]) pts.push([q[0] + dx, q[1], q[2] + dz]);
  const keep = { az: view.az, el: view.el, sway: view.sway }; view.sway = 0; if (aim.az != null) { view.az = aim.az; view.el = aim.el; } view.update();
  if (mode === 'cuts') { const c = V.add(V.lerp(p.p1, p.p2, 0.5), view.right, sideBy() + r); for (const k of [-0.5, 0.5]) pts.push(V.add(c, p.d, p.s3 ? k * job.travel : 0)); }
  goal = view.fit(pts, safe(), 1.02); goal.az = aim.az; goal.el = aim.el; Object.assign(view, keep); view.update();
  if (now) { view.ease(goal, 1); view.update(); } dirty = true; const t = $('say').getBoundingClientRect(); meltY = t.bottom - stageEl.getBoundingClientRect().top + 2;
}
const aim = { az: null, el: null };
function look(az, el) { aim.az = az; aim.el = el; refit(); }
// The camera looks nearly square at the plane the offset lies in, so the travel is never foreshortened.
const facing = (j, off = 0.52) => Math.atan2(j.offset, j.roll) - Math.PI / 2 + off;

function setJob(j) { job = j; path = pipePath(job); if (stage) stage.setPath(path); dirty = true; }

// ---------- 1. Cut it ----------
async function story(s) {
  const me = ++run; step = s; const live = () => me === run;
  if (s === 0) {
    stop(); if (stage) stage.clearScrap(); setJob(solve(STORY));
    Object.assign(st, { pieceOn: false, front: -1, midGlass: false, joined: 0, weld: 0, hot: 0, slice: 0, pulse: -1 }); to('axis', 1, 400); to('guide', 1, 400); mood('');
    $('act').hidden = false; $('act').disabled = false; $('act').textContent = `Cut it at ${inch(job.travel)}`; $('after').hidden = true; eq(0);
    dims(); tag('travel', `${inch(job.travel)}<small>travel</small>`); look(facing(job), 0.17); show('travel', 'offset', 'roll', 'rise');
    say('Your travel is not your cut length.', `20 rise, 16 roll, 12 offset, with 4" butt weld 45s. The travel is ${inch(job.travel)}. So cut it there and see what happens.`);
  }
  if (s === 1) {
    $('act').disabled = true; count('cut-long'); show(); to('guide', 0, 500);
    Object.assign(st, { pieceOn: true, pieceA: 1, len: job.travel, out: 46, lift: 16, tip: 0.5, hot: 0, hotLen: job.takeout }); look(facing(job, 0.3), 0.1);
    snd.slice(); to('lift', 0, 950, 'io'); to('tip', 0, 950, 'io'); await to('out', 0, 950, 'in'); if (!live()) return;
    snd.clank(); buzz([30, 40, 60]); mood('bad'); shake(1); if (stage) { stage.spark(V.add(path.p1, path.d, path.T * 0.6), 34); stage.spark(V.add(path.p2, path.d, -path.T * 0.6), 34); }
    to('hot', 1, 260, 'out'); to('axis', 1, 300); eq(1);
    say(`${inch(2 * job.takeout)} too long.`, 'Travel runs center to center. Your pipe has to stop at the face of each fitting, and this one is buried in both.');
    tag('t1', `${inch(job.takeout)}<small>too long</small>`, 'hot'); tag('t2', `${inch(job.takeout)}<small>too long</small>`, 'hot'); await wait(420); if (!live()) return; show('t1', 't2');
    $('act').textContent = 'Take out the fittings'; $('act').disabled = false;
  }
  if (s === 2) {
    $('act').disabled = true; count('cut-right'); show(); st.slice = 0.001; snd.slice(); await to('slice', 1, 520, 'io'); if (!live()) return; st.slice = 0;
    if (stage) { stage.sliceOff(st); const a = V.add(path.p1, path.d, path.T), b = V.add(path.p2, path.d, -path.T); stage.sparkRing(a, path.d, path.ro, 30, 0.7); stage.sparkRing(b, path.d, path.ro, 30, 0.7); }
    st.len = job.cut; st.hot = 0; st.joined = 1; buzz(40); eq(2); mood('good'); await wait(650); if (!live()) return;
    await fillUp(live); if (!live()) return;
    say(`Cut it at ${inch(job.cut)}. Now it fits.`, 'Travel, less one takeout at each end. Weld gaps come off after that.');
    tag('cut', `${inch(job.cut)}<small>cut</small>`, 'ok'); show('cut'); $('act').hidden = true; $('after').hidden = false; refit(); const pill = document.querySelector('.pill'); pill.classList.remove('nudge'); void pill.offsetWidth; pill.classList.add('nudge');
  }
}
async function fillUp(live) { // weld, then run water up through it
  snd.seat(); await to('weld', 1, 220, 'out'); if (!live()) return; to('weld', 0, 1500, 'io'); to('axis', 0, 500);
  st.midGlass = true; st.front = 0; snd.water(); st.pulse = 0; to('pulse', 1, 2000, 'out').then(() => { st.pulse = -1; });
  await to('front', path.s5 + 4, 1700, 'io'); if (live()) { st.pieceOn = false; }
}
function shake(k) { if (calm) return; let n = 0; const go = () => { n++; view.sway = Math.sin(n * 1.9) * 0.018 * k * Math.exp(-n / 9); dirty = true; if (n < 34) requestAnimationFrame(go); else view.sway = 0; }; go(); }
$('act').onclick = () => story(step + 1);
$('toBench').onclick = () => setMode('bench'); $('toCuts').onclick = () => setMode('cuts');

// ---------- 2. Drag it ----------
const ANGLES = [30, 45, 60], SIZES = [2, 4, 6];
$('angles').innerHTML = ANGLES.map((a) => `<button type="button" id="a${a}" data-v="${a}">${a}°</button>`).join('');
$('sizes').innerHTML = SIZES.map((a) => `<button type="button" id="n${a}" data-v="${a}">${a}"</button>`).join('');
$('angles').onclick = (e) => { const b = e.target.closest('button'); if (b) { bench.angle = +b.dataset.v; benchDraw(); refit(); buzz(12); tried(); } };
$('sizes').onclick = (e) => { const b = e.target.closest('button'); if (b) { bench.nps = +b.dataset.v; benchDraw(); refit(); buzz(12); tried(); } };
$('rOff').oninput = (e) => { bench.offset = +e.target.value; fixZero('roll'); benchDraw(); refit(); tried(); }; $('rRoll').oninput = (e) => { bench.roll = +e.target.value; fixZero('offset'); benchDraw(); refit(); tried(); };
const fixZero = (k) => { if (Math.hypot(bench.offset, bench.roll) < 3) bench[k] = 3; };
let triedOnce = false; const tried = () => { $('puck').classList.remove('hint'); if (!triedOnce) { triedOnce = true; count('drag'); } store.set('bench', bench); };
let wasFit = true;
function benchDraw() {
  setJob(solve(bench));
  for (const a of ANGLES) $('a' + a).setAttribute('aria-pressed', a === bench.angle); for (const a of SIZES) $('n' + a).setAttribute('aria-pressed', a === bench.nps);
  $('rOff').value = bench.offset; $('rRoll').value = bench.roll; $('oOff').textContent = bench.offset + '"'; $('oRoll').textContent = bench.roll + '"';
  dims(); tag('cut', job.fits ? `${inch(job.cut)}<small>cut</small>` : 'No room for pipe', job.fits ? 'ok' : 'hot');
  eq(job.fits ? 2 : 9);
  if (job.fits !== wasFit) { wasFit = job.fits; mood(job.fits ? 'good' : 'bad'); if (!job.fits) { snd.clank(); buzz([20, 30, 40]); } }
  Object.assign(st, { pieceOn: false, midGlass: job.fits, joined: job.fits ? 1 : 0, front: job.fits ? path.s5 + 4 : path.s2 });
  const line = job.fits ? `${inch(job.travel)} travel, less ${inch(job.takeout)} at each end.` : `The two fittings need ${inch(2 * job.takeout)} and the travel is only ${inch(job.travel)}.`;
  const head = job.fits ? `Cut it at ${inch(job.cut)}.` : 'No room for pipe.'; words($('h'), head); words($('sub'), line + (job.fits ? (sixteenths(job.travel) - 2 * sixteenths(job.takeout) === sixteenths(job.cut) ? ' Your fitting sets the rise.' : ' Each one is rounded to 1/16".') : ''));
}
const puck = $('puck'); let grab = null;
puck.addEventListener('pointerdown', (e) => { e.preventDefault(); puck.setPointerCapture(e.pointerId); const s = stageEl.getBoundingClientRect(), g = view.project([bench.offset, 0, bench.roll]); grab = { dx: g.x - (e.clientX - s.left), dy: g.y - (e.clientY - s.top), l: s.left, t: s.top }; goal = null; });
puck.addEventListener('pointermove', (e) => { if (!grab) return; const q = view.pick(e.clientX - grab.l + grab.dx, e.clientY - grab.t + grab.dy, 0); if (!q) return; let o = Math.round(Math.max(0, Math.min(20, q[0]))), r = Math.round(Math.max(0, Math.min(20, q[2]))); if (Math.hypot(o, r) < 3) return; if (o !== bench.offset || r !== bench.roll) { bench.offset = o; bench.roll = r; benchDraw(); snd.tick(); buzz(5); tried(); } });
const drop = () => { if (grab) { grab = null; refit(); } }; puck.addEventListener('pointerup', drop); puck.addEventListener('pointercancel', drop);
puck.addEventListener('keydown', (e) => { const k = { ArrowLeft: ['offset', -1], ArrowRight: ['offset', 1], ArrowUp: ['roll', 1], ArrowDown: ['roll', -1] }[e.key]; if (!k) return; e.preventDefault(); bench[k[0]] = Math.max(0, Math.min(20, bench[k[0]] + k[1])); fixZero(k[0] === 'roll' ? 'offset' : 'roll'); benchDraw(); refit(); tried(); });

// ---------- 3. Five cuts ----------
const cuts = { jobs: [], n: 0, hits: [], v: 0, seed: 0, daily: true, done: false, busy: false };
function startCuts(seed, daily) { Object.assign(cuts, { jobs: makeJobs(seed), n: 0, hits: [], seed, daily, done: false }); $('score').hidden = true; $('dock').style.visibility = ''; nextCut(); }
function nextCut() {
  ++run; stop(); cuts.busy = false; cuts.done = false; if (stage) stage.clearScrap(); setJob(cuts.jobs[cuts.n]); cuts.v = sixteenths(job.travel);
  Object.assign(st, { front: -1, midGlass: false, joined: 0, weld: 0, hot: 0, slice: 0, pieceOn: true, pieceA: 1, lift: 0, tip: 0, len: cuts.v / 16, out: 60, pulse: -1 });
  to('axis', 0.85, 300); to('guide', 0, 200); mood(''); show(); look(facing(job, 0.28), 0.1); to('out', sideBy(), 620, 'out');
  say(`Cut ${cuts.n + 1} of 5.`, `${job.nps === 2.5 ? '2-1/2' : job.nps}" butt weld 45s. Travel is ${inch(job.travel)}. Slide the tape to your cut.`);
  tag('travel', `${inch(job.travel)}<small>travel</small>`); show('travel'); $('cut').textContent = 'Cut it'; $('cut').disabled = false; tape();
}
const sideBy = () => path.ro * 2.9 + 2.5;
function setV(v, quiet) { v = Math.max(16, Math.min(60 * 16, Math.round(v))); if (v === cuts.v || cuts.done || cuts.busy) return; cuts.v = v; st.len = v / 16; if (!quiet) snd.tick(); tape(); dirty = true; }
async function doCut() {
  if (cuts.done) { cuts.n++; if (cuts.n < 5) nextCut(); else finish(); return; }
  if (cuts.busy) return; cuts.busy = true; if (cuts.n === 0) count(cuts.daily ? 'five-start' : 'five-again');
  const me = ++run, live = () => me === run, m = missBy(job, cuts.v), off = Math.abs(m) / 16; cuts.hits.push(m); $('cut').disabled = true; fling = 0; show(); snd.slice();
  await to('out', 0, 620, 'in'); if (!live()) return;
  st.hotLen = Math.max(0.001, job.takeout - 0); to('axis', 0, 400);
  const text = m === 0 ? 'Dead on' : `${frac(off)}" ${m > 0 ? 'long' : 'short'}`;
  tag('miss', text, m === 0 || Math.abs(m) <= 2 ? 'ok' : 'hot');
  if (m > 2) { st.hotLen = off / 2; st.hot = 0; to('hot', 1, 240, 'out'); }
  if (Math.abs(m) <= 2) { mood('good'); st.joined = 1; snd.seat(); buzz(40); fillUp(live); } else { mood('bad'); snd.clank(); buzz([30, 40, 50]); shake(0.8); if (stage) { stage.spark(V.add(path.p1, path.d, path.T), 24, 0.8); stage.spark(V.add(path.p2, path.d, -path.T), 24, 0.8); } }
  show('miss');
  say(m === 0 ? 'Dead on.' : `${frac(off)}" too ${m > 0 ? 'long' : 'short'}.`, `${inch(job.travel)} less ${inch(job.takeout)} at each end is ${inch(job.cut)}. ${m === 0 ? 'You know your takeouts.' : Math.abs(m) <= 2 ? 'Close enough to work with.' : m > 0 ? 'You still have pipe to take off.' : 'That one goes in the scrap bin.'}`);
  cuts.done = true; cuts.busy = false; $('cut').textContent = cuts.n < 4 ? 'Next cut' : 'See your score'; $('cut').disabled = false; tape();
}
$('cut').onclick = doCut; $('minus').onclick = () => setV(cuts.v - 1); $('plus').onclick = () => setV(cuts.v + 1);

// The tape: drag it, flick it, or use the arrow keys.
const tapeEl = $('tape'), tc = tapeEl.getContext('2d'); let drag = null, fling = 0; const PX = 104;
function tape() {
  const w = tapeEl.clientWidth, h = tapeEl.clientHeight; if (!w) return; const d = Math.min(3, devicePixelRatio || 1); if (tapeEl.width !== Math.round(w * d)) { tapeEl.width = Math.round(w * d); tapeEl.height = Math.round(h * d); }
  const c = tc; c.setTransform(d, 0, 0, d, 0, 0); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffe27a'); g.addColorStop(0.5, '#f6c935'); g.addColorStop(1, '#d69f14'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const mid = w / 2, v = cuts.v / 16; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  for (let i = Math.max(0, Math.floor((v - mid / PX) * 16) - 1); i <= Math.ceil((v + mid / PX) * 16) + 1; i++) {
    const x = mid + (i / 16 - v) * PX, k = i % 16 === 0 ? 0.62 : i % 8 === 0 ? 0.46 : i % 4 === 0 ? 0.36 : i % 2 === 0 ? 0.26 : 0.17; c.fillStyle = '#1b1503'; c.fillRect(x - (i % 16 ? 0.7 : 1.1), 0, i % 16 ? 1.4 : 2.2, h * k);
    if (i % 16 === 0) { c.font = `700 ${Math.round(h * 0.44)}px 'Barlow Condensed','Arial Narrow',sans-serif`; c.fillStyle = (i / 16) % 12 === 0 && i ? '#b3240a' : '#1b1503'; c.fillText(i / 16, x + h * 0.3, h * 0.9); }
  }
  const tx = mid + (job.travel - v) * PX; if (tx > -60 && tx < w + 60) { c.fillStyle = '#16345f'; c.beginPath(); c.moveTo(tx, h * 0.5); c.lineTo(tx - 7, h); c.lineTo(tx + 7, h); c.fill(); c.font = "600 13px Inter,sans-serif"; if (Math.abs(tx - mid) > 46) c.fillText('travel', tx - 30, h - 5); }
  for (const [x0, x1] of [[0, 46], [w, w - 46]]) { const s = c.createLinearGradient(x0, 0, x1, 0); s.addColorStop(0, 'rgba(10,16,32,.5)'); s.addColorStop(1, 'rgba(10,16,32,0)'); c.fillStyle = s; c.fillRect(Math.min(x0, x1), 0, 46, h); }
  c.fillStyle = '#c22707'; c.fillRect(mid - 1.5, 0, 3, h); c.beginPath(); c.moveTo(mid - 9, 0); c.lineTo(mid + 9, 0); c.lineTo(mid, 13); c.fill();
  $('dialv').textContent = inch(v); tapeEl.setAttribute('aria-valuenow', v.toFixed(4)); tapeEl.setAttribute('aria-valuetext', frac(v) + ' inches');
}
tapeEl.addEventListener('pointerdown', (e) => { tapeEl.setPointerCapture(e.pointerId); drag = { x: e.clientX, v: cuts.v, t: performance.now(), lx: e.clientX, s: 0 }; fling = 0; });
tapeEl.addEventListener('pointermove', (e) => { if (!drag) return; const n = performance.now(); drag.s = 0.7 * (e.clientX - drag.lx) / Math.max(1, n - drag.t) + 0.3 * drag.s; drag.lx = e.clientX; drag.t = n; setV(drag.v - (e.clientX - drag.x) / PX * 16); });
const letGo = () => { if (!drag) return; if (performance.now() - drag.t < 60 && Math.abs(drag.s) > 0.25) { fling = -drag.s / PX * 16; flingV = cuts.v; } drag = null; dirty = true; }; let flingV = 0;
tapeEl.addEventListener('pointerup', letGo); tapeEl.addEventListener('pointercancel', letGo);
tapeEl.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -16, PageUp: 16 }[e.key]; if (k) { e.preventDefault(); setV(cuts.v + k); } if (e.key === 'Enter') doCut(); });

const total = () => cuts.hits.reduce((a, m) => a + Math.abs(m), 0);
function finish() {
  count('five-done'); const t = total() / 16, dead = cuts.hits.filter((m) => m === 0).length;
  $('scoreDay').textContent = cuts.daily ? `Today's five, ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : 'Extra five';
  words($('scoreH'), t === 0 ? 'Five for five.' : `Off by ${frac(t)}" in all.`);
  $('scoreSay').textContent = t === 0 ? 'No chart, no scrap. Somebody should be carrying your tools.' : t <= 1 ? `${dead} dead on. You could run a bench with that.` : t <= 5 ? `${dead} dead on. Good eye. A chart would still save you pipe.` : t <= 15 ? `${dead} dead on. The bigger the pipe, the more it costs you to guess.` : 'That is a full scrap bin. The takeouts are what got you.';
  $('hits').innerHTML = cuts.hits.map((m, i) => `<span><b class="${m === 0 ? 'hit' : Math.abs(m) <= 2 ? 'near' : 'bad'}">${m === 0 ? '0' : (m > 0 ? '+' : '-') + frac(Math.abs(m) / 16)}</b>${frac(cuts.jobs[i].nps)}"</span>`).join('');
  const best = store.get('best'); if (cuts.daily && (best == null || total() < best)) store.set('best', total());
  $('shareNote').textContent = cuts.daily ? 'Everybody gets the same five today.' : ''; $('dock').style.visibility = 'hidden'; $('score').hidden = false; $('share').focus({ preventScroll: true }); mood('good'); show();
}
const shareText = () => { const t = total() / 16; return `Five cuts, no chart: ${t === 0 ? 'dead on, all five' : 'off by ' + frac(t) + '" in all'}.\n${cuts.hits.map((m, i) => `${frac(cuts.jobs[i].nps)}": ${m === 0 ? 'dead on' : frac(Math.abs(m) / 16) + '" ' + (m > 0 ? 'long' : 'short')}`).join('\n')}\nYour turn. Same five pipes today.`; };
const LINK = 'https://jgriffithtech.com/fix-bench#five';
$('share').onclick = async () => {
  count('share'); const text = shareText();
  if (navigator.share) { try { await navigator.share({ text, url: LINK }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text + '\n' + LINK); $('shareNote').textContent = 'Copied. Paste it to your crew.'; } catch { $('shareNote').textContent = 'Your phone blocked the copy. Take a screenshot of this card.'; }
};
$('again').onclick = () => startCuts(Math.floor(Math.random() * 1e8) + 3e8, false);
$('scoreX').onclick = () => { $('score').hidden = true; $('dock').style.visibility = ''; setMode('bench'); };
document.querySelector('.buyline').addEventListener('click', () => { $('score').hidden = true; $('dock').style.visibility = ''; });

// ---------- modes ----------
function setMode(m) {
  if (m === mode && m !== 'story') return; mode = m; stageEl.dataset.mode = m; ++run; stop(); $('score').hidden = true; $('dock').style.visibility = '';
  for (const b of document.querySelectorAll('.tabs button')) b.dataset.mode === m ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
  $('pStory').hidden = m !== 'story'; $('pBench').hidden = m !== 'bench'; $('pCuts').hidden = m !== 'cuts'; $('eq').hidden = m === 'cuts'; puck.hidden = m !== 'bench';
  if (m === 'story') story(0);
  if (m === 'bench') { if (stage) stage.clearScrap(); Object.assign(st, { weld: 0, hot: 0, slice: 0, pulse: -1 }); to('axis', 0, 300); to('guide', 1, 500); wasFit = null; benchDraw(); say($('h').dataset.t, $('sub').dataset.t); puck.classList.toggle('hint', !triedOnce); look(-0.72, 0.44); show('offset', 'roll', 'rise', 'cut'); }
  if (m === 'cuts') startCuts(dayKey(), true);
}
document.querySelector('.tabs').onclick = (e) => { const b = e.target.closest('button'); if (b) setMode(b.dataset.mode); };

// ---------- turn the model ----------
const gl = () => $('gl'); let orbit = null;
stageEl.addEventListener('pointerdown', (e) => { if (e.target.id !== 'gl') return; orbit = { x: e.clientX, y: e.clientY, az: view.az, el: view.el, id: e.pointerId, touch: e.pointerType === 'touch' }; });
addEventListener('pointermove', (e) => { if (!orbit || e.pointerId !== orbit.id) return; view.az = orbit.az - (e.clientX - orbit.x) * 0.0075; if (!orbit.touch) view.el = Math.max(0.02, Math.min(1.1, orbit.el + (e.clientY - orbit.y) * 0.005)); aim.az = view.az; aim.el = view.el; idle = 0; refit(); });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => { if (orbit && e.pointerId === orbit.id) orbit = null; });

// ---------- loop ----------
// Where the upper pipe has to be gone: just under the words on a phone, off the top on a wide screen.
let meltY = 0;
function melt() { const top = wide() ? -60 : meltY, p = path; let b = 30; for (let n = 2; n < 32; n += 1) if (view.project(V.add(p.p2, p.up, p.T + n)).y < top) { b = n; break; } const a = Math.max(0.5, b - 9); stage.fade(a, Math.max(a + 1.5, b)); }
let last = 0, idle = 0, visible = true, dpr = 1, slow = 0;
function size() { const w = stageEl.clientWidth, h = stageEl.clientHeight; view.size(w, h); dpr = Math.min(devicePixelRatio || 1, slow > 1 ? 1.25 : 2); if (stage) stage.resize(w, h, dpr); refit(true); tape(); for (const k in tags) tags[k].w = 0; }
function frame(now) {
  requestAnimationFrame(frame); if (!visible || !stage) { last = now; return; } const raw = (now - last) / 1000, dt = Math.min(0.05, raw || 0.016); last = now;
  const busy = stepTweens(dt); let moving = false; if (goal && !grab) { moving = view.ease(goal, 1 - Math.exp(-dt * 5.5)); }
  if (fling) { flingV += fling * dt * 1000; fling *= Math.exp(-dt * 4.6); setV(flingV); if (Math.abs(fling) < 0.004) fling = 0; }
  idle += dt; if (!calm && !orbit && !grab && mode !== 'bench' && !shaking()) view.sway = Math.sin(idle * 0.5) * 0.045 * Math.min(1, idle / 3);
  view.update(); melt(); const alive = st.front > 0 || busy || moving || fling || stage.scrap && stage.scrap.some((k) => k.on) || dirty || !calm; if (!alive) return; dirty = false;
  stage.draw(st, dt); place();
  // If the phone can't keep up, draw fewer pixels before anything looks slow.
  if (!stage.flat && raw > 0.034 && raw < 0.5) { if (++slowN > 40 && slow < 2) { slow++; slowN = 0; size(); } } else slowN = Math.max(0, slowN - 2);
}
let slowN = 0; const shaking = () => stageEl.dataset.mood === 'bad' && tweens.has('hot');

// ---------- start: the drawing shows first, live 3D takes over when it is ready ----------
function use(s) { stage = s; s.setPath(path); s.onBounce = (k) => snd.drop(k); size(); }
const flatOnly = location.hash === '#flat' || /[?&]flat\b/.test(location.search);
function makeFlat() { const c = $('gl'); if (c.dataset.used) { const n = c.cloneNode(); c.replaceWith(n); delete n.dataset.used; } $('gl').dataset.used = '2d'; use(new Stage2D($('gl'), view)); stageEl.dataset.draw = 'flat'; }
async function make3D() {
  const { Stage3D } = await import('./stage3d.js'); const n = document.createElement('canvas'); n.id = 'gl'; n.setAttribute('aria-hidden', 'true');
  const s = new Stage3D(n, view); n.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('gl').dataset.used = 'gl'; makeFlat(); }); $('gl').replaceWith(n); use(s); stageEl.dataset.draw = '3d'; window.__bench = { stage: s, st, view, cuts, get job() { return job; } };
}
size(); makeFlat(); story(0); view.ease(goal, 1); requestAnimationFrame(frame);
if (!flatOnly) make3D().catch((e) => { console.warn('Live 3D is off here, using the drawing.', e && e.message); if ($('gl').dataset.used !== '2d') makeFlat(); });
new ResizeObserver(size).observe(stageEl); if (document.fonts) document.fonts.ready.then(size);
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; dirty = true; }).observe(stageEl);
const route = () => { if (location.hash === '#five') setMode('cuts'); if (location.hash === '#drag') setMode('bench'); }; addEventListener('hashchange', route); route();

// ---------- below the bench ----------
const NEXT = [
  { id: 'duct', d: 176, y: 0, t: 5.2, q: 'Same square inches, different duct', a: 'A 24x8 has the same area as a 16x12.', p: 'At 1,200 CFM it also has about 18% more friction. A 26x8 is the one that matches.', go: 'Interactive Ductulator, $1.99', url: 'https://jgriffithtech.com/ductulator' },
  { id: 'legend', d: 158, y: 26, t: 6.1, q: 'Redrawing the legend in Revu', a: 'Snip the legend once.', p: 'Every symbol lands in your Tool Chest as a stamp, with its name on it.', go: 'Legend to Tool Chest, from $2', url: 'https://jgriffithtech.com/legend-to-toolchest' },
  { id: 'clash', d: 184, y: 4, t: 5.7, q: 'A clash list that treats everything the same', a: 'Rate every clash before the meeting.', p: 'Your Forma clash list becomes an Excel report with every clash rated. The report is free.', go: 'Forma Clash Export, free', url: 'https://jgriffithtech.com/clash-export' },
  { id: 'rod', d: 150, y: 32, t: 6.6, q: 'Guessing at hanger rod size', a: 'See the load on each hanger.', p: 'Drag the loads along the beam and watch each side change, with the rod size that carries it.', go: 'Point Load Calculator, $1.99', url: 'https://jgriffithtech.com/point-load-calculator' },
  { id: 'hunt', d: 178, y: 2, t: 5.4, q: 'Found it in Navis, can\'t find it in Revit', a: 'Pick it, press Ctrl+Alt+E.', p: 'The Revit Element ID is on your clipboard. Paste it into Select by ID and hit Show.', go: 'JGT Element ID, free for 30 days', url: 'https://jgriffithtech.com/navisworks-tools' }
];
$('pond').innerHTML = NEXT.map((n) => `<button type="button" id="q-${n.id}" aria-pressed="false" style="--d:${n.d}px;--y:${n.y}px;--t:${n.t}s">${n.q}</button>`).join('');
$('pond').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return; const n = NEXT.find((x) => 'q-' + x.id === b.id);
  for (const x of $('pond').children) x.setAttribute('aria-pressed', x === b);
  const voted = store.get('votes') || []; if (!voted.includes(n.id)) { count('next-' + n.id); store.set('votes', [...voted, n.id]); }
  $('fix').innerHTML = `<div><p><b>${n.a}</b>${n.p}</p><a class="go" href="${n.url}">${n.go}</a></div>`; $('fix').querySelector('a').onclick = () => count('tool-' + n.id);
};
if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1)) document.documentElement.classList.add('is-ios');
const want = $('wantIos'); const wanted = () => { want.disabled = true; want.textContent = 'Counted. Thank you.'; }; if (store.get('ios')) wanted(); want.onclick = () => { count('want-iphone'); store.set('ios', 1); wanted(); };
for (const a of document.querySelectorAll('a[data-count]')) a.addEventListener('click', () => count(a.dataset.count));
