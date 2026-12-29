# -*- coding: utf-8 -*-
"""Phim Hay on this computer, with CapCut voices. The renderer itself comes from github.com/kenhgt247/Phim-hay (.phim_hay).

python may_nha/phim_hay.py --cai           put the CapCut voice list into the downloaded copy (start.bat runs this)
python may_nha/phim_hay.py job.json out    render a film"""
import json, os, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__)); GOC = os.path.dirname(HERE)
PH = os.path.join(GOC, '.phim_hay', 'phim3')
sys.path[:0] = [PH, os.path.join(GOC, 'engine')]
import capcut_tts as CC  # noqa: E402
from may_tinh import ffmpeg_exe, utf8  # noqa: E402
from thuong_hieu import TH  # noqa: E402


def cai():
    """nhan_vat.json holds a voice table and one index per character: swap the table, keep each character's voice type."""
    f = os.path.join(PH, 'nhan_vat.json')
    with open(f, encoding='utf-8') as fh:
        d = json.load(fh)
    cu = [g['vieneu'] for g in d['giong']]; moi = [g['ten'] for g in CC.GIONG]
    if cu == moi:
        return
    for nv in d['nhan_vat']:
        g = nv.get('giong', 0)
        nv['giong'] = moi.index(CC.tim_giong(cu[g] if isinstance(g, int) else g)['ten'])
    d['giong'] = [{'vieneu': t, 'piper': t} for t in moi]
    with open(f, 'w', encoding='utf-8') as fh:
        json.dump(d, fh, ensure_ascii=False, indent=1)


def phan_vai(job):
    """-> a copy of the job with the voice of every character set by engine/quy_tac_giong.py. "Kể" lines are read by one of the characters, the teller."""
    import kho, story
    import quy_tac_giong as QT
    with open(job, encoding='utf-8') as f:
        d = json.load(f)
    xin = d.get('giong') or {}; ke = kho.narrator(); ten = [g['vieneu'] for g in kho.giong]
    goc = [CC.tim_giong(ten[nv['giong']]) for nv in kho.nhan_vat]              # the character's own voice tells man or woman
    loi = QT.phan_giong([{'loi': b[1], 'ai': kho.nhan_vat[b[2]]['ten'], 'ke': int(b[2] == ke), 'nu': int(goc[b[2]]['gioi'] == 'nu'), 'giong': xin.get(kho.nhan_vat[b[2]]['ten']) or goc[b[2]]['ten'],
                          'ep': int(kho.nhan_vat[b[2]]['ten'] in xin)} for b in story.parse(d['script'])[1] if b[1]], d)
    print('\n'.join(QT.nhat_ky(loi)), flush=True)
    d['giong'] = {l['ai']: l['giong'] for l in loi}
    moi = os.path.join(CC.DATA, 'phim_hay', 'job.json')
    os.makedirs(os.path.dirname(moi), exist_ok=True)
    with open(moi, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False)
    return moi


def dung(job, out):
    if not os.path.exists(os.path.join(PH, 'chay_web.py')):
        os.makedirs(out, exist_ok=True)
        with open(os.path.join(out, 'info.json'), 'w', encoding='utf-8') as f:
            json.dump({'ok': False, 'loai': 'phim_hay', 'error': 'Chưa tải được bộ dựng Phim Hay. Nối mạng rồi mở lại start.bat.'}, f)
        return 1
    cai()
    os.environ['PHIM3_HOME'] = home = os.path.join(CC.DATA, 'phim_hay')
    them = os.path.join(GOC, 'phim_hay', 'nhan_vat')               # characters added on the web page
    if os.path.isdir(them):
        shutil.copytree(them, os.path.join(home, 'nhan_vat'), dirs_exist_ok=True)
    if not shutil.which('ffmpeg'):                                 # its sound code calls plain "ffmpeg"
        b = os.path.join(CC.DATA, 'bin'); f = os.path.join(b, 'ffmpeg.exe' if os.name == 'nt' else 'ffmpeg')
        os.makedirs(b, exist_ok=True)
        if not os.path.exists(f):
            shutil.copy2(ffmpeg_exe(), f)
        os.environ['PATH'] = b + os.pathsep + os.environ['PATH']
    out = os.path.abspath(out); job = os.path.abspath(job); os.chdir(PH)
    import chay_web, studio
    job = phan_vai(job)

    class Doc:
        def say(self, engine, text, voice, speed, ra):
            print('giọng', voice, text[:50], flush=True)
            CC.doc(text, voice, str(ra))
    studio.voices = Doc()
    studio.BRAND = TH['kenh'].upper().replace(' · ', '   /   ')
    return chay_web.main(job, out)


if __name__ == '__main__':
    utf8()
    sys.exit(cai() if sys.argv[1] == '--cai' else dung(sys.argv[1], sys.argv[2]))
