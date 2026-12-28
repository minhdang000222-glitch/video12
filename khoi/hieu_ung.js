// Things that happen in a shot: falling word bricks, water, fire, smoke, crystal, sparks. Every one is a pure function of the shot time.
// Script form, after the bar: CÓ: gạch (CON CHO MẸ, rỗng); CÓ: khói (vàng). English: WITH: brick (I PROMISE, hollow).
import { THREE, kep, em, rng, giu, ve, anh, sang, chat, nhom, luoi, hat } from './the_gioi.js';
import { RoundedBoxGeometry } from './three/jsm/geometries/RoundedBoxGeometry.js';
const PI = Math.PI;

// ---------------------------------------------------------------- word bricks
const GACH = ['#c2553a', '#b84a35', '#cf6a43', '#a9452f', '#d0764a'];
const haiDong = s => { const t = s.split(/\s+/); if (t.length < 2 || s.length < 10) return [s]; let k = 1, tot = 1e9; for (let i = 1; i < t.length; i++) { const d = Math.max(t.slice(0, i).join(' ').length, t.slice(i).join(' ').length); if (d < tot) { tot = d; k = i; } } return [t.slice(0, k).join(' '), t.slice(k).join(' ')]; };
function matGach(chu, w, h, mau, rong) {
  return giu(`gach|${chu}|${w.toFixed(2)}|${h}|${mau}|${rong}`, () => { const W = Math.round(Math.min(1400, 300 * w / h)), H = 300, t = anh(ve(W, H, g => {
    g.fillStyle = mau; g.fillRect(0, 0, W, H); hat(g, W, H, 900, .16); const r = rng(chu.length * 7 + 3);
    for (let i = 0; i < 9; i++) { g.fillStyle = sang(mau, .8 + r() * .35); g.globalAlpha = .35; g.beginPath(); g.ellipse(r() * W, r() * H, 20 + r() * 60, 8 + r() * 20, r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 5; g.strokeRect(16, 16, W - 32, H - 32);
    if (chu) { const D_ = haiDong(chu), vung = h > 2 ? .56 : 1; let c = D_.length > 1 ? 128 : 180; if (vung < 1) c *= .62; do g.font = `900 ${c}px Mont`; while (D_.some(s => g.measureText(s).width > W - 64) && (c -= 4) > 24); g.textAlign = 'center'; g.textBaseline = 'middle'; D_.forEach((s, i) => { const y = H * vung / 2 + (i - (D_.length - 1) / 2) * c * 1.02 + 6; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillText(s, W / 2, y + 7); g.fillStyle = rong ? '#6f6a78' : '#fff1d2'; g.fillText(s, W / 2, y); }); }
    if (rong) { g.strokeStyle = 'rgba(60,50,70,.55)'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { let x = r() * W, y = r() < .5 ? 0 : H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - .5) * 60; y += (y > H / 2 ? -1 : 1) * r() * 34; g.lineTo(x, y); } g.stroke(); } }
  })); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: .85, ...(rong ? { emissive: '#8f8aa0', emissiveIntensity: .12 } : {}) }); });
}
/** A brick with words on it. rong: hollow (pale, light, open at the ends). */
export function vienGach(chu, h = .62, { rong = false, seed = 0, dai } = {}) {
  const dd = Math.max(...haiDong(chu).map(x => x.length)), hai_ = haiDong(chu).length > 1, w = dai || kep(dd * h * (hai_ ? .33 : .46) + h * .6, h * 1.5, h > 2 ? 4.8 : h * 3.6), mau = rong ? '#d9d3cf' : GACH[seed % 5], m = matGach(chu, w, h, mau, rong), tr = chat(mau, 'dat', 1, 1), toi = chat('#2a2530');
  const b = luoi(giu(`gg|${w.toFixed(2)}|${h}`, () => new RoundedBoxGeometry(w, h, h * .95, 3, h * .07)), rong ? [toi, toi, tr, tr, m, m] : [tr, tr, tr, tr, m, m]); b.cao = h; b.dai = w; return b;
}

