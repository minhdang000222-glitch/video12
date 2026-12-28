"""Phim khối 3D (người khối, phố 3D) -> video dọc 1080x1920.
<phim> là tên phim viết tay trong khoi/phim/ (vd di_lui), hoặc tệp job.json {"script": kịch bản chữ, "giong_ke", "nhac"}.
python khoi/lam_phim.py <phim> <thư mục ra>              dựng trọn trên một máy
python khoi/lam_phim.py --xem <phim> <thư mục ra> [a b]  xem.jpg: ba hình của mỗi cảnh, từ cảnh a tới b (không cần giọng)
python khoi/lam_phim.py --giong <phim> tam               đọc lời, tính giờ -> tam/du_lieu.json, tieng.m4a, bia_doc.jpg, viec.json
python khoi/lam_phim.py --phan tam k                     dựng khúc hình thứ k
python khoi/lam_phim.py --ghep tam <thư mục ra>          ghép hình + tiếng -> mp4, info.json
FAKE_TTS=1: thử nhanh không cần giọng. VE3D="s=.67&m=0&ao=0&b=1024": vẽ nhẹ cho máy không có card đồ họa. PHIM_FPS, SO_KHUC: số hình mỗi giây, số khúc."""
import base64, glob, io, json, os, re, subprocess, sys, threading, time, traceback, unicodedata
from concurrent.futures import ThreadPoolExecutor

VIEC = (sys.argv[1:2] or [''])[0]                    # drawing machines have no sound tools, the joining machine has only ffmpeg
try: import numpy as np
except ImportError: np = None
O = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(O, '..', 'ke_chuyen'), os.path.join(O, '..', 'engine')]
from may_tinh import ffmpeg_exe, utf8  # noqa: E402
if VIEC != '--ghep': from playwright.sync_api import sync_playwright  # noqa: E402
if VIEC not in ('--phan', '--ghep'): import dung_phim as D  # noqa: E402
FF = ffmpeg_exe(); utf8(); FPS = int(os.environ.get('PHIM_FPS', '30')); NHIP = 1.1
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
if VIEC not in ('--phan', '--ghep'):
    _cu = D.tieng
    D.tieng = lambda ten: {'ga': _ga, 'sua': _sua, 'keng': _keng, 'suyt': _suyt}.get(ten, lambda: _cu(ten))()


def mo(p):
    a = ['--ignore-gpu-blocklist', '--allow-file-access-from-files', '--force-color-profile=srgb', '--disable-gpu-watchdog']; bo = os.environ.get('BO_VE'); mt = dict(os.environ); mesa = glob.glob('/usr/share/vulkan/icd.d/lvp_icd*.json')
    if bo == 'egl': a += ['--use-angle=gl-egl', '--disable-accelerated-2d-canvas']; mt['LIBGL_ALWAYS_SOFTWARE'] = '1'
    elif mesa and bo != 'phan_mem': a += ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--disable-accelerated-2d-canvas']; mt.update(VK_ICD_FILENAMES=mesa[0], VK_DRIVER_FILES=mesa[0])
    elif os.name == 'nt' and bo == 'd3d11': a += ['--use-angle=d3d11']
    elif os.name == 'nt' and bo != 'phan_mem': a += ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface']
    else: a += ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    try: b = p.chromium.launch(args=a, env=mt)
    except Exception: b = p.chromium.launch(args=a, env=mt, channel='chrome')
    pg = b.new_page(); pg.set_default_timeout(120000); loi = []; pg.on('pageerror', lambda e: loi.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and loi.append(m.text)); pg.goto('file:///' + O.replace('\\', '/').lstrip('/') + '/phim.html?' + os.environ.get('VE3D', ''))
    try: pg.wait_for_function('window.san===1', timeout=60000)
    except Exception: raise RuntimeError('Trang vẽ không mở được: ' + '; '.join(loi)[:500])
    return b, pg, loi


def nap(pg, phim):
    """phim: a film name, or a job dict with a written script."""
    if isinstance(phim, dict): pg.evaluate('k=>{window.KICH_BAN=k}', {'script': phim['script'], 'giong_ke': phim.get('giong_ke') or ''})
    return pg.evaluate('t=>nap(t)', 'kich_ban' if isinstance(phim, dict) else phim)
def doc_phim(a): return json.load(open(a, encoding='utf-8')) if a.endswith('.json') else a
def canh_treo():
    # a browser that stops giving pictures is ended, so the caller can draw this part again
    m = [time.time(), 150]
    def f():
        while True:
            time.sleep(3)
            if time.time() - m[0] > m[1]: log(f'Bị treo {m[1]} giây, bỏ lượt này'); os._exit(3)
    threading.Thread(target=f, daemon=True).start(); return m


