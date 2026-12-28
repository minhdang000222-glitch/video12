// Block people in the classic six-piece shape: cylinder head, square body, one straight block per arm and leg.
// Clothes and faces are drawn on the surfaces with thin lines; only hair, hats, moustaches and bags are solid.
// Feet at y=0, facing +z, about 3 units tall. One block unit D = .58: body 2D x 2D x D, arm and leg D x 2D x D.
import { THREE, kep, nay, rng, nhom, luoi, hop, tru, cau, non, quay, co, chat, kim, ve, anh, sang, hat, giu, HOA, vong } from './the_gioi.js';
import { RoundedBoxGeometry } from './three/jsm/geometries/RoundedBoxGeometry.js';
const D = .58, H = D * 2, RD = .35, CD = .68, PI = Math.PI, NET = '#1d181b';   // RD, CD: head radius and height
const NGA = '#f9e7c6';                                                        // ivory skin

// ---------------------------------------------------------------- faces
// mat: thuong to cuoi lim gian so nham | mieng: cuoi ngang buon o ha lech nghien suyt | nhin [x,y] | may (brow tilt) | noi 0..1 (talking)
const FW = 1024, FH = 728;
function matVe(o) {
  return ve(FW, FH, g => {
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = NET; const [nx, ny] = o.nhin || [0, 0], M = o.mat || 'thuong', to = M === 'to' || M === 'so', X = 176, Y = 330;
    const net = (w, f) => { g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
    for (const s of [-1, 1]) {
      const x = 512 + s * X;
      if (M === 'cuoi') net(17, () => { g.arc(x, Y + 34, 66, PI * 1.14, PI * 1.86); });
      else if (M === 'nham') net(17, () => { g.moveTo(x - 58, Y + 6); g.quadraticCurveTo(x, Y + 30, x + 58, Y + 6); });
      else {
        const r = to ? 96 : 80; g.save(); g.beginPath(); g.arc(x, Y, r, 0, 7); g.fillStyle = '#fffdf6'; g.fill(); g.clip();
        const px = x + nx * r * .42, py = Y + ny * r * .42; g.fillStyle = NET; g.beginPath(); g.arc(px, py, to ? 22 : 34, 0, 7); g.fill(); if (!to) { g.fillStyle = '#fff'; g.beginPath(); g.arc(px + 11, py - 13, 10, 0, 7); g.fill(); }
        if (to) net(7, () => g.arc(px, py, 44, 0, 7));
        if (M === 'lim' || M === 'gian') { const k = M === 'gian' ? s * 34 : 0, h = Y - (M === 'lim' ? 6 : 26); g.fillStyle = o.da; g.beginPath(); g.moveTo(x - 130, h - k); g.lineTo(x + 130, h + k); g.lineTo(x + 130, Y - 150); g.lineTo(x - 130, Y - 150); g.fill(); net(17, () => { g.moveTo(x - 130, h - k); g.lineTo(x + 130, h + k); }); }
        g.restore(); if (M === 'lim' || M === 'gian') { const a = M === 'gian' ? .32 * s : .07; net(14, () => g.arc(x, Y, r, -(M === 'gian' && s < 0 ? -.1 : .07) + (s > 0 ? a : 0), PI + (s < 0 ? a : 0) + .07)); } else net(15, () => g.arc(x, Y, r, 0, 7));
      }
      const b = o.may ?? 0, by = Y - (to ? 146 : 126) - (o.nhuong || 0) * (s > 0 ? 26 : 0); g.strokeStyle = o.mayMau || NET; net(o.gia ? 19 : 14, () => { g.moveTo(x - s * 58, by + b * 34); g.quadraticCurveTo(x, by - 14, x + s * 58, by - b * 26); }); g.strokeStyle = NET;
      if (o.kinh) { net(13, () => g.arc(x, Y, 124, 0, 7)); net(11, () => { g.moveTo(x + s * 124, Y - 14); g.lineTo(x + s * 330, Y - 40); }); }
      if (o.nhan) net(8, () => { g.moveTo(x + s * 92, Y + 118); g.quadraticCurveTo(x + s * 112, Y + 160, x + s * 96, Y + 200); });
    }
    if (o.kinh) net(12, () => { g.moveTo(512 - X + 124, Y - 8); g.quadraticCurveTo(512, Y - 34, 512 + X - 124, Y - 8); });
    const n = o.noi || 0, m = o.mieng || 'cuoi', y = o.ria ? 600 : 552, mo = (rx, ry) => { g.fillStyle = '#3a0f14'; g.beginPath(); g.ellipse(512, y, rx, ry, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#d8434a'; g.beginPath(); g.ellipse(512, y + ry * .75, rx * .8, ry * .6, 0, 0, 7); g.fill(); g.restore(); net(12, () => g.ellipse(512, y, rx, ry, 0, 0, 7)); };
    const ha = (rx, ry) => { const p = () => { g.moveTo(512 - rx, y - 20); g.quadraticCurveTo(512, y - 2, 512 + rx, y - 20); g.quadraticCurveTo(512 + rx * .8, y + ry, 512, y + ry); g.quadraticCurveTo(512 - rx * .8, y + ry, 512 - rx, y - 20); }; g.fillStyle = '#3a0f14'; g.beginPath(); p(); g.fill(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(512 - rx, y - 24, rx * 2, 30); g.fillStyle = '#d8434a'; g.beginPath(); g.ellipse(512, y + ry, rx * .7, ry * .5, 0, 0, 7); g.fill(); g.restore(); net(12, p); };
    if (n > .15) mo(40 + n * 22, 12 + n * 48);
    else if (m === 'cuoi') net(14, () => { g.moveTo(436, y - 14); g.quadraticCurveTo(512, y + 44, 588, y - 14); });
    else if (m === 'ha') ha(104, 88);
    else if (m === 'o') mo(42, 54);
    else if (m === 'suyt') mo(18, 18);
    else if (m === 'buon') net(14, () => { g.moveTo(446, y + 22); g.quadraticCurveTo(512, y - 30, 578, y + 22); });
    else if (m === 'lech') net(14, () => { g.moveTo(444, y + 10); g.quadraticCurveTo(530, y + 30, 592, y - 30); });
    else if (m === 'nghien') net(14, () => { g.moveTo(424, y); for (let i = 1; i <= 8; i++) g.lineTo(424 + i * 22, y + (i % 2 ? -16 : 16)); });
    else net(14, () => { g.moveTo(462, y); g.lineTo(562, y); });
    if (o.hoi) { g.fillStyle = '#8fd0f2'; const p = () => { g.moveTo(884, 190); g.quadraticCurveTo(944, 300, 884, 316); g.quadraticCurveTo(824, 300, 884, 190); }; g.beginPath(); p(); g.fill(); g.strokeStyle = '#3a86b8'; net(8, p); }
  });
}
const anhMat = o => giu('f|' + JSON.stringify(o), () => { const t = anh(matVe(o)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });

// ---------------------------------------------------------------- drawn clothes
const nen = (g, w, h, mau, hoa) => { if (hoa && hoa !== 'vai') { const p = g.createPattern(giu(`c|${hoa}|${mau}`, () => HOA[hoa](mau)), 'repeat'); g.save(); g.scale(.62, .62); g.fillStyle = p; g.fillRect(0, 0, w / .62, h / .62); g.restore(); } else { g.fillStyle = mau; g.fillRect(0, 0, w, h); } hat(g, w, h, 500, .06); };
const nep = (g, ds, k = .3) => { g.strokeStyle = `rgba(0,0,0,${k})`; g.lineCap = 'round'; g.lineWidth = 5; for (const [a, b, c, d, e, f] of ds) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); } };
const to = (g, mau, ...p) => { g.fillStyle = mau; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const duong = (g, mau, w, ...p) => { g.strokeStyle = mau; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const nut = (g, x, y, r, m) => { g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function veThan(o, mat) { // mat: 0 front, 1 side, 2 back
  return ve(512, 512, (g, w, h) => {
    const toi = sang(o.ao, .72), nhat = sang(o.ao, 1.28); nen(g, w, h, o.ao, o.aoHoa);
    if (mat === 0) {
      if (o.khoac) { g.fillStyle = o.khoac; g.fillRect(176, 0, 160, h); to(g, nhat, [120, 0], [176, 0], [206, 150], [176, 230]); to(g, nhat, [392, 0], [336, 0], [306, 150], [336, 230]); duong(g, 'rgba(0,0,0,.45)', 5, [176, 0], [176, h]); duong(g, 'rgba(0,0,0,.45)', 5, [336, 0], [336, h]); for (const x of [58, 372]) { g.fillStyle = toi; g.fillRect(x, 330, 84, 80); } }
      else if (o.ao_mua) { to(g, nhat, [130, 0], [256, 0], [256, 210], [176, 120]); to(g, nhat, [382, 0], [256, 0], [256, 210], [336, 120]); to(g, o.da, [206, 0], [306, 0], [256, 74]); duong(g, 'rgba(0,0,0,.5)', 5, [130, 0], [176, 120], [256, 210], [336, 120], [382, 0]); duong(g, 'rgba(0,0,0,.45)', 5, [256, 210], [256, h]); for (const y of [260, 340]) nut(g, 292, y, 14, '#3a2c18'); g.fillStyle = '#4a3820'; g.fillRect(0, 410, w, 46); g.fillStyle = '#e8c050'; g.fillRect(216, 402, 80, 62); g.fillStyle = '#4a3820'; g.fillRect(232, 418, 48, 30); }
      else { to(g, '#fffaf0', [168, 0], [344, 0], [256, 104]); to(g, o.da, [206, 0], [306, 0], [256, 60]); duong(g, 'rgba(0,0,0,.35)', 4, [168, 0], [256, 104], [344, 0]); }
      if (o.mu_ao) { g.fillStyle = toi; g.beginPath(); g.moveTo(150, 330); g.lineTo(362, 330); g.lineTo(410, 440); g.lineTo(102, 440); g.fill(); duong(g, 'rgba(0,0,0,.4)', 5, [102, 440], [150, 330], [362, 330], [410, 440]); duong(g, '#fffaf0', 8, [222, 76], [218, 190]); duong(g, '#fffaf0', 8, [290, 76], [294, 190]); }
      if (o.tap_de) { g.fillStyle = o.tap_de; g.fillRect(118, 190, 276, h - 190); g.fillRect(140, 0, 30, 200); g.fillRect(342, 0, 30, 200); duong(g, 'rgba(0,0,0,.3)', 5, [118, h], [118, 190], [394, 190], [394, h]); g.fillStyle = sang(o.tap_de, .9); g.fillRect(186, 330, 140, 96); duong(g, 'rgba(0,0,0,.3)', 4, [186, 330], [186, 426], [326, 426], [326, 330], [186, 330]); }
      if (o.giap) { g.fillStyle = o.giap; g.fillRect(0, 400, w, 54); to(g, o.giap, [40, 0], [100, 0], [440, 400], [380, 400]); nut(g, 256, 427, 30, '#e8c050'); }
    }
    if (mat === 2 && o.ao_mua) { g.fillStyle = '#4a3820'; g.fillRect(0, 410, w, 46); }
    if (mat === 1 && o.ao_mua) { g.fillStyle = '#4a3820'; g.fillRect(0, 410, w, 46); }
    if (!o.tap_de || mat) nep(g, [[24, 250, 70, 276, 120, 262], [488, 280, 440, 306, 396, 290]], .22);
    if (!o.ao_mua) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, h - 18, w, 18); }
  });
}
const veTay = o => ve(256, 512, (g, w, h) => {
  nen(g, w, h, o.ao, o.aoHoa); nep(g, [[20, 190, 120, 226, 236, 196], [30, 236, 130, 270, 226, 244], [16, 282, 120, 312, 240, 288]], .3);
  if (o.tayNgan) { g.fillStyle = o.da; g.fillRect(0, 236, w, h); g.fillStyle = sang(o.ao, .7); g.fillRect(0, 214, w, 24); }
  else { g.fillStyle = o.da; g.fillRect(0, 446, w, h); g.fillStyle = '#fffaf0'; g.fillRect(0, 424, w, 24); g.fillStyle = sang(o.ao, .55); g.fillRect(0, 396, w, 28); }
});
const veChan = (o, truoc) => ve(256, 512, (g, w, h) => {
  nen(g, w, h, o.quan); nep(g, [[24, 226, 110, 256, 200, 232], [60, 268, 140, 290, 236, 262], [20, 402, 120, 424, 220, 404]], .3);
  if (o.vay) { g.fillStyle = o.da; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, w, 270); g.clip(); nen(g, w, h, o.vayMau || o.ao, o.vayMau ? null : o.aoHoa); nep(g, [[60, 90, 56, 180, 62, 262], [130, 60, 136, 170, 128, 262], [200, 90, 206, 180, 198, 262]], .25); g.restore(); g.fillStyle = sang(o.vayMau || o.ao, .65); g.fillRect(0, 252, w, 18); if (truoc && o.tap_de) { g.fillStyle = o.tap_de; g.fillRect(truoc < 0 ? 60 : 0, 0, 196, 190); } g.fillStyle = '#fff'; g.fillRect(0, 400, w, 60); }
  if (o.ao_mua) { g.save(); g.beginPath(); g.rect(0, 0, w, 330); g.clip(); nen(g, w, h, o.ao); g.restore(); nep(g, [[70, 40, 60, 180, 72, 320], [180, 60, 190, 190, 178, 320]], .24); g.fillStyle = sang(o.ao, .62); g.fillRect(0, 312, w, 18); }
  g.fillStyle = o.giay; g.fillRect(0, 446, w, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 442, w, 6);
});
const tham = (k, f) => giu('ao|' + k, () => new THREE.MeshStandardMaterial({ map: anh(f()), roughness: .8, metalness: 0 }));
const khoi = (w, h, d, ms) => luoi(giu(`kh|${w}|${h}|${d}`, () => new RoundedBoxGeometry(w, h, d, 3, .022)), ms);   // ms: +x -x +y -y +z -z

// ---------------------------------------------------------------- hair (head centre at 0, top at .34)
const soi = m => giu('soi|' + m, () => new THREE.MeshStandardMaterial({ roughness: .5, map: anh(ve(512, 512, (g, w, h) => { // dark hair with thin bright strands
  const r = rng(31), nenToc = sang(m, .3); g.fillStyle = nenToc; g.fillRect(0, 0, w, h); for (let i = 0; i < 190; i++) { const x = r() * w, d = 1.5 + r() * 4; g.strokeStyle = sang(m, r() < .55 ? 1.5 + r() * .5 : .9); g.globalAlpha = .55 + r() * .4; g.lineWidth = d; const y = r() * h * .5 - 90, l = 180 + r() * 420, q = 12 + r() * 16; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + q, y + l * .3, x - q, y + l * .7, x + r() * 10, y + l); g.stroke(); } g.globalAlpha = 1; }), 1, 1) }));
const chop = t => hop(.93, .33, .93, t, 0, .3, -.02, .14), gay = (t, h = .5) => hop(.84, h, .2, t, 0, .36 - h / 2, -.35, .08);
const gai = (t, x, y, z, r, h, rx, rz, det = .55) => quay(co(non(r, h, t, x, y, z, 6), 1, 1, det), rx, 0, rz);
const TOC = {
  roi: t => { const g = nhom(chop(t), gay(t), hop(.15, .46, .24, t, .41, .14, .02, .06), hop(.12, .26, .3, t, -.42, .14, -.08, .05)); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; g.add(gai(t, Math.sin(a) * .26, .5, Math.cos(a) * .24 - .02, .1, .38, Math.cos(a) * .85, -Math.sin(a) * .85, 1)); } for (let i = 0; i < 4; i++) g.add(gai(t, -.06 + i * .07, .5, -.08 + (i % 2) * .16, .1, .36, (i % 2 - .5) * .5, (1.5 - i) * .3, 1)); [[-.31, .26, .3], [-.05, .24, .1], [.04, .3, -.12], [.31, .24, -.3]].forEach(([x, h, z]) => { const l = gai(t, x, .22 - h / 2 + .04, .42, .062, h, PI, z); l.castShadow = false; g.add(l); }); return g; },
  bui: t => nhom(chop(t), gay(t, .62), hop(.13, .56, .3, t, -.42, .06, .02, .06), hop(.13, .56, .3, t, .42, .06, .02, .06), cau(.25, t, 0, .62, -.12), quay(hop(.4, .15, .1, t, -.2, .2, .43, .045), 0, 0, .42), quay(hop(.4, .15, .1, t, .2, .2, .43, .045), 0, 0, -.42)),
  hai: t => { const d = chat('#ff5d73'); return nhom(chop(t), gay(t, .4), co(cau(.21, t, -.6, .2, -.02), .85, 1.25, 1), co(cau(.21, t, .6, .2, -.02), .85, 1.25, 1), cau(.08, d, -.47, .32, -.02), cau(.08, d, .47, .32, -.02), hop(.78, .1, .08, t, 0, .2, .43, .035)); },
  dai: t => { const g = nhom(chop(t), gay(t, 1.0), hop(.14, .92, .34, t, -.42, -.1, -.02, .06), hop(.14, .92, .34, t, .42, -.1, -.02, .06), quay(hop(.56, .16, .1, t, -.12, .2, .43, .045), 0, 0, .22)); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; g.add(co(cau(.17, t, Math.sin(a) * .34, .4, Math.cos(a) * .32 - .02), 1, .75, 1)); } return g; },
  ngan: t => nhom(chop(t), gay(t, .4), hop(.1, .24, .34, t, -.43, .16, -.06, .04), hop(.1, .24, .34, t, .43, .16, -.06, .04)),
  hoi: t => nhom(tru(.4, .4, .2, t, 0, .25, -.03, 36), hop(.8, .36, .16, t, 0, .1, -.36, .07), hop(.09, .32, .3, t, -.385, .08, -.06, .04), hop(.09, .32, .3, t, .385, .08, -.06, .04)),
};
// ---------------------------------------------------------------- hats
const MU = {
  guong: m => { // cap with two motorbike mirrors
    const v = chat(m, null, 1, 1, { roughness: .6 }), k = kim('#c9ced6'), g = nhom(co(cau(.48, v, 0, .3, -.02), 1, .66, 1), tru(.485, .485, .07, chat(sang(m, .7)), 0, .31, -.02, 36), hop(.6, .06, .4, chat(sang(m, .7)), 0, .31, .5, .03), cau(.05, v, 0, .62, -.02)); g.guong = [];
    for (const s of [-1, 1]) { const c = tru(.022, .022, .54, k, s * .6, .53, .1); quay(c, 0, 0, -s * .75); const l = nhom(co(cau(.2, chat('#20242c'), 0, 0, 0), 1, .78, .32), co(cau(.17, chat('#bfe2f5', null, 1, 1, { metalness: .9, roughness: .08, emissive: '#5f8ea8', emissiveIntensity: .35 }), 0, 0, .035), 1, .78, .26)); l.position.set(s * .8, .74, .1); g.add(c, l); g.guong.push(l); }
    return g; },
  chop: m => { const v = chat(m, null, 1, 1, { roughness: .55 }); return nhom(tru(.35, .44, .4, v, 0, .53, -.02, 36), tru(.6, .6, .045, v, 0, .35, -.02, 40), tru(.445, .455, .1, chat('#c03a30'), 0, .39, -.02, 36)); },
  non: () => nhom(non(.86, .46, giu('la', () => new THREE.MeshStandardMaterial({ color: '#e2c58a', roughness: .85, flatShading: true })), 0, .5, 0, 14)),
  sat: () => { const k = kim('#8d949e'); return nhom(co(cau(.47, k, 0, .32, -.02), 1, .8, 1), tru(.54, .57, .06, k, 0, .31, -.02, 36), non(.06, .24, chat('#c03a30'), 0, .78, -.02)); },
  ket: m => { const v = chat(m, null, 1, 1, { roughness: .6 }); return nhom(co(cau(.47, v, 0, .3, -.02), 1, .62, 1), hop(.58, .06, .36, chat(sang(m, .7)), 0, .31, .5, .03)); },
};
function ria(mau) { // two thick strokes curling up at the ends, bent around the head
  const m = chat(mau, null, 1, 1, { roughness: .6 }), R = RD + .035, g = nhom();
  for (const s of [-1, 1]) {
    const q = [[.0, -.085], [.07, -.062], [.14, -.085], [.205, -.1], [.25, -.075], [.262, -.03]].map(([x, y]) => new THREE.Vector3(s * x, y, Math.sqrt(R * R - x * x)));
    const c = new THREE.CatmullRomCurve3(q); g.add(luoi(giu('ria' + s, () => new THREE.TubeGeometry(c, 28, .03, 10)), m), co(cau(.055, m, s * .085, -.082, Math.sqrt(R * R - .007)), 1.5, .85, .8), cau(.03, m, q[5].x, q[5].y, q[5].z));
  }
  return g;
}
const dauGeo = () => giu('dauTron', () => { const b = .1, p = [[0, -CD / 2]]; for (let i = 0; i <= 8; i++) { const a = -PI / 2 + i / 8 * PI / 2; p.push([RD - b + Math.cos(a) * b, -CD / 2 + b + Math.sin(a) * b]); } for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; p.push([RD - b + Math.cos(a) * b, CD / 2 - b + Math.sin(a) * b]); } p.push([0, CD / 2]); return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 48); });

