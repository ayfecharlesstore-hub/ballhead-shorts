// ballhead-shorts: toon materials, ink outlines and the ball-head stick character. Pure functions of time.
import * as THREE from './three.module.min.js';
export { THREE };

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- materials ----------
function gradTex(steps) {
  const d = new Uint8Array(steps.length * 4);
  steps.forEach((s, i) => d.set([s * 255, s * 255, s * 255, 255], i * 4));
  const t = new THREE.DataTexture(d, steps.length, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}
const GRAD = gradTex([0.62, 0.84, 1.0]);
export const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...o });
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
const INK = 0x15151a;
export function outlineMat(th = 0.02, color = INK) {
  return new THREE.ShaderMaterial({
    uniforms: { th: { value: th }, col: { value: new THREE.Color(color) } }, side: THREE.BackSide,
    vertexShader: 'uniform float th; void main(){ vec4 mv = modelViewMatrix * vec4(position + normal * th, 1.0); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.0); }',
  });
}
// a smooth mesh with an ink outline (normal-extruded back faces)
export function inked(geo, mat, th = 0.02, shadow = true) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; g.add(m);
  if (th > 0) g.add(new THREE.Mesh(geo, outlineMat(th)));
  g.userData.mesh = m; return g;
}
// a box with an ink outline (a slightly bigger back-faced box: no gaps at the corners)
export function inkBox(w, h, d, mat, th = 0.02, shadow = true) {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; g.add(m);
  if (th > 0) { const o = new THREE.Mesh(geo, outlineMat(0)); o.scale.set((w + 2 * th) / w, (h + 2 * th) / h, (d + 2 * th) / d); g.add(o); }
  g.userData.mesh = m; return g;
}
// canvas texture helper
export function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const limbGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
const ballGeo = new THREE.SphereGeometry(1, 16, 12);
const BLACK = flat(INK);
// place a unit cylinder between a and b
function setLimb(m, a, b, r) {
  const d = b.clone().sub(a); const L = d.length();
  m.position.copy(a).addScaledVector(d, 0.5);
  m.scale.set(r, Math.max(L, 1e-4), r);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
}
// two-bone IK: returns [joint, end]
function ik2(a, tgt, l1, l2, pole) {
  const d = tgt.clone().sub(a); let L = d.length(); const max = l1 + l2 - 0.002;
  if (L > max) { d.setLength(max); L = max; }
  const dir = d.clone().normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return [a.clone().addScaledVector(dir, x).addScaledVector(p, h), a.clone().add(d)];
}

