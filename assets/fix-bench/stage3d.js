// The live 3D bench. Everything is drawn at true size in inches from pipePath(), so what fits on screen fits in the field.
import * as T from './three-160.module.min.js';
import { V, FLOOR, ABOVE } from './core.js';

const RAD = 36;            // points around a pipe
const v3 = (a) => new T.Vector3(a[0], a[1], a[2]);

// A tube swept along frames, with wall thickness and open ends, and the distance along the run stored on every point.
class Tube {
  constructor(rings, mat, order = 0) {
    this.rings = rings;
    const rows = rings * 2 + 4, n = rows * (RAD + 1);
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.s = new Float32Array(n);
    const idx = [];
    const strip = (r0) => { for (let j = 0; j < RAD; j++) { const a = r0 * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } };
    for (let i = 0; i < rings - 1; i++) strip(i);                      // outside
    for (let i = rings; i < rings * 2 - 1; i++) strip(i);              // inside
    strip(rings * 2); strip(rings * 2 + 2);                            // end faces
    this.geo = new T.BufferGeometry();
    this.geo.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage));
    this.geo.setAttribute('normal', new T.BufferAttribute(this.nor, 3).setUsage(T.DynamicDrawUsage));
    this.geo.setAttribute('aS', new T.BufferAttribute(this.s, 1).setUsage(T.DynamicDrawUsage));
    this.geo.setIndex(idx);
    this.meshes = [].concat(mat).map((m, i) => { const me = new T.Mesh(this.geo, m); me.frustumCulled = false; me.renderOrder = order + i; return me; });
  }
  set(frames, bin, ro, ri) {
    let k = 0;
    const ring = (f, r, n) => {
      const a = V.norm(V.cross(bin, f.t));
      for (let j = 0; j <= RAD; j++) {
        const q = j / RAD * Math.PI * 2, c = Math.cos(q), s = Math.sin(q);
        const o = [a[0] * c + bin[0] * s, a[1] * c + bin[1] * s, a[2] * c + bin[2] * s];
        const nn = n === 0 ? o : n === 1 ? [-o[0], -o[1], -o[2]] : n;
        for (let i = 0; i < 3; i++) { this.pos[k * 3 + i] = f.p[i] + o[i] * r; this.nor[k * 3 + i] = nn[i]; }
        this.s[k++] = f.s;
      }
    };
    const N = this.rings, last = frames[N - 1];
    for (const f of frames) ring(f, ro, 0);
    for (const f of frames) ring(f, ri, 1);
    const neg = V.mul(frames[0].t, -1);
    ring(frames[0], ri, neg); ring(frames[0], ro, neg); ring(last, ro, last.t); ring(last, ri, last.t);
    for (const a of ['position', 'normal', 'aS']) this.geo.attributes[a].needsUpdate = true;
  }
}

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;

export class Stage3D {
  constructor(canvas, view) {
    this.view = view; this.canvas = canvas;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setClearColor(0, 0); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(26, 1, 1, 2000);
    this.time = 0;
    this.mood = { uBad: { value: 0 }, uGood: { value: 0 } };
    this.flow = { uFront: { value: -1 }, uTime: { value: 0 } };
    this.env();
    this.materials();
    this.build();
  }

