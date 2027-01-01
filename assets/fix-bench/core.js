// Fix Bench core: the math, the pipe path and the daily jobs. No DOM and no 3D in here, so it can be tested alone.
// The math is the same as Offset3D 1.1.3 (math.js, takeouts.js, units.js), cut down to butt weld.

export const SIZES = [2, 2.5, 3, 4, 6, 8];
const T45 = { 2: 1.375, 2.5: 1.75, 3: 2, 4: 2.5, 6: 3.75, 8: 5 };      // ASME B16.9 long radius 45, center to end
const T90 = { 2: 3, 2.5: 3.75, 3: 4.5, 4: 6, 6: 9, 8: 12 };            // ASME B16.9 long radius 90
const OD = { 2: 2.375, 2.5: 2.875, 3: 3.5, 4: 4.5, 6: 6.625, 8: 8.625 };
const WALL = { 2: 0.154, 2.5: 0.203, 3: 0.216, 4: 0.237, 6: 0.28, 8: 0.322 };
const rad = (d) => d * Math.PI / 180;

export function takeoutFor(nps, angle) {
  if (angle === 45) return T45[nps];
  return T90[nps] * Math.tan(rad(angle / 2)); // a long radius 90 cut down to this angle
}

// The fitting sets the rise: offset and roll are where the pipes are, and a 45 only turns 45.
export function riseFor(offset, roll, angle) {
  return Math.hypot(offset, roll) / Math.tan(rad(angle));
}

export function solve({ offset, roll, angle, nps }) {
  const rise = riseFor(offset, roll, angle);
  const trueOffset = Math.hypot(offset, roll);
  const travel = Math.sqrt(rise * rise + offset * offset + roll * roll);
  const takeout = takeoutFor(nps, angle);
  const left = travel - 2 * takeout;
  return { offset, roll, angle, nps, rise, trueOffset, travel, takeout, cut: left > 0 ? left : null, fits: left > 0 };
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export function frac(v, denom = 16) {
  if (!Number.isFinite(v)) return '?';
  const abs = Math.abs(v);
  let whole = Math.floor(abs);
  let n = Math.round((abs - whole) * denom);
  if (n === denom) { whole += 1; n = 0; }
  const sign = v < 0 && (whole || n) ? '-' : '';
  if (!n) return sign + whole;
  const g = gcd(n, denom);
  return sign + (whole ? whole + '-' : '') + n / g + '/' + denom / g;
}
export const inch = (v) => frac(v) + '"';
export const sixteenths = (v) => Math.round(v * 16);

// ---------- tiny vectors ----------
export const V = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
};

export const FLOOR = 11.5;   // inches from the lower fitting center down to the floor
export const ABOVE = 34;   // inches of pipe drawn above the upper fitting center

// True-size path, in inches. Same axes as the app: offset +X, rise +Y, roll +Z.
export function pipePath(r) {
  const up = [0, 1, 0];
  const p1 = [0, 0, 0], p2 = [r.offset, r.rise, r.roll];
  const d = V.norm(p2);
  const th = rad(r.angle), T = r.takeout, R = T / Math.tan(th / 2);
  const side = V.norm([r.offset, 0, r.roll]);          // the way the offset leans, flat on the floor
  const bin = V.norm(V.cross(up, d));                   // the whole offset lies in one plane
  const arc = R * th, inlet = FLOOR - T, mid = r.travel - 2 * T, outlet = ABOVE - T;
  const a0 = V.add(p1, up, -T), b0 = V.add(p2, d, -T);
  const c1 = V.add(a0, side, R);
  const nd = V.add(V.mul(side, Math.cos(th)), up, -Math.sin(th)); // square to the travel, in the plane
  const c2 = V.add(b0, nd, -R);
  const s1 = inlet, s2 = s1 + arc, s3 = s2 + Math.max(mid, 0), s4 = s3 + arc, s5 = s4 + outlet;
  const elbow1 = (f) => ({ p: V.add(V.add(c1, side, -R * Math.cos(f)), up, R * Math.sin(f)), t: V.add(V.mul(up, Math.cos(f)), side, Math.sin(f)) });
  const elbow2 = (f) => { // from d back to straight up
    const g = th - f;
    return { p: V.add(V.add(c2, nd, R * Math.cos(f)), d, R * Math.sin(f)), t: V.add(V.mul(up, Math.cos(g)), side, Math.sin(g)) };
  };
  const at = (s) => {
    if (s < s1) return { p: [0, -FLOOR + s, 0], t: up };
    if (s < s2) return elbow1((s - s1) / R);
    if (s < s3) return { p: V.add(p1, d, T + s - s2), t: d };
    if (s < s4) return elbow2((s - s3) / R);
    return { p: V.add(p2, up, T + s - s4), t: up };
  };
  return { p1, p2, up, d, side, bin, R, T, arc, s1, s2, s3, s4, s5, at, elbow1, elbow2, th, ro: OD[r.nps] / 2, ri: OD[r.nps] / 2 - WALL[r.nps] };
}

// ---------- five cuts a day ----------
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const dayKey = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

export function makeJobs(seed) {
  const r = rng(seed * 7919 + 17);
  const sizes = [2, 2.5, 3, 4, 6, 8];
  for (let i = sizes.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [sizes[i], sizes[j]] = [sizes[j], sizes[i]]; }
  return sizes.slice(0, 5).map((nps) => {
    for (;;) {
      const offset = 4 + Math.floor(r() * 15), roll = 4 + Math.floor(r() * 15);
      const s = solve({ offset, roll, angle: 45, nps });
      if (s.cut && s.cut > 6 && s.trueOffset > 9 && s.trueOffset < 22) return s;
    }
  });
}
// How far off a cut is, in sixteenths of an inch. Plus is long, minus is short.
export const missBy = (job, cut16) => cut16 - sixteenths(job.cut);
