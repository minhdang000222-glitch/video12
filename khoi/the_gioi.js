// Block-people world for "phim khối 3D": materials, characters, animals, houses, the street, light and sky.
// Everything is code: no image files. A film (khoi/phim/*.js) builds its shots from these parts.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './three/jsm/geometries/RoundedBoxGeometry.js';
export { THREE };

export const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const em = x => { x = kep(x); return x * x * (3 - 2 * x); };
export const nay = x => { x = kep(x); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };     // ease out with a small overshoot
export const lung = (a, b, u) => a + (b - a) * u;
export const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const nho = new Map(), giu = (k, f) => { if (!nho.has(k)) nho.set(k, f()); return nho.get(k); };

// ---------------------------------------------------------------- canvas textures
export const ve = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export function anh(c, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
export const sang = (mau, k) => { const c = new THREE.Color(mau), h = {}; c.getHSL(h, THREE.SRGBColorSpace); return '#' + c.setHSL(h.h, h.s, kep(h.l * k), THREE.SRGBColorSpace).getHexString(); };
export function hat(g, w, h, n, do_, r = rng(7)) { for (let i = 0; i < n; i++) { g.fillStyle = r() < .5 ? `rgba(0,0,0,${do_ * r()})` : `rgba(255,255,255,${do_ * r()})`; const s = 1 + r() * 2.5; g.fillRect(r() * w, r() * h, s, s); } }
export const HOA = {
  van: m => ve(512, 512, (g, w, h) => { const r = rng(3); for (let y = 0; y < 8; y++) { g.fillStyle = sang(m, .9 + r() * .2); g.fillRect(0, y * 64, w, 64); const x = 60 + r() * 380; g.fillStyle = sang(m, .9 + r() * .2); g.fillRect(x, y * 64, w - x, 64); g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(0, y * 64, w, 4); g.fillRect(x, y * 64, 3, 64); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, y * 64 + 4, w, 3); for (let k = 0; k < 7; k++) { g.strokeStyle = `rgba(60,30,10,${.05 + r() * .09})`; g.lineWidth = 1.5; g.beginPath(); const yy = y * 64 + 10 + r() * 50, xx = r() * w; g.moveTo(xx, yy); g.bezierCurveTo(xx + 50, yy + 5, xx + 90, yy - 5, xx + 150, yy); g.stroke(); } } }),
  gach: m => ve(512, 512, (g, w, h) => { const r = rng(5); g.fillStyle = sang(m, .62); g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) { g.fillStyle = sang(m, .86 + r() * .26); g.beginPath(); g.roundRect(x * 102 + (y % 2) * 51 + 3, y * 64 + 3, 96, 58, 12); g.fill(); } hat(g, w, h, 3000, .1); }),
  da: m => ve(512, 512, (g, w, h) => { const r = rng(9); g.fillStyle = sang(m, .6); g.fillRect(0, 0, w, h); let y = 0; while (y < h) { const c = 90 + r() * 45; let x = -r() * 80; while (x < w) { const d = 120 + r() * 90; g.fillStyle = sang(m, .84 + r() * .28); g.beginPath(); g.roundRect(x + 4, y + 4, d - 7, c - 7, 16); g.fill(); x += d; } y += c; } hat(g, w, h, 5000, .14); }),
  co: m => ve(512, 512, (g, w, h) => { const r = rng(11); g.fillStyle = m; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.strokeStyle = sang(m, .78 + r() * .5); g.globalAlpha = .5; g.lineWidth = 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 6 - 3, y - 6 - r() * 8); g.stroke(); } g.globalAlpha = 1; }),
  dat: m => ve(512, 512, (g, w, h) => { const r = rng(13); g.fillStyle = m; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = sang(m, .86 + r() * .28); g.globalAlpha = .5; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 40, 5 + r() * 16, r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; hat(g, w, h, 6000, .16); }),
  vai: m => ve(256, 256, (g, w, h) => { g.fillStyle = m; g.fillRect(0, 0, w, h); g.globalAlpha = .07; for (let i = 0; i < 256; i += 4) { g.fillStyle = i % 8 ? '#000' : '#fff'; g.fillRect(i, 0, 2, h); g.fillRect(0, i, w, 2); } g.globalAlpha = 1; hat(g, w, h, 900, .08); }),
  caro: m => ve(256, 256, (g, w, h) => { g.fillStyle = m; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(20,16,40,.3)'; g.fillRect(i * 64 + 10, 0, 26, h); g.fillRect(0, i * 64 + 10, w, 26); g.fillStyle = 'rgba(255,240,200,.5)'; g.fillRect(i * 64 + 48, 0, 4, h); g.fillRect(0, i * 64 + 48, w, 4); } }),
  soc: m => ve(256, 256, (g, w, h) => { g.fillStyle = m; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 64 + 18, w, 22); }),
  cham: m => ve(256, 256, (g, w, h) => { g.fillStyle = m; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.8)'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 64 + (y % 2 ? 16 : 48), y * 64 + 32, 9, 0, 7); g.fill(); } }),
  toc: m => ve(256, 256, (g, w, h) => { const r = rng(17); g.fillStyle = m; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { g.strokeStyle = sang(m, r() < .5 ? .6 : 1.45); g.globalAlpha = .4; g.lineWidth = 1 + r() * 3; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, 80, x - 8, 170, x + 4, h); g.stroke(); } g.globalAlpha = 1; }),
  ngoi: m => ve(512, 512, (g, w, h) => { const r = rng(19); g.fillStyle = sang(m, .55); g.fillRect(0, 0, w, h); for (let y = 8; y >= 0; y--) for (let x = -1; x < 9; x++) { g.fillStyle = sang(m, .85 + r() * .3); g.beginPath(); g.roundRect(x * 64 + (y % 2) * 32 + 2, y * 64 - 24, 60, 84, [4, 4, 26, 26]); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.stroke(); } }),
};
export function chat(mau, hoa, rx = 1, ry = 1, o = {}) {
  return giu(`m|${mau}|${hoa}|${rx}|${ry}|${JSON.stringify(o)}`, () => new THREE.MeshStandardMaterial({ color: hoa ? '#fff' : mau, map: hoa ? anh(giu(`c|${hoa}|${mau}`, () => HOA[hoa](mau)), rx, ry) : null, roughness: .86, metalness: 0, ...o }));
}
export const kim = mau => chat(mau, null, 1, 1, { metalness: .75, roughness: .32 });

