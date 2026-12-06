/* AI Jobs Explorer (jgriffithtech.com/ai-jobs)
   Data: Anthropic, "Labor market impacts of AI" (Massenkoff and McCrory, March 2026), CC-BY.
   One state object drives the field canvas, spotlight, game, compare bench and table. */
(() => {
'use strict';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MQ = window.matchMedia('(prefers-reduced-motion: reduce)');
let reduce = MQ.matches;
if (MQ.addEventListener) MQ.addEventListener('change', e => { reduce = e.matches; });

const C = { zero: '#7A8B6F', olive: '#5D7057', steel: '#52647C', low: '#6F84A3', mid: '#9DB0C9', high: '#D4A926', goldDark: '#8F6C05', peak: '#F0C646', stage: '#0B1222', card: '#131C30', ink: '#ffffff', muted: '#7d8ea8', soft: '#b0b8cc', navy: '#0F172A', slate: '#1E293B' };
const MAXV = 0.75;
// Ten-step exposure scale, cool to warm. One table drives dots, labels, cards and the legend.
const SCALE = [[0, '#7A8B6F', '0%'], [0.05, '#4B6A9B', 'under 5%'], [0.10, '#5B86C0', '5 to 10%'], [0.15, '#63A4D6', '10 to 15%'], [0.20, '#5EC3C9', '15 to 20%'], [0.30, '#7FD19B', '20 to 30%'], [0.40, '#C6D45A', '30 to 40%'], [0.50, '#E8C33A', '40 to 50%'], [0.60, '#F0A23B', '50 to 60%'], [Infinity, '#F27D52', '60% and up']];
const colorOf = v => { if (v === 0) return SCALE[0][1]; for (let i = 1; i < SCALE.length; i++) if (v < SCALE[i][0]) return SCALE[i][1]; return SCALE[SCALE.length - 1][1]; };
const pct = v => v === 0 ? '0%' : (v * 100).toFixed(1) + '%';
const pts = d => (d >= 0 ? '+' : '\u2212') + Math.abs(d * 100).toFixed(1) + ' pts';
const band = v => v === 0 ? 'Untouched so far' : v < 0.15 ? 'Light touch' : v < 0.3 ? 'Growing overlap' : v < 0.5 ? 'High overlap' : 'Front line';

const SHORT = { '11': 'Management', '13': 'Business & Finance', '15': 'Computer & Math', '17': 'Arch & Engineering', '19': 'Science', '21': 'Social Service', '23': 'Legal', '25': 'Education', '27': 'Arts & Media', '29': 'Health Practitioners', '31': 'Health Support', '33': 'Protective', '35': 'Food Service', '37': 'Grounds & Cleaning', '39': 'Personal Care', '41': 'Sales', '43': 'Office & Admin', '45': 'Farming', '47': 'Construction', '49': 'Install & Repair', '51': 'Production', '53': 'Transport' };

const ALIASES = {
  'hvac': ['49-9021'], 'ac tech': ['49-9021'], 'refrigeration': ['49-9021'], 'heating': ['49-9021'],
  'plumber': ['47-2152'], 'pipefitter': ['47-2152'], 'pipe fitter': ['47-2152'], 'steamfitter': ['47-2152'], 'pipe': ['47-2152', '47-2151'],
  'sheet metal': ['47-2211'], 'tin knocker': ['47-2211'], 'tinner': ['47-2211'], 'duct': ['47-2211'],
  'electrician': ['47-2111'], 'sparky': ['47-2111'], 'welder': ['51-4121'], 'fitter': ['51-2041', '47-2152'],
  'ironworker': ['47-2221'], 'iron worker': ['47-2221'], 'carpenter': ['47-2031'], 'laborer': ['47-2061'], 'mason': ['47-2021'],
  'foreman': ['47-1011'], 'superintendent': ['47-1011', '11-9021'], 'project manager': ['11-9021'], 'pm': ['11-9021'], 'construction manager': ['11-9021'],
  'estimator': ['13-1051'], 'bim': ['17-3013', '17-3011', '11-9021'], 'vdc': ['17-3013', '11-9021'], 'revit': ['17-3013', '17-3011'], 'cad': ['17-3013', '17-3011', '17-3012'],
  'drafter': ['17-3013', '17-3011', '17-3012'], 'detailer': ['17-3013', '17-3011'], 'engineer': ['17-2141', '17-2051', '17-2071'], 'architect': ['17-1011'],
  'inspector': ['47-4011'], 'teacher': ['25-2031', '25-2021', '25-1194', '25-2032'], 'cte': ['25-1194', '25-2032'], 'shop teacher': ['25-2032', '25-1194'],
  'instructor': ['25-1194', '25-3021'], 'professor': ['25-1032', '25-1194'], 'apprentice': ['47-3015', '47-3013'],
  'coder': ['15-1251', '15-1252'], 'programmer': ['15-1251'], 'developer': ['15-1252', '15-1254'], 'software': ['15-1252', '15-1251'], 'it': ['15-1232', '15-1244'],
  'nurse': ['29-1141', '29-2061'], 'rn': ['29-1141'], 'doctor': ['29-1216', '29-1215'], 'physician': ['29-1216', '29-1215'],
  'lawyer': ['23-1011'], 'attorney': ['23-1011'], 'paralegal': ['23-2011'], 'truck driver': ['53-3032'], 'trucker': ['53-3032'],
  'accountant': ['13-2011'], 'cpa': ['13-2011'], 'bookkeeper': ['43-3031'], 'realtor': ['41-9022'], 'mechanic': ['49-3023', '49-9041'],
  'cook': ['35-2014'], 'chef': ['35-1011'], 'customer service': ['43-4051'], 'call center': ['43-4051'], 'secretary': ['43-6014'], 'admin': ['43-6014', '43-9061'],
  'hr': ['13-1071', '11-3121'], 'marketing': ['13-1161', '11-2021'], 'data entry': ['43-9021'], 'data scientist': ['15-2051'], 'designer': ['27-1024', '27-1021'],
  'writer': ['27-3043', '27-3042'], 'police': ['33-3051'], 'cop': ['33-3051'], 'firefighter': ['33-2011'], 'pilot': ['53-2011'], 'farmer': ['11-9013']
};

const QUICK = [['47-2111', 'Electricians'], ['11-9021', 'Construction managers'], ['49-9021', 'HVAC mechanics'], ['25-1194', 'CTE teachers'], ['15-1251', 'Programmers'], ['43-4051', 'Customer service']];
const ROLES = [['47-2211', 'Sheet metal workers'], ['47-2111', 'Electricians'], ['51-4121', 'Welders'], ['17-3013', 'Mechanical drafters'], ['47-2152', 'Pipefitters'], ['49-9021', 'HVAC mechanics'], ['47-1011', 'Trade foremen'], ['13-1051', 'Cost estimators'], ['11-9021', 'Construction managers'], ['25-1194', 'CTE teachers']];
const MATCHUPS = [['47-2211', '15-1251'], ['47-2111', '11-9021'], ['17-3013', '25-1194'], ['49-9021', '43-4051']];
const DECK = ['49-9021', '11-9021', '17-3013', '25-1194', '43-4051'];
const LANDMARKS = [['47-2211', 'Sheet metal'], ['11-9021', 'Construction mgrs'], ['25-1194', 'CTE teachers'], ['15-1251', 'Programmers']];
const CAPTIONS = {
  spectrum: 'All 756 jobs, from 0% on the left to the highest score on the right. The block on the left is every job at exactly zero.',
  families: 'The same jobs grouped into 22 federal job families, highest average first.',
  divide: 'Hands-on and in-person work on one side, desk and knowledge work on the other.',
  guesses: 'Your guesses against the real numbers. Lines run from where you guessed to where the job actually sits.'
};

const S = { jobs: [], by: {}, fam: {}, meta: null, n: 0, lens: 'spectrum', sel: null, cmp: ['47-2211', '15-1251'], cmpOn: false, guesses: {}, blind: false, hover: null, labels: [], game: null };

/* ---------- helpers ---------- */
const rankText = j => {
  if (j.v === 0) return { big: (S.meta.zeroCount - 1) + '', small: 'other jobs also at 0%', line: 'tied at 0% with ' + (S.meta.zeroCount - 1) + ' other jobs' };
  const below = S.jobs.filter(o => o.v < j.v).length;
  const p = Math.round(below / S.n * 100);
  return { big: p + '%', small: 'of jobs score lower', line: 'higher than ' + p + '% of 756 jobs' };
};
const famOf = j => S.fam[j.f];
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    try { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } catch (e2) { return false; }
  }
}
const linkFor = code => 'https://jgriffithtech.com/ai-jobs#' + code;

