// Places, props, floating signs and weather for block films made from a written script (kich_ban.js).
// A place is built around the origin: people stand near (0,0,0) and face +z, the camera looks towards -z.
import { THREE, kep, rng, giu, ve, anh, sang, chat, kim, nhom, hop, tru, cau, non, vong, quay, co, tam, ban, cay, cotDen, pho, nha, vat, luoi } from './the_gioi.js';
const PI = Math.PI;

// ---------------------------------------------------------------- words on things
const vuaChu = (g, s, co_, rong, dam = 900) => { do g.font = `${dam} ${co_}px Mont`; while (g.measureText(s).width > rong && (co_ -= 4) > 20); return co_; };
const doc = (s, nen, chu, w = 1024, h = 512) => giu(`doc|${s}|${nen}|${chu}|${w}|${h}`, () => ban(w, h, g => {
  g.fillStyle = nen; g.fillRect(0, 0, w, h); g.fillStyle = chu; g.textAlign = 'center'; g.textBaseline = 'middle';
  const tu = s.split(/\s+/), hai = tu.length > 2 && s.length > 12, d = hai ? [tu.slice(0, Math.ceil(tu.length / 2)).join(' '), tu.slice(Math.ceil(tu.length / 2)).join(' ')] : [s];
  d.forEach((x, i) => { vuaChu(g, x, hai ? h * .4 : h * .62, w * .88); g.fillText(x, w / 2, h * (hai ? .29 + i * .43 : .53)); });
}));
export const bien = (s, w = 2, h = 1, nen = '#fff6df', chu = '#2a1c18') => { const t = tam(w, h, doc(s, nen, chu, Math.round(512 * Math.max(1, w / h)), 512)); return t; };
const biaGo = (s, w, h) => { const t = bien(s, w - .16, h - .16, '#f4e2b8', '#7a2a18'); t.position.z = .075; return nhom(hop(w, h, .14, chat('#8a5a30', 'van', 1, .5), 0, 0, 0, .05), t); };

