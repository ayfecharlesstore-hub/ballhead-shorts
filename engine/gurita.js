// ballhead-shorts: cartoon octopus (gurita), fish, seaweed. Pure functions of time (window.T).
// Octopus state is keyed in GLOBAL seconds: keys: [[t, {x,y,z,ry,rx,rz, mode:'sit'|'swim'|'crawl'|'float', expr, look:[x,y], up:[arm indices], see, stop, flowGill, flowBody, glow, brain, wave, d}]]
import { THREE, toon, flat, inked, outlineMat, canvasTex, clamp, ease, lerp, hash } from './toon.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const INK = '#15151a';

// ---------- a heart (classic shape, extruded) ----------
const heartShape = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.9); s.bezierCurveTo(-0.2, -0.55, -1.0, -0.25, -1.0, 0.25); s.bezierCurveTo(-1.0, 0.75, -0.35, 0.95, 0, 0.5); s.bezierCurveTo(0.35, 0.95, 1.0, 0.75, 1.0, 0.25); s.bezierCurveTo(1.0, -0.25, 0.2, -0.55, 0, -0.9); return s; })();
const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.18, bevelSegments: 4, curveSegments: 20 }); heartGeo.center();
export function heart(color = '#ff3d5e', size = 0.2) {
  const g = new THREE.Group(); const m = inked(heartGeo, toon(color), 0.06); g.add(m); g.scale.setScalar(size); g.userData.mat = m.userData.mesh.material; return g;
}

export function shell(o = {}) { const col = typeof o === 'string' ? o : o.col || '#ffd9c4'; const g = new THREE.Group(); const s = inked(new THREE.SphereGeometry(0.12, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(col), 0.012); s.scale.set(1, 0.5, 1); g.add(s); for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.06, 0.12), flat('#c98a6a')); r.position.y = 0.03; r.rotation.y = (i / 7) * Math.PI; g.add(r); } return g; }
// ---------- dynamic tapered tube along a spine, with a fixed side frame ----------
function makeTube(N, R, colTop, colUnder) {
  const pos = new Float32Array(N * R * 3), col = new Float32Array(N * R * 3), idx = [];
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < R; j++) { const a = i * R + j, b = i * R + (j + 1) % R, c = (i + 1) * R + j, d = (i + 1) * R + (j + 1) % R; idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
  geo.userData = { N, R, top: new THREE.Color(colTop), under: new THREE.Color(colUnder) };
  return geo;
}
const _c = new THREE.Color(), _g = new THREE.Color('#ffe14a');
function fillTube(geo, pts, rad, lat, nUp, glow = 0) {
  const { N, R, top, under } = geo.userData; const P = geo.attributes.position.array, C = geo.attributes.color.array;
  for (let i = 0; i < N; i++) {
    const p = pts[i], tA = pts[Math.min(N - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
    const nrm = tA.clone().cross(lat).normalize(); const b = lat;
    for (let j = 0; j < R; j++) {
      const a = (j / R) * Math.PI * 2; const dir = nrm.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a));
      const k = (i * R + j) * 3; P[k] = p.x + dir.x * rad[i]; P[k + 1] = p.y + dir.y * rad[i]; P[k + 2] = p.z + dir.z * rad[i];
      const u = clamp((-dir.dot(nUp[i]) - 0.15) * 2.2); _c.copy(top).lerp(under, u);
      const gl = clamp(glow * 1.25 - (1 - i / N) * 0.25); if (gl > 0) _c.lerp(_g, gl * (0.7 + 0.3 * Math.sin((window.T || 0) * 12 - i * 0.8)));
      C[k] = _c.r; C[k + 1] = _c.g; C[k + 2] = _c.b;
    }
  }
  geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
}