/* ---------- search component ---------- */
function searchJobs(q) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const seen = new Set(), out = [];
  const push = j => { if (j && !seen.has(j.c)) { seen.add(j.c); out.push(j); } };
  if (q.length >= 2) Object.keys(ALIASES).forEach(k => { if (k === q || (k.startsWith(q) && q.length >= 3)) ALIASES[k].forEach(c => push(S.by[c])); });
  const toks = q.split(/\s+/);
  const scored = [];
  S.jobs.forEach(j => {
    const t = j.t.toLowerCase();
    if (j.c.startsWith(q) || toks.every(tk => t.includes(tk))) {
      const s = t.startsWith(q) ? 0 : new RegExp('\\b' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(t) ? 1 : 2;
      scored.push([s, j]);
    }
  });
  scored.sort((a, b) => a[0] - b[0] || a[1].t.length - b[1].t.length).forEach(x => push(x[1]));
  return out.slice(0, 8);
}
function mountSearch(root, onPick, hidePct) {
  const input = root.querySelector('input'), list = root.querySelector('.aj-results');
  let items = [], idx = -1;
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); idx = -1; };
  const paint = () => {
    const q = input.value;
    items = searchJobs(q);
    if (!q.trim()) { close(); return; }
    list.innerHTML = items.length ? items.map((j, i) => `<li role="option" id="${list.id}-${i}" aria-selected="${i === idx}" data-c="${esc(j.c)}"><span class="t">${esc(j.t)}</span><span class="f">${esc(famOf(j).name)}</span><span class="p" style="color:${colorOf(j.v)}">${hidePct() ? '?' : pct(j.v)}</span></li>`).join('')
      : '<li class="empty">No match yet. Try a shorter word, like "pipe", "teacher" or "nurse".</li>';
    list.hidden = false; input.setAttribute('aria-expanded', 'true');
    input.setAttribute('aria-activedescendant', idx >= 0 ? list.id + '-' + idx : '');
  };
  const pick = j => { if (!j) return; input.value = ''; close(); input.blur(); onPick(j); };
  input.addEventListener('input', () => { idx = 0; paint(); if (!items.length) idx = -1; });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); idx = Math.min(items.length - 1, idx + 1); paint(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); idx = Math.max(0, idx - 1); paint(); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(items[Math.max(0, idx)]); }
    else if (e.key === 'Escape') { close(); input.blur(); }
  });
  list.addEventListener('mousedown', e => { const li = e.target.closest('li[data-c]'); if (li) { e.preventDefault(); pick(S.by[li.dataset.c]); } });
  input.addEventListener('blur', () => setTimeout(close, 120));
  input.addEventListener('focus', () => { if (input.value.trim()) paint(); });
  return input;
}

/* ---------- field canvas ---------- */
const box = $('#aj-box'), cv = $('#aj-canvas'), ctx = cv.getContext('2d'), tip = $('#aj-tip');
let W = 0, H = 0, dots = [], anim = null, intro = 1, extras = { labels: [], ticks: [], marks: [] };

