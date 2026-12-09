// ballhead-shorts: runs a story (stories/<name>/story.js + words.json) as a pure function of time.
// window.renderAt(t, fmt) -> data URL of the 1080x1920 frame (3D scene + captions). window.READY when loaded.
import { THREE, Ballhead, tray, foodMesh, clamp, ease, lerp, hash } from './toon.js';
import * as SETS from './sets.js';
import { makePost } from './post.js';
import * as GUR from './gurita.js';

const W = 1080, H = 1920;
const qs = new URLSearchParams(location.search);
const STORY = qs.get('story');
const story = (await import(`/${STORY}/story.js`)).default;
let words = [];
try { words = await (await fetch(`/${STORY}/words.json`)).json(); } catch (e) { words = []; }
await document.fonts.load('900 80px Poppins');
await document.fonts.load('700 72px DVB');
try { const r = await fetch(`/${STORY}/mouth.json`); if (r.ok) story.mouth = await r.json(); } catch (e) { /* no lip sync */ }

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const out = document.createElement('canvas'); out.width = W; out.height = H; const ctx = out.getContext('2d');
document.body.appendChild(out);
const post = story.world === 'v3' ? makePost(renderer, W, H) : null;

// ---------- props by name ----------
function makeProp(spec) {
  if (!spec) return null;
  if (typeof spec !== 'string') return spec;
  const [kind, arg] = spec.split(':');
  if (kind === 'tray') return tray(arg || 'omelet');
  if (kind === 'cut') { const g = new THREE.Group(); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: '#e0303a' })); m.position.set(-0.02 + i * 0.035, 0.035, 0.035); g.add(m); } return g; }
  return foodMesh(kind);
}
function makeExtra(e) {
  let o;
  if (e.kind === 'clock') o = SETS.clock(...(e.args || []));
  else if (e.kind === 'sign') o = SETS.sign(...(e.args || []));
  else if (e.kind === 'tray') o = tray(...(e.args || []));
  else if (e.kind === 'jet') o = SETS.jumbo();
  else if (e.kind === 'heart') { o = GUR.heart(e.color || '#ff3d5e', 1); const h = o; const s0 = e.size || 0.2; const c0 = new THREE.Color(e.color || '#ff3d5e'), grey = new THREE.Color('#8b8796');
    h.userData.up = () => { const t = window.T || 0; const stop = e.stopAt != null ? clamp((t - e.stopAt) / 0.3) : 0; const x = (t * 1.4 + (e.ph || 0)) % 1; const b = (x < 0.12 ? Math.sin(x / 0.12 * Math.PI) : 0) * (1 - stop);
      const pop = e.from != null ? clamp((t - e.from) / 0.25) : 1; const ov = pop < 1 ? 1 + 0.4 * Math.sin(pop * Math.PI) : 1;
      h.visible = pop > 0; h.scale.setScalar(s0 * (1 + 0.25 * b) * pop * ov); h.rotation.y = Math.sin(t * 1.2 + (e.ph || 0)) * 0.4 * (1 - stop); h.rotation.z = stop * 0.35; h.userData.mat.color.copy(c0).lerp(grey, stop); h.updateMatrixWorld(); }; }
  else if (GUR[e.kind]) o = GUR[e.kind](e.args || {});
  else if (SETS[e.kind]) o = SETS[e.kind](e.args || {});
  else o = foodMesh(e.kind);
  if (e.kind !== 'gurita' && e.kind !== 'fish') { o.position.set(...(e.at || [0, 0, 0])); if (e.rot) o.rotation.set(...e.rot); if (e.scale) o.scale.setScalar(e.scale); }
  return o;
}

