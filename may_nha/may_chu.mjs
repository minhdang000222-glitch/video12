// Runs the whole site on this computer: node may_nha/may_chu.mjs   (or double-click start.bat)
// The page code (web/src/worker.js) is the same one Cloudflare runs. It only talks to the outside through
// fetch(), so here fetch() to GitHub is answered locally: "contents" = files in this folder,
// "workflow dispatch" = a render queue, "releases" = finished films in .du_lieu/phim.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { Readable } from 'node:stream';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
try { process.loadEnvFile(path.join(GOC, '.env')); } catch { /* .env is optional */ }
const DATA = path.resolve(process.env.DU_LIEU || path.join(GOC, '.du_lieu'));
const PHIM = path.join(DATA, 'phim'), VIEC = path.join(DATA, 'viec'), PH = path.join(GOC, '.phim_hay');
const CONG = Number(process.env.CONG || 4320);
const PY = [path.join(GOC, '.venv/Scripts/python.exe'), path.join(GOC, '.venv/bin/python')].find(f => fs.existsSync(f)) || 'python';
for (const d of [PHIM, VIEC]) fs.mkdirSync(d, { recursive: true });

// ---------------------------------------------------------------- releases
const so = s => parseInt(crypto.createHash('sha1').update(s).digest('hex').slice(0, 12), 16);
const docJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const TAG = /^[a-z]+-[a-z0-9]+$/;
function banPhim(tag) {
  const d = path.join(PHIM, tag);
  if (!TAG.test(tag) || !fs.existsSync(path.join(d, 'info.json'))) return null;
  const at = fs.statSync(path.join(d, 'info.json')).mtime.toISOString();
  return { id: so(tag), tag_name: tag, body: fs.readFileSync(path.join(d, 'info.json'), 'utf8'), published_at: at, created_at: at,
    assets: fs.readdirSync(d).filter(n => tag === 'giong-mau' || n !== 'info.json').map(name => ({ id: so(tag + '/' + name), name })) };
}
const dsBan = () => fs.readdirSync(PHIM).map(banPhim).filter(Boolean).sort((a, b) => b.published_at.localeCompare(a.published_at));
function tepBan(id) {
  for (const r of dsBan()) for (const a of r.assets) if (a.id === id) return path.join(PHIM, r.tag_name, a.name);
  return null;
}
const LOAI = { '.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.jpg': 'image/jpeg', '.json': 'application/json' };
function guiTep(f, range) {
  const n = fs.statSync(f).size, h = { 'content-type': LOAI[path.extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(range || '');
  let a = 0, b = n - 1, status = 200;
  if (m && (m[1] || m[2])) {
    a = m[1] ? +m[1] : Math.max(0, n - +m[2]); b = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
    if (a > b) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } });
    status = 206; h['content-range'] = `bytes ${a}-${b}/${n}`;
  }
  h['content-length'] = String(b - a + 1);
  return new Response(Readable.toWeb(fs.createReadStream(f, { start: a, end: b })), { status, headers: h });
}