function layoutSpectrum(w, h) {
  const small = w < 640;
  const L = small ? 12 : 18, R = small ? 14 : 24, T = small ? 52 : 64, B = small ? 36 : 40;
  const ah = Math.max(120, h - T - B);
  const r = small ? Math.min(3.25, Math.max(2.65, w / 116)) : Math.min(4.75, Math.max(3.85, w / 170));
  const sp = r * 2 + (small ? 1.25 : 1.85);
  const rows = Math.max(10, Math.floor(ah / sp));
  const zeros = S.jobs.filter(j => j.v === 0).sort((a, b) => a.c.localeCompare(b.c));
  const wallRows = Math.min(rows, Math.max(12, Math.round(rows * (small ? 0.86 : 0.88))));
  const wallCols = Math.ceil(zeros.length / wallRows);
  const wallW = wallCols * sp;
  const gap = small ? 14 : 22;
  const x0 = L + wallW + gap, x1 = w - R;
  const xOf = v => x0 + (v / MAXV) * (x1 - x0);
  const maxCol = Math.max(1, Math.floor((x1 - x0 - r) / sp));
  const pos = {};
  zeros.forEach((j, i) => { pos[j.c] = [L + Math.floor(i / wallRows) * sp + r, h - B - r - (i % wallRows) * sp, r]; });
  const count = {};
  S.jobs.filter(j => j.v > 0).sort((a, b) => a.v - b.v).forEach(j => {
    let col = Math.min(maxCol, Math.max(0, Math.round((xOf(j.v) - x0) / sp)));
    while ((count[col] || 0) >= rows && col < maxCol) col++;
    const k = count[col] = (count[col] || 0) + 1;
    pos[j.c] = [x0 + col * sp + r, h - B - r - (k - 1) * sp, r];
  });
  const ticks = [];
  for (let t = 0.1; t <= 0.701; t += 0.1) ticks.push({ x: xOf(t), text: Math.round(t * 100) + '%' });
  const wallTop = h - B - Math.min(wallRows, zeros.length) * sp;
  const labels = [{ x: L + wallW / 2, y: Math.max(20, wallTop - 10), text: zeros.length + ' jobs at 0%', color: C.zero, weight: 800, size: small ? 11.5 : 13, align: 'center' }];
  const marks = [];
  const lm = LANDMARKS.filter((x, i) => !small || i !== 2);
  lm.forEach(([c, name], i) => {
    const p = pos[c]; if (!p) return;
    const j = S.by[c];
    const top = c === '47-2211' ? Math.max(16, wallTop - 26) : 0;
    marks.push({ c, x: p[0], y: p[1], name, val: pct(j.v), col: colorOf(j.v), level: i % 2, top });
  });
  const highCount = S.jobs.filter(j => j.v >= 0.3).length;
  return { pos, ticks, labels, marks, xOf, axisY: h - B, plotTop: T - 26, x0, wallX: L, wallW, wallTop, meanX: xOf(S.meta.mean), highX: xOf(0.3), highCount, rightX: x1, sp, r };
}
function packInto(list, x, y, aw, ah, cap, square, fixedSp) {
  const n = list.length;
  let sp, cols;
  if (square) {
    cols = Math.max(2, Math.min(n, Math.ceil(Math.sqrt(n * 1.15))));
    let rws = Math.ceil(n / cols);
    sp = fixedSp || Math.min(cap, aw / cols, ah / rws);
    while ((cols * sp > aw || rws * sp > ah) && sp > 3) { sp -= 0.25; }
    while (cols * sp > aw && cols > 1) { cols--; rws = Math.ceil(n / cols); }
    while (rws * sp > ah && sp > 2.8) { sp -= 0.25; }
  } else {
    sp = Math.min(cap, Math.sqrt(aw * ah / Math.max(1, n)) * 0.92);
    cols = Math.max(1, Math.floor(aw / sp));
    while (Math.ceil(n / cols) * sp > ah && sp > 3) { sp -= 0.3; cols = Math.max(1, Math.floor(aw / sp)); }
  }
  const usedW = Math.min(n, cols) * sp, usedH = Math.ceil(n / cols) * sp;
  const ox = x + (aw - usedW) / 2;
  const oy = square ? y + (ah - usedH) : y;
  const r = Math.max(1.7, sp * 0.39);
  const out = {};
  list.forEach((j, i) => { out[j.c] = [ox + (i % cols) * sp + sp / 2, oy + Math.floor(i / cols) * sp + sp / 2, r]; });
  return { out, h: usedH, w: usedW, oy };
}
function layoutFamilies(w, h) {
  const cols = w >= 700 ? 6 : w >= 480 ? 4 : 3, rows = Math.ceil(22 / cols);
  const L = 10, R = 10, T = 10, B = 8, gap = w < 520 ? 6 : 8;
  const cw = (w - L - R - gap * (cols - 1)) / cols;
  const ch = (h - T - B - gap * (rows - 1)) / rows;
  const fams = Object.values(S.fam).sort((a, b) => b.avg - a.avg);
  const labelH = w < 520 ? 34 : 38;
  const aw = cw - 14, ah = ch - labelH - 14;
  const cap = w < 520 ? 7.2 : 9.4;
  let baseSp = cap;
  fams.forEach(f => {
    const n = S.jobs.filter(j => j.f === f.code).length;
    const fc = Math.max(2, Math.min(n, Math.ceil(Math.sqrt(n * 1.15))));
    const fr = Math.ceil(n / fc);
    baseSp = Math.min(baseSp, aw / fc, ah / fr);
  });
  baseSp = Math.max(3.8, baseSp);
  const pos = {}, labels = [], cells = [];
  const fs = w < 520 ? 10.5 : 11.5;
  fams.forEach((f, i) => {
    const cx = L + (i % cols) * (cw + gap), cy = T + Math.floor(i / cols) * (ch + gap);
    const list = S.jobs.filter(j => j.f === f.code).sort((a, b) => b.v - a.v);
    const spUse = list.length <= 16 ? Math.min(cap, baseSp * 1.16) : baseSp;
    const pk = packInto(list, cx + 7, cy + 8, aw, ah, cap, true, spUse);
    Object.assign(pos, pk.out);
    cells.push({ x: cx, y: cy, w: cw, h: ch, accent: colorOf(f.avg) });
    const ly = cy + ch - labelH + 14;
    labels.push({ x: cx + cw / 2, y: ly, text: SHORT[f.code], color: C.soft, weight: 600, size: fs, align: 'center' });
    labels.push({ x: cx + cw / 2, y: ly + fs + 4, text: pct(f.avg), color: colorOf(f.avg), weight: 800, size: fs + 1, align: 'center' });
  });
  return { pos, ticks: [], labels, marks: [], cells };
}
function layoutDivide(w, h) {
  const side = w >= 520, pos = {}, labels = [];
  const groups = [['field', 'Hands-on and in-person'], ['desk', 'Desk and knowledge work']];
  groups.forEach(([zone, name], gi) => {
    const list = S.jobs.filter(j => S.fam[j.f].zone === zone).sort((a, b) => b.v - a.v);
    const avg = list.reduce((s, j) => s + j.v, 0) / list.length, z = list.filter(j => j.v === 0).length;
    const x = side ? 18 + gi * (w / 2) : 14;
    const y = side ? 58 : 52 + gi * (h / 2);
    const aw = side ? w / 2 - 36 : w - 28;
    const ah = side ? h - 74 : h / 2 - 66;
    Object.assign(pos, packInto(list, x, y, aw, ah, 14, false).out);
    labels.push({ x, y: y - 32, text: name, color: C.ink, weight: 800, size: w < 520 ? 13 : 15, align: 'left' });
    labels.push({ x, y: y - 13, text: list.length + ' jobs  ·  avg ' + pct(avg) + '  ·  ' + Math.round(z / list.length * 100) + '% at zero', color: gi ? C.high : C.zero, weight: 700, size: 12, align: 'left' });
  });
  const divider = side ? { x1: w / 2, y1: 18, x2: w / 2, y2: h - 18 } : { x1: 14, y1: h / 2 - 2, x2: w - 14, y2: h / 2 - 2 };
  return { pos, ticks: [], labels, marks: [], divider };
}
function computeLayout() {
  if (S.lens === 'families') return layoutFamilies(W, H);
  if (S.lens === 'divide') return layoutDivide(W, H);
  return layoutSpectrum(W, H);
}
let spec = null;
function applyLayout(animate) {
  spec = computeLayout();
  extras = spec;
  const now = performance.now();
  const order = dots.slice().sort((a, b) => spec.pos[a.j.c][0] - spec.pos[b.j.c][0]);
  order.forEach((d, i) => {
    const p = spec.pos[d.j.c];
    d.sx = d.x; d.sy = d.y; d.sr = d.r; d.tx = p[0]; d.ty = p[1]; d.tr = p[2];
    d.delay = (i / dots.length) * 220;
    if (!animate || reduce || d.x == null) { d.x = d.tx; d.y = d.ty; d.r = d.tr; d.sx = d.tx; d.sy = d.ty; d.sr = d.tr; }
  });
  if (animate && !reduce) { anim = { t0: now, dur: 620 }; loop(); } else draw();
}
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let raf = 0;
function loop() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(now => {
    let busy = false;
    if (anim) {
      dots.forEach(d => {
        const p = Math.min(1, Math.max(0, (now - anim.t0 - d.delay) / anim.dur));
        const e = ease(p);
        d.x = d.sx + (d.tx - d.sx) * e; d.y = d.sy + (d.ty - d.sy) * e; d.r = d.sr + (d.tr - d.sr) * e;
        if (p < 1) busy = true;
      });
      if (!busy) anim = null;
    }
    if (intro < 1) { intro = Math.min(1, intro + 0.045); busy = true; }
    draw();
    if (busy) loop();
  });
}
function resize() {
  const w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) return;
  const changed = w !== W || h !== H;
  W = w; H = h;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (changed) applyLayout(false); else draw();
}
function txt(t, x, y, o) {
  ctx.font = `${o.weight || 600} ${o.size || 12}px Inter, system-ui, sans-serif`;
  ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = C.stage; ctx.strokeText(t, x, y);
  ctx.fillStyle = o.color || C.ink; ctx.fillText(t, x, y);
}
function focusSet() {
  const s = new Set();
  if (S.lens === 'guesses') Object.keys(S.guesses).forEach(c => s.add(c));
  if (S.sel) s.add(S.sel);
  if (S.cmpOn) S.cmp.forEach(c => s.add(c));
  return s;
}
function draw() {
  if (!W) return;
  ctx.clearRect(0, 0, W, H);
  const settled = !anim;
  const ex = extras;
  const focus = focusSet(), dim = focus.size > 0;
  // family tiles backdrop
  if (settled && ex.cells && ex.cells.length) {
    ex.cells.forEach(cell => {
      roundRect(ctx, cell.x, cell.y, cell.w, cell.h, 8);
      ctx.fillStyle = 'rgba(30,41,59,0.28)'; ctx.fill();
      ctx.strokeStyle = 'rgba(82,100,124,0.24)'; ctx.lineWidth = 1; ctx.stroke();
    });
  }
  // divide hairline
  if (settled && ex.divider) {
    ctx.strokeStyle = 'rgba(82,100,124,0.34)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(ex.divider.x1, ex.divider.y1); ctx.lineTo(ex.divider.x2, ex.divider.y2); ctx.stroke();
  }
  // spectrum backdrop, grid, mean line and axis
  if (settled && ex.ticks && ex.ticks.length) {
    const small = W < 640;
    const pTop = ex.plotTop || 32;
    // subtle 30%+ high-exposure zone shading
    if (ex.highX && ex.rightX > ex.highX) {
      ctx.fillStyle = 'rgba(212,169,38,0.045)';
      ctx.fillRect(ex.highX, pTop, ex.rightX - ex.highX, ex.axisY - pTop);
      ctx.strokeStyle = 'rgba(212,169,38,0.22)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(ex.highX + 0.5, pTop); ctx.lineTo(ex.highX + 0.5, ex.axisY); ctx.stroke();
      ctx.setLineDash([]);
      txt(small ? '30%+ (' + ex.highCount + ')' : '30%+ HIGH OVERLAP  ·  ' + ex.highCount + ' JOBS', ex.rightX - 4, pTop + 12, { color: 'rgba(212,169,38,0.78)', size: small ? 10 : 10.5, weight: 700, align: 'right' });
    }
    // subtle 0% bedrock plinth tint and divider
    if (ex.wallW) {
      const divX = ex.x0 - (small ? 7 : 11);
      ctx.fillStyle = 'rgba(122,139,111,0.05)';
      ctx.fillRect(ex.wallX - 4, pTop, ex.wallW + 8, ex.axisY - pTop);
      ctx.strokeStyle = 'rgba(82,100,124,0.36)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(divX + 0.5, pTop); ctx.lineTo(divX + 0.5, ex.axisY + 6); ctx.stroke();
    }
    // vertical architectural gridlines
    const step = W < 520 ? 2 : 1;
    ex.ticks.forEach((t, i) => {
      ctx.strokeStyle = 'rgba(82,100,124,0.16)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(t.x + 0.5, pTop + 18); ctx.lineTo(t.x + 0.5, ex.axisY); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.moveTo(t.x + 0.5, ex.axisY); ctx.lineTo(t.x + 0.5, ex.axisY + 5); ctx.stroke();
      if (i % step === step - 1 || step === 1) txt(t.text, t.x, ex.axisY + 20, { color: C.muted, size: 11.5, weight: 600, align: 'center' });
    });
    // all-jobs mean reference line (7.7%)
    if (ex.meanX) {
      ctx.strokeStyle = 'rgba(157,176,201,0.38)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(ex.meanX + 0.5, pTop + 16); ctx.lineTo(ex.meanX + 0.5, ex.axisY); ctx.stroke();
      ctx.setLineDash([]);
      if (!dim) txt('avg ' + pct(S.meta.mean), ex.meanX, pTop + 11, { color: C.mid, size: small ? 10 : 11, weight: 700, align: 'center' });
    }
    // main baseline axis
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(ex.wallX - 4, ex.axisY + 0.5); ctx.lineTo(ex.rightX, ex.axisY + 0.5); ctx.stroke();
    txt('0%', ex.wallX + ex.wallW / 2, ex.axisY + 20, { color: C.zero, size: 12, weight: 800, align: 'center' });
  }
  // dots
  dots.forEach(d => {
    let a = 1;
    if (intro < 1) a = Math.max(0, Math.min(1, (intro * (W + 160) - d.x) / 160));
    if (dim && !focus.has(d.j.c)) a *= 0.2;
    if (a <= 0) return;
    ctx.globalAlpha = a; ctx.fillStyle = colorOf(d.j.v);
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.2832); ctx.fill();
    if (d.j.v >= 0.5 && d.r > 2.4) { ctx.strokeStyle = C.navy; ctx.lineWidth = 1.2; ctx.stroke(); }
  });
  ctx.globalAlpha = 1;
  if (!settled) return;
  ex.labels.forEach(l => txt(l.text, l.x, l.y, l));
  // landmarks (spectrum only, hidden while something is focused)
  if (ex.marks && ex.marks.length && !dim && intro >= 1) {
    const small = W < 640;
    const fsz = small ? 11 : 12;
    ex.marks.forEach(m => {
      const ly = m.top ? m.top : Math.max(36, colTop(m.x) - 18 - m.level * 18);
      ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(m.x, m.y - 5); ctx.lineTo(m.x, ly + 4); ctx.stroke();
      ctx.fillStyle = m.col;
      ctx.beginPath(); ctx.arc(m.x, m.y, small ? 3.5 : 4.6, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.font = `700 ${fsz}px Inter, system-ui, sans-serif`;
      const nw = ctx.measureText(m.name + ' ').width;
      const vw = ctx.measureText(m.val).width;
      const tw = nw + vw;
      const right = m.x + tw + 10 > W - 8;
      const lx = right ? Math.max(8, m.x - tw - 5) : m.x + 5;
      txt(m.name, lx, ly, { size: fsz, weight: 700, color: C.ink, align: 'left' });
      txt(m.val, lx + nw, ly, { size: fsz, weight: 800, color: m.col, align: 'left' });
    });
  }
  // guesses
  if (S.lens === 'guesses' && spec.xOf) {
    Object.entries(S.guesses).forEach(([c, g]) => {
      const d = dotBy[c]; if (!d) return;
      const gx = g === 0 ? spec.wallX + spec.wallW / 2 : spec.xOf(g);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(gx, d.y); ctx.lineTo(d.x, d.y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(gx, d.y - 6); ctx.lineTo(gx + 5, d.y); ctx.lineTo(gx, d.y + 6); ctx.lineTo(gx - 5, d.y); ctx.closePath(); ctx.fill();
    });
  }
  // compare arc
  if (S.cmpOn) {
    const a = dotBy[S.cmp[0]], b = dotBy[S.cmp[1]];
    if (a && b && a !== b) {
      const mx = (a.x + b.x) / 2, my = Math.max(24, Math.min(a.y, b.y) - 72);
      ctx.strokeStyle = C.high; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(mx, my, b.x, b.y); ctx.stroke();
      ring(a, '#fff'); ring(b, '#fff');
      txt((Math.abs(b.j.v - a.j.v) * 100).toFixed(1) + ' pts apart', mx, (my + Math.min(a.y, b.y)) / 2 - 4, { color: C.high, weight: 800, size: 13, align: 'center' });
    }
  }
  // selection
  if (S.sel && dotBy[S.sel]) {
    const d = dotBy[S.sel];
    ring(d, '#fff');
    const R = Math.max(10, d.r * 2.5);
    ctx.strokeStyle = C.high; ctx.lineWidth = 1.6;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(d.x + dx * (R + 3), d.y + dy * (R + 3)); ctx.lineTo(d.x + dx * (R + 10), d.y + dy * (R + 10)); ctx.stroke(); });
    const label = d.j.t.length > 32 ? d.j.t.slice(0, 30) + '...' : d.j.t;
    ctx.font = '700 12.5px Inter, system-ui, sans-serif';
    const nw = ctx.measureText(label + '  ').width;
    const vw = ctx.measureText(pct(d.j.v)).width;
    const tw = nw + vw + 16;
    let lx = d.x + R + 12, ly = d.y - R - 20;
    if (lx + tw > W - 8) lx = Math.max(8, d.x - R - 12 - tw);
    if (ly < 8) ly = d.y + R + 6;
    roundRect(ctx, lx, ly, tw, 24, 6);
    ctx.fillStyle = 'rgba(11,18,34,0.92)'; ctx.fill();
    ctx.strokeStyle = colorOf(d.j.v); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.font = '700 12.5px Inter, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = C.ink; ctx.fillText(label, lx + 8, ly + 12.5);
    ctx.font = '800 12.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = colorOf(d.j.v); ctx.fillText(pct(d.j.v), lx + 8 + nw, ly + 12.5);
    ctx.textBaseline = 'alphabetic';
  }
  if (S.hover && S.hover !== S.sel) ring(dotBy[S.hover], 'rgba(255,255,255,0.82)');
}
function ring(d, col) {
  if (!d) return;
  ctx.globalAlpha = 1; ctx.fillStyle = colorOf(d.j.v);
  ctx.beginPath(); ctx.arc(d.x, d.y, Math.max(d.r * 1.6, 4.5), 0, 6.2832); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(d.x, d.y, Math.max(10, d.r * 2.6), 0, 6.2832); ctx.stroke();
}
function colTop(x) {
  let top = H;
  dots.forEach(d => { if (Math.abs(d.x - x) < (spec.sp || 8) * 1.5 && d.y < top) top = d.y; });
  return top;
}
let dotBy = {};
function nearest(px, py, maxD) {
  let best = null, bd = maxD * maxD;
  dots.forEach(d => { const dx = d.x - px, dy = d.y - py, q = dx * dx + dy * dy; if (q < bd) { bd = q; best = d; } });
  return best;
}
function canvasEvents() {
  const at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const [x, y] = at(e), d = nearest(x, y, 14);
    const c = d ? d.j.c : null;
    if (c !== S.hover) { S.hover = c; draw(); }
    if (d) {
      const hide = S.blind && !(d.j.c in S.guesses) && d.j.c !== S.sel;
      tip.innerHTML = `${esc(d.j.t)}<br><b style="color:${d.j.v >= 0.3 ? '#8F6C05' : '#334155'}">${hide ? 'Guess first' : pct(d.j.v)}</b>`;
      tip.hidden = false;
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      tip.style.left = Math.min(W - tw - 6, Math.max(6, x + 14)) + 'px';
      tip.style.top = Math.max(6, y - th - 12) + 'px';
      cv.style.cursor = 'pointer';
    } else { tip.hidden = true; cv.style.cursor = 'crosshair'; }
  });
  cv.addEventListener('pointerleave', () => { tip.hidden = true; if (S.hover) { S.hover = null; draw(); } });
  cv.addEventListener('click', e => {
    const [x, y] = at(e), d = nearest(x, y, e.pointerType === 'touch' || matchMedia('(pointer:coarse)').matches ? 28 : 16);
    if (d) select(d.j.c); else if (S.sel) select(null);
  });
}

