// ballhead-shorts: places. Every set returns a THREE.Group with its own lights; characters stand at y=0, facing +z (the camera side).
import { THREE, toon, flat, inked, inkBox, canvasTex, hash, foodMesh, tray } from './toon.js';
import * as P from './paint.js';

const painted = (c, rx = 1, ry = 1, color = '#ffffff') => toon(color, { map: P.tex(c, rx, ry) });
const PB = (w, h, d, mat) => inkBox(w, h, d, mat, 0.012);
const glow = (rgb, a, size) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: P.tex(P.radial(rgb, a)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); return m; };
const motes = (n, box, color = '#fff2cc') => { const g = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false });
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.008 + 0.008 * hash(i, 8), 6, 4), mat); m.userData.up = () => { const t = window.T || 0; m.position.set(box[0] + (hash(i, 1) - 0.5) * box[3] + Math.sin(t * 0.4 + i) * 0.12, box[1] + ((hash(i, 2) + t * 0.02) % 1 - 0.5) * box[4], box[2] + (hash(i, 3) - 0.5) * box[5]); m.updateMatrixWorld(); }; g.add(m); } return g; };

const B = (w, h, d, c, th = 0.02) => inkBox(w, h, d, toon(c), th);
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

export function lights(g, { sky = '#fff3e0', ground = '#5a4a5a', key = '#ffe2b8', keyI = 2.2, keyPos = [3, 6, 5], amb = 0.35, hemi = 1.2, shadow = true } = {}) {
  g.add(new THREE.HemisphereLight(sky, ground, hemi));
  g.add(new THREE.AmbientLight('#ffffff', amb));
  const d = new THREE.DirectionalLight(key, keyI); d.position.set(...keyPos);
  if (shadow) { d.castShadow = true; d.shadow.mapSize.set(2048, 2048); const c = d.shadow.camera; c.left = -6; c.right = 6; c.top = 6; c.bottom = -6; c.near = 0.5; c.far = 30; d.shadow.bias = -0.0006; d.shadow.normalBias = 0.02; }
  g.add(d); g.add(d.target); return d;
}
// a text sign (canvas) on a plane
export function sign(text, { w = 1.6, h = 0.45, bg = '#f6efe0', fg = '#20242c', border = '#20242c', font = 900, size = 0.62 } = {}) {
  const tex = canvasTex(1024, Math.round(1024 * h / w), (g, W, H) => {
    g.fillStyle = border; g.fillRect(0, 0, W, H); g.fillStyle = bg; g.fillRect(14, 14, W - 28, H - 28);
    g.fillStyle = fg; g.font = `${font} ${Math.round(H * size)}px Poppins, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + H * 0.04);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: tex }));
}
const tiles = (c1, c2, n = 8) => canvasTex(512, 512, (g, W) => { g.fillStyle = c1; g.fillRect(0, 0, W, W); g.strokeStyle = c2; g.lineWidth = 6; for (let i = 0; i <= n; i++) { const p = (i / n) * W; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, W); g.moveTo(0, p); g.lineTo(W, p); g.stroke(); } });
const planks = (c1, c2) => canvasTex(512, 512, (g, W) => { g.fillStyle = c1; g.fillRect(0, 0, W, W); g.strokeStyle = c2; g.lineWidth = 5; for (let i = 0; i < 8; i++) { const y = i * 64; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); const x = (hash(i, 3) * W) | 0; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } });
const carpet = (c1, c2) => canvasTex(256, 256, (g, W) => { g.fillStyle = c1; g.fillRect(0, 0, W, W); g.fillStyle = c2; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32, 10, 0, 7); g.fill(); } });
function floorWall(g, { w = 10, d = 10, h = 5, floorTex, wallTex, wallColor = '#e8d7b8', floorColor = '#a5714a', back = -2.5 }) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(floorTex ? '#ffffff' : floorColor, { map: floorTex || null })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon(wallTex ? '#ffffff' : wallColor, { map: wallTex || null })); bw.position.set(0, h / 2, back); bw.receiveShadow = true; g.add(bw);
  for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(d, h), toon(wallTex ? '#ffffff' : wallColor, { map: wallTex || null })); sw.position.set(sx * w / 2, h / 2, back + d / 2); sw.rotation.y = -sx * Math.PI / 2; sw.receiveShadow = true; g.add(sw); }
}
// sky backdrop texture (vertical gradient + clouds)
export function skyTex(top = '#5aa7e8', bottom = '#ffd7a8', clouds = true) {
  return canvasTex(1024, 1024, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (clouds) { g.fillStyle = 'rgba(255,255,255,0.92)'; for (let i = 0; i < 14; i++) { const x = hash(i, 1) * W, y = H * (0.45 + 0.5 * hash(i, 2)), r = 40 + 70 * hash(i, 3); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + (k - 2) * r * 0.7, y - Math.sin(k) * r * 0.3, r * (0.6 + 0.3 * hash(i, k)), 0, 7); g.fill(); } } }
  });
}

// ---------- COCKPIT: two seats facing +z, the panel in front of them, side windows with sky ----------
export function cockpit({ alarm = false } = {}) {
  const g = new THREE.Group();
  lights(g, { key: '#ffe9cf', keyPos: [2, 5, 6], keyI: 2.0, hemi: 1.1 });
  floorWall(g, { w: 6, d: 7, h: 4, floorTex: carpet('#3b4250', '#444c5c'), wallColor: '#8a95a8', back: -1.8 });
  // back wall: breaker panels + door
  const brk = canvasTex(512, 256, (c, W, H) => { c.fillStyle = '#4a5363'; c.fillRect(0, 0, W, H); for (let y = 20; y < H; y += 34) for (let x = 20; x < W; x += 30) { c.fillStyle = hash(x, y) > 0.85 ? '#ffcf4a' : '#20242c'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } });
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), toon('#ffffff', { map: brk })); p.position.set(sx * 1.8, 2.3, -1.79); g.add(p); }
  g.add(at(B(1.0, 2.2, 0.06, '#6b7587'), 0, 1.1, -1.76)); g.add(at(B(0.08, 0.3, 0.08, '#c9cdd3'), 0.35, 1.1, -1.7));
  // side windows (sky)
  const sk = skyTex('#4f9de6', '#ffd9ae');
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), flat('#ffffff', { map: sk })); w.position.set(sx * 2.98, 2.1, 0.6); w.rotation.y = -sx * Math.PI / 2; g.add(w); const fr = B(0.06, 1.14, 1.74, '#3a4150'); fr.position.set(sx * 2.97, 2.1, 0.6); g.add(fr); fr.children[0].material.transparent = true; fr.children[0].material.opacity = 0; }
  // seats
  for (const sx of [-1, 1]) { const s = new THREE.Group(); s.add(at(B(0.8, 0.12, 0.7, '#7a5a44'), 0, 0.5, 0)); s.add(at(B(0.8, 1.4, 0.16, '#7a5a44'), 0, 1.15, -0.42)); s.add(at(B(0.12, 0.5, 0.12, '#2c2f36'), 0, 0.22, 0)); s.position.set(sx * 0.62, 0, -0.1); g.add(s); }
  // overhead panel
  const ov = B(3.2, 0.3, 1.2, '#535d6e'); ov.position.set(0, 3.55, 0.2); g.add(ov);
  // instrument panel in front (low, foreground)
  const panel = B(3.6, 0.7, 0.5, '#566074'); panel.position.set(0, 0.45, 1.35); g.add(panel);
  const scr = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#3b7bd8'; c.fillRect(0, 0, W, H / 2); c.fillStyle = '#9a6a3a'; c.fillRect(0, H / 2, W, H / 2); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(60, H / 2); c.lineTo(196, H / 2); c.moveTo(W / 2, H / 2 - 30); c.lineTo(W / 2, H / 2 + 30); c.stroke(); });
  for (const x of [-1.3, -0.45, 0.45, 1.3]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), flat('#ffffff', { map: scr })); s.position.set(x, 0.82, 1.1); s.rotation.x = -0.5; s.rotation.y = Math.PI; g.add(s); }
  const btns = []; for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.07), flat(['#ffcf4a', '#5be37a', '#ff5b5b', '#6ac7ff'][i % 4])); b.position.set(-1.6 + i * 0.19, 0.82, 1.52); g.add(b); btns.push(b); }
  // yokes
  for (const sx of [-1, 1]) { const y = new THREE.Group(); y.add(at(inked(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), toon('#22252b'), 0.008), 0, 0.25, 0)); const h = inked(new THREE.TorusGeometry(0.16, 0.025, 8, 20, Math.PI), toon('#22252b'), 0.008); h.rotation.z = Math.PI; h.position.y = 0.52; y.add(h); y.position.set(sx * 0.62, 0.75, 0.75); y.rotation.x = -0.5; g.add(y); }
  if (alarm) { const r = new THREE.PointLight('#ff2020', 0, 8); r.position.set(0, 3.2, 0.8); g.add(r); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 10), flat('#ff3b3b')); bulb.position.set(0, 3.38, 0.75); g.add(bulb); g.userData.alarm = { r, bulb }; }
  g.userData.update = (t) => { btns.forEach((b, i) => { b.visible = Math.sin(t * 3 + i * 1.7) > -0.6; }); if (g.userData.alarm) { const on = Math.sin(t * 9) > 0; g.userData.alarm.r.intensity = on ? 14 : 0; g.userData.alarm.bulb.material.color.set(on ? '#ff3b3b' : '#5a1a1a'); } };
  g.userData.bg = '#2a2f3a';
  return g;
}

// ---------- CABIN: rows of seats along -z, aisle at x=0, passengers face +z ----------
export function cabin({ rows = 6 } = {}) {
  const g = new THREE.Group();
  lights(g, { key: '#fff1dc', keyPos: [1, 6, 6], keyI: 1.6, hemi: 1.3 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 20), toon('#ffffff', { map: carpet('#2f4c8a', '#3d5c9e') })); fl.material.map.wrapS = fl.material.map.wrapT = THREE.RepeatWrapping; fl.material.map.repeat.set(6, 20); fl.rotation.x = -Math.PI / 2; fl.position.z = -7; fl.receiveShadow = true; g.add(fl);
  const winTex = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#efe9dd'; c.fillRect(0, 0, W, H); const gr = c.createLinearGradient(0, 160, 0, 360); gr.addColorStop(0, '#6fb2ee'); gr.addColorStop(1, '#ffe0b8'); c.fillStyle = gr; c.strokeStyle = '#b8b2a6'; c.lineWidth = 14; c.beginPath(); c.roundRect(170, 150, 170, 220, 70); c.fill(); c.stroke(); }, [20, 1]);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 20, 48, 1, true, -Math.PI * 0.9, Math.PI * 1.8), toon('#ffffff', { map: winTex, side: THREE.BackSide }));
  tube.rotation.x = Math.PI / 2; tube.rotation.y = 0; tube.position.set(0, 1.7, -7); tube.rotation.z = Math.PI; g.add(tube);
  for (const sx of [-1, 1]) { const bin = B(1.3, 0.55, 20, '#f1ece2'); bin.position.set(sx * 1.85, 3.15, -7); g.add(bin); }
  const seatCols = ['#2b5fae', '#2b5fae', '#c8384a'];
  g.userData.seats = [];
  for (let r = 0; r < rows; r++) for (const x of [-1.7, -1.0, 1.0, 1.7]) {
    const z = -0.2 - r * 1.25; const s = new THREE.Group(); const col = seatCols[(r + (x > 0 ? 1 : 0)) % 3];
    s.add(at(B(0.6, 0.14, 0.6, col), 0, 0.46, 0)); s.add(at(B(0.6, 1.0, 0.14, col), 0, 0.95, -0.34)); s.add(at(B(0.6, 0.16, 0.16, '#f1ece2'), 0, 1.5, -0.34)); s.add(at(B(0.1, 0.4, 0.1, '#2c2f36'), 0, 0.2, 0));
    s.position.set(x, 0, z); g.add(s); g.userData.seats.push([x, z]);
  }
  g.userData.bg = '#efe9dd';
  return g;
}

// ---------- KITCHEN (catering): tiled wall, counter, stove, snowy window, sign ----------
export function kitchen({ signText = 'ANCHORAGE', night = true } = {}) {
  const g = new THREE.Group();
  lights(g, { key: '#fff0d6', keyPos: [3, 6, 6], keyI: 2.0, hemi: 1.2 });
  floorWall(g, { w: 10, d: 9, h: 5, floorTex: tiles('#d8d2c4', '#bdb5a4', 8), wallTex: tiles('#d9efe9', '#b5d3cb', 10), back: -2.2 });
  const win = canvasTex(512, 384, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, night ? '#1d2c55' : '#8ec3f0'); gr.addColorStop(1, night ? '#4a5f96' : '#d9ecff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#e8eef8'; c.beginPath(); c.moveTo(0, H); c.lineTo(120, 170); c.lineTo(230, 280); c.lineTo(340, 140); c.lineTo(W, H); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { c.beginPath(); c.arc(hash(i, 5) * W, hash(i, 6) * H, 2 + 3 * hash(i, 7), 0, 7); c.fill(); } });
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.35), flat('#ffffff', { map: win })); w.position.set(1.6, 2.5, -2.18); g.add(w);
  g.add(at(B(1.95, 0.08, 0.1, '#ffffff'), 1.6, 3.2, -2.15)); g.add(at(B(1.95, 0.08, 0.1, '#ffffff'), 1.6, 1.8, -2.15)); g.add(at(B(0.08, 1.4, 0.1, '#ffffff'), 1.6, 2.5, -2.15));
  const sg = sign(signText, { w: 2.2, h: 0.5, bg: '#f4d24a' }); sg.position.set(-1.6, 3.4, -2.15); g.add(sg);
  // counter + stove
  const counter = B(5.5, 1.0, 0.9, '#a8794e'); counter.position.set(0, 0.5, 0.9); g.add(counter);
  const top = B(5.6, 0.08, 1.0, '#e9e4da'); top.position.set(0, 1.04, 0.9); g.add(top);
  const stove = B(1.2, 0.06, 0.8, '#2c2c30'); stove.position.set(-1.4, 1.1, 0.9); g.add(stove);
  for (const x of [-1.7, -1.1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 6, 20), flat('#ff7b2e')); r.rotation.x = Math.PI / 2; r.position.set(x, 1.14, 0.9); g.add(r); }
  // eggs + omelets on the counter
  for (let i = 0; i < 5; i++) { const e = foodMesh('egg'); e.position.set(0.6 + i * 0.16, 1.15, 0.75 + (i % 2) * 0.12); g.add(e); }
  for (let i = 0; i < 3; i++) { const tr = tray('omelet'); tr.position.set(1.6 + (i % 2) * 0.1, 1.1 + i * 0.07, 1.0); g.add(tr); }
  // shelves with jars
  const sh = B(2.4, 0.06, 0.4, '#8b5e3c'); sh.position.set(-1.6, 2.4, -2.0); g.add(sh);
  ['#e25b45', '#f2c14e', '#5bb37a', '#4f86c6', '#e88fb0'].forEach((c, i) => { const j = inked(new THREE.CylinderGeometry(0.11, 0.11, 0.3, 16), toon(c), 0.012); j.position.set(-2.5 + i * 0.42, 2.6, -2.0); g.add(j); });
  g.userData.bg = '#d9efe9';
  return g;
}

// ---------- SKY with a jumbo jet (moves on its own) ----------
export function jumbo() {
  const p = new THREE.Group();
  const livery = canvasTex(1024, 256, (c, W, H) => { c.fillStyle = '#f7f7f4'; c.fillRect(0, 0, W, H); c.fillStyle = '#d8283a'; c.fillRect(0, H * 0.56, W, 18); c.fillStyle = '#26324a'; for (let x = 120; x < W - 80; x += 34) { c.beginPath(); c.roundRect(x, H * 0.36, 16, 22, 6); c.fill(); } });
  const fus = inked(new THREE.CapsuleGeometry(0.55, 5.2, 12, 32), toon('#f7f7f4'), 0.03); fus.rotation.z = Math.PI / 2; p.add(fus);
  for (const sz of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.07, 0.02), flat('#d8283a')); st.position.set(0, -0.12, sz * 0.545); p.add(st); for (let x = -2.3; x < 2.5; x += 0.2) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.02), flat('#26324a')); w.position.set(x, 0.14, sz * 0.545); p.add(w); } }
  const hump = inked(new THREE.SphereGeometry(0.5, 24, 16), toon('#f7f7f4'), 0.025); hump.scale.set(2.2, 0.7, 0.8); hump.position.set(1.9, 0.42, 0); p.add(hump);
  const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.lineTo(-1.4, 3.4); wingShape.lineTo(-2.0, 3.4); wingShape.lineTo(-1.2, 0); wingShape.closePath();
  for (const sz of [-1, 1]) {
    const wg = inked(new THREE.ExtrudeGeometry(wingShape, { depth: 0.08, bevelEnabled: false }), toon('#e8e8e4'), 0.025);
    wg.rotation.x = sz * Math.PI / 2; wg.position.set(0.6, -0.15, 0); p.add(wg);
    for (const k of [1.2, 2.3]) { const e = inked(new THREE.CylinderGeometry(0.17, 0.2, 0.7, 20), toon('#c9ccd2'), 0.02); e.rotation.z = Math.PI / 2; e.position.set(0.1 - k * 0.45, -0.38, sz * k); p.add(e); }
  }
  const finShape = new THREE.Shape(); finShape.moveTo(0, 0); finShape.lineTo(-0.9, 1.6); finShape.lineTo(-1.4, 1.6); finShape.lineTo(-1.1, 0); finShape.closePath();
  const fin = inked(new THREE.ExtrudeGeometry(finShape, { depth: 0.06, bevelEnabled: false }), toon('#d8283a'), 0.022); fin.position.set(-2.4, 0.35, -0.03); p.add(fin);
  for (const sz of [-1, 1]) { const tw = inked(new THREE.ExtrudeGeometry(wingShape, { depth: 0.05, bevelEnabled: false }), toon('#e8e8e4'), 0.02); tw.scale.setScalar(0.4); tw.rotation.x = sz * Math.PI / 2; tw.position.set(-2.6, 0.1, 0); p.add(tw); }
  const cw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.5), flat('#26324a')); cw.position.set(2.75, 0.55, 0); p.add(cw);
  return p;
}
export function sky() {
  const g = new THREE.Group();
  lights(g, { key: '#fff0d8', keyPos: [6, 8, 6], keyI: 2.4, hemi: 1.4, shadow: false });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), flat('#ffffff', { map: skyTex('#4aa8ff', '#ffe2b8', false), side: THREE.BackSide })); g.add(dome);
  const cm = toon('#ffffff');
  for (let i = 0; i < 46; i++) { const c = new THREE.Group(); for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), cm); s.scale.setScalar(1.2 + 1.6 * hash(i, k)); s.position.set((k - 1.5) * 1.6, hash(i, k + 9) * 0.8, hash(k, i) * 1.2); c.add(s); } c.position.set((hash(i, 1) - 0.5) * 70, -6 - hash(i, 2) * 4, -hash(i, 3) * 50 + 10); g.add(c); }
  const jet = jumbo(); g.add(jet); g.userData.jet = jet;
  g.userData.update = (t) => { jet.position.set(0, Math.sin(t * 1.3) * 0.08, 0); jet.rotation.set(Math.sin(t * 0.9) * 0.03, 0, 0); };
  g.userData.bg = '#7fb6ea';
  return g;
}

// ---------- a wall clock with a label ----------
export function clock(label = 'ALASKA TIME', hour = 7) {
  const g = new THREE.Group();
  const face = inked(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 40), toon('#ffffff'), 0.03); face.rotation.x = Math.PI / 2; g.add(face);
  const tex = canvasTex(256, 256, (c, W) => { c.fillStyle = '#15151a'; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.beginPath(); c.arc(W / 2 + Math.sin(a) * 100, W / 2 - Math.cos(a) * 100, i % 3 ? 5 : 9, 0, 7); c.fill(); } });
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.4, 40), flat('#ffffff', { map: tex, transparent: true })); dial.position.z = 0.035; g.add(dial);
  const hand = (len, w, ang) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.02), flat('#15151a')); m.geometry.translate(0, len / 2, 0); m.position.z = 0.05; m.rotation.z = -ang; g.add(m); return m; };
  hand(0.22, 0.05, (hour / 12) * Math.PI * 2); g.userData.min = hand(0.32, 0.035, 0);
  const s = sign(label, { w: 1.3, h: 0.3, bg: '#ffffff' }); s.position.y = -0.62; g.add(s);
  return g;
}

// ---------- RUMAH: home kitchen at night with a dead fridge ----------
export function rumah({ open = null, plates = 0, note = false, dim = false } = {}) {
  const g = new THREE.Group();
  lights(g, { sky: dim ? '#8c9ccc' : '#ffe9c8', ground: '#4a3640', key: dim ? '#aebdf0' : '#ffdca6', keyPos: [-3, 6, 6], keyI: dim ? 1.1 : 1.8, hemi: dim ? 0.8 : 1.1, amb: dim ? 0.2 : 0.3 });
  floorWall(g, { w: 8, d: 9, h: 5, floorTex: P.tex(P.planks(3), 4, 4), wallTex: P.tex(P.plaster(8, 150), 4, 2.5), back: -1.5 });
  const wood = painted(P.beam(2), 1, 1), dark = painted(P.beam(5, [24, 42, 28]), 1, 1);
  // wooden wainscot, ceiling beam
  const wain = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.02), painted(P.planks(7), 5, 1, '#b99a7a')); wain.position.set(0, 0.51, -1.485); wain.receiveShadow = true; g.add(wain);
  g.add(at(PB(8, 0.18, 0.22, dark), 0, 4.05, -1.4)); for (const x of [-2.35, 1.95]) g.add(at(PB(0.16, 4.1, 0.14, dark), x, 2.05, -1.42));
  // shelf with jars and a pot
  g.add(at(PB(1.5, 0.07, 0.3, wood), -1.38, 3.3, -1.33));
  ['#e25b45', '#f2c14e', '#5bb37a', '#4f86c6'].forEach((c, i) => { const j = inked(new THREE.CylinderGeometry(0.1, 0.1, 0.24 + (i % 2) * 0.08, 16), toon(c), 0.012); j.position.set(-1.95 + i * 0.36, 3.47 + (i % 2) * 0.04, -1.33); g.add(j); });
  // calendar and a framed picture of the boat
  const cal = canvasTex(256, 320, (c, W, H) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8384a'; c.fillRect(0, 0, W, 74); c.fillStyle = '#333'; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { c.fillRect(18 + k * 33, 100 + r * 40, 18, 14); } c.strokeStyle = '#c8384a'; c.lineWidth = 6; c.beginPath(); c.arc(126, 187, 20, 0, 7); c.stroke(); });
  const cm = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), toon('#ffffff', { map: cal })); cm.position.set(-0.35, 1.95, -1.47); g.add(cm);
  const ph = canvasTex(320, 240, (c, W, H) => { c.fillStyle = '#f0b27a'; c.fillRect(0, 0, W, H); c.fillStyle = '#3d6f8c'; c.fillRect(0, 150, W, 90); c.fillStyle = '#7a3d22'; c.beginPath(); c.moveTo(70, 140); c.lineTo(250, 140); c.lineTo(215, 185); c.lineTo(100, 185); c.fill(); c.fillStyle = '#f6ead2'; c.beginPath(); c.moveTo(150, 130); c.lineTo(150, 40); c.lineTo(95, 130); c.fill(); });
  g.add(at(PB(0.62, 0.48, 0.05, dark), -0.35, 2.62, -1.46)); const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.38), toon('#ffffff', { map: ph })); pm.position.set(-0.35, 2.62, -1.425); g.add(pm);
  // low cupboard, kettle, water jug, basket, woven mat
  g.add(at(PB(1.35, 0.85, 0.5, wood), -1.55, 0.43, -1.18)); g.add(at(PB(1.45, 0.07, 0.58, dark), -1.55, 0.9, -1.18)); for (const x of [-1.62, -1.48]) g.add(at(PB(0.04, 0.2, 0.04, dark), x, 0.5, -0.9));
  const kt = inked(new THREE.SphereGeometry(0.2, 24, 16), toon('#8fa6ad'), 0.012); kt.scale.y = 0.85; kt.position.set(-1.85, 1.1, -1.15); g.add(kt);
  const jug = inked(new THREE.CylinderGeometry(0.11, 0.17, 0.42, 20), toon('#b86a44'), 0.012); jug.position.set(-1.3, 1.15, -1.15); g.add(jug);
  const mat = canvasTex(256, 256, (c, W) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { c.fillStyle = (i + j) % 2 ? '#c9a15a' : '#a97f3f'; c.fillRect(i * 16, j * 16, 16, 16); } c.strokeStyle = '#7a3d22'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, W - 14); });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), toon('#ffffff', { map: mat })); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.5, 0.008, 0.5); rug.receiveShadow = true; g.add(rug);
  g.add(at(B(8, 0.12, 0.06, '#7a5138'), 0, 1.05, -1.47));
  // window (night)
  const win = canvasTex(256, 320, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#101c42'); gr.addColorStop(1, '#3a5488'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#fff4c4'; c.beginPath(); c.arc(170, 80, 30, 0, 7); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) c.fillRect(hash(i, 1) * W, hash(i, 2) * H * 0.7, 3, 3);
    c.fillStyle = '#0c1424'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 250); c.quadraticCurveTo(80, 215, 150, 262); c.quadraticCurveTo(210, 240, W, 256); c.lineTo(W, H); c.fill(); c.strokeStyle = '#0c1424'; c.lineWidth = 9; c.beginPath(); c.moveTo(60, 260); c.quadraticCurveTo(52, 200, 70, 160); c.stroke(); c.lineWidth = 7; for (const a of [-2.8, -2.2, -1.4, -0.7, -0.1]) { c.beginPath(); c.moveTo(70, 160); c.quadraticCurveTo(70 + Math.cos(a) * 36, 160 + Math.sin(a) * 36 - 10, 70 + Math.cos(a) * 62, 160 + Math.sin(a) * 40 + 12); c.stroke(); } });
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), flat('#ffffff', { map: win })); w.position.set(-1.35, 2.15, -1.48); g.add(w);
  for (const [bw, bh, x, y] of [[1.15, 0.09, -1.35, 2.82], [1.15, 0.09, -1.35, 1.49], [0.09, 1.42, -1.9, 2.15], [0.09, 1.42, -0.8, 2.15], [0.06, 1.3, -1.35, 2.15]]) g.add(at(B(bw, bh, 0.08, '#7a5138'), x, y, -1.45));
  // hanging lamp
  g.add(at(B(0.02, 1.2, 0.02, '#222222'), -0.35, 4.1, -0.6));
  const shade = inked(new THREE.ConeGeometry(0.28, 0.24, 24, 1, true), toon('#c8553a', { side: THREE.DoubleSide }), 0.012); shade.position.set(-0.35, 3.45, -0.6); g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), flat(dim ? '#6a6150' : '#ffe9a0')); bulb.position.set(-0.35, 3.34, -0.6); g.add(bulb);
  const pl = new THREE.PointLight('#ffb45a', dim ? 1.2 : 6, 7); pl.position.set(-0.35, 3.1, -0.2); g.add(pl);
  const halo = glow('255,190,90', dim ? 0.18 : 0.55, 1.5); halo.position.set(-0.35, 3.3, -0.55); halo.userData.up = () => { const t = window.T || 0; halo.material.opacity = 0.8 + 0.12 * Math.sin(t * 7) + 0.08 * Math.sin(t * 17.3); }; g.add(halo);
  g.add(motes(dim ? 26 : 34, [-0.3, 2.3, 0, 2.0, 2.2, 1.4], dim ? '#cfdcff' : '#fff2cc'));
  if (dim) { const beamM = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.6), new THREE.MeshBasicMaterial({ color: '#8fa8ff', transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending })); beamM.position.set(-0.95, 1.35, -0.8); beamM.rotation.z = 0.5; g.add(beamM); }
  g.userData.grade = dim ? { sat: 0.92, gain: '#dbe4ff', lift: '#000208' } : { sat: 1.08, gain: '#fff2e2', lift: '#030100' };
  // fridge (shell open to the front)
  const f = new THREE.Group(); f.position.set(0.78, 0, -0.95); g.add(f);
  const col = '#dfe5df';
  f.add(at(B(1.1, 2.45, 0.08, col), 0, 1.28, -0.3));
  for (const sx of [-1, 1]) f.add(at(B(0.08, 2.45, 0.66, col), sx * 0.55, 1.28, 0));
  f.add(at(B(1.18, 0.1, 0.66, col), 0, 2.53, 0)); f.add(at(B(1.18, 0.16, 0.66, col), 0, 0.12, 0));
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.3), toon('#8d9a9c')); inside.position.set(0, 1.32, -0.25); f.add(inside);
  for (const y of [0.75, 1.32, 1.9]) f.add(at(B(1.02, 0.04, 0.52, '#c4d0d2', 0.008), 0, y, -0.02));
  const door = new THREE.Group(); door.position.set(0.59, 0, 0.36); f.add(door);
  door.add(at(B(1.18, 2.52, 0.09, col), -0.59, 1.32, 0));
  door.add(at(B(0.07, 0.62, 0.08, '#8a9296'), -1.04, 1.55, 0.08));
  door.add(at(B(1.18, 0.03, 0.02, '#9aa39d', 0), -0.59, 1.86, 0.055));
  for (const [x, y, c] of [[-0.35, 2.2, '#e0483c'], [-0.62, 2.12, '#f2c14e'], [-0.85, 2.25, '#4f86c6']]) { const m = inked(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20), toon(c), 0.008); m.rotation.x = Math.PI / 2; m.position.set(x, y, 0.07); door.add(m); }
  // unplugged cord lying on the floor
  const cord = new THREE.CatmullRomCurve3([[-0.55, 0.45, 0.1], [-0.72, 0.06, 0.45], [-0.95, 0.04, 0.8], [-0.75, 0.04, 1.05], [-1.0, 0.06, 1.2]].map((p) => new THREE.Vector3(...p)));
  f.add(new THREE.Mesh(new THREE.TubeGeometry(cord, 48, 0.028, 8), flat('#17171b')));
  f.add(at(B(0.16, 0.1, 0.12, '#2a2a30'), -1.04, 0.07, 1.22));
  for (const dz of [-0.03, 0.03]) f.add(at(B(0.09, 0.022, 0.022, '#d9b44a', 0.005), -1.17, 0.08, 1.22 + dz));
  // cobwebs on the top corner
  const web = canvasTex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { const a = (i / 4) * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 250, Math.sin(a) * 250); c.stroke(); } for (let r = 50; r < 250; r += 48) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI / 2); c.stroke(); } });
  const wb = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), flat('#ffffff', { map: web, transparent: true, depthWrite: false, side: THREE.DoubleSide })); wb.position.set(-0.86, 2.28, 0.1); wb.rotation.y = 0.1; wb.scale.x = -1; f.add(wb);
  if (note) { const nm = noteMesh(0.62, note.lines, note.from); nm.position.set(0, 1.62, 0.1); f.add(nm); }
  // stool in front of the fridge, with the plates
  const st = new THREE.Group(); st.position.set(0.62, 0, 0.05); g.add(st);
  st.add(at(PB(0.92, 0.08, 0.5, wood), 0, 0.72, 0));
  for (const sx of [-1, 1]) st.add(at(PB(0.08, 0.7, 0.4, dark), sx * 0.37, 0.35, 0));
  for (let i = 0; i < plates; i++) { const p = foodMesh('nasi'); p.position.set(plates === 1 ? 0 : (i ? 0.24 : -0.24), 0.8, 0); p.scale.setScalar(plates === 1 ? 1 : 0.8); st.add(p); }
  g.userData.stool = st;
  g.userData.update = (t) => { door.rotation.y = !open ? 0 : 1.95 * Math.min(1, Math.max(0, (t - open[0]) / (open[1] - open[0] || 1))); };
  g.userData.bg = '#35433f';
  return g;
}
export function noteMesh(w = 0.6, lines = ['Tulis isi', 'kertas di sini'], from = '') {
  const tex = canvasTex(1024, 768, (c, W, H) => {
    c.fillStyle = '#fbefc6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#15151a'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14);
    c.strokeStyle = '#b9c9d8'; c.lineWidth = 4; for (let y = 215; y < H - 60; y += 130) { c.beginPath(); c.moveTo(50, y); c.lineTo(W - 50, y); c.stroke(); }
    c.fillStyle = '#1f3a7a'; c.font = 'italic 82px Poppins, sans-serif'; c.textAlign = 'center';
    lines.forEach((s, i) => c.fillText(s, W / 2, 190 + i * 130));
    c.textAlign = 'right'; if (from) c.fillText('- ' + from, W - 70, H - 55);
  });
  const n = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.75), flat('#ffffff', { map: tex })); n.rotation.z = -0.04; return n;
}

// ---------- LAUT: sunset sea with a small wooden boat sailing away ----------
export function laut() {
  const g = new THREE.Group();
  lights(g, { key: '#ffbe80', keyPos: [-4, 5, 6], keyI: 1.9, hemi: 1.1, shadow: false });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), flat('#ffffff', { map: skyTex('#4a5a9c', '#ffa266', false), side: THREE.BackSide })); g.add(dome);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(4, 48), flat('#ffdc7a')); sun.position.set(-5, 2.5, -55); g.add(sun);
  const U = { t: { value: 0 } };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(300, 200), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float t; varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=vW.xz*vec2(.35,.7)+vec2(t*.15,-t*.25); float n=noise(p)*.6+noise(p*2.3+7.)*.4;
        vec3 c=mix(vec3(.018,.075,.16),vec3(.07,.19,.30),n);
        float path=exp(-pow((vW.x+5.*clamp(-vW.z/55.,0.,1.))/(1.2-vW.z*.06),2.));
        float streak=smoothstep(.62,.74,noise(vW.xz*vec2(.7,2.2)+vec2(-t*.6,t*.3)));
        c=mix(c,vec3(1.,.50,.18),streak*(.12+.85*path)); c=mix(c,vec3(.75,.30,.20),smoothstep(-25.,-120.,vW.z));
        gl_FragColor=vec4(c,1.); }` }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, -80); g.add(sea);
  // island hills with palms, painted clouds, gulls, sun glow
  for (const [x, z, sx, sy] of [[11, -48, 9, 2.6], [17, -50, 7, 4], [-22, -60, 10, 3]]) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), flat('#4a3552')); h.scale.set(sx, sy, 3); h.position.set(x, 0, z); g.add(h); }
  for (let i = 0; i < 5; i++) { const x = 8 + i * 2.1, y = 2.2 + hash(i, 4) * 1.6; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.2, 6), flat('#33223c')); tr.position.set(x, y, -45); g.add(tr); for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), flat('#33223c')); l.scale.set(1.9, 0.22, 0.4); l.position.set(x + Math.cos(k * 1.26) * 0.7, y + 1.15 + Math.sin(k * 1.26) * 0.25, -45); l.rotation.z = Math.cos(k * 1.26) * -0.4; g.add(l); } }
  const cloud = canvasTex(512, 160, (c) => { for (let i = 0; i < 22; i++) { c.fillStyle = `rgba(255,${190 + (i % 3) * 20},${160 + (i % 3) * 20},0.55)`; c.beginPath(); c.ellipse(70 + hash(i, 1) * 370, 80 + (hash(i, 2) - 0.5) * 60, 30 + hash(i, 3) * 55, 14 + hash(i, 4) * 22, 0, 0, 7); c.fill(); } });
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), new THREE.MeshBasicMaterial({ map: cloud, transparent: true, depthWrite: false })); const x = -30 + i * 12, y = 7 + hash(i, 6) * 9; m.userData.up = () => { m.position.set(x + (window.T || 0) * 0.25, y, -58); m.updateMatrixWorld(); }; g.add(m); }
  const halo = glow('255,170,80', 0.8, 18); halo.position.set(-5, 2.5, -54); g.add(halo);
  for (let i = 0; i < 4; i++) { const b = new THREE.Group(); for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.06), flat('#2a1c30')); w.position.x = sx * 0.16; b.add(w); w.userData.up = () => { w.rotation.z = sx * (0.35 + 0.3 * Math.sin((window.T || 0) * 7 + i)); w.updateMatrixWorld(); }; } b.position.set(-1.8 + i * 1.1, 4.6 + (i % 2) * 0.5, -6 - i); g.add(b); }
  g.userData.grade = { sat: 1.12, gain: '#fff0dc', lift: '#080204' };
  const waves = []; for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5 + hash(i, 1), 0.025, 0.05), flat(i % 3 ? '#7fa8c4' : '#ffc27a')); m.position.set((hash(i, 2) - 0.5) * 24, 0.02, 6 - hash(i, 3) * 30); g.add(m); waves.push(m); }
  const boat = new THREE.Group(); g.add(boat);
  const sh = new THREE.Shape(); sh.moveTo(-1.5, 0.55); sh.lineTo(1.6, 0.55); sh.lineTo(1.05, -0.1); sh.lineTo(-1.1, -0.1); sh.closePath();
  const hull = inked(new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false }), toon('#a4552f'), 0.02); hull.position.z = -0.45; boat.add(hull);
  boat.add(at(B(2.9, 0.1, 0.04, '#f2c14e', 0.008), 0.03, 0.42, 0.47));
  boat.add(at(B(0.07, 2.6, 0.07, '#6b4126'), -0.85, 1.8, -0.1));
  const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(0, 1.9); sail.lineTo(-1.0, 0); sail.closePath();
  const sm = inked(new THREE.ShapeGeometry(sail), toon('#f6ead2', { side: THREE.DoubleSide }), 0); sm.position.set(-0.9, 1.05, -0.1); boat.add(sm);
  g.userData.boat = boat;
  g.userData.update = (t) => { U.t.value = t; boat.position.y = Math.sin(t * 1.8) * 0.06; boat.rotation.z = Math.sin(t * 1.4) * 0.035; waves.forEach((m, i) => { m.position.y = 0.02 + Math.sin(t * 2 + i) * 0.015; }); };
  g.userData.bg = '#e8956a';
  return g;
}

export * from './sets2.js';
