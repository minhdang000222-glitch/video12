"""The locked voice rule: one narrator per language, characters only from the pool of that language."""
import os, re, subprocess, sys

import pytest

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(GOC, 'ke_chuyen'), os.path.join(GOC, 'engine')]
import capcut_tts as CC  # noqa: E402
import quy_tac_giong as QT  # noqa: E402

VI = {'Anh Dũng': 'BV560_streaming', 'Ngọc Hân': 'BV074_streaming', 'Minh Quân': 'BV075_streaming', 'Thu Hương': 'vi_female_huong', 'Thanh Mai': 'BV562_streaming'}
EN = {'Dorian': 'en_male_cs_emo_v2_mars_bigtts', 'Giọng nam năng động II': 'en_male_campaign_jamal_moon_bigtts', 'Jake': 'en_us_006',
      'Chloe': 'BV503_streaming', 'Emma': 'en_us_001', 'Grace': 'BV502_streaming'}
KE = {'vi': 'Minh Quân', 'en': 'Giọng nam năng động II'}
CAU = {'vi': 'Hôm ấy trời mưa rất to, tôi chạy về nhà.', 'en': 'It was raining that day and I ran back to the house.'}


def dong(ai, ngon='vi', ke=0, **k):
    return {'ai': ai, 'ke': ke, 'loi': CAU[ngon], **k}


def ten(loi, job=None):
    return [l['giong'] for l in QT.phan_giong(loi, job)]


def test_catalogue_holds_exactly_the_eleven_voices_without_effects():
    assert {g['ten']: g['ma'] for g in CC.GIONG if g.get('ngon', 'vi') == 'vi'} == VI
    assert {g['ten']: g['ma'] for g in CC.GIONG if g.get('ngon') == 'en'} == EN
    assert not any('cao' in g or 'nhip' in g for g in CC.GIONG)


@pytest.mark.parametrize('ngon', ['vi', 'en'])
@pytest.mark.parametrize('xin', ['', 'Bé Bông', 'Ngọc Hân', 'Ryan', 'BV504_streaming', 'BV075_streaming_demon_dsp', 'Thanh Mai', 'Emma'])
def test_narrator_is_fixed_whatever_the_script_or_job_asks(ngon, xin):
    job = {'giong_ke': xin, 'narrator_voice': xin, 'narrator_voice_name': xin, 'voice': xin}
    assert ten([dong('Tôi', ngon, 1, giong=xin, ep=1), dong(None, ngon, 1, giong=xin)], job) == [KE[ngon]] * 2


def test_language_follows_the_spoken_text_not_the_requested_voice():
    assert ten([dong(None, 'en', 1)], {'narrator_voice': 'BV075_streaming'}) == [KE['en']]
    assert ten([dong(None, 'vi', 1)], {'narrator_voice': EN[KE['en']]}) == [KE['vi']]
    # one short line without accents does not split the film into two languages
    assert ten([dong(None, 'vi', 1), {'ai': 'Nam', 'ke': 0, 'loi': 'OK!'}])[1] in VI
    assert QT.ngon_ngu(['OK!'], {'narrator_voice': EN[KE['en']]}) == 'en' and QT.ngon_ngu(['OK!']) == 'vi'


@pytest.mark.parametrize('ngon,pool', [('vi', VI), ('en', EN)])
def test_characters_get_different_voices_of_their_gender_and_keep_them(ngon, pool):
    nguoi = [('Bố', 0), ('Mẹ', 1), ('Lan', 1), ('Bà', 1)]
    loi = [dong(None, ngon, 1)] + [dong(a, ngon, nu=nu) for _ in range(3) for a, nu in nguoi]
    ra = QT.phan_giong(loi)
    cua = {}
    for l in ra[1:]:
        cua.setdefault(l['ai'], set()).add(l['giong'])
    assert all(len(v) == 1 for v in cua.values())
    dung = {a: next(iter(v)) for a, v in cua.items()}
    assert len(set(dung.values())) == 4 and set(dung.values()) <= set(pool)
    assert KE[ngon] not in dung.values()                      # a free voice is taken before the narrator's
    gioi = {g['ten']: g['gioi'] for g in CC.GIONG}
    assert [gioi[dung[a]] for a, _ in nguoi] == ['nam', 'nu', 'nu', 'nu']


