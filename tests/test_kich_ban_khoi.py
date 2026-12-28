"""The block-film script reader (khoi/doc_kb.js), run in node."""
import json, os, shutil, subprocess

import pytest

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'khoi')
pytestmark = pytest.mark.skipif(not shutil.which('node'), reason='needs node')


def doc(script, tmp_path):
    shutil.copy(os.path.join(GOC, 'doc_kb.js'), tmp_path / 'doc_kb.mjs')
    (tmp_path / 'chay.mjs').write_text("import{docKichBan}from'./doc_kb.mjs';import fs from'fs';console.log(JSON.stringify(docKichBan(fs.readFileSync(0,'utf8'))))", encoding='utf-8')
    r = subprocess.run(['node', str(tmp_path / 'chay.mjs')], input=script, capture_output=True, encoding='utf-8', timeout=30)
    assert r.returncode == 0, r.stderr
    return json.loads(r.stdout)


def test_vietnamese(tmp_path):
    k = doc('''TÊN: Thử
KHUNG: MỘT | HAI
VAI: Tôi = cậu bé; Mẹ = mẹ áo tím
CẢNH: lớp học "LỚP 9B", đêm, mưa
KỂ: Câu một. | Tôi (cười, vẫy tay, số đỏ 3>2>1, cầm lá thư); đám đông (bay, số khác nhau)
Mẹ (buồn, chữ "NÓI DỐI, HẢ"): Về ăn cơm: nhanh! | Tôi (đi lùi)
KỂ: Câu ba. | HÌNH: cái lọ (3 TỪ)
KẾT: Hết. | VÀO: Tôi (sợ, chạy)
BÀI ĐĂNG:
KỂ: không đọc dòng này''', tmp_path)
    a, b, c, d = k['doan']
    assert k['ngon'] == 'vi' and k['khung'] == ['MỘT', 'HAI'] and k['keBoi'] == 'Tôi' and not k['bao'] and 'không đọc' in k['bai']
    assert a['noi']['ten'] == 'lớp học' and a['noi']['bien'] == 'LỚP 9B' and a['noi']['troi'] == 'dem' and a['noi']['roi'] == 'mua'
    p = a['nguoi'][0]
    assert p['mat'] == 'cuoi' and p['cu'] == ['vay'] and p['chu'] == ['3', '2', '1'] and p['mauChu'] and p['cam'] == 'lá thư'
    assert a['dam']['hieu'] == ['bay'] and a['dam']['chu'] == ['?']
    assert b['ai'] == 'Mẹ' and b['loi'] == 'Về ăn cơm: nhanh!' and b['nguoi'][0]['noi'] and b['nguoi'][0]['chu'] == ['NÓI DỐI, HẢ'] and b['nguoi'][1]['cu'] == ['lui']
    assert c['vat'] == {'ten': 'cái lọ', 'chu': '3 TỪ'}
    assert d['nguoi'][0]['ai'] == 'Tôi' and 'vao' in d['nguoi'][0]['cu'] and 'chay' in d['nguoi'][0]['cu'] and d['ket']


def test_english(tmp_path):
    k = doc('''TITLE: Try
CAST: I = teenage boy; Mr. Lane = old man
SCENE: school, morning
SAY: One. | I (scared, running, number 7); crowd (floating, sign "LIAR")
Mr. Lane (smug, talking, hands on hips): Two: words. | I (covering mouth)
SAY: Three. | Stranger (cold)
END: Four.''', tmp_path)
    a, b, c, d = k['doan']
    assert k['ngon'] == 'en' and a['nguoi'][0]['mat'] == 'so' and a['nguoi'][0]['cu'] == ['chay'] and a['nguoi'][0]['chu'] == ['7'] and a['dam']['chu'] == ['LIAR']
    assert b['ai'] == 'Mr. Lane' and b['loi'] == 'Two: words.' and b['nguoi'][0]['mat'] == 'venh' and b['nguoi'][0]['cu'] == ['chongnanh'] and b['nguoi'][1]['cu'] == ['chemieng']
    assert 'Stranger' in k['bao'][0] and d['nguoi'] == []


def test_words_do_not_match_inside_other_words(tmp_path):
    p = doc('TÊN: x\nVAI: Tôi = x\nKỂ: a | Tôi (bày trò, công bằng, ôm đầu)', tmp_path)['doan'][0]['nguoi'][0]
    assert p['hieu'] == [] and 'omdau' in p['cu']


def test_effects_and_camera(tmp_path):
    d = doc('TÊN: x\nVAI: Tôi = Tôm\nKỂ: a | Tôi (cười); CÓ: gạch ("CON CHO MẸ", rỗng, to); CÓ: nước dâng (đầu gối); MÁY: trên cao\nSAY: b | WITH: smoke (yellow); CAMERA: low angle', tmp_path)['doan']
    assert d[0]['co'] == [{'ten': 'gạch', 'chu': ['CON CHO MẸ'], 'co': ['rỗng', 'to']}, {'ten': 'nước dâng', 'chu': [], 'co': ['đầu gối']}] and d[0]['may'] == 'cao' and [p['ai'] for p in d[0]['nguoi']] == ['Tôi']
    assert d[1]['co'][0]['co'] == ['yellow'] and d[1]['may'] == 'thap'


def test_the_lead_is_recognised_by_name(tmp_path):
    shutil.copy(os.path.join(GOC, 'nhan_vat.js'), tmp_path / 'nv.mjs')
    (tmp_path / 'c.mjs').write_text("import{timNhanVat as t}from'./nv.mjs';console.log(JSON.stringify([t('Tôi','Tôm, áo mưa vàng')?.vi,t('I','Tom, yellow raincoat')?.en,t('Tôi','cậu bé tóc rối'),t('Mẹ','mẹ, bán tôm')]))", encoding='utf-8')
    r = subprocess.run(['node', str(tmp_path / 'c.mjs')], capture_output=True, encoding='utf-8', timeout=30)
    assert json.loads(r.stdout) == ['Tôm', 'Tom', None, None], r.stderr


def test_shirt_colour_is_not_read_from_inside_another_word(tmp_path):
    """ "cô giáo tóc đen" contains "áo tóc đen": the teacher used to get a black dress """
    s = open(os.path.join(GOC, 'kich_ban.js'), encoding='utf-8').read()
    lay = [next(l for l in s.split('\n') if l.startswith(f'const {ten} =')) for ten in ('MAU', 'DS', 'mauCua')]
    (tmp_path / 'm.mjs').write_text('\n'.join(lay) + "\nconst d=' cô giáo tóc đen áo đỏ kính ';console.log(mauCua(d,'áo|váy','shirt')===MAU['đỏ'],mauCua(d,'tóc','hair')===MAU['đen'])", encoding='utf-8')
    r = subprocess.run(['node', str(tmp_path / 'm.mjs')], capture_output=True, encoding='utf-8', timeout=30)
    assert r.stdout.split() == ['true', 'true'], r.stdout + r.stderr