/* ---------- lens ---------- */
function setLens(l) {
  S.lens = l; S.hover = null; tip.hidden = true;
  document.querySelectorAll('.aj-lens').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lens === l)));
  $('#aj-caption').textContent = CAPTIONS[l] + (l === 'guesses' && !Object.keys(S.guesses).length ? ' Nothing yet: play the five-job game below, or turn on "Guess before I see it".' : '');
  box.classList.remove('l-families', 'l-divide');
  if (l === 'families' || l === 'divide') box.classList.add('l-' + l);
  const w = box.clientWidth, h = box.clientHeight;
  if (w !== W || h !== H) { W = w; H = h; const dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  applyLayout(true);
}

/* ---------- selection and spotlight ---------- */
const spot = $('#aj-spot');
function select(code, opts) {
  opts = opts || {};
  S.sel = code && S.by[code] ? code : null;
  if (S.sel) {
    history.replaceState(null, '', '#' + S.sel);
    const j = S.by[S.sel];
    document.title = (S.blind && !(S.sel in S.guesses) ? j.t : j.t + ' (' + pct(j.v) + ' AI exposure)') + ' | JGriffith Tech';
  } else {
    history.replaceState(null, '', location.pathname + location.search);
    document.title = 'Which Jobs Is AI Actually Touching? 756 US Jobs Explorer | JGriffith Tech';
  }
  renderSpot();
  draw();
  if (opts.scroll) $('#aj-top').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}
