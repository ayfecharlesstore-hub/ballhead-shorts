#!/usr/bin/env node
// ballhead-shorts renderer: headless Chrome over the DevTools protocol, zero npm dependencies (Node 22+).
//   node tools/render.js stills stories/<name> 1.5 7 12      -> stories/<name>/out/stills/t_<t>.jpg
//   node tools/render.js sheet  stories/<name> [n=24]         -> stories/<name>/out/sheet.jpg (n frames across the Short)
//   node tools/render.js video  stories/<name> [workers=3]    -> stories/<name>/out/video.mp4 (silent, 30 fps)
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const [mode, storyArg, ...rest] = process.argv.slice(2);
if (!mode || !storyArg) { console.log('usage: node tools/render.js stills|sheet|video stories/<name> [...]'); process.exit(1); }
const STORY = path.relative(ROOT, path.resolve(storyArg)).split(path.sep).join('/');
const OUT = path.join(ROOT, STORY, 'out'); fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function serve() {
  return new Promise((res) => {
    const s = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(s));
  });
}
async function worker(port, id) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bhs-'));
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--ignore-gpu-blocklist', '--enable-webgl', '--hide-scrollbars', '--window-size=1080,1920', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => { let buf = ''; proc.stderr.on('data', (d) => { buf += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf); if (m) res(m[1]); }); setTimeout(() => rej(new Error('Chrome did not start')), 20000); });
  const ws = new WebSocket(wsUrl); await new Promise((r) => ws.addEventListener('open', r));
  let n = 0; const wait = new Map(); const logs = [];
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') logs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 600)); if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.args.map((a) => a.value).join(' ')); });
  const send = (method, params = {}, sessionId) => new Promise((res) => { const i = ++n; wait.set(i, res); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
  const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/engine/page.html?story=${STORY}${process.env.NOCAP ? "&nocap=1" : ""}` }, sessionId);
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, sessionId); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 800)); return r.result.result.value; };
  for (let i = 0; i < 600; i++) { try { if (await ev('window.READY === true')) break; } catch (e) { /* loading */ } await sleep(100); }
  if (!(await ev('window.READY === true'))) { console.error(logs.join('\n')); throw new Error('page never became READY'); }
  return { ev, logs, close() { try { ws.close(); } catch (e) {} proc.kill('SIGKILL'); setTimeout(() => fs.rmSync(dir, { recursive: true, force: true }), 500); } };
}
const grab = async (w, t) => { const url = await w.ev(`window.renderAt(${t}, 'jpeg')`); return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'); };

(async () => {
  const server = await serve(); const port = server.address().port;
  try {
    if (mode === 'stills' || mode === 'sheet') {
      const w = await worker(port, 0);
      const dur = await w.ev('window.STORY.duration');
      const n = parseInt(rest[0] || '24', 10);
      const ts = mode === 'stills' ? rest.map(Number) : Array.from({ length: n }, (_, i) => +((dur * (i + 0.5)) / n).toFixed(2));
      const dir = path.join(OUT, 'stills'); fs.mkdirSync(dir, { recursive: true });
      const files = [];
      for (const t of ts) { const f = path.join(dir, `t_${t.toFixed(2)}.jpg`); fs.writeFileSync(f, await grab(w, t)); files.push(f); }
      if (w.logs.length) console.log(w.logs.slice(0, 10).join('\n'));
      w.close();
      if (mode === 'sheet') {
        const cols = 8, rows = Math.ceil(files.length / cols);
        const list = path.join(dir, 'list.txt'); fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n'));
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-vf', `scale=270:480,drawtext=text='%{n}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=${cols}x${rows}:padding=4`, '-frames:v', '1', path.join(OUT, 'sheet.jpg')]);
        console.log(`sheet: ${path.join(OUT, 'sheet.jpg')}  times: ${ts.join(' ')}`);
      } else console.log(`stills: ${files.join(' ')}`);
    } else if (mode === 'video') {
      const N = parseInt(rest[0] || '3', 10);
      const ws = await Promise.all(Array.from({ length: N }, (_, i) => worker(port, i)));
      const dur = await ws[0].ev('window.STORY.duration'); const fps = (await ws[0].ev('window.STORY.fps')) || 30;
      const total = Math.ceil(dur * fps); const dir = path.join(OUT, 'frames'); const code = require('crypto').createHash('sha1');
      for (const d of [path.join(ROOT, 'engine'), path.join(ROOT, STORY)]) for (const f of fs.readdirSync(d).sort()) if (/\.(js|json)$/.test(f)) code.update(fs.readFileSync(path.join(d, f)));
      const key = code.digest('hex'), mark = path.join(dir, '.kode');
      if (!process.env.KEEP && fs.existsSync(dir) && (!fs.existsSync(mark) || fs.readFileSync(mark, 'utf8') !== key)) fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(mark, key);
      const F0 = +(process.env.FROM || 0), F1 = Math.min(total, +(process.env.TO || total)); const todo = []; for (let f = F0; f < F1; f++) if (!fs.existsSync(path.join(dir, String(f).padStart(5, '0') + '.jpg'))) todo.push(f);
      let next = 0, done = 0; const t0 = Date.now();
      await Promise.all(ws.map(async (w) => { while (next < todo.length && (Date.now() - t0) < +(process.env.BUDGET || 1e9) * 1000) { const f = todo[next++]; fs.writeFileSync(path.join(dir, String(f).padStart(5, '0') + '.jpg'), await grab(w, f / fps)); done++; if (done % 60 === 0) { const s = (Date.now() - t0) / 1000; console.log(`${done}/${total} frames  ${(s / done).toFixed(2)} s/frame  eta ${Math.round((s / done) * (total - done))} s`); } } }));
      ws.forEach((w) => w.close());
      if (next < todo.length) { console.log(`belum selesai: sisa ${todo.length - next} frame`); server.close(); process.exit(0); }
      if (process.env.FROM || process.env.TO) { console.log(`bagian ${F0}-${F1} selesai`); server.close(); process.exit(0); }
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(fps), '-i', path.join(dir, '%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium', path.join(OUT, 'video.mp4')]);
      console.log(`video: ${path.join(OUT, 'video.mp4')}  ${total} frames in ${Math.round((Date.now() - t0) / 1000)} s`);
    }
  } finally { server.close(); }
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