// ---------------------------------------------------------------- solids
export const nhom = (...c) => { const g = new THREE.Group(); const q = c.filter(Boolean); if (q.length) g.add(...q); return g; };
const bong = m => { m.castShadow = m.receiveShadow = true; return m; };
export const luoi = (geo, mat, x = 0, y = 0, z = 0) => { const m = bong(new THREE.Mesh(geo, mat)); m.position.set(x, y, z); return m; };
export function hop(w, h, d, mat, x, y, z, r = .06) { r = Math.min(r, w / 2.05, h / 2.05, d / 2.05); return luoi(giu(`h|${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 4, r)), mat, x, y, z); }
export const tru = (r1, r2, h, mat, x, y, z, n = 28) => luoi(giu(`t|${r1}|${r2}|${h}|${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n)), mat, x, y, z);
export const cau = (r, mat, x, y, z, n = 24) => luoi(giu(`s|${r}|${n}`, () => new THREE.SphereGeometry(r, n, n * .7 | 0)), mat, x, y, z);
export const non = (r, h, mat, x, y, z, n = 24) => luoi(giu(`n|${r}|${h}|${n}`, () => new THREE.ConeGeometry(r, h, n)), mat, x, y, z);
export const vong = (r, d, mat, x, y, z) => luoi(giu(`v|${r}|${d}`, () => new THREE.TorusGeometry(r, d, 12, 40)), mat, x, y, z);
export const quay = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };
export const co = (m, x, y, z) => { m.scale.set(x, y ?? x, z ?? x); return m; };
export function tam(w, h, c, o = {}) { const t = anh(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, ...o })); m.receiveShadow = true; return m; }
export const ban = (w, h, f) => ve(w, h, f);

export { nguoi } from './nguoi.js';                                       // people
export const cam = (n, vat, i = 0, x = 0, y = -.55, z = .1) => { vat.position.set(x, y, z); n.canh[i].add(vat); return vat; };