// ---------------------------------------------------------------- render queue (one film at a time: each already uses the whole GPU)
const MAY = {
  'render.yml': { loai: 'job', lenh: [['engine/lam_video.py', 'JOB', 'OUT']] },
  'ke-chuyen.yml': { loai: 'kc', lenh: [['ke_chuyen/dung_phim.py', 'JOB', 'OUT']] },
  'kich-tinh.yml': { loai: 'kt', lenh: [['tong_tai/lam_phim.py', 'JOB', 'OUT']] },
  'anime.yml': { loai: 'am', lenh: [['anime/lam_phim.py', 'JOB', 'OUT']] },
  'xem-thu.yml': { loai: 'axt', lenh: ['', 'd3d11', 'phan_mem'].map(BO_VE => Object.assign(['anime/lam_phim.py', '--xem', 'JOB', 'OUT'], { env: BO_VE ? { BO_VE } : {} })) },
  'phim-hay.yml': { loai: 'ph', lenh: [['may_nha/phim_hay.py', 'JOB', 'OUT']] },
  'nghe-thu.yml': { loai: 'giong', lenh: [['engine/nghe_thu.py', 'OUT']] },
  'xu-ly-kho.yml': { loai: 'kho', lenh: [['engine/xu_ly_kho.py']] },
};
const LUOT = []; // newest first
const cho = [];
let dang = null;
function them(wf, id, job) {
  const m = MAY[wf], tag = `${m.loai}-${id}`, d = path.join(VIEC, tag);
  if (!TAG.test(tag)) throw new Error('bad job id');
  fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'job.json'), job || '{}');
  const r = { id: so(tag + Date.now()), wf, tag, d, display_title: `${m.loai} ${id}`, status: 'queued', conclusion: null, html_url: `/nhat-ky/${tag}`, created_at: new Date().toISOString() };
  LUOT.unshift(r); LUOT.length = Math.min(LUOT.length, 200); cho.push(r); chay();
}
async function chay() {
  if (dang || !cho.length) return;
  const r = dang = cho.shift(), out = path.join(r.d, 'out'), nk = fs.openSync(path.join(r.d, 'nhat_ky.txt'), 'a');
  Object.assign(r, { status: 'in_progress', run_started_at: new Date().toISOString() });
  console.log(`[${r.tag}] bắt đầu`);
  let ma = 1;
  for (const l of MAY[r.wf].lenh) {
    ma = await new Promise(xong => {
      const c = spawn(PY, ['-u', ...l.map(x => x === 'JOB' ? path.join(r.d, 'job.json') : x === 'OUT' ? out : x)],
        { cwd: GOC, windowsHide: true, stdio: ['ignore', nk, nk], env: { ...process.env, PYTHONUTF8: '1', DU_LIEU: DATA, ...l.env } });
      r.pid = c.pid;
      c.on('error', e => { fs.writeSync(nk, String(e) + '\n'); xong(1); });
      c.on('exit', k => xong(k ?? 1));
    });
    if (ma === 0) break;
  }
  fs.closeSync(nk);
  try { cat(r, out, ma); } catch (e) { ma = 1; hong(r.tag, 'Không cất được phim: ' + e.message); }
  Object.assign(r, { status: 'completed', conclusion: ma === 0 ? 'success' : 'failure', pid: 0 });
  console.log(`[${r.tag}] ${ma === 0 ? 'xong' : 'LỖI, xem ' + path.join(r.d, 'nhat_ky.txt')}`);
  dang = null; chay();
}
function hong(tag, error) {
  const d = path.join(PHIM, tag); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'info.json'), JSON.stringify({ ok: false, error }));
}
/** Move the finished files into the film folder, info.json last because it marks the film as ready. */
function cat(r, out, ma) {
  if (r.wf === 'xu-ly-kho.yml') return;
  const nghe = r.wf === 'nghe-thu.yml', tag = nghe ? 'giong-mau' : r.tag;
  let info = nghe ? { ok: ma === 0 } : docJson(path.join(out, 'info.json'));
  if (!info || (ma !== 0 && info.ok)) info = { ok: false, error: 'Máy dựng bị dừng giữa chừng. Mở nhật ký để xem chi tiết.' };
  if (nghe && ma !== 0) return;                                    // keep the previous samples
  const d = path.join(PHIM, tag); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
  if (info.ok) for (const n of fs.readdirSync(out)) {
    if (!/\.(mp4|jpg|m4a)$/.test(n) && n !== 'giong.json') continue;
    const ten = n === 'video.mp4' && info.file || n === 'video_ngang.mp4' && info.file_ngang || n;
    fs.renameSync(path.join(out, n), path.join(d, path.basename(ten)));
  }
  fs.writeFileSync(path.join(d, 'info.json'), JSON.stringify(info));
  fs.rmSync(out, { recursive: true, force: true });                // frames and voice clips, hundreds of MB per film
}
// Jobs that were running when the window was closed must not look "waiting" forever.
for (const tag of fs.readdirSync(VIEC)) if (TAG.test(tag) && !/^(giong|kho)-/.test(tag) && !fs.existsSync(path.join(PHIM, tag, 'info.json'))) { hong(tag, 'Phần mềm bị tắt khi đang dựng. Hãy bấm dựng lại.'); fs.rmSync(path.join(VIEC, tag, 'out'), { recursive: true, force: true }); }

