// Turns a written script into a block film: who looks how, where they stand, what they do, where the camera is.
// The result has the same shape as a hand-written film in phim/*.js, so may.js draws both.
import { THREE, kep, em, nay, rng, nguoi, chat, tru, hop, cam, ve, anh, giu, lung, co as cos } from './the_gioi.js';
import { docKichBan, tu, co } from './doc_kb.js';
import { noi, doVat, nhanDau, nenRo, troiRoi } from './noi.js';
import { timNhanVat } from './nhan_vat.js';
import { datHieuUng, loaiHieuUng } from './hieu_ung.js';
const PI = Math.PI;

// ---------------------------------------------------------------- looks and voices from a short description
const MAU = { 'đỏ': '#e2392f', cam: '#ee6c22', 'vàng': '#f7bf14', 'xanh lá': '#4c9a3f', 'xanh dương': '#2f7fd0', 'xanh da trời': '#4fb0e8', 'xanh': '#2f7fd0', 'tím': '#8450c4', 'hồng': '#ff7a9a', 'trắng': '#f6f3ea', 'đen': '#2b2a33', 'xám': '#8b8f99', 'nâu': '#8a5a34', 'bạc': '#b9b6b4', red: '#e2392f', orange: '#ee6c22', yellow: '#f7bf14', blond: '#e0b34a', blonde: '#e0b34a', green: '#4c9a3f', blue: '#2f7fd0', purple: '#8450c4', pink: '#ff7a9a', white: '#f6f3ea', black: '#2b2a33', gray: '#8b8f99', grey: '#8b8f99', brown: '#8a5a34', silver: '#b9b6b4', gold: '#f7bf14', golden: '#f7bf14' };
const DS = Object.keys(MAU).sort((a, b) => b.length - a.length).join('|');
const mauCua = (d, viet, anh) => { const a = d.match(new RegExp(`(?:^| )(?:${viet})(?: [^ ]+)? (${DS}) `, 'u')) || d.match(new RegExp(` (${DS})(?: [^ ]+)? (?:${anh})`, 'u')); return a ? MAU[a[1]] : ''; };
const AO = ['#ee6c22', '#1fa386', '#8450c4', '#2f7fd0', '#e2486e', '#4c9a3f', '#f7bf14', '#58709c'], TOC = ['#a8562a', '#6a4434', '#7a4030', '#c08a3a', '#4a3630', '#8a4630'];
const GIONG = {
  vi: { trai: ['Minh Quân cao', 'Anh Dũng trẻ'], gai: ['Bé Bông', 'Ngọc Hân'], nam: ['Minh Quân', 'Anh Dũng trẻ', 'Anh Dũng'], nu: ['Ngọc Hân', 'Thu Hương', 'Thanh Mai'], bo: ['Anh Dũng', 'Minh Quân trầm'], me: ['Thanh Mai trầm', 'Thu Hương'], ong: ['Anh Dũng già', 'Minh Quân trầm'], ba: ['Thu Hương già', 'Thanh Mai trầm'] },
  en: { trai: ['Jake cao', 'Ryan'], gai: ['Chloe cao', 'Emma'], nam: ['Jake', 'Ryan'], nu: ['Chloe', 'Emma', 'Grace'], bo: ['Henry', 'Ryan'], me: ['Grace', 'Emma'], ong: ['George', 'Henry'], ba: ['Grace già', 'Grace'] },
};
export function taNguoi(ten, ta, i) {
  const d = tu(`${ta} ${ten}`), nu = co(d, 'nữ|cô|mẹ|má|bà|chị|gái|em gái|vợ|nàng|woman|girl|mom|mother|lady|grandma|grandmother|sister|aunt|wife|female|queen|waitress|she|mrs|ms|miss');
  const be = co(d, 'bé|nhóc|tiểu học|mẫu giáo|em gái|em trai|con gái nhỏ|kid|little|child|toddler|small') || /\b([4-9]|1[01]) (tuổi|years?|year-old)/.test(d), gia = co(d, 'ông|bà|cụ|già|bác|grandpa|grandfather|grandma|grandmother|old|elderly|elder'), lon = co(d, 'bố|ba|cha|mẹ|má|chú|cô|bác|thầy|sếp|giám đốc|thị trưởng|trưởng|cảnh sát|bảo vệ|bác sĩ|chủ|dad|father|mom|mother|uncle|aunt|teacher|boss|mayor|sheriff|police*|officer|guard|doctor|principal|coach|owner|man|woman|neighbor|farmer|chef|baker|king|mr|mrs');
  const loai = gia ? nu ? 'ba' : 'ong' : be ? nu ? 'gai' : 'trai' : lon ? nu ? 'me' : 'bo' : nu ? 'nu' : 'nam';
  const o = { ao: AO[i % AO.length], tocMau: TOC[(i * 5 + 2) % TOC.length], quan: ['#3f588c', '#4a3a34', '#33457c', '#4a5a80'][i % 4] };
  Object.assign(o, { trai: { toc: 'ngan', co: .76 }, gai: { toc: 'hai', vay: 1, co: .72 }, nam: { toc: i ? 'ngan' : 'roi' }, nu: { toc: 'dai' }, bo: { toc: 'ngan', ria: '#2a1f1d', khoac: '#f6ead2', giay: '#2c2624' }, me: { toc: 'bui', vay: 1, tayNgan: 1 }, ong: { toc: 'hoi', tocMau: '#b9b3ae', ria: '#8d8782', gia: 1, nhan: 1, kinh: 1, mayMau: '#8d8886', khoac: '#efe0c0' }, ba: { toc: 'bui', tocMau: '#b9b3ae', gia: 1, nhan: 1, kinh: 1, mayMau: '#8d8886', khoac: '#ffe9c4', co: .93 } }[loai]);
  if (co(d, 'hoodie|mũ trùm|học sinh|student|teen*') || (!i && loai === 'nam')) o.mu_ao = 1;
  if (co(d, 'thị trưởng|mayor|ảo thuật*|magician|quý ông|gentleman|giàu|rich')) Object.assign(o, { mu: 'chop', muMau: '#2b2a33', ao: '#5a2f6e', khoac: '#f6ead2', ria: '#4a413c', co: 1.06 });
  if (co(d, 'cảnh sát|bảo vệ|công an|police*|officer|guard|sheriff|security')) Object.assign(o, { mu: 'ket', muMau: '#24407a', ao: '#2f56a0', quan: '#24304e', khoac: '', vay: 0 });
  if (co(d, 'bác sĩ|y tá|khoa học|doctor|nurse|scientist')) Object.assign(o, { ao: '#f6f8fa', khoac: '#8fd0e8', kinh: 1, vay: 0 });
  if (!gia && co(d, 'trẻ|young|chú rể|groom')) { delete o.ria; delete o.khoac; if (loai === 'bo') o.toc = 'roi'; }
  if (co(d, 'giáo viên|cô giáo|thầy*|hiệu trưởng|teacher|principal|librarian')) Object.assign(o, { kinh: 1 });
  if (co(d, 'nông dân|farmer')) Object.assign(o, { mu: 'non' }); if (co(d, 'đầu bếp|chủ quán|thợ bánh|phục vụ|chef|baker|waiter|waitress|cook')) Object.assign(o, { tap_de: '#fff1da', khoac: '' });
  if (co(d, 'sếp|giám đốc|ông chủ|boss|ceo|manager|lawyer|businessman')) Object.assign(o, { ao: '#2f3a52', khoac: '#f6f3ea', quan: '#262d40' }); if (co(d, 'giao hàng|bưu tá|shipper|đưa thư|courier|mailman|delivery|postman')) Object.assign(o, { mu: 'ket', muMau: '#e2392f', ao: '#e2392f', cap: '#8a5a34', khoac: '' });
  if (co(d, 'bí ẩn|người lạ|stranger|mysterious')) Object.assign(o, { mu: 'chop', muMau: '#1e1c24', ao: '#2b2a33', khoac: '', ria: '' }); if (co(d, 'hiệp sĩ|lính|knight|soldier')) Object.assign(o, { mu: 'sat', ao: '#b0382c', giap: '#4a2c20' });
  if (co(d, 'râu|bearded|beard')) o.rau = o.tocMau; if (co(d, 'kính|glasses')) o.kinh = 1; if (co(d, 'khăn|scarf')) o.khan = mauCua(d, 'khăn', 'scarf') || '#58c0ae'; if (co(d, 'ba lô|balo|cặp|backpack')) o.cap = '#3c62c4'; if (co(d, 'áo sọc|kẻ sọc|striped')) o.aoHoa = 'soc'; if (co(d, 'chấm bi|polka')) o.aoHoa = 'cham'; if (co(d, 'caro|plaid|checkered')) o.aoHoa = 'caro';
  if (co(d, 'tóc dài|long hair')) o.toc = 'dai'; if (co(d, 'tóc búi|bun')) o.toc = 'bui'; if (co(d, 'hói|bald')) o.toc = 'hoi'; if (co(d, 'tóc rối|messy|spiky')) o.toc = 'roi'; if (co(d, 'mũ lưỡi trai|cap')) o.mu = 'ket';
  const ao = MAU[(d.match(new RegExp(`(?:đồng phục|uniform)(?: [^ ]+){0,6}? (${DS}) `, 'u')) || d.match(new RegExp(` (${DS}) (?:[^ ]+ )?uniform`, 'u')))?.[1]] || mauCua(d, 'áo|váy|hoodie|đồ|bộ đồ', 'shirt|hoodie|jacket|coat|dress|sweater|suit|vest|uniform|tee|t-shirt'); if (ao) o.ao = ao; const toc = mauCua(d, 'tóc', 'hair'); if (toc) o.tocMau = toc; const mu = mauCua(d, 'mũ', 'hat|cap'); if (mu) { o.muMau = mu; o.mu ??= 'ket'; } const q = mauCua(d, 'quần', 'pants|jeans|trousers|shorts'); if (q) o.quan = q;
  const nv = timNhanVat(ten, ta); if (nv) { for (const k of ['ria', 'rau', 'kinh', 'gia', 'nhan', 'mayMau', 'vay', 'khoac', 'tayNgan', 'aoHoa']) delete o[k]; Object.assign(o, nv.mac, ao ? { ao } : {}, q ? { quan: q } : {}, nv.khoa); }
  if (co(d, 'đồng phục|đội|uniform|crew')) { Object.assign(o, { dong_phuc: 1, quan: q || o.ao, giay: '#2b2a33' }); for (const k of ['mu_ao', 'khoac', 'vay', 'aoHoa']) delete o[k]; } if (co(d, 'mũ bảo hộ|hard hat|helmet')) { o.mu = 'baoho'; o.muMau = mu || '#ffffff'; }
  for (const k in o) if (o[k] === '' || o[k] === 0) delete o[k]; return { o, loai: nv ? 'chinh' : loai, nv };
}
const DAN = [{ toc: 'bui', tocMau: '#7a4030', ao: '#c0508e', tap_de: '#fff1da', vay: 1, tayNgan: 1 }, { tocMau: '#6a4030', ao: '#3f8fc8', khoac: '#f6ead2', quan: '#4a3a34', ria: '#2a1f1d', mu: 'ket', muMau: '#d8352c' }, { toc: 'dai', tocMau: '#c08a3a', ao: '#e8a03a', quan: '#4a5a80' }, { toc: 'ngan', tocMau: '#4a3630', ao: '#4c9a3f', aoHoa: 'soc', quan: '#33457c' }, { toc: 'bui', tocMau: '#a9a4a2', ao: '#b04a48', khoac: '#ffe9c4', gia: 1, nhan: 1, kinh: 1, co: .93 }, { toc: 'hoi', tocMau: '#9a948e', ao: '#58709c', khoac: '#efe0c0', gia: 1, ria: '#8d8782' }, { toc: 'hai', tocMau: '#8a4630', ao: '#ffcf30', vay: 1, vayMau: '#e8567a', co: .74 }, { toc: 'roi', tocMau: '#5a3a2a', ao: '#8450c4', quan: '#3a3f4c' }];