// ---------- build every shot once ----------
const PASS_SHIRTS = ['#e07a3f', '#4f86c6', '#6bb36b', '#c25b8a', '#d9b44a', '#7a6cc6', '#e05555', '#3aa6a0'];
const PASS_HAIR = [null, '#4a2f1c', '#1d1d22', '#8a5a2b', '#c98a3c', null];
const shots = story.shots.map((s, i) => {
  const t0 = s.t, t1 = i + 1 < story.shots.length ? story.shots[i + 1].t : story.duration;
  const scene = new THREE.Scene();
  const set = SETS[s.set](s.args || {});
  scene.add(set);
  scene.background = new THREE.Color(s.bg || set.userData.bg || '#222');
  if (set.userData.fog) scene.fog = set.userData.fog;
  const actors = (s.actors || []).map((a) => {
    const c = new Ballhead({ ...(story.cast[a.who] || {}), seed: i * 31 + a.who.length * 7 + (a.x || 0) * 3 });
    scene.add(c.root);
    for (const side of ['L', 'R']) if (a.hold && a.hold[side]) c.hold(side, makeProp(a.hold[side]));
    return { spec: a, c };
  });
  if (s.passengers) { // fill cabin seats with random passengers
    const seats = set.userData.seats; const P = s.passengers;
    seats.forEach(([x, z], k) => {
      if (P.skip && P.skip.includes(k)) return;
      if (hash(k, i + 3) < (P.empty || 0)) return;
      const c = new Ballhead({ shirt: PASS_SHIRTS[k % PASS_SHIRTS.length], hair: PASS_HAIR[(k * 7) % PASS_HAIR.length], hairStyle: k % 3 ? 'short' : 'bob', seed: k + 1, glasses: hash(k, 9) > 0.8 });
      scene.add(c.root);
      const spec = { x, z: z + 0.02, hip: 0.6, feet: 'sit', expr: P.expr || 'neutral', pax: k, ...(P.each || {}), ...((P.who && P.who[k]) || {}) };
      for (const side of ['L', 'R']) if (spec.hold && spec.hold[side]) c.hold(side, makeProp(spec.hold[side]));
      actors.push({ spec, c });
    });
  }
  for (const e of s.extras || []) { const o = makeExtra(e); if (e.kind === 'gurita' || e.scene) scene.add(o); else set.add(o); }
  if (post) { // world ink replaces the hull outlines of the set; characters keep theirs
    set.traverse((o) => { if (o.isMesh && o.material.isShaderMaterial && o.material.side === THREE.BackSide && o.material.uniforms.th) o.visible = false; });
    for (const a of actors) a.c.root.traverse((o) => { if (o.isMesh) o.userData.card = true; });
  }
  const cam = new THREE.PerspectiveCamera(s.cam.fov || 38, W / H, 0.05, 300);
  return { s, t0, t1, scene, set, actors, cam };
});

// ---------- keyframed actor state ----------
const NUM = ['x', 'z', 'rot', 'hip', 'lean', 'sick', 'bob', 'sway', 'squash', 'nod'];
function stateAt(a, lt, gt, shot) {
  const base = { ...a };
  const keys = (a.keys || []).slice().sort((p, q) => p[0] - q[0]);
  const st = { ...base };
  let walk = null;
  for (const [kt, k] of keys) {
    if (kt > lt) break;
    const d = k.d ?? 0.35; const f = ease((lt - kt) / d);
    for (const [key, v] of Object.entries(k)) {
      if (key === 'd') continue;
      if (NUM.includes(key)) st[key] = lerp(st[key] ?? (key === 'hip' ? 0.75 : 0), v, f);
      else if (key === 'look') { const p = st.look || [0, 0, 0]; st.look = p.map((x, j) => lerp(x, v[j], f)); }
      else if (key === 'hands') { const prev = st.hands || {}; st.hands = { ...prev }; for (const sd of ['L', 'R']) if (sd in v) { if (v[sd] && prev[sd]) st.hands[sd] = prev[sd].map((x, j) => lerp(x, v[sd][j], f)); else st.hands[sd] = v[sd]; } }
      else if (key === 'walkTo') { const [wx, wz] = v; const fx = st.x ?? 0, fz = st.z ?? 0; const lin = clamp((lt - kt) / d); st.x = lerp(fx, wx, lin); st.z = lerp(fz, wz, lin); if (lin < 1) walk = (lt - kt) * (k.pace || 1.7); }
      else st[key] = v;
    }
  }
  if (walk != null) st.walk = walk;
  // passengers: get sick from a time, each a little later
  if (a.pax != null && shot.s.passengers && shot.s.passengers.sickFrom != null) {
    const k = clamp((gt - shot.s.passengers.sickFrom - hash(a.pax, 4) * 1.2) / 0.5);
    if (k > 0) { st.sick = k; st.expr = hash(a.pax, 6) > 0.5 ? 'sick' : 'worried'; st.hands = { L: [0.12, 0.7, 0.3], R: [-0.12, 0.62, 0.28] }; st.lean = 0.15 * k; st.sway = Math.sin(gt * 3 + a.pax) * 0.05 * k; }
  }
  if (a.talk) { const on = a.talk.some(([p, q]) => gt >= p && gt < q); if (story.mouth) { if (on) st.amp = story.mouth[Math.round(gt * 30)] || 0; } else st.talk = on; }
  return st;
}

