# -*- coding: utf-8 -*-
"""CapCut text-to-speech, ported from VIORA (scripts/capcut_common_task_client.py + capcutAppService.ts).

python engine/capcut_tts.py "Xin chào" "Minh Quân" out.wav

Voices live in giong_capcut.json, under the same names VIORA shows: the only ones any film may use. Who gets which is decided in quy_tac_giong.py.
Finished lines are cached in .du_lieu/giong, so re-rendering a script does not call CapCut again."""
import base64, hashlib, json, os, random, secrets, subprocess, sys, threading, time, unicodedata, uuid
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlencode

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from may_tinh import ffmpeg_exe, utf8  # noqa: E402

DATA = os.environ.get('DU_LIEU') or os.path.join(os.path.dirname(HERE), '.du_lieu')
BASE = 'https://editor-api-sg.capcutapi.com'
SR = 44100
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

# ------------------------------------------------------------------ voices
GIONG = json.load(open(os.path.join(HERE, 'giong_capcut.json'), encoding='utf-8'))
_THEO_TEN = {g['ten'].lower(): g for g in GIONG}
# Voices that are no longer used, by name or CapCut code: scripts that still name them get the nearest voice of the pool.
TEN_CU = {
    'Hải Đăng': 'Minh Quân', 'Quốc Tuấn': 'Minh Quân', 'Phạm Tuyên': 'Anh Dũng', 'Xuân Vĩnh': 'Anh Dũng',
    'Thiện Minh': 'Anh Dũng', 'Thanh Bình': 'Anh Dũng', 'Minh Đức': 'Anh Dũng', 'Thiền Tâm Đức': 'Anh Dũng',
    'Adam bựa': 'Minh Quân', 'Adam': 'Minh Quân', 'Quang Sơn': 'Anh Dũng', 'Thái Sơn': 'Anh Dũng',
    'Minh Triết': 'Anh Dũng', 'Đức Trí': 'Anh Dũng', 'Đoan Trang': 'Thanh Mai', 'Ngọc Huyền': 'Ngọc Hân',
    'Trúc Ly': 'Ngọc Hân', 'Ngọc Linh': 'Thu Hương', 'Mai Anh': 'Thanh Mai', 'Ngọc Trân': 'Ngọc Hân',
    'Thùy Dung': 'Thanh Mai', 'Thục Đoan': 'Thu Hương', 'Mỹ Duyên': 'Ngọc Hân', 'Kim Thanh': 'Thanh Mai',
    'Bé Bông': 'Ngọc Hân', 'Ngọc Trâm': 'Ngọc Hân', 'BV421_vivn_streaming': 'Ngọc Hân', 'Hoàng Khôi': 'Minh Quân', 'Bá Vương': 'Anh Dũng', 'Robot AI': 'Minh Quân',
    'Ánh Dương': 'Ngọc Hân', 'Diệu Linh': 'Thu Hương', 'Quỳnh Anh': 'Thu Hương', 'Phương Thảo': 'Thu Hương', 'Bảo Ngọc': 'Thanh Mai',
    'Hà My': 'Ngọc Hân', 'Khánh Vy': 'Thu Hương', 'Thảo Tiên': 'Ngọc Hân', 'Gia Hân': 'Ngọc Hân',
    'Ryan': 'Jake', 'BV504_streaming': 'Jake', 'Henry': 'Dorian', 'BV516_streaming': 'Dorian', 'George': 'Dorian', 'en_male_narration': 'Dorian',
}
_KHOA_GIONG = {**{k.lower(): _THEO_TEN[v.lower()] for k, v in TEN_CU.items()}, **{g['ma'].lower(): g for g in GIONG}, **_THEO_TEN}


def nhan(g):
    """Display label, same shape as VIORA: 'Minh Quân - Nam trẻ, tự tin'."""
    return f"{g['ten']} - {g['mo_ta']}"


def tra_giong(ten):
    """The pool voice for a name, a label or a CapCut code (old ones too), or None when nothing is close."""
    s = unicodedata.normalize('NFC', str(ten or '')).strip().lower()
    if s.startswith('auto:'):
        return _THEO_TEN['ngọc hân' if s in ('auto:nu', 'auto:nữ') else 'minh quân']
    # Longest name wins, so "Minh Quân cao" is Minh Quân and "BV075_streaming_x_dsp" is BV075_streaming.
    khop = [(len(k), k, g) for k, g in _KHOA_GIONG.items() if k in s]
    return max(khop, key=lambda x: x[:2])[2] if khop else None