def nhanh(x, k):
    r = subprocess.run([FF, '-v', 'error', '-f', 'f32le', '-ar', str(D.SR), '-ac', '1', '-i', '-', '-af', f'atempo={k}', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def giong(phim, tam):
    t0 = time.time(); os.makedirs(tam, exist_ok=True); job = phim if isinstance(phim, dict) else {}
    with sync_playwright() as p:
        b, pg, loi = mo(p); kb = nap(pg, phim); log('Phim:', kb['ten'], len(kb['loi']), 'câu. Lưu ý:', kb['bao'])
        if not kb['loi']: raise RuntimeError('Kịch bản chưa có câu nào để đọc. Hãy xem kịch bản mẫu.')
        G, kt = D.doc_giong(kb['loi'], tam); G = [nhanh(x, NHIP) for x in G]; dai = [round(len(x) / D.SR, 3) for x in G]; nhip = [D.nhip_cau(x) for x in G]
        tl = pg.evaluate('([d,n])=>xep(d,n)', [dai, nhip]); w, env = D.tron_tieng(tl, G, job.get('nhac') or kb['nhac'], float(job.get('nhac_vol', 50)), tam)
        pg.evaluate('e=>datEnv(e)', env); open(f'{tam}/bia_doc.jpg', 'wb').write(base64.b64decode(pg.evaluate('biaKhung(.92)').split(',')[1])); b.close(); assert not loi, loi
    subprocess.run([FF, '-v', 'error', '-y', '-i', w, '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', f'{tam}/tieng.m4a'], check=True)
    # parts end on a cut, so no shot is built twice
    N = round(tl['T'] * FPS); cat = [round(s['t0'] * FPS) for s in tl['shots']]; moc = [0]; khuc = N / int(os.environ['SO_KHUC']) if os.environ.get('SO_KHUC') else 6 * FPS
    for c in cat:
        if c - moc[-1] >= khuc - .75 * FPS and N - c > 2 * FPS: moc.append(c)
    d = {'phim': phim, 'tieu_de': kb['ten'], 'bao': kb['bao'], 'bai': kb['bai'], 'dai': dai, 'nhip': nhip, 'env': env, 'moc': moc + [N], 'T': tl['T'], 't0': t0, 'fps': FPS, 'mat_tieng': [k['cau'] for k in kt if k.get('mat_tieng')]}
    json.dump(d, open(f'{tam}/du_lieu.json', 'w', encoding='utf-8'), ensure_ascii=False); json.dump(list(range(len(moc))), open(f'{tam}/viec.json', 'w'))
    log(f"Tiếng xong sau {time.time() - t0:.0f}s, phim {tl['T']:.1f}s, {len(moc)} khúc, {len(cat)} cảnh"); return d


def phan(tam, k):
    nhip = canh_treo(); d = json.load(open(f'{tam}/du_lieu.json', encoding='utf-8')); a, c = d['moc'][k], d['moc'][k + 1]; ra = f'{tam}/hinh_{k:03d}.mp4'; t0 = time.time(); fps = d['fps']
    with sync_playwright() as p:
        b, pg, loi = mo(p); nap(pg, d['phim']); pg.evaluate('([d,n,e])=>{xep(d,n);datEnv(e)}', [d['dai'], d['nhip'], d['env']])
        f = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
                              '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', ra + '.t.mp4'], stdin=subprocess.PIPE)
        for i in range(a, c):
            f.stdin.write(base64.b64decode(pg.evaluate('t=>anhKhung(t,.95)', i / fps).split(',')[1])); nhip[:] = [time.time(), 90]
            if (i - a) % 60 == 0: log(f'khúc {k}: {i - a}/{c - a} ({time.time() - t0:.0f}s)')
        nhip[:] = [time.time(), 150]; trong = pg.evaluate('MAT_HINH'); trong and log(f'khúc {k}: {trong} lần hình trống, đã vẽ lại'); f.stdin.close(); assert f.wait() == 0 and not loi, loi; b.close()
    os.replace(ra + '.t.mp4', ra); log(f'khúc {k}: xong {c - a} hình ({time.time() - t0:.0f}s)')


def moi_khuc(tam, n):
    for f in glob.glob(f'{tam}/hinh_*.mp4'): os.remove(f)
    def mot(k):
        for bo in ('', 'd3d11' if os.name == 'nt' else 'egl'):
            if subprocess.run([sys.executable, '-u', os.path.abspath(__file__), '--phan', tam, str(k)], env={**os.environ, **({'BO_VE': bo} if bo else {})}).returncode == 0: return
            log(f'khúc {k}: vẽ lại')
        raise RuntimeError(f'Khúc hình {k + 1} vẽ hai lần đều hỏng.')
    with ThreadPoolExecutor(int(os.environ.get('SO_MAY', '3'))) as p: list(p.map(mot, range(n)))


