"""Every renderer, from a job as the orchestrator sends it down to the calls to CapCut (which are recorded, not made)."""
import importlib.util, json, os, sys

import pytest

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(GOC, 'ke_chuyen'), os.path.join(GOC, 'engine'), os.path.dirname(os.path.abspath(__file__))]
import capcut_tts as CC  # noqa: E402
import dung_phim as DP  # noqa: E402
from test_quy_tac_giong import EN, KE, VI  # noqa: E402


class Dung(Exception):
    pass


def job(script, ngon='vi', **k):
    """The voice fields of genova-orchestrator app/recipes.py (2026-12-29)."""
    ma, pool = {**VI, **EN}[KE[ngon]], VI if ngon == 'vi' else EN
    return {'id': 'thu', 'khung': 'doc', 'script': script, 'giong_ke': ma, 'narrator_voice': ma, 'narrator_voice_name': KE[ngon], 'voice': ma, 'voice_name': KE[ngon],
            'character_voice_pool': list(pool), 'character_voice_codes': list(pool.values()), 'voice_pool': list(pool), 'voice_codes': list(pool.values()), **k}


@pytest.fixture
def nghe(monkeypatch, tmp_path):
    """-> run(folder, function, job): [(voice name, text)] in the order the lines are spoken."""
    playwright = pytest.importorskip('playwright.sync_api')
    da = []

    def gia(viec, xong=None, luong=3):
        da.extend((CC.tim_giong(g)['ten'] if not isinstance(g, dict) else g['ten'], chu) for chu, g, _ in viec)
        raise Dung
    monkeypatch.setattr(CC, 'doc_nhieu', gia)

    def chay(may, ham, *a):
        s = importlib.util.spec_from_file_location(f'may_{may}', os.path.join(GOC, may, {'ke_chuyen': 'dung_phim.py', 'engine': 'lam_video.py'}.get(may, 'lam_phim.py')))
        m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
        try:
            getattr(m, ham)(*a, str(tmp_path / 'ra'))
        except Dung:
            return da
        except playwright.Error as e:
            if 'Executable doesn' in str(e) or 'is not found' in str(e):
                pytest.skip('needs Chrome')
            raise
        raise AssertionError('no line was read')
    return chay


def theo_cau(da, **cau):
    """voice of each line, found by a word of that line"""
    ra = {}
    for k, tu in cau.items():
        v = {g for g, chu in da if tu.lower() in chu.lower()}
        assert len(v) == 1, (k, tu, da)
        ra[k] = v.pop()
    return ra


KHOI_VI = '''TÊN: Thử giọng
VAI: Tôi = Tôm, áo vàng; Mẹ = mẹ áo tím; Lan = cô gái áo đỏ; Ông Tư = ông già; Bé Na = bé gái 6 tuổi
CẢNH: phố, sáng
KỂ: Sáng nay cả phố bỗng im lặng. | Tôi (cười)
Mẹ (buồn): Con ăn cơm chưa? | Tôi
Ông Tư (cười): Cháu đi đâu đấy? | Tôi
Lan (vui): Đi cùng mình nhé! | Tôi
Bé Na (vui): Em cũng muốn đi! | Lan
Tôi (cười): Được, đi thôi! | Lan
Mẹ (cười): Nhớ về sớm nghe con! | Tôi
KỂ: Thế là chúng tôi lên đường. | Tôi; Lan
KẾT: Và cả phố lại cười. | Tôi'''
KHOI_EN = '''TITLE: Voice check
CAST: I = Tom, yellow jacket; Mom = mother in purple; Mr. Lane = old man; Sheriff = police officer man; Amy = young woman
SCENE: street, morning
SAY: This morning the whole street went quiet. | I (smiling)
Mom (sad): Did you eat your breakfast? | I
Mr. Lane (smug): Where are you going, kid? | I
Sheriff (angry): Nobody leaves this town. | I
Amy (happy): Come with me, it is this way. | I
I (smiling): Alright, we are going now. | Amy
Mom (warm): Be home before dark. | I
SAY: And that is how we left. | I
END: The street was never quiet again. | I'''