// ---------- captions (1-2 words at a time, like the genre) ----------
function prepWords() {
  const rep = story.replace || {};
  const ws = words.map(([w, a, b]) => ({ w, a, b }));
  const outW = [];
  for (let i = 0; i < ws.length; i++) {
    let done = false;
    for (const [k, v] of Object.entries(rep)) {
      const n = k.split(' ').length; const seq = ws.slice(i, i + n);
      if (seq.length === n && seq.map((x) => x.w.toLowerCase()).join(' ') === k.toLowerCase()) { outW.push({ w: v, a: seq[0].a, b: seq[n - 1].b }); i += n - 1; done = true; break; }
    }
    if (!done) outW.push(ws[i]);
  }
  const chunks = []; let cur = [];
  for (const w of outW) {
    cur.push(w);
    const txt = cur.map((x) => x.w).join(' ');
    if (cur.length >= (story.wordsPerCaption || 2) || /[.,?!]$/.test(w.w) || txt.length > 11) { chunks.push(cur); cur = []; }
  }
  if (cur.length) chunks.push(cur);
  return chunks.map((c, i) => ({ a: c[0].a, b: i + 1 < chunks.length ? Math.min(chunks[i + 1][0].a, c[c.length - 1].b + 0.6) : c[c.length - 1].b + 0.5, words: c.map((x) => x.w.replace(/[.,!]$/, '')) }));
}
const CAPS = prepWords();
// kartun-v3 subtitles: up to 4 words, the spoken word (and keywords) in yellow, title at the start, fade at the end
const KEYS = (story.emphasis || []).map((x) => x.toLowerCase());
const GROUPS = (() => {
  const rep = story.replace || {}; const ws = words.map(([w, s, e]) => ({ w: rep[w.toLowerCase()] || w, s, e })); const out = [];
  for (const w of ws) { const g = out[out.length - 1], prev = g && g[g.length - 1];
    if (prev && g.length < 4 && g.map((x) => x.w).join(' ').length + w.w.length < 22 && !/[.!?]$/.test(prev.w) && w.s - prev.e < 0.6) g.push(w); else out.push([w]); }
  return out;
})();
function lineV3(items, y, size) {
  ctx.font = `700 ${size}px DVB`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const sp = 22;
  const wid = items.map(([t]) => ctx.measureText(t).width); let x = W / 2 - (wid.reduce((a, b) => a + b, 0) + sp * (items.length - 1)) / 2;
  items.forEach(([t, col], i) => { ctx.lineWidth = 14; ctx.strokeStyle = 'rgb(36,23,38)'; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); x += wid[i] + sp; });
}
function drawCaptionV3(t, capY) {
  for (let n = 0; n < GROUPS.length; n++) {
    const g = GROUPS[n]; let end = g[g.length - 1].e + 0.4; if (n + 1 < GROUPS.length) end = Math.min(end, GROUPS[n + 1][0].s - 0.05);
    if (!(g[0].s - 0.05 <= t && t < end)) continue;
    const items = g.map((w, i) => { const nxt = i + 1 < g.length ? g[i + 1].s : w.e + 0.4; const plain = w.w.toLowerCase().replace(/^"/, ''); return [w.w, (w.s <= t && t < nxt) || KEYS.some((k) => plain.startsWith(k)) ? 'rgb(255,216,61)' : '#ffffff']; });
    ctx.font = '700 72px DVB'; const rows = [[]];
    for (const it of items) { const r = rows[rows.length - 1]; if (r.length && ctx.measureText(r.concat([it]).map((x) => x[0]).join(' ')).width > 900) rows.push([it]); else r.push(it); }
    rows.forEach((row, r) => lineV3(row, (capY ? capY * H : 1460) + (r - (rows.length - 1) / 2) * 90, 72));
    break;
  }
  if (t >= 0.1 && t < 2.8 && story.title) lineV3([[story.title, 'rgb(255,243,214)']], 150, 52);
}
const EMPH = new Set((story.emphasis || []).map((x) => x.toLowerCase()));
function drawCaption(t, capY) {
  const c = CAPS.find((k) => t >= k.a && t < k.b); if (!c) return;
  const pop = ease((t - c.a) / 0.09); const sc = 0.82 + 0.18 * pop;
  const size = 104;
  ctx.save(); ctx.translate(W / 2, H * (capY || story.captionY || 0.665)); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const parts = c.words; const full = parts.join(' '); const fw = ctx.measureText(full).width;
  if (fw > 940) ctx.scale(940 / fw, 940 / fw);
  let x = -fw / 2;
  for (const p of parts) {
    const w = ctx.measureText(p).width; const cx = x + w / 2;
    ctx.lineWidth = 22; ctx.strokeStyle = '#111'; ctx.strokeText(p, cx, 0);
    ctx.fillStyle = EMPH.has(p.toLowerCase().replace(/[^a-z0-9']/g, '')) ? '#ffd23f' : '#ffffff'; ctx.fillText(p, cx, 0);
    x += w + ctx.measureText(' ').width;
  }
  ctx.restore();
}

// ---------- 2D effects (kartun-v3 style): flash on time jumps, stars, question mark, social icons ----------
function drawFx2d(t) {
  for (const f of story.fx || []) {
    const u = t - f.t; if (u < 0 || u > (f.d || 1)) continue;
    if (f.kind === 'flash') { ctx.fillStyle = `rgba(255,252,240,${1 - u / (f.d || 1)})`; ctx.fillRect(0, 0, W, H); continue; }
    const pop = Math.min(1, u / 0.18), sc = (1 + 0.35 * Math.sin(pop * Math.PI)) * pop, fade = Math.min(1, ((f.d || 1) - u) / 0.2);
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(f.x * W, f.y * H + Math.sin(u * 5) * 8); ctx.scale(sc, sc); ctx.lineWidth = 10; ctx.strokeStyle = '#15151a'; ctx.lineJoin = 'round';
    if (f.kind === 'stars') for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3, r = 110 + u * 90; ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(u * 3 + i); ctx.beginPath(); for (let k = 0; k < 8; k++) { const q = k * Math.PI / 4, R = k % 2 ? 11 : 32; ctx.lineTo(Math.cos(q) * R, Math.sin(q) * R); } ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.stroke(); ctx.fill(); ctx.restore(); }
    else if (f.kind === 'tanya') { ctx.font = '900 190px Poppins'; ctx.textAlign = 'center'; ctx.lineWidth = 24; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#ffd23f'; ctx.fillText('?', 0, 0); }
    else { ctx.beginPath(); ctx.arc(0, 0, 78, 0, 7); ctx.fillStyle = { komen: '#4f86c6', like: '#e0483c', sub: '#d62828', follow: '#3a9d5d' }[f.kind]; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath();
      if (f.kind === 'komen') { ctx.roundRect(-42, -34, 84, 56, 20); ctx.fill(); ctx.beginPath(); ctx.moveTo(-20, 18); ctx.lineTo(-30, 44); ctx.lineTo(6, 18); ctx.fill(); }
      else if (f.kind === 'like') { ctx.moveTo(0, 38); ctx.bezierCurveTo(-70, -8, -34, -58, 0, -20); ctx.bezierCurveTo(34, -58, 70, -8, 0, 38); ctx.fill(); }
      else if (f.kind === 'sub') { ctx.moveTo(-24, -34); ctx.lineTo(38, 0); ctx.lineTo(-24, 34); ctx.fill(); }
      else { ctx.rect(-36, -10, 72, 20); ctx.rect(-10, -36, 20, 72); ctx.fill(); } }
    ctx.restore();
  }
}

// ---------- render ----------
function shotAt(t) { return shots.find((s) => t >= s.t0 && t < s.t1) || shots[shots.length - 1]; }
function render(t) {
  window.T = t;
  const sh = shotAt(t); const lt = t - sh.t0; const dur = sh.t1 - sh.t0;
  for (const a of sh.actors) a.c.pose(stateAt(a.spec, lt, t, sh), t);
  if (sh.set.userData.update) sh.set.userData.update(t);
  sh.scene.traverse((o) => o.userData.up && o.userData.up());
  const C = sh.s.cam; const k = (C.ease === 'linear' ? clamp(lt / dur) : ease(lt / dur));
  const p0 = C.from, p1 = C.to || C.from, l0 = C.look, l1 = C.lookTo || C.look;
  const sx = (C.shake || 0) * Math.sin(t * 23) * 0.03, sy = (C.shake || 0) * Math.sin(t * 19 + 1) * 0.03;
  const hand = 0.012;
  sh.cam.position.set(lerp(p0[0], p1[0], k) + Math.sin(t * 0.9) * hand + sx, lerp(p0[1], p1[1], k) + Math.sin(t * 1.3) * hand + sy, lerp(p0[2], p1[2], k));
  sh.cam.lookAt(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));
  if (C.roll) sh.cam.rotateZ(C.roll * Math.sin(t * 2));
  if (C.fovTo) { sh.cam.fov = lerp(C.fov || 38, C.fovTo, k); }
  if (C.via) { const b = 2 * k * (1 - k); sh.cam.position.x += C.via[0] * b; sh.cam.position.y += C.via[1] * b; sh.cam.position.z += C.via[2] * b; sh.cam.lookAt(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k)); }
  if (C.tilt) sh.cam.rotateZ(lerp(C.tilt[0], C.tilt[1], k) * Math.PI / 180);
  let fov = C.fovTo ? lerp(C.fov || 38, C.fovTo, k) : (C.fov || 38);
  for (const z of C.punch || []) { const u = clamp((t - z) / 0.22); const back = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); fov *= 1 - 0.12 * back; if (t > z && t < z + 0.3) { sh.cam.position.x += Math.sin(t * 70) * 0.025 * (1 - (t - z) / 0.3); } }
  sh.cam.fov = fov; sh.cam.updateProjectionMatrix(); sh.cam.updateMatrixWorld();
  if (post) { const focus = sh.cam.position.distanceTo(new THREE.Vector3(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k))) - (C.near || 0); post(sh.scene, sh.cam, { focus, cinf: C.blur ?? 18, grade: sh.set.userData.grade || { sat: 1.08, gain: '#ffffff', lift: '#000000' } }); }
  else renderer.render(sh.scene, sh.cam);
  ctx.drawImage(renderer.domElement, 0, 0);
  // soft vignette
  const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.45, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.28)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawFx2d(t);
  if (!qs.has('nocap')) { if (story.world === 'v3') drawCaptionV3(t, sh.s.captionY); else drawCaption(t, sh.s.captionY); }
  const dim = clamp((t - (story.duration - 0.6)) / 0.55); if (story.world === 'v3' && dim > 0) { ctx.fillStyle = `rgba(18,10,20,${dim})`; ctx.fillRect(0, 0, W, H); }
}
window.STORY = story;
window.renderAt = (t, fmt = 'jpeg') => { render(t); if (fmt === 'none') return null; return out.toDataURL(fmt === 'png' ? 'image/png' : 'image/jpeg', 0.93); };
window.READY = true;