// ---------------------------------------------------------------- the person
export function nguoi(o) {
  o = { da: NGA, toc: 'ngan', tocMau: '#8a4a28', ao: '#e8743a', quan: '#34507a', giay: '#f4f1ea', co: 1, ...o };
  const da = chat(o.da, null, 1, 1, { roughness: .6 }), K = JSON.stringify(o), aoTron = chat(o.ao, null, 1, 1, { roughness: .8 }), giay = chat(o.giay);
  const G = new THREE.Group(), than = new THREE.Group(), dau = new THREE.Group(), sw = new THREE.Group(), tay = [], chan = [], canh = [];
  const tTay = tham('t' + K, () => veTay(o)), tBen = tham('b' + K, () => veThan(o, 1)), tC = tham('c' + K, () => veChan(o, 0));
  for (const s of [-1, 1]) {
    const tr = o.tap_de ? tham('c' + s + K, () => veChan(o, s)) : tC, c = nhom(khoi(D - .006, H, D - .006, [tC, tC, chat(o.vay ? o.vayMau || o.ao : o.ao_mua ? o.ao : o.quan), giay, tr, tC])); c.children[0].position.y = -H / 2; c.position.set(s * D / 2, H, 0); chan.push(c); G.add(c);
    const v = new THREE.Group(), k = new THREE.Group(), b = khoi(D, H, D, [tTay, tTay, aoTron, da, tTay, tTay]); b.position.y = -D / 2; k.position.y = -.44; v.add(b, k); v.position.set(s * (D * 1.5 + .008), H - D / 2, 0); tay.push(v); canh.push(k); than.add(v);
  }
  const b = khoi(H, H, D, [tBen, tBen, aoTron, aoTron, tham('f' + K, () => veThan(o, 0)), tham('s' + K, () => veThan(o, 2))]); b.position.y = H / 2; than.add(b); than.position.y = H;
  if (o.khan) { const k = chat(o.khan, null, 1, 1, { roughness: .8 }); than.add(quay(co(vong(.36, .1, k, 0, H + .03, 0), 1, 1, 1), PI / 2, 0, 0), hop(.2, .5, .07, k, .2, .9, .31, .03)); }
  if (o.cap) than.add(hop(.8, .86, .3, chat(o.cap), 0, .62, -.45, .06), hop(.56, .36, .1, chat(sang(o.cap, .75)), 0, .44, -.63, .04));
  dau.position.y = H; than.add(dau); sw.position.y = CD / 2; dau.add(sw); sw.add(luoi(dauGeo(), da));
  const mm = new THREE.MeshStandardMaterial({ transparent: true, roughness: .75, polygonOffset: true, polygonOffsetFactor: -3 }), mp = new THREE.Mesh(giu('tamMat', () => new THREE.CylinderGeometry(RD + .002, RD + .002, .5, 40, 1, true, -1, 2)), mm); mp.receiveShadow = true; sw.add(mp);
  if (o.toc) sw.add(TOC[o.mu ? 'hoi' : o.toc](soi(o.tocMau))); let mu = null; if (o.mu) { mu = MU[o.mu](o.muMau || '#2f6fb0'); sw.add(mu); }
  if (o.ria) sw.add(ria(o.ria)); if (o.rau) sw.add(quay(co(non(.17, .4, soi(o.rau), 0, -.42, .3, 8), 1, 1, .5), PI, 0, 0));
  G.add(than); G.scale.setScalar(o.co); G.o = o; Object.assign(G, { than, dau, sw, tay, canh, chan, mu, vai: o.vai });
  const goc = { da: o.da, gia: o.gia, mayMau: o.mayMau, nhan: o.nhan, kinh: o.kinh, ria: !!o.ria };
  G.mat = f => { mm.map = anhMat({ ...goc, ...f, noi: f.noi ? Math.round(kep(f.noi) * 3) / 3 : 0 }); if (!mm.co) { mm.needsUpdate = true; mm.co = 1; } return G; };
  G.dat = (x, z, h = 0, y = 0) => { G.position.set(x, y, z); G.rotation.y = h; return G; };
  // legs and arms for a step cycle; p = phase in radians, k = size
  G.di = (p, k = 1) => { const s = Math.sin(p); chan[0].rotation.x = s * .75 * k; chan[1].rotation.x = -s * .75 * k; tay[0].rotation.set(-s * .85 * k, 0, 0); tay[1].rotation.set(s * .85 * k, 0, 0); than.position.y = H + Math.abs(Math.cos(p)) * .06 * k; than.rotation.z = Math.sin(p) * .03 * k; sw.rotation.z = -Math.sin(p) * .04 * k; return G; };
  // i: 0 = its right hand (screen left), 1 = left hand. Arms have no elbow: k (an old elbow angle) only lifts the arm a little more
  G.tayTo = (i, x, z = 0, k = 0, y = 0) => { tay[i].rotation.set(x + k * .35, y, (i ? 1 : -1) * z); return G; };
  const xuong = new THREE.Vector3(0, -1, 0), h_ = new THREE.Vector3();
  G.chi = (i, x, y, z, k = 1) => { h_.set(x, y, z).sub(tay[i].position).normalize(); tay[i].quaternion.setFromUnitVectors(xuong, h_); if (k < 1) tay[i].quaternion.slerp(new THREE.Quaternion(), 1 - k); return G; };   // point a hand at a spot given in body coordinates
  G.nhin = (y, x = 0, z = 0) => { sw.rotation.set(x, y, z); return G; };
  G.tho = t => { than.scale.y = 1 + Math.sin(t * 2.6) * .008; return G; };
  return G.mat({});
}
