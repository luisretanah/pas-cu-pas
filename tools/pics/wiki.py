import json, urllib.request, urllib.parse, time
W = json.load(open('words.json'))
T = {'bee': 'Western honey bee', 'car': 'Sports car', 'bear': 'Brown bear', 'cloud': 'Cumulus cloud', 'elephant': 'African bush elephant', 'heart': 'Heart symbol',
 'wheel': 'Alloy wheel', 'egg': 'Egg as food', 'traffic light': 'Traffic light', 'moon': 'Moon', 'hat': 'Top hat', 'fox': 'Red fox', 'flower': 'Tulip',
 'snake': 'Grass snake', 'zebra': 'Plains zebra', 'ice cream': 'Ice cream cone', 'bread': 'Bread', 'truck': 'Semi-trailer truck', 'tractor': 'Tractor', 'cat': 'Cat',
 'dolphin': 'Common bottlenose dolphin', 'bicycle': 'Bicycle', 'hen': 'Chicken', 'turtle': 'Tortoise', 'toy': 'Teddy bear', 'hippo': 'Hippopotamus', 'taxi': 'Taxicab',
 'kiwi': 'Kiwifruit', 'nose': 'Human nose', 'bed': 'Bed', 'horse': 'Horse', 'lion': 'Lion', 'apple': 'Red Delicious', 'watch': 'Watch', 'cake': 'Birthday cake',
 'train': 'Steam locomotive', 'snail': 'Helix pomatia', 'snowflake': 'Snowflake', 'pig': 'Domestic pig', 'star': 'Sun', 'eye': 'Human eye', 'water': 'Drop (liquid)',
 'house': 'House', 'duck': 'Mallard', 'cow': 'Cattle', 'hand': 'Hand', 'pear': 'Pear', 'door': 'Door', 'sheep': 'Sheep', 'sun': 'Sun', 'ball': 'Ball (association football)',
 'milk': 'Milk', 'fish': 'Goldfish', 'book': 'Book', 'dog': 'Dog', 'boat': 'Rowing boat', 'key': 'Key (lock)', 'honey': 'Honey', 'tooth': 'Tooth', 'tree': 'Oak',
 'carrot': 'Carrot', 'frog': 'Common frog', 'bag': 'Handbag', 'ice': 'Ice cube', 'school bag': 'Backpack', 'airplane': 'Airliner', 'banana': 'Banana',
 'rabbit': 'European rabbit', 'butterfly': 'Aglais io', 'spoon': 'Spoon', 'giraffe': 'Northern giraffe', 'guitar': 'Classical guitar', 'cherries': 'Cherry',
 'mushroom': 'Agaricus bisporus', 'bus': 'Bus', 'motorcycle': 'Motorcycle', 'rocket': 'Rocket', 'fuel': 'Fuel dispenser', 'helicopter': 'Helicopter',
 'ambulance': 'Ambulance', 'flag': 'Racing flags', 'road': 'Road', 'bridge': 'Golden Gate Bridge', 'mountain': 'Mountain', 'sea': 'Sea', 'clouds': 'Cloud', 'salt': 'Salt',
 'llama': 'Llama', 'ring': 'Ring (jewellery)', 'peanuts': 'Peanut', 'lemon': 'Lemon', 'tomato': 'Tomato', 'sled': 'Sled', 'rain': 'Rain'}
UA = {'User-Agent': 'family-learning-app/1.0 (private, non-commercial)'}
def q(base, params):
    return json.load(urllib.request.urlopen(urllib.request.Request(base + '?' + urllib.parse.urlencode({**params, 'format': 'json', 'formatversion': 2}), headers=UA), timeout=60))
titles = {e: T.get(v['en'], v['en'].capitalize()) for e, v in W.items()}
lead = {}
tl = sorted(set(titles.values()))
for i in range(0, len(tl), 50):
    r = q('https://en.wikipedia.org/w/api.php', {'action': 'query', 'prop': 'pageimages', 'piprop': 'name', 'redirects': 1, 'titles': '|'.join(tl[i:i+50])})
    red = {x['from']: x['to'] for x in r['query'].get('redirects', [])} | {x['from']: x['to'] for x in r['query'].get('normalized', [])}
    pages = {p['title']: p.get('pageimage') for p in r['query']['pages']}
    for t in tl[i:i+50]:
        tt = red.get(t, t); tt = red.get(tt, tt); lead[t] = pages.get(tt)
    time.sleep(1)
files = sorted({f for f in lead.values() if f})
info = {}
for i in range(0, len(files), 50):
    r = q('https://commons.wikimedia.org/w/api.php', {'action': 'query', 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 900, 'titles': '|'.join('File:' + f for f in files[i:i+50])})
    for p in r['query']['pages']:
        ii = (p.get('imageinfo') or [{}])[0]; md = ii.get('extmetadata', {})
        info[p['title'][5:].replace(' ', '_')] = {'lic': md.get('LicenseShortName', {}).get('value', '?'), 'thumb': ii.get('thumburl'), 'artist': md.get('Artist', {}).get('value', ''), 'page': ii.get('descriptionurl')}
    time.sleep(1)
out = {}
for e, t in titles.items():
    f = lead.get(t); i = info.get((f or '').replace(' ', '_'), {})
    out[e] = {**W[e], 'title': t, 'file': f, **i}
json.dump(out, open('lead.json', 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print(Counter(v.get('lic', 'none') for v in out.values()).most_common())
print('no image:', [v['w'] for v in out.values() if not v.get('thumb')])