/** Sign floating over a head: always bright, always turned to the camera. */
export function nhanDau(chuoi, mau = '#ffd23f') {
  const G = new THREE.Group(), m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false }), p = new THREE.Mesh(giu('nhanDau', () => new THREE.PlaneGeometry(1, 1)), m); p.renderOrder = 9; G.add(p); let cu;
  G.chu = (s, mm = mau) => { const k = `nd|${s}|${mm}`; if (k === cu) return G; cu = k; const o = giu(k, () => { const g0 = ve(8, 8, () => {}).getContext('2d'); g0.font = '900 150px Mont'; const w = Math.max(230, Math.ceil(g0.measureText(s).width) + 110), c = ve(w, 230, g => { g.fillStyle = '#17101a'; g.beginPath(); g.roundRect(4, 4, w - 8, 222, 54); g.fill(); g.strokeStyle = mm; g.lineWidth = 12; g.stroke(); g.fillStyle = mm; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 150px Mont'; g.fillText(s, w / 2, 122); }); const t = anh(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return { t, w }; }); m.map = o.t; m.needsUpdate = true; const cao = .62, r = Math.min(2.6, cao * o.w / 230); p.scale.set(r, r * 230 / o.w, 1); G.rong = r; return G; };
  G.huong = cam => { G.quaternion.copy(cam.quaternion); return G; };
  return G.chu(chuoi);
}

// ---------------------------------------------------------------- hand props; the hand is at the origin
const to_ = (s, w = .62, h = .8) => { const t = tam(w - .04, h - .04, doc(s, '#fffaf0', '#33231e', 512, 640)); t.position.z = .025; return nhom(hop(w, h, .04, chat('#fffaf0'), 0, 0, 0, .01), t); };
export const DO = [
  [/máy ảnh|camera/, () => nhom(hop(.6, .42, .24, chat('#2a2d36'), 0, 0, 0, .05), quay(tru(.14, .14, .2, chat('#444a58'), 0, 0, .2), PI / 2), hop(.18, .1, .14, chat('#2a2d36'), 0, .25, 0, .02))],
  [/điện thoại|phone/, () => nhom(hop(.36, .66, .07, chat('#22242e'), 0, 0, 0, .05), hop(.31, .56, .02, chat('#7fd0ff', null, 1, 1, { emissive: '#4aa8e8', emissiveIntensity: .8 }), 0, 0, .035, .01))],
  [/phong bì|lá thư|thư|envelope|letter|mail/, () => nhom(hop(.8, .54, .05, chat('#fff3d8'), 0, 0, 0, .02), quay(hop(.4, .4, .03, chat('#f0d9a8'), 0, .14, .02, .01), 0, 0, PI / 4), cau(.075, chat('#d8343a'), 0, .02, .05))],
  [/tiền|money|cash|bill/, () => nhom(...[0, 1, 2, 3].map(i => quay(hop(.74, .36, .04, chat(i % 2 ? '#5aa860' : '#79c27a'), 0, i * .05 - .08, i * .02, .01), 0, 0, (i - 1.5) * .12)), hop(.12, .4, .14, chat('#f4e2a0'), 0, 0, .02, .01))],
  [/đồng xu|^xu|coin/, () => quay(nhom(tru(.3, .3, .07, chat('#ffcb3a', null, 1, 1, { metalness: .6, roughness: .3 }), 0, 0, 0), tru(.22, .22, .09, chat('#f2a91e', null, 1, 1, { metalness: .6, roughness: .3 }), 0, 0, 0)), PI / 2)],
  [/chìa khóa|chìa khoá|key/, () => { const k = kim('#e8b83a'); return nhom(vong(.18, .06, k, 0, .26, 0), hop(.09, .56, .09, k, 0, -.12, 0, .02), hop(.2, .08, .09, k, .1, -.3, 0, .02), hop(.15, .08, .09, k, .08, -.16, 0, .02)); }],
  [/sách|sổ|vở|book|notebook|diary/, () => nhom(hop(.66, .84, .16, chat('#b8432f'), 0, 0, 0, .03), hop(.6, .78, .12, chat('#fff6e0'), .05, 0, 0, .01), hop(.4, .14, .01, chat('#ffd97a'), 0, .16, .085, .004))],
  [/quà|present|gift/, () => { const d = chat('#ffd23f'); return nhom(hop(.7, .6, .7, chat('#e8455c'), 0, 0, 0, .04), hop(.14, .62, .72, d, 0, 0, 0, .02), hop(.72, .62, .14, d, 0, 0, 0, .02), quay(vong(.12, .045, d, -.12, .38, 0), 0, 0, .5), quay(vong(.12, .045, d, .12, .38, 0), 0, 0, -.5)); }],
  [/hoa|flower/, () => { const g = nhom(quay(non(.26, .6, chat('#fff0dc'), 0, -.1, 0, 14), PI, 0, 0)); [['#ff5d73', -.16, .24, .04], ['#ffd23f', .16, .24, .04], ['#ff8fb0', 0, .34, -.06], ['#ffffff', 0, .22, .16]].forEach(([m, x, y, z]) => g.add(cau(.15, chat(m), x, y, z, 12), cau(.06, chat('#ffb02e'), x, y + .04, z + .13, 8))); return g; }],
  [/^(cái |chiếc |cây )?ô( |$)|umbrella/, () => { const g = nhom(tru(.03, .03, 2.7, kim('#5a5f6c'), 0, 1.2, 0, 8)); g.add(co(cau(1.05, chat('#e8455c', null, 1, 1, { side: THREE.DoubleSide }), 0, 2.35, 0), 1.25, .42, 1.25)); return g; }],
  [/đèn pin|flashlight/, () => quay(nhom(tru(.1, .1, .5, chat('#30343f'), 0, 0, 0), tru(.17, .11, .2, chat('#ffd23f'), 0, .3, 0), tru(.14, .14, .04, chat('#fffbe0', null, 1, 1, { emissive: '#fff2a8', emissiveIntensity: 2 }), 0, .4, 0)), PI / 2)],
  [/đèn lồng|đèn|lantern|lamp/, () => nhom(hop(.4, .5, .4, chat('#ffe39a', null, 1, 1, { emissive: '#ffb93a', emissiveIntensity: 1.6 }), 0, 0, 0, .04), hop(.48, .08, .48, chat('#3a3040'), 0, .28, 0, .02), hop(.48, .08, .48, chat('#3a3040'), 0, -.28, 0, .02), vong(.13, .03, chat('#3a3040'), 0, .42, 0))],
  [/lọ|hũ|chai|bình|jar|bottle|potion/, () => nhom(tru(.26, .26, .52, chat('#bfe8ff', null, 1, 1, { transparent: true, opacity: .42, roughness: .1 }), 0, 0, 0), cau(.15, chat('#fff27a', null, 1, 1, { emissive: '#ffd21f', emissiveIntensity: 1.8 }), 0, -.05, 0), tru(.2, .2, .1, chat('#b9803f', 'van'), 0, .3, 0))],
  [/đồng hồ|clock|watch|timer/, () => { const g = nhom(quay(tru(.4, .4, .14, chat('#e8455c'), 0, 0, 0), PI / 2), quay(tru(.33, .33, .16, chat('#fffaf0'), 0, 0, 0), PI / 2), hop(.05, .24, .02, chat('#2a1c18'), 0, .1, .09, .01), quay(hop(.05, .2, .02, chat('#2a1c18'), .08, 0, .09, .01), 0, 0, PI / 2)); for (const s of [-1, 1]) g.add(cau(.12, kim('#c9ced6'), s * .24, .38, 0)); return g; }],
  [/bánh|cake/, () => nhom(tru(.42, .42, .26, chat('#fff0dc'), 0, 0, 0), tru(.43, .43, .08, chat('#ff8fb0'), 0, .12, 0), tru(.03, .03, .22, chat('#5fb8f0'), 0, .26, 0, 8), cau(.05, chat('#ffb02e', null, 1, 1, { emissive: '#ff9a1f', emissiveIntensity: 2 }), 0, .4, 0, 8))],
  [/cốc|ly|cà phê|trà|cup|mug|coffee|tea|drink/, () => nhom(tru(.22, .17, .44, chat('#ffffff'), 0, 0, 0), tru(.19, .19, .02, chat('#6a3f24'), 0, .22, 0), hop(.4, .16, .4, chat('#d9604a'), 0, 0, 0, .06), quay(vong(.12, .035, chat('#ffffff'), .27, 0, 0), 0, 0, 0))],
  [/vali|suitcase/, () => nhom(hop(.86, 1.05, .34, chat('#e8a03a'), 0, 0, 0, .07), hop(.4, .3, .06, chat('#3a3040'), 0, .62, 0, .03), hop(.9, .06, .38, chat('#b87820'), 0, .2, 0, .02), hop(.9, .06, .38, chat('#b87820'), 0, -.2, 0, .02))],
  [/ba lô|balo|cặp|backpack|bag|túi/, () => nhom(hop(.74, .84, .36, chat('#3f77c4'), 0, 0, 0, .1), hop(.5, .34, .1, chat('#2f5a98'), 0, -.16, .21, .04), vong(.12, .035, chat('#2f5a98'), 0, .48, 0))],
  [/hộp|thùng|box|package|parcel/, () => nhom(hop(.86, .7, .7, chat('#c99a5e'), 0, 0, 0, .02), hop(.16, .72, .72, chat('#e9d3a6'), 0, 0, 0, .01))],
  [/gương|mirror/, () => nhom(hop(.7, .96, .08, chat('#c58a3a', 'van'), 0, 0, 0, .04), hop(.56, .82, .1, chat('#cfeaf7', null, 1, 1, { metalness: .9, roughness: .08, emissive: '#6fa0b8', emissiveIntensity: .35 }), 0, 0, .01, .02))],
  [/chổi|broom/, () => nhom(tru(.045, .045, 1.7, chat('#a5703c', 'van'), 0, .3, 0, 10), non(.26, .6, chat('#e0b45a'), 0, -.65, 0, 12))],
  [/bóng bay|balloon/, () => nhom(co(cau(.42, chat('#ff4a5e', null, 1, 1, { roughness: .3 }), 0, 1.5, 0), 1, 1.15, 1), tru(.012, .012, 1.1, chat('#ffffff'), 0, .5, 0, 6))],
  [/quả bóng|bóng|ball/, () => cau(.36, chat('#ff8a2e'), 0, 0, 0)],
  [/loa|megaphone|mic/, () => quay(nhom(tru(.34, .12, .6, chat('#ffffff'), 0, .2, 0), tru(.13, .13, .24, chat('#e8455c'), 0, -.2, 0), tru(.36, .34, .08, chat('#e8455c'), 0, .5, 0)), PI / 2)],
  [/cúp|trophy|medal|huy chương/, () => { const k = chat('#ffcb3a', null, 1, 1, { metalness: .6, roughness: .28 }); return nhom(tru(.3, .16, .44, k, 0, .16, 0), tru(.06, .06, .2, k, 0, -.14, 0), hop(.4, .14, .4, chat('#4a3040'), 0, -.3, 0, .03), vong(.13, .035, k, -.32, .2, 0), vong(.13, .035, k, .32, .2, 0)); }],
  [/trứng|egg/, () => co(cau(.3, chat('#fbeeda', null, 1, 1, { roughness: .45 }), 0, 0, 0), 1, 1.28, 1)],
  [/trái tim|^tim|heart/, () => { const m = chat('#ff3f5f', null, 1, 1, { roughness: .35, emissive: '#a01030', emissiveIntensity: .3 }); return nhom(cau(.22, m, -.15, .1, 0), cau(.22, m, .15, .1, 0), quay(hop(.38, .38, .34, m, 0, -.06, 0, .1), 0, 0, PI / 4)); }],
  [/nút|button/, () => nhom(tru(.5, .56, .2, chat('#3a3f4c'), 0, -.12, 0), tru(.36, .38, .24, chat('#ff3b30', null, 1, 1, { roughness: .35, emissive: '#a00d08', emissiveIntensity: .4 }), 0, .06, 0))],
  [/cửa|door/, () => nhom(hop(1.1, 1.8, .16, chat('#7a4a28', 'van', .6, 1), 0, 0, 0, .03), hop(.9, 1.62, .2, chat('#b3703a', 'van', .5, 1), 0, 0, 0, .02), cau(.07, kim('#e6bd58'), .32, -.05, .14))],
  [/bút|pen|pencil/, () => quay(nhom(tru(.06, .06, .8, chat('#ffcb3a'), 0, 0, 0, 8), non(.06, .16, chat('#f3d6a8'), 0, .48, 0, 8), tru(.065, .065, .12, chat('#ff8fb0'), 0, -.44, 0, 8)), 0, 0, -.4)],
  [/chuông|bell/, () => { const c = vat.chuong(); return nhom(c); }],
  [/kính lúp|magnif/, () => vat.kinh()], [/máy tính bỏ túi|calculator/, () => vat.mayTinh()], [/giỏ|basket/, () => vat.gio()],
  [/laptop|máy tính|computer/, () => nhom(hop(.96, .06, .66, chat('#c9ced6'), 0, 0, 0, .02), quay(hop(.96, .64, .05, chat('#30343f'), 0, .33, -.36, .02), -.2, 0, 0), quay(hop(.86, .54, .02, chat('#8fd0ff', null, 1, 1, { emissive: '#4f9fd8', emissiveIntensity: .7 }), 0, .33, -.33, .01), -.2, 0, 0))],
  [/ảnh|picture|photo|poster/, () => { const c = giu('buc_anh', () => ban(512, 400, (g, w, h) => { g.fillStyle = '#bfe2f5'; g.fillRect(0, 0, w, h); g.fillStyle = '#7fb256'; g.fillRect(0, 290, w, 110); [['#ee6c22', 170], ['#8450c4', 256], ['#2f7fd0', 342]].forEach(([m, x]) => { g.fillStyle = m; g.fillRect(x - 34, 200, 68, 110); g.fillStyle = '#f9e7c6'; g.beginPath(); g.arc(x, 165, 36, 0, 7); g.fill(); }); })), t = tam(.86, .66, c); t.position.z = .035; return nhom(hop(.98, .78, .06, chat('#ffffff'), 0, 0, 0, .02), t); }],
  [/giấy|đơn|tờ|vé|thẻ|paper|note|ticket|card|form|list|certificate/, () => null],
];
/** A prop by its written name. chu: words printed on it. Unknown names become a wooden board carrying the name. */
export function doVat(ten, chu = '') {
  const s = ten.toLowerCase(), k = DO.find(([rx]) => rx.test(s)); const g = k?.[1]?.();
  if (g) return g; if (k) return to_((chu || (/vé|ticket/.test(s) ? '★' : '~ ~ ~')).toUpperCase());
  return biaGo((chu || ten).toUpperCase(), 1.5, .8);
}

// ---------------------------------------------------------------- furniture
const go = (m = '#b07a45') => chat(m, 'van', 1, .5);
const banGhe = (w = 2, d = 1, h = 1.25, m) => nhom(hop(w, .12, d, go(m), 0, h, 0, .03), ...[-1, 1].flatMap(a => [-1, 1].map(b => hop(.12, h, .12, go(m), a * (w / 2 - .12), h / 2, b * (d / 2 - .12), .02))));
const ghe = (m = '#d9604a') => nhom(hop(.8, .1, .8, chat(m), 0, .8, 0, .03), hop(.8, .95, .1, chat(m), 0, 1.32, -.36, .04), ...[-1, 1].flatMap(a => [-1, 1].map(b => hop(.09, .8, .09, chat('#5a4a40'), a * .32, .4, b * .32, .02))));
const keSach = (n = 4, seed = 5) => { const g = nhom(hop(2.2, 4, .6, go('#8a5a34'), 0, 2, 0, .03)), r = rng(seed); for (let y = 0; y < n; y++) { let x = -.95; g.add(hop(2.0, .8, .1, chat('#5a3a22'), 0, .55 + y * .95, .28, .01)); while (x < .85) { const w = .1 + r() * .12, h = .5 + r() * .22; g.add(hop(w, h, .3, chat(['#d9604a', '#3f7d6b', '#e8b23a', '#4f7fc0', '#8450c4', '#f0e0c0'][r() * 6 | 0]), x + w / 2, .2 + y * .95 + h / 2, .22, .01)); x += w + .02; } } return g; };
const keHang = (seed = 3) => { const g = nhom(hop(2.6, 3.4, .5, chat('#f2f4f7'), 0, 1.7, -.2, .03)), r = rng(seed); for (let y = 0; y < 4; y++) { g.add(hop(2.6, .08, .8, chat('#c9ced6'), 0, .35 + y * .85, .1, .02)); for (let i = 0; i < 6; i++) g.add(r() < .5 ? hop(.32, .5, .32, chat(['#ff5d5d', '#ffd23f', '#4fb0e8', '#59c26a', '#ff9f43', '#b377e0'][r() * 6 | 0]), -1.05 + i * .42, .64 + y * .85, .2, .03) : tru(.15, .15, .46, chat(['#e8455c', '#3fa7d6', '#7ac74f', '#ffb02e'][r() * 4 | 0]), -1.05 + i * .42, .62 + y * .85, .2, 12)); } return g; };
const giuong = (m = '#5fa8d8') => nhom(hop(2.4, .5, 4, go('#a5703c'), 0, .45, 0, .05), hop(2.3, .4, 3.8, chat('#ffffff'), 0, .85, 0, .1), hop(2.36, .3, 2.6, chat(m), 0, 1.0, .6, .1), hop(1.5, .3, .8, chat('#fff6e6'), 0, 1.16, -1.35, .12), hop(2.5, 1.9, .2, go('#a5703c'), 0, .95, -2, .05));
const sofa = (m = '#4f8f86') => nhom(hop(3.4, .7, 1.3, chat(m), 0, .55, 0, .14), hop(3.4, 1.4, .4, chat(m), 0, 1.2, -.55, .14), hop(.45, 1.1, 1.4, chat(sang(m, .88)), -1.6, .75, 0, .14), hop(.45, 1.1, 1.4, chat(sang(m, .88)), 1.6, .75, 0, .14), quay(hop(.7, .7, .2, chat('#ffd23f'), -.9, 1.15, -.2, .1), -.3, 0, .2));
const chauCay = () => nhom(tru(.36, .26, .6, chat('#d0683e'), 0, .3, 0), ...[0, 1, 2, 3, 4, 5].map(i => quay(co(cau(.5, chat(i % 2 ? '#4f9a45' : '#6ab554'), Math.cos(i * 1.05) * .3, 1.1 + (i % 3) * .3, Math.sin(i * 1.05) * .3, 10), .5, 1, .5), 0, 0, Math.cos(i * 1.05) * -.6)));
const cuaSo = (x, y, z, dem, w = 2.2, h = 2.2) => { const g = nhom(hop(w + .3, h + .3, .16, chat('#fffaf0'), 0, 0, 0, .03), hop(w, h, .18, chat(dem ? '#1f2f5c' : '#bfe6fb', null, 1, 1, { emissive: dem ? '#16244a' : '#8fc8ea', emissiveIntensity: dem ? .5 : .8, roughness: .3 }), 0, 0, .01, .01), hop(.1, h, .22, chat('#fffaf0'), 0, 0, .02, .02), hop(w, .1, .22, chat('#fffaf0'), 0, 0, .02, .02)); g.position.set(x, y, z); return g; };
const dongHoTuong = (x, y, z) => { const g = doVat('đồng hồ'); g.position.set(x, y, z); g.scale.setScalar(1.3); return g; };
const den = (x, z) => nhom(tru(.03, .03, 1.2, chat('#4a4a55'), x, 6.9, z, 8), non(.55, .5, chat('#ffb02e'), x, 6.2, z, 20), cau(.2, chat('#fff6d8', null, 1, 1, { emissive: '#ffe08a', emissiveIntensity: 2 }), x, 5.95, z, 12));
const dat = (o, x, z, h = 0, s = 1) => { o.position.x = x; o.position.z = z; o.rotation.y = h; o.scale.multiplyScalar(s); return o; };
const treo = (o, x, y, z) => { o.position.set(x, y, z); return o; };

/** Three walls and a floor. The walls cast no shadow, so sunlight from the front fills the room. */
function phong({ tuong, chan, san, hoa = 'van', sau = -3.7, ngang = 5.2, cao = 12 }, ...do_) {
  const kb = m => { m.castShadow = false; return m; }, vt = chat(tuong), vc = chat(chan || sang(tuong, .8));
  return nhom(kb(hop(40, .2, 40, chat(san, hoa, 9, 9), 0, -.1, 6, .02)), kb(hop(ngang * 2 + .4, cao, .3, vt, 0, cao / 2, sau - .15, .02)), hop(ngang * 2, .5, .12, vc, 0, .25, sau + .04, .02),
    ...[-1, 1].flatMap(s => [kb(hop(.3, cao, 16, vt, s * (ngang + .15), cao / 2, sau + 8, .02)), hop(.12, .5, 16, vc, s * ngang, .25, sau + 8, .02)]), ...do_);
}
const san_ = (m, hoa, r = 60) => { const p = new THREE.Mesh(giu('san200', () => new THREE.PlaneGeometry(260, 260)), chat(m, hoa, r, r)); p.rotation.x = -PI / 2; p.receiveShadow = true; return p; };
const rung = (n, seed, gan, xa) => { const g = new THREE.Group(), r = rng(seed); for (let i = 0; i < n; i++) { const a = -PI * (.04 + .92 * (i + .5) / n), d = gan + r() * (xa - gan), c = cay(i); c.position.set(Math.cos(a) * d, 0, Math.sin(a) * d * .9); c.scale.setScalar(1 + r() * 1.1); g.add(c); } return g; };
const doi = (mau = ['#6fa04e', '#5f9150', '#83ad5c']) => nhom(...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = -PI * i / 6, m = luoi(giu('doi', () => new THREE.IcosahedronGeometry(1, 2)), chat(mau[i % 3], null, 1, 1, { flatShading: true }), Math.cos(a) * 95, -5, Math.sin(a) * 95); m.scale.set(36, 15 + (i % 4) * 6, 28); m.castShadow = false; return m; }));
const gheDa = () => nhom(hop(2.6, .16, .8, go('#b07a45'), 0, .9, 0, .03), hop(2.6, .7, .12, go('#b07a45'), 0, 1.5, -.36, .03), hop(.16, .9, .7, chat('#3a3f4c'), -1, .45, 0, .02), hop(.16, .9, .7, chat('#3a3f4c'), 1, .45, 0, .02));
const toaNha = (mau, chu, dem) => { const g = nhom(hop(13, 7.5, 4, chat(mau, 'gach', 5, 3), 0, 3.75, 0, .05), hop(13.6, .5, 4.6, chat('#fff3df'), 0, 7.6, 0, .05), hop(2.6, 3.4, .3, chat('#fff3df'), 0, 1.7, 2, .04), hop(2.2, 3.1, .4, chat('#6a3f24', 'van', 1, 1), 0, 1.55, 2, .03), hop(4, .3, 1.6, chat('#c9bca8', 'da', 1, .3), 0, .15, 2.8, .03)); for (const x of [-4.7, -2.7, 2.7, 4.7]) for (const y of [2.2, 5.2]) g.add(cuaSo(x, y, 2.02, dem, 1.2, 1.5)); if (chu) { const b = biaGo(chu, Math.min(6.4, 1.6 + chu.length * .42), 1.2); b.position.set(0, 5.1, 2.2); g.add(b); } return g; };

// name test, builder({dem, bien}), sound, indoor
const NOI = [
  [/văn phòng|phòng làm việc|công ty|office/, o => phong({ tuong: '#e4ecf2', san: '#9aa6b5', hoa: 'gach' }, dat(nhom(banGhe(2.6, 1.2, 1.3, '#d8c09a'), treo(doVat('laptop'), 0, 1.42, .1)), -2.9, -2.1), dat(nhom(banGhe(2.6, 1.2, 1.3, '#d8c09a'), treo(doVat('laptop'), 0, 1.42, .1)), 2.9, -2.1), dat(keSach(4, 9), 0, -3.3), cuaSo(-3.2, 4.4, -3.66, o.dem), cuaSo(3.2, 4.4, -3.66, o.dem), dongHoTuong(0, 5.4, -3.5), dat(chauCay(), 4.5, .4)), '', 1],
  [/phòng họp|meeting/, o => phong({ tuong: '#dfe6ee', san: '#7f8da0', hoa: 'gach' }, dat(banGhe(6, 1.4, 1.35, '#a5703c'), 0, -2.0), ...[-2, 0, 2].map(x => dat(ghe('#3f77c4'), x, -3.1)), treo(bien(o.bien || (o.en ? 'MEETING' : 'CUỘC HỌP'), 4.2, 1.9, '#ffffff', '#2f5a98'), 0, 4.6, -3.6)), '', 1],
  [/cà phê|quán|nhà hàng|tiệm|cafe|café|coffee|diner|restaurant|bakery/, o => phong({ tuong: '#f3d9b0', san: '#8a5a38' }, dat(nhom(hop(5.6, 1.5, 1, go('#8a5230'), 0, .75, 0, .05), hop(5.8, .14, 1.2, chat('#fff0dc'), 0, 1.55, 0, .03), treo(doVat('cốc'), -1.6, 1.85, 0), treo(doVat('bánh'), 1.5, 1.78, 0)), 0, -2.5), treo(biaGo(o.bien || (o.en ? 'CAFÉ' : 'QUÁN CÀ PHÊ'), 4, 1.1), 0, 5.4, -3.5), den(-2.4, -1.6), den(2.4, -1.6), dat(chauCay(), -4.4, -.4)), 'bep', 1],
  [/cửa hàng|siêu thị|tạp hóa|tạp hoá|shop|store|market/, o => phong({ tuong: '#dff0ea', san: '#e6e2d8', hoa: 'gach' }, dat(keHang(3), -2.9, -2.9), dat(keHang(8), 0, -2.9), dat(keHang(12), 2.9, -2.9), treo(biaGo(o.bien || (o.en ? 'STORE' : 'CỬA HÀNG'), 4, 1.1), 0, 5.2, -3.5)), '', 1],
  [/lớp học|phòng học|classroom|class/, o => phong({ tuong: '#f6e7bd', san: '#c08a52' }, treo(hop(4.4, 2.3, .16, go('#8a5a34'), 0, 0, 0, .04), 0, 4.2, -3.6), treo(bien(o.bien || (o.en ? 'CLASS 5A' : 'LỚP 5A'), 4, 1.9, '#2f5e4c', '#f7f3e4'), 0, 4.2, -3.5), ...[-2.9, 2.9].map(x => dat(nhom(banGhe(1.7, .9, 1.15, '#e0b070'), treo(doVat('sách'), .2, 1.3, 0)), x, -1.6)), cuaSo(-5.0, 4.2, 0, o.dem)), '', 1],
  [/phòng ngủ|giường|bedroom|bed/, o => phong({ tuong: '#c9d8f0', san: '#a5703c' }, dat(giuong(), 2.6, -1.6), dat(nhom(hop(1, 1.1, .8, go('#8a5a34'), 0, .55, 0, .04), treo(doVat('đèn lồng'), 0, 1.4, 0)), .4, -3.1), cuaSo(-2.4, 4.2, -3.66, o.dem, 2.6, 2.6), dat(keSach(3, 4), -4.2, -2.6, .5, .8)), 'dem', 1],
  [/bếp|nấu|kitchen/, o => phong({ tuong: '#fbe8c8', san: '#d9c4a0', hoa: 'gach' }, dat(nhom(hop(6.4, 1.5, 1.1, chat('#5f9e94'), 0, .75, 0, .04), hop(6.6, .14, 1.25, chat('#fffaf0'), 0, 1.55, 0, .03), tru(.45, .4, .5, kim('#c9ced6'), -1.6, 1.86, 0), hop(.4, .1, 1.0, kim('#8d949e'), 1.4, 1.64, 0, .03)), -.8, -2.9), dat(nhom(hop(1.7, 3.8, 1.3, chat('#eef2f5'), 0, 1.9, 0, .1), hop(.1, .8, .1, kim('#8d949e'), -.6, 2.6, .7, .03)), 3.9, -2.8), cuaSo(-1.6, 4.6, -3.66, o.dem, 2.6, 1.8)), 'bep', 1],
  [/bệnh|khám|hospital|clinic|doctor/, o => phong({ tuong: '#dff1f0', san: '#cfdcdc', hoa: 'gach' }, dat(giuong('#8fd0c8'), 2.8, -1.7), treo(nhom(hop(1.4, .44, .1, chat('#e8455c'), 0, 0, 0, .03), hop(.44, 1.4, .1, chat('#e8455c'), 0, 0, 0, .03)), -2.4, 4.9, -3.6), dat(banGhe(1.8, 1, 1.25, '#ffffff'), -3.2, -2.6), cuaSo(1.6, 4.6, -3.66, o.dem)), '', 1],
  [/hành lang|corridor|hallway/, o => phong({ tuong: '#e8dcc6', san: '#b7a68c', hoa: 'gach', sau: -9, ngang: 3.6 }, ...[-1, 1].flatMap(s => [-6.5, -3, .5].map(z => { const d = doVat('cửa'); d.scale.setScalar(1.9); d.position.set(s * 3.5, 1.7, z); d.rotation.y = -s * PI / 2; return d; })), cuaSo(0, 4, -8.95, o.dem, 2.8, 3.4)), '', 1],
  [/thư viện|library/, o => phong({ tuong: '#d8bf94', san: '#7a4a2c' }, ...[-3.9, -1.3, 1.3, 3.9].map((x, i) => dat(keSach(4, 20 + i), x, -3.2, 0, 1.15)), den(0, -1.4)), '', 1],
  [/sân khấu|hội trường|stage|auditorium/, o => phong({ tuong: '#5a1f38', san: '#8a5230' }, ...[-1, 1].map(s => nhom(...[0, 1, 2].map(i => hop(.62, 8, .5, chat(i % 2 ? '#c0283c' : '#a01f32'), s * (4.8 - i * .6), 4, -3 + i * .1, .2)))), treo(biaGo(o.bien || (o.en ? 'TONIGHT' : 'HỘI THI'), 5, 1.3), 0, 5.8, -3.4), hop(12, .3, 5, chat('#a5703c', 'van', 5, 2), 0, -.12, -1.4, .04)), '', 1],
  [/cảnh sát|công an|police/, o => phong({ tuong: '#c8d6e8', san: '#7f8da0', hoa: 'gach' }, dat(nhom(hop(5, 1.5, 1.1, chat('#2f4a78'), 0, .75, 0, .04), hop(5.2, .14, 1.3, chat('#e8edf4'), 0, 1.55, 0, .03)), 0, -2.6), treo(biaGo(o.bien || (o.en ? 'POLICE' : 'CẢNH SÁT'), 4, 1.1), 0, 5.2, -3.5)), '', 1],
  [/phòng khách|trong nhà|nhà tôi|ở nhà|phòng|living|home|house|room|inside/, o => phong({ tuong: '#f0cfa2', san: '#a5703c' }, dat(sofa(), 0, -2.6), cuaSo(-3.3, 4.5, -3.66, o.dem), cuaSo(3.3, 4.5, -3.66, o.dem), treo(nhom(co(doVat('bức ảnh'), 1.7)), 0, 4.7, -3.55), dat(chauCay(), 4.3, -2.4), hop(5.4, .05, 3.4, chat('#c0503e', 'soc', 3, 2), 0, .03, .5, .02)), '', 1],
  [/tòa thị chính|toà thị chính|thị chính|quảng trường|town hall|square|plaza/, o => nhom(san_('#d2c3a8', 'gach', 70), dat(toaNha('#c96a4e', o.bien || (o.en ? 'TOWN HALL' : 'TÒA THỊ CHÍNH'), o.dem), 0, -12), dat(cotDen(o.dem), -4.6, -5), dat(cotDen(o.dem), 4.6, -5), dat(nha(1, o.dem), -12, -11), dat(nha(4, o.dem), 12, -11), rung(8, 9, 28, 40), doi()), 'pho', 0],
  [/trường|school/, o => nhom(san_('#c9b48e', 'dat', 40), dat(toaNha('#e0a05a', o.bien || (o.en ? 'SCHOOL' : 'TRƯỜNG HỌC'), o.dem), 0, -11), dat(cay(2), -7.5, -6), dat(cay(5), 7.5, -6), rung(8, 5, 26, 40), doi()), 'que', 0],
  [/công viên|bãi cỏ|sân chơi|park|playground|garden|vườn/, o => nhom(san_('#7fb256', 'co', 60), dat(gheDa(), -2.6, -2.6, .25), dat(cotDen(o.dem), 3.8, -3.4), rung(16, 21, 8, 24), hop(3.2, .04, 30, chat('#d8c39a', 'dat', 1, 6), 0, .01, -6, .01), doi()), 'que', 0],
  [/sông|hồ|suối|cầu|river|lake|bridge/, o => nhom(san_('#7fb256', 'co', 60), hop(60, .06, 9, chat(o.dem ? '#24507e' : '#4fb0dc', null, 1, 1, { roughness: .12, metalness: .25 }), 0, .02, -8.6, .02), ...[-7, -4.4, 4.6, 7.4].map((x, i) => co(cau(.7, chat('#9a948a', 'da'), x, .2, -3.6 - (i % 2) * .5, 8), 1.2, .8, 1)), rung(10, 31, 18, 30), doi()), 'que', 0],
  [/biển|bãi cát|beach|sea|ocean/, o => nhom(san_('#ecd6a0', 'dat', 30), hop(260, .06, 110, chat(o.dem ? '#1f4a78' : '#38a8d8', null, 1, 1, { roughness: .15, metalness: .2 }), 0, .03, -62, .02), hop(260, .08, .7, chat('#ffffff'), 0, .05, -7, .03), ...[-4.6, 4.8].map((x, i) => dat(nhom(quay(tru(.13, .2, 4.4, chat('#a5794a', 'van'), 0, 2.2, 0, 10), 0, 0, i ? .12 : -.12), ...[0, 1, 2, 3, 4, 5].map(k => quay(co(cau(1.2, chat(k % 2 ? '#4f9a45' : '#3f8a3c'), Math.cos(k * 1.05) * .9, 4.4, Math.sin(k * 1.05) * .9, 10), 1, .14, .34), 0, -k * 1.05, -.3))), x, -4))), 'que', 0],
  [/rừng|forest|woods|núi|mountain/, o => nhom(san_('#5f8f48', 'co', 60), rung(30, 41, 5.5, 26), hop(2.6, .04, 30, chat('#a88858', 'dat', 1, 6), 0, .01, -6, .01), doi()), 'que', 0],
  [/đồng|ruộng|làng|quê|nông trại|field|farm|village|đồi|hill/, o => nhom(san_('#8fbf58', 'co', 60), dat(nha(0, o.dem), -9, -13, .4), dat(nha(3, o.dem), 9, -15, -.4), ...[0, 1, 2, 3, 4].map(i => hop(60, .24, 1.1, chat(i % 2 ? '#d8b23e' : '#b9c84a', 'co', 12, .4), 0, .1, -5 - i * 1.7, .1)), rung(8, 51, 22, 34), doi()), 'que', 0],
  [/trạm|bến xe|bus|station|ga tàu/, o => nhom(san_('#b9b2a6', 'gach', 70), dat(nhom(hop(5.4, .2, 2.2, chat('#3f77c4'), 0, 4.3, 0, .05), hop(5.2, 3.6, .1, chat('#cfeaf7', null, 1, 1, { transparent: true, opacity: .45 }), 0, 2.4, -1, .02), hop(.16, 4.2, .16, chat('#30343f'), -2.5, 2.1, .9, .02), hop(.16, 4.2, .16, chat('#30343f'), 2.5, 2.1, .9, .02), dat(gheDa(), 0, -.5), treo(biaGo(o.bien || (o.en ? 'BUS STOP' : 'TRẠM XE BUÝT'), 3.4, .9), 0, 5.0, .9)), 0, -2.6), hop(80, .06, 5, chat('#5a5d68'), 0, .01, -9, .02), ...[-9.5, 9.5].map((x, i) => dat(nha(i + 2, o.dem), x, -15)), rung(8, 61, 24, 36), doi()), 'pho', 0],
  [/mái nhà|sân thượng|rooftop|roof/, o => nhom(san_('#8d8f98', 'gach', 60), hop(40, 1.1, .4, chat('#c96a4e', 'gach', 14, .5), 0, .55, -4.4, .05), ...[-11, -5.5, 0, 5.5, 11].map((x, i) => hop(4.2, 7 + (i * 37 % 5) * 1.6, 4, chat(['#6f86a8', '#8a7a9a', '#5f7f8a'][i % 3], 'gach', 2, 3), x, 2, -13, .05)), dat(nhom(tru(1, 1, 1.8, chat('#b98444', 'van', 3, 1), 0, 2, 0), non(1.2, .8, chat('#7a3b22'), 0, 3.3, 0), ...[-1, 1].map(s => hop(.14, 1.2, .14, chat('#5a4a40'), s * .6, .6, 0, .02))), 3.8, -2.8)), 'pho', 0],
];
const PHO = {};
/** Returns {vat, amb, trong} for a written place name. Anything unknown is the town street. */
export function noi(ten, o = {}) {
  const s = ten.toLowerCase(), k = NOI.find(([rx]) => rx.test(s)), key = `${k ? NOI.indexOf(k) : 'pho'}|${o.dem ? 1 : 0}|${o.bien || ''}`;
  PHO[key] ??= k ? k[1](o) : pho({ den: o.dem });
  return { vat: PHO[key], amb: k ? k[2] || 'im' : 'pho', trong: !!k?.[3], pho: !k };
}
export const coNoi = ten => NOI.some(([rx]) => rx.test(ten.toLowerCase()));

/** Sunburst backdrop for a single big prop. */
export function nenRo(mau = ['#ffb02e', '#ffcf5a']) {
  const c = giu('ro' + mau, () => ban(1024, 1024, (g, w, h) => { for (let i = 0; i < 24; i++) { g.fillStyle = mau[i % 2]; g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, w, i / 24 * 2 * PI, (i + 1) / 24 * 2 * PI); g.fill(); } }));
  const m = new THREE.Mesh(giu('ro_geo', () => new THREE.PlaneGeometry(34, 34)), giu('ro_m' + mau, () => { const t = anh(c); return new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false }); })); m.position.set(0, 2.2, -7); return m;
}

/** Rain or snow falling around the people; call the result with the time. */
export function troiRoi(w, kieu) {
  const n = kieu === 'tuyet' ? 260 : 420, r = rng(77), m = giu('roi' + kieu, () => new THREE.MeshBasicMaterial({ color: kieu === 'tuyet' ? '#ffffff' : '#bcd6ee', transparent: true, opacity: kieu === 'tuyet' ? .95 : .55 })), g = giu('roi_g' + kieu, () => kieu === 'tuyet' ? new THREE.SphereGeometry(.05, 6, 5) : new THREE.BoxGeometry(.018, .55, .018)), I = new THREE.InstancedMesh(g, m, n), M = new THREE.Matrix4(), q = Array.from({ length: n }, () => [(r() - .5) * 14, r() * 9, (r() - .7) * 14, .8 + r() * .4]); I.frustumCulled = false; w.them(I);
  return t => { q.forEach(([x, y, z, v], i) => { const s = kieu === 'tuyet' ? 1.3 : 15, h = ((y - t * s * v) % 9 + 9) % 9; M.makeTranslation(x + (kieu === 'tuyet' ? Math.sin(t + i) * .3 : 0), h, z); I.setMatrixAt(i, M); }); I.instanceMatrix.needsUpdate = true; };
}