// ---------------------------------------------------------------- fire: two crossed cards with moving noise
const NHIEU = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.15;}`;
const vsUV = `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export function lua(k = 1, seed = 1) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, s: { value: seed * 3.7 } }, vertexShader: vsUV,
    fragmentShader: `uniform float t,s;varying vec2 u;${NHIEU}void main(){float x=(u.x-.5)*2.,y=u.y;float n=fb(vec2(x*2.6+s,y*2.4-t*2.6));float w=(1.-y)*.95*smoothstep(-.02,.12,y)+.08;float f=w-abs(x+(n-.5)*.8*y)-y*.32+(n-.42)*.75;float a=smoothstep(.0,.14,f);if(a<.02)discard;vec3 c=mix(vec3(1.,.16,.02),vec3(1.,.55,.06),smoothstep(.05,.34,f));c=mix(c,vec3(1.,.93,.55),smoothstep(.32,.66,f));gl_FragColor=vec4(c*2.1,a);
#include <colorspace_fragment>
}` });
  const g = nhom(...[0, 1].map(i => { const p = new THREE.Mesh(giu('luaG', () => new THREE.PlaneGeometry(1.5, 2.1)), m); p.position.y = 1.02; p.rotation.y = i * PI / 2; p.renderOrder = 5 + i; return p; })); g.scale.setScalar(k); g.ve = t => { m.uniforms.t.value = t + seed; }; return g;
}
// ---------------------------------------------------------------- smoke and dust: soft puffs that always face the camera
const HAT = ['bui_mem', () => { const r = rng(5), t = anh(ve(256, 256, g => { for (let i = 0; i < 46; i++) { const a = r() * 7, d = r() * 66, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, q = 18 + r() * 36, l = g.createRadialGradient(x - q * .25, y - q * .3, 0, x, y, q), s = 150 + r() * 105 | 0; l.addColorStop(0, `rgba(${s},${s},${s},.5)`); l.addColorStop(1, `rgba(${s * .7 | 0},${s * .7 | 0},${s * .7 | 0},0)`); g.fillStyle = l; g.fillRect(0, 0, 256, 256); } })); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; }];
export function khoi(mau, n, f) { // f(i, t, rnd) -> [x, y, z, size, alpha] or null
  const ds = Array.from({ length: n }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: giu(...HAT), color: mau, transparent: true, depthWrite: false, opacity: .8, rotation: i * 1.7 })); m.renderOrder = 6; return m; }), g = nhom(...ds), R = ds.map((_, i) => { const r = rng(i * 131 + 17); r(); return [r(), r(), r(), r()]; });
  g.ve = t => ds.forEach((m, i) => { const q = f(i, t, R[i]); m.visible = !!q && q[4] > .01; if (!m.visible) return; m.position.set(q[0], q[1], q[2]); m.scale.setScalar(q[3]); m.material.opacity = q[4]; m.material.rotation = i * 1.7 + t * (.2 + R[i][0] * .3); }); return g;
}
const cotKhoi = (mau, to = 1) => khoi(mau, 16, (i, t, r) => { const u = (t * .35 + i / 16) % 1; return [(r[0] - .5) * (.4 + u * 2) * to, u * 4.6 * to, (r[1] - .5) * .8, (.9 + u * 2.4) * to, .85 * Math.min(1, u * 8) * (1 - u) ** .7]; });
const bui = (mau, x, z, to = 1) => { const g = khoi(mau, 9, (i, t, r) => { if (t < 0 || t > .9) return null; const u = 1 - (1 - t / .9) ** 2, a = i / 9 * 2 * PI + r[0]; return [x + Math.cos(a) * u * 1.7 * to, .2 + r[1] * .5 * u * to, z + Math.sin(a) * u * 1.1 * to, (.35 + u * 1.0) * to, .55 * (1 - u)]; }); return g; };

