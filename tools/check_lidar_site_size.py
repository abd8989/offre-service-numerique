#!/usr/bin/env python3
"""Audit actual local static-site size; do not modify or publish anything."""
from pathlib import Path
import argparse
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]);a=p.parse_args();root=a.root.resolve()
files=[(f.stat().st_size,f) for f in root.rglob('*') if f.is_file() and '.git' not in f.relative_to(root).parts];total=sum(s for s,_ in files)
lidar=sum(s for s,f in files if f.relative_to(root).parts[:2]==('assets','lidar'))
print(f'Site: {total/1e6:.2f} MB / LiDAR data: {lidar/1e6:.2f} MB / {len(files)} files')
for s,f in sorted(files,reverse=True)[:10]:print(f'{s/2**20:8.2f} MiB   {f.relative_to(root)}')
if any(s>=100*2**20 for s,_ in files):print('WARNING: at least one file reaches the GitHub 100 MiB limit.')
if total>=800_000_000:print('WARNING: above 800 MB recommended local publication budget; select a subset before pushing.')
else:print('Below recommended 800 MB budget; verify actual GitHub deployment and bandwidth separately.')
if total>=1_000_000_000 or any(s>=100*2**20 for s,_ in files):raise SystemExit(2)