// ---------------------------------------------------------------- acting
const MAT = {
  '': () => ({ mieng: 'ngang' }), cuoi: () => ({ mieng: 'cuoi' }), mung: () => ({ mat: 'cuoi', mieng: 'ha' }), buon: () => ({ mat: 'buon', mieng: 'buon', may: -.8, nhin: [0, .4] }), khoc: () => ({ mat: 'nham', mieng: 'buon', may: -1, hoi: 1, khoc: 1 }), gian: () => ({ mat: 'gian', mieng: 'nghien' }), soc: () => ({ mat: 'to', mieng: 'o' }),
  so: () => ({ mat: 'so', mieng: 'nghien', hoi: 1, may: -.8 }), venh: () => ({ mat: 'lim', mieng: 'lech' }), nghi: t => ({ mieng: 'ngang', nhuong: 1, nhin: [Math.sin(t * 1.4) * .6, -.2] }), lanh: () => ({ mat: 'lim', mieng: 'ngang' }), ngu: () => ({ mat: 'nham', mieng: 'cuoi' }),
};
const hai = (n, f) => { f(0, -1); f(1, 1); };
const LAM = {
  vay: (n, t) => n.tayTo(1, 0, 2.55 + Math.sin(t * 11) * .3), chi: (n, t) => { n.tayTo(1, -1.4 + Math.sin(t * 5) * .05, .5); n.than.rotation.x += .05; }, len: (n, t) => { n.tayTo(1, -2.5 + Math.sin(t * 5) * .06, .1); n.nhin(.05, -.32); }, gio: (n, t) => hai(n, i => n.tayTo(i, 0, 2.65 + Math.sin(t * 6 + i) * .08)),
  omdau: (n, t) => { hai(n, (i, s) => n.chi(i, s * .74, 1.75, .1)); n.nhin(Math.sin(t * 5) * .12, .1); }, chemieng: n => { n.chi(1, .1, 1.12, .75); n.nhin(-.08, .04); }, khoanh: n => { n.chi(0, .35, .55, .62); n.chi(1, -.35, .42, .7); }, chongnanh: n => hai(n, (i, s) => n.tayTo(i, .25, .62)),
  nghe: n => n.chi(1, .5, 1.72, .16), xem: n => { n.tayTo(1, -1.15, -.25); n.nhin(-.08, .26); }, votay: (n, t) => hai(n, (i, s) => n.chi(i, s * (.12 + Math.abs(Math.sin(t * 10)) * .3), .95, 1)), gat: (n, t) => n.nhin(0, Math.sin(t * 8) * .16 + .06), lac: (n, t) => n.nhin(Math.sin(t * 8) * .35), cui: (n, t) => { n.nhin(0, .32); },
  nghi: (n, t) => { n.chi(1, .1, 1.2, .55); n.nhin(.16, -.08, .06); }, dua: (n, t) => { n.tayTo(1, -1.35 + Math.sin(t * 2.4) * .06, -.12); n.than.rotation.x += .06; }, om: (n, t) => hai(n, (i, s) => n.chi(i, s * .2, .9, 1)), run: n => { hai(n, (i, s) => n.chi(i, s * .25, 1.0, .7)); }, lau: (n, t) => n.chi(1, .16 + Math.sin(t * 6) * .05, 1.62, .5),
  day: n => hai(n, i => n.tayTo(i, -1.5)), nhay: (n, t) => { n.position.y += Math.abs(Math.sin(t * 6.5)) * .55; hai(n, i => n.tayTo(i, 0, 2.5 + Math.sin(t * 13) * .2)); }, guc: (n, t) => { n.than.rotation.x = .62 + Math.sin(t * 1.6) * .02; n.nhin(.35, .5, .12); hai(n, (i, s) => n.chi(i, s * .35, .35, 1)); }, quy: n => { n.position.y -= .72; n.chan.forEach(c => { c.rotation.x = 1.45; }); },
};
const VAN = { di: 1.6, chay: 3.6, lui: -1.35, roi: -1.6 };
function doiChat(n, f) { n.traverse(m => { if (!m.isMesh) return; const d = x => { if (x.polygonOffsetFactor === -3) { f(x, 1); return x; } const y = x.clone(); f(y, 0); return y; }; m.material = Array.isArray(m.material) ? m.material.map(d) : d(m.material); }); }

