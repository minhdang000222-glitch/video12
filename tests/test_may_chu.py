"""Starts the local site on a spare port with an empty data folder and checks its pages."""
import http.client, json, os, shutil, socket, subprocess, time

import pytest

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pytestmark = pytest.mark.skipif(not shutil.which('node'), reason='needs Node.js 24')


@pytest.fixture(scope='module')
def cong(tmp_path_factory):
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0)); n = s.getsockname()[1]
    c = subprocess.Popen(['node', 'may_nha/may_chu.mjs'], cwd=GOC, env={**os.environ, 'CONG': str(n), 'DU_LIEU': str(tmp_path_factory.mktemp('dl'))},
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(100):
        try:
            socket.create_connection(('127.0.0.1', n), .2).close(); break
        except OSError:
            time.sleep(.1)
    yield n
    c.kill(); c.wait()


def goi(cong, duong, cach='GET', than=None, **h):
    k = http.client.HTTPConnection('127.0.0.1', cong, timeout=20)
    k.request(cach, duong, than, {'Host': f'127.0.0.1:{cong}', **h})
    r = k.getresponse(); d = r.read(); k.close()
    return r.status, d.decode('utf-8', 'replace')


@pytest.mark.parametrize('trang', ['/', '/anime', '/ke-chuyen', '/kich-tinh', '/phim-hay'])
def test_pages_open(cong, trang):
    ma, d = goi(cong, trang)
    assert ma == 200 and '<html' in d.lower() and 'VieNeu' not in d and '%%' not in d


def test_voice_list_is_capcut(cong):
    ma, d = goi(cong, '/api/giong')
    assert ma == 200 and len(json.loads(d)['voices']) == 11 and 'Minh Quân - Nam trẻ, tự tin' in d and 'Giọng nam năng động II' in d


def test_other_sites_are_refused(cong):
    assert goi(cong, '/anime', Host='evil.example')[0] == 403
    assert goi(cong, '/api/am/tao', 'POST', json.dumps({'script': 'x'}), Origin='http://evil.example', **{'content-type': 'application/json'})[0] == 403