// ---------- face on the mantle ----------
function drawOctoFace(g, s) {
  const S = 512; g.clearRect(0, 0, S, S); g.lineCap = 'round'; g.lineJoin = 'round';
  const e = s.expr, ey = 215, ex = 92, lx = s.look[0] * 22, ly = -s.look[1] * 16;
  for (const sx of [-1, 1]) {
    const cx = 256 + sx * ex;
    if (s.blink || (e === 'wink' && sx > 0)) { g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(cx, ey + 6, 40, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); continue; }
    const rw = e === 'shocked' ? 62 : 54, rh = e === 'shocked' ? 72 : 64;
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.ellipse(cx, ey, rw, rh, 0, 0, 7); g.fill(); g.stroke();
    const pr = e === 'shocked' ? 20 : 30; g.fillStyle = INK; g.beginPath(); g.ellipse(cx + lx, ey + 8 + ly, pr, pr * 1.15, 0, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx + lx - 9, ey - 4 + ly, pr * 0.32, 0, 7); g.fill();
    if (e === 'sleepy' || e === 'tired') { g.fillStyle = s.skin; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.ellipse(cx, ey - 14, rw + 6, rh * 0.62, 0, Math.PI, 2 * Math.PI); g.fill(); g.beginPath(); g.moveTo(cx - rw - 4, ey - 12); g.lineTo(cx + rw + 4, ey - 12); g.stroke(); }
    if (e === 'angry' || e === 'worried' || e === 'tired') { g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); const w = e === 'angry' ? 1 : -1; g.moveTo(cx - 44 * sx, ey - 92 + w * 14); g.lineTo(cx + 36 * sx, ey - 92 - w * 14); g.stroke(); }
  }
  if (e === 'happy' || e === 'wink') { g.fillStyle = 'rgba(255,110,140,0.45)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(256 + sx * 150, ey + 70, 34, 18, 0, 0, 7); g.fill(); } }
  g.strokeStyle = INK; g.fillStyle = '#7a2230'; g.lineWidth = 12; const my = ey + 96;
  if (s.talk > 0.05) { g.beginPath(); g.ellipse(256, my, 28, 6 + 26 * s.talk, 0, 0, 7); g.fill(); g.stroke(); }
  else if (e === 'shocked') { g.beginPath(); g.ellipse(256, my + 4, 22, 28, 0, 0, 7); g.fill(); g.stroke(); }
  else if (e === 'tired' || e === 'sleepy') { g.beginPath(); g.moveTo(226, my + 6); g.quadraticCurveTo(256, my - 8, 286, my + 6); g.stroke(); }
  else if (e === 'worried') { g.beginPath(); g.moveTo(228, my + 4); g.quadraticCurveTo(256, my - 10, 284, my + 4); g.stroke(); }
  else { g.beginPath(); g.moveTo(222, my - 6); g.quadraticCurveTo(256, my + 26, 290, my - 6); g.stroke(); }
}

