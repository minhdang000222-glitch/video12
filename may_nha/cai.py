"""First-run setup, called by start.bat with the .venv python. Safe to run again: finished steps are skipped."""
import hashlib, os, shutil, subprocess, sys

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAU = os.path.join(GOC, '.venv', 'da_cai.txt')
PH = os.path.join(GOC, '.phim_hay')
PH_KHO, PH_BAN = 'https://github.com/kenhgt247/Phim-hay.git', '6e4d2c6e0134b4d4209656e32a1f874f4ee70699'


def chay(*l, **k):
    return subprocess.run(l, **k).returncode == 0


def thu_vien():
    tep = [os.path.join(GOC, *p) for p in (('requirements.txt',), ('ke_chuyen', 'requirements.txt'), ('may_nha', 'requirements.txt'))]
    ma = hashlib.sha1(b''.join(open(f, 'rb').read() for f in tep)).hexdigest()
    if os.path.exists(DAU) and open(DAU).read() == ma:
        return True
    print('Dang cai thu vien Python (chi lan dau, vai phut)...', flush=True)
    if not chay(sys.executable, '-m', 'pip', 'install', '-q', '--disable-pip-version-check', '-r', tep[2]):
        print('Khong cai duoc thu vien. Kiem tra mang roi chay lai start.bat.')
        return False
    open(DAU, 'w').write(ma)
    return True


def trinh_duyet():
    """The renderers use the installed Google Chrome; without it, download Playwright's Chromium."""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        for k in ({}, {'channel': 'chrome'}):
            try:
                p.chromium.launch(**k).close()
                return True
            except Exception:
                pass
    print('May chua co Google Chrome, dang tai trinh duyet dung phim...', flush=True)
    return chay(sys.executable, '-m', 'playwright', 'install', 'chromium')


def phim_hay():
    """The "Phim hay" renderer lives in another repo; only its phim3 folder is needed."""
    if not os.path.exists(os.path.join(PH, 'phim3', 'studio.py')):
        if os.path.exists(PH):
            print('Thu muc .phim_hay dang do dang. Xoa thu muc do roi chay lai neu can trang "Phim hay".')
            return False
        if not shutil.which('git'):
            print('Chua co Git nen bo qua trang "Phim hay". Cac trang khac dung binh thuong.')
            return False
        print('Dang tai kho hinh "Phim hay" (~60 MB)...', flush=True)
        if not (chay('git', 'clone', '-q', '--filter=blob:none', '--no-checkout', PH_KHO, PH)
                and chay('git', '-C', PH, 'sparse-checkout', 'set', '--no-cone', '/phim3/', '/phan_mem/am_thanh.py')
                and chay('git', '-C', PH, 'checkout', '-q', PH_BAN)):
            print('Khong tai duoc "Phim hay". Cac trang khac dung binh thuong.')
            return False
    return chay(sys.executable, os.path.join(GOC, 'may_nha', 'phim_hay.py'), '--cai', env={**os.environ, 'PYTHONUTF8': '1'})


if __name__ == '__main__':
    if not thu_vien():
        sys.exit(1)
    if not trinh_duyet():
        print('Khong co trinh duyet de ve hinh. Cai Google Chrome roi chay lai.')
        sys.exit(1)
    phim_hay()
