// The same bench as a drawing, for phones and browsers where live 3D is off. Same camera, same true sizes, same states.
import { V, FLOOR } from './core.js';

export class Stage2D {
  constructor(canvas, view) { this.flat = true; this.view = view; this.c = canvas.getContext('2d'); this.t = 0; this.scraps = []; }
  resize(w, h, dpr) { const c = this.c.canvas; c.width = w * dpr; c.height = h * dpr; this.dpr = dpr; }
  setPath(p) { this.p = p; }
  sliceOff() { const p = this.p; this.scraps = [0, 1].map((i) => ({ p: V.add(i ? V.add(p.p2, p.d, -p.T) : p.p1, p.d, p.T / 2), L: p.T, age: 0, s: i ? 1 : -1 })); }
  clearScrap() { this.scraps = []; }
  fade(a, b) { this.top = b; }
  spark() {} sparkRing() {}

  tube(pts, r, tone, alpha = 1, cap = 'butt') {
    const q = pts.map((p) => this.view.project(p)), c = this.c, k = q.reduce((a, b) => a + b.k, 0) / q.length * r * 2;
    c.lineCap = cap; c.lineJoin = 'round';
    const layers = [[1, tone[0]], [0.8, tone[1]], [0.45, tone[2]], [0.14, tone[3]]];
    // Each stripe of light is shifted square to the pipe, so the ends stay flush.
    const nrm = q.map((_, j) => { const u = q[Math.max(0, j - 1)], w = q[Math.min(q.length - 1, j + 1)], l = Math.hypot(w.x - u.x, w.y - u.y) || 1; return [(w.y - u.y) / l, -(w.x - u.x) / l]; });
    const sgn = nrm[0][0] > 0 ? -1 : 1;
    layers.forEach(([w, color], i) => {
      c.globalAlpha = alpha; c.strokeStyle = color; c.lineWidth = Math.max(1, k * w);
      const o = i * k * 0.07 * sgn; c.beginPath(); q.forEach((a, j) => { const x = a.x + nrm[j][0] * o, y = a.y + nrm[j][1] * o; if (j) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke();
    });
    c.globalAlpha = 1;
  }
  line(a, b, color, w, alpha, dash) { const c = this.c, x = this.view.project(a), y = this.view.project(b); c.globalAlpha = alpha; c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); c.moveTo(x.x, x.y); c.lineTo(y.x, y.y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }

  draw(st, dt) {
    const p = this.p, c = this.c; if (!p) return; this.t += dt;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.view.w, this.view.h);
    const steel = ['#4d5a70', '#7d8aa0', '#b6c1d1', '#eef3fa'], gold = ['#7d6012', '#b38c1e', '#e0b73c', '#fff0b8'], water = ['#0f5560', '#1f8c93', '#55cfc9', '#d8fff8'], hot = ['#7a1c0a', '#c23a16', '#ff6a35', '#ffd9a8'];
    // floor rings
    const g = this.view.project([p.p2[0] / 2, -FLOOR, p.p2[2] / 2]);
    for (let i = 1; i < 7; i++) { c.globalAlpha = 0.2 * (1 - i / 7.5); c.strokeStyle = st.bad > 0.5 ? '#ff7a50' : st.good > 0.5 ? '#9fe6d6' : '#d4a926'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(g.x, g.y, g.k * i * 9, g.k * i * 9 * Math.max(0.08, Math.sin(this.view.el)), 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    const wet = (s) => s < st.front;
    const run = (a, b, n = 2) => Array.from({ length: n }, (_, i) => p.at(a + (b - a) * (i / (n - 1)) + (i ? -1e-4 : 1e-4)).p);
    this.tube(run(0, p.s1), p.ro, wet(p.s1 * 0.5) ? water : steel);
    const a = [p.p2[0], 0, 0], b = [p.p2[0], 0, p.p2[2]];
    if (st.guide > 0.01) { this.line(p.p1, a, '#e0b02a', 3, st.guide); this.line(a, b, '#9db58e', 3, st.guide); this.line(b, p.p2, '#dfe7f2', 3, st.guide); }
    this.tube(run(p.s4, p.s4 + Math.min(16, this.top || 16)), p.ro, wet(p.s4) ? water : steel);
    let late = null;
    if (st.pieceOn) {
      const m = V.add(V.lerp(p.p1, p.p2, 0.5), this.view.right, st.out), d = V.norm(V.add(p.d, this.view.right, st.tip)), m2 = [m[0], m[1] + st.lift, m[2]];
      const e = (k) => V.add(m2, d, k); this.tube([e(-st.len / 2), e(st.len / 2)], p.ro, steel, st.pieceA);
      late = () => { if (st.hot > 0.02) { this.tube([e(-st.len / 2), e(-st.len / 2 + st.hotLen)], p.ro, hot, st.hot); this.tube([e(st.len / 2 - st.hotLen), e(st.len / 2)], p.ro, hot, st.hot); } };
    }
    if (st.midGlass) this.tube(run(p.s2, p.s3), p.ro, wet(p.s2) ? water : steel);
    const fa = st.pieceOn || st.axis > 0.1 ? 0.62 : 0.95;
    this.tube(run(p.s1, p.s2, 12), p.ro * 1.06, gold, fa); this.tube(run(p.s3, p.s4, 12), p.ro * 1.06, gold, fa); if (late) late();
    if (st.front > 0) for (let i = 0; i < 26; i++) { const s = ((i / 26 + this.t * 0.16) % 1) * (p.s4 + Math.min(14, this.top || 14)); if (s < st.front) { const q = this.view.project(p.at(s).p), z = q.k * p.ri * (0.1 + (i * 7 % 5) * 0.035); c.globalAlpha = 0.8; c.strokeStyle = '#f2fffc'; c.lineWidth = 1.5; c.beginPath(); c.arc(q.x + Math.sin(i * 2.4) * q.k * p.ri * 0.55, q.y, z, 0, 7); c.stroke(); } } c.globalAlpha = 1;
    if (st.axis > 0.01) { this.line(p.p1, p.p2, '#fff7e0', 2.5, st.axis, [9, 6]); for (const q of [p.p1, p.p2]) { const x = this.view.project(q); c.globalAlpha = st.axis; c.fillStyle = '#fff7e0'; c.beginPath(); c.arc(x.x, x.y, 5, 0, 7); c.fill(); c.globalAlpha = st.axis * 0.3; c.beginPath(); c.arc(x.x, x.y, 11, 0, 7); c.fill(); } c.globalAlpha = 1; }
    for (const k of this.scraps) { k.age += dt; const q = V.add(V.add(k.p, this.view.right, 16 * k.s * k.age), [0, 1, 0], 12 * k.age - 46 * k.age * k.age); const d = V.norm(V.add(p.d, this.view.right, k.age * 2)); if (k.age < 1.3) this.tube([V.add(q, d, -k.L / 2), V.add(q, d, k.L / 2)], p.ro, hot, Math.max(0, 1 - k.age / 1.3)); }
  }
}
