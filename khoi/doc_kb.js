// Reads a written script (Vietnamese or English) into plain data. No three.js here, so node can test it.
// Same line format as the anime films: TÊN, KHUNG, VAI, NGƯỜI KỂ, CẢNH, KỂ, KẾT; English: TITLE, HOOK, CAST, NARRATOR, SCENE, SAY, END.
const gon = s => s.replace(/\s+/g, ' ').trim();
/** " lower case words " so that short words match whole ("cô" is not found inside "công"). */
export const tu = s => ' ' + s.normalize('NFC').toLowerCase().replace(/[^\p{L}\d+-]+/gu, ' ').trim() + ' ';
/** ds: "a|b|c*" - a star matches the start of a word. */
export const co = (s, ds) => ds.split('|').some(k => k.endsWith('*') ? s.includes(' ' + k.slice(0, -1)) : s.includes(` ${k} `));

const LENH = [
  ['ten', /^(TÊN|TITLE)$/], ['nhac', /^(NHẠC|MUSIC)$/], ['khung', /^(KHUNG|HOOK)$/], ['vai', /^(VAI|CAST)$/], ['ke_boi', /^(NGƯỜI KỂ|NARRATOR)$/], ['canh', /^(CẢNH|SCENE)$/],
  ['ke', /^(KỂ|SAY)$/], ['ket', /^(KẾT|END)$/], ['bai', /^(BÀI ĐĂNG|POSTS?)$/], ['bo', /^(KIỂU|NGÔN NGỮ|LANG|LANGUAGE|STYLE|VẼ CẢNH|VẼ ĐỒ)$/],
];
/** Splits on a character that is outside brackets and quotes. */
export function tach(s, dau) {
  const ra = ['']; let sau = 0, q = false;
  for (const c of s) { if ('"“”'.includes(c)) q = c === '“' ? true : c === '”' ? false : !q; else if (!q && c === '(') sau++; else if (!q && c === ')') sau = Math.max(0, sau - 1); if (c === dau && !sau && !q) ra.push(''); else ra[ra.length - 1] += c; }
  return ra.map(gon).filter(Boolean);
}
const boNgoac = s => s.replace(/["“”]/g, '').trim();
const MAU_CHU = { 'đỏ': '#ff5a4a', 'xanh': '#5fe08a', 'vàng': '#ffd23f', 'trắng': '#ffffff', red: '#ff5a4a', green: '#5fe08a', yellow: '#ffd23f', white: '#ffffff', gold: '#ffd23f' };

const MAT = [
  ['khoc', 'khóc*|nức nở|cry*|sobbing|tears'], ['soc', 'sốc|ngạc nhiên|giật mình|sững*|há hốc|kinh ngạc|hoảng|shock*|surprise*|stunned|gasp*|amazed'], ['so', 'sợ*|run|lo|lo lắng|hoảng sợ|scared|afraid|terrified|nervous|worried|panic*'],
  ['gian', 'giận*|tức*|cáu|quát|hét|angry|mad|furious|yell*|shout*'], ['mung', 'mừng*|hạnh phúc|sung sướng|vui sướng|phấn khích|overjoyed|excited|thrilled|cheer*|laugh*|cười lớn|cười to'],
  ['cuoi', 'cười*|vui*|hiền|ấm áp|smil*|happy|warm|kind'], ['buon', 'buồn*|tủi*|thất vọng|cô đơn|ái ngại|sad|lonely|disappointed|hurt|ashamed'], ['venh', 'vênh*|tự hào|đắc ý|kiêu*|proud|smug|smirk*|confident'],
  ['nghi', 'nghi ngờ|nghi|khó hiểu|ngơ*|bối rối|tò mò|suspicious|confused|curious|puzzled'], ['lanh', 'lạnh*|nghiêm*|bình tĩnh|cold|serious|stern|calm|blank'], ['ngu', 'ngủ*|nhắm mắt|asleep|sleep*|eyes closed'],
];
const CU_CHI = [
  ['vao', 'bước vào|đi vào|chạy vào|đi tới|enters|walks in|walk in|arrives|comes in'], ['roi', 'bỏ đi|rời đi|đi khỏi|walks away|walk away|leaves|leaving'], ['lui', 'đi lùi|lùi|walks backwards|walking backwards|backwards|backward'],
  ['chay', 'chạy*|run|runs|running|sprint*'], ['di', 'đi|đi bộ|bước|walk*'], ['nga', 'ngã*|té*|falls|fall|trips|collapse*'], ['nam', 'nằm*|ngủ*|lying|lies|asleep|sleep*'], ['ngoi', 'ngồi*|sit|sits|sitting'], ['quy', 'quỳ*|kneel*'],
  ['nhay', 'nhảy*|jump*|danc*'], ['quay', 'quay lưng|back turned|facing away|turned away'], ['vay', 'vẫy*|wave|waves|waving'], ['chi', 'chỉ tay|chỉ|point*'], ['len', 'chỉ lên|nhìn lên|ngước*|looks up|looking up|points up|look up'],
  ['gio', 'giơ tay|giơ cao|giơ hai tay|đầu hàng|raise*|hands up|arms up'], ['omdau', 'ôm đầu|vò đầu|holds head|hands on head|holding head'], ['chemieng', 'che miệng|bịt miệng|covers mouth|covering mouth|hand over mouth'], ['khoanh', 'khoanh tay|arms crossed|crossed arms|crosses arms'],
  ['chongnanh', 'chống nạnh|hands on hips'], ['nghe', 'gọi điện|nghe điện thoại|on the phone|phone call|calling'], ['xem', 'xem điện thoại|đọc|nhìn tay|read*|looks at hand|checks phone|checking phone'], ['votay', 'vỗ tay|clap*|applaud*'],
  ['gat', 'gật*|nod*'], ['lac', 'lắc đầu|shakes head|shaking head'], ['cui', 'cúi*|bow*|look down|looks down|looking down'], ['nghi', 'suy nghĩ|nghĩ|chống cằm|think*'], ['dua', 'đưa tay|đưa|chìa|hands over|reach*|gives|giving|offers'], ['om', 'ôm*|hug*'], ['run', 'run|run rẩy|trembl*|shiver*|shaking'], ['lau', 'lau nước mắt|dụi mắt|wipes tears|wiping tears'], ['day', 'đẩy|push*'],
];
const HIEU_UNG = [
  ['mo', 'tàng hình|mờ dần|biến mất|trong suốt|vô hình|invisible|fading|fades|transparent|disappear*|vanish*|ghost*'], ['bay', 'bay|lơ lửng|float*|flying|flies|levitat*'], ['nho', 'tí hon|nhỏ xíu|thu nhỏ|bé tí|tiny|shrink*|shrunk'],
  ['lon', 'khổng lồ|to đùng|phình to|giant|huge|enormous|grows'], ['sang', 'phát sáng|tỏa sáng|toả sáng|glow*|shining|shines'], ['xam', 'xám|mất màu|bạc màu|hóa đá|hoá đá|gray|grey|colorless|stone'], ['dung', 'đứng im|đứng yên|đóng băng|bất động|frozen|freez*|still|motionless'],
];
const DAM_DONG = 'đám đông|mọi người|cả phố|cả thị trấn|cả làng|cả lớp|dân phố|dân làng|crowd|everyone|everybody|townspeople|neighbors|classmates|people';

/** "Tôi (cười, vẫy tay, số 7, cầm lá thư)" -> {ai, mat, cu, hieu, chu, cam, noi} */
export function docNguoi(s) {
  const m = s.match(/^([^(]*)(?:\((.*)\))?\s*$/s); let ten = gon((m ? m[1] : s).replace(/^(VÀO|NỔI BẬT|ENTER|SPOTLIGHT)\s*:\s*/i, x => { vao = /^(VÀO|ENTER)/i.test(x); return ''; })); var vao; const p = { ai: ten, mat: '', cu: [], hieu: [], chu: null, mauChu: '', cam: '', noi: false };
  if (vao) p.cu.push('vao'); if (co(tu(ten), DAM_DONG)) p.dam = true;
  for (const c of tach(m?.[2] || '', ',')) {
    const so = c.match(/^(số|chữ|biển|number|sign|text|label)\s+(.+)$/is);
    if (so) { let x = so[2]; const mm = x.match(/^(\p{L}+)\s+(?=["“\d])/u); if (mm && MAU_CHU[mm[1].toLowerCase()]) { p.mauChu = MAU_CHU[mm[1].toLowerCase()]; x = x.slice(mm[0].length); } if (co(tu(x), 'khác nhau|ngẫu nhiên|random|different')) p.chu = ['?']; else p.chu = boNgoac(x).split(/\s*(?:>|→|->)\s*/).filter(Boolean).slice(0, 8).map(z => z.slice(0, 60)); continue; }
    const cam = c.match(/^(cầm|bê|đeo|xách|holding|holds|carrying|carries|wearing)\s+(.+)$/is); if (cam && !co(tu(c), 'holding head|holding hands|holding still|holding breath')) { p.cam = boNgoac(cam[2]); continue; }
    const t = tu(c); if (co(t, 'nói|hỏi|đáp|kể|thì thầm|talk*|speak*|says|saying|whisper*')) p.noi = true;
    const mat = MAT.find(([, k]) => co(t, k)); if (mat && !p.mat) p.mat = mat[0];
    for (const [k, d] of CU_CHI) if (co(t, d) && !p.cu.includes(k) && !(k === 'di' && p.cu.some(z => ['vao', 'roi', 'lui'].includes(z)))) p.cu.push(k);
    for (const [k, d] of HIEU_UNG) if (co(t, d) && !p.hieu.includes(k)) p.hieu.push(k);
  }
  if (p.cu.includes('chay') && p.mat === 'so' && !/sợ|scared|afraid/i.test(s)) p.mat = ''; // English "run" is running, not trembling
  if (p.cu.includes('chay')) p.cu = p.cu.filter(k => k !== 'run'); if (p.mat === 'ngu' && p.cu.some(k => ['cui', 'ngoi', 'quy'].includes(k))) p.cu = ['guc']; return p;
}
const gocMay = s => { const t = tu(s); return co(t, 'trên cao|nhìn xuống|top|overhead|above') ? 'cao' : co(t, 'thấp|nhìn lên|low') ? 'thap' : co(t, 'cận|sát|close*') ? 'can' : co(t, 'xa|toàn cảnh|wide') ? 'xa' : ''; };
export function docHinh(s) {
  const h = { nguoi: [], dam: null, vat: null, co: [], may: '' };
  for (const x of tach(s, ';')) {
    const v = x.match(/^(HÌNH|PROP|OBJECT)\s*:\s*([^(]+)(?:\((.*)\))?/is); if (v) { h.vat = { ten: gon(v[2]), chu: boNgoac(v[3] || '') }; continue; }
    const e = x.match(/^(CÓ|WITH)\s*:\s*([^(]+)(?:\((.*)\))?\s*$/is); if (e) { const ds = tach(e[3] || '', ','), chu = ds.filter(q => /^["“]/.test(q) || (q === q.toUpperCase() && /\p{L}/u.test(q))); h.co.push({ ten: gon(e[2]), chu: chu.map(boNgoac), co: ds.filter(q => !chu.includes(q)).map(q => q.toLowerCase()) }); continue; }
    const mq = x.match(/^(MÁY|CAMERA)\s*:\s*(.+)$/is); if (mq) { h.may = gocMay(mq[2]); continue; }
    const p = docNguoi(x); if (p.dam) h.dam = p; else if (p.ai) h.nguoi.push(p);
  }
  return h;
}
function docNoi(s) {
  const [a, b = ''] = tach(s, '|'), bien = a.match(/["“]([^"”]+)["”]/)?.[1] || '', x = a.replace(/\(?["“][^"”]*["”]\)?/, ''), t = tu(x), ten = gon(x.split(',')[0]);
  return { ten, bien: bien.toUpperCase().slice(0, 24), nguoi: b.split(/[;,]/).map(gon).filter(Boolean), troi: co(t, 'xưa|ngày xưa|năm trước|hồi tưởng|flashback|ago|past') ? 'xua' : co(t, 'đêm|tối|khuya|night|midnight') ? 'dem' : co(t, 'chiều|hoàng hôn|afternoon|sunset|evening') ? 'chieu' : co(t, 'sáng|bình minh|morning|dawn') ? 'sang' : 'ngay', roi: co(t, 'mưa|bão|giông|rain*|storm*') ? 'mua' : co(t, 'tuyết|snow*') ? 'tuyet' : '' };
}

export function docKichBan(text) {
  const kb = { ten: '', ngon: /^\s*TITLE\s*:/m.test(text) ? 'en' : 'vi', nhac: '', khung: [], vai: {}, keBoi: '', doan: [], bai: '', bao: [] }; let noi = null, bai = false; const baiDong = [];
  for (const dong of text.normalize('NFC').replace(/\r/g, '').split('\n')) {
    const d = dong.trim().replace(/^\*\*|\*\*$/g, ''); if (bai) { baiDong.push(d); continue; } if (!d) continue;
    const i = viTriHai(d), dau = i < 0 ? '' : d.slice(0, i).trim(), sau = i < 0 ? '' : gon(d.slice(i + 1)), L = LENH.find(([, rx]) => rx.test(dau))?.[0];
    if (L === 'bai') { bai = true; if (sau) baiDong.push(sau); } else if (L === 'bo') continue;
    else if (L === 'ten') kb.ten = sau.replace(/["“”]/g, ''); else if (L === 'nhac') kb.nhac = sau; else if (L === 'ke_boi') kb.keBoi = sau; else if (L === 'khung') kb.khung = sau.split('|').map(gon).filter(Boolean).slice(0, 2);
    else if (L === 'vai') for (const v of tach(sau, ';')) { const k = v.indexOf('='); if (k > 0) kb.vai[gon(v.slice(0, k))] = gon(v.slice(k + 1)); }
    else if (L === 'canh') noi = docNoi(sau);
    else if (L === 'ke' || L === 'ket') { const [loi, ...h] = tach(sau, '|'); if (loi) kb.doan.push({ loi, ai: '', noi, ...docHinh(h.join(';')), ket: L === 'ket' }); }
    else if (dau) { // "Name (mood): words | others"
      const p = docNguoi(dau), [loi, ...h] = tach(sau, '|'); if (!loi || p.ai.length > 30) { kb.bao.push('Bỏ qua dòng: ' + d.slice(0, 60)); continue; }
      const o = docHinh(h.join(';')); p.noi = true; const cu = o.nguoi.findIndex(x => x.ai === p.ai); if (cu >= 0) o.nguoi.splice(cu, 1); kb.doan.push({ loi: loi.replace(/^["“]|["”]$/g, ''), ai: p.ai, noi, nguoi: [p, ...o.nguoi], dam: o.dam, vat: o.vat, co: o.co, may: o.may });
    } else kb.bao.push('Bỏ qua dòng: ' + d.slice(0, 60));
  }
  kb.bai = baiDong.join('\n').trim(); kb.keBoi ||= Object.keys(kb.vai)[0] || (kb.ngon === 'en' ? 'I' : 'Tôi'); kb.vai[kb.keBoi] ??= '';
  const mac = { ten: kb.ngon === 'en' ? 'street' : 'phố', bien: '', nguoi: [], troi: 'ngay', roi: '' };
  for (const d of kb.doan) { d.noi ??= mac; for (const p of d.nguoi) { const k = Object.keys(kb.vai).find(v => v.toLowerCase() === p.ai.toLowerCase()); if (k) p.ai = k; else { kb.vai[p.ai] = p.ai; kb.bao.push(`"${p.ai}" chưa có trong dòng VAI`); } } if (d.ai) d.ai = d.nguoi[0].ai; }
  return kb;
}
function viTriHai(d) { let s = 0; for (let i = 0; i < d.length; i++) { if (d[i] === '(') s++; else if (d[i] === ')') s = Math.max(0, s - 1); else if (d[i] === ':' && !s) return i; else if (d[i] === '|') return -1; } return -1; }