// ---------------------------------------------------------------- GitHub API, answered locally
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
const trong = (goc, p) => { const f = path.resolve(goc, p); if (!f.startsWith(goc + path.sep)) throw new Error('path outside folder'); return f; };
function noiDung(p, method, body, tho) {
  const f = trong(GOC, p), co = fs.existsSync(f);
  if (method === 'PUT') {
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(body.content, 'base64'));
    if (/^engine\/assets\/kho_moi\/.+\.(png|jpe?g|webp)$/i.test(p)) them('xu-ly-kho.yml', Date.now().toString(36));
    return json({ ok: true });
  }
  if (!co) return json({ message: 'Not Found' }, 404);
  if (method === 'DELETE') { fs.rmSync(f); return json({ ok: true }); }
  if (fs.statSync(f).isDirectory()) return json(fs.readdirSync(f, { withFileTypes: true }).map(x => ({ name: x.name, type: x.isDirectory() ? 'dir' : 'file' })));
  const b = fs.readFileSync(f);
  return tho ? new Response(b) : json({ name: path.basename(f), sha: crypto.createHash('sha1').update(b).digest('hex'), content: b.toString('base64') });
}
function github(u, opt) {
  const p = decodeURIComponent(u.pathname).replace(/^\/repos\/[^/]+\/[^/]+/, ''), method = opt.method || 'GET', body = opt.body ? JSON.parse(opt.body) : null;
  const accept = new Headers(opt.headers).get('accept') || '';
  let m;
  if (m = p.match(/^\/contents\/(.+)$/)) return noiDung(m[1], method, body, accept.includes('raw'));
  if (p === '/releases') { const k = +(u.searchParams.get('per_page') || 30), t = +(u.searchParams.get('page') || 1); return json(dsBan().slice((t - 1) * k, t * k)); }
  if (m = p.match(/^\/releases\/tags\/(.+)$/)) { const r = banPhim(m[1]); return r ? json(r) : json({}, 404); }
  if (m = p.match(/^\/releases\/assets\/(\d+)$/)) {
    const f = tepBan(+m[1]);
    if (!f) return json({}, 404);
    return opt.redirect === 'manual' ? new Response(null, { status: 302, headers: { location: 'http://tep.may-nha/' + m[1] } }) : guiTep(f);
  }
  if ((m = p.match(/^\/releases\/(\d+)$/)) && method === 'DELETE') {
    const r = dsBan().find(x => x.id === +m[1]);
    if (r) for (const g of [PHIM, VIEC]) fs.rmSync(path.join(g, r.tag_name), { recursive: true, force: true });
    return new Response(null, { status: 204 });
  }
  if (p.startsWith('/git/refs/')) return new Response(null, { status: 204 });
  if (m = p.match(/^\/actions\/workflows\/([a-z-]+\.yml)\/dispatches$/)) {
    if (!MAY[m[1]]) return json({}, 404);
    const i = body.inputs || {}; them(m[1], i.job_id || Date.now().toString(36), i.job); return new Response(null, { status: 204 });
  }
  if (m = p.match(/^\/actions\/workflows\/([a-z-]+\.yml)\/runs$/)) return json({ workflow_runs: LUOT.filter(r => r.wf === m[1]).slice(0, +(u.searchParams.get('per_page') || 20)).map(({ d, pid, ...r }) => r) });
  if (/^\/actions\/runs\/\d+\/jobs$/.test(p)) return json({ jobs: [{ conclusion: 'failure', steps: [{}] }] });
  return json({ message: 'Not Found' }, 404);
}
const fetchThat = globalThis.fetch;
globalThis.fetch = async (url, opt = {}) => {
  const u = new URL(typeof url === 'string' ? url : url.url);
  if (u.hostname === 'api.github.com') return github(u, opt);
  if (u.hostname === 'tep.may-nha') return guiTep(tepBan(+u.pathname.slice(1)), new Headers(opt.headers).get('range'));
  if (u.hostname === 'raw.githubusercontent.com') {
    const p = decodeURIComponent(u.pathname).split('/').slice(4).join('/'), f = trong(PH, p);
    return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response('', { status: 404 });
  }
  return fetchThat(url, opt);
};