def tim_giong(ten, mac_dinh='Minh Quân'):
    return tra_giong(ten) or _THEO_TEN[mac_dinh.lower()]


# ------------------------------------------------------------------ request signing (same as VIORA)
DEVICE = {
    'aid': '359289', 'app_name': 'CapCut', 'appvr': '8.7.0', 'version_name': '8.7.0', 'version_code': '8.7.0',
    'channel': 'capcutpc_google', 'device_platform': 'mac', 'device_type': 'MacBookPro17,1',
    'device_brand': 'MacBookPro17,1', 'os_version': '15.7.4', 'region': 'VN', 'loc': 'VN', 'lan': 'vi-VN', 'pf': '3',
}
MODELS = ['MacBookAir10,1', 'MacBookPro17,1', 'MacBookPro18,1', 'MacBookPro18,3', 'Mac14,2', 'Mac14,7', 'Mac14,9',
          'Mac14,15', 'Mac15,3', 'Mac15,6', 'Mac15,12', 'Mac16,1', 'Mac16,6']
PEM = """MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAmTd34Lw4b7IuldSXh/zY
CMla+ITdGG5TeWz6ad+OySd4r+IrY45AoqrYUxhQ2dl+7z+i7r/5vEa8rr39BYfB
8AGMQLmZA8HmgpWBsqrn/V6daUALkKnkLb70Fn32CJigIuGXAYqxUdGuI340aC+0
v5Es3puJsHyzf01/AelE4Cdc6bZhQrASJLBh8R3BQToYClmDVSDUQk28o8sl/guA
Z4n303Vj+6Siv1HayPCdV6kpVVnMBAG4+umUbwGmn132N3fgpzLarFF3XyWmS1zh
D/J07iM/rP8GDO9IskHNHd2phrO0G6KzrcFAnTBHjVv+hCBEfzN/no3FNA9AuC36
mwIDAQAB"""


def _der(d, p):
    n = d[p + 1]; p += 2
    if n & 0x80:
        k = n & 0x7F; n = int.from_bytes(d[p:p + k], 'big'); p += k
    return d[p:p + n], p + n


def _khoa():
    ngoai, _ = _der(base64.b64decode(PEM), 0)
    _, p = _der(ngoai, 0)
    bit, _ = _der(ngoai, p)
    rsa, _ = _der(bit[1:], 0)
    n, p = _der(rsa, 0)
    e, _ = _der(rsa, p)
    return int.from_bytes(n, 'big'), int.from_bytes(e, 'big')


RSA_N, RSA_E = _khoa()


def _rsa(s):
    m = s.encode(); k = (RSA_N.bit_length() + 7) // 8
    dem = bytes(secrets.randbelow(255) + 1 for _ in range(k - len(m) - 3))
    return base64.b64encode(pow(int.from_bytes(b'\0\2' + dem + b'\0' + m, 'big'), RSA_E, RSA_N).to_bytes(k, 'big')).decode()


def _gon(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':'))


def _md5(s):
    return hashlib.md5(s.encode()).hexdigest()


def _post(ss, dev, path, query, body):
    b = _gon(body); now = str(int(time.time())); vet = uuid.uuid4().hex
    r = ss.post(f'{BASE}{path}?{urlencode(query)}', data=b.encode(), timeout=30, headers={
        'content-type': 'application/json', 'appvr': dev['appvr'], 'ch': dev['channel'], 'device-time': now,
        'lan': dev['lan'], 'loc': dev['loc'], 'pf': dev['pf'], 'sign-ver': '1', 'tdid': dev['tdid'], 'x-ss-stub': _md5(b),
        'x-ss-dp': dev['aid'], 'x-khronos': now, 'x-tt-trace-id': f'00-{vet}-{vet[:16]}-01',
        'user-agent': 'Cronet/TTNetVersion:1d7cc3b1 2025-07-16 QuicVersion:52c2b40d 2025-04-03',
        'accept-encoding': 'gzip, deflate', 'store-country-code': 'vn', 'store-country-code-src': 'did',
        'is-dispatch-us-ttp': '0', 'is-app-region-us-ttp': '0', 'app-sdk-version': dev['appvr'], 'appid': dev['aid'],
        'sign': _md5(f"9e2c|{path[-7:]}|3|{dev['appvr']}|{now}|{dev['tdid']}|11ac")})
    r.raise_for_status()
    return r.json()