def test_a_male_narrator_speaks_his_own_lines_with_the_narrator_voice():
    assert ten([dong('Tôi', ke=1), dong('Bạn', nu=0, giong='Minh Quân'), dong('Tôi', nu=0, giong='Anh Dũng', ep=1)]) == ['Minh Quân', 'Anh Dũng', 'Minh Quân']


@pytest.mark.parametrize('khong_ten', [None, 'ke'])          # the drama and anime readers call a nameless narrator 'ke'
def test_two_men_differ_even_if_one_shares_the_voice_of_a_narrator_outside_the_story(khong_ten):
    assert ten([dong(khong_ten, ke=1), dong('Khang', nu=0, giong='Anh Dũng'), dong('Phong', nu=0, giong='Anh Dũng')]) == ['Minh Quân', 'Anh Dũng', 'Minh Quân']


def test_a_woman_who_narrates_keeps_a_female_voice_in_dialogue():
    a, b, c = ten([dong('Tôi', ke=1, nu=1), dong('Tôi', nu=1), dong('Tôi', nu=1)])
    assert a == 'Minh Quân' and b == c and b in ('Ngọc Hân', 'Thu Hương', 'Thanh Mai')


@pytest.mark.parametrize('ngon,xin,ra', [
    ('vi', 'Bé Bông', 'Ngọc Hân'), ('vi', 'Ngọc Trâm', 'Ngọc Hân'), ('vi', 'BV421_vivn_streaming', 'Ngọc Hân'), ('vi', 'Bá Vương', 'Anh Dũng'), ('vi', 'Thanh Mai trầm', 'Thanh Mai'),
    ('vi', 'Thu Hương già', 'Thu Hương'), ('vi', 'Emma', 'Thu Hương'), ('vi', 'Jake', 'Minh Quân'), ('en', 'Ryan', 'Jake'), ('en', 'Henry', 'Dorian'), ('en', 'BV516_streaming', 'Dorian'),
    ('en', 'George', 'Dorian'), ('en', 'Chloe cao', 'Chloe'), ('en', 'Thanh Mai', 'Grace'), ('en', 'Minh Quân', 'Jake')])
def test_voice_outside_the_pool_becomes_the_nearest_one(ngon, xin, ra):
    assert ten([dong('A', ngon, giong=xin, ep=1)]) == [ra]


def test_unknown_voice_falls_back_by_gender():
    gioi = {g['ten']: g['gioi'] for g in CC.GIONG}
    assert gioi[ten([dong('A', nu=1, giong='không có')])[0]] == 'nu' and gioi[ten([dong('A', nu=0, giong='không có')])[0]] == 'nam'
    assert ten([dong('A', 'en', nu=1, giong='multi_female_kiwi_uranus_bigtts')])[0] in ('Chloe', 'Emma', 'Grace')


def test_requested_voice_never_overrides_the_gender_of_the_role():
    assert ten([dong('Mẹ', nu=1, giong='Anh Dũng')])[0] in ('Ngọc Hân', 'Thu Hương', 'Thanh Mai')


def test_voice_written_in_the_script_is_respected_even_when_shared():
    assert ten([dong('A', nu=0, giong='Anh Dũng'), dong('B', nu=0, giong='Anh Dũng', ep=1)])[1] == 'Anh Dũng'


@pytest.mark.parametrize('khoa', ['character_voice_pool', 'voice_pool', 'character_voice_codes', 'voice_codes'])
def test_job_can_narrow_the_pool_but_never_widen_it(khoa):
    hai = [dong('A', nu=1), dong('B', nu=1), dong('C', nu=0)]
    assert ten(hai, {khoa: ['Thu Hương', 'vi_female_huong', 'Bé Bông', 'Ngọc Trâm', 'Emma']}) [:2] == ['Thu Hương'] * 2
    assert set(ten(hai, {khoa: ['Bé Bông', 'Robot AI']})) <= set(VI)
    assert set(ten(hai, {khoa: 'rác'})) <= set(VI)