// ---------- the octopus ----------
const NUMK = ['x', 'y', 'z', 'ry', 'rx', 'rz', 'see', 'stop', 'flowGill', 'flowBody', 'glow', 'brain', 'wave', 'scale', 'swim', 'crawl', 'tired'];
export function gurita(o = {}) {
  const skin = o.skin || '#ef7b5c', under = o.under || '#ffd2c2';
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  // mantle (head)
  const mantle = new THREE.Group(); mantle.position.y = 0.95; mantle.rotation.x = -0.12; body.add(mantle);
  const mGeo = new THREE.SphereGeometry(0.5, 48, 32);
  const mMat = toon(skin); const mMesh = new THREE.Mesh(mGeo, mMat); mMesh.castShadow = true; mMesh.scale.set(1, 1.18, 0.95); mantle.add(mMesh);
  const mOut = new THREE.Mesh(mGeo, outlineMat(0.022)); mOut.scale.copy(mMesh.scale); mantle.add(mOut);
  const inner = new THREE.Mesh(mGeo, flat('#ffb3a6', { transparent: true, opacity: 0.0, side: THREE.BackSide, depthWrite: false })); inner.scale.copy(mMesh.scale).multiplyScalar(0.985); mantle.add(inner);
  // spots
  const spotMat = toon(o.spot || '#d65a43'); const spots = [];
  for (let i = 0; i < 9; i++) { const a = hash(i, 3) * Math.PI * 2, b = 0.15 + hash(i, 4) * 0.7; const s = new THREE.Mesh(new THREE.SphereGeometry(0.045 + 0.04 * hash(i, 5), 12, 8), spotMat); s.scale.z = 0.35; const p = V(Math.cos(a) * Math.sin(b * 1.6), Math.cos(b * 1.6), Math.sin(a) * Math.sin(b * 1.6)).multiplyScalar(0.5); if (p.z > 0.25 && p.y < 0.2) continue; s.position.set(p.x, p.y * 1.18, p.z * 0.95); s.lookAt(p.clone().multiplyScalar(3)); mantle.add(s); spots.push(s); }
  // face (canvas on the front)
  const fc = document.createElement('canvas'); fc.width = fc.height = 512; const fx = fc.getContext('2d');
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  const A = THREE.MathUtils.degToRad(70), Bv = THREE.MathUtils.degToRad(60);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.503, 40, 30, Math.PI / 2 - A, 2 * A, Math.PI / 2 - Bv + 0.25, 2 * Bv), new THREE.MeshBasicMaterial({ map: ftex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.scale.copy(mMesh.scale); mantle.add(face);
  // insides (visible when see > 0)
  const insides = new THREE.Group(); mantle.add(insides);
  const hB = [heart('#ff5a78', 0.075), heart('#ff5a78', 0.075)], hS = heart('#ff2d55', 0.13);
  hB[0].position.set(0.25, 0.14, -0.02); hB[1].position.set(-0.25, 0.14, -0.02); hS.position.set(0, 0.3, 0.02); for (const h of [...hB, hS]) insides.add(h);
  const gills = []; for (const sx of [-1, 1]) { const gl = inked(new THREE.SphereGeometry(0.1, 16, 10), toon('#ffb9c9'), 0.012); gl.scale.set(0.5, 1.3, 0.5); gl.position.set(sx * 0.37, 0.22, -0.1); gl.rotation.z = sx * 0.35; insides.add(gl); gills.push(gl); }
  const brain = inked(new THREE.SphereGeometry(0.14, 20, 14), toon('#f5a3c7'), 0.012); brain.scale.set(1.3, 0.8, 1); brain.position.set(0, 0.48, -0.1); insides.add(brain);
  const brainGlow = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffe36a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); brainGlow.position.copy(brain.position); insides.add(brainGlow);
  // blood particles (gill loop + to the body)
  const blue = new THREE.MeshBasicMaterial({ color: '#2f6dff' }), blueL = new THREE.MeshBasicMaterial({ color: '#7fc4ff' });
  const pGeo = new THREE.SphereGeometry(0.024, 8, 6);
  const gillLoop = []; for (const sx of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(0, 0.3, 0.02), V(sx * 0.18, 0.2, 0.05), V(sx * 0.25, 0.14, 0), V(sx * 0.36, 0.1, -0.05), V(sx * 0.38, 0.32, -0.08), V(sx * 0.2, 0.38, 0), V(0, 0.3, 0.02)]); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(pGeo, i % 3 ? blue : blueL); insides.add(m); gillLoop.push([m, c, i / 9]); } }
  // arms
  const NA = 8, NS = 22, RS = 10, L = o.armLen || 1.3; const arms = [];
  for (let i = 0; i < NA; i++) {
    const geo = makeTube(NS, RS, skin, under); const mat = toon('#ffffff', { vertexColors: true });
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.frustumCulled = false; body.add(m);
    const ol = new THREE.Mesh(geo, outlineMat(0.016)); ol.frustumCulled = false; body.add(ol);
    const suck = []; for (let k = 3; k < NS - 2; k += 2) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), toon('#fff0e8')); s.frustumCulled = false; body.add(s); suck.push([s, k]); }
    const flow = []; for (let k = 0; k < 3; k++) { const p = new THREE.Mesh(pGeo, blueL); p.frustumCulled = false; body.add(p); flow.push(p); }
    const spark = []; for (let k = 0; k < 3; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff6b0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; body.add(p); spark.push(p); }
    arms.push({ geo, m, ol, suck, flow, spark, phi: ((i + 0.5) / NA) * Math.PI * 2 + Math.PI / 2, held: null, w: 0 });
  }
  // things held at arm tips
  for (const [i, spec] of Object.entries(o.hold || {})) { const h = typeof spec === 'string' ? (spec === 'heart' ? heart('#ff3d5e', 0.11) : spec === 'kerang' ? shell() : new THREE.Group()) : spec; arms[i].held = h; body.add(h); }
  // everything is a 'card' for the world-ink pass: the octopus keeps its own outlines
  root.traverse((x) => { if (x.isMesh) x.userData.card = true; });

  const keys = (o.keys || []).slice().sort((a, b) => a[0] - b[0]);
  const base = { x: 0, y: 0, z: 0, ry: 0, rx: 0, rz: 0, see: 0, stop: 0, flowGill: 0, flowBody: 0, glow: 0, brain: 0, wave: 1, scale: 1, swim: 0, crawl: 0, tired: 0, expr: 'happy', look: [0, 0], up: [], talk: null, glowArms: null, ...o.state };
  const upW = new Array(NA).fill(0);
  let faceKey = '';
  const seed = hash(o.seed || 3);
  function stateAt(t) {
    const st = { ...base, look: [...base.look] }; const up = new Array(NA).fill(0); for (const i of base.up) up[i] = 1;
    for (const [kt, k] of keys) {
      if (kt > t) break; const f = ease((t - kt) / (k.d ?? 0.4));
      for (const [key, v] of Object.entries(k)) {
        if (key === 'd') continue;
        if (NUMK.includes(key)) st[key] = lerp(st[key], v, f);
        else if (key === 'look') st.look = st.look.map((x, j) => lerp(x, v[j], f));
        else if (key === 'up') { for (let i = 0; i < NA; i++) up[i] = lerp(up[i], v.includes(i) ? 1 : 0, f); }
        else st[key] = v;
      }
    }
    st.upW = up; return st;
  }
  function update() {
    const t = window.T || 0; const st = stateAt(t);
    root.position.set(st.x, st.y, st.z); root.rotation.set(st.rx, st.ry, st.rz); root.scale.setScalar(st.scale);
    const sw = st.swim, cr = st.crawl, wv = st.wave;
    // body bob / jet pulse
    const pulse = Math.sin(t * 3.2 + seed * 5); const breathe = Math.sin(t * 2.2 + seed * 3);
    body.position.y = 0.03 * breathe * (1 - sw) + sw * 0.05 * pulse + cr * 0.04 * Math.abs(Math.sin(t * 5));
    mMesh.scale.set(1 + 0.02 * breathe - sw * 0.06 * pulse, 1.18 + sw * (0.12 + 0.06 * pulse), 0.95); mOut.scale.copy(mMesh.scale); face.scale.copy(mMesh.scale); inner.scale.copy(mMesh.scale).multiplyScalar(0.985);
    mantle.rotation.x = -0.12 - sw * 0.25; mantle.rotation.z = 0.04 * Math.sin(t * 1.3 + seed) * (1 - sw);
    // see-through
    const see = st.see; mMat.transparent = see > 0.01; mMat.opacity = 1 - 0.68 * see; mMat.depthWrite = see < 0.01; mOut.visible = see < 0.5; insides.visible = see > 0.02; inner.material.opacity = 0.18 * see;
    for (const s of spots) s.visible = see < 0.4; face.material.opacity = 1; face.renderOrder = 2;
    // hearts
    const beat = (ph) => { const x = (t * 1.6 + ph) % 1; return x < 0.12 ? Math.sin(x / 0.12 * Math.PI) : x > 0.22 && x < 0.32 ? 0.5 * Math.sin((x - 0.22) / 0.1 * Math.PI) : 0; };
    hB.forEach((h, i) => h.scale.setScalar(0.075 * (1 + 0.28 * beat(0.5 + i * 0.03))));
    hS.scale.setScalar(0.13 * (1 + 0.3 * beat(0) * (1 - st.stop))); hS.userData.mat.color.set('#ff2d55').lerp(new THREE.Color('#8b8796'), st.stop);
    for (const h of Object.values(o.hold || {})) if (h === 'heart') {} // static spec
    gillLoop.forEach(([m, c, ph]) => { const p = c.getPointAt((t * 0.35 + ph) % 1); m.position.copy(p); m.visible = st.flowGill > 0.05; m.scale.setScalar(st.flowGill); });
    brainGlow.visible = st.brain > 0.05 && see > 0.05; brain.visible = st.brain > 0.05; gills.forEach((x) => { x.visible = st.flowGill > 0.05; }); brainGlow.material.opacity = 0.4 * st.brain * (0.75 + 0.25 * Math.sin(t * 9)); brain.scale.set(1.3 * (1 + 0.08 * st.brain * Math.sin(t * 9)), 0.8, 1);
    // arms
    for (let i = 0; i < NA; i++) {
      const A2 = arms[i]; const uw = st.upW[i]; const phi = A2.phi;
      const rh = V(Math.cos(phi), 0, Math.sin(phi)); const lat = V(-Math.sin(phi), 0, Math.cos(phi));
      const gait = cr * Math.sin(t * 5 + i * Math.PI / 2);
      const th0 = lerp(lerp(-0.5 + 0.25 * gait, -1.48 + 0.05 * Math.sin(i * 2.3), sw), 1.05, uw);
      const curl = lerp(lerp(2.6 + 0.6 * Math.sin(i * 1.7), 0.35 + 0.5 * (0.5 + 0.5 * pulse), sw), -0.55, uw);
      const wav = lerp(lerp(0.35, 0.5, sw), 0.22, uw) * wv;
      const ringR = lerp(0.27, 0.2, sw); const rootP = rh.clone().multiplyScalar(ringR).add(V(0, 0.5 - 0.04 * sw, 0)); rootP.y += body.position.y;
      const pts = [], rad = [], nUp = []; let p = rootP.clone(); let rr = 0, yy = 0;
      const tired = st.tired;
      for (let k = 0; k < NS; k++) {
        const s = k / (NS - 1);
        const th = th0 + curl * Math.pow(s, 1.5) + wav * Math.sin(Math.PI * 2 * (1.2 * s - (0.55 + sw * 0.4) * t) + i * 0.9) * s - tired * 0.3 * s;
        if (k > 0) { rr += Math.cos(th) * (L / NS); yy += Math.sin(th) * (L / NS); }
        const side = 0.12 * wv * Math.sin(t * 1.4 + i * 1.3 + s * 3) * s * (1 - uw);
        let q = rootP.clone().addScaledVector(rh, rr).addScaledVector(lat, side); q.y = rootP.y + yy;
        if (!sw && !o.noFloor) { const floorY = 0.035 + 0.11 * (1 - s); if (q.y < floorY) q.y = floorY + (floorY - q.y) * 0.08; }
        pts.push(q); rad.push(lerp(0.105, 0.014, Math.pow(s, 0.85)) * (1 - 0.15 * sw));
        nUp.push(rh.clone().multiplyScalar(-Math.sin(th)).add(V(0, Math.cos(th), 0)).normalize());
      }
      const g = st.glowArms ? st.glowArms[i] ?? st.glow : st.glow;
      fillTube(A2.geo, pts, rad, lat, nUp, g);
      A2.suck.forEach(([s, k]) => { const r = rad[k] * 0.42; s.scale.set(r, r * 0.45, r); s.position.copy(pts[k]).addScaledVector(nUp[k], -rad[k] * 0.86); s.quaternion.setFromUnitVectors(V(0, 1, 0), nUp[k].clone().negate()); });
      A2.flow.forEach((m, k) => { const s = ((t * 0.5 + k / 3 + i * 0.13) % 1); const id = Math.floor(s * (NS - 1)); m.position.copy(pts[id]).addScaledVector(nUp[id], rad[id] * 0.9); m.visible = st.flowBody > 0.05; m.scale.setScalar(st.flowBody); });
      A2.spark.forEach((m, k) => { const s = ((t * 0.9 + k / 3 + i * 0.21) % 1); const id = Math.floor(s * (NS - 1)); m.position.copy(pts[id]).addScaledVector(nUp[id], rad[id]); m.visible = g > 0.05; m.material.opacity = g * (1 - s * 0.5); m.scale.setScalar(0.6 + 0.8 * g); });
      if (A2.held) { A2.held.position.copy(pts[NS - 1]).addScaledVector(nUp[NS - 1], 0.06); const pu = 1 + 0.25 * beat(i * 0.17); if (A2.held.userData.mat) A2.held.scale.setScalar(0.11 * pu); A2.held.visible = uw > 0.5; }
    }
    // face
    const blink = ((t + seed * 7) % 3.1) < 0.12;
    const talk = st.talk ? clamp(0.35 + 0.65 * Math.abs(Math.sin(t * 15 + seed * 9))) : 0;
    const f = { expr: st.expr, blink, look: st.look.map((x) => Math.round(x * 10) / 10), talk: Math.round(talk * 5) / 5, skin };
    const key = JSON.stringify(f); if (key !== faceKey) { faceKey = key; drawOctoFace(fx, f); ftex.needsUpdate = true; }
  }
  root.userData.up = update; update();
  return root;
}

