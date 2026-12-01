#!/usr/bin/env python3
"""Build small, traceable Fog Lab HDR indicators from V6 raw EXR checkpoints.

No exposure, clipping, denoising, tone mapping or background subtraction is applied.
The RGB weighted signal follows the notebook convention, not calibrated luminance.
"""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import shutil

os.environ['OPENCV_IO_ENABLE_OPENEXR'] = '1'
import cv2
import numpy as np

VIS = (20, 50, 100, 200, 500)
MODELS = ('pavin_big', 'pavin_small', 'sf79_radiation4', 'sf79_radiation3', 'sf79_advection1')
# Pixel centres in the 1920 x 1080 reference frame (top-left origin), selected
# visually on the published clear-weather image. Fixed across all simulations.
ROIS = {'red': {'label': 'Feu rouge', 'x': 1588, 'y': 202},
        'green': {'label': 'Feu vert', 'x': 1280, 'y': 570},
        'rear': {'label': 'Feu arrière gauche du break', 'x': 1220, 'y': 652},
        'front': {'label': 'Phare avant (voiture proche, à gauche dans l’image)', 'x': 534, 'y': 790},
        'lamp': {'label': 'Lampadaire proche à gauche', 'x': 744, 'y': 354}}
EDGES = list(range(0, 65, 4))
WEIGHTS = np.array([.2126, .7152, .0722], dtype=np.float64)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(path):
    h = hashlib.sha256()
    with Path(path).open('rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def read_json(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def read_registry(path):
    text = Path(path).read_text(encoding='utf-8')
    prefix = 'window.SWEET_FOG_LAB_V6 = '
    require(prefix in text, f'Registre V6 absent : {path}')
    return json.JSONDecoder().raw_decode(text.split(prefix, 1)[1].lstrip())[0]


def load_signal(path):
    """Read linear RGB in notebook channel order; reject invalid raw files."""
    image = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
    require(image is not None, f'EXR illisible : {path}')
    require(image.shape == (1080, 1920, 3) and np.issubdtype(image.dtype, np.floating), f'EXR RGB Full HD flottant requis : {path}')
    require(np.isfinite(image).all() and (image >= 0).all() and (image > 0).any(), f'EXR invalide : {path}')
    return image[:, :, ::-1] @ WEIGHTS


def masks():
    """Precompute ring masks on small patches, using pixel centres."""
    out = {}
    r = EDGES[-1]
    for key, roi in ROIS.items():
        x, y = roi['x'], roi['y']
        yy, xx = np.ogrid[y-r:y+r+1, x-r:x+r+1]
        distance = np.hypot(xx-x, yy-y)
        index = np.searchsorted(EDGES, distance, side='right') - 1
        valid = index < len(EDGES)-1
        counts = np.bincount(index[valid], minlength=len(EDGES)-1)
        out[key] = (slice(y-r, y+r+1), slice(x-r, x+r+1), valid, index[valid], counts)
    return out


def metrics(signal, geometry):
    """Compute area-weighted annular means and a fixed 24–48 px ring mean."""
    result = {}
    for key, (ys, xs, valid, index, counts) in geometry.items():
        sums = np.bincount(index, weights=signal[ys, xs][valid], minlength=len(counts))
        result[key] = {'profile': (sums/counts).tolist(), 'ring_mean': float(sums[6:12].sum()/counts[6:12].sum())}
    return {'mean': float(signal.mean()), 'rois': result}


def locate_raw(record, roots):
    original = Path(record['exr'])
    require(original.suffix.lower() == '.exr' and original.name == record['tag'] + '.exr', f'Nom EXR brut inattendu : {original.name}')
    candidates = [original, *(root / original.name for root in roots)]
    for path in candidates:
        if path.is_file() and sha(path) == record['sha256']:
            return path
    raise ValueError(f'EXR brut absent ou SHA-256 incorrect : {original} (nom à conserver : {original.name})')


def build(campaign, site, web, raw_dirs, stage=False):
    """Verify all 25 checkpoints and their corresponding published WebP files."""
    parameters = read_json(campaign/'campaign.json')
    run = hashlib.sha256(json.dumps(parameters, sort_keys=True).encode()).hexdigest()[:12]
    require(campaign.name == 'foglab_'+run, 'Dossier de campagne / empreinte incohérents')
    require(parameters['campaign_version'] == 'foglab-v6-emission' and parameters['WIDTH'] == 1920 and parameters['HEIGHT'] == 1080 and parameters['SPP_FOG_OVERRIDE'] == 2048 and parameters['wavelength_um'] == .55 and parameters['VISIBILITIES'] == list(VIS) and parameters['FOG_MODELS'] == list(MODELS), 'Campagne différente de celle du Fog Lab V6')
    reg_path = site/'assets/foglab-v6-data.js'
    registry = read_registry(reg_path)
    expected = {f'{v}|{m}' for v in VIS for m in MODELS}
    require(set(registry) == expected, 'Le registre web doit contenir exactement les 25 cas V6')
    require(registry == read_registry(web/'foglab-v6-data.js'), 'Registre du site différent de celui de la campagne')
    geometry = masks()
    cases = {}
    exposure_ref = None
    for v in VIS:
        for m in MODELS:
            key = f'{v}|{m}'
            case = f'V{v:03d}m_{m}'
            rec = read_json(campaign/(case+'_complete.json'))
            require(rec['campaign'] == run and rec['case'] == case and rec['visibility_m'] == v and rec['model'] == m and rec['spp'] == 2048 and rec['seed'] == parameters['SEED'] and rec['resolution'] == [1920,1080] and rec['tag'].startswith('foglab_'+case+'_'), f'Checkpoint incohérent : {case}')
            require(registry[key]['spp'] == 2048, f'SPP web différents : {case}')
            for k in ('sigma','kappa','beta','anisotropy','albedo'):
                require(math.isclose(float(rec['optics'][k]),float(registry[key][k]),rel_tol=1e-8,abs_tol=1e-12), f'Optique web différente : {case}/{k}')
            require(math.isclose(rec['optics']['beta'], -math.log(.05)/v, rel_tol=1e-4), f'Extinction cible incorrecte : {case}')
            # Keep raw output domain and exposure identical across the campaign.
            meta = rec.get('metadata', {})
            require(all(k in meta for k in ('applyExposureToEXR','exposure','image_domain')), f'Métadonnées HDR incomplètes : {case}')
            require(type(meta['applyExposureToEXR']) is bool and meta['image_domain'] == ('linear_camera_exposed_rgb' if meta['applyExposureToEXR'] else 'linear_raw_sweet_rgb'), f'Domaine EXR non linéaire ou incohérent : {case}')
            signature = [meta[k] for k in ('applyExposureToEXR','exposure','image_domain')]
            if exposure_ref is None: exposure_ref = signature
            require(signature == exposure_ref, f'Domaine/exposition HDR différents : {case}')
            web_name = f'sweet_foglab_v6_{case}_optix.webp'
            require(registry[key]['optix'] == 'assets/'+web_name, f'Nom web inattendu : {case}')
            digest = sha(web/web_name)
            require(sha(site/'assets'/web_name) == digest, f'WebP publié différent : {case}')
            raw = locate_raw(rec, raw_dirs)
            data = metrics(load_signal(raw), geometry)
            data.update(raw_name=raw.name, raw_sha256=rec['sha256'], web_sha256=digest, optics=rec['optics'])
            cases[key] = data
            if stage:
                dest = site/'data/hdr'/raw.name
                dest.parent.mkdir(parents=True, exist_ok=True)
                if dest.exists(): require(sha(dest) == rec['sha256'], f'Copie locale différente : {dest}')
                else: shutil.copy2(raw, dest)
                require(sha(dest) == rec['sha256'], f'Copie locale corrompue : {dest}')
            print(f'{len(cases):02d}/25 {raw.name}', flush=True)
    return {'schema':1,'campaign':run,'resolution':[1920,1080],'spp':2048,'quantity':'weighted_linear_rgb','weights':WEIGHTS.tolist(),'exposure_metadata':dict(zip(('applyExposureToEXR','exposure','image_domain'),exposure_ref)),'rois':ROIS,'edges_px':EDGES,'ring_px':[24,48],'cases':cases}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--campaign', type=Path, required=True, help='Dossier results/foglab_<RUN_ID> du notebook')
    parser.add_argument('--site', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--web-assets', type=Path, help='Dossier web/foglab_<RUN_ID>/assets original (déduit par défaut)')
    parser.add_argument('--raw-dir', type=Path, action='append', default=[], help='Autre dossier contenant les EXR avec leurs noms originaux')
    parser.add_argument('--stage-exr', action='store_true', help='Copier les EXR dans data/hdr, sans les renommer (facultatif)')
    args = parser.parse_args()
    campaign, site = args.campaign.resolve(), args.site.resolve()
    web = args.web_assets or campaign.parent.parent/'web'/campaign.name/'assets'
    data = build(campaign, site, web, [site/'data/hdr',campaign,*args.raw_dir], args.stage_exr)
    target = site/'assets/foglab-hdr-data.js'
    temp = target.with_suffix('.tmp')
    temp.write_text('window.SWEET_HDR_V1 = '+json.dumps(data,ensure_ascii=False,allow_nan=False,separators=(',',':'))+';\n',encoding='utf-8')
    temp.replace(target)
    print(f'Export vérifié : {target} ({target.stat().st_size/1024:.1f} Kio)')


if __name__ == '__main__':
    main()