// ---------------------------------------------------------------- crystal
export function phaLe(mau = '#39b9ff', k = 1, seed = 3) {
  const r = rng(seed * 91), g = new THREE.Group(), m = giu('phale' + mau, () => new THREE.MeshStandardMaterial({ color: mau, roughness: .12, metalness: .25, flatShading: true, emissive: mau, emissiveIntensity: .42, transparent: true, opacity: .93 }));
  for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI + r() * .5, d = i ? .16 + r() * .34 : 0, h = (i ? .8 + r() * .9 : 2.2), c = luoi(giu('pl' + (i % 3), () => new THREE.ConeGeometry(.3, 1, 5 + i % 3)), m, Math.cos(a) * d, h / 2 - .05, Math.sin(a) * d); c.scale.set(.7 + r() * .5, h, .7 + r() * .5); c.rotation.set(Math.sin(a) * d * .9, r() * 3, -Math.cos(a) * d * .9); g.add(c); } g.scale.setScalar(k); return g;
}
// ---------------------------------------------------------------- water
const NUOC = '#2f9fd6';
function voi(x, y, z, seed, to = 1) { // a jet out of a wall towards the camera
  const n = 260, m = giu('giot', () => new THREE.MeshStandardMaterial({ color: '#d8f3ff', roughness: .2, emissive: '#5fb8e8', emissiveIntensity: .35 })), I = new THREE.InstancedMesh(giu('giotG', () => new THREE.IcosahedronGeometry(1, 1)), m, n), M = new THREE.Matrix4(), S = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), r = rng(seed * 57 + 9), q = Array.from({ length: n }, () => [r(), r() - .5, r() - .5, r()]); I.frustumCulled = false;
  const than = m2 => { const c = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * .62; c.push(new THREE.Vector3(x, y - 4.9 * t * t, z + t * 4.0)); } return luoi(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 20, .17 * to, 9), m2); };
  const g = nhom(I, than(giu('nuocT', () => new THREE.MeshStandardMaterial({ color: '#8fdcff', roughness: .1, transparent: true, opacity: .78, emissive: '#3aa0dc', emissiveIntensity: .4 }))));
  g.ve = t => { q.forEach(([a, b, c, d], i) => { const u = (t * 1.35 + a) % 1, s = u * .8; P.set(x + b * (.15 + u * 1.3) * to, Math.max(.05, y - 4.9 * s * s + c * u * .7 + .1), z + s * (3.4 + d * 1.3)); S.setScalar((.014 + d * d * .03) * to * (1 + u * .8)); M.compose(P, Q, S); I.setMatrixAt(i, M); }); I.instanceMatrix.needsUpdate = true; }; return g;
}
function voiDat(x, z, seed, to = 1) { // a fountain bursting out of the ground
  const n = 200, cao = 2.6 * to, I = new THREE.InstancedMesh(giu('giotG', () => new THREE.IcosahedronGeometry(1, 1)), giu('giot', () => new THREE.MeshStandardMaterial({ color: '#d8f3ff', roughness: .2, emissive: '#5fb8e8', emissiveIntensity: .35 })), n), M = new THREE.Matrix4(), S = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), r = rng(seed * 41 + 3), q = Array.from({ length: n }, () => [r(), r() * 6.28, .25 + r() * .75, r()]); I.frustumCulled = false;
  const cot = luoi(giu('cotnuoc', () => new THREE.CylinderGeometry(.13, .2, 1, 12)), giu('nuocT', () => new THREE.MeshStandardMaterial({ color: '#8fdcff', roughness: .1, transparent: true, opacity: .78, emissive: '#3aa0dc', emissiveIntensity: .4 })), x, 0, z), g = nhom(I, cot);
  g.ve = t => { const c = cao * (.9 + Math.sin(t * 9 + seed) * .08); cot.scale.set(to, c * .86, to); cot.position.y = c * .43; q.forEach(([a, b, k, d], i) => { const u = (t * 1.1 + a) % 1, R = u * 1.15 * k * to; P.set(x + Math.cos(b) * R, Math.max(.05, c * (1 + (.35 + d * .3) * u * 2 - 2.6 * u * u)), z + Math.sin(b) * R); S.setScalar((.016 + d * d * .034) * to); M.compose(P, Q, S); I.setMatrixAt(i, M); }); I.instanceMatrix.needsUpdate = true; }; return g;
}
export function matNuoc(cao) { // flood: a rolling sheet; cao(t) gives the level
  const geo = new THREE.PlaneGeometry(40, 26, 60, 40), m = luoi(geo, giu('matnuoc', () => new THREE.MeshStandardMaterial({ color: NUOC, roughness: .08, metalness: .15, transparent: true, opacity: .8, flatShading: true, emissive: '#0d5c94', emissiveIntensity: .35 }))); m.rotation.x = -PI / 2; m.castShadow = false; const p = geo.attributes.position;
  m.ve = (t, gio) => { m.position.y = cao(t); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 1.1 + gio * 2.6) * .07 + Math.sin(y * 1.5 - gio * 3.1 + x * .4) * .07); } p.needsUpdate = true; }; return m;
}
const dom = (mau, n = 60, ngang = 9) => { const m = new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: .95, toneMapped: false }), I = new THREE.InstancedMesh(giu('domG', () => new THREE.SphereGeometry(.04, 6, 5)), m, n), M = new THREE.Matrix4(), r = rng(23), q = Array.from({ length: n }, () => [(r() - .5) * ngang, r() * 6, (r() - .6) * 7, r()]); I.frustumCulled = false; I.ve = t => { q.forEach(([x, y, z, k], i) => { const s = .5 + k + Math.sin(t * 5 + i) * .4; M.makeScale(s, s, s); M.setPosition(x + Math.sin(t * .8 + i) * .5, (y + t * (.35 + k * .4)) % 6, z); I.setMatrixAt(i, M); }); I.instanceMatrix.needsUpdate = true; }; return I; };
const MAUK = { 'vàng': '#d8cf2a', yellow: '#d8cf2a', 'đen': '#3a3436', black: '#3a3436', 'trắng': '#eef2f6', white: '#eef2f6', 'tím': '#a06ae0', purple: '#a06ae0', 'xanh': '#43b8ff', blue: '#43b8ff', 'đỏ': '#ff5038', red: '#ff5038', 'hồng': '#ff86b0', pink: '#ff86b0', cam: '#ff9a3a', orange: '#ff9a3a' };
const mauK = (d, mac) => MAUK[d.find(x => MAUK[x])] || mac;

