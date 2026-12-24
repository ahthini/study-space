"""Enumerate only static study app resources explicitly allowed for offline storage."""
import hashlib
import re
from pathlib import Path

HOST_RE=re.compile(r'[a-z0-9][a-z0-9.-]*\.ts\.net\Z')
PUBLIC_ASSETS=('manifest.webmanifest','pip-icon.png','pip-touch.png')
PRIVATE_EXTRAS=('vendor/katex/katex.min.js',)

def manifest(root):
    root=Path(root)
    files=[]
    for f in root.iterdir():
        if f.is_file() and not f.is_symlink() and (f.suffix in ('.js','.css','.html') or f.name in PUBLIC_ASSETS):
            if f.name!='offline-pair.html':files.append(f)
    for m in ('0','1','2'):
        for f in (root/m).iterdir():
            if f.is_file() and not f.is_symlink() and f.suffix in ('.html','.js','.css'):files.append(f)
    for n in PRIVATE_EXTRAS:
        f=root/n
        if f.is_file() and not f.is_symlink():files.append(f)
    files=sorted(set(files))
    entries=[];combined=hashlib.sha256()
    for f in files:
        path='/'+f.relative_to(root).as_posix()
        h=hashlib.sha256(f.read_bytes()).hexdigest();size=f.stat().st_size
        entries.append({'path':path,'sha256':h,'bytes':size})
        combined.update((path+'\0'+h+'\n').encode('utf8'))
    return {'version':combined.hexdigest()[:24],'assets':entries,'bytes':sum(a['bytes'] for a in entries)}

def valid_host(name):
    return isinstance(name,str) and len(name)<254 and bool(HOST_RE.fullmatch(name))