// ---------- faces (drawn on a canvas, mapped on the front of the head) ----------
// expressions: neutral happy smug shocked sick worried angry wince wink chew sleepy
function drawFace(g, s) {
  const S = 512; g.clearRect(0, 0, S, S);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#15151a'; g.fillStyle = '#15151a';
  const e = s.expr, ex = 72, ey = 232, my = 338;
  const blink = s.blink;
  // cheeks
  if (e === 'happy' || e === 'chew' || e === 'wink') { g.fillStyle = 'rgba(255,120,120,0.35)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(256 + sx * 118, 300, 34, 18, 0, 0, 7); g.fill(); } g.fillStyle = '#15151a'; }
  // eyes
  const dot = (x, y, rx = 17, ry = 24) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 5, y - 8, 5, 0, 7); g.fill(); g.fillStyle = '#15151a'; };
  const line = (x, y, w = 22, dy = 0) => { g.lineWidth = 9; g.beginPath(); g.moveTo(x - w, y + dy); g.lineTo(x + w, y - dy); g.stroke(); };
  const arcUp = (x, y) => { g.lineWidth = 9; g.beginPath(); g.arc(x, y + 12, 22, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); };
  for (const sx of [-1, 1]) {
    const x = 256 + sx * ex;
    if (blink && e !== 'shocked') { line(x, ey + 4); continue; }
    if (e === 'happy' || e === 'chew') arcUp(x, ey);
    else if (e === 'wink' && sx > 0) arcUp(x, ey);
    else if (e === 'shocked') { g.fillStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, ey - 4, 34, 42, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#15151a'; g.beginPath(); g.arc(x, ey, 13, 0, 7); g.fill(); }
    else if (e === 'wince') { g.lineWidth = 9; g.beginPath(); g.moveTo(x - 20 * sx, ey - 14); g.lineTo(x + 14 * sx, ey); g.lineTo(x - 20 * sx, ey + 14); g.stroke(); }
    else if (e === 'sick') { dot(x, ey + 6, 14, 15); g.lineWidth = 8; g.beginPath(); g.moveTo(x - 26, ey - 4); g.lineTo(x + 26, ey - 4); g.stroke(); }
    else if (e === 'smug' || e === 'sleepy') { dot(x, ey + 6, 16, 18); g.lineWidth = 8; g.beginPath(); g.moveTo(x - 24, ey - 6); g.lineTo(x + 24, ey - 6); g.stroke(); }
    else dot(x, ey);
  }
  // brows
  const brow = (sx, y, ang) => { const x = 256 + sx * ex; g.lineWidth = 10; g.beginPath(); g.moveTo(x - 26, y + ang * sx * -1); g.lineTo(x + 26, y + ang * sx); g.stroke(); };
  const B = { neutral: [-48, 0], happy: [-54, 0], smug: [-44, 0], shocked: [-74, 0], sick: [-46, -9], worried: [-50, -10], angry: [-40, 11], wince: [-40, 8], wink: [-52, 0], chew: [-52, 0], sleepy: [-40, 0] }[e] || [-48, 0];
  for (const sx of [-1, 1]) { let [dy, ang] = B; if (e === 'smug' && sx > 0) dy -= 14; brow(sx, ey + dy, ang); }
  // mouth
  const talk = s.talk;
  g.lineWidth = 9;
  if (s.lip && talk <= 0.08) { g.beginPath(); g.moveTo(226, my + 4); g.quadraticCurveTo(256, my + 22, 286, my + 4); g.stroke(); }
  else if (talk > 0.05 && !['chew', 'wince', 'sick'].includes(e)) {
    const h = 10 + 46 * talk, w = 40 + 14 * talk;
    g.fillStyle = '#3a1214'; g.beginPath(); g.ellipse(256, my + h * 0.35, w, h * 0.6, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#e66b77'; g.beginPath(); g.ellipse(256, my + h * 0.62, w * 0.55, h * 0.22, 0, 0, 7); g.fill();
  } else if (e === 'happy' || e === 'wink') {
    g.fillStyle = '#3a1214'; g.beginPath(); g.moveTo(196, my - 6); g.quadraticCurveTo(256, my + 78, 316, my - 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e66b77'; g.beginPath(); g.ellipse(256, my + 26, 26, 10, 0, 0, 7); g.fill();
  } else if (e === 'shocked') {
    g.fillStyle = '#3a1214'; g.beginPath(); g.ellipse(256, my + 18, 26, 36, 0, 0, 7); g.fill(); g.stroke();
  } else if (e === 'smug') { g.beginPath(); g.moveTo(222, my + 8); g.quadraticCurveTo(268, my + 22, 300, my - 8); g.stroke(); }
  else if (e === 'worried' || e === 'angry') { g.beginPath(); g.moveTo(220, my + 18); g.quadraticCurveTo(256, my - 6, 292, my + 18); g.stroke(); }
  else if (e === 'sick') { g.beginPath(); g.moveTo(214, my + 8); for (let i = 1; i <= 6; i++) g.lineTo(214 + i * 14, my + 8 + (i % 2 ? -9 : 9)); g.stroke(); }
  else if (e === 'wince') { g.fillStyle = '#fff'; g.beginPath(); g.rect(212, my - 4, 88, 30); g.fill(); g.stroke(); g.beginPath(); g.moveTo(212, my + 11); g.lineTo(300, my + 11); g.stroke(); }
  else if (e === 'chew') { const o = s.chew; g.fillStyle = '#3a1214'; g.beginPath(); g.ellipse(256, my + 8, 30, 6 + 16 * o, 0, 0, 7); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(226, my + 4); g.quadraticCurveTo(256, my + 22, 286, my + 4); g.stroke(); }
  // sweat drop
  if (e === 'sick' || e === 'worried') { g.fillStyle = '#8fd3ff'; g.strokeStyle = '#15151a'; g.lineWidth = 5; g.beginPath(); g.moveTo(400, 150); g.quadraticCurveTo(428, 200, 400, 214); g.quadraticCurveTo(372, 200, 400, 150); g.fill(); g.stroke(); }
}

// ---------- outfit on the torso ----------
function outfitTex(o) {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = o.shirt; g.fillRect(0, 0, w, h);
    const cx = w / 2; // front of the body
    if (o.stripes) { g.fillStyle = o.stripes; for (let y = 10; y < h; y += 34) g.fillRect(0, y, w, 14); }
    if (o.jacket) { g.fillStyle = o.jacket; g.fillRect(0, 0, cx - 46, h); g.fillRect(cx + 46, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.moveTo(cx - 46, 0); g.lineTo(cx - 10, 120); g.lineTo(cx - 46, 120); g.fill(); g.beginPath(); g.moveTo(cx + 46, 0); g.lineTo(cx + 10, 120); g.lineTo(cx + 46, 120); g.fill(); }
    if (o.collar) { g.fillStyle = o.collar; g.beginPath(); g.moveTo(cx - 44, 0); g.lineTo(cx, 40); g.lineTo(cx + 44, 0); g.fill(); }
    if (o.tie) { g.fillStyle = o.tie; g.beginPath(); g.moveTo(cx - 12, 8); g.lineTo(cx + 12, 8); g.lineTo(cx + 18, 130); g.lineTo(cx, 150); g.lineTo(cx - 18, 130); g.fill(); }
    if (o.wings) { g.fillStyle = '#e8c04a'; g.fillRect(cx + 60, 46, 54, 10); g.fillRect(cx + 70, 40, 34, 6); }
    if (o.apron) { g.fillStyle = o.apron; g.fillRect(cx - 80, 60, 160, h); }
    if (o.buttons) { g.fillStyle = o.buttons; for (const y of [60, 110, 160]) { g.beginPath(); g.arc(cx - 28, y, 7, 0, 7); g.arc(cx + 28, y, 7, 0, 7); g.fill(); } }
    if (o.belt) { g.fillStyle = o.belt; g.fillRect(0, h - 40, w, 26); g.fillStyle = '#d9b44a'; g.fillRect(cx - 16, h - 42, 32, 30); }
    if (o.scarf) { g.fillStyle = o.scarf; g.beginPath(); g.moveTo(cx - 70, 0); g.lineTo(cx + 70, 0); g.lineTo(cx, 60); g.fill(); }
  });
}

// ---------- hats and hair ----------
function hat(kind, o) {
  const g = new THREE.Group();
  if (kind === 'caping') {
    const c = inked(new THREE.ConeGeometry(0.72, 0.34, 36), toon('#d9b46a'), 0.018); c.position.y = 0.56; c.rotation.x = -0.12; g.add(c);
  } else if (kind === 'kerudung') {
    const m = toon(o.hatColor || '#7a4a8c', { side: THREE.DoubleSide });
    // hood: a shell around the head with an opening for the face
    const hood = inked(new THREE.SphereGeometry(0.545, 48, 32, Math.PI * 0.86, Math.PI * 1.28), m, 0.018); g.add(hood);
    const top = inked(new THREE.SphereGeometry(0.548, 48, 16, 0, Math.PI * 2, 0, Math.PI * 0.23), m, 0.012); top.rotation.x = 0.08; g.add(top);
    const drape = inked(new THREE.CylinderGeometry(0.34, 0.52, 0.44, 32, 1, true), m, 0.018); drape.position.set(0, -0.54, -0.04); drape.scale.z = 0.8; g.add(drape);
  } else if (kind === 'captain') {
    const crown = inked(new THREE.CylinderGeometry(0.5, 0.42, 0.2, 40), toon(o.hatColor || '#1d2a44'), 0.018); crown.position.y = 0.1; g.add(crown);
    const top = inked(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 40), toon(o.hatTop || '#f4f4f4'), 0.015); top.position.y = 0.21; g.add(top);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.022, 8, 40), toon('#e2b53e')); band.rotation.x = Math.PI / 2; band.position.y = 0.03; g.add(band);
    const vis = inked(new THREE.CylinderGeometry(0.36, 0.36, 0.035, 28, 1, false, -Math.PI / 2, Math.PI), toon('#16181d'), 0.012); vis.scale.set(1, 1, 0.7); vis.position.set(0, -0.01, 0.3); vis.rotation.x = 0.18; g.add(vis);
    const badge = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), toon('#e2b53e')); badge.position.set(0, 0.11, 0.47); g.add(badge);
    g.position.y = 0.38; g.rotation.x = -0.12;
  } else if (kind === 'chef') {
    const band = inked(new THREE.CylinderGeometry(0.36, 0.34, 0.3, 32), toon('#fbfbf6'), 0.018); band.position.y = 0.15; g.add(band);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const p = inked(new THREE.SphereGeometry(0.2, 16, 12), toon('#fbfbf6'), 0.015); p.position.set(Math.cos(a) * 0.2, 0.42, Math.sin(a) * 0.2); g.add(p); }
    const p = inked(new THREE.SphereGeometry(0.24, 16, 12), toon('#fbfbf6'), 0.015); p.position.y = 0.5; g.add(p);
    g.position.y = 0.32;
  } else if (kind === 'pillbox') {
    const c = inked(new THREE.CylinderGeometry(0.22, 0.24, 0.16, 28), toon(o.hatColor || '#c8233a'), 0.016); g.add(c);
    g.position.set(0.12, 0.47, 0.02); g.rotation.z = -0.25;
  } else if (kind === 'cap') {
    const c = inked(new THREE.SphereGeometry(0.52, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.3), toon(o.hatColor || '#c23b2e', { side: THREE.DoubleSide }), 0.016); g.add(c);
    const vis = inked(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 24, 1, false, -Math.PI / 2, Math.PI), toon(o.hatColor || '#c23b2e'), 0.012); vis.position.set(0, 0.02, 0.38); g.add(vis);
    g.position.y = 0.06;
  }
  return g;
}
function hairMesh(o) {
  const g = new THREE.Group(); const m = toon(o.hair, { side: THREE.DoubleSide });
  const style = o.hairStyle || 'short';
  const cap = inked(new THREE.SphereGeometry(0.515, 40, 20, 0, Math.PI * 2, 0, style === 'bob' ? Math.PI * 0.62 : Math.PI * 0.42), m, 0.016);
  g.add(cap);
  if (style === 'short') { // a fringe over the forehead
    const f = inked(new THREE.SphereGeometry(0.2, 16, 10), m, 0.014); f.scale.set(1.5, 0.6, 0.7); f.position.set(-0.12, 0.33, 0.33); f.rotation.z = 0.4; g.add(f);
  }
  if (style === 'bob') { cap.rotation.x = -0.62; }
  return g;
}