function renderSpot() {
  if (!S.sel) { spot.innerHTML = emptySpot(); return; }
  const j = S.by[S.sel];
  if (S.blind && !(j.c in S.guesses)) { spot.innerHTML = guessSpot(j); wireGuess(j); return; }
  spot.innerHTML = fullSpot(j);
  wireSpot(j);
}
function emptySpot() {
  const m = S.meta;
  return `<div class="aj-empty"><h2>Find your job</h2><p>Search above, tap a quick pick, or touch any dot. Each one is a US occupation.</p></div>
  <div class="aj-big3"><div><b>${m.count}</b><span>occupations scored</span></div><div><b>${Math.round(m.zeroCount / m.count * 100)}%</b><span>sit at exactly 0%</span></div><div><b>${pct(m.mean)}</b><span>average score</span></div><div><b>${S.jobs.filter(j => j.v >= 0.5).length}</b><span>jobs at 50% or more</span></div></div>
  <p class="aj-caveat">Scores show how much of a job's work already appears in real AI use. Not a layoff forecast. <a href="#aj-method">How it works</a></p>`;
}
function head(j) {
  return `<div class="aj-spot-top"><div><span class="aj-badge">${esc(famOf(j).name)}</span><span class="aj-soc">SOC ${esc(j.c)}</span><h2>${esc(j.t)}</h2></div><button class="aj-x" type="button" aria-label="Close" data-close>&times;</button></div>`;
}
function guessSpot(j) {
  return head(j) + `<div class="aj-guess"><p>What share of this job's work do people already hand to AI? Make your call, then see the real number.</p>
  <div class="aj-range"><input type="range" min="0" max="75" step="1" value="20" id="aj-sg" aria-label="Your guess in percent"><output for="aj-sg" id="aj-sgo">20%</output></div>
  <button class="btn btn-primary" type="button" id="aj-sglock" style="color:var(--dark);justify-content:center">Lock in my guess</button>
  <p class="aj-caveat">Guess mode is on. Turn it off next to the search box to see scores right away.</p></div>`;
}
function wireGuess(j) {
  const r = $('#aj-sg'), o = $('#aj-sgo');
  r.addEventListener('input', () => { o.textContent = r.value + '%'; });
  $('#aj-sglock').addEventListener('click', () => { S.guesses[j.c] = r.value / 100; select(j.c); });
  spot.querySelector('[data-close]').addEventListener('click', () => select(null));
}
function nearby(j) {
  const same = S.jobs.filter(o => o.f === j.f && o.c !== j.c).sort((a, b) => Math.abs(a.v - j.v) - Math.abs(b.v - j.v));
  const higher = S.jobs.filter(o => o.f === j.f && o.v > j.v).sort((a, b) => a.v - b.v)[0];
  const pickSame = higher || same[0];
  const seed = parseInt(j.c.replace('-', ''), 10);
  const others = S.jobs.filter(o => o.f !== j.f && Math.abs(o.v - j.v) <= Math.max(0.01, j.v * 0.06)).sort((a, b) => ((parseInt(a.c.replace('-', ''), 10) * 7919 + seed) % 997) - ((parseInt(b.c.replace('-', ''), 10) * 7919 + seed) % 997));
  const out = [pickSame], fams = new Set([j.f]);
  for (const o of others) { if (out.length >= 3) break; if (!fams.has(o.f)) { out.push(o); fams.add(o.f); } }
  return out.filter(Boolean);
}
function fullSpot(j) {
  const f = famOf(j), rk = rankText(j), m = S.meta;
  const L = v => Math.min(100, v / MAXV * 100);
  const g = S.guesses[j.c];
  const guessLine = g != null ? `<p class="aj-caveat" style="color:var(--text-secondary)">Your guess: <b class="aj-num">${pct(g)}</b>. ${Math.abs(g - j.v) < 0.03 ? 'Right on.' : 'Off by <b class="aj-num">' + (Math.abs(g - j.v) * 100).toFixed(1) + ' pts</b>.'}</p>` : '';
  return head(j) + `
  <div class="aj-score"><span class="big" style="color:${colorOf(j.v)}">${pct(j.v)}</span><span class="aj-band" style="color:${colorOf(j.v)}">${band(j.v)}</span></div>
  <p class="aj-caveat">Share of this job's tasks showing real AI use at work. Not a layoff forecast. <a href="#aj-method">How it works</a></p>
  ${guessLine}
  <div><div class="aj-ruler" aria-hidden="true"><div class="track"></div><div class="tick" style="left:${L(m.mean)}%"></div><div class="tick" style="left:${L(f.avg)}%;background:var(--sage-light);opacity:0.9"></div><div class="pin" style="left:${L(j.v)}%;border-color:${colorOf(j.v)}"></div><span class="lbl l">0%</span><span class="lbl r">75%</span></div>
  <p class="aj-caveat" style="margin:0">White tick: all jobs average ${pct(m.mean)}. Green tick: ${esc(SHORT[j.f])} average ${pct(f.avg)}.</p></div>
  <div class="aj-stats"><div><b>${rk.big}</b><span>${rk.small}</span></div><div><b>${pts(j.v - f.avg)}</b><span>vs ${esc(SHORT[j.f])} average</span></div><div><b>${pts(j.v - m.mean)}</b><span>vs all 756 jobs</span></div></div>
  <div class="aj-near"><h3>Jump to a job nearby</h3><div class="aj-chips">${nearby(j).map(o => `<button class="aj-chip" type="button" data-go="${esc(o.c)}">${esc(o.t.length > 30 ? o.t.slice(0, 28) + '...' : o.t)}<b style="color:${colorOf(o.v)}">${pct(o.v)}</b></button>`).join('')}</div></div>
  <div class="aj-actions"><button class="btn btn-primary" type="button" data-act="card">Download share card</button><button class="aj-act" type="button" data-act="cmp">Compare</button><button class="aj-act" type="button" data-act="link">Copy link</button><button class="aj-act" type="button" data-act="post">Copy post</button></div>
  <p class="aj-toast" id="aj-toast" role="status"></p>`;
}
function wireSpot(j) {
  spot.querySelector('[data-close]').addEventListener('click', () => select(null));
  spot.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => select(b.dataset.go)));
  const toast = t => { const el = $('#aj-toast'); if (el) { el.textContent = t; setTimeout(() => { if (el.textContent === t) el.textContent = ''; }, 2600); } };
  spot.querySelector('[data-act=card]').addEventListener('click', () => shareCard(j).then(t => toast(t)));
  spot.querySelector('[data-act=cmp]').addEventListener('click', () => { setCompare(0, j.c); $('#aj-compare').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  spot.querySelector('[data-act=link]').addEventListener('click', async () => toast(await copyText(linkFor(j.c)) ? 'Link copied.' : linkFor(j.c)));
  spot.querySelector('[data-act=post]').addEventListener('click', async () => {
    const rk = rankText(j);
    const t = `${j.t}: ${pct(j.v)} of the work already shows real AI use, ${rk.line}, per Anthropic's March 2026 data. Exposure is not job loss, but it shows where the change is landing first. Where does your job sit? ${linkFor(j.c)}`;
    toast(await copyText(t) ? 'Post text copied. Paste it into LinkedIn.' : t);
  });
}

/* ---------- share images ---------- */
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function wrap(c, text, maxW, maxLines) {
  const words = text.split(' '), lines = []; let cur = '';
  words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, '') + '...'; }
  return lines;
}
function cardBase(accent) {
  const k = document.createElement('canvas'); k.width = 1200; k.height = 630;
  const c = k.getContext('2d');
  // Navy outer canvas + subtle architectural drafting grid
  c.fillStyle = C.navy; c.fillRect(0, 0, 1200, 630);
  c.strokeStyle = 'rgba(82,100,124,0.11)'; c.lineWidth = 1;
  for (let gx = 40; gx < 1200; gx += 40) { c.beginPath(); c.moveTo(gx + 0.5, 0); c.lineTo(gx + 0.5, 630); c.stroke(); }
  for (let gy = 40; gy < 630; gy += 40) { c.beginPath(); c.moveTo(0, gy + 0.5); c.lineTo(1200, gy + 0.5); c.stroke(); }
  // Main architectural plate
  roundRect(c, 28, 28, 1144, 574, 18);
  c.fillStyle = C.card; c.fill();
  c.save();
  roundRect(c, 28, 28, 1144, 574, 18); c.clip();
  // Crisp top accent bar
  c.fillStyle = accent; c.fillRect(28, 28, 1144, 8);
  // Dedicated recessed footer band
  c.fillStyle = C.stage; c.fillRect(28, 536, 1144, 66);
  c.strokeStyle = 'rgba(82,100,124,0.36)'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(28, 536.5); c.lineTo(1172, 536.5); c.stroke();
  c.restore();
  // Crisp Steel border around plate
  roundRect(c, 28, 28, 1144, 574, 18);
  c.strokeStyle = 'rgba(82,100,124,0.48)'; c.lineWidth = 1.5; c.stroke();
  const F = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
  c.textBaseline = 'alphabetic';
  c.font = F(500, 16.5); c.fillStyle = C.muted; c.textAlign = 'left';
  c.fillText('Source: Anthropic (Massenkoff & McCrory, Mar 2026)  |  Real AI use in work tasks, not layoffs.', 64, 575);
  c.textAlign = 'right'; c.font = F(800, 20); c.fillStyle = C.high;
  c.fillText('jgriffithtech.com/ai-jobs', 1136, 575);
  c.textAlign = 'left';
  return { k, c, F };
}
function histo(c, x, y, w, h, hiV) {
  const bins = 50, counts = new Array(bins).fill(0);
  S.jobs.forEach(j => { if (j.v > 0) counts[Math.min(bins - 1, Math.floor(j.v / MAXV * bins))]++; });
  const zw = 72, gap = 14, bw = (w - zw - gap) / bins, mx = Math.max(...counts);
  const hb = hiV == null ? -1 : hiV === 0 ? -2 : Math.min(bins - 1, Math.floor(hiV / MAXV * bins));
  // 0% Sage monolith bar
  roundRect(c, x, y, zw, h, 4);
  c.fillStyle = hb === -2 ? C.zero : 'rgba(122,139,111,0.42)'; c.fill();
  if (hb === -2) { c.strokeStyle = C.ink; c.lineWidth = 2; c.stroke(); }
  // 50 exposure-colored spectrum bars
  counts.forEach((n, i) => {
    const bh = n ? Math.max(4, Math.sqrt(n / mx) * h) : 0;
    if (!bh) return;
    const binV = (i + 0.5) / bins * MAXV;
    c.save();
    c.globalAlpha = i === hb ? 1 : 0.34;
    c.fillStyle = colorOf(binV);
    c.fillRect(x + zw + gap + i * bw, y + h - bh, Math.max(2, bw - 3), bh);
    c.restore();
    if (i === hb) {
      c.strokeStyle = C.ink; c.lineWidth = 1.5;
      c.strokeRect(x + zw + gap + i * bw, y + h - bh, Math.max(2, bw - 3), bh);
    }
  });
  return v => v === 0 ? x + zw / 2 : x + zw + gap + (v / MAXV) * (w - zw - gap);
}
async function saveCanvas(k, name, text) {
  const blob = await new Promise(r => k.toBlob(r, 'image/png'));
  if (!blob) return 'Could not make the image in this browser.';
  try {
    const file = new File([blob], name, { type: 'image/png' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return 'Shared.'; }
  } catch (e) { if (e && e.name === 'AbortError') return ''; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'Card downloaded. Post it with your link.';
}
async function shareCard(j) {
  try { await document.fonts.ready; } catch (e) { }
  const accent = colorOf(j.v);
  const { k, c, F } = cardBase(accent);
  const f = famOf(j), rk = rankText(j), g = S.guesses[j.c], m = S.meta;
  // Top kicker pill + SOC/family tag
  const kickText = 'OBSERVED AI TASK EXPOSURE';
  c.font = F(800, 14);
  const kw = c.measureText(kickText).width + 24;
  roundRect(c, 64, 58, kw, 30, 6);
  c.fillStyle = 'rgba(212,169,38,0.12)'; c.fill();
  c.strokeStyle = accent; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = accent; c.fillText(kickText, 76, 78);
  c.textAlign = 'right'; c.font = F(700, 18); c.fillStyle = C.soft;
  c.fillText('SOC ' + j.c + '  ·  ' + f.name, 1136, 79);
  c.textAlign = 'left';
  // Occupation title
  c.font = F(900, 46); c.fillStyle = C.ink;
  const lines = wrap(c, j.t, 1068, 2);
  const titleY = lines.length === 1 ? 148 : 136;
  lines.forEach((l, i) => c.fillText(l, 64, titleY + i * 52));
  // Subtle divider beneath title
  const divY = lines.length === 1 ? 174 : 206;
  c.strokeStyle = 'rgba(82,100,124,0.28)'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(64, divY + 0.5); c.lineTo(1136, divY + 0.5); c.stroke();
  // Hero score + structured right-side context
  const scoreY = divY + 132;
  c.font = F(900, 134); c.fillStyle = accent;
  const scoreStr = pct(j.v);
  c.fillText(scoreStr, 58, scoreY);
  const sw = c.measureText(scoreStr).width;
  const rx = Math.max(320, 94 + sw);
  // Band pill
  const bText = band(j.v).toUpperCase();
  c.font = F(800, 15);
  const bw = c.measureText(bText).width + 24;
  roundRect(c, rx, scoreY - 102, bw, 32, 6);
  c.fillStyle = C.stage; c.fill();
  c.strokeStyle = accent; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = accent; c.fillText(bText, rx + 12, scoreY - 81);
  // Primary rank line
  c.font = F(700, 25); c.fillStyle = C.ink;
  const rankCap = rk.line.charAt(0).toUpperCase() + rk.line.slice(1);
  c.fillText(rankCap, rx, scoreY - 36);
  // Family & all-jobs averages
  c.font = F(600, 19); c.fillStyle = C.mid;
  c.fillText(SHORT[j.f] + ' avg: ' + pct(f.avg) + '   |   All 756 jobs avg: ' + pct(m.mean), rx, scoreY - 2);
  // Optional blind guess delta badge
  if (g != null) {
    const gTxt = 'My guess: ' + pct(g) + '  (' + (Math.abs(g - j.v) < 0.03 ? 'spot on' : 'off by ' + (Math.abs(g - j.v) * 100).toFixed(1) + ' pts') + ')';
    c.font = F(700, 17);
    const gw = c.measureText(gTxt).width + 22;
    roundRect(c, rx, scoreY + 14, gw, 30, 6);
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = C.ink; c.fillText(gTxt, rx + 11, scoreY + 34);
  }
  // Bottom recessed 756-job spectrum panel
  const boxY = 392, boxH = 122;
  roundRect(c, 64, boxY, 1072, boxH, 12);
  c.fillStyle = C.stage; c.fill();
  c.strokeStyle = 'rgba(82,100,124,0.34)'; c.lineWidth = 1; c.stroke();
  const hx = 86, hy = boxY + 28, hw = 1028, hh = 56;
  const xOf = histo(c, hx, hy, hw, hh, j.v);
  // Average tick (7.7%)
  const mx = xOf(m.mean);
  c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.5; c.setLineDash([3, 3]);
  c.beginPath(); c.moveTo(mx, hy - 8); c.lineTo(mx, hy + hh); c.stroke(); c.setLineDash([]);
  c.font = F(600, 13); c.fillStyle = C.soft; c.textAlign = 'center';
  c.fillText('avg ' + pct(m.mean), mx, hy - 12);
  // Highlighted job locator pin
  const px = xOf(j.v);
  c.strokeStyle = C.ink; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(px, hy - 10); c.lineTo(px, hy + hh); c.stroke();
  c.fillStyle = accent; c.beginPath(); c.arc(px, hy - 10, 7, 0, 6.2832); c.fill();
  c.strokeStyle = C.ink; c.lineWidth = 2.5; c.stroke();
  // Axis ticks along bottom of recessed box
  c.font = F(700, 13); c.fillStyle = C.zero; c.textAlign = 'center';
  c.fillText('0% (411 jobs)', hx + 36, boxY + boxH - 14);
  [0.15, 0.30, 0.50, 0.75].forEach(tv => {
    c.fillStyle = tv >= 0.3 ? C.high : C.muted;
    c.fillText(Math.round(tv * 100) + '%', xOf(tv), boxY + boxH - 14);
  });
  c.textAlign = 'right'; c.font = F(600, 13); c.fillStyle = C.muted;
  c.fillText('All 756 US occupations', hx + hw, hy - 10);
  c.textAlign = 'left';
  return saveCanvas(k, 'ai-exposure-' + j.c + '.png', j.t + ': ' + pct(j.v) + ' observed AI exposure. ' + linkFor(j.c));
}
async function scoreCard() {
  try { await document.fonts.ready; } catch (e) { }
  const G = S.game, total = G.rows.reduce((s, r) => s + r.p, 0);
  const { k, c, F } = cardBase(C.high);
  // Top kicker pill
  const kickText = '5-JOB REALITY CHECK';
  c.font = F(800, 14);
  const kw = c.measureText(kickText).width + 24;
  roundRect(c, 64, 58, kw, 30, 6);
  c.fillStyle = 'rgba(212,169,38,0.14)'; c.fill();
  c.strokeStyle = C.high; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = C.high; c.fillText(kickText, 76, 78);
  c.textAlign = 'right'; c.font = F(600, 18); c.fillStyle = C.soft;
  c.fillText('How close were my guesses on AI job exposure?', 1136, 79);
  c.textAlign = 'left';
  // Left editorial scoreboard
  c.font = F(900, 136); c.fillStyle = C.high;
  c.fillText(total + '', 58, 248);
  const tw = c.measureText(total + '').width;
  c.font = F(700, 40); c.fillStyle = C.muted;
  c.fillText('/ 100', 74 + tw, 244);
  // Rank pill
  const rText = badge(total).toUpperCase();
  c.font = F(800, 17);
  const rw = c.measureText(rText).width + 28;
  roundRect(c, 64, 274, rw, 38, 8);
  c.fillStyle = C.stage; c.fill();
  c.strokeStyle = C.high; c.lineWidth = 1.8; c.stroke();
  c.fillStyle = C.ink; c.fillText(rText, 78, 299);
  // Summary text
  c.font = F(500, 19); c.fillStyle = C.soft;
  wrap(c, 'Guessed five US occupations before seeing Anthropic\'s observed AI task data.', 360, 3).forEach((l, i) => c.fillText(l, 64, 356 + i * 28));
  // Legend inside left column
  c.fillStyle = C.high; roundRect(c, 64, 464, 22, 10, 3); c.fill();
  c.font = F(600, 15); c.fillStyle = C.muted; c.fillText('Real score', 96, 474);
  c.fillStyle = C.ink;
  c.beginPath(); c.moveTo(210, 461); c.lineTo(217, 469); c.lineTo(210, 477); c.lineTo(203, 469); c.closePath(); c.fill();
  c.fillStyle = C.muted; c.fillText('My guess', 228, 474);
  // Right recessed 5-row comparison ledger
  const px = 456, py = 116, pw = 680, ph = 394;
  roundRect(c, px, py, pw, ph, 14);
  c.fillStyle = C.stage; c.fill();
  c.strokeStyle = 'rgba(82,100,124,0.36)'; c.lineWidth = 1; c.stroke();
  c.font = F(700, 12.5); c.fillStyle = C.muted;
  c.fillText('OCCUPATION', px + 24, py + 32);
  c.textAlign = 'right'; c.fillText('GUESS  /  ACTUAL', px + pw - 24, py + 32); c.textAlign = 'left';
  G.rows.forEach((r, i) => {
    const ry = py + 62 + i * 65, j = S.by[r.c];
    const name = j.t.length > 34 ? j.t.slice(0, 32) + '...' : j.t;
    c.font = F(700, 18.5); c.fillStyle = C.ink; c.fillText(name, px + 24, ry + 14);
    c.textAlign = 'right';
    c.font = F(700, 17); c.fillStyle = colorOf(j.v);
    const actStr = pct(j.v);
    c.fillText(actStr, px + pw - 24, ry + 14);
    const aw = c.measureText(actStr).width;
    c.font = F(500, 16); c.fillStyle = C.muted;
    c.fillText(pct(r.g) + '  ->  ', px + pw - 24 - aw, ry + 14);
    c.textAlign = 'left';
    // Bar track
    const bx = px + 24, bw = pw - 48, by = ry + 26, bh = 12;
    roundRect(c, bx, by, bw, bh, 4);
    c.fillStyle = 'rgba(82,100,124,0.22)'; c.fill();
    const realW = Math.max(4, j.v / MAXV * bw);
    roundRect(c, bx, by, realW, bh, 4);
    c.fillStyle = colorOf(j.v); c.fill();
    // Gap dashed connector between guess and real
    const gx = bx + r.g / MAXV * bw, rx2 = bx + j.v / MAXV * bw;
    if (Math.abs(gx - rx2) > 4) {
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.5; c.setLineDash([3, 3]);
      c.beginPath(); c.moveTo(gx, by + bh / 2); c.lineTo(rx2, by + bh / 2); c.stroke(); c.setLineDash([]);
    }
    // White diamond marker for guess
    c.fillStyle = C.ink;
    c.beginPath(); c.moveTo(gx, by - 4); c.lineTo(gx + 8, by + bh / 2); c.lineTo(gx, by + bh + 4); c.lineTo(gx - 8, by + bh / 2); c.closePath(); c.fill();
    c.strokeStyle = C.stage; c.lineWidth = 1.5; c.stroke();
  });
  return saveCanvas(k, 'ai-gut-check-' + total + '.png', 'I scored ' + total + '/100 guessing AI exposure by job. https://jgriffithtech.com/ai-jobs');
}

/* ---------- game ---------- */
const badge = t => t >= 80 ? 'Field realist' : t >= 60 ? 'Sharp eye' : 'Caught by the hype';
function newGame(random) {
  let deck = DECK.slice();
  if (random) {
    const bands = [[0, 0], [0.0001, 0.15], [0.15, 0.3], [0.3, 0.5], [0.5, 1]];
    deck = bands.map(([a, b]) => { const p = S.jobs.filter(j => (a === 0 && b === 0) ? j.v === 0 : j.v >= a && j.v < b); return p[Math.floor(Math.random() * p.length)].c; });
    for (let i = deck.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [deck[i], deck[k]] = [deck[k], deck[i]]; }
  }
  S.game = { deck, i: 0, phase: 'guess', rows: [], g: 20 };
  renderGame();
}
function renderGame() {
  const G = S.game, el = $('#aj-game');
  const dotsHtml = `<div class="aj-dots" aria-hidden="true">${G.deck.map((c, i) => `<i class="${i < G.rows.length ? 'done' : i === G.i && G.phase !== 'done' ? 'on' : ''}"></i>`).join('')}</div>`;
  if (G.phase === 'done') {
    const total = G.rows.reduce((s, r) => s + r.p, 0);
    el.innerHTML = dotsHtml + `<p class="aj-round">Final score</p><div class="aj-final"><b>${total}</b><span>/ 100 &nbsp; ${badge(total)}</span></div>
      <p style="color:var(--text-secondary);margin:0">${total >= 80 ? 'You read the field well.' : 'Most people overrate how much AI touches hands-on work and underrate how far it already reaches into desk jobs.'} Your guesses now show on the field in the My guesses view.</p>
      <div class="aj-btns"><button class="btn btn-primary" type="button" id="aj-gcard">Download score card</button><button class="aj-act" type="button" id="aj-gagain" style="padding:10px 16px">Play 5 new jobs</button><button class="aj-act" type="button" id="aj-gsee" style="padding:10px 16px">See my guesses</button></div><p class="aj-toast" id="aj-gtoast" role="status"></p>`;
    $('#aj-gcard').addEventListener('click', () => scoreCard().then(t => { $('#aj-gtoast').textContent = t; }));
    $('#aj-gagain').addEventListener('click', () => newGame(true));
    $('#aj-gsee').addEventListener('click', () => { setLens('guesses'); $('#aj-top').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  } else {
    const j = S.by[G.deck[G.i]];
    const rev = G.phase === 'reveal', row = G.rows[G.rows.length - 1];
    el.innerHTML = dotsHtml + `<p class="aj-round">Round ${G.i + 1} of 5 &middot; ${esc(famOf(j).name)}</p><h3>${esc(j.t)}</h3>
      <div class="aj-guess" style="margin-top:12px"><p>What share of this job's work do people already hand to AI?</p>
      <div class="aj-range"><input type="range" min="0" max="75" step="1" value="${G.g}" id="aj-gr" aria-label="Your guess in percent" ${rev ? 'disabled' : ''}><output for="aj-gr" id="aj-gro">${G.g}%</output></div>
      ${rev ? `<div class="aj-reveal"><div class="row"><span>Your guess</span><span class="bar"><span style="width:${row.g / MAXV * 100}%;background:#fff"></span></span><b class="aj-num">${pct(row.g)}</b></div>
      <div class="row"><span>Actual</span><span class="bar"><span class="aj-grow" style="width:${reduce ? Math.max(1, j.v / MAXV * 100) : 0}%;background:${colorOf(j.v)}" data-w="${Math.max(1, j.v / MAXV * 100)}"></span></span><b class="aj-num" style="color:${colorOf(j.v)}">${pct(j.v)}</b></div>
      <p class="aj-verdict">${Math.abs(row.g - j.v) < 0.03 ? 'Right on.' : 'Off by ' + (Math.abs(row.g - j.v) * 100).toFixed(1) + ' pts.'} +${row.p} points</p></div>
      <div class="aj-btns"><button class="btn btn-primary" type="button" id="aj-gnext">${G.i === 4 ? 'See my score' : 'Next job'}</button></div>`
        : `<div class="aj-btns"><button class="btn btn-primary" type="button" id="aj-glock">Lock in guess</button></div>`}</div>`;
    const r = $('#aj-gr');
    if (!rev) {
      r.addEventListener('input', () => { G.g = +r.value; $('#aj-gro').textContent = r.value + '%'; });
      $('#aj-glock').addEventListener('click', () => {
        const g = G.g / 100, d = Math.abs(G.g - j.v * 100);
        G.rows.push({ c: j.c, g, p: Math.max(0, Math.round(20 - d * 0.6)) });
        S.guesses[j.c] = g; G.phase = 'reveal'; renderGame(); renderTally();
        if (S.lens === 'guesses') { setLens('guesses'); }
      });
    } else {
      const grow = el.querySelector('.aj-grow');
      if (grow && !reduce) requestAnimationFrame(() => requestAnimationFrame(() => { grow.style.transition = 'width .5s cubic-bezier(.2,.8,.2,1)'; grow.style.width = grow.dataset.w + '%'; }));
      $('#aj-gnext').addEventListener('click', () => { if (G.i === 4) G.phase = 'done'; else { G.i++; G.phase = 'guess'; G.g = 20; } renderGame(); });
    }
  }
}
function renderTally() {
  const G = S.game, el = $('#aj-tally');
  if (!G.rows.length) { el.innerHTML = `<p class="aj-round">Your answers</p><p style="color:var(--text-secondary);margin:0;line-height:1.6">Each guess lands here and on the field above (the My guesses view). Score up to 20 points a round for getting close.</p>`; return; }
  const total = G.rows.reduce((s, r) => s + r.p, 0);
  el.innerHTML = `<p class="aj-round">Your answers &middot; ${total} points so far</p><div class="aj-tally"><div class="row h"><span>Job</span><span>Guess</span><span>Actual</span><span>Pts</span></div>
  ${G.rows.map(r => { const j = S.by[r.c]; return `<div class="row"><button type="button" data-go="${esc(r.c)}">${esc(j.t)}</button><span>${pct(r.g)}</span><span style="color:${colorOf(j.v)}">${pct(j.v)}</span><span>${r.p}</span></div>`; }).join('')}</div>`;
  el.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => select(b.dataset.go, { scroll: true })));
}

/* ---------- compare ---------- */
function slotHtml(i) {
  return `<div class="aj-slot"><div class="aj-search" id="aj-cs${i}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" autocomplete="off" placeholder="Change job ${i ? 'B' : 'A'}" aria-label="Choose job ${i ? 'B' : 'A'}"><ul class="aj-results" id="aj-cs${i}-list" role="listbox" hidden></ul></div><div id="aj-cv${i}"></div></div>`;
}
function setCompare(i, code) { S.cmp[i] = code; S.cmpOn = true; renderCompare(); draw(); }
function renderCompare() {
  [0, 1].forEach(i => {
    const j = S.by[S.cmp[i]];
    $('#aj-cv' + i).innerHTML = `<span class="big" style="color:${colorOf(j.v)}">${pct(j.v)}</span><h3>${esc(j.t)}</h3><span class="fam">${esc(famOf(j).name)} &middot; ${band(j.v)}</span><button class="aj-chip" type="button" data-go="${esc(j.c)}" style="justify-self:start">Show on the field</button>`;
    $('#aj-cv' + i).querySelector('[data-go]').addEventListener('click', () => { S.cmpOn = true; select(j.c, { scroll: true }); });
  });
  const a = S.by[S.cmp[0]], b = S.by[S.cmp[1]], d = Math.abs(a.v - b.v);
  $('#aj-vsv').innerHTML = `<b>${(d * 100).toFixed(1)}</b><span>points apart${a.v && b.v ? ', ' + (Math.max(a.v, b.v) / Math.min(a.v, b.v)).toFixed(1) + 'x' : ''}</span>`;
}

/* ---------- static sections ---------- */
function renderStatic() {
  const chip = (c, name, hide) => { const j = S.by[c]; return `<button class="aj-chip" type="button" data-go="${esc(c)}">${esc(name)}${hide ? '' : `<b style="color:${colorOf(j.v)}">${pct(j.v)}</b>`}</button>`; };
  const quick = () => { $('#aj-quick').innerHTML = QUICK.filter(([c]) => S.by[c]).map(([c, n]) => chip(c, n, S.blind)).join(''); };
  quick();
  S.renderQuick = quick;
  $('#aj-roles').innerHTML = ROLES.filter(([c]) => S.by[c]).map(([c, n]) => chip(c, n, false)).join('');
  document.querySelectorAll('[data-fam-avg]').forEach(el => { el.textContent = pct(S.fam[el.dataset.famAvg].avg); });
  document.querySelectorAll('[data-job]').forEach(el => { el.textContent = pct(S.by[el.dataset.job].v); });
  $('#aj-split').innerHTML = [['field', 'Hands-on and in-person work', 'Construction, repair, production, transport, farming, food, care, health and protective jobs.'], ['desk', 'Desk and knowledge work', 'Computer, office, business, legal, sales, media, science, engineering and education jobs.']].map(([z, n, d]) => {
    const list = S.jobs.filter(j => S.fam[j.f].zone === z), avg = list.reduce((s, j) => s + j.v, 0) / list.length, zr = list.filter(j => j.v === 0).length / list.length;
    return `<div class="side ${z === 'desk' ? 'd' : ''}"><h3>${n}</h3><div class="nums"><div><b>${list.length}</b><span>jobs</span></div><div><b style="color:${z === 'desk' ? 'var(--gold)' : 'var(--sage-light)'}">${pct(avg)}</b><span>average score</span></div><div><b>${Math.round(zr * 100)}%</b><span>at exactly 0%</span></div></div><p style="font-size:0.85rem;color:var(--text-muted);margin:10px 0 0">${d}</p></div>`;
  }).join('') + `<button class="aj-chip" type="button" id="aj-divbtn" style="justify-self:start">See the divide on the field</button>`;
  $('#aj-divbtn').addEventListener('click', () => { setLens('divide'); $('#aj-top').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  $('#aj-tbody').innerHTML = S.jobs.slice().sort((a, b) => b.v - a.v || a.t.localeCompare(b.t)).map(j => `<tr><td class="aj-num">${esc(j.c)}</td><td><a href="/ai-jobs#${esc(j.c)}" data-go="${esc(j.c)}">${esc(j.t)}</a></td><td style="color:${colorOf(j.v)}">${pct(j.v)}</td></tr>`).join('');
  $('#aj-cmp').innerHTML = slotHtml(0) + `<div class="aj-vs" id="aj-vsv"></div>` + slotHtml(1);
  mountSearch($('#aj-cs0'), j => setCompare(0, j.c), () => false);
  mountSearch($('#aj-cs1'), j => setCompare(1, j.c), () => false);
  $('#aj-matchups').innerHTML = MATCHUPS.map(([a, b]) => `<button class="aj-chip" type="button" data-m="${a},${b}">${esc(S.by[a].t.replace(/,.*$/, ''))} vs ${esc(S.by[b].t.replace(/,.*$/, ''))}</button>`).join('');
  $('#aj-matchups').querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { const [x, y] = b.dataset.m.split(','); S.cmp = [x, y]; S.cmpOn = true; renderCompare(); draw(); }));
  renderCompare();
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g && (g.closest('#aj-quick') || g.closest('#aj-roles') || g.closest('#aj-tbody'))) { e.preventDefault(); select(g.dataset.go, { scroll: !g.closest('#aj-quick') }); }
  });
}