// ---------------------------------------------------------------- web server
registerHooks({ load(url, ctx, next) {
  if (url.endsWith('.html')) return { format: 'module', shortCircuit: true, source: 'export default ' + JSON.stringify(fs.readFileSync(fileURLToPath(url), 'utf8')) };
  if (url.endsWith('/web/src/worker.js')) return { format: 'module', shortCircuit: true, source: fs.readFileSync(fileURLToPath(url), 'utf8') };
  return next(url, ctx);
} });
const { default: trangWeb } = await import('../web/src/worker.js');
const APP_PASSWORD = crypto.randomBytes(16).toString('hex');       // never shown: this server signs its own requests, see below
const COOKIE = 'xuong=' + crypto.createHash('sha256').update(APP_PASSWORD + '|xuongvideo').digest('hex');
const env = { REPO: 'may/nha', PH_REF: 'main', GH_TOKEN: 'x', APP_PASSWORD, CLAUDE_KEY: process.env.CLAUDE_KEY || '', SUPADATA_KEY: process.env.SUPADATA_KEY || '' };
const NHA = new Set([`127.0.0.1:${CONG}`, `localhost:${CONG}`]);
http.createServer(async (q, s) => {
  try {
    // No password on this machine, so refuse other sites (DNS rebinding, cross-site POST) instead.
    const tu = q.headers.origin;
    if (!NHA.has(q.headers.host) || (tu && !NHA.has(tu.replace(/^http:\/\//, '')))) { s.writeHead(403).end(); return; }
    const m = /^\/nhat-ky\/([a-z]+-[a-z0-9]+)$/.exec(q.url);
    if (m) { const f = path.join(VIEC, m[1], 'nhat_ky.txt'); s.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }).end(fs.existsSync(f) ? fs.readFileSync(f) : 'Chưa có nhật ký.'); return; }
    const phan = []; for await (const c of q) phan.push(c);
    const headers = new Headers(); for (const [k, v] of Object.entries(q.headers)) if (k !== 'cookie') headers.set(k, String(v));
    headers.set('cookie', COOKIE);
    const r = await trangWeb.fetch(new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers, body: phan.length ? Buffer.concat(phan) : undefined }), env);
    s.writeHead(r.status, Object.fromEntries(r.headers));
    if (!r.body) { s.end(); return; }
    const luong = Readable.fromWeb(r.body); luong.on('error', () => s.destroy()); s.on('close', () => luong.destroy()); luong.pipe(s);
  } catch (e) { console.error(e); if (!s.headersSent) s.writeHead(500); s.end('Lỗi máy chủ'); }
}).listen(CONG, '127.0.0.1', () => {
  console.log(`Xưởng video đang chạy: http://127.0.0.1:${CONG}\nĐóng cửa sổ này là tắt. Phim nằm ở ${PHIM}`);
  if (process.argv.includes('--mo') && process.platform === 'win32') spawn('cmd', ['/c', 'start', '', `http://127.0.0.1:${CONG}/anime`], { detached: true, windowsHide: true });
}).on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Cổng ${CONG} đang có phần mềm khác dùng (có thể Xưởng video đã mở sẵn).` : e); process.exit(1); });
const tat = () => { if (dang?.pid) process.platform === 'win32' ? spawnSync('taskkill', ['/pid', String(dang.pid), '/t', '/f']) : process.kill(dang.pid); process.exit(0); };
for (const t of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(t, tat);
