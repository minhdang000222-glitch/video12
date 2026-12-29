# -*- coding: utf-8 -*-
"""The one place that decides who speaks with which voice, for every renderer.

- The narrator is fixed: Minh Quân in a Vietnamese film, "Giọng nam năng động II" (Jamal) in an English one.
- Characters take a voice of their gender from the pool of the film's language (giong_capcut.json holds nothing else).
  One character keeps one voice for the whole film, and different characters get different voices while there are enough.
- A script or a job may ask for a voice; whatever breaks these rules is replaced by the nearest voice that does not."""
import re, unicodedata
from collections import Counter

import capcut_tts as CC

POOL = {n: [g for g in CC.GIONG if g.get('ngon', 'vi') == n] for n in ('vi', 'en')}
NGUOI_KE = {'vi': 'BV075_streaming', 'en': 'en_male_campaign_jamal_moon_bigtts'}
# the same kind of person in the other language
TUONG_DUONG = {'Minh Quân': 'Jake', 'Anh Dũng': 'Dorian', 'Ngọc Hân': 'Chloe', 'Thu Hương': 'Emma', 'Thanh Mai': 'Grace',
               'Jake': 'Minh Quân', 'Dorian': 'Anh Dũng', 'Giọng nam năng động II': 'Minh Quân', 'Chloe': 'Ngọc Hân', 'Emma': 'Thu Hương', 'Grace': 'Thanh Mai'}
TU_ANH = set('the is and of you was that this my it with he she what for are we they his her not have but your did be'.split())


def ngon_ngu(cau, job=None):
    """'vi' or 'en', from everything that is spoken in the film, so a voice never reads the other language."""
    s = unicodedata.normalize('NFD', ' '.join(cau).lower()); chu = sum(c.isalpha() for c in s)
    if chu and sum(c == 'đ' or unicodedata.combining(c) > 0 for c in s) / chu > .04:
        return 'vi'
    tu = re.findall(r"[a-z]+", s)
    if len(tu) > 3 and sum(t in TU_ANH for t in tu) / len(tu) > .08:
        return 'en'
    g = next((g for g in (CC.tra_giong((job or {}).get(k)) for k in ('narrator_voice', 'giong_ke', 'voice')) if g), None)      # too short to tell
    return (g or {}).get('ngon', 'vi')


def nguoi_ke(ngon):
    return next(g for g in POOL[ngon] if g['ma'] == NGUOI_KE[ngon])


def pool_cua(job, ngon):
    """The voices characters may use: the job can only narrow the pool, never add to it."""
    xin = set()
    for k in ('character_voice_pool', 'character_voice_codes', 'voice_pool', 'voice_codes'):
        v = (job or {}).get(k)
        xin |= {str(x).strip().lower().removeprefix('capcut:') for x in (v if isinstance(v, (list, tuple)) else str(v or '').split(','))}
    hep = [g for g in POOL[ngon] if g['ten'].lower() in xin or g['ma'].lower() in xin]
    return [g for gioi in ('nam', 'nu') for g in ([x for x in hep if x['gioi'] == gioi] or [x for x in POOL[ngon] if x['gioi'] == gioi])]


def phan_giong(loi, job=None):
    """loi: lines {loi, ai: who, ke: 1 for narration, nu: 1 for a woman, giong: voice of the role, ep: 1 when the script names that voice}.
    -> the same lines with "giong" set to the name of the voice that will read them."""
    ngon = ngon_ngu([l['loi'] for l in loi], job); ke = nguoi_ke(ngon); pool = pool_cua(job, ngon)
    dem = Counter(l['ai'] for l in loi if l.get('ke') and l.get('ai') not in (None, 'ke')); chinh = dem.most_common(1)[0][0] if dem else None
    # A free voice comes first, then the narrator's, then one that another character has. A male narrator inside the story counts as a character.
    trong_truyen = chinh is not None and not any(l.get('nu') for l in loi if l.get('ai') == chinh)
    dung = Counter({ke['ten']: (1 if trong_truyen else .5) if any(l.get('ke') for l in loi) else 0}); cua = {}

    def chon(ai):
        cac = [l for l in loi if l.get('ai') == ai and not l.get('ke')]; ep = next((l for l in cac if l.get('ep')), None)
        g = CC.tra_giong((ep or cac[0]).get('giong')); nu = next((l['nu'] for l in cac if l.get('nu') is not None), None)
        gioi = ('nu' if nu else 'nam') if nu is not None else g['gioi'] if g else 'nam'
        if ai is not None and ai == chinh and gioi == 'nam':          # the narrator is this man: one person, one voice
            return ke
        if g and g.get('ngon', 'vi') != ngon:
            g = CC.tra_giong(TUONG_DUONG[g['ten']])
        ds = [x for x in pool if x['gioi'] == gioi]
        if ep and g in ds:
            return g
        return min(ds, key=lambda x: (dung[x['ten']], x is not g))
    for l in loi:
        if not l.get('ke') and l.get('ai') not in cua:
            g = cua[l.get('ai')] = chon(l.get('ai')); dung[g['ten']] += 1
    return [{**l, 'giong': (ke if l.get('ke') else cua[l.get('ai')])['ten']} for l in loi]


def nhat_ky(loi):
    """Log lines: who got which voice."""
    ra = {}
    for l in loi:
        ra.setdefault('người kể' if l.get('ke') else str(l.get('ai')), CC.tim_giong(l['giong']))
    return [f"  vai giọng: {ai} = {g['ten']} ({g['ma']})" for ai, g in ra.items()]
