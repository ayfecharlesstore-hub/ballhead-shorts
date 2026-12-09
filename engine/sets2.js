// ballhead-shorts: more places (gurita story): DERMAGA (pier, morning/afternoon), PONDOK (beach-hut lab), KAMPUNG (village road), BAWAHLAUT (reef / open water / cave / sand).
import { THREE, toon, flat, inked, inkBox, canvasTex, hash } from './toon.js';
import * as P from './paint.js';
import { lights, skyTex, sign } from './sets.js';
import { fish, seaweed } from './gurita.js';

const PB = (w, h, d, mat) => inkBox(w, h, d, mat, 0.012);
const B = (w, h, d, c, th = 0.02) => inkBox(w, h, d, toon(c), th);
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
const painted = (c, rx = 1, ry = 1, color = '#ffffff') => toon(color, { map: P.tex(c, rx, ry) });
const glow = (rgb, a, size) => new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: P.tex(P.radial(rgb, a)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
const T = () => window.T || 0;
const up = (o, f) => { o.userData.up = () => { f(T()); o.updateMatrixWorld(); }; return o; };

// ---------- shared: daytime sea surface ----------
function seaSurface(y, deep, shallow, glint, size = 300) {
  const U = { t: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float t; varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=vW.xz*vec2(.45,.9)+vec2(t*.18,-t*.3); float n=noise(p)*.6+noise(p*2.3+7.)*.4;
        vec3 c=mix(vec3(${deep}),vec3(${shallow}),n);
        float streak=smoothstep(.66,.76,noise(vW.xz*vec2(.8,2.6)+vec2(-t*.7,t*.35)));
        c=mix(c,vec3(${glint}),streak*.55); c=mix(c,vec3(${shallow})*1.15,smoothstep(-20.,-110.,vW.z)*.6);
        gl_FragColor=vec4(c,1.); }` }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.userData.sky = true; m.userData.U = U; return m;
}
function boat(hullCol, stripeCol, sail = false) {
  const b = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(-1.5, 0.5); sh.quadraticCurveTo(-1.9, 0.9, -1.75, 0.95); sh.lineTo(1.75, 0.95); sh.quadraticCurveTo(1.9, 0.9, 1.5, 0.5); sh.lineTo(1.05, -0.1); sh.lineTo(-1.05, -0.1); sh.closePath();
  const hull = inked(new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false }), toon(hullCol), 0.02); hull.position.z = -0.45; b.add(hull);
  b.add(at(B(3.3, 0.12, 0.04, stripeCol, 0.008), 0, 0.62, 0.47)); b.add(at(B(3.3, 0.12, 0.04, stripeCol, 0.008), 0, 0.62, -0.47));
  for (const sz of [-1, 1]) { const o = inked(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), toon('#6b4126'), 0.01); o.rotation.z = Math.PI / 2; o.position.set(0, 0.7, sz * 1.0); b.add(o); }
  if (sail) { b.add(at(B(0.07, 2.4, 0.07, '#6b4126'), -0.4, 1.9, 0)); const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 1.8); s.lineTo(-1.1, 0.1); s.closePath(); const sm = inked(new THREE.ShapeGeometry(s), toon('#f6ead2', { side: THREE.DoubleSide }), 0); sm.position.set(-0.45, 1.1, 0); b.add(sm); }
  return b;
}
function palm(h = 4, lean = 0.2) {
  const g = new THREE.Group(); const trunk = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.6, h * 0.5, 0), new THREE.Vector3(lean * 1.6, h, 0)]);
  g.add(inked(new THREE.TubeGeometry(trunk, 16, 0.13, 8), toon('#8a6a48'), 0.015));
  const top = trunk.getPoint(1); const leafM = toon('#4f9a3c', { side: THREE.DoubleSide });
  const leaves = [];
  for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; const l = inked(new THREE.SphereGeometry(0.5, 12, 6), leafM, 0.015); l.scale.set(1.9, 0.12, 0.38); const pv = new THREE.Group(); pv.position.copy(top); pv.rotation.y = a; l.position.x = 0.9; l.rotation.z = -0.45; pv.add(l); g.add(pv); leaves.push(pv); }
  for (let k = 0; k < 3; k++) { const c = inked(new THREE.SphereGeometry(0.12, 10, 8), toon('#6b4e2a'), 0.01); c.position.copy(top).add(new THREE.Vector3(Math.cos(k * 2) * 0.15, -0.15, Math.sin(k * 2) * 0.15)); g.add(c); }
  up(g, (t) => leaves.forEach((l, k) => { l.rotation.z = Math.sin(t * 1.6 + k) * 0.06; }));
  return g;
}
function gulls(n, cx, cy, cz, col = '#2a2a33') {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const b = new THREE.Group(); for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.08), flat(col)); w.geometry.translate(sx * 0.18, 0, 0); b.add(w); up(w, (t) => { w.rotation.z = sx * (0.4 + 0.35 * Math.sin(t * 7 + i)); }); }
    up(b, (t) => { const a = t * 0.25 + i * 1.7; b.position.set(cx + Math.cos(a) * (3 + i), cy + (i % 2) * 0.6 + Math.sin(t + i) * 0.2, cz + Math.sin(a) * 2); b.rotation.y = -a; }); g.add(b); }
  return g;
}

// ---------- DERMAGA: wooden pier into the sea. Deck top y=0, x in [-1.3, 1.3], runs from z=4 to z=-16. Water y=-0.8 ----------
export function dermaga({ sore = false, ripple = null } = {}) {
  const g = new THREE.Group();
  lights(g, { sky: sore ? '#ffd0a0' : '#dff3ff', ground: '#3a5a6a', key: sore ? '#ffb070' : '#fff2d6', keyPos: sore ? [-6, 4, 5] : [4, 8, 5], keyI: sore ? 2.0 : 2.3, hemi: 1.15 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), flat('#ffffff', { map: skyTex(sore ? '#5a63a8' : '#4fb0ee', sore ? '#ffb27a' : '#fff0cf', true), side: THREE.BackSide })); dome.userData.sky = true; g.add(dome);
  const sea = seaSurface(-0.8, sore ? '.10,.22,.36' : '.05,.33,.52', sore ? '.30,.38,.52' : '.16,.58,.72', sore ? '1.,.62,.32' : '1.,1.,.95'); g.add(sea);
  if (sore) { const sun = new THREE.Mesh(new THREE.CircleGeometry(5, 48), flat('#ffd77a')); sun.position.set(-14, 4, -70); g.add(sun); const h = glow('255,170,80', 0.8, 22); h.position.set(-14, 4, -69); g.add(h); }
  // deck
  const deckTex = P.tex(P.planks(11), 1, 6);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 20), toon('#ffffff', { map: deckTex })); deck.position.set(0, -0.08, -6); deck.receiveShadow = true; deck.castShadow = true; g.add(deck);
  const beam = painted(P.beam(4, [26, 35, 30]));
  for (const sx of [-1, 1]) g.add(at(PB(0.16, 0.22, 20, beam), sx * 1.32, -0.2, -6));
  for (let z = 3.5; z > -16; z -= 1.7) for (const sx of [-1, 1]) { const p = inked(new THREE.CylinderGeometry(0.11, 0.12, 2.4, 10), painted(P.rotten(z * 7 + sx)), 0.012); p.position.set(sx * 1.35, -0.9, z); g.add(p); }
  // bollards, rope posts, rope
  for (const z of [1.8, -2.6, -7.2]) { const b = inked(new THREE.CylinderGeometry(0.1, 0.13, 0.35, 12), toon('#3a3a40'), 0.012); b.position.set(-1.12, 0.17, z); g.add(b); }
  const rope = new THREE.CatmullRomCurve3([[-1.12, 0.3, 1.8], [-1.2, 0.12, -0.4], [-1.12, 0.3, -2.6], [-1.2, 0.12, -4.9], [-1.12, 0.3, -7.2]].map((p) => new THREE.Vector3(...p)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(rope, 60, 0.025, 6), toon('#c9a86a')));
  // crates, net, bucket of fish, buoys, oars
  const crate = painted(P.planks(5), 1, 1, '#d8b088');
  g.add(at(PB(0.6, 0.5, 0.6, crate), -0.75, 0.25, -1.4, 0.2)); g.add(at(PB(0.55, 0.45, 0.55, crate), -0.8, 0.72, -1.45, -0.1)); g.add(at(PB(0.6, 0.5, 0.6, crate), -0.65, 0.25, -2.1, 0.5));
  const netTex = canvasTex(256, 256, (c, W) => { c.fillStyle = '#2f6f6a'; c.fillRect(0, 0, W, W); c.strokeStyle = '#a6d8c8'; c.lineWidth = 3; for (let i = -W; i < W * 2; i += 18) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + W, W); c.moveTo(i, W); c.lineTo(i + W, 0); c.stroke(); } });
  const net = inked(new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon('#ffffff', { map: netTex }), 0.012); net.scale.set(1.2, 0.45, 0.9); net.position.set(0.75, 0, -3.3); g.add(net);
  for (let i = 0; i < 5; i++) { const f = inked(new THREE.SphereGeometry(0.09, 12, 8), toon(['#ff8a3a', '#ffd23f'][i % 2]), 0.01); f.position.set(0.5 + i * 0.12, 0.2 + (i % 2) * 0.05, -3.1 - (i % 3) * 0.12); g.add(f); }
  const bucket = inked(new THREE.CylinderGeometry(0.22, 0.17, 0.36, 20, 1, true), toon('#3f78b5', { side: THREE.DoubleSide }), 0.012); bucket.position.set(-0.85, 0.18, -3.9); g.add(bucket);
  for (let i = 0; i < 3; i++) { const f = fish({ color: '#b9c7d4', stripe: '#6f86a0', size: 0.09, path: 'line', from: [-0.85 + (i - 1) * 0.07, 0.36, -3.9], to: [-0.85 + (i - 1) * 0.07, 0.36, -3.9] }); f.rotation.z = 1.2; g.add(f); }
  for (const [x, z] of [[1.3, -0.9], [-1.3, -4.4], [1.3, -6.0]]) { const b = inked(new THREE.SphereGeometry(0.16, 16, 12), toon('#ff6a3a'), 0.012); b.position.set(x * 1.08, -0.35, z); up(b, (t) => { b.position.y = -0.4 + Math.sin(t * 1.5 + z) * 0.04; }); g.add(b); }
  g.add(at(B(0.06, 0.06, 1.8, '#a07a4a'), 0.95, 0.05, -4.6, 0.3));
  // lamp post with a sign
  g.add(at(B(0.09, 2.6, 0.09, '#3b3b44'), 1.15, 1.3, -0.8)); const lamp = inked(new THREE.SphereGeometry(0.14, 14, 10), toon('#fff1b8'), 0.012); lamp.position.set(1.15, 2.68, -0.8); g.add(lamp);
  const sg = sign('DERMAGA', { w: 1.1, h: 0.3, bg: '#f4d24a' }); sg.position.set(1.15, 2.1, -0.74); g.add(sg);
  // boats beside the pier
  const boats = [[-3.4, -3.5, 0.15, '#2f7fd0', '#ffd23f', true], [3.8, -8.5, -0.3, '#e0483c', '#ffffff', false], [-4.2, -11, 0.4, '#3aa66a', '#ffffff', false]].map(([x, z, r, a, b, s]) => { const bt = boat(a, b, s); bt.position.set(x, -0.85, z); bt.rotation.y = r; g.add(bt); return bt; });
  // far shore: hills, palms, stilt houses
  for (const [x, z, sx, sy, c] of [[-28, -60, 22, 7, '#5b8f63'], [10, -70, 26, 9, '#4f8159'], [34, -62, 16, 6, '#6a9a6e'], [-6, -66, 12, 4, '#6fa070']]) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), flat(sore ? '#7a6a8a' : c)); h.scale.set(sx, sy, 4); h.position.set(x, -0.8, z); g.add(h); }
  for (let i = 0; i < 6; i++) { const p = palm(3.5 + hash(i, 2) * 1.5, (hash(i, 3) - 0.5) * 0.8); p.position.set(-16 + i * 3.2, -0.8, -34 - hash(i, 4) * 4); g.add(p); }
  for (let i = 0; i < 4; i++) { const hs = new THREE.Group(); hs.add(at(B(2.2, 1.4, 1.8, ['#e9d3a8', '#cfe3e8', '#f0c6a0', '#d6e8c0'][i]), 0, 1.4, 0)); const rf = inked(new THREE.ConeGeometry(1.75, 0.9, 4), toon('#9a3a24'), 0.02); rf.rotation.y = Math.PI / 4; rf.position.y = 2.55; hs.add(rf); for (const sx of [-1, 1]) for (const sz of [-1, 1]) hs.add(at(B(0.1, 0.8, 0.1, '#6b4126'), sx * 0.9, 0.3, sz * 0.7)); hs.position.set(6 + i * 3.4, -0.8, -30 - i * 1.5); g.add(hs); }
  g.add(gulls(4, 0, 5.5, -10, sore ? '#3a2a40' : '#2a2a33'));
  // ripple ring where something comes out of the water
  if (ripple) { const [rx, rz, t0] = ripple; for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.set(rx, -0.78, rz); up(r, (t) => { const u = (t - t0 - k * 0.35); r.visible = u > 0 && u < 2.2; const s = 0.3 + u * 1.1; r.scale.setScalar(s); r.material.opacity = Math.max(0, 0.8 - u * 0.38); }); g.add(r); }
    for (let k = 0; k < 14; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#e8f8ff' })); const a = k / 14 * Math.PI * 2, v = 1.2 + hash(k, 3) * 1.4; up(d, (t) => { const u = t - t0; d.visible = u > 0 && u < 0.9; d.position.set(rx + Math.cos(a) * u * 0.8, -0.8 + v * u - 4.9 * u * u, rz + Math.sin(a) * u * 0.8); }); g.add(d); } }
  g.userData.update = (t) => { sea.userData.U.t.value = t; boats.forEach((b, i) => { b.position.y = -0.85 + Math.sin(t * 1.5 + i * 2) * 0.05; b.rotation.z = Math.sin(t * 1.2 + i) * 0.04; }); };
  g.userData.grade = sore ? { sat: 1.12, gain: '#fff0dc', lift: '#080204' } : { sat: 1.1, gain: '#fffaf0', lift: '#000204' };
  g.userData.bg = sore ? '#e8956a' : '#8fcff0';
  return g;
}

// ---------- PONDOK: bamboo beach-hut lab. Back wall z=-2, table top y=0.95 at z=0.35, aquarium at x=2.15 ----------
export function pondok({ flasks = 'both', glowRed = 0, glowBlue = 0 } = {}) {
  const g = new THREE.Group();
  lights(g, { sky: '#fff1d8', ground: '#5a4636', key: '#ffe2b0', keyPos: [-4, 6, 6], keyI: 1.9, hemi: 1.15, amb: 0.32 });
  const bamboo = canvasTex(512, 512, (c, W) => { for (let i = 0; i < 10; i++) { const x = i * 51.2; const L = 58 + hash(i, 2) * 10; c.fillStyle = `hsl(42,48%,${L}%)`; c.fillRect(x, 0, 51.2, W); c.fillStyle = `hsl(40,40%,${L + 10}%)`; c.fillRect(x + 8, 0, 10, W); c.fillStyle = 'rgba(70,45,20,.9)'; c.fillRect(x, 0, 3, W); for (let y = (hash(i, 5) * 120) | 0; y < W; y += 128) { c.fillStyle = 'rgba(90,60,25,.85)'; c.fillRect(x, y, 51.2, 6); } } });
  bamboo.wrapS = bamboo.wrapT = THREE.RepeatWrapping; bamboo.repeat.set(3, 1.6);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), painted(P.planks(13), 4, 4)); fl.rotation.x = -Math.PI / 2; fl.position.z = 2.5; fl.receiveShadow = true; g.add(fl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), toon('#ffffff', { map: bamboo })); back.position.set(0, 2.5, -2); back.receiveShadow = true; g.add(back);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), toon('#ffffff', { map: bamboo })); s.position.set(sx * 5, 2.5, 2.5); s.rotation.y = -sx * Math.PI / 2; g.add(s); }
  const dark = painted(P.beam(5, [28, 42, 26]));
  g.add(at(PB(10, 0.2, 0.25, dark), 0, 4.0, -1.9)); for (const x of [-3.6, 3.6]) g.add(at(PB(0.2, 4.0, 0.2, dark), x, 2.0, -1.9));
  // window with the beach
  const win = canvasTex(512, 384, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5ab8f0'); gr.addColorStop(0.55, '#d8f0ff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#2f8fb8'; c.fillRect(0, H * 0.55, W, H * 0.2); c.fillStyle = '#f2dca0'; c.fillRect(0, H * 0.75, W, H); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(60 + i * 120, 60 + (i % 2) * 30, 50, 16, 0, 0, 7); c.fill(); } c.strokeStyle = '#6b4a2a'; c.lineWidth = 10; c.beginPath(); c.moveTo(420, H); c.quadraticCurveTo(410, 200, 450, 120); c.stroke(); c.fillStyle = '#3f8a3c'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(450 + Math.cos(k) * 40, 120 + Math.sin(k) * 14, 50, 10, k, 0, 7); c.fill(); } });
  const w = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), flat('#ffffff', { map: win })); w.position.set(-1.9, 2.55, -1.98); g.add(w);
  for (const [bw, bh, x, y] of [[2.2, 0.12, -1.9, 3.33], [2.2, 0.12, -1.9, 1.77], [0.12, 1.66, -3.0, 2.55], [0.12, 1.66, -0.8, 2.55], [0.08, 1.5, -1.9, 2.55]]) g.add(at(PB(bw, bh, 0.1, dark), x, y, -1.95));
  // poster of an octopus
  const post = canvasTex(400, 520, (c, W, H) => { c.fillStyle = '#f7efd8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a30'; c.lineWidth = 12; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#ef7b5c'; c.beginPath(); c.ellipse(200, 190, 90, 105, 0, 0, 7); c.fill(); c.lineWidth = 22; c.strokeStyle = '#ef7b5c'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(130 + i * 28, 270); c.bezierCurveTo(100 + i * 40, 340, 60 + i * 56, 360, 80 + i * 50, 400); c.stroke(); } c.fillStyle = '#fff'; for (const x of [165, 235]) { c.beginPath(); c.arc(x, 200, 22, 0, 7); c.fill(); } c.fillStyle = '#222'; for (const x of [168, 238]) { c.beginPath(); c.arc(x, 204, 10, 0, 7); c.fill(); } c.fillStyle = '#1f3a7a'; c.font = '900 56px Poppins'; c.textAlign = 'center'; c.fillText('GURITA', 200, 480); });
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.1), toon('#ffffff', { map: post })); pm.position.set(0.65, 2.65, -1.97); g.add(pm);
  // shelf with jars and shells
  g.add(at(PB(1.6, 0.07, 0.35, dark), 1.95, 3.15, -1.8));
  ['#9fd3e0', '#f2c14e', '#c9e7a6', '#e8a0c0'].forEach((c, i) => { const j = inked(new THREE.CylinderGeometry(0.11, 0.11, 0.3, 16), toon(c), 0.012); j.position.set(1.4 + i * 0.37, 3.34, -1.8); g.add(j); });
  for (let i = 0; i < 3; i++) { const s = inked(new THREE.ConeGeometry(0.1, 0.22, 12), toon(['#f6d8c0', '#ffe9e0', '#f0c8a0'][i]), 0.01); s.rotation.z = 1.2; s.position.set(1.4 + i * 0.4, 3.28, -1.62); g.add(s); }
  // hanging net with floats on the left wall
  const netTex = canvasTex(256, 256, (c, W) => { c.clearRect(0, 0, W, W); c.strokeStyle = '#4a3a2a'; c.lineWidth = 3; for (let i = -W; i < W * 2; i += 22) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + W, W); c.moveTo(i, W); c.lineTo(i + W, 0); c.stroke(); } });
  const net = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), flat('#ffffff', { map: netTex, transparent: true, side: THREE.DoubleSide, depthWrite: false })); net.position.set(-3.6, 3.1, -1.9); g.add(net);
  for (let i = 0; i < 4; i++) { const f = inked(new THREE.SphereGeometry(0.1, 12, 8), toon('#ff8a3a'), 0.01); f.position.set(-4.2 + i * 0.4, 3.7, -1.85); g.add(f); }
  // table
  const wood = painted(P.beam(3, [30, 45, 42]));
  g.add(at(PB(3.0, 0.1, 1.0, wood), 0, 0.9, 0.35)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(PB(0.1, 0.88, 0.1, dark), sx * 1.38, 0.44, 0.35 + sz * 0.4));
  // flasks
  const glass = () => new THREE.MeshToonMaterial({ color: '#e8f8ff', transparent: true, opacity: 0.22, depthWrite: false, gradientMap: null });
  const flask = (liq, x) => {
    const f = new THREE.Group(); f.position.set(x, 0.95, 0.35);
    const bodyG = new THREE.CylinderGeometry(0.08, 0.3, 0.42, 28); const neck = new THREE.CylinderGeometry(0.075, 0.075, 0.26, 20);
    const lq = inked(new THREE.CylinderGeometry(0.12, 0.285, 0.32, 28), toon(liq), 0.01); lq.position.y = 0.17; f.add(lq);
    const top = new THREE.Mesh(new THREE.CircleGeometry(0.12, 28), toon(new THREE.Color(liq).multiplyScalar(1.25))); top.rotation.x = -Math.PI / 2; top.position.y = 0.335; f.add(top);
    const gb = new THREE.Mesh(bodyG, glass()); gb.position.y = 0.21; f.add(gb); const gn = new THREE.Mesh(neck, glass()); gn.position.y = 0.55; f.add(gn);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 8, 24), toon('#e8f6ff')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.68; f.add(rim);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.012, 6, 40), flat('#15151a')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.01; f.add(ring);
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false })); up(b, (t) => { const k = (t * 0.7 + i / 6) % 1; b.position.set(Math.sin(i * 2.1) * 0.08, 0.05 + k * 0.6, Math.cos(i * 1.7) * 0.06); b.material.opacity = 0.8 * (1 - k); }); f.add(b); }
    const gl = glow(liq === '#c8102e' ? '255,80,90' : '80,150,255', 0.7, 1.4); gl.position.set(0, 0.3, 0.05); f.add(gl); f.userData.glow = gl;
    g.add(f); return f;
  };
  const red = flasks !== 'blue' ? flask('#c8102e', -0.45) : null, blu = flasks !== 'red' ? flask('#1f4fe0', 0.45) : null;
  // iron nails by the red flask, copper coil + coins by the blue flask
  for (let i = 0; i < 4; i++) { const n = inked(new THREE.CylinderGeometry(0.012, 0.006, 0.2, 6), toon('#8a8f99'), 0.006); n.rotation.z = Math.PI / 2; n.rotation.y = i * 0.5; n.position.set(-0.95 + i * 0.05, 0.97, 0.62 - i * 0.04); g.add(n); }
  const coil = new THREE.Mesh(new THREE.TorusKnotGeometry(0.07, 0.014, 64, 6, 2, 7), toon('#d9853a')); coil.position.set(0.92, 1.03, 0.45); coil.rotation.x = Math.PI / 2; g.add(coil);
  for (let i = 0; i < 3; i++) { const c = inked(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 20), toon('#c87a3a'), 0.006); c.position.set(0.8 + i * 0.03, 0.96 + i * 0.016, 0.7); g.add(c); }
  // label cards on the table
  const card = (txt, sub, x, col) => { const tx = canvasTex(512, 300, (c, W, H) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#15151a'; c.lineWidth = 16; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = col; c.font = '900 120px Poppins'; c.textAlign = 'center'; c.fillText(txt, W / 2, 150); c.fillStyle = '#20242c'; c.font = '900 64px Poppins'; c.fillText(sub, W / 2, 250); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.24), toon('#ffffff', { map: tx, side: THREE.DoubleSide })); m.position.set(x, 1.09, 0.78); m.rotation.x = -0.35; g.add(m); g.add(at(B(0.4, 0.02, 0.1, '#7a5a3a', 0.006), x, 0.96, 0.72)); };
  if (red) card('Fe', 'BESI', -0.45, '#d8283a'); if (blu) card('Cu', 'TEMBAGA', 0.45, '#c87a3a');
  // aquarium on a stand
  const aq = new THREE.Group(); aq.position.set(2.15, 0, -0.6); g.add(aq);
  aq.add(at(PB(1.7, 0.9, 1.0, dark), 0, 0.45, 0));
  const water = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.9), new THREE.MeshBasicMaterial({ color: '#4fb8e0', transparent: true, opacity: 0.22, depthWrite: false })); water.position.y = 1.45; aq.add(water);
  const sand = inked(new THREE.BoxGeometry(1.58, 0.1, 0.88), toon('#f2dca0'), 0.006); sand.position.y = 0.97; aq.add(sand);
  for (const [x, y, z, w, h, d] of [[0, 1.98, 0, 1.7, 0.06, 1.0], [0, 0.92, 0, 1.7, 0.06, 1.0], [-0.82, 1.45, 0.47, 0.05, 1.1, 0.05], [0.82, 1.45, 0.47, 0.05, 1.1, 0.05], [-0.82, 1.45, -0.47, 0.05, 1.1, 0.05], [0.82, 1.45, -0.47, 0.05, 1.1, 0.05]]) aq.add(at(B(w, h, d, '#2a2a30', 0.004), x, y, z));
  for (let i = 0; i < 3; i++) { const s = seaweed({ h: 0.6 + i * 0.12, r: 0.025, ph: i }); s.position.set(-0.6 + i * 0.12, 1.0, -0.3 + i * 0.1); aq.add(s); }
  const rock = inked(new THREE.DodecahedronGeometry(0.18), toon('#7a8a96'), 0.01); rock.scale.y = 0.6; rock.position.set(0.55, 1.05, -0.2); aq.add(rock);
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, depthWrite: false })); up(b, (t) => { const k = (t * 0.5 + i / 8) % 1; b.position.set(0.65, 1.05 + k * 0.85, -0.35 + Math.sin(t * 3 + i) * 0.02); }); aq.add(b); }
  const aglow = glow('120,210,255', 0.35, 2.2); aglow.position.set(0, 1.5, 0.52); aq.add(aglow);
  // hanging lamp + dust
  g.add(at(B(0.02, 1.0, 0.02, '#222222'), 0, 4.2, 0.2)); const shade = inked(new THREE.ConeGeometry(0.3, 0.26, 24, 1, true), toon('#2f7a6a', { side: THREE.DoubleSide }), 0.012); shade.position.set(0, 3.6, 0.2); g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), flat('#ffe9a0')); bulb.position.set(0, 3.48, 0.2); g.add(bulb);
  const pl = new THREE.PointLight('#ffc070', 5, 7); pl.position.set(0, 3.2, 0.5); g.add(pl);
  g.userData.update = (t) => { if (red) red.userData.glow.material.opacity = glowRed * (0.75 + 0.25 * Math.sin(t * 5)); if (blu) blu.userData.glow.material.opacity = glowBlue * (0.75 + 0.25 * Math.sin(t * 5)); };
  g.userData.grade = { sat: 1.1, gain: '#fff4e6', lift: '#020100' };
  g.userData.bg = '#c9a870';
  return g;
}

// ---------- KAMPUNG: village road along x at z=0 (people run along x), houses behind ----------
export function kampung() {
  const g = new THREE.Group();
  lights(g, { sky: '#e6f6ff', ground: '#5a6a3a', key: '#fff0d0', keyPos: [5, 8, 6], keyI: 2.3, hemi: 1.2 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), flat('#ffffff', { map: skyTex('#56b4f0', '#fff3d6', true), side: THREE.BackSide })); dome.userData.sky = true; g.add(dome);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), painted(P.grass(21), 20, 10)); gr.rotation.x = -Math.PI / 2; gr.position.z = -15; gr.receiveShadow = true; g.add(gr);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 2.2), painted(P.dirt(22), 30, 1)); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 0); road.receiveShadow = true; g.add(road);
  const plaster = painted(P.plaster(23, 38));
  const cols = ['#f2d49a', '#bfe0d8', '#f4b8a0', '#d8e8b0', '#e8d0f0', '#fbe3a8'];
  for (let i = 0; i < 9; i++) { const x = -20 + i * 5.2 + hash(i, 1); const hs = new THREE.Group(); hs.position.set(x, 0, -5.2 - hash(i, 2) * 1.5);
    hs.add(at(B(3.6, 2.4, 3, cols[i % 6]), 0, 1.2, 0)); const rf = inked(new THREE.CylinderGeometry(0.01, 2.8, 1.5, 4, 1), painted(P.roof(24 + i)), 0.02); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.85; rf.position.y = 3.15; hs.add(rf);
    hs.add(at(B(0.8, 1.5, 0.05, '#7a4a2a'), -0.7, 0.75, 1.51)); for (const wx of [0.5, 1.2]) { hs.add(at(B(0.55, 0.6, 0.05, '#4a7aa8'), wx, 1.45, 1.51)); }
    hs.add(at(B(3.8, 0.1, 0.8, '#8b5e3c'), 0, 2.3, 1.75)); for (const sx of [-1.7, 1.7]) hs.add(at(B(0.1, 2.3, 0.1, '#8b5e3c'), sx, 1.15, 2.1));
    g.add(hs); }
  // fence pickets along the road
  for (let x = -24; x < 24; x += 0.45) { g.add(at(B(0.08, 0.6, 0.05, '#f6f1e4', 0.008), x, 0.3, -1.7)); } g.add(at(B(48, 0.07, 0.04, '#f6f1e4', 0.008), 0, 0.45, -1.68));
  for (let i = 0; i < 7; i++) { const p = palm(4.5 + hash(i, 5) * 1.5, (hash(i, 6) - 0.5) * 1.0); p.position.set(-18 + i * 6.3, 0, -3 - hash(i, 7) * 3); g.add(p); }
  for (let i = 0; i < 5; i++) { const x = -16 + i * 8; g.add(at(B(0.14, 6, 0.14, '#6a5a4a'), x, 3, -2.3)); g.add(at(B(0.8, 0.08, 0.08, '#6a5a4a'), x, 5.6, -2.3)); }
  for (const y of [5.5, 5.75]) { const w = new THREE.Mesh(new THREE.BoxGeometry(40, 0.015, 0.015), flat('#2a2a30')); w.position.set(0, y, -2.3); g.add(w); }
  // bushes, flowers, a chicken pair
  for (let i = 0; i < 14; i++) { const b = inked(new THREE.SphereGeometry(0.35 + hash(i, 8) * 0.25, 14, 10), toon(['#4f9a3c', '#3f8a3c', '#6aac4a'][i % 3]), 0.014); b.scale.y = 0.7; b.position.set(-22 + i * 3.3, 0.2, -1.95); g.add(b); }
  for (let i = 0; i < 2; i++) { const c = new THREE.Group(); const bd = inked(new THREE.SphereGeometry(0.16, 14, 10), toon(i ? '#c8783a' : '#f6f1e4'), 0.012); bd.scale.set(1.2, 0.9, 0.9); c.add(bd); const hd = inked(new THREE.SphereGeometry(0.09, 12, 8), toon(i ? '#c8783a' : '#f6f1e4'), 0.01); hd.position.set(0.17, 0.14, 0); c.add(hd); const cm = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), toon('#e0302a')); cm.position.set(0.18, 0.24, 0); c.add(cm);
    up(c, (t) => { c.position.set(-1.5 + i * 3 + Math.sin(t * 0.5 + i) * 0.5, 0.2 + Math.abs(Math.sin(t * 6 + i)) * 0.02, -1.0 - i * 0.2); hd.position.y = 0.14 - Math.max(0, Math.sin(t * 3 + i * 2)) * 0.1; }); g.add(c); }
  g.add(gulls(3, 2, 7, -12, '#2a2a33'));
  g.userData.grade = { sat: 1.12, gain: '#fffaf0', lift: '#000200' };
  g.userData.bg = '#9fd6f4';
  return g;
}

// ---------- BAWAHLAUT: underwater. mode: 'karang' (reef, floor y=0) | 'terbuka' (open water, floor far below) | 'gua' (cave with a jar) | 'pasir' (sand floor with a crab) ----------
function caustics(size, color) {
  const U = { t: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ uniforms: U, fog: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float t; varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=vW.xz*.9; float a=noise(p+vec2(t*.3,t*.2)), b=noise(p*1.7-vec2(t*.25,-t*.31)); float c=pow(1.-abs(a-b),9.);
        vec3 base=vec3(${color}); base*=.85+.3*noise(vW.xz*3.); vec3 col=base+vec3(.75,.95,1.)*c*.55;
        float d=length(vW.xz-cameraPosition.xz); col=mix(col,vec3(.06,.33,.5),smoothstep(4.,26.,d));
        gl_FragColor=vec4(col,1.); }` }));
  m.rotation.x = -Math.PI / 2; m.userData.U = U; return m;
}
export function crab() {
  const c = new THREE.Group(); const bd = inked(new THREE.SphereGeometry(0.22, 16, 10), toon('#e0483c'), 0.015); bd.scale.set(1.2, 0.55, 0.9); bd.position.y = 0.18; c.add(bd);
  for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), flat('#ffffff')); e.position.set(0.18, 0.34, sz * 0.08); c.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), flat('#15151a')); p.position.set(0.22, 0.35, sz * 0.08); c.add(p);
    const cl = inked(new THREE.SphereGeometry(0.09, 10, 8), toon('#e0483c'), 0.01); cl.scale.set(1.2, 0.7, 0.6); cl.position.set(0.32, 0.2, sz * 0.2); c.add(cl); up(cl, (t) => { cl.rotation.z = Math.sin(t * 5 + sz) * 0.4; });
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6), flat('#15151a')); l.position.set(-0.1 + k * 0.1, 0.09, sz * 0.24); l.rotation.x = sz * 0.6; c.add(l); up(l, (t) => { l.rotation.z = Math.sin(t * 12 + k * 2 + sz) * 0.3; }); } }
  return c;
}
export function bawahlaut({ mode = 'karang', crabFrom = null } = {}) {
  const g = new THREE.Group();
  const gua = mode === 'gua', open = mode === 'terbuka';
  const fogC = gua ? '#0a3550' : '#1a6f9c';
  g.add(new THREE.HemisphereLight(gua ? '#7fd0ff' : '#bff0ff', '#0b3550', gua ? 0.9 : 1.4)); g.add(new THREE.AmbientLight('#ffffff', 0.3));
  const d = new THREE.DirectionalLight('#e8fbff', gua ? 1.2 : 2.0); d.position.set(1, 10, 3); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); const sc = d.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.far = 30; d.shadow.bias = -0.0006; g.add(d); g.add(d.target);
  g.userData.fog = new THREE.FogExp2(fogC, open ? 0.045 : gua ? 0.075 : 0.055);
  const floorY = open ? -7 : 0;
  const fl = caustics(80, gua ? '.42,.46,.5' : '.93,.84,.62'); fl.position.y = floorY; g.add(fl);
  // surface shimmer above
  const surfTex = canvasTex(512, 512, (c, W) => { c.fillStyle = '#5fc6ee'; c.fillRect(0, 0, W, W); for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(255,255,255,${0.2 + hash(i, 2) * 0.5})`; c.lineWidth = 2 + hash(i, 3) * 4; c.beginPath(); const x = hash(i, 4) * W, y = hash(i, 5) * W; c.moveTo(x, y); c.quadraticCurveTo(x + 20, y - 15, x + 50, y); c.stroke(); } }, [6, 6]);
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ map: surfTex, side: THREE.DoubleSide, fog: true })); surf.rotation.x = Math.PI / 2; surf.position.y = gua ? 30 : 10; surf.userData.sky = true; g.add(surf);
  // god rays
  const rayTex = canvasTex(64, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(220,250,255,0.55)'); gr.addColorStop(1, 'rgba(220,250,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); const g2 = c.createLinearGradient(0, 0, W, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g2; c.fillRect(0, 0, W, H); });
  const rays = []; for (let i = 0; i < (gua ? 3 : 9); i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + hash(i, 1) * 1.6, 14), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: gua ? 0.9 : 0.55 })); const x = gua ? -0.5 + i * 0.7 : -8 + i * 2 + hash(i, 2), z = gua ? -1.5 : -2 - hash(i, 3) * 8; r.position.set(x, floorY + 6.5, z); r.rotation.z = 0.25; g.add(r); rays.push([r, x, i]); }
  // bubbles and plankton
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03 + 0.04 * hash(i, 1), 10, 8), new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.55, depthWrite: false })); const bx = (hash(i, 2) - 0.5) * 10, bz = -hash(i, 3) * 8 + 2; up(b, (t) => { const k = (t * 0.09 + hash(i, 4)) % 1; b.position.set(bx + Math.sin(t * 2 + i) * 0.08, floorY + k * 9, bz); }); g.add(b); }
  for (let i = 0; i < 60; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: gua ? '#9ff6ff' : '#ffffff', transparent: true, opacity: 0.6, depthWrite: false })); const px = (hash(i, 6) - 0.5) * 9, py = floorY + hash(i, 7) * 5 + (open ? 5 : 0.2), pz = (hash(i, 8) - 0.5) * 8; up(p, (t) => { p.position.set(px + Math.sin(t * 0.3 + i) * 0.3, py + Math.sin(t * 0.5 + i * 2) * 0.2, pz); }); g.add(p); }
  const coralCols = ['#ff6f91', '#ffb347', '#b57cff', '#ffd23f', '#4fd3c4', '#ff8a5c'];
  const coral = (x, z, s, k) => { const c = new THREE.Group(); c.position.set(x, floorY, z); c.scale.setScalar(s);
    const kind = k % 4, col = coralCols[k % coralCols.length];
    if (kind === 0) { const br = inked(new THREE.SphereGeometry(0.5, 20, 14), toon(col), 0.02); br.scale.y = 0.65; br.position.y = 0.2; c.add(br); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.3 - i * 0.04, 0.02, 6, 20, Math.PI), flat('#15151a')); l.position.set(0, 0.2 + i * 0.05, 0); l.rotation.y = i; c.add(l); } }
    else if (kind === 1) { for (let i = 0; i < 6; i++) { const h = 0.6 + hash(k, i) * 0.9; const b = inked(new THREE.CylinderGeometry(0.06, 0.09, h, 10), toon(col), 0.014); b.position.set(Math.cos(i * 1.2) * 0.2, h / 2, Math.sin(i * 1.2) * 0.2); b.rotation.z = Math.cos(i * 1.2) * 0.35; b.rotation.x = Math.sin(i * 1.2) * 0.35; c.add(b); const tip = inked(new THREE.SphereGeometry(0.08, 10, 8), toon(new THREE.Color(col).lerp(new THREE.Color('#ffffff'), 0.5)), 0.01); tip.position.set(Math.cos(i * 1.2) * (0.2 + h * 0.33), h * 0.95, Math.sin(i * 1.2) * (0.2 + h * 0.33)); c.add(tip); } }
    else if (kind === 2) { const fan = canvasTex(256, 256, (cx, W) => { cx.clearRect(0, 0, W, W); cx.strokeStyle = col; cx.lineCap = 'round'; const br = (x0, y0, a, L, w) => { if (L < 10) return; const x1 = x0 + Math.cos(a) * L, y1 = y0 - Math.sin(a) * L; cx.lineWidth = w; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); br(x1, y1, a + 0.35, L * 0.72, w * 0.75); br(x1, y1, a - 0.35, L * 0.72, w * 0.75); }; br(128, 256, Math.PI / 2, 70, 12); });
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), toon('#ffffff', { map: fan, transparent: true, side: THREE.DoubleSide, alphaTest: 0.4 })); f.position.y = 0.7; c.add(f); up(f, (t) => { f.rotation.y = Math.sin(t * 0.8 + k) * 0.25; }); }
    else { for (let i = 0; i < 4; i++) { const h = 0.5 + hash(k, i + 4) * 0.6; const tb = inked(new THREE.CylinderGeometry(0.12, 0.1, h, 14, 1, true), toon(col, { side: THREE.DoubleSide }), 0.014); tb.position.set((i - 1.5) * 0.2, h / 2, (i % 2) * 0.15); c.add(tb); } }
    g.add(c); return c; };
  const rock = (x, y, z, s, col = '#6f8796') => { const r = inked(new THREE.DodecahedronGeometry(1, 1), toon(col), 0.03); r.position.set(x, y, z); r.scale.set(s * 1.3, s * 0.8, s); r.rotation.y = x; g.add(r); return r; };
  if (!open) {
    const ck = [[-2.4, -1.2, 0.9], [2.6, -1.6, 1.0], [-3.6, -3.5, 1.3], [3.4, -4.2, 1.2], [-1.2, -4.8, 0.9], [1.1, -5.5, 1.1], [-5, -6, 1.5], [4.8, -7, 1.4], [0, -8, 1.2], [-2.5, 1.6, 0.6], [2.4, 1.4, 0.7]];
    if (!gua) ck.forEach(([x, z, s], i) => coral(x, z, s, i)); else ck.slice(0, 5).forEach(([x, z, s], i) => coral(x * 0.8, z, s * 0.7, i + 2));
    rock(-1.8, 0.1, -2.6, 0.7); rock(2.0, 0.1, -3.2, 0.9); rock(-3.4, 0.2, -6.5, 1.2);
    for (let i = 0; i < (gua ? 4 : 9); i++) { const s = seaweed({ h: 1.6 + hash(i, 1) * 1.6, ph: i * 1.3, color: ['#2f8a4a', '#3fa35a', '#5aa83a'][i % 3] }); s.position.set((hash(i, 2) - 0.5) * 9, 0, -1.5 - hash(i, 3) * 6); g.add(s); }
    for (let i = 0; i < 12; i++) { const sh = inked(new THREE.SphereGeometry(0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), toon(['#fff0e0', '#ffd0c0', '#f6e6a8'][i % 3]), 0.008); sh.position.set((hash(i, 9) - 0.5) * 6, 0, 1.5 - hash(i, 10) * 4); g.add(sh); }
    const star = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 0.07 : 0.18; star[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    for (const [x, z] of [[-0.9, 1.6], [1.6, 0.4]]) { const s = inked(new THREE.ExtrudeGeometry(star, { depth: 0.04, bevelEnabled: false }), toon('#ff7a3a'), 0.01); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.01, z); g.add(s); }
  }
  if (gua) { // cave walls arching overhead, an opening of light, a glass jar with a crab-snack, shells
    for (let i = 0; i < 16; i++) { const a = (i / 15) * Math.PI; const r = rock(Math.cos(a) * 4.8, Math.sin(a) * 3.6 - 0.3, -2.8 - hash(i, 1) * 1.5, 1.3 + hash(i, 2) * 0.7, '#3f5566'); if (i > 6 && i < 9) r.visible = false; }
    for (let i = 0; i < 6; i++) rock((i - 2.5) * 1.6, 0.2, -4.2, 0.9, '#3a4e5e');
    const ledge = rock(1.6, 0.3, -0.3, 0.55, '#4f6676');
    const jar = new THREE.Group(); jar.position.set(1.55, 0.72, -0.3); g.add(jar); g.userData.jar = jar;
    jar.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 24), new THREE.MeshBasicMaterial({ color: '#d8f6ff', transparent: true, opacity: 0.35, depthWrite: false })));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 30), flat('#15151a')); ring.rotation.x = Math.PI / 2; ring.position.y = -0.21; jar.add(ring);
    const lid = inked(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 24), toon('#e0483c'), 0.01); lid.position.y = 0.25; jar.add(lid); g.userData.lid = lid;
    const snack = crab(); snack.scale.setScalar(0.45); snack.position.y = -0.2; jar.add(snack);
    const hole = glow('180,240,255', 0.8, 5); hole.position.set(0.3, 4.8, -3.5); g.add(hole);
    for (let i = 0; i < 24; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), new THREE.MeshBasicMaterial({ color: '#7ff6ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); const px = (hash(i, 11) - 0.5) * 7, py = 0.3 + hash(i, 12) * 3, pz = -1 - hash(i, 13) * 3; up(p, (t) => { p.position.set(px, py + Math.sin(t + i) * 0.1, pz); p.material.opacity = 0.4 + 0.4 * Math.sin(t * 3 + i * 1.7); }); g.add(p); }
  }
  if (mode === 'pasir' || crabFrom) { const cb = crab(); const [x0, x1, t0, du] = crabFrom || [2.5, -1.5, 0, 6]; up(cb, (t) => { const k = Math.max(0, Math.min(1, (t - t0) / du)); cb.position.set(x0 + (x1 - x0) * k, floorY, 0.9); cb.rotation.y = x1 < x0 ? Math.PI / 2 : -Math.PI / 2; cb.rotation.y = 0; cb.position.y = floorY + Math.abs(Math.sin(t * 10)) * 0.02; }); g.add(cb); }
  if (open) { for (let i = 0; i < 5; i++) { rock((hash(i, 1) - 0.5) * 30, floorY + 1, -10 - hash(i, 2) * 20, 3 + hash(i, 3) * 3, '#2f5a72'); } }
  // a school of small fish + a couple of big ones
  const fc = [['#ffcf3a', '#2a6fd6'], ['#ff7a3a', '#ffffff'], ['#5fe0d8', '#1f4a8a'], ['#ff9ad0', '#7a3ab0']];
  for (let i = 0; i < (gua ? 4 : 10); i++) { const [a, b] = fc[i % 4]; g.add(fish({ color: a, stripe: b, size: 0.12 + hash(i, 5) * 0.1, c: [(hash(i, 6) - 0.5) * 3, floorY + (open ? 6 : 1.4) + hash(i, 7) * 2.5, -3 - hash(i, 8) * 3], r: 2.5 + hash(i, 9) * 2.5, speed: (hash(i, 10) > 0.5 ? 1 : -1) * (0.25 + hash(i, 11) * 0.2), ph: i * 1.7 })); }
  g.userData.update = (t) => { fl.userData.U.t.value = t; rays.forEach(([r, x, i]) => { r.position.x = x + Math.sin(t * 0.3 + i) * 0.4; r.material.opacity = (gua ? 0.9 : 0.5) * (0.7 + 0.3 * Math.sin(t * 0.7 + i * 1.3)); }); surfTex.offset.set(t * 0.02, t * 0.015); };
  g.userData.grade = gua ? { sat: 1.08, gain: '#dff6ff', lift: '#000810' } : { sat: 1.08, gain: '#eafcff', lift: '#000a12' };
  g.userData.bg = fogC;
  return g;
}