# ------------------------------------------------------------------ device pool (VIORA: 50 slots, own salt per machine)
class Kho:
    def __init__(self, n=50):
        self.f = os.path.join(DATA, 'capcut-device-pool.json'); self.n = n; self.khoa = threading.Lock(); self.nghi = {}
        try:
            d = json.load(open(self.f, encoding='utf-8')); self.salt, self.doi = d['salt'], dict(d.get('gens') or {})
        except Exception:
            self.salt, self.doi = secrets.token_hex(16), {}; self._luu()

    def _luu(self):
        try:
            os.makedirs(DATA, exist_ok=True); t = f'{self.f}.{os.getpid()}.tmp'
            with open(t, 'w', encoding='utf-8') as fh:
                json.dump({'salt': self.salt, 'gens': self.doi}, fh)
            os.replace(t, self.f)
        except OSError:
            pass

    def lay(self, da_thu):
        with self.khoa:
            san = [i for i in range(self.n) if self.nghi.get(i, 0) <= time.monotonic()] or list(range(self.n))
            i = random.choice([x for x in san if x not in da_thu] or san); g = int(self.doi.get(str(i), 0))
        r = random.Random(f'capcut-device|{self.salt}:{i}:{g}'); so = lambda k: ''.join(str(r.randint(0, 9)) for _ in range(k))
        m = r.choice(MODELS)
        return i, g, {**DEVICE, 'device_type': m, 'device_brand': m, 'device_id': '903' + so(16), 'iid': '765' + so(16), 'tdid': '178' + so(14)}

    def bo(self, i, g):
        with self.khoa:
            if int(self.doi.get(str(i), 0)) == g:
                self.doi[str(i)] = g + 1; self._luu()

    def cho_nghi(self, i):
        with self.khoa:
            self.nghi[i] = time.monotonic() + 120


_KHO = None
_KHOA = threading.Lock()


def kho():
    global _KHO
    with _KHOA:
        _KHO = _KHO or Kho()
    return _KHO


class LoiNoiDung(RuntimeError):
    """CapCut rejected the text or the voice itself: retrying cannot help."""


def _loi_han(code, msg):
    code, msg = str(code or ''), str(msg or '')
    if code == '40402004' or 'TTSInvalidSpeaker' in msg:
        return 'Giọng CapCut này không còn dùng được, hãy chọn giọng khác.'
    if code == '23080' or 'text is empty' in msg.lower():
        return 'Câu rỗng, không có gì để đọc.'
    if code == '40402002' or 'TTSInvalidText' in msg:
        return 'CapCut từ chối câu này (ký tự lạ hoặc không phải tiếng Việt).'


def _xin_link(chu, g, han):
    import requests
    xml = chu.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;').replace("'", '&apos;')
    ssml = ('<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">\n'
            f'    <voice name="{g["ma"]}" mock_tone_info="" platform="sami" resource_id="{g["tai_nguyen"]}" emotion="" emotion_scale="0" '
            'style="" role="" moyin_emotion="" is_clone_tone="false" need_subtitle_timestamp="false">\n'
            f'        <prosody rate="1.0">{xml}</prosody>\n    </voice>\n</speak>')
    babi = {'feature_entrance': 'editor', 'feature_entrance_detail': 'editor-feature-text_to_speech', 'feature_key': 'text_to_speech', 'scenario': 'video_editor'}
    extra = _gon({'benefit_info': {}}); da_thu = set(); loi = ''
    for lan in range(12):
        if time.monotonic() > han:
            break
        if lan:
            time.sleep(random.uniform(.3, .8))
        i, doi, dev = kho().lay(da_thu); da_thu.add(i)
        q = {k: dev[k] for k in ('app_name', 'device_type', 'os_version', 'channel', 'version_name', 'device_brand', 'device_id', 'iid', 'version_code', 'device_platform', 'aid')}
        try:
            with requests.Session() as ss:
                p = {'audio_format': 'mp3', 'babi_param': _gon(babi), 'credit_disable': False, 'extra_info': extra, 'need_merge_voice': False,
                     'need_subtitle_timestamp': False, 'scene': 'text_to_speech', 'ssml': ssml,
                     'sign': _rsa(f"appid:{dev['aid']}&did:{dev['device_id']}&creditDisable:false&ssml:{_md5(ssml)}&extraInfo:{extra}")}
                j = _post(ss, dev, '/lv/v1/common_task/new', {**q, 'region': dev['region'], 'babi_param': _gon(babi)}, {
                    'bind_id': str(uuid.uuid4()), 'can_queue': True, 'enter_from': 'text_to_speech',
                    'tasks': [{'context': str(uuid.uuid4()), 'payload': _gon(p), 'req_key': 'sami_text_to_speech', 'task_version': 'v3'}]})
                viec = ((j.get('data') or {}).get('tasks') or [None])[0]
                if str(j.get('ret')) != '0' or not viec or not viec.get('token'):
                    loi = f"ret={j.get('ret')} {j.get('errmsg', '')}"
                    if str(j.get('ret')) == '-6' or 'shark' in loi.lower():
                        kho().bo(i, doi); continue
                    raise RuntimeError(loi)
                n = 0
                while time.monotonic() < han:
                    time.sleep((.35, .5, .7, 1, 1.2)[min(n, 4)]); n += 1
                    j = _post(ss, dev, '/lv/v1/common_task/query', q, {'tasks': [{'bind_id': '', 'id': viec['id'], 'req_key': 'sami_text_to_speech', 'task_version': 'v3', 'token': viec['token']}]})
                    t = ((j.get('data') or {}).get('tasks') or [{}])[0]
                    if t.get('status') == 'succeed':
                        return json.loads(t['payload'])['audio_subtitles'][0]['speech_url']
                    if t.get('status') == 'failed':
                        m = t.get('err_msg') or t.get('detail_info') or ''
                        if _loi_han(t.get('err_code'), m):
                            raise LoiNoiDung(_loi_han(t.get('err_code'), m))
                        raise RuntimeError(f"{t.get('err_code')} {m}")
        except LoiNoiDung:
            raise
        except Exception as e:
            loi = str(e)[:200]; kho().cho_nghi(i)
    raise RuntimeError('CapCut chưa trả giọng đọc: ' + (loi or 'quá giờ'))