  // A small light tent: long soft strips, so the steel reads as round and machined.
  env() {
    const s = new T.Scene();
    s.add(new T.Mesh(new T.SphereGeometry(50, 24, 12), new T.MeshBasicMaterial({ color: 0x0c1426, side: T.BackSide })));
    const strip = (x, y, z, w, h, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    strip(22, 14, 20, 9, 46, 0xfff2d6, 9); strip(-26, 6, 12, 5, 46, 0x9fc4ff, 7); strip(-6, 30, -8, 34, 10, 0xffffff, 5);
    strip(10, -6, -28, 30, 12, 0xd4a926, 3.2); strip(30, -4, -12, 6, 30, 0x86b8a8, 2.6);
    const g = new T.PMREMGenerator(this.r); this.scene.environment = g.fromScene(s, 0.03).texture; g.dispose();
    const key = new T.DirectionalLight(0xfff0d8, 1.5); key.position.set(40, 60, 50); this.scene.add(key);
  }

  materials() {
    const flow = this.flow;
    // Steel that gives way to glass where the water has reached (aS below uFront), glows at the front and runs hot where it overlaps a fitting.
    const steel = (color, extra = {}) => {
      const m = new T.MeshStandardMaterial({ color, metalness: 0.92, roughness: 0.33, side: T.DoubleSide, transparent: true });
      const u = m.userData.u = { uFront: extra.own ? { value: -1 } : flow.uFront, uHot: { value: 0 }, uHotLen: { value: 0 }, uEnd: { value: [0, 1] }, uFade: { value: extra.fade || [1e5, 1e5 + 1] }, uOpacity: { value: 1 } };
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, u);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS;varying float vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=aS;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vS;uniform float uFront,uHot,uHotLen,uOpacity;uniform vec2 uEnd,uFade;')
          .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vS<uFront)discard;')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            float inA=1.-smoothstep(uHotLen-.12,uHotLen+.02,vS-uEnd.x);float inB=1.-smoothstep(uHotLen-.12,uHotLen+.02,uEnd.y-vS);
            float hot=max(inA,inB)*uHot;
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.05,.02),hot*.92);totalEmissiveRadiance+=vec3(.95,.045,.012)*hot;
            totalEmissiveRadiance+=vec3(.55,1.15,1.05)*exp(-max(vS-uFront,0.)*.9)*step(0.,uFront);`)
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a*=uOpacity*(1.-smoothstep(uFade.x,uFade.y,vS));');
      };
      return m;
    };
    this.mSteel = steel(0xaeb9c9);
    this.mOutlet = steel(0xaeb9c9);
    this.mPiece = steel(0xd3dae4, { own: true });
    this.mScrap = steel(0xd3dae4, { own: true });

    const glass = (tint, { strength = 1, clip = true } = {}) => {
      const u = { ...flow, uTint: { value: new T.Color(tint) }, uStrength: { value: strength }, uFade: { value: [1e5, 1e5 + 1] }, uClip: { value: clip ? 1 : 0 }, uWarm: { value: 0 } };
      const mk = (side) => new T.ShaderMaterial({
        uniforms: u, side, transparent: true, depthWrite: false,
        vertexShader: 'attribute float aS;varying float vS;varying vec3 vN,vV;void main(){vS=aS;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}',
        fragmentShader: `varying float vS;varying vec3 vN,vV;uniform vec3 uTint;uniform float uFront,uStrength,uClip,uWarm;uniform vec2 uFade;
          void main(){if(uClip>.5&&vS>uFront)discard;vec3 n=normalize(vN),v=normalize(vV);n*=gl_FrontFacing?1.:-1.;
          float f=pow(1.-clamp(dot(n,v),0.,1.),2.1);vec3 r=reflect(-v,n);
          float s1=smoothstep(.86,.93,dot(r,normalize(vec3(.62,.3,.7))));float s2=smoothstep(.9,.96,dot(r,normalize(vec3(-.8,.12,.52))));
          float a=(.1+.72*f+.5*s1+.26*s2)*uStrength;
          vec3 c=uTint*(.5+.95*f)+vec3(1.,.97,.9)*(s1*.85+s2*.4)+vec3(1.,.5,.12)*uWarm*(.3+f);
          gl_FragColor=vec4(c,clamp(a,0.,1.)*(1.-smoothstep(uFade.x,uFade.y,vS)));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          }`
      });
      const pair = [mk(T.BackSide), mk(T.FrontSide)]; pair.u = u; return pair;
    };
    this.gPipe = glass(0x8fd8e6, { strength: 0.5 });
    this.gOutlet = glass(0x8fd8e6, { strength: 0.5 });
    this.gFit = glass(0xc98a0a, { clip: false, strength: 1.05 });

    this.mWater = new T.ShaderMaterial({
      uniforms: { ...flow, uFade: { value: [1e5, 1e5 + 1] } }, transparent: true, depthWrite: false,
      vertexShader: 'attribute float aS;varying float vS;varying vec3 vN,vV;void main(){vS=aS;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader: `varying float vS;varying vec3 vN,vV;uniform float uFront,uTime;uniform vec2 uFade;${NOISE}
        void main(){if(vS>uFront)discard;vec3 n=normalize(vN);float d=clamp(dot(n,normalize(vV)),0.,1.);
        float w=vn(vec2(vS*.26-uTime*2.1,n.x*1.7+n.y))*.65+vn(vec2(vS*.7-uTime*3.6,n.x*3.))*.35;
        vec3 c=mix(vec3(.0,.1,.2),vec3(.01,.62,.66),smoothstep(.3,.72,w));c+=vec3(.35,1.,.86)*pow(w,6.)*3.2;
        c+=vec3(.6,1.,.95)*exp(-(uFront-vS)*.55)*.9;c*=.3+.95*d;
        gl_FragColor=vec4(c,(.72+.24*d)*(1.-smoothstep(uFade.x,uFade.y,vS)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`
    });

    this.mBubble = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 vN,vV;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalMatrix*mat3(instanceMatrix)*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader: `varying vec3 vN,vV;void main(){vec3 n=normalize(vN);float f=pow(1.-clamp(dot(n,normalize(vV)),0.,1.),1.6);
        float s=smoothstep(.9,.96,dot(n,normalize(vec3(-.45,.6,.66))));gl_FragColor=vec4(mix(vec3(.75,.97,1.),vec3(1.),s),.12+.75*f+s*.9);}`
    });

    this.mGround = new T.ShaderMaterial({
      uniforms: { ...this.mood, uTime: this.flow.uTime, uA: { value: new T.Vector2() }, uB: { value: new T.Vector2() }, uR: { value: 2 }, uPulse: { value: -1 }, uShade: { value: 1 } },
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vP;uniform float uTime,uBad,uGood,uR,uPulse,uShade;uniform vec2 uA,uB;${NOISE}
        float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/max(dot(d,d),.01),0.,1.));}
        void main(){vec2 m=(uA+uB)*.5;float r=length(vP-m);float dr=seg(vP,uA,uB);
        float n=vn(vP*.03+vec2(uTime*.02,0.))+.5*vn(vP*.062-vec2(0.,uTime*.028));
        float push=exp(-dr*dr/260.)*.55;n+=push;
        float h=n*8.;float w=fwidth(h);float l=abs(fract(h)-.5);float line=1.-smoothstep(.0,w*1.25,l-.0);
                vec3 col=mix(vec3(.55,.62,.55),vec3(.83,.66,.15),smoothstep(.9,1.5,n));
        col=mix(col,vec3(1.,.3,.12),uBad);col=mix(col,vec3(.55,.95,.85),uGood*.65);
        float fade=1.-smoothstep(26.,92.,r);float a=line*(.34+.3*uGood+.25*uBad)*fade;
        float ring=uPulse<0.?0.:exp(-pow((r-uPulse*90.)/5.,2.))*(1.-uPulse);a+=ring*.55;col=mix(col,vec3(.8,1.,.95),ring);
        float sh=(1.-smoothstep(uR*.4,uR*2.6+2.,dr))*.55*uShade;
        float glow=exp(-dr*dr/420.)*(.10+.18*uGood+.2*uBad);
        vec3 c=col*(a+glow);float al=max(sh,a+glow);gl_FragColor=vec4(c/max(al,.001),al*fade);
        }`
    });
  }

  build() {
    const s = this.scene, add = (t) => { t.meshes.forEach((m) => s.add(m)); return t; };
    const ground = this.ground = new T.Mesh(new T.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), this.mGround); ground.renderOrder = -5; s.add(ground);
    this.inlet = add(new Tube(2, this.mSteel, 1)); this.outlet = add(new Tube(2, this.mOutlet, 1));
    this.gIn = add(new Tube(2, this.gPipe, 20)); this.gOut = add(new Tube(2, this.gOutlet, 20)); this.gMid = add(new Tube(2, this.gPipe, 20));
    this.e1 = add(new Tube(13, this.gFit, 22)); this.e2 = add(new Tube(13, this.gFit, 22));
    this.water = add(new Tube(64, this.mWater, 10));
    this.pieceT = add(new Tube(2, this.mPiece, 2));
    this.scrap = [0, 1].map(() => { const t = add(new Tube(2, this.mScrap, 2)); const g = new T.Group(); t.meshes.forEach((m) => g.add(m)); g.visible = false; s.add(g); return { t, g, v: [0, 0, 0], w: [0, 0, 0], on: false }; });

    // Weld rings
    this.welds = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, 0.07, 10, 44), new T.MeshStandardMaterial({ color: 0x8d99ab, metalness: 0.9, roughness: 0.5 })); s.add(m); return m; });
    // Centerlines and the two center points, drawn through everything
    const over = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, depthWrite: false, toneMapped: false });
    this.mDash = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uLen: { value: 1 }, uTime: this.flow.uTime, uA: { value: 1 } }, vertexShader: 'varying float vY;uniform float uLen;void main(){vY=(position.y+.5)*uLen;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float vY;uniform float uTime,uA;void main(){float d=fract(vY/1.5-uTime*.7);if(d>.62)discard;gl_FragColor=vec4(1.,.97,.88,uA);}' });
    const rod = new T.CylinderGeometry(1, 1, 1, 8, 1, true);
    this.axis = new T.Mesh(rod, this.mDash); this.axis.renderOrder = 40; this.axis.frustumCulled = false; s.add(this.axis);
    this.dots = [0, 1].map(() => { const g = new T.Group(); const a = new T.Mesh(new T.SphereGeometry(1, 20, 14), over(0xfff7e0, 1)), b = new T.Mesh(new T.SphereGeometry(1, 20, 14), over(0xfff7e0, 0.22)); b.scale.setScalar(2.5); g.add(a, b); a.renderOrder = b.renderOrder = 41; s.add(g); return g; });
    // Offset, roll and rise guides
    this.guides = [0xe0b02a, 0x9db58e, 0xdfe7f2].map((c) => { const m = new T.Mesh(rod, over(c, 0.95)); m.renderOrder = 15; m.frustumCulled = false; s.add(m); return m; });
    this.guideTri = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)), new T.MeshBasicMaterial({ color: 0xe0b02a, transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false })); this.guideTri.frustumCulled = false; s.add(this.guideTri);

    // Cutting ring
    this.ring = new T.Mesh(new T.TorusGeometry(1, 0.035, 8, 60), new T.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
    this.rings = [this.ring, this.ring.clone()]; this.rings[1].material = this.ring.material; this.rings.forEach((m) => { m.visible = false; m.renderOrder = 45; s.add(m); });

    // Bubbles riding the water
    const N = this.bN = 84; this.bub = new T.InstancedMesh(new T.SphereGeometry(1, 12, 9), this.mBubble, N); this.bub.frustumCulled = false; this.bub.renderOrder = 12; s.add(this.bub);
    this.b = Array.from({ length: N }, (_, i) => ({ u: i / N, a: Math.random() * 6.28, r: Math.sqrt(Math.random()) * 0.74, z: 0.07 + Math.random() ** 2 * 0.2, v: 0.8 + Math.random() * 0.5, w: Math.random() * 6 }));

    // Sparks
    const P = this.pN = 160; this.sp = { pos: new Float32Array(P * 3), col: new Float32Array(P * 3), v: Array.from({ length: P }, () => [0, 0, 0]), life: new Float32Array(P), n: 0 };
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.sp.pos, 3)); g.setAttribute('color', new T.BufferAttribute(this.sp.col, 3));
    this.points = new T.Points(g, new T.PointsMaterial({ size: 0.62, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); this.points.frustumCulled = false; this.points.renderOrder = 46; s.add(this.points);
  }

  resize(w, h, dpr) { this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.w = w; this.h = h; }

  setPath(p) {
    this.p = p;
    const fr = (f, s) => ({ ...f, s });
    const mid1 = { p: V.add(p.p1, p.d, p.T), t: p.d }, mid2 = { p: V.add(p.p2, p.d, -p.T), t: p.d };
    const inl = [fr({ p: [0, -FLOOR, 0], t: p.up }, 0), fr({ p: V.add(p.p1, p.up, -p.T), t: p.up }, p.s1)];
    const out = [fr({ p: V.add(p.p2, p.up, p.T), t: p.up }, p.s4), fr({ p: V.add(p.p2, p.up, ABOVE), t: p.up }, p.s5)];
    this.inlet.set(inl, p.bin, p.ro, p.ri); this.gIn.set(inl, p.bin, p.ro, p.ri);
    this.outlet.set(out, p.bin, p.ro, p.ri); this.gOut.set(out, p.bin, p.ro, p.ri);
    this.gMid.set([fr(mid1, p.s2), fr(mid2, p.s3)], p.bin, p.ro, p.ri);
    const arc = (fn, s) => Array.from({ length: 13 }, (_, i) => fr(fn(p.th * i / 12), s + p.arc * i / 12));
    this.e1.set(arc(p.elbow1, p.s2 - p.arc), p.bin, p.ro * 1.015, p.ri); this.e2.set(arc(p.elbow2, p.s3), p.bin, p.ro * 1.015, p.ri);
    const wat = Array.from({ length: 64 }, (_, i) => { // more rings through the bends
      const seg = i < 2 ? [0, p.s1, i] : i < 22 ? [p.s1, p.s2, (i - 1) / 20] : i < 42 ? [p.s2, p.s3, (i - 21) / 20] : i < 62 ? [p.s3, p.s4, (i - 41) / 20] : [p.s4, p.s5, i - 62 + (i === 62 ? 0.01 : 0)];
      const s = seg[0] + (seg[1] - seg[0]) * seg[2]; return fr(p.at(s), s);
    });
    this.water.set(wat, p.bin, p.ri * 0.97, p.ri * 0.5);
    const up = new T.Vector3(0, 0, 1);
    [[V.add(p.p1, p.up, -p.T), p.up], [mid1.p, p.d], [mid2.p, p.d], [V.add(p.p2, p.up, p.T), p.up]].forEach(([c, d], i) => { const m = this.welds[i]; m.position.copy(v3(c)); m.quaternion.setFromUnitVectors(up, v3(d)); m.scale.setScalar(p.ro * 1.005); });
    this.rodTo(this.axis, p.p1, p.p2, 0.085); this.mDash.uniforms.uLen.value = V.len(V.add(p.p2, p.p1, -1));
    this.dots[0].position.copy(v3(p.p1)); this.dots[1].position.copy(v3(p.p2));
    const a = [p.p2[0], 0, 0], b = [p.p2[0], 0, p.p2[2]];
    this.rodTo(this.guides[0], p.p1, a, 0.13); this.rodTo(this.guides[1], a, b, 0.13); this.rodTo(this.guides[2], b, p.p2, 0.13);
    const tp = this.guideTri.geometry.attributes.position; tp.array.set([...p.p1, ...a, ...b]); tp.needsUpdate = true;
    this.mGround.uniforms.uA.value.set(0, 0); this.mGround.uniforms.uB.value.set(p.p2[0], p.p2[2]); this.mGround.uniforms.uR.value = p.ro;
    this.ground.position.y = -FLOOR; this.bub.visible = true;
  }
  rodTo(m, a, b, r) { const d = V.add(b, a, -1), l = V.len(d); m.visible = l > 0.05; if (!m.visible) { m.scale.setScalar(0.001); return; } m.position.copy(v3(V.lerp(a, b, 0.5))); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v3(V.mul(d, 1 / l))); m.scale.set(r, l, r); }

  // The upper pipe melts away before it reaches the words.
  fade(a, b) { const f = [this.p.s4 + a, this.p.s4 + b]; this.mOutlet.userData.u.uFade.value = f; this.gOutlet.u.uFade.value = f; this.mWater.uniforms.uFade.value = f; this.fadeEnd = f[1]; }

  // The loose piece: any length, centered on the travel, pushed off to the side by `out`, tipped by `tip`.
  setPiece(st) {
    const p = this.p, show = st.pieceOn; this.pieceT.meshes[0].visible = show; if (!show) return;
    const c = V.add(V.lerp(p.p1, p.p2, 0.5), this.view.right, st.out);
    let d = V.add(p.d, this.view.right, st.tip); d = V.norm(d);
    const cc = [c[0], c[1] + st.lift, c[2]], L = st.len;
    this.pieceT.set([{ p: V.add(cc, d, -L / 2), t: d, s: 0 }, { p: V.add(cc, d, L / 2), t: d, s: L }], V.norm(V.cross(d, this.view.back)), p.ro * 0.995, p.ri);
    const u = this.mPiece.userData.u; u.uEnd.value = [0, L]; u.uHot.value = st.hot; u.uHotLen.value = Math.max(0.001, st.hotLen); u.uOpacity.value = st.pieceA;
  }

  sliceOff(st) { // the two ends that were inside the fittings drop away as scrap
    const p = this.p, T0 = p.T;
    [[p.p1, 1], [V.add(p.p2, p.d, -T0), 1]].forEach(([from], i) => {
      const k = this.scrap[i], c = V.add(from, p.d, T0 / 2);
      k.t.set([{ p: V.mul(p.d, -T0 / 2), t: p.d, s: 0 }, { p: V.mul(p.d, T0 / 2), t: p.d, s: T0 }], p.bin, p.ro * 0.995, p.ri);
      k.g.position.copy(v3(c)); k.g.quaternion.identity(); k.g.visible = true; k.on = true; k.age = 0;
      const out = this.view.right, toward = this.view.back, sgn = i ? 1 : -1;
      k.v = V.add(V.add(V.mul(out, 15 * sgn), toward, 17), [0, 1, 0], 15); k.w = [3.1 * sgn, 1.2, 4.2];
    });
    this.mScrap.userData.u.uEnd.value = [0, 1e4]; this.mScrap.userData.u.uHotLen.value = 1e3; this.mScrap.userData.u.uHot.value = 1; this.mScrap.userData.u.uOpacity.value = 1;
  }
  clearScrap() { this.scrap.forEach((k) => { k.g.visible = false; k.on = false; }); }

  spark(at, n, power = 1, cool = false) {
    for (let i = 0; i < n; i++) {
      const k = this.sp.n++ % this.pN, q = Math.random() * 6.28, z = Math.random() * 2 - 1, c = Math.sqrt(1 - z * z), sp = (8 + Math.random() * 26) * power;
      this.sp.pos.set(at, k * 3); this.sp.v[k] = [Math.cos(q) * c * sp, z * sp + 8 * power, Math.sin(q) * c * sp]; this.sp.life[k] = 0.5 + Math.random() * 0.5; this.sp.v[k].cool = cool;
    }
  }
  sparkRing(c, d, r, n, power) { const a = V.norm(V.cross(d, [0.3, 0.5, 0.8])), b = V.cross(d, a); for (let i = 0; i < n; i++) { const q = i / n * 6.28; this.spark(V.add(V.add(c, a, Math.cos(q) * r), b, Math.sin(q) * r), 1, power); } }

  draw(st, dt) {
    const p = this.p; if (!p) return;
    const v = this.view, cam = this.cam; this.flow.uTime.value += dt * (st.calm ? 0.3 : 1); const t = this.flow.uTime.value;
    cam.fov = v.fov * 180 / Math.PI; cam.aspect = v.w / v.h; cam.near = Math.max(1, v.dist - 140); cam.far = v.dist + 260;
    cam.position.copy(v3(v.pos)); cam.up.set(0, 1, 0); cam.lookAt(v3(V.add(v.pos, v.back, -1)));
    cam.setViewOffset(v.w, v.h, v.w / 2 - v.cx, v.h / 2 - v.cy, v.w, v.h); cam.updateProjectionMatrix();
    this.setPiece(st);
    this.flow.uFront.value = st.front; this.mood.uBad.value = st.bad; this.mood.uGood.value = st.good;
    const wet = st.front > 0;
    this.gIn.meshes.concat(this.gOut.meshes, this.gMid.meshes, this.water.meshes).forEach((m) => { m.visible = wet; });
    this.gMid.meshes.forEach((m) => { m.visible = wet && st.midGlass; }); this.water.meshes[0].visible = wet;
    this.gFit.u.uWarm.value = st.weld * 0.5;
    this.axis.visible = st.axis > 0.01; this.mDash.uniforms.uA.value = st.axis;
    const dr = 0.34 * Math.max(0.8, p.ro / 2.4); this.dots.forEach((d) => { d.visible = st.axis > 0.01; d.children[0].scale.setScalar(dr); d.children[1].scale.setScalar(dr * (2.3 + 0.35 * Math.sin(t * 3))); d.children[0].material.opacity = Math.min(1, st.axis * 1.2); d.children[1].material.opacity = 0.24 * st.axis; });
    this.guides.forEach((g) => { g.material.opacity = st.guide * 0.95; g.visible = g.visible && st.guide > 0.01; if (st.guide > 0.01) g.visible = g.scale.y > 0.06; }); this.guideTri.visible = st.guide > 0.01; this.guideTri.material.opacity = 0.13 * st.guide;
    this.welds.forEach((w, i) => { const on = i === 0 || i === 3 || st.midGlass || st.joined > 0.5; w.visible = on; const h = st.weld; w.material.emissive.setRGB(2.4 * h, 0.75 * h, 0.1 * h); });
    this.mGround.uniforms.uPulse.value = st.pulse;
    // cutting rings
    this.rings.forEach((m, i) => { m.visible = st.slice > 0 && st.slice < 1; if (m.visible) { const c = i ? V.add(p.p2, p.d, -p.T) : V.add(p.p1, p.d, p.T); m.position.copy(v3(c)); m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), v3(p.d)); m.scale.setScalar(p.ro * (1.05 + 1.5 * (1 - st.slice) ** 2)); } });
    this.ring.material.opacity = Math.sin(Math.min(1, st.slice) * Math.PI);
    // bubbles
    const M = new T.Matrix4(), end = this.fadeEnd || p.s4 + 20; let shown = 0;
    this.bub.visible = wet;
    if (wet) {
      for (const b of this.b) {
        b.u += dt * (st.calm ? 4 : 15) * b.v / end; if (b.u > 1) { b.u -= 1; b.a = Math.random() * 6.28; }
        const s = b.u * end, ok = s < st.front - 0.3, f = p.at(s), n = V.norm(V.cross(p.bin, f.t)), q = b.a + Math.sin(t * 1.1 + b.w) * 0.6, rr = b.r * p.ri;
        const c = V.add(V.add(f.p, n, Math.cos(q) * rr), p.bin, Math.sin(q) * rr);
        const z = ok ? b.z * p.ri * (1 + 0.12 * Math.sin(t * 5 + b.w)) * (1 - Math.max(0, (s - end + 6) / 6)) : 0;
        M.makeScale(z, z, z).setPosition(c[0], c[1], c[2]); this.bub.setMatrixAt(shown++, M);
      }
      this.bub.instanceMatrix.needsUpdate = true;
    }
    // scrap
    for (const k of this.scrap) if (k.on) {
      k.age += dt; k.v[1] -= 92 * dt; const g = k.g.position; g.x += k.v[0] * dt; g.y += k.v[1] * dt; g.z += k.v[2] * dt;
      const floor = -FLOOR + p.ro; if (g.y < floor && k.v[1] < 0) { g.y = floor; k.v = [k.v[0] * 0.55, -k.v[1] * 0.34, k.v[2] * 0.55]; k.w = V.mul(k.w, 0.5); if (this.onBounce && Math.abs(k.v[1]) > 3) this.onBounce(Math.min(1, Math.abs(k.v[1]) / 20)); }
      k.g.rotateOnWorldAxis(v3(V.norm(k.w)), V.len(k.w) * dt);
      const u = this.mScrap.userData.u; u.uHot.value = Math.max(0, 1 - k.age / 1.6); u.uOpacity.value = 1 - Math.min(1, Math.max(0, k.age - 2.4) / 0.8); if (k.age > 3.2) { k.on = false; k.g.visible = false; }
    }
    // sparks
    let alive = false; const S = this.sp;
    for (let i = 0; i < this.pN; i++) { if (S.life[i] > 0) { alive = true; S.life[i] -= dt; const q = S.v[i]; q[1] -= 60 * dt; for (let j = 0; j < 3; j++) S.pos[i * 3 + j] += q[j] * dt; const l = Math.max(0, S.life[i]) * 1.6; S.col[i * 3] = l * (q.cool ? 0.5 : 1.3); S.col[i * 3 + 1] = l * (q.cool ? 1.1 : 0.72); S.col[i * 3 + 2] = l * (q.cool ? 1 : 0.24); if (S.life[i] < 0.14) S.life[i] = 0; } else S.pos[i * 3 + 1] = -9999; }
    this.points.visible = alive; if (alive) { this.points.geometry.attributes.position.needsUpdate = true; this.points.geometry.attributes.color.needsUpdate = true; }
    this.r.render(this.scene, cam);
  }
}
