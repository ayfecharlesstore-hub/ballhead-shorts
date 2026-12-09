// "Hewan Ini Punya Tiga Jantung" (mode fakta). Times are seconds on the voice (words.json).
const AKU = { shirt: '#2fa39a', stripes: '#bff0e8', hair: '#1d1712', hairStyle: 'short', skin: '#d9a273', lengan: '#2fa39a', celana: '#f2b23a', celanaPendek: true, sepatu: '#e0483c', masker: '#ffcf3a', scale: 1.02 };
const octo = (state, keys = [], o = {}) => ({ kind: 'gurita', args: { state: { expr: 'happy', ...state }, keys, ...o } });
const HEARTS = { 1: 'heart', 6: 'heart', 2: 'heart' };
const WAVE = (t0, n, side, a, b, step = 0.25) => Array.from({ length: n }, (_, i) => [t0 + i * step, { hands: { [side]: i % 2 ? a : b }, d: step - 0.02 }]);

export default {
  title: 'Hewan Ini Punya Tiga Jantung',
  fps: 30,
  duration: 88.42,
  world: 'v3',
  cast: { aku: AKU },
  replace: { 'darahnya...': 'darahnya…' },
  emphasis: ['jantung', 'tiga', 'biru', 'merah', 'besi', 'tembaga', 'hemosianin', 'insang', 'oksigen', 'berhenti', 'mogok', 'lelah', 'merayap', 'juta', 'lengan', 'otak', 'pikiran', 'komen', 'follow'],
  fx: [
    { t: 1.3, kind: 'stars', x: 0.3, y: 0.42, d: 0.7 },
    { t: 5.7, kind: 'stars', x: 0.66, y: 0.34, d: 0.9 },
    { t: 12.15, kind: 'stars', x: 0.55, y: 0.42, d: 0.8 },
    { t: 24.6, kind: 'tanya', x: 0.74, y: 0.27, d: 2.4 },
    { t: 41.0, kind: 'flash', d: 0.25 },
    { t: 47.05, kind: 'stars', x: 0.52, y: 0.3, d: 1.2 },
    { t: 57.15, kind: 'flash', d: 0.3 },
    { t: 61.4, kind: 'stars', x: 0.5, y: 0.3, d: 0.9 },
    { t: 81.0, kind: 'tanya', x: 0.8, y: 0.24, d: 1.9 },
    { t: 83.25, kind: 'komen', x: 0.14, y: 0.14, d: 5.0 }, { t: 85.03, kind: 'like', x: 0.38, y: 0.14, d: 3.3 }, { t: 85.69, kind: 'sub', x: 0.62, y: 0.14, d: 2.7 }, { t: 86.85, kind: 'follow', x: 0.86, y: 0.14, d: 1.5 },
  ],
  shots: [
    // 1 HOOK (0-3.4): "Kamu cuma punya satu jantung." Aku on the pier, one finger up, a heart at his chest; eyes peek from the water behind
    { t: 0, set: 'dermaga', cam: { tilt: [-2, 1], via: [-0.4, 0.1, 0], from: [0.35, 1.55, 6.0], to: [0.3, 1.45, 5.1], look: [0.55, 1.1, -0.6], fov: 42 },
      actors: [{ who: 'aku', x: -0.15, z: 0.5, rot: 0.12, expr: 'happy', hands: { R: [-0.3, 0.95, 0.25], L: [0.32, 0.95, 0.2] },
        keys: [[0.15, { look: [0.1, 0.05, 0.08], nod: 0.1, d: 0.3 }], [0.55, { nod: 0 }], [1.1, { hands: { L: [0.38, 1.85, 0.35] }, squash: 0.8, expr: 'smug', d: 0.25 }], [1.4, { squash: 0 }], [1.5, { hands: { R: [-0.06, 1.25, 0.32] }, d: 0.3 }], [2.6, { look: [-0.25, 0, 0], d: 0.4 }]] }],
      extras: [{ kind: 'heart', at: [-0.18, 1.28, 0.95], size: 0.1, scene: true },
        octo({ x: 1.55, y: -1.25, z: -0.3, ry: -0.5, look: [-0.6, 0.1], expr: 'happy' }, [[1.8, { y: -1.05, d: 0.6 }], [2.4, { look: [-0.2, 0.3], d: 0.4 }]], { noFloor: true })] },
    // 2 (3.4-7.6): "Hewan ini punya tiga." Octopus bursts up holding three beating hearts
    { t: 3.4, set: 'dermaga', args: { ripple: [2.0, -0.6, 3.45] }, cam: { tilt: [3, -1], via: [0, -0.2, 0.3], punch: [5.62], from: [-0.7, 1.35, 5.6], to: [-0.45, 1.2, 4.9], look: [1.3, 0.75, -0.6], lookTo: [1.5, 0.9, -0.6], fov: 42 },
      actors: [{ who: 'aku', x: -0.1, z: 0.55, rot: 1.0, expr: 'shocked', hands: { R: [-0.3, 1.0, 0.3], L: [0.3, 1.0, 0.3] }, keys: [[0.2, { lean: -0.15, hands: { R: [-0.35, 1.55, 0.35], L: [0.35, 1.55, 0.35] }, d: 0.3 }], [1.2, { lean: 0, expr: 'happy', d: 0.5 }], [2.1, { hands: { L: [0.45, 1.8, 0.3] }, d: 0.3 }]] }],
      extras: [octo({ x: 2.0, y: -2.2, z: -0.6, ry: -0.55, look: [0, 0.2], expr: 'happy', up: [] }, [[3.45, { y: -0.75, d: 0.7 }], [4.0, { expr: 'smug', look: [-0.3, 0.1], d: 0.3 }], [4.9, { up: [1, 6], d: 0.6 }], [5.6, { expr: 'happy', d: 0.2 }]], { noFloor: true }),
        { kind: 'heart', at: [1.55, 1.75, -0.45], size: 0.13, from: 5.0, scene: true }, { kind: 'heart', at: [2.05, 2.0, -0.6], size: 0.17, from: 5.3, ph: 0.3, scene: true }, { kind: 'heart', at: [2.55, 1.75, -0.75], size: 0.13, from: 5.6, ph: 0.6, scene: true }] },
    // 3 (7.6-10.0): "Namanya gurita," it climbed on the deck; aku crouches and points, it waves
    { t: 7.6, set: 'dermaga', cam: { tilt: [-2, 2], via: [0.5, 0, 0], from: [-1.0, 1.55, 5.8], to: [-0.4, 1.45, 5.2], look: [0.05, 0.9, -0.3], fov: 42 },
      actors: [{ who: 'aku', x: -0.55, z: 0.1, rot: 0.9, expr: 'happy', hip: 0.62, lean: 0.25, hands: { R: [-0.1, 1.0, 0.55] }, keys: [[0.3, { hands: { R: [-0.05, 1.05, 0.85] }, d: 0.3 }], [1.2, { look: [-0.7, 0.1, 0], d: 0.4 }], [1.9, { look: [0, 0, 0], d: 0.4 }]] }],
      extras: [octo({ x: 0.55, y: 0, z: -0.45, ry: -0.35, scale: 0.85, look: [-0.5, 0], up: [6] }, [[8.2, { look: [0.4, 0.2], d: 0.4 }], [8.9, { up: [6, 5], d: 0.4 }], [9.5, { up: [], d: 0.4 }]])] },
    // 4 (10.0-13.7): "dan darahnya... berwarna biru." Lab: the blue flask glows; aku gasps
    { t: 10.0, set: 'pondok', args: { flasks: 'blue', glowBlue: 0.7 }, cam: { tilt: [2, -2], punch: [12.12], from: [0.4, 1.75, 4.6], to: [0.45, 1.5, 3.4], look: [0.35, 1.3, 0.0], fov: 42 },
      actors: [{ who: 'aku', x: 0.0, z: -0.55, rot: 0.25, expr: 'neutral', look: [0.4, -0.25, 0], hands: { R: [-0.3, 0.95, 0.3], L: [0.3, 0.95, 0.3] }, keys: [[0.6, { lean: 0.15, d: 0.6 }], [2.0, { expr: 'shocked', lean: -0.08, look: [0.1, 0.05, 0], hands: { R: [-0.3, 1.6, 0.4], L: [0.3, 1.6, 0.4] }, d: 0.25 }]] }],
      extras: [octo({ x: 2.15, y: 1.02, z: -0.6, scale: 0.32, look: [-0.6, 0], up: [7] }, [[11.0, { up: [7, 0], d: 0.5 }], [12.3, { expr: 'smug', d: 0.2 }]])] },
    // 5 (13.7-17.5): "Darah kita merah karena zat besi." Aku points at the red flask and the iron nails
    { t: 13.7, set: 'pondok', args: { flasks: 'both', glowRed: 0.75 }, cam: { tilt: [-2, 1], via: [0.3, 0, 0], from: [-0.6, 1.85, 5.8], to: [-0.5, 1.65, 5.0], look: [-0.35, 1.25, 0.0], fov: 42 },
      actors: [{ who: 'aku', x: -0.5, z: -0.55, rot: 0.1, expr: 'happy', hands: { R: [-0.3, 0.95, 0.3], L: [0.3, 0.95, 0.3] }, keys: [[0.4, { hands: { R: [-0.05, 1.12, 0.75] }, lean: 0.1, d: 0.35 }], [0.7, { hands: { L: [0.06, 1.28, 0.5] }, d: 0.3 }], [1.6, { look: [0, -0.3, 0], d: 0.3 }], [2.0, { hands: { R: [-0.25, 1.05, 0.85] }, d: 0.3 }], [2.6, { look: [0, 0, 0.08], nod: 0.12, d: 0.25 }], [2.9, { nod: 0 }]] }] },
    // 6 (17.5-20.6): "Darah gurita biru karena tembaga," the camera slides to the blue flask and the copper
    { t: 17.5, set: 'pondok', args: { flasks: 'both', glowBlue: 0.8 }, cam: { tilt: [1, -1], from: [-0.4, 1.8, 5.4], to: [0.5, 1.7, 5.0], look: [-0.25, 1.25, 0.1], lookTo: [0.45, 1.25, 0.1], fov: 42 },
      actors: [{ who: 'aku', x: 0.2, z: -0.55, rot: -0.1, expr: 'happy', hands: { R: [-0.3, 0.95, 0.3], L: [0.3, 0.95, 0.3] }, keys: [[0.3, { walkTo: [0.55, -0.55], d: 0.6 }], [1.0, { hands: { L: [0.02, 1.1, 0.78] }, lean: 0.12, d: 0.35 }], [1.9, { hands: { R: [-0.25, 1.5, 0.45] }, expr: 'smug', d: 0.3 }]] }] },
    // 7 (20.6-23.4): "namanya hemosianin." The aquarium: see-through octopus, blue blood moving
    { t: 20.6, set: 'pondok', args: { flasks: 'both' }, cam: { tilt: [-2, 1], via: [0.2, 0.15, 0], from: [1.5, 1.85, 3.1], to: [1.9, 1.75, 2.2], look: [2.15, 1.65, -0.6], fov: 42 },
      extras: [{ kind: 'sign', args: ['HEMOSIANIN', { w: 1.5, h: 0.34, bg: '#7fc4ff' }], at: [2.15, 2.3, -1.05] },
        octo({ x: 2.15, y: 1.02, z: -0.6, scale: 0.34, see: 0, look: [-0.3, 0.1] }, [[21.0, { see: 0.75, flowGill: 1, d: 0.6 }], [22.0, { up: [7], d: 0.5 }]])] },
    // 8 (23.4-27.5): "Lalu, tiga jantung itu buat apa?" Aku scratches his head in front of the tank
    { t: 23.4, set: 'pondok', args: { flasks: 'both' }, cam: { tilt: [2, -1], via: [-0.3, 0, 0], from: [0.6, 1.75, 5.0], to: [0.75, 1.7, 4.3], look: [1.3, 1.35, -0.3], fov: 42 },
      actors: [{ who: 'aku', x: 1.15, z: 0.75, rot: -0.35, expr: 'worried', look: [0.6, 0.1, 0], hands: { R: [-0.3, 0.95, 0.3], L: [0.3, 0.95, 0.3] }, keys: [[0.4, { look: [0.1, 0.1, 0.15], d: 0.4 }], ...WAVE(1.0, 8, 'R', [-0.22, 2.15, 0.15], [-0.32, 2.2, 0.05], 0.22), [3.0, { hands: { R: [-0.3, 0.95, 0.3], L: [0.35, 1.2, 0.5] }, look: [0, 0, -0.1], d: 0.4 }]] }],
      extras: [octo({ x: 2.15, y: 1.02, z: -0.6, scale: 0.32, look: [-0.8, 0] }, [[24.5, { look: [-0.3, 0.2], expr: 'smug', d: 0.3 }], [25.4, { up: [1, 6], d: 0.5 }]]),
        { kind: 'heart', at: [1.95, 1.85, -0.5], size: 0.06, from: 24.6, scene: true }, { kind: 'heart', at: [2.15, 1.93, -0.5], size: 0.075, from: 24.85, ph: 0.3, scene: true }, { kind: 'heart', at: [2.35, 1.85, -0.5], size: 0.06, from: 25.1, ph: 0.6, scene: true }] },
    // 9 (27.5-30.8): "Dua jantung kecil memompa darah melewati insang," reef, see-through: two small hearts and gills
    { t: 27.5, set: 'bawahlaut', args: { mode: 'karang' }, cam: { tilt: [-2, 1], via: [0.3, 0.1, 0], from: [1.2, 1.6, 3.9], to: [0.55, 1.45, 3.2], look: [0, 1.15, 0], fov: 42, blur: 14 },
      extras: [octo({ see: 1, flowGill: 0.3, look: [0.4, 0.1] }, [[28.2, { flowGill: 1, d: 0.6 }], [29.8, { look: [0.1, 0.2], d: 0.4 }]])] },
    // 10 (30.8-33.4): "tempat ia mengambil oksigen." Side view of the gills, bubbles, O2 sign
    { t: 30.8, set: 'bawahlaut', args: { mode: 'karang' }, cam: { tilt: [2, -1], from: [2.9, 1.5, 1.7], to: [2.4, 1.45, 2.5], look: [0.2, 1.3, 0], fov: 42, blur: 14 },
      extras: [{ kind: 'sign', args: ['OKSIGEN', { w: 1.1, h: 0.3, bg: '#bff0ff' }], at: [0.9, 1.9, 0.4], rot: [0, 0.9, 0] },
        octo({ see: 1, flowGill: 1, ry: 0.25, look: [0.7, 0.1] }, [[31.6, { expr: 'smug', d: 0.3 }], [32.3, { expr: 'happy', d: 0.3 }]])] },
    // 11 (33.4-38.2): "Jantung ketiga mengirim darah segar itu ke seluruh tubuh." Pull back: fresh blood runs down all eight arms
    { t: 33.4, set: 'bawahlaut', args: { mode: 'karang' }, cam: { tilt: [-1, 1], via: [-0.4, 0.2, 0], from: [0, 1.35, 2.9], to: [0.1, 1.85, 5.0], look: [0, 1.1, 0], lookTo: [0, 0.75, 0], fov: 42, blur: 14 },
      extras: [octo({ see: 1, flowGill: 1, flowBody: 0, look: [0, 0.2] }, [[34.3, { flowBody: 1, d: 0.8 }], [35.5, { up: [6, 1], d: 0.6 }], [36.8, { up: [], d: 0.6 }]])] },
    // 12 (38.2-39.7): "Anehnya," it stops and stares at us
    { t: 38.2, set: 'bawahlaut', args: { mode: 'karang' }, cam: { tilt: [3, 0], from: [0, 1.3, 3.5], to: [0, 1.25, 2.7], look: [0, 1.05, 0], fov: 40, blur: 12 },
      extras: [octo({ expr: 'worried', look: [0.6, 0] }, [[38.5, { look: [0, 0], d: 0.3 }], [38.9, { expr: 'shocked', d: 0.15 }]])] },
    // 13 (39.7-44.7): "jantung ketiga ini berhenti berdetak saat gurita berenang." Open water: it swims, the big heart goes grey
    { t: 39.7, set: 'bawahlaut', args: { mode: 'terbuka' }, cam: { tilt: [-3, 2], via: [0, 0.3, 0.4], punch: [41.0], from: [-0.5, 1.75, 5.8], to: [0.9, 1.8, 5.5], look: [-0.5, 1.45, 0], lookTo: [0.9, 1.6, 0], fov: 42, blur: 10 },
      extras: [octo({ x: -1.4, y: 0.95, swim: 1, rz: -1.0, see: 0.9, flowGill: 1, expr: 'happy', look: [0.6, 0], wave: 1.2 }, [[40.0, { x: 0.2, y: 1.1, d: 4.6 }], [40.9, { stop: 1, expr: 'shocked', d: 0.3 }], [42.6, { expr: 'tired', d: 0.4 }]], { noFloor: true }),
        { kind: 'heart', at: [0.25, 2.75, 0.6], size: 0.2, stopAt: 40.9, scene: true }] },
    // 14 (44.7-47.0): "Bayangkan jantungmu..." Village road: aku running
    { t: 44.7, set: 'kampung', cam: { ease: 'linear', from: [-3.3, 1.5, 6.0], to: [1.1, 1.5, 5.8], look: [-3.3, 1.1, 0], lookTo: [1.1, 1.1, 0], fov: 42 },
      actors: [{ who: 'aku', x: -3.4, z: 0.1, rot: 1.45, expr: 'happy', lean: 0.28, look: [-0.7, 0, 0], keys: [[0.0, { walkTo: [1.0, 0.1], pace: 3.4, d: 2.3 }], [1.2, { expr: 'smug', d: 0.2 }]] }] },
    // 15 (47.0-49.8): "...mogok tiap kali kamu lari." He freezes, hand on his chest
    { t: 47.0, set: 'kampung', cam: { tilt: [-4, 2], punch: [47.05], from: [1.35, 1.65, 4.8], to: [1.2, 1.6, 4.2], look: [1.05, 1.25, 0], fov: 42 },
      actors: [{ who: 'aku', x: 1.0, z: 0.1, rot: 0.6, expr: 'shocked', lean: 0.15, hands: { R: [-0.05, 1.25, 0.32], L: [0.4, 1.4, 0.3] }, keys: [[0.1, { lean: 0.05, d: 0.2 }], [0.9, { expr: 'sick', sick: 0.4, lean: 0.12, hip: 0.7, hands: { L: [0.2, 0.8, 0.45] }, d: 0.6 }], [1.6, { look: [0, -0.2, 0.15], d: 0.5 }], [2.2, { look: [0.3, 0.1, 0], expr: 'wince', d: 0.3 }]] }],
      extras: [{ kind: 'heart', color: '#8b8796', at: [1.3, 1.35, 0.6], size: 0.11, scene: true }] },
    // 16 (49.8-53.9): "Makanya, berenang bikin gurita cepat lelah," tired swimming, sinking
    { t: 49.8, set: 'bawahlaut', args: { mode: 'terbuka' }, cam: { tilt: [2, -2], via: [0.3, 0, 0], from: [0.4, 2.4, 4.4], to: [0.1, 1.5, 3.9], look: [0, 1.9, 0], lookTo: [0, 1.0, 0], fov: 42, blur: 10 },
      extras: [octo({ x: 0, y: 1.6, swim: 1, rz: -0.35, expr: 'tired', tired: 0.5, wave: 0.7, look: [0, -0.3] }, [[50.6, { y: 0.4, rz: -0.1, swim: 0.55, tired: 1, d: 3.0 }], [52.0, { expr: 'sleepy', d: 0.4 }]], { noFloor: true })] },
    // 17 (53.9-57.1): "jadi ia lebih suka merayap." Sandy floor: happy crawling, a crab walks the other way
    { t: 53.9, set: 'bawahlaut', args: { mode: 'pasir', crabFrom: [-2.0, 1.8, 54.0, 3.0] }, cam: { tilt: [-2, 1], from: [0.9, 0.95, 4.2], to: [-0.3, 0.9, 3.9], look: [0.7, 0.55, 0], lookTo: [-0.5, 0.55, 0], fov: 42, blur: 12 },
      extras: [octo({ x: 1.4, y: 0, z: -0.1, ry: -1.0, crawl: 1, scale: 0.8, look: [0.6, 0] }, [[54.0, { x: -0.8, d: 3.1 }], [55.5, { ry: -0.5, look: [0.3, 0.2], expr: 'wink', d: 0.4 }], [56.2, { expr: 'happy', d: 0.3 }]])] },
    // 18 (57.1-58.9): "Belum selesai." Back on the pier, aku pops in
    { t: 57.1, set: 'dermaga', cam: { tilt: [4, -1], from: [0.1, 1.85, 4.4], to: [0.05, 1.8, 3.9], look: [0.0, 1.45, 0], fov: 42 },
      actors: [{ who: 'aku', x: 1.6, z: 0.2, rot: -0.3, expr: 'happy', hands: { R: [-0.3, 0.95, 0.3], L: [0.3, 0.95, 0.3] }, keys: [[0.0, { walkTo: [0, 0.2], pace: 3, d: 0.5 }], [0.4, { rot: 0, hands: { L: [0.35, 1.95, 0.35] }, squash: 0.8, expr: 'smug', d: 0.2 }], [0.7, { squash: 0 }], [1.1, { look: [0.1, 0, 0.12], d: 0.3 }]] }] },
    // 19 (58.9-62.9): "Gurita punya lebih dari lima ratus juta sel saraf." Cave: the brain lights up, sparks everywhere
    { t: 58.9, set: 'bawahlaut', args: { mode: 'gua' }, cam: { tilt: [-2, 2], via: [0.6, 0.2, 0], from: [-0.9, 1.6, 4.2], to: [0.8, 1.5, 3.8], look: [0, 1.25, 0], fov: 42, blur: 12 },
      extras: [{ kind: 'sign', args: ['500 JUTA', { w: 1.3, h: 0.36, bg: '#ffe36a' }], at: [0, 2.15, -0.4] },
        octo({ see: 0.55, brain: 0.3, look: [0, 0.3] }, [[59.4, { brain: 1, d: 0.6 }], [60.3, { glow: 0.35, d: 0.8 }], [61.4, { expr: 'smug', d: 0.2 }]])] },
    // 20 (62.9-67.2): "Dua pertiganya ada di lengan, bukan di otak." Arms glow bright, the brain dims
    { t: 62.9, set: 'bawahlaut', args: { mode: 'gua' }, cam: { tilt: [2, -1], via: [0, 0.4, 0.3], from: [0.2, 2.8, 4.3], to: [0.1, 1.7, 4.0], look: [0, 0.6, 0], lookTo: [0, 0.9, 0], fov: 42, blur: 12 },
      extras: [octo({ see: 0.55, brain: 1, glow: 0.3, look: [0, 0.5] }, [[63.3, { glow: 1, d: 0.9 }], [64.5, { up: [6, 1], d: 0.5 }], [65.5, { brain: 0.1, look: [-0.3, 0.6], expr: 'worried', d: 0.4 }], [66.3, { expr: 'happy', up: [], d: 0.4 }]])] },
    // 21 (67.2-70.8): "Pengisap di lengannya bisa meraba, mengecap," close on the suckers touching a shell
    { t: 67.2, set: 'bawahlaut', args: { mode: 'karang' }, cam: { tilt: [-3, 1], via: [0.2, 0, 0], from: [1.1, 1.0, 2.6], to: [0.85, 1.1, 2.05], look: [0.45, 1.15, 0.6], fov: 40, blur: 16 },
      extras: [octo({ ry: -0.1, wave: 1.3, look: [0.6, 0.3], up: [7] }, [[68.6, { up: [7, 0], d: 0.6 }], [69.6, { expr: 'smug', d: 0.4 }]], { hold: { 7: 'kerang' } })] },
    // 22 (70.8-73.9): "bahkan mencium benda yang disentuh." It lifts a shell to its face and sniffs
    { t: 70.8, set: 'bawahlaut', args: { mode: 'karang' }, cam: { tilt: [2, -1], via: [0.3, 0, 0], from: [-0.5, 1.45, 3.5], to: [-0.3, 1.4, 3.0], look: [0.2, 1.15, 0], fov: 40, blur: 14 },
      extras: [octo({ look: [0.3, 0.3], up: [] }, [[71.0, { up: [7], d: 0.6 }], [71.6, { look: [0.5, 0.5], d: 0.3 }], [72.0, { expr: 'sleepy', d: 0.2 }], [72.9, { expr: 'happy', look: [0, 0], d: 0.3 }]], { hold: { 7: 'kerang' } })] },
    // 23 (73.9-76.3): "Delapan lengannya..." Cave: arms busy on their own (jar, wave, poke)
    { t: 73.9, set: 'bawahlaut', args: { mode: 'gua' }, cam: { tilt: [-2, 2], via: [-0.4, 0.2, 0], from: [-0.6, 1.6, 4.5], to: [-0.2, 1.5, 3.9], look: [0.6, 1.0, -0.2], fov: 42, blur: 12 },
      extras: [octo({ x: 0.2, z: -0.2, ry: 0.35, look: [0.5, 0], up: [6] }, [[74.4, { up: [6, 2], d: 0.4 }], [75.0, { up: [2, 5], d: 0.4 }], [75.6, { up: [5, 6, 1], d: 0.4 }]])] },
    // 24 (76.3-78.7): "...seperti punya pikiran sendiri." Each arm glows a different colour moment, the face confused-happy
    { t: 76.3, set: 'bawahlaut', args: { mode: 'karang' }, cam: { tilt: [2, -2], via: [0.4, 0.3, 0], from: [0.8, 2.4, 3.9], to: [0.3, 1.8, 3.5], look: [0, 0.9, 0], fov: 42, blur: 12 },
      extras: [octo({ look: [-0.5, 0.3], expr: 'worried', up: [1, 6] }, [[76.6, { up: [0, 3, 5], look: [0.5, 0.2], d: 0.35 }], [77.1, { up: [2, 7], look: [-0.2, 0.5], d: 0.35 }], [77.6, { up: [1, 4, 6], expr: 'wink', look: [0, 0], d: 0.35 }]], { state0: true })] },
    // 25 (78.7-83.1): "Tiga jantung, mau kamu pakai buat apa?" Pier at sunset, the two of them; aku asks us
    { t: 78.7, set: 'dermaga', args: { sore: true }, cam: { tilt: [-2, 1], via: [0.3, 0, 0], from: [0.3, 1.6, 5.6], to: [0.2, 1.55, 4.9], look: [0.2, 1.15, 0], fov: 42 },
      actors: [{ who: 'aku', x: -0.4, z: 0.3, rot: 0.15, expr: 'happy', hands: { R: [-0.3, 0.95, 0.3], L: [0.3, 0.95, 0.3] }, talk: [[78.8, 81.6]], keys: [[0.4, { hands: { L: [0.45, 1.5, 0.45] }, d: 0.35 }], [1.6, { look: [0.4, 0, 0], d: 0.3 }], [2.0, { look: [0, 0.05, 0.1], hands: { R: [-0.42, 1.3, 0.5] }, d: 0.35 }], [2.9, { hands: { L: [0.3, 1.0, 0.3] }, d: 0.3 }]] }],
      extras: [octo({ x: 0.75, y: 0, z: -0.15, ry: -0.25, scale: 0.8, look: [-0.4, 0], up: [] }, [[79.0, { up: [1, 6], look: [0.2, 0.2], d: 0.6 }], [80.6, { expr: 'smug', d: 0.2 }]]),
        { kind: 'heart', at: [0.45, 1.85, 0.0], size: 0.1, from: 79.0, scene: true }, { kind: 'heart', at: [0.8, 2.0, -0.1], size: 0.13, from: 79.2, ph: 0.3, scene: true }, { kind: 'heart', at: [1.15, 1.85, -0.2], size: 0.1, from: 79.4, ph: 0.6, scene: true }] },
    // 26 (83.1-88.42): call to action: both wave, icons pop
    { t: 83.1, set: 'dermaga', args: { sore: true }, captionY: 0.8, cam: { tilt: [1, 0], via: [0, 0.3, 0], from: [0.15, 1.65, 5.2], to: [0.15, 1.85, 6.3], look: [0.15, 1.1, 0], fov: 42 },
      actors: [{ who: 'aku', x: -0.4, z: 0.3, rot: 0.1, expr: 'happy', talk: [[83.2, 87.5]], hands: { R: [-0.3, 0.95, 0.3], L: [0.3, 0.95, 0.3] }, keys: [...WAVE(0.3, 10, 'R', [-0.65, 1.8, 0.3], [-0.42, 2.0, 0.3]), [3.0, { look: [0.1, 0, 0.12], expr: 'wink', d: 0.2 }], [3.6, { expr: 'happy' }], [3.8, { hands: { L: [0.45, 1.9, 0.35] }, squash: 0.7, d: 0.2 }], [4.1, { squash: 0 }]] }],
      extras: [octo({ x: 0.75, y: 0, z: -0.15, ry: -0.2, scale: 0.8, look: [-0.2, 0.1], up: [7] }, [[83.5, { up: [6, 7], d: 0.3 }], [84.2, { up: [7], d: 0.3 }], [84.9, { up: [6, 7], d: 0.3 }], [85.6, { up: [7, 0], expr: 'wink', d: 0.3 }], [86.4, { up: [6, 7, 1], expr: 'happy', d: 0.3 }]])] },
  ],
};