def _tai(url, f):
    import requests
    for k in range(3):
        try:
            r = requests.get(url, headers={'User-Agent': UA}, timeout=45); r.raise_for_status()
            if len(r.content) < 64:
                raise RuntimeError('tệp tiếng rỗng')
            with open(f, 'wb') as fh:
                fh.write(r.content)
            return
        except Exception:
            if k == 2:
                raise
            time.sleep(.7 * (k + 1))


def doc(chu, giong, ra, han_giay=120):
    """Read one line into a mono 44.1 kHz WAV file."""
    g = tim_giong(giong['ma'] if isinstance(giong, dict) else giong)      # last gate: nothing outside the pool is ever sent
    chu = ''.join(c for c in unicodedata.normalize('NFC', chu) if unicodedata.category(c) != 'Cf').strip()
    if not any(c.isalnum() for c in chu):
        raise LoiNoiDung('Câu rỗng, không có gì để đọc.')
    d = os.path.join(DATA, 'giong'); os.makedirs(d, exist_ok=True)
    mp3 = os.path.join(d, hashlib.sha1(_gon([g['ma'], g['tai_nguyen'], chu]).encode()).hexdigest() + '.mp3')
    if not os.path.exists(mp3):
        t = f'{mp3}.{uuid.uuid4().hex[:8]}.tmp'
        try:
            _tai(_xin_link(chu, g, time.monotonic() + han_giay), t); os.replace(t, mp3)
        finally:
            if os.path.exists(t):
                os.remove(t)
    k = 2 ** (g.get('cao', 0) / 12); loc = f'aresample={SR},highpass=f=25'
    if k != 1:                                                     # shift pitch and formants, keep the length
        loc += f',asetrate={round(SR * k)},aresample={SR}'
    if g.get('nhip', 1) / k != 1:
        loc += f",atempo={g.get('nhip', 1) / k:.5f}"
    r = subprocess.run([ffmpeg_exe(), '-v', 'error', '-y', '-i', mp3, '-vn', '-af', loc, '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', ra], capture_output=True)
    if r.returncode:
        os.remove(mp3)                                             # damaged download: fetch it again next time
        raise RuntimeError('Không giải mã được tiếng: ' + r.stderr.decode('utf-8', 'replace')[-200:])
    return ra


def doc_nhieu(viec, xong=None, luong=3):
    """viec: [(text, voice, wav path)] -> list of None or the exception for that line. Three at a time, like a person queueing lines."""
    def mot(x):
        i, (chu, g, ra) = x
        try:
            doc(chu, g, ra); e = None
        except Exception as ex:
            e = ex
        if xong:
            xong(i, e)
        return e
    with ThreadPoolExecutor(luong) as p:
        return list(p.map(mot, enumerate(viec)))


if __name__ == '__main__':
    utf8(); g = tim_giong(sys.argv[2]); print(nhan(g), '->', doc(sys.argv[1], g, sys.argv[3]))
