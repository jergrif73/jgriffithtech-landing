// The camera, shared by the 3D stage and the flat drawing so labels and handles land in the same place on both.
import { V } from './core.js';

export class View {
  constructor() {
    this.az = 0.62; this.el = 0.2; this.fov = 26 * Math.PI / 180;
    this.dist = 120; this.target = [0, 0, 0]; this.cx = 0; this.cy = 0; this.w = 1; this.h = 1;
    this.sway = 0;
  }
  size(w, h) { this.w = w; this.h = h; this.update(); }
  update() {
    const az = this.az + this.sway, ce = Math.cos(this.el), se = Math.sin(this.el);
    this.back = [Math.sin(az) * ce, se, Math.cos(az) * ce];
    this.right = [Math.cos(az), 0, -Math.sin(az)];
    this.upv = V.cross(this.back, this.right);
    this.pos = V.add(this.target, this.back, this.dist);
    this.f = (this.h / 2) / Math.tan(this.fov / 2);
  }
  project(p) {
    const r = V.add(p, this.pos, -1);
    const z = -V.dot(r, this.back);
    return { x: this.cx + this.f * V.dot(r, this.right) / z, y: this.cy - this.f * V.dot(r, this.upv) / z, z, k: this.f / z };
  }
  // Where a finger at x, y touches the level plane at height y0.
  pick(x, y, y0) {
    const dir = V.norm(V.add(V.add(V.mul(this.right, (x - this.cx) / this.f), this.upv, -(y - this.cy) / this.f), this.back, -1));
    if (dir[1] > -0.02) return null;
    return V.add(this.pos, dir, (y0 - this.pos[1]) / dir[1]);
  }
  // Distance, aim and lens shift that put every point inside the safe box. Returns a goal for the eased camera.
  fit(points, box, pad = 1) {
    const keep = { dist: this.dist, target: this.target, cx: this.cx, cy: this.cy };
    const lo = [0, 1, 2].map((i) => Math.min(...points.map((p) => p[i]))), hi = [0, 1, 2].map((i) => Math.max(...points.map((p) => p[i])));
    this.target = [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2);
    this.cx = 0; this.cy = 0;
    let a = 20, b = 700, bb;
    for (let n = 0; n < 24; n++) {
      this.dist = (a + b) / 2; this.update();
      const q = points.map((p) => this.project(p));
      bb = [Math.min(...q.map((p) => p.x)), Math.max(...q.map((p) => p.x)), Math.min(...q.map((p) => p.y)), Math.max(...q.map((p) => p.y))];
      if ((bb[1] - bb[0]) * pad > box.w || (bb[3] - bb[2]) * pad > box.h || q.some((p) => p.z < 5)) a = this.dist; else b = this.dist;
    }
    const goal = { dist: b, target: this.target, cx: box.x + box.w / 2 - (bb[0] + bb[1]) / 2, cy: box.y + box.h / 2 - (bb[2] + bb[3]) / 2 };
    Object.assign(this, keep); this.update();
    return goal;
  }
  ease(goal, k) {
    const m = (a, b) => a + (b - a) * k;
    this.dist = m(this.dist, goal.dist); this.cx = m(this.cx, goal.cx); this.cy = m(this.cy, goal.cy);
    this.target = V.lerp(this.target, goal.target, k);
    if (goal.az != null) this.az = m(this.az, goal.az);
    if (goal.el != null) this.el = m(this.el, goal.el);
    return Math.abs(this.dist - goal.dist) + Math.abs(this.cx - goal.cx) + Math.abs(this.cy - goal.cy) > 0.3;
  }
}