const LOAI = [['gach', /gạch|brick|sỏi|pebble/], ['phun', /nước phun|vòi nước|water jet|leak/], ['ngap', /nước dâng|ngập|lụt|flood/], ['lua', /lửa|cháy|fire|flame/], ['khoi', /khói|smoke|fog/], ['phale', /pha lê|băng|crystal|ice/], ['sang', /đốm sáng|đom đóm|tia lửa|spark|firefl/]];
export const loaiHieuUng = ten => LOAI.find(([, rx]) => rx.test(ten.toLowerCase()))?.[0] || '';
/** Adds the CÓ things of one line to a shot. goc: {x, z} of the person they belong to; lui: seconds already gone in earlier shots of the same line. Returns a function of the shot time. */
export function datHieuUng(w, ds, { x: gx = 0, z: gz = 0, lui = 0, gan = false, soNguoi = 1, tuong = false, dam = false } = {}) {
  const f = []; let k = 0; const them = o => { w.them(o); return o; }, soGach = ds.filter(d => d.loai === 'gach').length;
  for (const d of ds) {
    const c = d.co, co_ = (...x) => x.some(y => c.includes(y)); let x0 = gx + (gan ? 0 : gx > .2 ? -.75 : gx < -.2 ? .75 : 0);
    if (d.loai === 'gach') {
      const dong = /đống|chồng|pile|mưa|rain/.test(d.ten.toLowerCase()), nho = co_('nhỏ', 'sỏi', 'small', 'tiny') || /sỏi|pebble/.test(d.ten), to = co_('khổng lồ', 'giant', 'huge') ? 3.7 : co_('to', 'big') ? 1.05 : nho ? .3 : .78, rong = co_('rỗng', 'hollow'), san = co_('sẵn', 'nằm sẵn', 'already', 'lying');
      if (dong) { const r = rng(d.chu.join('').length * 31 + 7), ch = d.chu.length ? d.chu : ['ỒN', 'Á', 'CHẠY']; for (let i = 0; i < 16; i++) { const h = .4 + r() * .35, b = them(vienGach(ch[i % ch.length], h, { rong, seed: i })), a = (r() - .5) * 7.6, z = 1.7 - r() * 4.6, t0 = san ? -9 : r() * 1.1, q = (r() - .5) * .5, yy = h / 2 + (Math.abs(a) > 2 ? (i % 3) * .42 : 0); f.push(({ t }) => roi(b, t + lui - t0, a, yy, z, q, 7, rong)); } continue; }
      const chu = d.chu[0] || '', b = them(vienGach(chu, soGach > 1 ? Math.min(to, .8) : to, { rong, seed: k + chu.length, dai: soGach > 1 && to < 2 ? 1.75 : undefined })), n = k++, t0 = san ? -9 : .28 + n * .3, xx = to > 2 ? 0 : soGach > 1 ? (n % 2 ? 1 : -1) * .93 : soNguoi === 1 ? gx + .35 : gx * .35, zz = gz + (to > 2 ? -2.6 : 1.05 + (n % 2) * .45), y0 = b.cao / 2 + (to > 2 ? 1.5 : 0) + (n > 1 ? .6 * (n >> 1) : 0), tan = rong ? null : them(bui('#cdb9a4', xx, zz, .7 + to * .6)), nay_ = (n % 3 - 1) * .14;
      const cam_ = d.co.includes('cầm') || d.co.includes('held'); if (cam_) { f.push(({ t }) => { b.position.set(gx + .02, 1.45, gz + .75); b.rotation.set(.1, Math.sin(t) * .1, 0); }); continue; }
      f.push(({ t }) => { roi(b, t + lui - t0, xx, y0, zz, nay_, to > 2 ? 9 : 3.4, rong); tan?.ve(t + lui - t0 - .3); });
    } else if (d.loai === 'phun' && !tuong) { const manh = co_('to', 'mạnh', 'big', 'strong'); (dam && !soNguoi ? [[-1.1, 1], [1.15, .7], [-2.4, -.9], [2.5, -1], [0, -1]].slice(0, manh ? 5 : 3) : manh ? [[-1.7, -1.3], [1.75, -1.6], [0, -2.6], [-3.1, -2.4], [3.2, -2.7]] : [[-1.45, -1.1], [1.6, -1.5]]).forEach(([a, b], i) => { const v = them(voiDat(gx + a, gz + b, i + 1, manh ? 1.35 : .95)); f.push(({ gio }) => v.ve(gio)); }); }
    else if (d.loai === 'phun') { const n = co_('to', 'mạnh', 'big', 'strong') ? 4 : 2; for (let i = 0; i < n; i++) { const v = them(voi([-1.5, 1.9, .3, -3.2][i], [2.9, 3.5, 4.3, 2.2][i], -3.45, i + 1, n > 2 ? 1.25 : .9)); f.push(({ gio }) => v.ve(gio)); } }
    else if (d.loai === 'ngap') { const c0 = co_('đầu gối', 'knee') ? .62 : co_('ngực', 'chest') ? 1.4 : co_('rút', 'drains') ? .5 : .25, n = them(matNuoc(t => c0 * (co_('rút', 'drains') ? 1 - em(t / 1.4) : .82 + .18 * em((t + lui) / 2)) + .02)); f.push(({ t, gio }) => n.ve(t, gio)); }
    else if (d.loai === 'lua') { const n = co_('to', 'big') ? 5 : 1; for (let i = 0; i < n; i++) { const l = them(lua(n > 1 ? 1.3 + (i % 3) * .3 : 1, i + 1)); l.position.set(n > 1 ? (i - 2) * 1.5 : gx + 1.15, 0, n > 1 ? -2.2 + (i % 2) * .4 : gz - 1); f.push(({ gio }) => l.ve(gio)); } const p = new THREE.PointLight('#ff8a30', 26, 14, 1.6); p.position.set(gx + 1, 1.8, gz + .8); them(p); f.push(({ gio }) => { p.intensity = 24 + Math.sin(gio * 17) * 4 + Math.sin(gio * 29) * 3; }); }
    else if (d.loai === 'khoi') { const mau = mauK(c, '#cfd3da'); if (co_('cột', 'column')) { const o = them(cotKhoi(mau, 1.2)); o.position.set(gx + 1.4, 0, -1.6); f.push(({ gio }) => o.ve(gio)); } else { const o = them(khoi(mau, 26, (i, t, r) => [(r[0] - .5) * 11 + Math.sin(t * .4 + i) * .5, .3 + r[1] * (i % 3 ? 1.6 : 3.4), -2.8 + r[2] * 4.4, 2.2 + r[3] * 1.6, .5])); f.push(({ gio }) => o.ve(gio)); } }
    else if (d.loai === 'phale') { const o = them(phaLe(mauK(c, '#39b9ff'), co_('khổng lồ', 'to', 'giant', 'big') ? 2.2 : 1)); o.position.set(gx + (co_('khổng lồ', 'to', 'giant', 'big') ? 0 : 1.5), 0, co_('khổng lồ', 'to', 'giant', 'big') ? -2.4 : gz); f.push(({ t }) => o.scale.setScalar((co_('khổng lồ', 'to', 'giant', 'big') ? 2.2 : 1) * em((t + lui) / .35) || .001)); }
    else if (d.loai === 'sang') { const o = them(dom(mauK(c, '#ffd76a'))); f.push(({ gio }) => o.ve(gio)); }
  }
  return s => f.forEach(q => q(s));
}
/** Drop with one small bounce; a hollow brick floats down swaying. */
function roi(b, t, x, y, z, q, cao, rong) {
  b.visible = t > 0; if (t <= 0) return; let h; if (rong) { const D = .95, u = kep(t / D); h = cao * .55 * (1 - u) ** 1.2; b.position.set(x + Math.sin(t * 5) * .22 * (1 - u), y + h, z); b.rotation.set(.1 * (1 - u), q * 1.5, Math.sin(t * 5) * .3 * (1 - u) + q * .35); return; }
  const g = 26, t1 = Math.sqrt(2 * cao / g); if (t < t1) h = cao - g * t * t / 2; else { const s = t - t1, v = 1.9; h = Math.max(0, v * s - g * s * s / 2); } b.position.set(x, y + h, z); b.rotation.set(0, q * 1.4, h > .01 ? q * .6 : 0);
}
export const lucGachCham = to => Math.sqrt(2 * (to > 2 ? 9 : 3.4) / 26);
