// Character sheet of the lead, to check the locked looks: python khoi/lam_phim.py --xem nhan_vat <out>
import { nguoi } from '../nguoi.js';
import { taNguoi } from '../kich_ban.js';
import { noi } from '../noi.js';
const { o } = taNguoi('Tôi', 'Tôm', 0), dp = taNguoi('Tôi', 'Tôm, đồng phục đội giữ đê màu vàng', 0).o;
const c = (o, f, y, may, troi = 'ngay') => ({ phan: 1, fov: 34, troi, may, rong: 8, dung: w => { w.them(noi('phòng khách', {}).vat); const n = w.them(nguoi(o)); n.dat(0, 0, y); return ({ gio }) => { n.tho(gio); n.tayTo(0, 0, .06); n.tayTo(1, 0, .06); n.mat(f); }; } });
const xa = [[0, 2, 7.4], [0, 1.55, 0], [0, 2, 7.3], [0, 1.55, 0]], gan = [[0, 2.4, 3.2], [0, 2.35, 0], [0, 2.4, 3.1], [0, 2.35, 0]];
export default { ten: 'Nhân vật Tôm', nhac: 'tuoi_sang', giong: { toi: 'Minh Quân cao' }, doan: [{ loi: 'a b c d e f g h i k l m n o p q r s t u v x y z', canh: [c(o, { mieng: 'cuoi' }, 0, xa), c(dp, { mieng: 'cuoi' }, .5, xa), c(dp, {}, Math.PI, xa), c(o, { mieng: 'cuoi' }, 0, gan), c(o, { mat: 'to', mieng: 'o' }, .4, gan), c(o, { mat: 'gian', mieng: 'nghien' }, -.4, gan), c(o, { mat: 'cuoi', mieng: 'ha' }, 0, gan), c(o, { mieng: 'buon', may: -.8 }, .2, gan), c(o, { mat: 'lim', mieng: 'lech' }, 0, gan)] }] };
