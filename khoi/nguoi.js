// Block people in the classic six-piece shape: cylinder head, square body, one straight block per arm and leg.
// Clothes and faces are drawn on the surfaces with thin lines; only hair, hats, moustaches and bags are solid.
// Feet at y=0, facing +z, about 3 units tall. One block unit D = .58: body 2D x 2D x D, arm and leg D x 2D x D.
import { THREE, kep, nay, rng, nhom, luoi, hop, tru, cau, non, quay, co, chat, kim, ve, anh, sang, hat, giu, HOA, vong } from './the_gioi.js';
import { RoundedBoxGeometry } from './three/jsm/geometries/RoundedBoxGeometry.js';
const D = .58, H = D * 2, RD = .35, CD = .68, PI = Math.PI, NET = '#1d181b';   // RD, CD: head radius and height
const NGA = '#fcd9b4';                                                        // ivory skin

// ---------------------------------------------------------------- faces
// mat: thuong to cuoi lim gian so nham buon | mieng: cuoi ngang buon o ha lech nghien suyt | nhin [x,y] | may (brow tilt) | mi 0..1 (blink) | noi 0..1 (talking)
const FW = 1024, FH = 728;
function matVe(o) {
  return ve(FW, FH, g => {
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = NET; const [nx, ny] = o.nhin || [0, 0], M = o.mat || 'thuong', to = M === 'to' || M === 'so', X = 178, Y = 326;
    const net = (w, f) => { g.lineWidth = w; g.beginPath(); f(); g.stroke(); }, k = o.bang ? 1.2 : o.kinh ? 1.04 : 1.14, rx = (to ? 98 : 84) * k, ry = (to ? 112 : 98) * k;
    if (!o.gia) for (const s of [-1, 1]) { const x = 512 + s * 268, y = Y + 138, l = g.createRadialGradient(x, y, 4, x, y, 84); l.addColorStop(0, 'rgba(255,112,88,.34)'); l.addColorStop(1, 'rgba(255,112,88,0)'); g.fillStyle = l; g.fillRect(x - 90, y - 90, 180, 180); }
    for (const s of [-1, 1]) {
      const x = 512 + s * X, mi = Math.max(o.mi || 0, { lim: .4, gian: .3, buon: .16 }[M] || 0), xien = { gian: -s * 40, buon: s * 26, lim: -s * 4 }[M] || 0;
      if (M === 'cuoi') net(20, () => { g.moveTo(x - 72, Y + 28); g.quadraticCurveTo(x, Y - 74, x + 72, Y + 28); });
      else if (M === 'nham' || mi > .9) { net(19, () => { g.moveTo(x - 74, Y + 8); g.quadraticCurveTo(x, Y + 54, x + 74, Y + 8); }); net(9, () => { g.moveTo(x + s * 66, Y + 18); g.lineTo(x + s * 88, Y + 34); }); }
      else {
        const my = q => Y - ry * 1.04 + 2 * ry * mi + (q - x) / rx * xien, duoiMi = () => { g.moveTo(x - 200, my(x - 200)); g.lineTo(x + 200, my(x + 200)); g.lineTo(x + 200, Y + 260); g.lineTo(x - 200, Y + 260); g.closePath(); };
        g.save(); g.beginPath(); duoiMi(); g.clip();
        g.save(); g.beginPath(); g.ellipse(x, Y, rx, ry, 0, 0, 7); g.clip(); const tr = g.createLinearGradient(0, my(x), 0, my(x) + ry); tr.addColorStop(0, '#c3bccb'); tr.addColorStop(.32, '#fbf9fb'); tr.addColorStop(1, '#ffffff'); g.fillStyle = tr; g.fillRect(x - 200, Y - 200, 400, 400);
        const px = x + nx * rx * .42 - s * 5, py = Y + ny * ry * .4 + 5, a = to ? 33 : 50, b = to ? 37 : 59, c = o.mauMat || '#6b3d20', l = g.createLinearGradient(0, py - b, 0, py + b); l.addColorStop(0, sang(c, .42)); l.addColorStop(.55, c); l.addColorStop(1, sang(c, 1.75));
        g.fillStyle = l; g.beginPath(); g.ellipse(px, py, a, b, 0, 0, 7); g.fill(); g.strokeStyle = '#140d10'; net(7, () => g.ellipse(px, py, a, b, 0, 0, 7)); g.fillStyle = '#120b0e'; g.beginPath(); g.ellipse(px, py - 2, a * .54, b * .56, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(px + a * .34, py - b * .4, a * .33, b * .29, 0, 0, 7); g.fill(); g.globalAlpha = .8; g.beginPath(); g.ellipse(px - a * .36, py + b * .46, a * .17, b * .13, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.restore();
        g.strokeStyle = NET; net(9, () => g.ellipse(x, Y, rx, ry, 0, 0, 7)); g.restore();
        if (mi < .1) net(19, () => g.ellipse(x, Y + 3, rx, ry, 0, PI * 1.08, PI * 1.92)); else { const h = q => { const w = 1 - ((Y - my(x)) / ry) ** 2; return Math.sqrt(Math.max(.05, w)) * rx * q; }; net(20, () => { g.moveTo(x - h(1.02), my(x - h(1.02))); g.quadraticCurveTo(x, my(x) - 9, x + h(1.02), my(x + h(1.02))); }); g.globalAlpha = .3; net(7, () => g.ellipse(x, Y - 6, rx, ry, 0, PI * 1.16, PI * 1.84)); g.globalAlpha = 1; }
        if (o.long_mi) for (const [q, d] of [[-.36, 30], [-.12, 32]]) { const cx = x + s * rx * Math.cos(q), cy = Y + ry * Math.sin(q) - 14 + (mi > .1 ? 2 * ry * mi * .5 : 0); net(11, () => { g.moveTo(cx, cy); g.quadraticCurveTo(cx + s * d * .6, cy - 4, cx + s * d, cy - 20); }); }
      }
      const b = o.may ?? 0, by = Y - (to ? 166 : 142) * k - (o.nhuong || 0) * (s > 0 ? 30 : 0) + (M === 'gian' ? 26 : 0), t = M === 'gian' ? 1.1 : b; g.fillStyle = o.mayMau || NET; g.beginPath(); // brow: thick at the nose, thin outside
      const x0 = x - s * 66, x1 = x + s * 74, y0 = by + t * 34, y1 = by - t * 18 + 8; g.moveTo(x0, y0 - 12); g.quadraticCurveTo(x + s * 10, (y0 + y1) / 2 - 36, x1, y1); g.quadraticCurveTo(x + s * 6, (y0 + y1) / 2 - 8, x0, y0 + 12); g.quadraticCurveTo(x0 - s * 12, y0, x0, y0 - 12); g.fill(); if (o.gia) { g.strokeStyle = o.mayMau || NET; net(9, () => { g.moveTo(x0, y0); g.quadraticCurveTo(x + s * 8, (y0 + y1) / 2 - 24, x1, y1); }); } g.strokeStyle = NET;
      if (o.kinh) { g.fillStyle = 'rgba(190,225,255,.12)'; g.beginPath(); g.arc(x, Y, 126, 0, 7); g.fill(); g.strokeStyle = '#2b2024'; net(13, () => g.arc(x, Y, 126, 0, 7)); net(11, () => { g.moveTo(x + s * 126, Y - 14); g.lineTo(x + s * 330, Y - 40); }); g.strokeStyle = 'rgba(255,255,255,.5)'; net(8, () => g.arc(x, Y, 110, PI * 1.12, PI * 1.32)); g.strokeStyle = NET; }
      if (o.nhan) { g.globalAlpha = .55; net(7, () => { g.moveTo(x + s * 92, Y + 122); g.quadraticCurveTo(x + s * 112, Y + 160, x + s * 96, Y + 200); }); net(6, () => { g.moveTo(x + s * 128, Y + 40); g.lineTo(x + s * 158, Y + 30); }); g.globalAlpha = 1; }
    }
    g.fillStyle = 'rgba(190,96,62,.42)'; if (!o.bang) { g.beginPath(); g.ellipse(512, Y + 112, 17, 8, 0, 0, PI); g.fill(); } // a hint of a nose
    if (o.tan_nhang) { g.fillStyle = 'rgba(176,104,62,.6)'; for (const s of [-1, 1]) for (const [x, y] of [[190, 134], [228, 150], [208, 172]]) { g.beginPath(); g.arc(512 + s * x, Y + y, 8, 0, 7); g.fill(); } }
    if (o.bang) { g.save(); g.translate(512, Y + 122); g.rotate(-.16); g.fillStyle = 'rgba(120,50,30,.25)'; g.beginPath(); g.roundRect(-88, -20, 180, 62, 30); g.fill(); g.fillStyle = o.bang; g.beginPath(); g.roundRect(-92, -31, 184, 62, 30); g.fill(); g.fillStyle = 'rgba(255,240,220,.66)'; g.fillRect(-34, -31, 68, 62); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.roundRect(-84, -26, 168, 16, 8); g.fill(); g.strokeStyle = 'rgba(120,40,24,.8)'; net(6, () => g.roundRect(-92, -31, 184, 62, 30)); g.fillStyle = 'rgba(90,30,20,.5)'; for (const x of [-68, -52, 52, 68]) for (const y of [-11, 11]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } g.restore(); g.strokeStyle = NET; }
    if (o.kinh) { g.strokeStyle = '#2b2024'; net(12, () => { g.moveTo(512 - X + 124, Y - 8); g.quadraticCurveTo(512, Y - 34, 512 + X - 124, Y - 8); }); g.strokeStyle = NET; }
    const n = o.noi || 0, m = o.mieng || 'cuoi', y = o.ria ? 604 : 562;
    const ho = (p, tren, duoi, rang) => { g.fillStyle = '#4a1119'; g.beginPath(); p(); g.fill(); g.save(); g.beginPath(); p(); g.clip(); g.fillStyle = '#ef6a6a'; g.beginPath(); g.ellipse(512, duoi + 6, 60, (duoi - tren) * .42, 0, 0, 7); g.fill(); if (rang) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(400, tren - 20, 224, 20 + Math.min(20, (duoi - tren) * .3), 10); g.fill(); } g.restore(); net(11, p); };
    const mo = (a, b, rang) => ho(() => { g.moveTo(512 - a, y); g.bezierCurveTo(512 - a, y - b * 1.25, 512 + a, y - b * 1.25, 512 + a, y); g.bezierCurveTo(512 + a, y + b * 1.35, 512 - a, y + b * 1.35, 512 - a, y); }, y - b * .94, y + b, rang), ha = (a, b) => ho(() => { g.moveTo(512 - a, y - 22); g.quadraticCurveTo(512, y - 2, 512 + a, y - 22); g.bezierCurveTo(512 + a * .92, y + b * .95, 512 - a * .92, y + b * .95, 512 - a, y - 22); }, y - 20, y + b * .72, 1);
    const vui = m === 'cuoi' || m === 'ha' || m === 'lech';
    if (n > .1) vui ? ha(62 + n * 30, 24 + n * 74) : mo(40 + n * 20, 10 + n * 40, n > .3);
    else if (m === 'cuoi') { net(15, () => { g.moveTo(430, y - 16); g.quadraticCurveTo(512, y + 46, 594, y - 16); }); net(9, () => { g.moveTo(420, y - 26); g.quadraticCurveTo(432, y - 20, 434, y - 8); g.moveTo(604, y - 26); g.quadraticCurveTo(592, y - 20, 590, y - 8); }); }
    else if (m === 'ha') ha(106, 104);
    else if (m === 'o') mo(44, 56);
    else if (m === 'suyt') mo(18, 18);
    else if (m === 'buon') { net(15, () => { g.moveTo(446, y + 24); g.quadraticCurveTo(512, y - 32, 578, y + 24); }); g.globalAlpha = .35; net(8, () => { g.moveTo(492, y + 42); g.quadraticCurveTo(512, y + 34, 532, y + 42); }); g.globalAlpha = 1; }
    else if (m === 'lech') { net(15, () => { g.moveTo(444, y + 10); g.quadraticCurveTo(534, y + 32, 596, y - 34); }); net(9, () => { g.moveTo(588, y - 46); g.quadraticCurveTo(604, y - 38, 606, y - 24); }); }
    else if (m === 'nghien') { const p = () => g.roundRect(428, y - 24, 168, 50, 22); g.fillStyle = '#fff'; g.beginPath(); p(); g.fill(); g.strokeStyle = 'rgba(40,24,30,.5)'; net(5, () => { g.moveTo(434, y + 1); g.lineTo(590, y + 1); for (const x of [470, 512, 554]) { g.moveTo(x, y - 20); g.lineTo(x, y + 22); } }); g.strokeStyle = NET; net(11, p); }
    else net(15, () => { g.moveTo(462, y); g.quadraticCurveTo(512, y + 5, 562, y); });
    if (o.hoi) { const giot = (x, y, k, a) => { const p = () => { g.moveTo(x, y); g.bezierCurveTo(x + 46 * k, y + 74 * k, x + 34 * k, y + 116 * k, x, y + 116 * k); g.bezierCurveTo(x - 34 * k, y + 116 * k, x - 46 * k, y + 74 * k, x, y); }; g.globalAlpha = a; g.fillStyle = '#9fdcff'; g.beginPath(); p(); g.fill(); g.strokeStyle = '#4a9ccc'; net(6, p); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 10 * k, y + 78 * k, 7 * k, 14 * k, .3, 0, 7); g.fill(); g.globalAlpha = 1; }; if (o.khoc) for (const s of [-1, 1]) { giot(512 + s * 190, Y + 62, 1, .95); giot(512 + s * 206, Y + 196, .7, .85); } else giot(884, 170, 1, 1); }
  });
}
const KHO = new Map(); // face pictures: the last 70 are kept, older ones are freed
const anhMat = o => { const k = JSON.stringify(o); let t = KHO.get(k); if (t) { KHO.delete(k); KHO.set(k, t); return t; } t = anh(matVe(o)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; KHO.set(k, t); if (KHO.size > 70) { const [c, x] = KHO.entries().next().value; x.dispose(); KHO.delete(c); } return t; };

// ---------------------------------------------------------------- drawn clothes: coordinates 512 wide, drawn at double size
const nen = (g, w, h, mau, hoa) => { if (hoa && hoa !== 'vai') { const p = g.createPattern(giu(`c|${hoa}|${mau}`, () => HOA[hoa](mau)), 'repeat'); g.save(); g.scale(.62, .62); g.fillStyle = p; g.fillRect(0, 0, w / .62, h / .62); g.restore(); } else { g.fillStyle = mau; g.fillRect(0, 0, w, h); } };
const veTo = (w, h, f) => ve(w * 2, h * 2, g => { g.scale(2, 2); f(g, w, h); });
// soft folds: a blurred dark line with a blurred light line under it
const nep = (g, ds, k = .3) => { g.save(); g.lineCap = 'round'; for (const [mau, w, dy, mo] of [[`rgba(0,0,0,${k * .85})`, 12, 0, 6], [`rgba(255,255,255,${k * .7})`, 9, 11, 6], [`rgba(0,0,0,${k * .5})`, 3, 0, 1.6]]) { g.filter = `blur(${mo * 2}px)`; g.strokeStyle = mau; g.lineWidth = w; for (const [a, b, c, d, e, f] of ds) { g.beginPath(); g.moveTo(a, b + dy); g.quadraticCurveTo(c, d + dy, e, f + dy); g.stroke(); } } g.restore(); };
const to = (g, mau, ...p) => { g.fillStyle = mau; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const duong = (g, mau, w, ...p) => { g.strokeStyle = mau; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const chi = (g, mau, ...p) => { g.save(); g.setLineDash([9, 6]); g.lineCap = 'round'; duong(g, mau, 2.6, ...p); g.restore(); };   // stitching
const nut = (g, x, y, r, m) => { g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const khuy = (g, x, y, r, m) => { nut(g, x + 1, y + 3, r + 1, 'rgba(0,0,0,.35)'); nut(g, x, y, r, m); nut(g, x - r * .25, y - r * .3, r * .5, 'rgba(255,255,255,.35)'); nut(g, x - r * .3, y, r * .16, 'rgba(0,0,0,.6)'); nut(g, x + r * .3, y, r * .16, 'rgba(0,0,0,.6)'); };
const tui = (g, x, y, w, h, m, nap) => { g.save(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 1, y + 5, w, h); g.restore(); g.fillStyle = m; g.beginPath(); g.roundRect(x, y, w, h, [3, 3, 11, 11]); g.fill(); duong(g, 'rgba(0,0,0,.35)', 2.5, [x, y], [x, y + h - 9], [x + 9, y + h], [x + w - 9, y + h], [x + w, y + h - 9], [x + w, y], [x, y]); chi(g, 'rgba(255,255,255,.42)', [x + 7, y + 8], [x + 7, y + h - 10], [x + 13, y + h - 7], [x + w - 13, y + h - 7], [x + w - 7, y + h - 10], [x + w - 7, y + 8]); if (nap) { g.fillStyle = sang(m, .9); g.beginPath(); g.roundRect(x - 3, y - 6, w + 6, 30, [3, 3, 9, 9]); g.fill(); duong(g, 'rgba(0,0,0,.4)', 2.5, [x - 3, y + 21], [x + w / 2, y + 27], [x + w + 3, y + 21]); khuy(g, x + w / 2, y + 14, 6, '#e8d9b8'); } };
const gan_ = (g, x, y, w, h, m) => { g.fillStyle = m; g.fillRect(x, y, w, h); for (let i = 0; i < w; i += 9) { g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x + i, y, 3, h); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + i + 4, y, 2.4, h); } g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(x, y - 3, w, 4); };   // ribbed cuff
const soPQ = (g, x, y, w) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + 44, w, 6); g.fillStyle = '#1d3a68'; g.fillRect(x, y - 7, w, 52); const l = g.createLinearGradient(0, y + 2, 0, y + 36); l.addColorStop(0, '#ffffff'); l.addColorStop(.5, '#dfe8ef'); l.addColorStop(1, '#b9c6d2'); g.fillStyle = l; g.fillRect(x, y + 2, w, 33); g.fillStyle = 'rgba(120,150,180,.28)'; for (let i = 0; i < w; i += 12) for (let j = 0; j < 3; j++) g.fillRect(x + i + (j % 2) * 6, y + 6 + j * 10, 6, 5); chi(g, 'rgba(255,255,255,.55)', [x, y - 3], [x + w, y - 3]); chi(g, 'rgba(255,255,255,.55)', [x, y + 41], [x + w, y + 41]); };   // reflective band
const bongVai = (g, w, h, k = 1) => { // cloth shading: weave, light from above, darker sides
  hat(g, w, h, 2600, .07); let l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, `rgba(255,248,230,${.16 * k})`); l.addColorStop(.35, 'rgba(255,255,255,0)'); l.addColorStop(1, `rgba(20,8,40,${.26 * k})`); g.fillStyle = l; g.fillRect(0, 0, w, h);
  l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, `rgba(20,8,40,${.24 * k})`); l.addColorStop(.16, 'rgba(20,8,40,0)'); l.addColorStop(.84, 'rgba(20,8,40,0)'); l.addColorStop(1, `rgba(20,8,40,${.24 * k})`); g.fillStyle = l; g.fillRect(0, 0, w, h);
};
function veThan(o, mat) { // mat: 0 front, 1 side, 2 back
  return veTo(512, 512, (g, w, h) => {
    const toi = sang(o.ao, .78), nhat = sang(o.ao, 1.2), vien = sang(o.ao, .55); nen(g, w, h, o.ao, o.aoHoa);
    if (mat === 0) {
      if (o.khoac) {
        g.fillStyle = o.khoac; g.fillRect(170, 0, 172, h); to(g, sang(o.khoac, .93), [170, 0], [256, 0], [214, 66]); to(g, sang(o.khoac, .93), [342, 0], [256, 0], [298, 66]); duong(g, 'rgba(0,0,0,.3)', 3, [170, 0], [214, 66], [256, 14], [298, 66], [342, 0]); duong(g, 'rgba(0,0,0,.18)', 3, [256, 60], [256, h]); for (const y of [120, 206, 292, 378]) khuy(g, 256, y, 8, '#fffdf6');
        for (const s of [-1, 1]) { const q = x => 256 + s * x; g.save(); g.filter = 'blur(8px)'; to(g, 'rgba(0,0,0,.4)', [q(82), 0], [q(66), h], [q(84), h], [q(98), 0]); g.restore(); to(g, o.ao, [q(256), 0], [q(88), 0], [q(80), h], [q(256), h]); to(g, nhat, [q(150), 0], [q(92), 0], [q(56), 168], [q(80), 236], [q(116), 150], [q(150), 150]); duong(g, 'rgba(0,0,0,.42)', 3.5, [q(150), 0], [q(150), 150], [q(116), 150], [q(80), 236], [q(56), 168], [q(92), 0]); chi(g, 'rgba(255,255,255,.35)', [q(88), 250], [q(88), h]); }
        tui(g, 40, 330, 104, 92, toi, 1); tui(g, 368, 330, 104, 92, toi, 1); khuy(g, 158, 290, 11, '#4a3222'); khuy(g, 158, 372, 11, '#4a3222');
      } else if (o.ao_mua) { to(g, nhat, [130, 0], [256, 0], [256, 210], [176, 120]); to(g, nhat, [382, 0], [256, 0], [256, 210], [336, 120]); to(g, o.da, [206, 0], [306, 0], [256, 74]); duong(g, 'rgba(0,0,0,.5)', 4, [130, 0], [176, 120], [256, 210], [336, 120], [382, 0]); duong(g, 'rgba(0,0,0,.45)', 4, [256, 210], [256, h]); for (const y of [260, 340]) khuy(g, 292, y, 14, '#3a2c18'); g.fillStyle = '#4a3820'; g.fillRect(0, 410, w, 46); g.fillStyle = '#e8c050'; g.fillRect(216, 402, 80, 62); g.fillStyle = '#4a3820'; g.fillRect(232, 418, 48, 30); }
      else if (o.dong_phuc) { to(g, '#fffaf0', [196, 0], [316, 0], [256, 66]); for (const s of [-1, 1]) { const q = x => 256 + s * x; to(g, '#1d3a68', [q(116), 0], [q(52), 0], [q(4), 74], [q(40), 104], [q(100), 44]); duong(g, 'rgba(0,0,0,.45)', 3, [q(116), 0], [q(100), 44], [q(40), 104], [q(4), 74], [q(52), 0]); chi(g, 'rgba(255,255,255,.5)', [q(106), 6], [q(92), 38], [q(42), 92]); } }
      else if (o.mu_ao) { to(g, '#fffaf0', [190, 0], [322, 0], [256, 70]); for (const s of [-1, 1]) { const q = x => 256 + s * x; g.fillStyle = nhat; g.beginPath(); g.moveTo(q(150), 0); g.quadraticCurveTo(q(120), 104, q(0), 118); g.lineTo(q(0), 74); g.quadraticCurveTo(q(66), 58, q(70), 0); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(q(150), 0); g.quadraticCurveTo(q(120), 104, q(0), 118); g.stroke(); duong(g, 'rgba(0,0,0,.25)', 9, [q(34), 98], [q(38), 208]); duong(g, '#fff6e6', 7, [q(34), 94], [q(38), 204]); g.fillStyle = '#d8c8a8'; g.fillRect(q(38) - 5, 198, 10, 18); } }
      else { const co2 = o.vay ? 78 : 88; g.fillStyle = o.da; g.beginPath(); g.ellipse(256, -6, co2 - 16, 58, 0, 0, 7); g.fill(); g.strokeStyle = sang(o.ao, .82); g.lineWidth = 15; g.beginPath(); g.ellipse(256, -6, co2 - 9, 64, 0, 0, 7); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(256, -6, co2, 72, 0, 0, 7); g.stroke(); if (!o.vay && !o.tap_de) { tui(g, 316, 168, 98, 100, nhat, 0); } if (o.vay && !o.tap_de) for (const y of [110, 170, 230]) khuy(g, 256, y, 9, '#fff6e6'); }
      if (o.mu_ao) { g.save(); g.filter = 'blur(6px)'; to(g, 'rgba(0,0,0,.28)', [150, 326], [362, 326], [412, 446], [100, 446]); g.restore(); to(g, toi, [150, 320], [362, 320], [410, 438], [102, 438]); duong(g, 'rgba(0,0,0,.4)', 3.5, [102, 438], [150, 320], [362, 320], [410, 438]); chi(g, 'rgba(255,255,255,.4)', [116, 430], [157, 328], [355, 328], [396, 430]); }
      if (o.tap_de) { g.save(); g.filter = 'blur(8px)'; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(116, 194, 282, h); g.restore(); g.fillStyle = o.tap_de; g.fillRect(118, 186, 276, h - 186); g.fillRect(138, 0, 34, 200); g.fillRect(340, 0, 34, 200); chi(g, 'rgba(160,110,60,.65)', [128, h], [128, 196], [384, 196], [384, h]); duong(g, 'rgba(0,0,0,.3)', 3, [118, h], [118, 186], [394, 186], [394, h]); khuy(g, 155, 206, 9, '#d98a3a'); khuy(g, 357, 206, 9, '#d98a3a'); tui(g, 182, 330, 148, 104, sang(o.tap_de, .95), 0); g.save(); g.translate(256, 262); for (let i = 0; i < 6; i++) { g.rotate(PI / 3); g.fillStyle = '#ef5a4a'; g.beginPath(); g.ellipse(0, -15, 9, 13, 0, 0, 7); g.fill(); } nut(g, 0, 0, 9, '#ffcf4a'); g.restore(); }
      if (o.giap) { g.fillStyle = o.giap; g.fillRect(0, 400, w, 54); to(g, o.giap, [40, 0], [100, 0], [440, 400], [380, 400]); nut(g, 256, 427, 30, '#e8c050'); }
    }
    if (mat && o.ao_mua) { g.fillStyle = '#4a3820'; g.fillRect(0, 410, w, 46); }
    if (mat === 2 && o.mu_ao) { g.fillStyle = nhat; g.beginPath(); g.ellipse(256, 0, 170, 180, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.stroke(); }
    if (!o.tap_de || mat) nep(g, [[18, 230, 80, 262, 138, 240], [494, 258, 430, 292, 372, 268], [40, 352, 120, 372, 170, 344], [476, 366, 410, 392, 350, 372], [30, 92, 60, 130, 64, 176], [482, 92, 452, 130, 448, 176]], .24);
    if (o.dong_phuc) {
      for (const y of [262, 392]) soPQ(g, 0, y, w);
      if (mat === 0) { duong(g, 'rgba(0,0,0,.45)', 9, [256, 78], [256, h]); g.save(); g.setLineDash([4, 4]); duong(g, '#c9d2dc', 5, [256, 80], [256, h]); g.restore(); g.fillStyle = '#e9edf2'; g.beginPath(); g.roundRect(247, 104, 18, 30, 5); g.fill(); duong(g, 'rgba(0,0,0,.4)', 2, [252, 126], [260, 126]); tui(g, 62, 140, 118, 100, o.ao, 1); khuy(g, 384, 190, 47, '#1d3a68'); nut(g, 384, 190, 38, '#7fd4ff'); g.fillStyle = '#1d3a68'; g.beginPath(); g.moveTo(384, 158); g.bezierCurveTo(416, 196, 408, 220, 384, 220); g.bezierCurveTo(360, 220, 352, 196, 384, 158); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(376, 202, 4, 9, .4, 0, 7); g.fill(); }
      if (mat === 2) { nut(g, 256, 160, 82, '#1d3a68'); nut(g, 256, 160, 68, '#7fd4ff'); g.fillStyle = '#1d3a68'; g.beginPath(); g.moveTo(256, 104); g.bezierCurveTo(312, 170, 298, 212, 256, 212); g.bezierCurveTo(214, 212, 200, 170, 256, 104); g.fill(); }
      g.fillStyle = '#262a38'; g.fillRect(0, 462, w, 50); chi(g, 'rgba(255,255,255,.35)', [0, 470], [w, 470]); if (mat === 0) { g.fillStyle = '#d9dee6'; g.beginPath(); g.roundRect(222, 460, 68, 50, 7); g.fill(); g.fillStyle = '#262a38'; g.beginPath(); g.roundRect(234, 472, 44, 27, 4); g.fill(); g.fillStyle = '#d9dee6'; g.fillRect(252, 470, 8, 30); }
    } else if (o.mu_ao) gan_(g, 0, 478, w, 34, toi); else if (!o.ao_mua && !o.tap_de) { duong(g, 'rgba(0,0,0,.28)', 2.6, [0, 484], [w, 484]); chi(g, 'rgba(255,255,255,.38)', [0, 491], [w, 491]); }
    if (o.vay && !o.dong_phuc && !o.tap_de) { g.fillStyle = vien; g.fillRect(0, 448, w, 40); chi(g, 'rgba(255,255,255,.4)', [0, 455], [w, 455]); if (mat === 0) { g.fillStyle = '#f0cf6a'; g.beginPath(); g.roundRect(228, 444, 56, 48, 8); g.fill(); g.fillStyle = vien; g.fillRect(241, 456, 30, 24); } }
    bongVai(g, w, h);
  });
}
const veTay = o => veTo(256, 512, (g, w, h) => {
  nen(g, w, h, o.ao, o.aoHoa); nep(g, [[-10, 182, 70, 226, 176, 196], [96, 246, 180, 268, 268, 226], [-10, 322, 60, 338, 132, 312], [226, 62, 176, 96, 170, 150]], .26); duong(g, 'rgba(0,0,0,.2)', 2.6, [0, 22], [w, 22]); chi(g, 'rgba(255,255,255,.35)', [0, 30], [w, 30]);
  if (o.tayNgan) { const l = g.createLinearGradient(0, 236, 0, 300); l.addColorStop(0, sang(o.da, .78)); l.addColorStop(1, o.da); g.fillStyle = l; g.fillRect(0, 236, w, h); g.fillStyle = sang(o.ao, .8); g.fillRect(0, 210, w, 28); chi(g, 'rgba(255,255,255,.45)', [0, 218], [w, 218]); }
  else { const l = g.createLinearGradient(0, 446, 0, 480); l.addColorStop(0, sang(o.da, .76)); l.addColorStop(1, o.da); g.fillStyle = l; g.fillRect(0, 446, w, h); if (o.mu_ao || o.dong_phuc) gan_(g, 0, o.dong_phuc ? 404 : 398, w, 50, o.dong_phuc ? '#1d3a68' : sang(o.ao, .78)); else if (o.khoac) { g.fillStyle = o.khoac; g.fillRect(0, 430, w, 24); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 426, w, 5); for (const x of [30, 52]) khuy(g, x, 400, 7, '#4a3222'); } else { g.fillStyle = sang(o.ao, .84); g.fillRect(0, 408, w, 46); duong(g, 'rgba(0,0,0,.35)', 3, [0, 408], [w, 408]); chi(g, 'rgba(255,255,255,.42)', [0, 416], [w, 416]); khuy(g, 34, 434, 7, '#fff6e6'); } }
  if (o.dong_phuc) { soPQ(g, 0, 262, w); }
  bongVai(g, w, o.tayNgan ? 236 : 452, .8);
});
const veChan = (o, truoc) => veTo(256, 512, (g, w, h) => {
  nen(g, w, h, o.quan); nep(g, [[-10, 214, 70, 250, 170, 226], [110, 268, 190, 282, 270, 246], [-10, 392, 90, 418, 200, 396], [60, 40, 130, 82, 250, 52]], .26); if (!o.vay) { duong(g, 'rgba(0,0,0,.3)', 3, [128, 0], [128, 440]); chi(g, 'rgba(255,214,150,.45)', [136, 0], [136, 440]); g.fillStyle = sang(o.quan, 1.22); g.fillRect(0, 414, w, 30); chi(g, 'rgba(255,255,255,.35)', [0, 421], [w, 421]); }
  if (o.vay) { const l = g.createLinearGradient(0, 270, 0, 330); l.addColorStop(0, sang(o.da, .74)); l.addColorStop(1, o.da); g.fillStyle = l; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, w, 270); g.clip(); nen(g, w, h, o.vayMau || o.ao, o.vayMau ? null : o.aoHoa); nep(g, [[52, 40, 48, 160, 56, 270], [104, 30, 110, 160, 102, 270], [156, 40, 152, 160, 160, 270], [210, 30, 216, 170, 206, 270]], .34); g.restore(); g.fillStyle = sang(o.vayMau || o.ao, .7); g.fillRect(0, 246, w, 24); chi(g, 'rgba(255,255,255,.5)', [0, 254], [w, 254]); if (truoc && o.tap_de) { g.fillStyle = o.tap_de; g.fillRect(truoc < 0 ? 60 : 0, 0, 196, 194); chi(g, 'rgba(160,110,60,.65)', [truoc < 0 ? 68 : 0, 186], [truoc < 0 ? w : 188, 186]); } gan_(g, 0, 396, w, 52, '#fbf7f0'); }
  if (o.ao_mua) { g.save(); g.beginPath(); g.rect(0, 0, w, 330); g.clip(); nen(g, w, h, o.ao); g.restore(); nep(g, [[70, 40, 60, 180, 72, 320], [180, 60, 190, 190, 178, 320]], .24); g.fillStyle = sang(o.ao, .62); g.fillRect(0, 312, w, 18); }
  if (o.dong_phuc) { soPQ(g, 0, 318, w); if (truoc) tui(g, truoc < 0 ? 30 : 120, 100, 104, 96, sang(o.quan, .97), 1); }
  bongVai(g, w, h, .85); g.fillStyle = o.giay; g.fillRect(0, 440, w, h);
});
const tham = (k, f) => giu('ao|' + k, () => new THREE.MeshStandardMaterial({ map: anh(f()), roughness: .82, metalness: 0 }));
const khoi = (w, h, d, ms) => luoi(giu(`kh|${w}|${h}|${d}`, () => new RoundedBoxGeometry(w, h, d, 4, .04)), ms);   // ms: +x -x +y -y +z -z
function giay_(o) { // a rounded shoe with a sole; boots for a crew uniform
  const m = chat(o.dong_phuc ? '#2a2d3a' : o.giay, null, 1, 1, { roughness: .5 }), de = chat(o.dong_phuc ? '#15161d' : '#cfc6b6', null, 1, 1, { roughness: .7 }), g = nhom(hop(D - .012, .24, D + .1, m, 0, -H + .15, .045, .075), hop(D + .006, .07, D + .13, de, 0, -H + .035, .045, .03));
  if (o.dong_phuc) g.add(hop(D + .004, .06, D + .004, chat('#ffd23f', null, 1, 1, { roughness: .5 }), 0, -H + .3, 0, .02)); else if (!o.vay) for (let i = 0; i < 3; i++) g.add(hop(.24, .022, .03, de, 0, -H + .25 - i * .035, .27 + i * .028, .01)); else g.add(hop(D - .1, .05, .06, m, 0, -H + .27, .24, .02));
  return g;
}