// ---------- props held in hands ----------
export const PROPS = {};
export function tray(food = 'omelet') {
  const g = new THREE.Group();
  const t = inkBox(0.56, 0.035, 0.38, toon('#c9cdd3'), 0.012); g.add(t);
  const plate = inked(new THREE.CylinderGeometry(0.15, 0.13, 0.03, 28), toon('#ffffff'), 0.01); plate.position.set(-0.08, 0.03, 0); g.add(plate);
  g.add(food === 'none' ? new THREE.Group() : foodMesh(food, -0.08, 0.06));
  const cup = inked(new THREE.CylinderGeometry(0.05, 0.04, 0.1, 16), toon('#f1f1f1'), 0.01); cup.position.set(0.18, 0.07, -0.08); g.add(cup);
  const bun = inked(new THREE.SphereGeometry(0.05, 12, 8), toon('#d9a65b'), 0.008); bun.scale.y = 0.7; bun.position.set(0.18, 0.05, 0.09); g.add(bun);
  return g;
}
export function foodMesh(food, x = 0, y = 0) {
  const g = new THREE.Group();
  if (food === 'omelet') {
    const o = inked(new THREE.SphereGeometry(0.12, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon('#ffd23f'), 0.01); o.scale.set(1, 0.45, 0.7); g.add(o);
    const ham = inked(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 16), toon('#f08ca0'), 0.006); ham.position.set(0.02, 0.055, 0); g.add(ham);
  } else if (food === 'steak') {
    const s = inked(new THREE.SphereGeometry(0.12, 20, 10), toon('#8a4a2a'), 0.01); s.scale.set(1.1, 0.28, 0.75); g.add(s);
    for (let i = -1; i <= 1; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.01, 0.015), flat('#3a1a0c')); l.position.set(0, 0.035, i * 0.04); l.rotation.y = 0.5; g.add(l); }
  } else if (food === 'fish') {
    const s = inked(new THREE.SphereGeometry(0.12, 20, 10), toon('#f2a06a'), 0.01); s.scale.set(1.2, 0.25, 0.6); g.add(s);
    const l = inked(new THREE.SphereGeometry(0.04, 10, 8), toon('#f4e04d'), 0.006); l.position.set(0.1, 0.03, 0.02); g.add(l);
  } else if (food === 'chicken') {
    const s = inked(new THREE.SphereGeometry(0.09, 16, 10), toon('#c8823e'), 0.01); s.scale.set(1.1, 0.7, 0.8); g.add(s);
    const b = inked(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), toon('#fff6e4'), 0.006); b.rotation.z = Math.PI / 2; b.position.set(0.12, 0, 0); g.add(b);
  } else if (food === 'egg') {
    const s = inked(new THREE.SphereGeometry(0.06, 16, 12), toon('#fff6ea'), 0.008); s.scale.y = 1.25; g.add(s);
  } else if (food === 'pan') {
    const p = inked(new THREE.CylinderGeometry(0.17, 0.14, 0.05, 28), toon('#2c2c30'), 0.01); g.add(p);
    const h = inkBox(0.32, 0.03, 0.05, toon('#2c2c30'), 0.008); h.position.set(0.32, 0.02, 0); g.add(h);
    const o = foodMesh('omelet'); o.position.y = 0.03; g.add(o);
  } else if (food === 'whisk') {
    const h = inked(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8), toon('#8b5a2b'), 0.006); g.add(h);
    const w = inked(new THREE.SphereGeometry(0.06, 10, 8), toon('#cfd3d8', { wireframe: true }), 0); w.scale.y = 1.6; w.position.y = 0.17; g.add(w);
  }
  if (food === 'nasi') {
    const p = inked(new THREE.CylinderGeometry(0.27, 0.2, 0.05, 32), toon('#3f78b5'), 0.012); g.add(p);
    const p2 = inked(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 32), toon('#ffffff'), 0); p2.position.y = 0.03; g.add(p2);
    const r = inked(new THREE.SphereGeometry(0.14, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#fffdf2'), 0.01); r.position.set(-0.04, 0.04, 0); r.scale.y = 0.9; g.add(r);
    const f = inked(new THREE.SphereGeometry(0.07, 16, 10), toon('#d9822b'), 0.008); f.scale.set(1.3, 0.45, 0.7); f.position.set(0.12, 0.06, 0.05); g.add(f);
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false })); s.frustumCulled = false;
      const up = () => { const k = ((window.T || 0) * 0.55 + i / 6) % 1; s.position.set(-0.04 + Math.sin(k * 7 + i) * 0.05, 0.18 + k * 0.38, 0); s.scale.setScalar(0.6 + k * 1.3); s.material.opacity = 0.5 * (1 - k); s.updateMatrixWorld(); };
      up(); s.onBeforeRender = () => {}; s.userData.up = up; g.add(s); }
  }
  g.position.set(x, y, 0); return g;
}

