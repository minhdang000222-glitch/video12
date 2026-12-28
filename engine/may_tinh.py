# -*- coding: utf-8 -*-
"""Small helpers shared by every renderer so they run on Windows and Linux alike."""
import os, shutil, sys


def utf8():
    """Windows consoles and pipes default to cp1252, which cannot print Vietnamese."""
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass


def ffmpeg_exe():
    f = os.environ.get('FFMPEG') or shutil.which('ffmpeg')
    if f:
        return f
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return 'ffmpeg'
