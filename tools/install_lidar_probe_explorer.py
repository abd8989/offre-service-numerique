#!/usr/bin/env python3
"""Install the additive LiDAR probe explorer in the existing FR/EN SWEET pages."""
from pathlib import Path
import argparse, re, shutil


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
    a=p.parse_args();root=a.root.resolve()
    for name in ('lidar-probe-explorer.css','lidar-probe-explorer.js'):
        if not (root/name).is_file():raise FileNotFoundError(root/name)
    for name in ('sweet.html','sweet-en.html'):
        f=root/name
        if not f.is_file():raise FileNotFoundError(f)
        s=f.read_text(encoding='utf-8')
        if not re.search(r'\bid=[\"\']lidar[\"\']',s,re.I):raise ValueError(f'{name}: section LiDAR absente ; installer d’abord le patch LiDAR existant.')
        if not re.search(r'</head\s*>',s,re.I) or not re.search(r'</body\s*>',s,re.I):raise ValueError(f'{name}: HTML incomplet')
    for name in ('sweet.html','sweet-en.html'):
        f=root/name;s=f.read_text(encoding='utf-8');original=s
        # Remove only the two exact legacy supplement tags, if installed. Keep the main LiDAR renderer.
        s=re.sub(r'<script\b[^>]*\bsrc=["\'](?:\./)?lidar-pedagogy\.js["\'][^>]*>\s*</script\s*>', '',s,flags=re.I)
        s=re.sub(r'<link\b[^>]*\bhref=["\'](?:\./)?lidar-pedagogy\.css["\'][^>]*>', '',s,flags=re.I)
        if 'lidar-probe-explorer.css' not in s:s=re.sub(r'</head\s*>','<link rel="stylesheet" href="lidar-probe-explorer.css">\n</head>',s,count=1,flags=re.I)
        if 'lidar-probe-explorer.js' not in s:s=re.sub(r'</body\s*>','<script defer src="lidar-probe-explorer.js"></script>\n</body>',s,count=1,flags=re.I)
        if s!=original:
            # Keep original backup outside public web root, to avoid GitHub Pages bloat.
            b=root.parent/(root.name+'_probe_backup');b.mkdir(exist_ok=True)
            if not (b/name).exists():shutil.copy2(f,b/name)
            tmp=f.with_suffix(f.suffix+'.tmp');tmp.write_text(s,encoding='utf-8');tmp.replace(f)
        print(name,': OK')
    print('Explorer installed. No simulation or cache file changed.')

if __name__=='__main__':main()