// ---------------------------------------------------------------- hair: many curved locks that narrow to a tip (head centre at 0, top at .34)
const soi = m => giu('soi|' + m, () => new THREE.MeshStandardMaterial({ roughness: .46, metalness: 0, side: THREE.DoubleSide, map: anh(ve(512, 512, (g, w, h) => { // top of the picture = root, bottom = tip
  const r = rng(31), l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, sang(m, .52)); l.addColorStop(.3, sang(m, .92)); l.addColorStop(.7, m); l.addColorStop(1, sang(m, 1.28)); g.fillStyle = l; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { const x = r() * w, d = .8 + r() * 2.6, q = 5 + r() * 9; g.strokeStyle = sang(m, r() < .5 ? 1.25 + r() * .5 : .5 + r() * .2); g.globalAlpha = .14 + r() * .24; g.lineWidth = d; g.beginPath(); g.moveTo(x, -5); g.bezierCurveTo(x + q, h * .3, x - q, h * .7, x + (r() - .5) * 8, h + 5); g.stroke(); } g.globalAlpha = 1;
  const b = g.createLinearGradient(0, h * .2, 0, h * .56); b.addColorStop(0, 'rgba(255,240,220,0)'); b.addColorStop(.5, 'rgba(255,240,220,.2)'); b.addColorStop(1, 'rgba(255,240,220,0)'); g.fillStyle = b; g.fillRect(0, h * .2, w, h * .36); }), 1, 1) }));
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAMD = V(0, -.05, -.02);
/** One mesh from many locks. ds: [{ p: [[x,y,z]…], w: half width, d: flatness }] */
function lon(khoa, ds) {
  return giu('lon|' + khoa, () => {
    const P = [], U = [], I = [], n = 11, m = 8, r = rng(97); for (const { p, w, d = .5 } of ds()) {
      const c = new THREE.CatmullRomCurve3(p.map(q => V(...q))), g0 = P.length / 3, u0 = r();
      for (let i = 0; i <= n; i++) {
        const s = i / n, C = c.getPoint(s), T = c.getTangent(s).normalize(), N = C.clone().sub(TAMD).normalize(); if (Math.abs(N.dot(T)) > .86) N.set(0, 0, C.z < -.12 ? -1 : 1); N.addScaledVector(T, -N.dot(T)).normalize(); const B = T.clone().cross(N), W = w * (s < .3 ? .7 + .3 * Math.sin(s / .3 * PI / 2) : Math.cos((s - .3) / .7 * PI / 2) ** .72 + .004);
        for (let j = 0; j <= m; j++) { const a = -PI / 2 + j / m * PI * 2, x = Math.cos(a) * W, y = Math.sin(a) * W * d; P.push(C.x + B.x * x + N.x * y, C.y + B.y * x + N.y * y, C.z + B.z * x + N.z * y); U.push(u0 + j / m * .5, 1 - s); }
        if (i) for (let j = 0; j < m; j++) { const a = g0 + (i - 1) * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  });
}
// a point on the head: a = direction (0 = face), d = way from the crown, o = height above the skin
const tren = (a, d, o) => { let r, y; if (d < .27) { r = d; y = .35 + o + .05 * (1 - (d / .35) ** 2); } else if (d < .43) { const q = (d - .27) / .16 * PI / 2; r = .27 + (.08 + o) * Math.sin(q); y = .272 + (.08 + o) * Math.cos(q) + .02 * Math.cos(q); } else { r = RD + o; y = .272 - (d - .43); } return [Math.sin(a) * r, y, Math.cos(a) * r - .015]; };
const lonDau = (a, d0, d1, o0, o1, w, vat_ = 0, phong = .03, d) => ({ p: [0, .33, .67, 1].map(s => tren(a + vat_ * s, d0 + (d1 - d0) * s, o0 + (o1 - o0) * s * s + Math.sin(s * PI) * phong)), w, d });
const lonTu = (goc, huong, dai, cong, w, d) => ({ p: [0, .33, .67, 1].map(s => goc.map((x, i) => x + huong[i] * dai * s + cong[i] * dai * s * s)), w, d });
const vongDau = (n, seed, f) => { const r = rng(seed), ds = []; for (let i = 0; i < n; i++) { const a = (i + r() * .5) / n * PI * 2 - PI; ds.push(f(a, Math.abs(a), r)); } return ds.filter(Boolean); };
const chum = (t, k = 1) => nhom(co(cau(.375, t, 0, .2, -.03, 32), 1, .62 * k, .98), hop(.66, .5, .2, t, 0, .08, -.25, .09));   // solid underlay so the skin never shows between the locks
const toc = (khoa, t, ds, k) => nhom(chum(t, k), luoi(lon(khoa, ds), t));
const NGAN = (tr, ben, sau, q = .35) => [...vongDau(26, 3, (a, b, r) => lonDau(a, .1, (b < .95 ? tr : b < 1.9 ? ben : sau) + r() * .05, .012, .03, .075, q * (.7 + r() * .6), .02)), ...vongDau(20, 5, (a, b, r) => lonDau(a, .05, (b < .95 ? tr - .03 : b < 1.9 ? ben - .1 : sau - .16) + r() * .05, .04, .075, .082, q * (.8 + r() * .7), .035)), ...vongDau(12, 7, (a, b, r) => lonDau(a, .0, .36 + r() * .06, .06, .115, .085, q * 1.4, .05))];
// The lead's hair: wind-swept locks, a coral lock and two thin feelers that sway a little
function tocTom(t) {
  const cam_ = soi('#ff7d5c'), g = nhom(chum(t), luoi(lon('tom', () => [...NGAN(.47, .64, .9, .5), ...[
    [[-.26, .28, .1], [-.86, .5, .12], .5, [.18, .34, 0], .11], [[-.2, .36, .08], [-.6, .8, .16], .52, [.22, .2, 0], .12], [[-.08, .4, .08], [-.22, .96, .2], .54, [.3, .04, 0], .125], [[.06, .41, .05], [.12, .98, .16], .52, [.34, -.1, 0], .125], [[.18, .37, .04], [.5, .84, .12], .5, [.3, -.22, 0], .12], [[.27, .28, .04], [.84, .5, .1], .46, [.1, -.3, 0], .105],
    [[-.2, .34, -.16], [-.5, .74, -.44], .5, [.1, .1, -.1], .12], [[0, .4, -.16], [0, .86, -.5], .54, [.14, 0, -.1], .13], [[.2, .34, -.16], [.5, .72, -.46], .48, [.1, -.1, -.1], .12], [[-.32, .12, -.04], [-.92, .1, -.1], .34, [.1, .36, 0], .085], [[.32, .12, -.04], [.92, .06, -.1], .32, [0, .34, 0], .085], [[-.32, 0, -.12], [-.8, -.3, -.3], .28, [0, .34, 0], .075], [[.32, 0, -.12], [.8, -.32, -.3], .27, [0, .34, 0], .075], [[-.12, .1, -.34], [-.2, .1, -.9], .36, [0, .3, 0], .1], [[.14, .06, -.34], [.2, 0, -.9], .34, [0, .3, 0], .1]].map(x => lonTu(...x)),
    ...[[-.72, .56, -.5], [-.42, .56, -.42], [-.12, .5, -.3], [.52, .53, .4], [.78, .58, .3]].map(([a, d, v]) => lonDau(a, .16, d, .06, .1, .078, v, .05))]), t), luoi(lon('tomcam', () => [lonDau(.16, .1, .575, .085, .125, .07, .3, .07), lonDau(.27, .1, .54, .075, .1, .055, .3, .06)]), cam_));
  g.rau = [-1, 1].map(s => { const q = new THREE.Group(); q.add(luoi(lon('rauTom' + s, () => [{ p: [[0, 0, 0], [s * .05, .26, .05], [s * .2, .44, .06], [s * .42, .47, 0], [s * .58, .36, -.06]], w: .026, d: .9 }]), t), luoi(lon('rauTomC' + s, () => [{ p: [[s * .3, .462, .04], [s * .43, .468, 0], [s * .54, .41, -.045], [s * .62, .31, -.08]], w: .026, d: .95 }]), cam_)); q.position.set(s * .07, .46, .08); g.add(q); return q; });
  return g;
}
const TOC = {
  roi: t => toc('roi', t, () => [...NGAN(.5, .64, .86, .3), ...vongDau(15, 11, (a, b, r) => { const x = Math.sin(a), z = Math.cos(a); return lonTu([x * .2, .38, z * .19 - .02], [x * .5, .82, z * .5], .34 + r() * .12, [r() * .3 - .1, -.1, .1], .085); }), ...vongDau(6, 13, (a, b, r) => lonTu([Math.sin(a) * .07, .4, Math.cos(a) * .07], [Math.sin(a) * .22, .95, Math.cos(a) * .2], .4 + r() * .1, [.16, 0, .06], .09))]),
  ngan: t => toc('ngan', t, () => [...NGAN(.5, .66, .88, .55), ...[-.7, -.42, -.12, .2, .5].map((a, i) => lonDau(a - .1, .06, .55 - (i % 2) * .025, .07, .1, .085, .55, .05))]),
  dai: t => toc('dai', t, () => [...vongDau(34, 3, (a, b, r) => b < .8 ? null : lonDau(a, .06, b < 1.75 ? .98 + r() * .05 : 1.42 + r() * .12, .02, b < 1.75 ? .06 : .05, .085, (r() - .5) * .14, .035)), ...vongDau(20, 5, (a, b, r) => b < .95 ? null : lonDau(a, .04, b < 1.75 ? .82 : 1.2 + r() * .12, .05, .09, .085, (r() - .5) * .16, .04)), ...[-.62, -.36, -.1, .16, .42, .68].map((a, i) => lonDau(.5 - i * .06, .04, .56 + (i % 2) * .02, .045 + i * .006, .07, .085, a - .5 + i * .06, .045)), ...[-1, 1].flatMap(s => [lonDau(s * .92, .1, 1.24, .05, .13, .075, s * .06, .04), lonDau(s * 1.12, .1, 1.1, .06, .1, .075, 0, .04)])]),
  bui: t => { const g = toc('bui', t, () => [...vongDau(30, 3, (a, b) => lonDau(a, .1, b < .85 ? .5 : b < 1.9 ? .67 : .84, .01, .012, .07, 0, .012)), ...[-1, 1].flatMap(s => [[.12, .54, .62], [.2, .56, .74], [.3, .57, .8]].map(([a, d, v], i) => lonDau(s * a * .5, .1, d, .03 + i * .014, .05, .08, s * v, .04))), ...[-1, 1].map(s => lonDau(s * 1.02, .3, .86, .035, .07, .042, s * .04, .03)), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * PI * 2, q = (a, k) => [Math.cos(a) * .2 * k, .6 + Math.sin(a * 2) * .02, Math.sin(a) * .2 * k - .13]; return { p: [q(a, .9), [q(a + .5, 1.1)[0], .67, q(a + .5, 1.1)[2]], [q(a + 1.1, .8)[0], .76, q(a + 1.1, .8)[2]], [q(a + 1.7, .2)[0], .78, q(a + 1.7, .2)[2]]], w: .08, d: .5 }; })]); g.add(co(cau(.2, t, 0, .63, -.13), 1, .85, 1), quay(vong(.15, .035, chat('#ff6f7f', null, 1, 1, { roughness: .5 }), 0, .49, -.12), PI / 2, 0, 0)); return g; },
  hai: t => { const g = toc('hai', t, () => [...vongDau(30, 3, (a, b) => lonDau(a, .1, b < .85 ? .5 : b < 1.9 ? .62 : .84, .01, .014, .072, 0, .015)), ...[-.66, -.4, -.14, .12, .38, .62].map((a, i) => lonDau(a, .08, .55 + (i % 2) * .02, .04, .06, .085, .1, .045)), ...[-1, 1].flatMap(s => Array.from({ length: 9 }, (_, i) => { const a = i / 9 * PI * 2, y = Math.cos(a) * .1, z = Math.sin(a) * .1; return { p: [[s * .4, .17 + y * .3, -.03 + z * .3], [s * .56, .16 + y, -.03 + z * 1.2], [s * .64, -.06 + y, -.03 + z * 1.2], [s * (.6 + (i % 3) * .03), -.4 - (i % 2) * .06, -.03 + z * .4]], w: .085, d: .6 }; }))]); for (const s of [-1, 1]) { const d = chat('#ff5d73', null, 1, 1, { roughness: .5 }); g.add(cau(.075, d, s * .43, .17, -.02), quay(co(cau(.09, d, s * .45, .27, -.02), .6, 1.1, .7), 0, 0, -s * .5), quay(co(cau(.09, d, s * .47, .07, -.02), .6, 1.1, .7), 0, 0, s * .5)); } return g; },
  tom: t => tocTom(t),
  hoi: t => nhom(luoi(lon('hoi', () => [...vongDau(34, 3, (a, b, r) => b < 1.2 ? null : lonDau(a, .43, b < 1.9 ? .68 : .84 + r() * .04, .008, .03, .07, 0, .02)), ...vongDau(26, 5, (a, b, r) => b < 1.25 ? null : lonDau(a, .41, b < 1.9 ? .6 : .7 + r() * .04, .03, .05, .07, 0, .02))]), t), hop(.6, .34, .14, t, 0, .06, -.29, .06), co(cau(.345, chat(NGA, null, 1, 1, { roughness: .6 }), 0, .24, 0, 40), 1.012, .52, 1.012), luoi(lon('hoivat', () => [-.16, -.05, .06].map((z, i) => ({ p: [[-.33, .26, z - .05], [-.18, .4, z], [.1, .43, z + .02], [.32, .3, z + .03]], w: .045, d: .25 }))), t)),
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
  baoho: m => { const v = chat(m, null, 1, 1, { roughness: .28 }), d = chat('#ff5a3c', null, 1, 1, { roughness: .35 }), s = quay(co(luoi(giu('gomu', () => new THREE.TorusGeometry(.45, .05, 10, 30, PI)), d, 0, .24, -.02), 1.04, .9, 1.5), 0, PI / 2, 0), g = nhom(co(luoi(giu('vommu', () => new THREE.SphereGeometry(.45, 36, 16, 0, PI * 2, 0, PI / 2)), v, 0, .24, -.02), 1, .92, 1.05), co(tru(.52, .56, .045, v, 0, .235, .03, 40), 1, 1, 1.16), s, co(vong(.455, .022, chat('#2a2d3a'), 0, 0, 0), 1, 1.05, 1)); quay(g.children[3], PI / 2, 0, 0).position.set(0, .275, -.02); for (const q of [-1, 1]) g.add(quay(co(vong(.33, .022, v, q * .2, .3, 0), 1, 1, 1), 0, PI / 2 + q * .1, 0)); return g; },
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
const dauGeo = () => giu('dauTron', () => { const b = .125, p = [[0, -CD / 2]]; for (let i = 0; i <= 8; i++) { const a = -PI / 2 + i / 8 * PI / 2; p.push([RD - b + Math.cos(a) * b, -CD / 2 + b + Math.sin(a) * b]); } for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; p.push([RD - b + Math.cos(a) * b, CD / 2 - b + Math.sin(a) * b]); } p.push([0, CD / 2]); return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 48); });