// ---------- fish: path in global time ----------
export function fish({ color = '#ffcf3a', stripe = '#2a6fd6', size = 0.25, path = 'circle', c = [0, 1, 0], r = 3, speed = 0.4, ph = 0, from, to, t0 = 0, dur = 5 } = {}) {
  const g = new THREE.Group(); const b = new THREE.Group(); g.add(b);
  const bd = inked(new THREE.SphereGeometry(0.5, 20, 14), toon(color), 0.04); bd.scale.set(1, 0.62, 0.36); b.add(bd);
  const st = new THREE.Mesh(new THREE.SphereGeometry(0.505, 20, 14, 0, Math.PI * 2, 0, Math.PI), toon(stripe)); st.scale.set(0.18, 0.63, 0.37); st.position.x = -0.05; b.add(st);
  const tailS = new THREE.Shape(); tailS.moveTo(0, 0); tailS.lineTo(-0.45, 0.32); tailS.lineTo(-0.38, 0); tailS.lineTo(-0.45, -0.32); tailS.closePath();
  const tail = inked(new THREE.ShapeGeometry(tailS), toon(stripe, { side: THREE.DoubleSide }), 0.03); tail.position.x = -0.42; b.add(tail);
  for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), flat('#ffffff')); e.position.set(0.28, 0.08, sz * 0.15); b.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 6), flat(INK)); p.position.set(0.33, 0.08, sz * 0.19); b.add(p); }
  g.scale.setScalar(size * 2);
  g.traverse((x) => { if (x.isMesh) x.userData.card = true; });
  const prev = V();
  g.userData.up = () => {
    const t = window.T || 0; let p;
    if (path === 'line') { const k = clamp((t - t0) / dur); p = V(...from).lerp(V(...to), k); }
    else { const a = t * speed + ph; p = V(c[0] + Math.cos(a) * r, c[1] + Math.sin(a * 2.3) * 0.25, c[2] + Math.sin(a) * r * 0.6); }
    const q = (() => { const tt = t + 0.05; if (path === 'line') { const k = clamp((tt - t0) / dur); return V(...from).lerp(V(...to), k); } const a = tt * speed + ph; return V(c[0] + Math.cos(a) * r, c[1] + Math.sin(a * 2.3) * 0.25, c[2] + Math.sin(a) * r * 0.6); })();
    g.position.copy(p); const d = q.sub(p); if (d.lengthSq() > 1e-8) g.rotation.y = Math.atan2(-d.z, d.x);
    tail.rotation.y = Math.sin(t * 12 + ph * 5) * 0.5; b.rotation.z = Math.sin(t * 6 + ph) * 0.05;
  };
  g.userData.up();
  return g;
}

