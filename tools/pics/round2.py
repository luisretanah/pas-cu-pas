import json, urllib.request, urllib.parse, time, os, subprocess
L = json.load(open('lead.json')); keys = list(L.keys())
# word -> (article, scene?)  scene = shown as a rounded photo tile, not cut out
R2 = {'mare': ('Wind wave', 1), 'apă': ('Tap water', 0), 'casă': ('Single-family detached home', 1), 'taxi': ('Checker Marathon', 0),
      'pat': ('Bedroom', 1), 'sanie': ('Sled', 0), 'ușă': ('Dutch door', 1), 'drum': ('Highway', 1)}
UA = {'User-Agent': 'family-learning-app/1.0 (private, non-commercial)'}
def q(base, p): return json.load(urllib.request.urlopen(urllib.request.Request(base + '?' + urllib.parse.urlencode({**p, 'format': 'json', 'formatversion': 2}), headers=UA), timeout=60))
titles = sorted({t for t, s in R2.values()})
r = q('https://en.wikipedia.org/w/api.php', {'action': 'query', 'prop': 'pageimages', 'piprop': 'name', 'redirects': 1, 'titles': '|'.join(titles)})
red = {x['from']: x['to'] for x in r['query'].get('redirects', []) + r['query'].get('normalized', [])}
pages = {p['title']: p.get('pageimage') for p in r['query']['pages']}
lead = {t: pages.get(red.get(red.get(t, t), red.get(t, t))) for t in titles}
files = [f for f in lead.values() if f]
r = q('https://commons.wikimedia.org/w/api.php', {'action': 'query', 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 900, 'titles': '|'.join('File:' + f for f in files)})
info = {}
for p in r['query']['pages']:
    ii = (p.get('imageinfo') or [{}])[0]; md = ii.get('extmetadata', {})
    info[p['title'][5:].replace(' ', '_')] = {'lic': md.get('LicenseShortName', {}).get('value', '?'), 'thumb': ii.get('thumburl'), 'artist': md.get('Artist', {}).get('value', ''), 'page': ii.get('descriptionurl')}
for e, v in L.items():
    if v['w'] in R2:
        t, scene = R2[v['w']]; f = lead.get(t); i = info.get((f or '').replace(' ', '_'), {})
        if not i.get('thumb'): print('NO IMAGE', v['w'], t); continue
        L[e] = {**v, 'title': t, 'file': f, **i, 'scene': scene}
        n = keys.index(e)
        for x in (f'raw/{n:03}_0.jpg', f'cut/{n:03}_0.png'):
            if os.path.exists(x): os.remove(x)
        print(v['w'], i['lic'], f)
json.dump(L, open('lead.json', 'w'), ensure_ascii=False, indent=1)
json.dump({e: {**v, 'cands': [{'thumb': v['thumb'], 'lic': v['lic'], 'page': v['page']}]} for e, v in L.items()}, open('cands.json', 'w'), ensure_ascii=False, indent=1)
