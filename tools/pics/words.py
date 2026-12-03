import re, json
d = open('/Users/luis/Developer/pas-cu-pas/data.js').read()
out = {}
for m in re.finditer(r"\{[^{}]*\}", d):
    o = m.group(0)
    e = re.search(r"e: '([^']+)'", o); en = re.search(r"en: '([^']+)'", o); w = re.search(r"(?:w|pl): '([^']+)'", o)
    if not (e and en and w): continue
    e = e.group(1)
    if 't:' in o or len(e) > 3 and not e.endswith('️'): continue  # sentences are composed from words
    out.setdefault(e, {'w': w.group(1), 'en': en.group(1)})
out['⭐'] = {'w': 'stea', 'en': 'star'}; out['🌧️'] = {'w': 'ploaie', 'en': 'rain'}
json.dump(out, open('words.json', 'w'), ensure_ascii=False, indent=0)
print(len(out)); print(' | '.join(f"{k} {v['w']}={v['en']}" for k, v in out.items()))