/** One person inside one shot. p: parsed line; vt: place {x, z, h}. Returns a function of the shot time. */
const quang = w => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: giu('quang', () => anh(ve(256, 256, g => { const l = g.createRadialGradient(128, 128, 10, 128, 128, 126); l.addColorStop(0, 'rgba(255,214,110,.95)'); l.addColorStop(.45, 'rgba(255,184,60,.45)'); l.addColorStop(1, 'rgba(255,170,40,0)'); g.fillStyle = l; g.fillRect(0, 0, 256, 256); }))), transparent: true, depthWrite: false })); return w.them(s); }; // glow behind a person, so their own colours stay
function dien(w, o, p, vt, seed = 0) {
  const n = w.them(nguoi(o)), nhieu = p.dam && p.chu?.[0].includes('/') ? p.chu[0].split('/').map(x => x.trim()).filter(Boolean) : null; if (nhieu) p = { ...p, chu: [nhieu[seed % nhieu.length]] }; const H = p.hieu, C = p.cu, S0 = o.co || 1; let ghe, bien, mo = [], sang = [], hao;
  if (H.includes('xam')) doiChat(n, (m, mat) => { if (!mat) { m.map = null; m.color.set('#9a9aa2'); } }); if (H.includes('sang')) { doiChat(n, (m, mat) => { if (!mat && m.emissive) { m.emissive.set('#ffb52e'); sang.push(m); } }); hao = quang(w); } if (H.includes('mo')) doiChat(n, m => { m.transparent = true; mo.push(m); });
  if (C.includes('guc')) w.them(hop(2.1, .12, 1.1, chat('#b07a45', 'van', 1, .5), vt.x, 1.12, vt.z + 1.02, .03), ...[-.9, .9].map(a => hop(.12, 1.1, .9, chat('#8a5a34', 'van', 1, .5), vt.x + a, .55, vt.z + 1.02, .02)));
  if (C.includes('ngoi') || C.includes('guc')) ghe = w.them(tru(.5, .56, .82, chat('#b07a45', 'van', 1, .5), vt.x, .41, vt.z - .1));
  if (p.chu) { bien = nhanDau(p.chu[0] === '?' ? String(1 + (rng(seed * 77 + 5)() * 98 | 0)) : p.chu[0], p.mauChu || undefined); if (p.dam) bien.scale.setScalar(.8); w.them(bien); }
  let vat; if (p.cam) { vat = doVat(p.cam); vat.scale.multiplyScalar(/cửa|door/.test(p.cam) ? .55 : .95); cam(n, vat, 1, 0, -.68, .16); } else if (C.includes('nghe') || (C.includes('xem') && !p.cam)) { vat = doVat('điện thoại'); cam(n, vat, 1, 0, -.6, .2); }
  const cao = 2.9 + (o.mu === 'chop' ? .72 : o.mu ? .42 : { bui: .58, roi: .5 }[o.toc] ?? .32); if (C.includes('nam')) w.them(hop(3.5, .5, 1.5, chat('#ffffff'), 0, .25, vt.z, .1), hop(3.7, .3, 1.7, chat('#a5703c', 'van', 2, .5), 0, .12, vt.z, .04));
  const di = C.find(k => VAN[k]), v = di ? VAN[di] : 0, da = v ? 0 : vt.lui || 0, vao = C.includes('vao') && !da, ben = vt.x < 0 ? -1 : 1, nga = C.includes('nga'), nam = C.includes('nam'), im = H.includes('dung') || H.includes('xam'), run = C.includes('run') || p.mat === 'so', bo = [n, n.than, n.sw, ...n.tay, ...n.chan], ds = bo.map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion() }));
  // The whole pose at one moment. C_ = gestures to use: an empty list gives the resting pose.
  const tinh = (t, gio, D, u, C_) => {
    const T = im ? 0 : t, g = im ? 0 : gio + seed * 1.3, k = H.includes('nho') ? kep(1 - t * 1.6, .34, 1) : H.includes('lon') ? kep(1 + t * 1.2, 1, 1.75) : 1, S = Math.sin; n.scale.setScalar(S0 * k);
    let x = vt.x, z = vt.z, h = vt.h + (C.includes('quay') ? PI : 0), y = 0; n.di(0, 0).tho(g); n.than.rotation.set(S(g * .8) * .012, S(g * .7) * .035, S(g * 1.1) * .016); n.than.position.set(S(g * 1.1) * .018, 1.16, 0); n.nhin(S(g * .9) * .08, S(g * 1.3) * .03, -S(g * 1.1) * .02); n.chan.forEach(c => { c.rotation.x = 0; }); hai(n, (i, s) => n.tayTo(i, S(g * 1.6 + i * 2) * .06, .06 + S(g * 1.3) * .015));
    if (v) { z += v * T + (v > 0 ? -v * D * .45 : 0); if (di === 'roi') { h = PI; } n.di((di === 'lui' ? -1 : 1) * t * (di === 'chay' ? 11.5 : 6.5) + seed, di === 'chay' ? .95 : .52); n.than.rotation.x = di === 'chay' ? .15 : .03; n.than.rotation.y = S(t * (di === 'chay' ? 11.5 : 6.5) + seed) * .09; if (di === 'chay') n.position.y = 0; }
    if (vao) { const q = kep(t / Math.min(.95, D * .5)); x = vt.x + ben * 4.2 * (1 - em(q)); if (q < 1) { h = lung(-ben * PI / 2, vt.h, em((q - .75) * 4)); n.di(t * 9.5, .8 * (1 - em((q - .7) * 3.3))); } }
    if (H.includes('bay')) { y += (1.15 + (p.nuoc || 0)) * nay((t + (p.dangBay ? 1 : 0)) / .7) + S(g * 2) * .14; if (!v) n.chan.forEach((c, i) => { c.rotation.x = .28 + S(g * 2.6 + i * 2.4) * .3; }); n.than.rotation.z += S(g * 1.5) * .05; } n.dat(x, z, h, y); n.rotation.z = n.rotation.x = 0; if (di === 'chay') n.position.y += Math.abs(S(t * 11.5 + seed)) * .1;
    if (p.noi && !v) { const s = S(g * 3.6), s2 = S(g * 1.9 + 1); n.tayTo(0, -.6 - s * .17, .16 + s2 * .06); n.tayTo(1, -.2 + s2 * .14, .1); n.nhin(S(g * 1.7) * .12, s * .06, s2 * .05); n.than.rotation.x += .03 + s * .02; } if (p.mat === 'mung' && !C_.length) { n.position.y += Math.abs(S(t * 7)) * .16; hai(n, (i, s) => n.tayTo(i, -.25, .35 + Math.abs(S(t * 7)) * .35)); } if (p.mat === 'soc') { n.position.y += Math.max(0, .26 * S(kep(t / .32) * PI)); n.than.rotation.x -= .05; if (!C_.length && !v && !vat) hai(n, i => n.tayTo(i, -.25, .5)); } if (p.mat === 'gian' && !v) n.than.rotation.x += .06; if (p.mat === 'buon' || p.mat === 'khoc') { n.than.rotation.x += .05; n.sw.rotation.x += .1; }
    for (const c of C_) LAM[c]?.(n, T, u); if (vat) { if (!C.some(c => ['nghe', 'xem', 'len', 'gio', 'dua', 'om', 'vay', 'chi'].includes(c))) n.tayTo(1, -1.05 + S(g * 2) * .06, -.22); }
    if (ghe) { n.position.y -= .34; n.chan.forEach(c => { c.rotation.x = -1.45; }); } if (nga || nam) { const q = nam ? 1 : em(t / .4); n.rotation.z = PI / 2 * q; n.position.y = (.3 * S0 + (nam ? .5 : 0)) * q; n.position.x = nam ? 1.45 * S0 : x + 1.3 * q; }
    return [k, y];
  };
  const giuYen = v || C.some(c => ['ngoi', 'quy', 'guc', 'nam', 'nga', 'vao', 'nhay'].includes(c)), LOC = im ? [[0, 1]] : [[0, .34], [.035, .28], [.07, .22], [.105, .16]];
  return ({ t: t0, u, D, noi: tieng, gio }) => {
    const t = t0 + da, g = im ? 0 : gio + seed * 1.3;
    // Smooth motion: the drawn pose is a weighted mean of the last tenth of a second, so nothing starts or stops dead.
    ds.forEach(x => { x.p.set(0, 0, 0); x.q.set(0, 0, 0, 0); }); let k, y; const cong = (w, tu = 0) => bo.forEach((b, i) => { if (i < tu) return; const q = ds[i].q, r = b.quaternion, s = q.x * r.x + q.y * r.y + q.z * r.z + q.w * r.w < 0 ? -w : w; ds[i].p.addScaledVector(b.position, w); q.set(q.x + r.x * s, q.y + r.y * s, q.z + r.z * s, q.w + r.w * s); });
    for (const [d, w] of LOC) { const r = tinh(Math.max(0, t - d), gio - d, D, u, C); if (!d) [k, y] = r; cong(w); }
    const e = t / .5, w0 = giuYen || e >= 1 || im ? 1 : 1 - Math.exp(-6.5 * e) * Math.cos(7.2 * e) * (1 - e); // a gesture swings in with a small overshoot
    if (w0 !== 1) { ds.slice(1).forEach(x => { x.p.multiplyScalar(w0); x.q.set(x.q.x * w0, x.q.y * w0, x.q.z * w0, x.q.w * w0); }); tinh(t, gio, D, u, []); cong(1 - w0, 1); }
    bo.forEach((b, i) => { b.position.copy(ds[i].p); b.quaternion.copy(ds[i].q).normalize(); }); if (run && !im) n.position.x += Math.sin(g * 46) * .014;
    if (vat) { const a = n.tay[1].rotation.x; vat.rotation.set(C.some(c => ['vay', 'gio'].includes(c)) ? PI : -a, 0, 0); }
    const f = MAT[p.mat || '']?.(im ? 0 : t) || {}, c = (g + seed) % 2.9, m = Math.floor(g / 1.6), q = em((g / 1.6 - m) * 9), lac = i => (Math.sin(i * 91.7 + seed * 13) * 43758.5 % 1) * .45; // blink, and eyes that jump between spots
    n.mat({ ...f, ...(im || f.nhin ? {} : { nhin: [lac(m - 1) + (lac(m) - lac(m - 1)) * q, lac(m + 50) * .3] }), ...(c < .2 && !['soc', 'so'].includes(p.mat) && !im ? { mi: 1 - Math.abs(c / .1 - 1) } : {}), noi: p.noi ? tieng : 0 });
    if (mo.length) { const a = 1 - .84 * em(t / Math.min(1.2, D * .6)); mo.forEach(m => { m.opacity = a; }); } sang.forEach(m => { m.emissiveIntensity = .07 + Math.sin(g * 5) * .03; }); if (hao) { hao.position.set(n.position.x, n.position.y + 1.75 * S0 * k, n.position.z - .9); hao.scale.setScalar((5 + Math.sin(g * 5) * .25) * S0 * k); }
    if (bien) { if (p.chu.length > 1) { const q = Math.min(p.chu.length - 1, u * p.chu.length | 0); bien.chu(p.chu[q]); } bien.position.set(n.position.x - (nam ? 2.3 * S0 : 0), (nga || nam ? 2.1 : cao * S0 * k + y + .3) + Math.sin(g * 2.4) * .05, n.position.z + .1); bien.huong(w.cam); }
  };
}