/* ---------- wiring ---------- */
function init(data) {
  S.meta = data.meta;
  data.families.forEach(f => { S.fam[f.code] = f; });
  S.jobs = data.jobs.map(([c, t, v]) => ({ c, t, v, f: c.slice(0, 2) }));
  S.jobs.forEach(j => { S.by[j.c] = j; });
  S.n = S.jobs.length;
  dots = S.jobs.map(j => ({ j, x: null, y: null, r: 3 }));
  dots.forEach(d => { dotBy[d.j.c] = d; });

  const main = mountSearch($('#aj-search-main'), j => select(j.c), () => S.blind);
  document.querySelectorAll('[data-aj-focus]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); $('#aj-top').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); setTimeout(() => main.focus({ preventScroll: true }), reduce ? 0 : 450); }));
  document.addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); main.focus(); } });
  $('#aj-blind').addEventListener('change', e => { S.blind = e.target.checked; S.renderQuick(); renderSpot(); });
  document.querySelectorAll('.aj-lens').forEach(b => b.addEventListener('click', () => setLens(b.dataset.lens)));
  $('#aj-mini-play').addEventListener('click', () => $('#aj-play').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));

  const lg = document.querySelector('.aj-legend'); if (lg) lg.innerHTML = SCALE.map(([, c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('');
  renderStatic();
  newGame(false); renderTally();
  $('#aj-caption').textContent = CAPTIONS.spectrum;

  intro = reduce ? 1 : 0;
  resize();
  canvasEvents();
  let t = 0;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(resize, 120); }).observe(box);
  if (!reduce) loop();

  const mini = $('#aj-mini');
  new IntersectionObserver(es => es.forEach(en => { const show = !en.isIntersecting && en.boundingClientRect.top < 0; mini.classList.toggle('show', show); mini.setAttribute('aria-hidden', String(!show)); })).observe(document.querySelector('.aj-bench'));

  const fromUrl = () => {
    const h = decodeURIComponent(location.hash.slice(1)), q = new URLSearchParams(location.search).get('job');
    const c = S.by[h] ? h : S.by[q] ? q : null;
    if (c && c !== S.sel) select(c); else if (!c) renderSpot();
  };
  fromUrl();
  window.addEventListener('hashchange', fromUrl);
}

fetch('/assets/ai-jobs/jobs.json').then(r => r.json()).then(init).catch(() => {
  $('#aj-spot').innerHTML = '<div class="aj-empty"><h2>Data did not load</h2><p>Refresh the page to try again.</p></div>';
});
})();
