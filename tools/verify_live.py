"""After-deploy check: is the live site exactly what we staged? Read-only, logged out.

Usage:  python tools/verify_live.py <staging folder>
        Compares the live index.html with the staged one byte for byte, checks that the live
        Content-Security-Policy matches the staged vercel.json (a mismatch blanks the page's
        scripts), and requests every assets/ file the page links (each must return 200).
        Exits 1 on any FAIL. Run it a minute after `vercel deploy --prod`.
"""
import hashlib
import html
import json
import re
import sys
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
PROD = 'https://aditya-totade-portfolio.vercel.app/'
UA = {'User-Agent': 'portfolio-verify/1.0'}
results = []


def report(status, name, detail=''):
    results.append(status)
    print(f'{status:<5} {name}' + (f'\n      {detail}' if detail else ''))


def get(url, method='GET'):
    req = urllib.request.Request(url, headers=UA, method=method)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status, dict(r.headers), (r.read() if method == 'GET' else b'')


def main(stage):
    stage = Path(stage)
    local = (stage / 'index.html').read_bytes()
    status, headers, body = get(PROD)
    same = hashlib.sha256(body).hexdigest() == hashlib.sha256(local).hexdigest()
    report('PASS' if same else 'FAIL', 'Live page = staged page',
           f'live sha256 {hashlib.sha256(body).hexdigest()[:12]}…, staged {hashlib.sha256(local).hexdigest()[:12]}…'
           + ('' if same else ' (wait a minute and re-run; if it persists, the deploy did not go to production)'))

    cfg = json.loads((stage / 'vercel.json').read_text(encoding='utf-8'))
    want = next(h['value'] for rule in cfg['headers'] for h in rule['headers'] if h['key'] == 'Content-Security-Policy')
    live_csp = next((v for k, v in headers.items() if k.lower() == 'content-security-policy'), '')
    report('PASS' if live_csp == want else 'FAIL', 'Live CSP = staged vercel.json',
           '' if live_csp == want else 'scripts may be blocked on the live page; redeploy the whole staged folder')

    page = local.decode('utf-8')
    refs = set(re.findall(r'(?:src|href|content)="(?:' + re.escape(PROD) + r'|\./|/)?(assets/[^"#?]+)"', page))
    for srcset in re.findall(r'srcset="([^"]+)"', page):
        refs.update(re.findall(r'(assets/[^\s,]+)', srcset))
    bad = []
    for ref in sorted(refs):
        url = PROD + urllib.request.quote(html.unescape(ref))
        try:
            code = get(url, 'HEAD')[0]
        except Exception as e:  # noqa: BLE001  any failure is a broken link for a visitor
            code = getattr(e, 'code', str(e))
        if code != 200:
            bad.append(f'{ref} → {code}')
    report('FAIL' if bad else 'PASS', 'Linked files load', '; '.join(bad) or f'{len(refs)} files, all 200')

    for path in ('robots.txt', 'sitemap.xml'):
        try:
            ok = get(PROD + path)[0] == 200
        except Exception:  # noqa: BLE001
            ok = False
        report('PASS' if ok else 'FAIL', f'/{path}')

    fails = results.count('FAIL')
    print(f'\n{"FAILED" if fails else "LIVE OK"}: {fails} fail, {results.count("PASS")} pass')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main(sys.argv[1])