// ---------------------------------------------------------------- shots
const CHO = { 1: [[0, 0]], 2: [[-.98, 0], [.98, 0]], 3: [[-1.75, 0], [0, -.5], [1.75, 0]] }, XA = { 1: 6.6, 2: 9.4, 3: 12.6 };
const NHANH = true;
const gocRieng = (m, cx, cy, cz, d, mu) => m === 'cao' && mu ? [[cx + .5, cy + d * .5, cz + d * .92], [cx, cy - .3, cz], [cx - .1, cy + d * .44, cz + d * .8], [cx, cy - .2, cz]] : m === 'cao' ? [[cx + .6, cy + d * .95, cz + d * .62], [cx, cy - .7, cz], [cx - .2, cy + d * 1.02, cz + d * .5], [cx, cy - .7, cz]] : m === 'thap' ? [[cx + d * .22, .35, cz + d * .82], [cx, cy + .55, cz], [cx + d * .12, .4, cz + d * .72], [cx, cy + .7, cz]] : m === 'xa' ? [[cx + 2.4, cy + 3.4, cz + d * 1.5], [cx, cy + 1, cz], [cx + .6, cy + 2.4, cz + d * 1.3], [cx, cy + .9, cz]] : [[cx + .25, cy + .15, cz + d * .72], [cx, cy + .1, cz], [cx + .1, cy + .12, cz + d * .6], [cx, cy + .1, cz]];
const goc = (k, cx, cy, cz, d) => { const a = (g, r, y) => [cx + Math.sin(g) * r, y, cz + Math.cos(g) * r], n = [cx, cy, cz]; return [[a(.12, d, cy + .35), n, a(.04, d * .86, cy + .2), n], [a(-.32, d, cy + .5), n, a(-.22, d * .92, cy + .3), n], [a(.1, d, .75), [cx, cy + .12, cz], a(-.08, d * .92, .95), [cx, cy + .12, cz]], [a(.32, d, cy + .5), n, a(.22, d * .92, cy + .3), n], [a(-.28, d, cy + .3), n, a(.2, d * .96, cy + .3), n], [a(.18, d * 1.04, cy + 2), n, a(.08, d * .92, cy + 1.2), n]][k % 6]; };