def test_assigning_twice_changes_nothing():
    loi = [dong(None, ke=1)] + [dong(a, nu=n, giong=g) for a, n, g in (('A', 0, 'Minh Quân'), ('B', 0, 'Anh Dũng'), ('C', 0, 'Minh Quân'), ('D', 1, 'Bé Bông'), ('E', 1, 'Ngọc Hân'), ('F', 1, None), ('G', 1, None))]
    mot = QT.phan_giong(loi)
    assert ten(mot) == [l['giong'] for l in mot]


def test_reading_a_line_with_a_foreign_voice_still_uses_a_pool_voice(tmp_path, monkeypatch):
    xin = []
    monkeypatch.setattr(CC, '_xin_link', lambda chu, g, han: xin.append(g['ma']) or (_ for _ in ()).throw(RuntimeError('dừng')))
    monkeypatch.setattr(CC, 'DATA', str(tmp_path))
    for g in ('Bé Bông', 'BV504_streaming', {'ten': 'Lạ', 'ma': 'BV421_vivn_streaming', 'tai_nguyen': '1'}, {'ten': 'Minh Quân', 'ma': 'BV075_streaming', 'tai_nguyen': '1', 'cao': 3}):
        with pytest.raises(RuntimeError, match='dừng'):
            CC.doc('một câu', g, str(tmp_path / 'a.wav'))
    assert len(xin) == 4 and set(xin) <= {*VI.values(), *EN.values()}


# ------------------------------------------------------------------ nothing else is named anywhere in the repo
CAM = re.compile(r'Bé Bông|Ngọc Trâm|Hoàng Khôi|Bá Vương|Robot AI|Ánh Dương|Diệu Linh|Quỳnh Anh|Phương Thảo|Bảo Ngọc|Hà My|Khánh Vy|Thảo Tiên|Gia Hân|\bRyan\b|\bHenry\b|\bGeorge\b'
                 r'|(?:Minh Quân|Anh Dũng|Thu Hương|Thanh Mai|Jake|Chloe|Grace) (?:trầm|cao|trẻ|già)(?!\w)|BV421|BV504|BV516|_dsp\b|uranus_bigtts|en_male_narration'
                 r'|\b(?:Quốc Tuấn|Phạm Tuyên|Xuân Vĩnh|Thiện Minh|Thanh Bình|Đoan Trang|Ngọc Huyền|Trúc Ly|Hải Đăng)\b')
# where old names may stay: the table that turns them into pool voices, the tests, and the 2026 recordings that are read again before use
DUOC = re.compile(r'^(engine/capcut_tts\.py|tests/|tong_tai/giong_[^/]+/)')


def test_no_other_voice_is_named_in_the_repo():
    tep = subprocess.run(['git', '-C', GOC, 'ls-files', '-co', '--exclude-standard'], capture_output=True, text=True, encoding='utf-8', check=True).stdout.splitlines()
    dinh = []
    for t in tep:
        if DUOC.match(t) or t.startswith(('khoi/three/', 'truong_data/')) or not t.endswith(('.py', '.js', '.mjs', '.cjs', '.html', '.json', '.txt', '.md', '.yml', '.toml', '.bat')):
            continue
        with open(os.path.join(GOC, t), encoding='utf-8') as f:
            dinh += [f'{t}:{i}: {m[0]}' for i, d in enumerate(f, 1) for m in CAM.finditer(d)]
    assert not dinh, '\n'.join(dinh)


def test_no_workflow_installs_another_voice_engine():
    d = os.path.join(GOC, '.github', 'workflows')
    for t in os.listdir(d):
        with open(os.path.join(d, t), encoding='utf-8') as f:
            assert not re.search(r'pip install[^\n]*(vieneu|piper|edge-tts|gtts)', f.read(), re.I), t
