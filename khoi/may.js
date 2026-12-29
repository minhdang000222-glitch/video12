// Turns a film module (khoi/phim/<name>.js) into frames. Every frame is a pure function of time, so chunks can render in parallel.
import { THREE, kep, em, troi, rng } from './the_gioi.js';
import { EffectComposer } from './three/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './three/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from './three/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from './three/jsm/postprocessing/OutputPass.js';
const W = 1080, H = 1920;
// Drawing cost, from the page address: s = size of the 3D picture, m = edge smoothing samples, ao = soft contact shade, b = shadow map size. Defaults are for a graphics card.
const CO = new URLSearchParams(location.search), so = (k, d) => CO.has(k) ? +CO.get(k) : d, TL3 = so('s', 1), MAU_ = so('m', 4), AO_ = so('ao', 1), W3 = Math.round(W * TL3 / 2) * 2, H3 = Math.round(H * TL3 / 2) * 2; window.BONG = so('b', 4096);
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
window.R_ = R; R.setPixelRatio(1); R.setSize(W3, H3, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.06;
const cam = new THREE.PerspectiveCamera(40, W / H, .1, 400), rong = new THREE.Scene();
const comp = new EffectComposer(R, new THREE.WebGLRenderTarget(W3, H3, { type: THREE.HalfFloatType, samples: MAU_ })), rp = new RenderPass(rong, cam), ao = AO_ ? new GTAOPass(rong, cam, W3, H3) : null;
if (ao) { ao.updateGtaoMaterial({ radius: .55, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 16 }); ao.blendIntensity = .9; }
comp.addPass(rp); if (ao) comp.addPass(ao); comp.addPass(new OutputPass());
const C = document.createElement('canvas'); C.width = W; C.height = H; document.body.append(C); const g = C.getContext('2d', { alpha: false });
let P, TL, ENV = [], dangDung = -1, canh = null;
// Bloom and colour for one picture: a small bright copy is blurred and added back; whip = sideways smear when the place changes.
const NHO = document.createElement('canvas'); NHO.width = 135; NHO.height = 240; const gn = NHO.getContext('2d'), TAM = document.createElement('canvas'); TAM.width = W / 2; TAM.height = H / 2; const gt = TAM.getContext('2d', { alpha: false });
function mauPhim(toi) {
  gn.filter = 'none'; gn.globalCompositeOperation = 'source-over'; gn.drawImage(C, 0, 0, 135, 240); gn.globalCompositeOperation = 'multiply'; gn.drawImage(NHO, 0, 0); gn.drawImage(NHO, 0, 0);
  g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = toi ? .2 : .05; for (const [k, a] of [[34, 45], [17, 24]]) { gt.imageSmoothingEnabled = true; gt.drawImage(NHO, 0, 0, a, a * 16 / 9); g.drawImage(TAM, 0, 0, a, a * 16 / 9, 0, 0, W, H); } g.restore();
}
function quet(k, doc) { // k 0..1: strength of the smear
  gt.drawImage(C, 0, 0, W / 2, H / 2); const n = 9, d = k * (doc ? 260 : 330); for (let i = 1; i <= n; i++) { g.globalAlpha = 1 / (i + 1); const x = (i / n - .5) * d * (i % 2 ? 1 : -1); g.drawImage(TAM, doc ? 0 : x, doc ? x : 0, W, H); } g.globalAlpha = 1;
}
const sach = s => s.replace(/\*/g, '');

window.nap = async ten => { await document.fonts.load('800 40px Mont', 'Ắ'); await document.fonts.load('900 40px Mont', 'Ắ'); P = (await import(`./phim/${ten}.js`)).default; return { ten: P.ten, ngon: P.ngon || 'vi', nhac: P.nhac, bao: P.bao || [], bai: P.bai || '', loi: P.doan.filter(d => d.loi).map(d => ({ loi: d.doc || sach(d.loi), giong: P.giong[d.ai || 'toi'], ai: d.ai || 'toi', ke: d.ke ?? (d.ai && d.ai !== 'toi' ? 0 : 1), nu: P.nu?.[d.ai] })) }; };

// dai: seconds of each spoken line; nhip: where each line has sound, for caption timing
window.xep = (dai, nhip = []) => {
  let t = .15, k = 0; const noi = [], shots = [], am = [], chu = [], nen = [];
  for (const d of P.doan) {
    const a = t, L = d.loi ? dai[k] : 0, b = a + L + (d.nghi ?? (d.loi ? .1 : 0)) + (d.lang || 0);
    if (d.loi) { noi.push({ t: a, ai: d.ai || 'toi' }); chuTheo(d, a, L, nhip[k], chu); k++; }
    const tong = d.canh.reduce((s, c) => s + (c.phan || 1), 0); let x = a;
    d.canh.forEach((c, i) => { const y = i === d.canh.length - 1 ? b : x + (b - a) * (c.phan || 1) / tong; shots.push({ c, t0: x, t1: y, ai: d.ai || 'toi' }); for (const [q, tn, to] of c.am || []) am.push({ t: x + (q < 0 ? y - x + q : q), ten: tn, to }); x = y; });
    t = b;
  }
  shots[0].t0 = 0; TL = { T: t + (P.duoi || 0), noi, shots, am, chu }; shots.at(-1).t1 = TL.T;
  for (const s of shots) { const amb = s.c.amb || 'que'; nen.length && nen.at(-1).amb === amb ? nen.at(-1).t1 = s.t1 : nen.push({ t0: s.t0, t1: s.t1, amb }); }
  return { T: TL.T, noi, am, canh: nen, shots: shots.map(s => ({ t0: s.t0, t1: s.t1, co: '' })) };
};
window.datEnv = e => { ENV = e; };
function chuTheo(d, a, L, nh, ra) { // two words at a time, timed by letter count over the voiced parts of the line
  const w = d.loi.split(/\s+/); let do_ = false; const tu = w.map(x => { const m = x.startsWith('*') || do_; if (x.includes('*')) do_ = x.startsWith('*') ? !/\*.*\*/.test(x) : false; return { s: x.replace(/\*/g, ''), m }; });
  const doan = nh?.length ? nh : [[0, L]], tg = doan.reduce((s, [x, y]) => s + y - x, 0), nang = tu.map(x => 2.2 + x.s.replace(/[^\p{L}\d]/gu, '').length * .55 + (/[,.!?]$/.test(x.s) ? .6 : 0)), tn = nang.reduce((s, x) => s + x, 0);
  const gio = u => { let c = u * tg; for (const [x, y] of doan) { if (c <= y - x) return x + c; c -= y - x; } return doan.at(-1)[1]; };
  let c = 0; const cum = []; for (let i = 0; i < tu.length;) { const n = i + 1 < tu.length && !/[,.!?:]$/.test(tu[i].s) ? 2 : 1, q = tu.slice(i, i + n), e = c + nang.slice(i, i + n).reduce((s, x) => s + x, 0); cum.push({ t0: a + gio(c / tn), t1: a + gio(e / tn), q }); c = e; i += n; }
  cum.forEach((x, i) => { x.t1 = i + 1 < cum.length ? cum[i + 1].t0 : a + L + .12; ra.push(x); });
}
function dung(i) {
  if (i === dangDung) return; if (canh) { canh.s.traverse(o => o.isLight && o.shadow?.map?.dispose()); }
  const s = new THREE.Scene(), c = TL.shots[i].c, W_ = { s, cam, them: (...x) => (s.add(...x), x[0]) }; troi(s, c.troi || 'ngay', c.tam || [0, 0, 0], c.rong || 13, c.sau || (c.may[0][2] >= c.may[1][2] ? 1 : -1)); canh = { s, ve: c.dung(W_) }; dangDung = i; if (ao) { ao.enabled = true; s.traverse(o => { if (o.isSprite || o.isInstancedMesh || o.material?.isShaderMaterial) ao.enabled = false; }); }   // the contact shade would draw soft puffs as solid cards
}
const nh = (t, k) => Math.sin(t * 1.7 + k) * .6 + Math.sin(t * 2.9 + k * 2.3) * .4;
window.veKhung = t => {
  let i = TL.shots.findIndex(s => t < s.t1 - 1e-6); if (i < 0) i = TL.shots.length - 1; dung(i); const S = TL.shots[i], c = S.c, tt = Math.max(0, t - S.t0), D = S.t1 - S.t0, u = kep(tt / D), noi = ENV[Math.floor(t * 60)] || 0;
  const q = (c.em === 0 ? u : u * .6 + em(u) * .4) * Math.min(1, D / 2.4), m = c.may, l = (a, b) => a.map((x, k) => x + ((b || a)[k] - x) * q), p = l(m[0], m[2]), n = l(m[1], m[3]); cam.fov = c.fov ? (Array.isArray(c.fov) ? c.fov[0] + (c.fov[1] - c.fov[0]) * q : c.fov) : 40; cam.updateProjectionMatrix();
  const rung = (c.rung?.(tt, u) || 0); cam.position.set(p[0] + nh(t, 1) * .02 + Math.sin(t * 71) * rung, p[1] + nh(t, 2) * .02 + Math.cos(t * 83) * rung, p[2]); cam.lookAt(n[0], n[1], n[2]); cam.rotation.z += c.nghieng || 0;
  canh.ve?.({ t: tt, u, D, noi: S.ai === c.noiBoi || c.noiBoi === true ? noi : 0, gio: t }); rp.scene = canh.s; if (ao) ao.scene = canh.s; comp.render(); g.imageSmoothingQuality = 'high'; g.fillStyle = '#ff00ff'; g.fillRect(0, 0, W, H); g.drawImage(R.domElement, 0, 0, W, H); if (window.THU_TRONG-- > 0 || R.getContext().isContextLost() || [[9, 9], [W >> 1, H >> 1], [W - 9, H - 9]].every(([x, y]) => { const d = g.getImageData(x, y, 1, 1).data; return d[0] === 255 && !d[1] && d[2] === 255; })) throw Error('HINH_TRONG'); mauPhim(/dem/.test(c.troi)); const qv = c.quet && tt < .16 ? 1 - tt / .16 : S.t1 - t < .1 && TL.shots[i + 1]?.c.quet ? 1 - (S.t1 - t) / .1 : 0; if (qv > .04) quet(qv, c.quet === 2); phu(t, S, u, tt); return C;
};
function phu(t, S, u, tt) {
  const v = g.createRadialGradient(W / 2, H * .46, H * .32, W / 2, H * .46, H * .68); v.addColorStop(0, 'rgba(20,8,16,0)'); v.addColorStop(1, 'rgba(20,8,16,.34)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  if (S.c.troi === 'xua') { g.globalCompositeOperation = 'color'; g.fillStyle = 'rgba(176,128,62,.62)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  if (S.c.dem) { const [a, b, nhan, mau, q0 = 0, q1 = 1] = S.c.dem, k = kep((u - q0) / (q1 - q0)), x = Math.round(a + (b - a) * k ** 3), to = k >= 1 ? 1 + .06 * Math.exp(-(u - q1) * 12) : 1; if (u >= q0) { g.save(); g.translate(W / 2, 330); g.scale(to, to); g.fillStyle = 'rgba(24,20,34,.86)'; g.beginPath(); g.roundRect(-430, -130, 860, 260, 36); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = mau; g.font = '900 138px Mont'; g.fillText(x.toLocaleString('vi-VN'), 0, -30); g.fillStyle = '#fff'; g.font = '800 58px Mont'; g.fillText(nhan, 0, 76); g.restore(); } }
  if (S.c.tieuDe) { g.save(); g.textAlign = 'center'; g.lineJoin = 'round'; S.c.tieuDe.forEach(([s, m], i) => { let c = 104; do g.font = `900 ${c}px Mont`; while (g.measureText(s).width > 980 && (c -= 4) > 40); g.lineWidth = 22; g.strokeStyle = '#1c1218'; g.strokeText(s, W / 2, 250 + i * 122); g.fillStyle = m; g.fillText(s, W / 2, 250 + i * 122); }); g.restore(); }
  const x = TL.chu.find(x => t >= x.t0 && t < x.t1); if (!x) return; const k = kep((t - x.t0) / .1), to = .82 + .18 * (1 - (1 - k) ** 3); g.save(); g.translate(W / 2, 1330); g.scale(to, to); g.font = '900 78px Mont'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round'; const ds = x.q.map(z => z.s.replace(/[.,!?:]+$/, '')), sp = 24, rg = ds.map(s => g.measureText(s).width), tg = rg.reduce((a, b) => a + b, 0) + sp * (ds.length - 1); let X = -tg / 2;
  ds.forEach((s, i) => { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 6; g.lineWidth = 18; g.strokeStyle = '#17101a'; g.strokeText(s, X, 0); g.shadowColor = 'transparent'; g.fillStyle = x.q[i].m ? '#ff4a3d' : '#fff'; g.fillText(s, X, 0); X += rg[i] + sp; }); g.restore();
}
// Without a graphics card the 3D context is sometimes lost for a moment and gives empty pictures. An empty picture never goes into a film: wait, build the shot again, draw again.
window.MAT_HINH = 0;
window.anhKhung = async (t, q = .93) => { for (let k = 0; ; k++) try { return veKhung(t).toDataURL('image/jpeg', q); } catch (e) { if (e.message !== 'HINH_TRONG' || k > 80) throw e; window.MAT_HINH++; await new Promise(r => setTimeout(r, 250)); if (!R.getContext().isContextLost()) dangDung = -1; } };
window.cacCanh = () => TL.shots.map(s => [s.t0, s.t1]);
window.biaKhung = q => { const s = TL.shots[0]; return anhKhung(s.t0 + (s.t1 - s.t0) * .6, q); };
window.san = 1;
