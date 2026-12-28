"""Offline tests: voice names used by the pages and engines, voice lookup, and what happens when CapCut fails."""
import os, re, sys

import numpy as np
import pytest
from scipy.io import wavfile

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(GOC, 'ke_chuyen'), os.path.join(GOC, 'engine')]
import capcut_tts as CC  # noqa: E402
import dung_phim as DP  # noqa: E402

TEN = {g['ten'] for g in CC.GIONG}


def doc(*p):
    with open(os.path.join(GOC, *p), encoding='utf-8') as f:
        return f.read()


def test_catalogue_is_consistent():
    assert len(TEN) == len(CC.GIONG)
    assert set(CC.TEN_CU.values()) <= TEN
    assert all(g['gioi'] in ('nam', 'nu') and g['ma'] and (g['tai_nguyen'].isdigit() or g.get('ngon') == 'en') for g in CC.GIONG)


@pytest.mark.parametrize('tep', ['anime/vai.js', 'anime/may.js', 'anime/ghep_vai.js', 'tong_tai/may.js', 'ke_chuyen/may_dien.js'])
def test_role_voices_exist(tep):
    s = doc(*tep.split('/'))
    ten = re.findall(r"giong:\s*'([^']+)'", s)
    for khoi in re.findall(r'(?:G_NAM|G_NU|NAM_|NU_)\s*=\s*\[([^\]]+)\]', s) + re.findall(r'const GIONG = \{([^}]+)\}', s):
        ten += re.findall(r"'([^']+)'", khoi)
    assert ten and set(ten) <= TEN, set(ten) - TEN


@pytest.mark.parametrize('tep,mau', [('anime.html', r"for\(const g of\[([^\]]+)\]"), ('ke_chuyen.html', r'const GIONG = \[([^\]]+)\]')])
def test_page_voice_lists_exist(tep, mau):
    ten = re.findall(r"'([^']+)'", re.search(mau, doc('web', 'src', tep)).group(1))
    assert len(ten) > 10 and set(ten) <= TEN, set(ten) - TEN


@pytest.mark.parametrize('xin,ra', [
    ('Minh Quân trầm', 'Minh Quân trầm'), ('minh quân', 'Minh Quân'), ('Ngọc Trâm - Nữ, thuyết minh ngọt', 'Ngọc Trâm'),
    ('auto:nam', 'Minh Quân'), ('auto:nu', 'Ngọc Trâm'), ('BV560_streaming', 'Anh Dũng'), ('Hải Đăng', 'Minh Quân'),
    ('giọng Bá Vương nhé', 'Bá Vương'), ('không có giọng này', 'Anh Dũng'), ('', 'Anh Dũng'), (None, 'Anh Dũng')])
def test_voice_lookup(xin, ra):
    assert CC.tim_giong(xin)['ten'] == ra


def ghi(p):
    wavfile.write(p, 44100, (np.sin(np.arange(44100) / 20) * 9000).astype(np.int16))


def test_block_film_voices_and_speakers_exist():
    tep = [t for t in os.listdir(os.path.join(GOC, 'khoi', 'phim')) if t.endswith('.js') and t not in ('kich_ban.js', 'nhan_vat.js')]      # kich_ban.js picks its voices from the script, nhan_vat.js is a silent character sheet
    assert tep
    for t in tep:
        s = doc('khoi', 'phim', t)
        vai = dict(re.findall(r"(\w+):\s*'([^']+)'", re.search(r"\n  giong: \{([^}]+)\}", s).group(1)))
        assert vai and set(vai.values()) <= TEN, (t, set(vai.values()) - TEN)
        assert set(re.findall(r"\{ ai: '(\w+)'", s)) <= set(vai), t


def test_failed_line_is_retried_then_reported_as_silent(tmp_path, monkeypatch):
    lan = {}

    def gia(chu, g, ra, **k):
        lan[chu] = lan.get(chu, 0) + 1
        if 'hỏng' in chu or ('chập chờn' in chu and lan[chu] == 1):
            raise RuntimeError('mất mạng')
        ghi(ra)
    monkeypatch.setattr(CC, 'doc', gia)
    tieng, bc = DP.doc_giong([{'loi': c, 'giong': 'Minh Quân'} for c in ('câu tốt', 'câu chập chờn', 'câu hỏng')], str(tmp_path))
    assert [b['mat_tieng'] for b in bc] == [False, False, True]
    assert len(tieng) == 3 and abs(tieng[2]).max() == 0 and abs(tieng[0]).max() > .1
    assert sorted(lan.values()) == [1, 2, 2]


def test_film_stops_when_no_line_can_be_read(tmp_path, monkeypatch):
    def gia(*a, **k):
        raise RuntimeError('mất mạng')
    monkeypatch.setattr(CC, 'doc', gia)
    with pytest.raises(RuntimeError, match='CapCut'):
        DP.doc_giong([{'loi': 'một câu', 'giong': 'Minh Quân'}], str(tmp_path))


def test_text_without_words_is_refused(tmp_path):
    with pytest.raises(CC.LoiNoiDung):
        CC.doc('...', 'Minh Quân', str(tmp_path / 'a.wav'))


def test_no_previous_owner_branding():
    """Films and pages must only show the brand in web/src/thuong_hieu.js (README and the Phim hay download link name the source)."""
    cam = re.compile(r'hải dương|duhochaiduong|bùi văn bắc|hdvetay|hdvt|0912 434 666|kenh"?: ?"?Bắc', re.I)
    bo = {'.git', '.venv', '.du_lieu', '.phim_hay', 'tests', '__pycache__', 'thanh_pham', 'kho', 'node_modules'}
    dinh = []
    for d, con, tep in os.walk(GOC):
        con[:] = [c for c in con if c not in bo]
        for t in tep:
            if t.endswith(('.js', '.mjs', '.cjs', '.html', '.py', '.json', '.txt', '.md', '.yml', '.toml', '.bat')) and t != 'CLAUDE.md' and cam.search(doc(d, t)):
                dinh.append(t)
    assert not dinh


def test_script_film_voices_exist():
    s = doc('khoi', 'kich_ban.js'); khoi = re.search(r"const GIONG = \{(.+?)\n\};", s, re.S).group(1)
    ten = set(re.findall(r"'([^']+)'", khoi)); assert len(ten) > 12 and ten <= TEN, ten - TEN
