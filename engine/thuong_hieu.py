"""Brand settings shared with the web pages (web/src/thuong_hieu.js)."""
import json, os

_F = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'web', 'src', 'thuong_hieu.js')
with open(_F, encoding='utf-8') as _fh:
    TH = json.loads(_fh.read().split('export default', 1)[1].strip().rstrip(';'))