export function phim(script, tuy = {}) {
  const kb = docKichBan(script), en = kb.ngon === 'en', V = {}, giong = {}, dung_ = new Set(), G = GIONG[kb.ngon];
  Object.entries(kb.vai).forEach(([ten, ta], i) => { const q = taNguoi(ten, ta, i); V[ten] = q.o; if (q.nv) { giong[ten] = q.nv.giong[kb.ngon]; dung_.add(giong[ten]); return; } const ds = ten === kb.keBoi && q.loai === 'trai' ? G.nam : ten === kb.keBoi && q.loai === 'gai' ? G.nu : G[q.loai]; giong[ten] = ds.find(x => !dung_.has(x)) || ds[0]; dung_.add(giong[ten]); }); if (tuy.giong_ke) giong[kb.keBoi] = tuy.giong_ke;
  let dem = 0, truoc = null, socTruoc = false; const doan = [];
  if (kb.doan[0]?.may === 'xa') kb.doan[0].may = null; // the opening line has to show the rule, never from far away
  kb.doan.forEach((d, i) => {
    let { nguoi: ng, dam, vat } = d; const doiCanh = truoc?.noi !== d.noi, hu = (d.co || []).map(x => ({ ...x, loai: loaiHieuUng(x.ten) })).filter(x => x.loai || (kb.bao.push('Chưa có hiệu ứng: ' + x.ten), 0)), gachTo = hu.some(x => x.loai === 'gach' && x.co.some(y => /khổng lồ|giant|huge/.test(y)));
    if (!ng.length && !dam && !vat) ng = !doiCanh && truoc?.ng.length ? truoc.ng.map(p => ({ ...p, cu: [], noi: false, hieu: p.hieu.filter(x => x !== 'mo') })) : [{ ai: kb.keBoi, mat: 'cuoi', cu: [], hieu: [], chu: null, cam: '', noi: false }];
    const ngap = hu.find(x => x.loai === 'ngap' && !x.co.some(y => /rút|drain/.test(y)) && x.co.some(y => /gối|knee|ngực|chest/.test(y))); if (ngap) ng = ng.map(p => ({ ...p, nuoc: /ngực|chest/.test(ngap.co.join()) ? .8 : .3, cu: p.cu.filter(c => !(/ngực|chest/.test(ngap.co.join()) ? ['nga', 'nam', 'ngoi', 'quy'] : ['nga', 'nam']).includes(c)) })); // nobody lies down under the water
    ng = ng.slice(0, 3).map(p => p.hieu.includes('bay') && !doiCanh && truoc?.ng.some(q => q.ai === p.ai && q.hieu.includes('bay')) ? { ...p, dangBay: 1 } : p); const thu = truoc && !doiCanh ? truoc.cho : {}; ng.sort((a, b) => (thu[a.ai] ?? 9) - (thu[b.ai] ?? 9)); const ch = CHO[ng.length] || [], noiChuyen = ng.some(p => p.noi) && ng.length > 1, coNam = ng.some(p => p.cu.includes('nam')), cho = {}, ds = ng.map((p, k) => { cho[p.ai] = k; const [x, z] = ch[k]; if (p.cu.includes('nam')) return { p, x: 0, z: .7, h: 0, o: V[p.ai] }; return { p, x: coNam ? x * .75 : x, z: coNam ? -.75 : z, h: ng.length > 1 ? -Math.sign(x) * (noiChuyen ? .55 : .25) : 0, o: V[p.ai] }; });
    const n = d.loi.split(/\s+/).length, soc = ng.some(p => p.mat === 'soc'), canh = [], dai = n / (en ? 3.2 : 4.9), thay = ds.filter(x => !x.p.cu.some(k => ['guc', 'quay', 'nam', 'roi'].includes(k))), chinh = gachTo ? null : thay.find(x => x.p.noi) || thay.find(x => x.p.ai === d.nguoi[0]?.ai) || thay[0] || null, v = ds.map(x => x.p.cu.find(k => VAN[k])).find(Boolean);
    const dat_ = (gan, phan, cu) => {
      const x = gan ? [gan] : ds, coH = Math.max(.6, ...x.map(q => (q.o.co || 1) * (q.p.hieu.includes('lon') ? 1.5 : 1))), coChu = x.some(q => q.p.chu), nam = x.some(q => q.p.cu.some(k => k === 'nam' || k === 'nga')), bay = x.some(q => q.p.hieu.includes('bay')) ? x.every(q => q.p.hieu.includes('bay')) ? 1.05 + (x[0].p.nuoc || 0) : .6 + (x[0].p.nuoc || 0) * .5 : 0; const cg = hu.some(q => q.loai === 'gach') && !gachTo; let D_ = gan ? cg ? 6.4 : 4.7 : XA[ds.length] || 13, cy = (gan ? 2.2 : 1.95) * coH + bay + (coChu ? gan ? .42 : .3 : 0), cx = gan ? gan.x : 0; if (cg && gan) cy -= .55; if (cg && !gan) cy -= .15; if (coChu) D_ *= 1.1; if (coH > 1.2) D_ *= 1.25; else if (coH < .85 && !gan) D_ *= .9; if (dam && !gan) { D_ = Math.max(D_, 11.5); cy = Math.max(cy, 2); } if (nam) { cy = ds.length > 1 && !gan ? 1.7 : 1.3; D_ = Math.max(D_, 9); cx = 0; }
      if (gachTo && !gan) { D_ = Math.max(D_, 13.5); cy = Math.max(cy, 3.1); }
      const k = dem++, tua = !i && !cu; if (tua && kb.khung.length) { cy += .62; D_ *= 1.1; } let may = d.may && !(d.may === 'can' && !gan) && !(d.may === 'cao' && gan?.p.cu.includes('cui')) ? gocRieng(d.may, cx, cy, gan ? gan.z : 0, D_, x.some(q => q.o.mu || (gan && q.p.mat === 'khoc'))) : goc(gan && soc ? 0 : k, cx, cy, gan ? gan.z : 0, D_); if (gan && soc) may = [may[0], may[1], [cx, cy + .1, D_ * (coChu ? .86 : .74) + gan.z], may[3]];
      const troi_ = d.noi.troi === 'dem' && noi(d.noi.ten, { en, dem: true, bien: d.noi.bien }).trong ? 'demnha' : d.noi.troi, am = [], amb = d.noi.roi === 'mua' ? 'mua' : null;
      if (!cu) { if (!i) am.push([0, 'vut', 1]); else if (doiCanh) am.push([0, 'vut_nhe', 1]); if (soc && !socTruoc) am.push([.05, 'dau', .8]); if (ds.some(q => q.p.cu.includes('vao'))) am.push([.1, 'buoc', 1], [.45, 'buoc', 1]); if (ds.some(q => q.p.cu.includes('nhay') || q.p.hieu.includes('sang'))) am.push([.1, 'ting', .8]); if (ds.some(q => q.p.hieu.includes('mo') || q.p.hieu.includes('nho'))) am.push([.1, 'vut_nhe', 1.2]); if (ds.some(q => q.p.cu.includes('nga'))) am.push([.32, 'dau', 1]); if ([...ds.map(q => q.p), dam].some(p => p?.chu)) am.push([.12, 'bup', .8]); }
      if (v && v !== 'roi') for (let t = .1, q = 0; q < 7; q++, t += v === 'chay' ? .273 : .483) am.push([t, 'buoc', .8]);
      canh.push({ phan, tam: [cx, 0, -1], rong: dam || D_ > 11 ? 13 : 8.5, fov: d.may === 'thap' || d.may === 'xa' ? 50 : 40, quet: !cu && i && doiCanh ? 1 : 0, troi: troi_, may, amb: amb || (d.noi.troi === 'dem' ? 'dem' : noi(d.noi.ten, { en, dem: false, bien: d.noi.bien }).amb), am, noiBoi: true, tieuDe: !i && kb.khung.length ? kb.khung.map((s, q) => [s.toUpperCase(), q ? '#ffd23f' : '#ffffff']) : undefined,
        rung: gan && soc ? t => .035 * Math.exp(-t * 7) : undefined, dung: w => dungCanh(w, d, ds, dam, { v, cx, cz: gan ? gan.z : 0, en, hu, gan, chinh, lui: cu ? dai * .5 : 0 }) });
      if (!cu) hu.filter(x => x.loai === 'gach').forEach((x, q) => { if (x.co.some(y => /sẵn|already|lying/.test(y))) return; const r = x.co.some(y => /rỗng|hollow/.test(y)), t = .28 + q * .3; am.push(/đống|pile/.test(x.ten) ? [.4, 'dau', 1] : [t + (r ? .9 : /khổng lồ|giant|huge/.test(x.co.join()) ? .83 : .51), r ? 'bup' : 'dau', r ? 1 : 1.1]); }); if (!cu && hu.some(x => x.loai === 'phun')) am.push([0, 'nuoc', 1.6]);
    };
    if (vat) canh.push(hinhVat(vat, i, kb));
    if (ds.length || dam) {
      const dong = v || dam || vat; if (vat) { if (dai > 2.6) dat_(null, 1.1, 1); }
      else if (d.ket && ds.length > 1 && !dong) { dat_(chinh, 1); dat_(null, 1.2, 1); } // the closing line ends on everybody
      else if (dai > 4.4 && !dong) { dat_(null, 1.1); dat_(chinh, 1, 1); dat_(gachTo ? null : thay.find(x => x !== chinh) || null, 1, 1); } else if (dai > (NHANH ? 2.3 : 3) || (soc && ds.length > 1)) { if (dam && ds.length) { dat_(null, 1); dat_(v ? null : chinh, 1, 1); } else if (v) { dat_(null, 1); dat_(null, 1, 1); } else { const dau = i % 3 === 1 && !doiCanh; dat_(dau ? chinh : null, 1); dat_(dau ? null : chinh, 1, 1); } } else dat_(ds.length === 1 && !gachTo && !dam && !doiCanh && i % 2 && !v ? chinh : null, 1);
    }
    doan.push({ loi: d.loi, ai: d.ai || kb.keBoi, nghi: d.ket ? .35 : /…|\.\.\.$/.test(d.loi) ? .4 : .08, canh }); truoc = { noi: d.noi, ng, cho }; socTruoc = soc;
  });
  const nhac = ['tuoi_sang', 'nhe_nhang', 'tram_lang'].includes(kb.nhac) ? kb.nhac : 'tuoi_sang';
  return { ten: kb.ten || (en ? 'Untitled' : 'Chưa đặt tên'), ngon: kb.ngon, nhac, duoi: .7, giong, doan, bao: kb.bao, bai: kb.bai };
}