// ---------------------------------------------------------------- animals
export function ga() {
  const t = chat('#fbf4e6'), d = chat('#e23b34'), v = chat('#f5a623'), G = new THREE.Group(), th = new THREE.Group(), dau = new THREE.Group(), canh = [], chan = [];
  th.add(hop(.62, .56, .82, t, 0, 0, 0, .07)); for (let i = 0; i < 3; i++) th.add(quay(hop(.12, .5, .22, chat(['#fbf4e6', '#e7d9bd', '#c98d52'][i]), (i - 1) * .13, .3, -.46, .025), -.5 - i * .06, 0, 0));
  for (const s of [-1, 1]) { const c = nhom(hop(.1, .34, .54, chat('#eadbc0'), 0, -.14, 0, .025)); c.position.set(s * .35, .14, 0); canh.push(c); th.add(c); const l = nhom(tru(.035, .035, .26, v, 0, -.13, 0, 10), hop(.2, .05, .24, v, 0, -.27, .05, .02)); l.position.set(s * .15, .3, 0); chan.push(l); G.add(l); }
  dau.add(hop(.36, .5, .36, t, 0, .2, 0, .05), quay(luoi(giu('mo', () => new THREE.ConeGeometry(.09, .22, 4)), v, 0, .22, .27), Math.PI / 2, 0, 0), hop(.1, .16, .08, d, 0, .05, .2, .04)); for (let i = 0; i < 3; i++) dau.add(hop(.09, .18, .13, d, 0, .5 - Math.abs(i - 1) * .03, -.12 + i * .11, .04));
  for (const s of [-1, 1]) { const m = cau(.075, chat('#fff'), s * .175, .29, .07), k = cau(.045, chat('#1c1418'), s * .235, .29, .085); dau.add(m, k); }
  dau.position.set(0, .24, .3); th.add(dau); th.position.y = .55; G.add(th); Object.assign(G, { than: th, dau, canh, chan });
  G.di = (p, k = 1) => { chan[0].rotation.x = Math.sin(p) * .9 * k; chan[1].rotation.x = -Math.sin(p) * .9 * k; th.position.y = .55 + Math.abs(Math.sin(p)) * .07 * k; dau.position.z = .3 + Math.sin(p * 2) * .06 * k; return G; };
  G.vay = p => { canh.forEach((c, i) => { c.rotation.z = (i ? 1 : -1) * (.9 + Math.sin(p) * .8); }); return G; };
  G.dat = (x, z, h = 0, y = 0) => { G.position.set(x, y, z); G.rotation.y = h; return G; };
  return G;
}
export function cho() {
  const t = chat('#d99a55'), s2 = chat('#fff3df'), d = chat('#2a1f1c'), G = new THREE.Group(), chan = [], dau = new THREE.Group(), duoi = new THREE.Group();
  const th = nhom(hop(.66, .62, 1.2, t, 0, .82, 0, .06), hop(.5, .2, 1.0, s2, 0, .54, 0, .08), hop(.7, .12, .16, chat('#d8343a'), 0, 1.0, .5, .04)); for (const [x, z] of [[-.2, .42], [.2, .42], [-.2, -.42], [.2, -.42]]) { const c = nhom(hop(.22, .5, .24, t, 0, -.22, 0, .07), hop(.24, .14, .28, s2, 0, -.44, .02, .06)); c.position.set(x, .52, z); chan.push(c); G.add(c); }
  dau.add(hop(.72, .64, .6, t, 0, .2, .1, .06), hop(.4, .3, .34, s2, 0, .06, .48, .05), hop(.18, .13, .1, d, 0, .17, .66, .05), quay(hop(.2, .42, .12, chat('#9a6430'), -.4, .24, .05, .06), 0, 0, -.22), quay(hop(.2, .42, .12, chat('#9a6430'), .4, .24, .05, .06), 0, 0, .22), cau(.065, d, -.17, .32, .4), cau(.065, d, .17, .32, .4), hop(.14, .2, .04, chat('#f0707c'), .04, -.14, .56, .02)); dau.position.set(0, 1.14, .62);
  duoi.add(quay(hop(.15, .56, .15, t, 0, .24, 0, .07))); duoi.position.set(0, 1.0, -.58); G.add(th, dau, duoi); Object.assign(G, { dau, duoi });
  G.di = p => { chan.forEach((c, i) => { c.rotation.x = Math.sin(p + (i === 1 || i === 2 ? Math.PI : 0)) * .6; }); duoi.rotation.z = Math.sin(p * 1.7) * .6; dau.rotation.z = Math.sin(p * .5) * .06; th.position.y = Math.abs(Math.sin(p)) * .04; return G; };
  G.dat = (x, z, h = 0) => { G.position.set(x, 0, z); G.rotation.y = h; return G; };
  return G;
}