// ---------- seaweed: swaying tube ----------
export function seaweed({ h = 2.2, color = '#3fa35a', color2 = '#7fd26a', ph = 0, r = 0.06 } = {}) {
  const NS = 16, RS = 8; const geo = makeTube(NS, RS, color, color2); const g = new THREE.Group();
  const m = new THREE.Mesh(geo, toon('#ffffff', { vertexColors: true })); m.frustumCulled = false; g.add(m);
  const ol = new THREE.Mesh(geo, outlineMat(0.012)); ol.frustumCulled = false; g.add(ol);
  const leaves = []; for (let k = 3; k < NS; k += 3) { const l = inked(new THREE.SphereGeometry(0.1, 10, 6), toon(color2), 0.01); l.scale.set(1.6, 0.35, 0.6); g.add(l); leaves.push([l, k]); }
  g.traverse((x) => { if (x.isMesh) x.userData.card = true; });
  const lat = V(0, 0, 1);
  g.userData.up = () => {
    const t = window.T || 0; const pts = [], rad = [], nUp = [];
    for (let k = 0; k < NS; k++) { const s = k / (NS - 1); pts.push(V(Math.sin(t * 1.1 + ph + s * 2.5) * 0.35 * s * s + Math.sin(t * 2.3 + ph) * 0.05 * s, s * h, Math.sin(t * 0.8 + ph * 2 + s * 2) * 0.15 * s)); rad.push(r * (1 - 0.6 * s)); nUp.push(V(1, 0, 0)); }
    fillTube(geo, pts, rad, lat, nUp, 0);
    leaves.forEach(([l, k], j) => { l.position.copy(pts[k]); l.position.x += (j % 2 ? 1 : -1) * 0.1; l.rotation.z = (j % 2 ? -1 : 1) * 0.5 + Math.sin(t * 1.5 + j) * 0.2; });
  };
  g.userData.up();
  return g;
}
