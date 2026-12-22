"""Publish a built Vite dist to a dedicated IIS site, retaining one rollback."""
import argparse
import json
import os
import re
import tempfile
from hashlib import sha256
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'
MARK = b'<meta name="application-version" content="24">'


def put(path: Path, data: bytes):
    if path.is_file() and path.read_bytes() == data:
        return
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        temp = Path(stream.name)
        stream.write(data)
    try:
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)


def release(site: Path, rollback: bool):
    site = site.resolve()
    if site == ROOT or site in ROOT.parents or ROOT in site.parents:
        raise ValueError('Choose a dedicated directory outside the checkout')
    index = site / 'index.html'
    history = site.with_name(site.name + '-history')
    if site.exists() and any(site.iterdir()):
        if not index.is_file() or MARK not in index.read_bytes():
            raise ValueError('Use an empty directory or an existing v24 site. Check the path.')
    backup = history / 'previous.html'
    if rollback:
        page = backup.read_bytes()
        hashes = json.loads((history / 'previous.json').read_text(encoding='utf8'))
    else:
        page = (DIST / 'index.html').read_bytes()
        hashes = {file.name: sha256(file.read_bytes()).hexdigest()
                  for file in (DIST / 'assets').iterdir() if file.is_file()}
    if MARK not in page or not hashes:
        raise ValueError('Missing v24 production build')
    for name in hashes:
        if not re.fullmatch(r'[a-zA-Z0-9_.-]+', name) or name in ('.','..'):
            raise ValueError('Invalid asset name')
    if not rollback:
        config = (DIST / 'web.config').read_bytes()
        ElementTree.fromstring(config)
        if (site / 'web.config').exists() and config != (site / 'web.config').read_bytes():
            raise ValueError('Review differences in the IIS configuration with IT')
        (site / 'assets').mkdir(parents=True, exist_ok=True)
        for name in hashes:
            target = site / 'assets' / name
            if target.exists() and sha256(target.read_bytes()).hexdigest() != hashes[name]:
                raise ValueError('Existing asset has unexpected contents: ' + name)
            put(target, (DIST / 'assets' / name).read_bytes())
        put(site / 'web.config', config)
        put(site / 'licenses.txt', (DIST / 'licenses.txt').read_bytes())
    for name, checksum in hashes.items():
        if sha256((site / 'assets' / name).read_bytes()).hexdigest() != checksum:
            raise ValueError('Asset check failed: ' + name)
    history.mkdir(exist_ok=True)
    if index.exists() and page != index.read_bytes():
        current = history / 'current.json'
        if current.exists():
            put(backup, index.read_bytes())
            put(history / 'previous.json', current.read_bytes())
    put(history / 'current.json', json.dumps(hashes).encode())
    put(index, page)
    print('Active v24 build', sha256(page).hexdigest()[:12], 'in', site)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site', type=Path, required=True)
    parser.add_argument('--rollback', action='store_true')
    args = parser.parse_args()
    release(args.site, args.rollback)
