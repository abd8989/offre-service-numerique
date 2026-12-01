#!/usr/bin/env python3
"""List official image candidates and validate direct URLs before writing brand-config.js.

Run on an Internet-connected machine. Select the original combined RF/Cerema block
(or both individual official images) only after checking their appearance and usage rights.
No image is copied or modified; the site refers to the source URLs.
"""
import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

HOME = 'https://www.cerema.fr/fr'
ROOT = Path(__file__).resolve().parents[1]

def official(url):
    p = urlsplit(url)
    return p.scheme == 'https' and (p.hostname == 'cerema.fr' or (p.hostname or '').endswith('.cerema.fr'))

def fetch(url):
    if not official(url):
        raise ValueError(f'URL non officielle : {url}')
    response = urlopen(Request(url, headers={'User-Agent':'Mozilla/5.0'}), timeout=20)
    if not official(response.geturl()):
        response.close()
        raise ValueError('Redirection hors cerema.fr')
    return response

class Images(HTMLParser):
    def __init__(self):
        super().__init__(); self.items = []
    def handle_starttag(self, tag, attrs):
        if tag not in ('img', 'source', 'use'): return
        a = dict(attrs)
        context = ' '.join(str(a.get(k, '')) for k in ('alt','title','class','id','src','data-src','href','srcset','xlink:href'))
        if not any(k in context.lower() for k in ('logo','marianne','république','republique','marque','cerema')): return
        for key in ('src','data-src','href','xlink:href'):
            if a.get(key) and not a[key].startswith(('#','data:')):
                url = urljoin(HOME,a[key]);
                if official(url): self.items.append((url,context))
        for entry in a.get('srcset','').split(','):
            if entry.strip():
                url=urljoin(HOME,entry.strip().split()[0]);
                if official(url): self.items.append((url,context))

def verify_image(url):
    with fetch(url) as r:
        kind=r.headers.get_content_type()
        if not kind.startswith('image/'):
            raise ValueError(f'Pas une image ({kind}) : {url}')
        if not r.read(64): raise ValueError(f'Image vide : {url}')
        return r.geturl()

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--combined', help='URL directe du bloc-marque horizontal complet')
    p.add_argument('--republic', help='URL directe du logo RF')
    p.add_argument('--cerema', help='URL directe du logo Cerema')
    a=p.parse_args()
    if not any((a.combined,a.republic,a.cerema)):
        with fetch(HOME) as r: html=r.read().decode('utf-8',errors='replace')
        parser=Images();parser.feed(html)
        for url,context in dict.fromkeys(parser.items): print(f'{url}\n  {context[:180]}')
        print('\nSélectionner le bloc-marque complet, ou la paire de logos, après vérification visuelle. Si le site utilise des SVG inline ou du CSS, consulter le kit officiel et demander le lien image au service communication.')
        return
    if bool(a.combined)==bool(a.republic or a.cerema) or (not a.combined and not (a.republic and a.cerema)):
        p.error('Utiliser --combined seul, ou --republic et --cerema ensemble.')
    conf={k:verify_image(v) if v else None for k,v in vars(a).items()}
    (ROOT/'brand-config.js').write_text('window.CEREMA_BRAND = '+json.dumps(conf,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
    print('brand-config.js actualisé. Vérifier visuellement les deux pages.')

if __name__=='__main__': main()
