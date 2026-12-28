"""Phim khối 3D (người khối, phố 3D): khoi/phim/<tên>.js -> video dọc 1080x1920.
python khoi/lam_phim.py <tên phim> <thư mục ra>              dựng phim
python khoi/lam_phim.py --xem <tên phim> <thư mục ra> [a b]  xem.jpg: ba hình của mỗi cảnh, từ cảnh a tới b (không cần giọng)
FAKE_TTS=1: thử nhanh không cần giọng."""
import base64, glob, io, json, os, re, subprocess, sys, time, unicodedata
from concurrent.futures import ThreadPoolExecutor

import numpy as np
O = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(O, '..', 'ke_chuyen'), os.path.join(O, '..', 'engine')]
from may_tinh import ffmpeg_exe, utf8  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402
import dung_phim as D  # noqa: E402
FF = ffmpeg_exe(); utf8(); FPS = 30; NHIP = 1.1
log = lambda *a: print(*a, flush=True)  # noqa: E731


# ---- sounds this kind of film needs on top of the shared ones
def _t(d): return np.arange(int(d * D.SR)) / D.SR
def _ga():
    q = []
    for k, (f, d) in enumerate([(620, .09), (680, .08), (1050, .3)]):
        t = _t(d); w = f * (1 + .25 * np.sin(np.pi * t / d)); p = 2 * np.pi * np.cumsum(w) / D.SR
        q += [np.sign(np.sin(p)) * .25 * np.sin(np.pi * t / d) + np.sin(2 * p) * .3 * np.sin(np.pi * t / d), np.zeros(int(.05 * D.SR))]
    return np.concatenate(q) * .34
def _sua():
    t = _t(.16); p = 2 * np.pi * np.cumsum(420 * np.exp(-6 * t) + 160) / D.SR
    return (np.tanh(3 * np.sin(p)) * .6 + np.random.default_rng(2).normal(0, .18, len(t))) * np.sin(np.pi * t / .16) ** .6 * .3
def _keng():
    t = _t(1.3); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-k * t) for f, a, k in ((880, .4, 3), (1764, .3, 4.5), (2690, .22, 6), (4120, .14, 9), (5630, .08, 13))) * .5
def _suyt():
    x = np.random.default_rng(3).normal(0, 1, int(.55 * D.SR)); x = np.diff(x, prepend=0); t = _t(.55); return x * np.minimum(1, t / .05) * np.minimum(1, (.55 - t) / .2) * .05
_cu = D.tieng
D.tieng = lambda ten: {'ga': _ga, 'sua': _sua, 'keng': _keng, 'suyt': _suyt}.get(ten, lambda: _cu(ten))()


def mo(p):
    a = ['--ignore-gpu-blocklist', '--allow-file-access-from-files', '--force-color-profile=srgb']; bo = os.environ.get('BO_VE')
    if os.name == 'nt' and bo == 'd3d11': a += ['--use-angle=d3d11']
    elif os.name == 'nt' and bo != 'phan_mem': a += ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface']
    else: a += ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    try: b = p.chromium.launch(args=a)
    except Exception: b = p.chromium.launch(args=a, channel='chrome')
    pg = b.new_page(); pg.set_default_timeout(120000); loi = []; pg.on('pageerror', lambda e: loi.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and loi.append(m.text)); pg.goto('file:///' + O.replace('\\', '/').lstrip('/') + '/phim.html')
    try: pg.wait_for_function('window.san===1', timeout=60000)
    except Exception: raise RuntimeError('Trang vẽ không mở được: ' + '; '.join(loi)[:500])
    return b, pg, loi