def ghep(tam, out):
    d = json.load(open(f'{tam}/du_lieu.json', encoding='utf-8')); os.makedirs(out, exist_ok=True); n = len(d['moc']) - 1; thieu = [k for k in range(n) if not os.path.exists(f'{tam}/hinh_{k:03d}.mp4')]
    if thieu: raise RuntimeError(f'Thiếu {len(thieu)} khúc hình, hãy bấm dựng lại.')
    tep = (re.sub(r'[^a-z0-9]+', '_', unicodedata.normalize('NFD', d['tieu_de'].lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()).strip('_')[:50] or 'phim') + '.mp4'
    open(f'{tam}/ds.txt', 'w').write(''.join(f"file 'hinh_{k:03d}.mp4'\n" for k in range(n)))
    subprocess.run([FF, '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tam}/ds.txt', '-i', f'{tam}/tieng.m4a', '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', '-movflags', '+faststart', f'{out}/{tep}'], check=True)
    if os.path.exists(f'{tam}/bia_doc.jpg'): os.replace(f'{tam}/bia_doc.jpg', f'{out}/bia_doc.jpg')
    return {'ok': True, 'loai': 'khoi', 'title': d['tieu_de'], 'seconds': round(d['T'], 1), 'file': tep, 'co_doc': True, 'canh_bao': d['bao'][:30], 'bai': d['bai'][:3000], 'cau_mat_tieng': d['mat_tieng'][:20], 'phut_dung': round((time.time() - d['t0']) / 60, 1)}


def ghi(out, info): os.makedirs(out, exist_ok=True); json.dump(info, open(f'{out}/info.json', 'w', encoding='utf-8'), ensure_ascii=False)
def loi_(e): traceback.print_exc(); return {'ok': False, 'loai': 'khoi', 'error': ('' if isinstance(e, RuntimeError) else 'Máy dựng gặp lỗi, hãy gửi dòng này cho Claude: ') + str(e)[:400]}
def dung(phim, out):
    t0 = time.time(); tam = f'{out}/_tam'; d = giong(phim, tam); moi_khuc(tam, len(d['moc']) - 1); info = ghep(tam, out); ghi(out, info); log('Xong', f"{out}/{info['file']}", f'{time.time() - t0:.0f}s', 'câu mất tiếng:', d['mat_tieng'])


BA_HINH = [float(x) for x in os.environ.get('XEM', '.12 .5 .93').split()]
def xem(ten, out, a=0, z=999):
    from PIL import Image
    os.makedirs(out, exist_ok=True); t0 = time.time()
    with sync_playwright() as p:
        b, pg, loi = mo(p); kb = nap(pg, ten); log(kb['ten'], 'Lưu ý:', kb['bao'], loi[:3]); tl = pg.evaluate('d=>{const r=xep(d);datEnv([]);return r}', [len(x['loi'].split()) / (3.3 if kb['ngon'] == 'en' else 4.9) for x in kb['loi']]); s = tl['shots'][a:z]
        w, h, cot = 230, 409, 12; S = Image.new('RGB', (cot * w, -(-len(s) * len(BA_HINH) // cot) * h))
        for i, c in enumerate(s):
            for j, u in enumerate(BA_HINH):
                m = Image.open(io.BytesIO(base64.b64decode(pg.evaluate('t=>anhKhung(t,.9)', c['t0'] + (c['t1'] - c['t0']) * u).split(',')[1]))).resize((w, h), Image.LANCZOS); q = i * len(BA_HINH) + j; S.paste(m, (q % cot * w, q // cot * h))
        S.save(f'{out}/xem.jpg', quality=88); b.close()
    log(f"{len(tl['shots'])} cảnh, phim khoảng {tl['T']:.0f}s, xem {len(s)} cảnh hết {time.time() - t0:.0f}s", loi[:5])


if __name__ == '__main__':
    A = sys.argv[1:]
    if A[0] == '--xem': xem(doc_phim(A[1]), A[2], *map(int, A[3:5]))
    elif A[0] == '--phan': phan(A[1], int(A[2]))
    else:
        ra = A[-1]
        try:
            if A[0] == '--giong': giong(doc_phim(A[1]), ra)
            elif A[0] == '--ghep': ghi(ra, ghep(A[1], ra))
            else: dung(doc_phim(A[0]), ra)
        except Exception as e: ghi(ra, loi_(e)); sys.exit(1)