function dungCanh(w, d, ds, dam, { v, cx, cz, en, hu = [], gan, chinh, lui }) {
  const n = noi(d.noi.ten, { en, dem: d.noi.troi === 'dem', bien: d.noi.bien }); w.them(n.vat); const f = ds.map((x, i) => dien(w, x.o, x.p, { ...x, lui }, i + 1)), roi = d.noi.roi && !n.trong ? troiRoi(w, d.noi.roi) : null;
  if (dam) { const mot = !ds.length, cho = mot ? [[-2.3, 0], [0, .3], [2.3, 0], [-1.3, -1.9], [1.3, -1.9], [-3.4, -2.2], [3.4, -2.2], [0, -3.4]] : [[-2.6, -2.1], [2.6, -2.1], [-1.2, -3.1], [1.3, -3.1], [-3.7, -3.4], [3.7, -3.4], [0, -4.4], [-2.3, -5]]; cho.slice(0, n.trong ? 6 : 8).forEach(([x, z], i) => { if (n.trong && z < -2.4) z = -1.7 - i * .1; f.push(dien(w, DAN[(i * 3 + 1) % 8], { ...dam, cu: dam.cu.filter(k => k !== 'vao'), noi: false }, { x, z, lui, h: mot ? -x * .06 : -x * .12 }, i * 3 + 7)); }); }
  const cho = gan || chinh || ds[0], hieu = hu.length ? datHieuUng(w, hu, { x: cho?.x || 0, z: cho?.z || 0, lui, gan: !!gan, soNguoi: ds.length, dam: !!dam, tuong: /đê|đập|levee|dam\b/i.test(d.noi.ten) }) : null, van = v ? VAN[v] : 0, g0 = cam_ => cam_;
  return s => { f.forEach(q => q(s)); roi?.(s.gio); hieu?.(s); if (van && v !== 'roi') { const z = van * s.t + (van > 0 ? -van * s.D * .45 : 0); w.cam.position.z += z; w.cam.updateMatrixWorld(); } g0(0); };
}
function hinhVat(vat, i, kb) {
  return { phan: 1, tam: [0, 1, 0], rong: 6, fov: 38, troi: 'ngay', amb: 'im', may: [[.5, 2.5, 8.4], [0, 2.2, 0], [0, 2.4, 7], [0, 2.2, 0]], am: [[0, 'vut_nhe', 1], [.12, 'ting', .9]], tieuDe: !i && kb.khung.length ? kb.khung.map((s, q) => [s.toUpperCase(), q ? '#ffd23f' : '#ffffff']) : undefined, dung: w => {
    w.them(nenRo(i % 2 ? ['#3f9fe0', '#66b8ee'] : undefined)); const g = doVat(vat.ten, vat.chu), b = new THREE.Box3().setFromObject(g), c = b.getSize(new THREE.Vector3()), k = 2.5 / Math.max(c.x, c.y, .4), nh = new THREE.Group(); g.position.sub(b.getCenter(new THREE.Vector3())); nh.add(g); w.them(nh);
    const chu = vat.chu ? w.them(nhanDau(vat.chu.toUpperCase().slice(0, 22))) : null; return ({ t, gio }) => { nh.position.set(0, 2.5 + Math.sin(gio * 2.2) * .07, 0); nh.scale.setScalar(k * nay(t / .35)); nh.rotation.set(.1, Math.sin(gio * 1.3) * .45, 0); if (chu) { chu.position.set(0, .72, 1); chu.scale.setScalar(Math.min(1.15, 2.25 / chu.rong) * nay((t - .1) / .3) || .001); chu.huong(w.cam); } };
  } };
}
