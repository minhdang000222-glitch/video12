# -*- coding: utf-8 -*-
"""Tạo đoạn nghe thử cho mọi giọng CapCut.
Chạy: python engine/nghe_thu.py out_dir   -> out_dir/g_XX.m4a + out_dir/giong.json"""
import json, os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import capcut_tts as CC  # noqa: E402
from may_tinh import ffmpeg_exe, utf8  # noqa: E402

CAU = 'Xin chào, đây là giọng đọc của phim. Ngày mai trời lại sáng, mình cùng nhau đi tiếp nhé!'
CAU_ANH = 'Hello, this is the voice of the film. The sun comes up again tomorrow, so let us keep going together!'


def main(out):
    utf8()
    os.makedirs(out, exist_ok=True)
    wav = [os.path.join(out, f'g_{i:02d}.wav') for i in range(len(CC.GIONG))]
    meta = []
    for g, w, e in zip(CC.GIONG, wav, CC.doc_nhieu([(CAU_ANH if g.get('ngon') == 'en' else CAU, g, w) for g, w in zip(CC.GIONG, wav)])):
        if e:                                       # một giọng lỗi thì bỏ qua, làm tiếp giọng khác
            print('LOI', g['ten'], e, flush=True)
            continue
        m4a = w[:-4] + '.m4a'
        subprocess.run([ffmpeg_exe(), '-v', 'error', '-y', '-i', w, '-c:a', 'aac', '-b:a', '96k', m4a], check=True)
        os.remove(w)
        meta.append({'label': CC.nhan(g), 'file': os.path.basename(m4a)})
        print('OK', g['ten'], flush=True)
    if not meta:
        sys.exit('Không tạo được giọng nào')
    with open(os.path.join(out, 'giong.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'nghe_thu')