def nhanh(x, k):
    r = subprocess.run([FF, '-v', 'error', '-f', 'f32le', '-ar', str(D.SR), '-ac', '1', '-i', '-', '-af', f'atempo={k}', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def giong(ten, tam):
    os.makedirs(tam, exist_ok=True)
    with sync_playwright() as p:
        b, pg, loi = mo(p); kb = pg.evaluate('t=>nap(t)', ten); log('Phim:', kb['ten'], len(kb['loi']), 'câu')
        G, kt = D.doc_giong(kb['loi'], tam); G = [nhanh(x, NHIP) for x in G]; dai = [round(len(x) / D.SR, 3) for x in G]; nhip = [D.nhip_cau(x) for x in G]
        tl = pg.evaluate('([d,n])=>xep(d,n)', [dai, nhip]); w, env = D.tron_tieng(tl, G, kb['nhac'], 50, tam); b.close(); assert not loi, loi
    subprocess.run([FF, '-v', 'error', '-y', '-i', w, '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', f'{tam}/tieng.m4a'], check=True)
    # chunks end on a cut, so no shot is built twice
    N = round(tl['T'] * FPS); cat = [round(s['t0'] * FPS) for s in tl['shots']]; moc = [0]
    for c in cat:
        if c - moc[-1] >= 6 * FPS and N - c > 2 * FPS: moc.append(c)
    d = {'ten': ten, 'tieu_de': kb['ten'], 'dai': dai, 'nhip': nhip, 'env': env, 'moc': moc + [N], 'T': tl['T'], 'mat_tieng': [k['cau'] for k in kt if k.get('mat_tieng')]}
    json.dump(d, open(f'{tam}/du_lieu.json', 'w', encoding='utf-8'), ensure_ascii=False); log(f"Tiếng xong, phim {tl['T']:.1f}s, {len(moc)} khúc, {len(cat)} cảnh"); return d


def phan(tam, k):
    d = json.load(open(f'{tam}/du_lieu.json', encoding='utf-8')); a, c = d['moc'][k], d['moc'][k + 1]; ra = f'{tam}/hinh_{k:03d}.mp4'; t0 = time.time()
    with sync_playwright() as p:
        b, pg, loi = mo(p); pg.evaluate('async([t,d,n,e])=>{await nap(t);xep(d,n);datEnv(e)}', [d['ten'], d['dai'], d['nhip'], d['env']])
        f = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
                              '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', ra + '.t.mp4'], stdin=subprocess.PIPE)
        for i in range(a, c):
            f.stdin.write(base64.b64decode(pg.evaluate('t=>anhKhung(t,.95)', i / FPS).split(',')[1]))
            if (i - a) % 60 == 0: log(f'khúc {k}: {i - a}/{c - a} ({time.time() - t0:.0f}s)')
        f.stdin.close(); assert f.wait() == 0 and not loi, loi; b.close()
    os.replace(ra + '.t.mp4', ra)


def dung(ten, out):
    t0 = time.time(); tam = f'{out}/_tam'; d = giong(ten, tam); n = len(d['moc']) - 1
    for f in glob.glob(f'{tam}/hinh_*.mp4'): os.remove(f)
    def mot(k):
        for bo in ('', 'd3d11'):
            if subprocess.run([sys.executable, '-u', os.path.abspath(__file__), '--phan', tam, str(k)], env={**os.environ, **({'BO_VE': bo} if bo else {})}).returncode == 0: return
            log(f'khúc {k}: vẽ lại')
        raise RuntimeError(f'Khúc hình {k + 1} vẽ hai lần đều hỏng.')
    with ThreadPoolExecutor(int(os.environ.get('SO_MAY', '3'))) as p: list(p.map(mot, range(n)))
    tep = re.sub(r'[^a-z0-9]+', '_', unicodedata.normalize('NFD', d['tieu_de'].lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()).strip('_')[:50] + '.mp4'
    open(f'{tam}/ds.txt', 'w').write(''.join(f"file 'hinh_{k:03d}.mp4'\n" for k in range(n)))
    subprocess.run([FF, '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tam}/ds.txt', '-i', f'{tam}/tieng.m4a', '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', '-movflags', '+faststart', f'{out}/{tep}'], check=True)
    json.dump({'ok': True, 'loai': 'khoi', 'title': d['tieu_de'], 'seconds': round(d['T'], 1), 'file': tep, 'cau_mat_tieng': d['mat_tieng'], 'phut_dung': round((time.time() - t0) / 60, 1)}, open(f'{out}/info.json', 'w', encoding='utf-8'), ensure_ascii=False)
    log('Xong', f'{out}/{tep}', f'{time.time() - t0:.0f}s', 'câu mất tiếng:', d['mat_tieng'])


def xem(ten, out, a=0, z=999):
    from PIL import Image
    os.makedirs(out, exist_ok=True); t0 = time.time()
    with sync_playwright() as p:
        b, pg, loi = mo(p); kb = pg.evaluate('t=>nap(t)', ten); tl = pg.evaluate('d=>{const r=xep(d);datEnv([]);return r}', [len(x['loi'].split()) / 4.6 for x in kb['loi']]); s = tl['shots'][a:z]
        w, h, cot = 230, 409, 12; S = Image.new('RGB', (cot * w, -(-len(s) * 3 // cot) * h))
        for i, c in enumerate(s):
            for j, u in enumerate((.12, .5, .93)):
                m = Image.open(io.BytesIO(base64.b64decode(pg.evaluate('t=>anhKhung(t,.9)', c['t0'] + (c['t1'] - c['t0']) * u).split(',')[1]))).resize((w, h), Image.LANCZOS); q = i * 3 + j; S.paste(m, (q % cot * w, q // cot * h))
        S.save(f'{out}/xem.jpg', quality=88); b.close()
    log(f"{len(tl['shots'])} cảnh, phim khoảng {tl['T']:.0f}s, xem {len(s)} cảnh hết {time.time() - t0:.0f}s", loi[:5])


if __name__ == '__main__':
    A = sys.argv[1:]
    if A[0] == '--xem': xem(A[1], A[2], *map(int, A[3:5]))
    elif A[0] == '--phan': phan(A[1], int(A[2]))
    else: dung(A[0], A[1])