def test_block_film_vietnamese(nghe):
    da = nghe('khoi', 'giong', job(KHOI_VI))
    v = theo_cau(da, ke1='im lặng', ke2='lên đường', ket='lại cười', toi='đi thôi', me1='ăn cơm', me2='về sớm', ong='đi đâu', lan='cùng mình', na='cũng muốn')
    assert {v['ke1'], v['ke2'], v['ket'], v['toi']} == {'Minh Quân'} and v['me1'] == v['me2'] and v['ong'] == 'Anh Dũng'
    assert {v['me1'], v['lan'], v['na']} == {'Ngọc Hân', 'Thu Hương', 'Thanh Mai'} and {g for g, _ in da} <= set(VI)


def test_block_film_english(nghe):
    da = nghe('khoi', 'giong', job(KHOI_EN, 'en'))
    v = theo_cau(da, ke1='went quiet', ke2='how we left', ket='never quiet', toi='going now', me1='breakfast', me2='before dark', ong='where are you', cs='nobody', amy='with me')
    assert {v['ke1'], v['ke2'], v['ket'], v['toi']} == {KE['en']} and v['me1'] == v['me2'] and {v['ong'], v['cs']} == {'Dorian', 'Jake'}
    assert {v['me1'], v['amy']} < {'Chloe', 'Emma', 'Grace'} and {g for g, _ in da} <= set(EN)


def test_handwritten_block_film(nghe):
    assert {g for g, _ in nghe('khoi', 'giong', 'di_lui')} <= set(VI)


ANIME = '''TÊN: Thử
KIỂU: nhiều vai
VAI: Tôi = du học sinh nam; Mẹ = mẹ quê, giọng Bé Bông; Tuấn = bạn cùng phòng; Lan = bạn nữ; Na = bé gái
NGƯỜI KỂ: Tôi, giọng Ngọc Trâm
CẢNH: phòng trọ | Tôi
KỂ: Hôm ấy tôi nhận điện thoại của mẹ.
Mẹ (buồn): Con ăn cơm chưa?
Tôi (cười): Con ăn rồi mẹ ạ.
Tuấn (vui): Đi chơi đi!
Lan (cười): Cho mình đi với!
Na (cười): Em nữa!
Mẹ (cười): Nhớ mặc ấm vào.
KỂ: Tối đó trời mưa rất to.'''


def test_anime_film(nghe):
    da = nghe('anime', 'giong', job(ANIME, che='duhoc'))
    v = theo_cau(da, ke1='điện thoại của', ke2='mưa rất', toi='ăn rồi', me1='ăn cơm', me2='mặc ấm', tuan='đi chơi', lan='mình đi', na='em nữa')
    assert {v['ke1'], v['ke2'], v['toi']} == {'Minh Quân'} and v['tuan'] == 'Anh Dũng' and v['me1'] == v['me2']
    assert {v['me1'], v['lan'], v['na']} == {'Ngọc Hân', 'Thu Hương', 'Thanh Mai'}


KE_CHUYEN = '''TÊN: Thử
GIỌNG KỂ: Ngọc Trâm
VAI: Nam = nam, giọng Anh Dũng trẻ
VAI: Mẹ = mẹ
VAI: Lan = bạn nữ
VAI: Bố = bố
CẢNH: nhà quê | Nam, Mẹ
KỂ: Hôm ấy tôi về nhà.
Mẹ (buồn): Con ăn cơm chưa?
Bố (cười): Ngồi xuống đây.
Lan (vui): Em chào bác!
Mẹ (cười): Ngày mai con đi à?
KỂ: Đêm đó tôi không ngủ được.'''