// ---------------------------------------------------------------- the person
export function nguoi(o) {
  o = { da: NGA, toc: 'ngan', tocMau: '#8a4a28', ao: '#e8743a', quan: '#34507a', giay: '#f4f1ea', co: 1, ...o };
  const da = chat(o.da, null, 1, 1, { roughness: .6 }), K = JSON.stringify(o), aoTron = chat(o.ao, null, 1, 1, { roughness: .8 }), giay = chat(o.giay);
  const G = new THREE.Group(), than = new THREE.Group(), dau = new THREE.Group(), sw = new THREE.Group(), tay = [], chan = [], canh = [];
  const tTay = tham('t' + K, () => veTay(o)), tBen = tham('b' + K, () => veThan(o, 1)), tC = tham('c' + K, () => veChan(o, 0));
  for (const s of [-1, 1]) {
    const tr = o.tap_de ? tham('c' + s + K, () => veChan(o, s)) : tC, c = nhom(khoi(D - .006, H, D - .006, [tC, tC, chat(o.vay ? o.vayMau || o.ao : o.ao_mua ? o.ao : o.quan), giay, tr, tC])); c.children[0].position.y = -H / 2; c.add(giay_(o)); c.position.set(s * D / 2, H, 0); chan.push(c); G.add(c);
    const v = new THREE.Group(), k = new THREE.Group(), b = khoi(D, H, D, [tTay, tTay, aoTron, da, tTay, tTay]); b.position.y = -D / 2; k.position.y = -.44; v.add(b, k); v.position.set(s * (D * 1.5 + .008), H - D / 2, 0); tay.push(v); canh.push(k); than.add(v);
  }
  const b = khoi(H, H, D, [tBen, tBen, aoTron, aoTron, tham('f' + K, () => veThan(o, 0)), tham('s' + K, () => veThan(o, 2))]); b.position.y = H / 2; than.add(b); than.position.y = H;
  if (o.khan) { const k = chat(o.khan, null, 1, 1, { roughness: .8 }); than.add(quay(co(vong(.36, .1, k, 0, H + .03, 0), 1, 1, 1), PI / 2, 0, 0), hop(.2, .5, .07, k, .2, .9, .31, .03)); }
  if (o.tai_nghe) { const m = chat(o.tai_nghe, null, 1, 1, { roughness: .45 }), d = chat('#2a3350', null, 1, 1, { roughness: .6 }); const v = quay(co(vong(.39, .04, m, 0, H + .04, -.02), 1, 1, 1), PI / 2 - .12, 0, 0); than.add(v); for (const s of [-1, 1]) than.add(quay(nhom(tru(.135, .135, .12, m, 0, 0, 0, 24), tru(.1, .1, .16, d, 0, 0, 0, 24)), PI / 2 - .25, 0, s * .34)); than.children.slice(-2).forEach((c, i) => c.position.set((i ? 1 : -1) * .34, H - .03, .29)); }
  if (o.cap) than.add(hop(.8, .86, .3, chat(o.cap), 0, .62, -.45, .06), hop(.56, .36, .1, chat(sang(o.cap, .75)), 0, .44, -.63, .04));
  dau.position.y = H; than.add(dau); sw.position.y = CD / 2; dau.add(sw); sw.add(luoi(dauGeo(), da));
  const mm = new THREE.MeshStandardMaterial({ transparent: true, roughness: .75, polygonOffset: true, polygonOffsetFactor: -3 }), mp = new THREE.Mesh(giu('tamMat', () => new THREE.CylinderGeometry(RD + .002, RD + .002, .5, 40, 1, true, -1, 2)), mm); mp.receiveShadow = true; sw.add(mp);
  let toc_; if (o.toc) sw.add(toc_ = TOC[o.mu ? 'hoi' : o.toc](soi(o.tocMau))); let mu = null; if (o.mu) { mu = MU[o.mu](o.muMau || '#2f6fb0'); sw.add(mu); }
  if (o.ria) sw.add(ria(o.ria)); if (o.rau) sw.add(luoi(lon('rau', () => [[-.2, .2], [-.13, .3], [-.05, .37], [.04, .38], [.12, .31], [.2, .21], [-.09, .27], [.08, .28], [0, .33]].map(([x, l], i) => { const z = Math.sqrt(.36 ** 2 - x * x); return { p: [[x, -.17 - (i > 5 ? 0 : .02), z - .02], [x * 1.05, -.22 - l * .3, z + .05], [x * .8, -.2 - l * .7, z + .06], [x * .4, -.2 - l, z + .02]], w: .07, d: .6 }; })), soi(o.rau)));
  G.add(than); G.scale.setScalar(o.co); G.o = o; Object.assign(G, { than, dau, sw, tay, canh, chan, mu, vai: o.vai });
  const goc = { da: o.da, gia: o.gia, mayMau: o.mayMau, nhan: o.nhan, kinh: o.kinh, ria: !!o.ria, bang: o.bang, tan_nhang: o.tan_nhang, mauMat: o.mauMat, long_mi: o.vay || ['dai', 'bui', 'hai'].includes(o.toc) ? 1 : undefined };
  G.mat = f => { mm.map = anhMat({ ...goc, ...f, noi: f.noi ? Math.round(kep(f.noi) * 5) / 5 : 0, mi: f.mi ? Math.round(f.mi * 5) / 5 : undefined, nhin: f.nhin?.map(x => Math.round(x * 8) / 8) }); if (!mm.co) { mm.needsUpdate = true; mm.co = 1; } return G; };
  G.dat = (x, z, h = 0, y = 0) => { G.position.set(x, y, z); G.rotation.y = h; return G; };
  // legs and arms for a step cycle; p = phase in radians, k = size
  G.di = (p, k = 1) => { const s = Math.sin(p); chan[0].rotation.x = s * .75 * k; chan[1].rotation.x = -s * .75 * k; tay[0].rotation.set(-s * .85 * k, 0, 0); tay[1].rotation.set(s * .85 * k, 0, 0); than.position.y = H + Math.abs(Math.cos(p)) * .06 * k; than.rotation.z = Math.sin(p) * .03 * k; sw.rotation.z = -Math.sin(p) * .04 * k; return G; };
  // i: 0 = its right hand (screen left), 1 = left hand. Arms have no elbow: k (an old elbow angle) only lifts the arm a little more
  G.tayTo = (i, x, z = 0, k = 0, y = 0) => { tay[i].rotation.set(x + k * .35, y, (i ? 1 : -1) * z); return G; };
  const xuong = new THREE.Vector3(0, -1, 0), h_ = new THREE.Vector3();
  G.chi = (i, x, y, z, k = 1) => { h_.set(x, y, z).sub(tay[i].position).normalize(); tay[i].quaternion.setFromUnitVectors(xuong, h_); if (k < 1) tay[i].quaternion.slerp(new THREE.Quaternion(), 1 - k); return G; };   // point a hand at a spot given in body coordinates
  G.nhin = (y, x = 0, z = 0) => { sw.rotation.set(x, y, z); return G; };
  G.tho = t => { than.scale.y = 1 + Math.sin(t * 2.6) * .008; toc_?.rau?.forEach((r, i) => { r.rotation.z = Math.sin(t * 5.2 + i * 1.9) * .1; r.rotation.x = Math.sin(t * 3.7 + i) * .08; }); return G; };
  return G.mat({});
}