// ---------- the character ----------
// o: {shirt, pants, skin, hair, hairStyle, hat, hatColor, tie, jacket, collar, apron, stripes, buttons, belt, wings, scale, glasses, bandage}
export class Ballhead {
  constructor(o = {}) {
    this.o = { shirt: '#3d6fb6', pants: '#15151a', skin: '#fbf7ee', ...o };
    const O = this.o;
    this.seed = hash(O.seed || Math.random() * 1000);
    this.root = new THREE.Group();
    this.body = new THREE.Group(); this.root.add(this.body);
    // torso (seam turned to the back so the outfit front is whole)
    const tg = new THREE.CapsuleGeometry(0.28, 0.16, 10, 28);
    this.torso = inked(tg, toon('#ffffff', { map: outfitTex(O) }), 0.022);
    this.torso.children.forEach((m) => { m.rotation.y = Math.PI; });
    this.torso.scale.set(1, 1, 0.82);
    this.body.add(this.torso);
    if (O.gamis) { // long dress with a flat apron
      const sk = inked(new THREE.CylinderGeometry(0.265, 0.4, 0.74, 40), toon(O.gamis), 0.022); sk.position.y = 0.66; sk.scale.z = 0.84; this.body.add(sk);
      if (O.celemek) { const ap = new THREE.Mesh(new THREE.CylinderGeometry(0.292, 0.405, 0.6, 24, 1, true, -0.62, 1.24), toon(O.celemek, { side: THREE.DoubleSide })); ap.position.y = 0.69; ap.scale.z = 0.86; this.body.add(ap); }
    }
    // head
    this.head = new THREE.Group(); this.body.add(this.head);
    this.headMat = toon(O.skin);
    this.headMesh = inked(new THREE.SphereGeometry(0.5, 48, 32), this.headMat, 0.024); this.head.add(this.headMesh);
    this.fc = document.createElement('canvas'); this.fc.width = this.fc.height = 512; this.fctx = this.fc.getContext('2d');
    this.ftex = new THREE.CanvasTexture(this.fc); this.ftex.colorSpace = THREE.SRGBColorSpace; this.ftex.anisotropy = 8;
    const A = THREE.MathUtils.degToRad(68), Bv = THREE.MathUtils.degToRad(58);
    const fg = new THREE.SphereGeometry(0.503, 40, 30, Math.PI / 2 - A, 2 * A, Math.PI / 2 - Bv, 2 * Bv);
    this.face = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: this.ftex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.head.add(this.face);
    if (O.hair) this.head.add(hairMesh(O));
    if (O.hat) this.head.add(hat(O.hat, O));
    if (O.glasses) { for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 8, 24), BLACK); r.position.set(sx * 0.145, 0.06, 0.47); r.rotation.y = sx * 0.28; this.head.add(r); } }
    if (O.masker) { // diving mask pushed up on the forehead, with a strap
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.03, 8, 48), toon('#22252b')); strap.rotation.x = Math.PI / 2 - 0.5; strap.position.y = 0.2; this.head.add(strap);
      const fr = inked(new THREE.BoxGeometry(0.46, 0.2, 0.1), toon(O.masker), 0.014); fr.position.set(0, 0.36, 0.36); fr.rotation.x = -0.75; this.head.add(fr);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.13, 0.02), toon('#9fdcf2')); gl.position.set(0, 0.395, 0.405); gl.rotation.x = -0.75; this.head.add(gl);
    }
    if (O.peci) { const p = inked(new THREE.CylinderGeometry(0.4, 0.43, 0.26, 36), toon(O.peci), 0.016); p.position.y = 0.48; p.rotation.x = -0.08; this.head.add(p); }
    // limbs (thin ink sticks), hands, feet
    const stick = () => { const m = new THREE.Mesh(limbGeo, BLACK); m.castShadow = true; this.root.add(m); return m; };
    // clothed limb segment: a coloured tube with an ink edge (scaled together by setLimb)
    const cloth = (color) => { const m = new THREE.Mesh(limbGeo, toon(color)); m.castShadow = true; const o = new THREE.Mesh(limbGeo, flat(INK, { side: THREE.BackSide })); o.scale.set(1.2, 1.02, 1.2); m.add(o); this.root.add(m); return m; };
    const ball = (r, mat = BLACK) => { const m = new THREE.Mesh(ballGeo, mat); m.scale.setScalar(r); m.castShadow = true; this.root.add(m); return m; };
    this.arm = { L: [stick(), stick(), ball(0.024)], R: [stick(), stick(), ball(0.024)] };
    this.hand = { L: ball(0.052), R: ball(0.052) };
    this.leg = { L: [stick(), stick(), ball(0.026)], R: [stick(), stick(), ball(0.026)] };
    this.foot = { L: ball(1), R: ball(1) };
    if (O.sepatu) for (const s of ['L', 'R']) this.foot[s].material = toon(O.sepatu);
    this.celana = null; this.lengan = null;
    if (O.celana) {
      this.celana = { L: [cloth(O.celana), O.celanaPendek ? null : cloth(O.celana), ball(0.05, toon(O.celana))], R: [cloth(O.celana), O.celanaPendek ? null : cloth(O.celana), ball(0.05, toon(O.celana))] };
      const waist = inked(new THREE.SphereGeometry(0.25, 28, 18), toon(O.celana), 0.018); waist.scale.set(1.04, 0.62, 0.86); waist.position.y = 0.8; this.body.add(waist);
    }
    if (O.lengan) this.lengan = { L: cloth(O.lengan), R: cloth(O.lengan) }; // short sleeve only; the arm stays a stick
    for (const s of ['L', 'R']) this.foot[s].scale.set(0.07, 0.045, 0.12);
    if (O.bandage) { this.band = new THREE.Group(); const b = inked(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 14), toon('#f7f4ea'), 0.01); b.rotation.z = Math.PI / 2; this.band.add(b); const dot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), flat('#d63a3a')); dot.position.set(0, 0.04, 0.045); this.band.add(dot); this.hand.R.add(this.band); this.band.scale.setScalar(1 / 0.052); }
    this.held = { L: null, R: null };
    this.faceKey = '';
  }
  hold(side, obj) { // attach a prop to a hand (null to drop)
    if (this.held[side]) this.root.remove(this.held[side]);
    this.held[side] = obj; if (obj) this.root.add(obj);
  }
  // st: {x, z, rot, hip (0.75 stand, 0.48 sit), lean, bob, hands: {L:[x,y,z], R:[x,y,z]}, look: [yaw, pitch, tilt], expr, talk, sick, walk (phase or null), feet: 'stand'|'sit'}
  pose(st, t) {
    const O = this.o, sc = O.scale || 1;
    this.root.position.set(st.x || 0, st.y || 0, st.z || 0); this.root.rotation.y = st.rot || 0; this.root.scale.setScalar(sc);
    const hip = st.hip ?? 0.75; const breathe = Math.sin(t * 2.1 + this.seed * 6) * 0.008;
    const walk = st.walk; const ph = walk == null ? 0 : walk * Math.PI * 2;
    const bob = (st.bob || 0) + (walk == null ? 0 : Math.abs(Math.sin(ph)) * 0.05);
    const by = hip + bob + breathe;
    this.body.position.set(0, by - 0.75, 0); this.body.rotation.x = st.lean || 0; this.body.rotation.z = st.sway || 0;
    this.torso.position.y = 1.08;
    this.head.position.y = 1.86;
    const lk = st.look || [0, 0, 0];
    this.head.rotation.set(lk[1] + (st.nod || 0), lk[0], lk[2]);
    // squash on emphasis
    const sq = st.squash || 0; this.head.scale.set(1 + sq * 0.06, 1 - sq * 0.08, 1 + sq * 0.06);
    // skin tint (sick)
    this.headMat.color.set(O.skin).lerp(new THREE.Color('#a8d17a'), clamp(st.sick || 0));
    // arms: shoulder in body space -> root space
    this.body.updateMatrix();
    const toRoot = (v) => v.clone().applyMatrix4(this.body.matrix);
    for (const s of ['L', 'R']) {
      const sx = s === 'L' ? 1 : -1; // character's left is +x (facing +z)
      const sh = toRoot(V(sx * 0.25, 1.24, 0));
      let tg = st.hands && st.hands[s] ? V(...st.hands[s]) : V(sx * 0.34, by - 0.02 + Math.sin(ph) * 0, Math.sin(ph + (s === 'L' ? 0 : Math.PI)) * 0.16 * (walk == null ? 0 : 1) + 0.04);
      const [el, hd] = ik2(sh, tg, 0.33, 0.33, V(sx * 0.8, -0.6, -0.5));
      const [a, b, j] = this.arm[s];
      setLimb(a, sh, el, 0.022); setLimb(b, el, hd, 0.022); j.position.copy(el);
      this.hand[s].position.copy(hd);
      if (this.lengan) setLimb(this.lengan[s], sh, sh.clone().lerp(el, 0.6), 0.048);
      if (this.held[s]) { this.held[s].position.copy(hd); const hr = st.holdRot && st.holdRot[s]; this.held[s].rotation.set(...(hr || [0, 0, 0])); }
      // legs
      const hp = V(sx * 0.12, by - 0.03, 0);
      let ft;
      if (st.feet === 'sit') ft = V(sx * 0.15, 0.06, 0.42);
      else if (walk != null) { const k = Math.sin(ph + (s === 'L' ? 0 : Math.PI)); ft = V(sx * 0.12, 0.06 + Math.max(0, k) * 0.12, k * 0.2); }
      else ft = V(sx * 0.13 + (st.wide || 0) * sx, 0.06, 0);
      const [kn, fe] = ik2(hp, ft, 0.355, 0.355, V(0, 0.2, 1));
      const [la, lb, lj] = this.leg[s];
      setLimb(la, hp, kn, 0.024); setLimb(lb, kn, fe, 0.024); lj.position.copy(kn);
      this.foot[s].position.copy(fe).add(V(0, -0.02, 0.05));
      if (this.celana) { const [u, l, jn] = this.celana[s]; setLimb(u, hp, l ? kn : hp.clone().lerp(kn, 0.9), l ? 0.054 : 0.06); if (l) { setLimb(l, kn, kn.clone().lerp(fe, 0.88), 0.047); jn.position.copy(kn); } else jn.position.copy(hp); }
    }
    // face
    const blink = ((t + this.seed * 7) % 3.3) < 0.12;
    const lip = st.amp != null;
    const talk = lip ? clamp(st.amp) : st.talk ? clamp(0.35 + 0.65 * Math.abs(Math.sin(t * 17 + this.seed * 9)) * (0.6 + 0.4 * Math.sin(t * 5.3))) : 0;
    const chew = Math.abs(Math.sin(t * 9));
    const f = { lip, expr: st.expr || 'neutral', blink, talk: Math.round(talk * 6) / 6, chew: Math.round(chew * 4) / 4 };
    const key = JSON.stringify(f);
    if (key !== this.faceKey) { this.faceKey = key; drawFace(this.fctx, f); this.ftex.needsUpdate = true; }
  }
}