def test_storytelling_film(nghe):
    da = nghe('ke_chuyen', 'dung', job(KE_CHUYEN))
    v = theo_cau(da, ke1='về nhà', ke2='không ngủ', me1='ăn cơm', me2='ngày mai', bo='ngồi xuống', lan='chào bác')
    assert v['ke1'] == v['ke2'] == 'Minh Quân' and v['bo'] == 'Anh Dũng' and v['me1'] == v['me2'] != v['lan'] and {v['me1'], v['lan']} < {'Ngọc Hân', 'Thu Hương', 'Thanh Mai'}


def test_drama_film(nghe):
    da = nghe('tong_tai', 'lam', job('''TÊN: Thử
VAI: Bách = tổng tài, giọng Bá Vương; Hoa = nữ chính nghèo; Bà Lý = mẹ chồng; Tín = trợ lý
CẢNH: biệt thự
CÓ: Bách; Hoa
KỂ: Ba năm làm vợ, cô chưa từng được ngồi ăn cùng bàn.
Bách (lạnh): Cô đi đi.
Hoa (khóc): Anh nói thật sao?
Bà Lý (khinh): Còn đứng đó làm gì?
Tín (lo): Chủ tịch, có điện thoại.
Bách (sốc): Ai gọi tôi?'''))
    v = theo_cau(da, ke='ba năm', b1='cô đi', b2='ai gọi', hoa='nói thật', ly='đứng đó', tin='chủ tịch')
    assert v['ke'] == 'Minh Quân' and v['b1'] == v['b2'] == 'Anh Dũng' and v['tin'] in ('Minh Quân', 'Anh Dũng') and v['hoa'] != v['ly'] and {v['hoa'], v['ly']} < {'Ngọc Hân', 'Thu Hương', 'Thanh Mai'}


def test_drama_recordings_in_old_voices_are_not_used():
    """tong_tai/giong_trong_sinh_thu was recorded with voices that are no longer allowed."""
    gd = os.path.join(GOC, 'tong_tai', 'giong_trong_sinh_thu')
    with open(os.path.join(gd, 'loi.json'), encoding='utf-8') as f:
        assert DP.giong_san(gd, json.load(f)['loi']) is None


def test_recordings_in_the_right_voices_are_used(tmp_path):
    import numpy as np
    from scipy.io import wavfile
    loi = [{'ai': None, 'ke': 1, 'loi': 'Hôm ấy trời mưa to.'}, {'ai': 'Mẹ', 'ke': 0, 'nu': 1, 'loi': 'Con ăn cơm chưa?', 'giong': 'Thanh Mai'}]
    for i in range(2):
        wavfile.write(tmp_path / f'{i:02d}.wav', 44100, (np.sin(np.arange(44100) / 20) * 9000).astype(np.int16))
    ghi = lambda *g: (tmp_path / 'kiem_tra.json').write_text(json.dumps([{'cau': l['loi'], 'giong': x} for l, x in zip(loi, g)]), encoding='utf-8')
    ghi('Minh Quân', 'Thanh Mai'); assert len(DP.giong_san(str(tmp_path), loi)) == 2
    ghi('Anh Dũng', 'Thanh Mai'); assert DP.giong_san(str(tmp_path), loi) is None


@pytest.mark.parametrize('xin', ['auto:nu', 'Ngọc Trâm - Nữ, thuyết minh ngọt', 'BV075_streaming', ''])
def test_hand_drawn_film_has_one_narrator(nghe, xin):
    da = nghe('engine', 'tts_all', ['Hôm nay mình kể một chuyện ở quê.', 'Hết rồi nhé.'], xin)
    assert [g for g, _ in da] == ['Minh Quân'] * 2


def test_hand_drawn_film_in_english(nghe):
    da = nghe('engine', 'tts_all', ['This is the story of a small town and the people in it.'], 'Minh Quân')
    assert [g for g, _ in da] == [KE['en']]