// ---------------------------------------------------------------- props
export const vat = {
  gio: () => { const v = chat('#c08a4a', 'van', 2, 2), g = nhom(tru(.36, .28, .34, v, 0, 0, 0), quay(vong(.32, .03, v, 0, .16, 0))); [['#5aa845', -.1, .1], ['#e24b3a', .14, .05], ['#f0a030', .02, -.13]].forEach(([m, x, z]) => g.add(cau(.14, chat(m), x, .2, z))); g.add(quay(non(.07, .5, chat('#f07a28'), -.12, .3, -.1), 2.7, 0, .4)); return g; },
  kinh: () => nhom(vong(.34, .05, kim('#b8862e'), 0, 0, 0), quay(luoi(giu('trongkinh', () => new THREE.CircleGeometry(.33, 40)), chat('#cfeaf7', null, 1, 1, { transparent: true, opacity: .28, roughness: .05, metalness: .2 }), 0, 0, 0)), tru(.055, .065, .6, chat('#5a3418'), 0, -.66, 0)),
  mayTinh: () => { const g = nhom(hop(.62, .86, .16, chat('#39404c'), 0, 0, 0, .06), hop(.5, .2, .04, chat('#b7e0a8', null, 1, 1, { emissive: '#7fb870', emissiveIntensity: .5 }), 0, .27, .08, .02)); for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) g.add(hop(.12, .1, .05, chat(y === 3 && x === 2 ? '#f0803a' : '#e9ebee'), -.17 + x * .17, .06 - y * .14, .09, .03)); return g; },
  so: () => { const g = nhom(hop(1.5, .08, 1.1, chat('#7a3b22'), 0, 0, 0, .03), hop(1.4, .08, 1.0, chat('#f4ead0'), 0, .05, 0, .02)); const c = ban(1024, 720, (g, w, h) => { g.fillStyle = '#4a2c1c'; g.textAlign = 'center'; g.font = '800 74px Mont'; g.fillText('SỔ QUA CỔNG', w / 2, 110); g.fillRect(120, 146, w - 240, 6); g.font = '800 96px Mont'; g.textAlign = 'left'; g.fillText('RA', 130, 330); g.fillText('VÀO', 130, 530); g.textAlign = 'right'; g.fillStyle = '#1f7a3a'; g.fillText('3.000.000', w - 120, 330); g.fillStyle = '#c62828'; g.fillText('0', w - 120, 530); }); const t = tam(1.3, .92, c); t.rotation.x = -Math.PI / 2; t.position.y = .095; g.add(t); return g; },
  trung: () => { const g = nhom(tru(.5, .36, .36, chat('#b98444', 'van', 2, 2), 0, 0, 0)); const r = rng(31), m = chat('#fbeeda', null, 1, 1, { roughness: .5 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt(i / 26) * .38; g.add(co(cau(.115, m, Math.cos(a) * q, .2 + (1 - q * 2) * .16 + r() * .03, Math.sin(a) * q), 1, 1.25, 1)); } return g; },
  dauChan: (dam = .62) => { const c = giu('dc' + dam, () => ban(256, 512, g => { g.fillStyle = `rgba(48,28,14,${dam})`; g.beginPath(); g.ellipse(128, 160, 78, 130, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(128, 410, 60, 72, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 12; for (let y = 60; y < 270; y += 34) { g.beginPath(); g.moveTo(60, y + 14); g.lineTo(128, y); g.lineTo(196, y + 14); g.stroke(); } })); const p = tam(.34, .68, c); p.rotation.x = -Math.PI / 2; return nhom(p); },
  // n steps from (x0,z0) to (x1,z1); toes point along heading h (0 = +z)
  loi: (n, x0, z0, x1, z1, h, dam) => { const G = new THREE.Group(); for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0, d = vat.dauChan(dam); d.position.set(lung(x0, x1, u) + (i % 2 ? .2 : -.2) * Math.cos(h), .03, lung(z0, z1, u) - (i % 2 ? .2 : -.2) * Math.sin(h)); d.rotation.y = h + Math.PI; G.add(d); } return G; },
  chuong: () => nhom(luoi(giu('chuong', () => new THREE.LatheGeometry([[0, .5], [.16, .48], [.24, .3], [.28, 0], [.42, -.22], [.44, -.3], [.38, -.3]].map(p => new THREE.Vector2(...p)), 36)), chat('#d9a032', null, 1, 1, { metalness: .8, roughness: .28, side: THREE.DoubleSide }), 0, 0, 0), cau(.1, kim('#7a5a20'), 0, -.32, 0), vong(.09, .03, kim('#7a5a20'), 0, .56, 0)),
};

// ---------------------------------------------------------------- town
function mai(w, h, d, mat) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.lineTo(w / 2 - .28, 0); s.lineTo(0, h - .3); s.lineTo(-w / 2 + .28, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getZ(i) * .32, Math.hypot(p.getX(i), p.getY(i)) * .32); return luoi(g, mat); }
export function nha(i, den) { // front faces +z
  const M = [['#e9b44c', '#b8432f', '#3f7d6b'], ['#d9604a', '#3d4f77', '#f3e3c3'], ['#7fb6a8', '#8a3d2c', '#e8c15a'], ['#f0dcb4', '#3f6f5a', '#b8432f'], ['#6f9fc8', '#a5482f', '#f4e6c8'], ['#d98aa0', '#51406e', '#f6ead2']][i % 6], w = 5.4, h = 4.2 + (i % 3) * .5, d = 5, g = new THREE.Group();
  const v = chat(M[0], 'van', 2, 1.6), tr = chat('#fbf3e2', 'van', 1, 1), n = chat(M[1], 'ngoi'), sh = chat(M[2], 'van', .5, 1), kinh = chat(den ? '#ffdf8f' : '#8fc4d8', null, 1, 1, { roughness: .2, emissive: den ? '#ffb347' : '#4a7f98', emissiveIntensity: den ? 1.1 : .25 });
  g.add(hop(w, h, d, v, 0, h / 2, 0, .04), hop(w + .3, .4, d + .3, chat('#a79c8e', 'da', 2, .4), 0, .2, 0, .06)); const r = mai(w + 1.1, 2.3, d + 1, n); r.position.y = h - .12; g.add(r);
  const dt = new THREE.Shape(); dt.moveTo(-w / 2, 0); dt.lineTo(0, 1.86); dt.lineTo(w / 2, 0); const tg = new THREE.ExtrudeGeometry(dt, { depth: d - .1, bevelEnabled: false }); tg.translate(0, 0, -d / 2 + .05); const uv = tg.attributes.uv, ps = tg.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, ps.getX(k) * .18, ps.getY(k) * .18); g.add(luoi(tg, chat(M[0], 'van', 1, 1), 0, h, 0));
  for (const s of [-1, 1]) g.add(hop(.2, h, .2, tr, s * w / 2, h / 2, d / 2, .03));
  g.add(hop(1.3, 2.5, .16, tr, 0, 1.4, d / 2, .04), hop(1.02, 2.3, .2, chat(M[1], 'van', .5, 1), 0, 1.35, d / 2 + .02, .03), cau(.07, kim('#e6bd58'), .36, 1.3, d / 2 + .15), hop(1.8, .26, 1.0, chat('#a79c8e', 'da', 1, .3), 0, .13, d / 2 + .5, .05));
  const cua = (x, y) => { g.add(hop(1.16, 1.3, .14, tr, x, y, d / 2, .03), hop(.96, 1.1, .18, kinh, x, y, d / 2 + .01, .02), hop(.05, 1.1, .2, tr, x, y, d / 2 + .02, .01), hop(.96, .05, .2, tr, x, y, d / 2 + .02, .01), hop(.34, 1.3, .1, sh, x - .78, y, d / 2 + .04, .03), hop(.34, 1.3, .1, sh, x + .78, y, d / 2 + .04, .03), hop(1.2, .26, .34, chat('#8a5230', 'van'), x, y - .82, d / 2 + .2, .04)); for (let k = 0; k < 5; k++) g.add(cau(.14, chat(['#4f9a45', '#e8506a', '#f7c948'][k % 3]), x - .46 + k * .23, y - .62 + (k % 2) * .06, d / 2 + .24, 10)); };
  cua(-1.75, 2.1); cua(1.75, 2.1); g.add(hop(.96, .9, .14, tr, 0, h + .5, d / 2 - .02, .03), hop(.76, .7, .18, kinh, 0, h + .5, d / 2, .02), hop(.7, 1.7, .7, chat('#b5654a', 'gach', 1, 1.4), 1.5, h + 1.7, -.6, .04)); return g;
}
export function cay(s, mau = ['#5fa34a', '#79b856', '#4a8a3e']) { const g = nhom(tru(.18, .28, 1.9, chat('#7a4f30', 'van', 1, 1), 0, .95, 0, 10)), r = rng(s * 97 + 3); for (let i = 0; i < 6; i++) { const m = luoi(giu('tan', () => new THREE.IcosahedronGeometry(1, 1)), chat(mau[i % mau.length], null, 1, 1, { flatShading: true }), (r() - .5) * 1.5, 2.3 + r() * 1.5, (r() - .5) * 1.5); m.scale.setScalar(.75 + r() * .5); m.rotation.set(r() * 3, r() * 3, 0); g.add(m); } return g; }
export function cotDen(den) { const k = chat('#2b2f3a', null, 1, 1, { metalness: .4, roughness: .5 }); return nhom(tru(.07, .11, 4.2, k, 0, 2.1, 0, 12), tru(.2, .26, .3, k, 0, .15, 0, 12), hop(.42, .56, .42, chat('#ffe9b0', null, 1, 1, { emissive: '#ffc860', emissiveIntensity: den ? 2.2 : .25 }), 0, 4.45, 0, .06), non(.42, .32, k, 0, 4.88, 0, 4)); }
export const BIEN = [['AI ĐI VÀO', 'NỘP MỘT CON GÀ'], ['AI ĐI RA', 'ĐƯỢC TẶNG MỘT QUẢ TRỨNG']];
export const CONG_Z = 26;
export function cong(o = {}) { // stone gate at the end of the street; the sign can be read from both sides. o.reu: moss left on line 1 / line 2 (1 = covered)
  const d = chat('#b9ab95', 'da', 1, 2), d2 = chat('#a5967f', 'da', 2, .6), g = new THREE.Group(); for (const s of [-1, 1]) g.add(hop(1.5, 6.4, 1.6, d, s * 3.4, 3.2, 0, .12), hop(1.9, .5, 2.0, d2, s * 3.4, .25, 0, .1), hop(1.9, .4, 2.0, d2, s * 3.4, 6.3, 0, .1), cau(.42, d2, s * 3.4, 6.95, 0));
  g.add(hop(8.8, 1.0, 1.4, d2, 0, 7.0, 0, .12)); const c = ban(1600, 800, (g, w, h) => { g.fillStyle = '#e7cf9e'; g.fillRect(0, 0, w, h); const r = rng(41); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(120,76,30,${.1 + r() * .16})`; g.lineWidth = 3; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 14, w * .7, y - 14, w, y); g.stroke(); } g.textAlign = 'center'; const dong = (a, b, y, m) => { g.fillStyle = m; g.font = '800 104px Mont'; g.fillText(a, w / 2, y); let s = 118; do g.font = `900 ${s -= 4}px Mont`; while (g.measureText(b).width > w - 150); g.fillText(b, w / 2, y + 134); }; dong(...BIEN[0], 156, '#a3221c'); dong(...BIEN[1], 540, '#1f6a34'); g.fillStyle = 'rgba(80,50,20,.4)'; g.fillRect(160, 392, w - 320, 6); });
  const bang = new THREE.Group(); bang.add(hop(4.9, 2.6, .24, chat('#8a5a30', 'van', 1.5, 1), 0, 0, 0, .06)); for (const s of [1, -1]) { const t = tam(4.6, 2.3, c); t.position.z = s * .128; if (s < 0) t.rotation.y = Math.PI; bang.add(t); } bang.position.set(0, 5.15, 0); g.add(bang); for (const s of [-1, 1]) g.add(tru(.04, .04, .6, kim('#5a5148'), s * 1.9, 6.5, 0, 8));
  g.reu = [new THREE.Group(), new THREE.Group()]; const r = rng(53), ms = ['#5d8a3c', '#6f9d45', '#4c7634'].map(x => chat(x, 'co', .5, .5)); for (let k = 0; k < 2; k++) for (const mz of [1, -1]) for (let i = 0; i < 74; i++) { const m = co(cau(.3, ms[i % 3], -2.3 + (i % 15) * .33 + (r() - .5) * .3, 5.15 + (k ? -1.12 : .14) + (i / 15 | 0) * .25 + (r() - .5) * .2, mz * (.17 + r() * .07), 9), 1.05, .72, .34); m.userData = { y: m.position.y, x: m.position.x, d: r() }; g.reu[k].add(m); } g.add(...g.reu);
  g.roi = (k, u, t = 0) => { // u: 0 = covered, 1 = all moss has dropped
    g.reu[k].visible = u < 1; for (const m of g.reu[k].children) { const v = kep(u * 1.9 - m.userData.d * .9); m.position.y = m.userData.y - v * v * 7; m.position.x = m.userData.x + Math.sin(m.userData.d * 40) * v * .6; m.rotation.z = v * 4 * (m.userData.d - .5); } return g; };
  const ch = vat.chuong(); ch.scale.setScalar(1.15); const treo = nhom(ch); ch.position.y = -.75; treo.position.set(3.4, 5.4, 1.15); g.add(treo, hop(.16, .16, .8, kim('#5a5148'), 3.4, 5.5, .9, .03)); g.chuong = treo; g.position.z = CONG_Z; g.roi(0, o.reu?.[0] ?? 0); g.roi(1, o.reu?.[1] ?? 0); return g;
}
export function pho(o = {}) { // street along z, houses face it; the gate closes the +z end, fields lie outside
  const g = new THREE.Group(), den = o.den, xua = o.xua, dat = (m, w, d, x, z, y) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; g.add(p); };
  dat(chat(xua ? '#b7a25e' : '#7fb256', 'co', 60, 60), 400, 400, 0, 0, -.02); if (xua) dat(chat('#c9a878', 'dat', 1.6, 30), 7, 130, 0, 0, 0); else { dat(chat('#c4b49c', 'gach', 2.6, 28), 7.4, 72, 0, -10, 0); for (const s of [-1, 1]) g.add(hop(1.7, .2, 70, chat('#d8ccb8', 'da', 1, 24), s * 4.5, .06, -11, .05)); } dat(chat('#cba87a', 'dat', 1.6, 16), 7, 70, 0, 61, .005);
  if (!xua) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const n = nha(i * 2 + (s > 0 ? 1 : 0), den); n.position.set(s * 8.3, 0, 17 - i * 6.7); n.rotation.y = -s * Math.PI / 2; g.add(n); if (i % 2 === 0) { const c = cotDen(den); c.position.set(s * 4.9, .1, 13.6 - i * 6.7); g.add(c); } }
  const r = rng(o.hat || 61), la = xua ? ['#c98a35', '#b8722c', '#d9a548'] : undefined; for (let i = 0; i < 26; i++) { const c = cay(i, la), s = i % 2 ? 1 : -1; c.position.set(s * (xua ? 7 + r() * 16 : i < 16 ? 15 + r() * 14 : 7 + r() * 18), 0, i < 16 ? 22 - i * 4.4 : 31 + r() * 26); c.scale.setScalar(.9 + r() * .8); g.add(c); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, m = luoi(giu('doi', () => new THREE.IcosahedronGeometry(1, 2)), chat(xua ? '#a8924e' : ['#6fa04e', '#5f9150', '#83ad5c'][i % 3], null, 1, 1, { flatShading: true }), Math.cos(a) * 105, -6, Math.sin(a) * 105); m.scale.set(38, 16 + (i % 4) * 6, 30); m.castShadow = false; g.add(m); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) g.add(hop(.18, 1.1, .18, chat('#8f6a42', 'van'), s * (5.2 + i * 1.6), .5, CONG_Z, .04), hop(1.6, .14, .08, chat('#a57c4e', 'van'), s * (6 + i * 1.6), .78, CONG_Z, .03), hop(1.6, .14, .08, chat('#a57c4e', 'van'), s * (6 + i * 1.6), .42, CONG_Z, .03));
  return g;
}

// ---------------------------------------------------------------- light and sky
const TROI = {
  ngay: { tren: '#2f8be0', duoi: '#c4e6fb', nang: '#fff1d6', kn: 3.3, hs: '#cfe6ff', hd: '#a38f6a', kh: 1.35, h: [-.55, 1, .6], mo: '#cfe7f5', may: '#ffffff' },
  chieu: { tren: '#5a6ab0', duoi: '#ffb878', nang: '#ffb878', kn: 3.2, hs: '#ffdcb8', hd: '#8a6a58', kh: 1.15, h: [-.75, .55, .75], mo: '#ffd09a', may: '#ffe3c0' },
  sang: { tren: '#6fb6ee', duoi: '#ffeccb', nang: '#ffe6b8', kn: 3.4, hs: '#e4efff', hd: '#a8926c', kh: 1.35, h: [.7, .7, .8], mo: '#f4e8d2', may: '#fff6ea' },
  dem: { tren: '#060b1f', duoi: '#1b2c5c', nang: '#ffe0b4', kn: 2.1, hs: '#8f9fe8', hd: '#6a4a58', kh: 1.35, h: [-.6, .85, .9], mo: '#131d40', may: '#1c2850' },
  demnha: { tren: '#060b1f', duoi: '#1b2c5c', nang: '#ffd8a0', kn: 2.2, hs: '#ffe2bd', hd: '#7a5a48', kh: .9, h: [-.45, 1, .8], mo: '#1d2f63', may: '#3b5290' },
  xua: { tren: '#cfae78', duoi: '#f4e2b6', nang: '#ffe2a8', kn: 3.0, hs: '#fff0d0', hd: '#9a7a50', kh: 1.3, h: [-.6, .8, .6], mo: '#ecd6a6', may: '#fbeccb' },
};
export function troi(scene, kieu, tam_ = [0, 0, 0], rong = 13, sau = 1) { // sau: which side (sign of z) the sun stands on, so faces are lit
  const T = { ...TROI[kieu], h: [TROI[kieu].h[0], TROI[kieu].h[1], TROI[kieu].h[2] * sau] }, s = new THREE.Mesh(giu('vomtroi', () => new THREE.SphereGeometry(190, 32, 20)), giu('troi' + kieu, () => new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: anh(ve(16, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, T.tren); l.addColorStop(.3, T.tren); l.addColorStop(.51, T.duoi); l.addColorStop(1, T.duoi); g.fillStyle = l; g.fillRect(0, 0, w, h); })) }))); scene.add(s);
  scene.fog = new THREE.Fog(T.mo, 45, 170); const r = rng(71), mm = giu('may' + kieu, () => new THREE.MeshBasicMaterial({ color: T.may, transparent: true, opacity: .92, fog: false })), may = new THREE.Group(); for (let i = 0; i < 11; i++) { const c = new THREE.Group(), a = i / 11 * 6.28 + r(); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(giu('bongmay', () => new THREE.SphereGeometry(1, 16, 12)), mm); b.position.set((k - 2) * 4.2, r() * 2, 0); b.scale.set(4 + r() * 3, 2.4 + r() * 2, 3); c.add(b); } c.position.set(Math.cos(a) * 140, 38 + r() * 34, Math.sin(a) * 140); c.lookAt(0, 30, 0); may.add(c); } scene.add(may);
  scene.add(new THREE.HemisphereLight(T.hs, T.hd, T.kh)); const n = new THREE.DirectionalLight(T.nang, T.kn), h = new THREE.Vector3(...T.h).normalize(); n.target.position.set(...tam_); n.position.set(...tam_).addScaledVector(h, 42); n.castShadow = true; n.shadow.mapSize.set(window.BONG || 4096, window.BONG || 4096); const c = n.shadow.camera; c.left = c.bottom = -rong; c.right = c.top = rong; c.near = 2; c.far = 90; n.shadow.bias = -.0004; n.shadow.normalBias = .03; n.shadow.radius = 4; scene.add(n, n.target);
  const f = new THREE.DirectionalLight(T.hs, .55); f.position.set(-h.x * 20 + tam_[0], 8, h.z * 20 + tam_[2]); f.target.position.set(...tam_); scene.add(f, f.target); return { nang: n, may };
}
