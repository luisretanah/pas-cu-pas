# End-to-end walk through Turbo in headless Chromium at phone size.
# Speech is stubbed (__fastVoice: every phrase is logged instead of played, and phrases with no
# recorded clip are listed) and motion reduced, so the walk runs fast. WebGL runs on SwiftShader,
# so the 3D garage, ride strip and workshop are exercised too.
# Usage: python3 tools/e2e.py <out_dir>   (server: python3 -m http.server 8771 --bind 127.0.0.1)
import asyncio, sys, json
from playwright.async_api import async_playwright
OUT = sys.argv[1]; BASE = 'http://127.0.0.1:8771/'
# The car list lives in four places that must agree: data.js (CARS), sw.js (CAR_IDS, the offline copy), the pictures
# (pics/cars and the small ones in pics/cars/s) and the credits list (tools/pics/extra.json).
def check_cars():
    import os, re, pathlib
    root = pathlib.Path(__file__).resolve().parent.parent
    data = (root / 'data.js').read_text(); body = data[data.index('const CARS = ['):]; body = body[:body.index('];')]
    cars = re.findall(r"\{ id: '(\w+)'", body)
    sw = re.search(r"const CAR_IDS = '([^']*)'", (root / 'sw.js').read_text()).group(1).split(' ')
    big = {f[:-5] for f in os.listdir(root / 'pics/cars') if f.endswith('.webp')}
    small = {f[:-5] for f in os.listdir(root / 'pics/cars/s') if f.endswith('.webp')}
    credit = {e['id'] for e in json.load(open(root / 'tools/pics/extra.json')) if e['set'] == 'cars'}
    assert len(cars) == len(set(cars)), 'a car is listed twice in data.js'
    for name, other in [('sw.js CAR_IDS', set(sw)), ('pics/cars', big), ('pics/cars/s (run tools/pics/thumbs.py)', small), ('tools/pics/extra.json', credit)]:
        assert set(cars) == other, f'car list and {name} disagree: {sorted(set(cars) ^ other)}'
    starters = re.search(r"const STARTERS = \[([^\]]*)\]", data).group(1)
    assert all(x.strip().strip("'") in cars for x in starters.split(',')), 'a starter car is not in the car list'
    groups = set(re.findall(r"\['(\w+)', '", data[data.index('const CAR_GROUPS'):data.index('const RIDES_PER_CAR')]))
    assert set(re.findall(r", g: '(\w+)'", body)) <= groups, 'a car sits on a shelf that does not exist'
    # the 3D cars: models.js names them, each has its file, its row in the fitting list and its author in the credits
    m3d = re.findall(r"(\w+): \{ paint: \d, v: '\w+' \}", (root / 'models.js').read_text())
    fit = json.load(open(root / 'tools/fit/cars.json')); credits = (root / 'models/credits.html').read_text()
    for k in m3d:
        assert k in cars, f'models.js names a car that is not in the car list: {k}'
        assert (root / 'models' / (k + '.glb')).exists(), f'the 3D model of {k} is missing'
        assert fit[k]['credit']['url'] in credits, f'the 3D model of {k} is not in models/credits.html'
    assert sorted(f[:-4] for f in os.listdir(root / 'models') if f.endswith('.glb')) == sorted(m3d), 'models/ and models.js disagree (run tools/fit/fit.py index)'
    print('3D cars:', len(m3d) + 1)
    # the ladder: every vehicle he builds has a 3D model, its parts exist, and each one mixes reading, numbers and writing
    lad = data[data.index('const LADDER = ['):]; lad = lad[:lad.index('];')]
    jobs = dict(re.findall(r"(\w+): '(citire|matematica|scriere)'", data[data.index('const JOB = {'):data.index('const LADDER')]))
    parts = re.findall(r"\{ id: '(\w+)', st: \d", data)
    assert set(jobs) == set(parts), f'every part needs a job: {sorted(set(jobs) ^ set(parts))}'
    for vid, plist in re.findall(r"\{ id: '(\w+)', parts: \[([^\]]*)\] \}", lad):
        ps = [x.strip().strip("'") for x in plist.split(',')]
        assert vid == 'f458' or vid in m3d, f'a vehicle on the ladder has no 3D model: {vid}'
        assert all(x in jobs for x in ps) and len(set(ps)) == len(ps), f'bad parts for {vid}: {ps}'
        assert {jobs[x] for x in ps} == {'citire', 'matematica', 'scriere'}, f'{vid} does not mix all three kinds of work'
    print('cars:', len(cars))
check_cars()
STUB = """
window.__fastVoice = true;
// every sound the app makes starts with one of these two calls; the walk counts them
window.__nodes = 0;
['createOscillator', 'createBufferSource'].forEach(k => { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const f = C.prototype[k]; C.prototype[k] = function () { window.__nodes++; return f.apply(this, arguments); }; });
// the walk runs with the voice that speaks by itself, so every phrase is checked for a clip; quiet mode has its own check at the end
try { if (!localStorage.getItem('turbo:state')) localStorage.setItem('turbo:state', JSON.stringify({ talk: 'auto' })); } catch (e) {}
(() => { const s = window.speechSynthesis; if (!s) return;
  s.speak = u => setTimeout(() => { window.__said = (window.__said || []).concat(u.text); u.onend && u.onend(); }, 20);
  s.cancel = () => {}; })();
"""
# Solves whatever task is on screen, the way a child would: by tapping.
ANSWER = """
async () => {
  const P = window.PCP, R = P.R, sl = ms => new Promise(r => setTimeout(r, ms));
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
  if (!R || !R.items || !R.items.length) return 'none';
  const it = R.items[R.i]; if (!it) return 'none';
  if (R.fixing) { const f = q('.opt.tapme'); if (f) { f.click(); return 'fix:' + it.kind; } }
  if (R.locked) return 'busy';
  // a listening task waits until it was heard: the voice that speaks by itself opens it; in the quiet app he taps the speaker
  if (R.gate) { if (P.S.talk !== 'auto') { const sp = q('#sayBtn'); if (sp) sp.click(); } return 'busy'; }
  const pickOpt = () => { const o = qa('.opt'); const b = o.find(b => b.dataset.id === String(it.ans)); if (!b) return 'MISSING ' + it.key + ' ans=' + it.ans + ' opts=' + o.map(x => x.dataset.id).join('|'); b.click(); return null; };
  if (it.kind === 'teach' || it.kind === 'meet') { q('#ok').click(); return it.kind; }
  if (it.kind === 'choice') return pickOpt() || 'choice:' + it.lv;
  if (it.kind === 'road') {
    // once: ask the voice for a piece he is meant to read; the task must then count as helped
    if (!it.model && !window.__helpTest) { q('.seg.lit').click(); window.__helpTest = R.helped === true ? 'ok' : 'FAIL'; }
    for (let k = 0; k < 30 && !R.roadDone; k++) { const g = q('#gas'); if (g) g.click(); await sl(60); }
    if (!R.roadDone) return 'MISSING road never finished ' + it.key;
    return pickOpt() || 'road:' + it.lv + (it.model ? ':model' : '');
  }
  if (it.kind === 'line') {
    if (it.mode !== 'find') { for (let k = 0; k < it.hops; k++) { q('#gas').click(); await sl(90); } for (let k = 0; k < 30 && q('.stop').disabled; k++) await sl(50); }
    const b = qa('.stop').find(x => x.dataset.k === it.ans); if (!b || b.disabled) return 'MISSING line ' + it.key + ' ans=' + it.ans + ' pos=' + R.pos; b.click(); await sl(80); const hb = q('#here'); if (hb && !hb.hidden) hb.click(); return 'line:' + it.mode;
  }
  if (it.kind === 'build') {
    if (R.slots && !R.slots.includes(null)) return 'busy'; // the trailer is being checked
    for (const want of it.target) { const b = qa('.tile:not(.used)').find(x => x.textContent === want); if (!b) return 'MISSING build ' + it.key + ' want=' + want + ' tiles=' + it.tiles.join('|'); b.click(); await sl(20); }
    return 'build:' + it.lv;
  }
  if (it.kind === 'horn') { const h = q('#horn'); for (let k = 0; k < +it.ans; k++) { h.click(); await sl(40); } q('#hok').click(); return 'horn:' + it.lv; }
  if (it.kind === 'trace') { for (let k = 0; k < 40 && !R.autoTrace; k++) await sl(100); if (!R.autoTrace) return 'MISSING trace'; R.autoTrace(); return 'trace:' + it.lv; }
  return '?' + it.kind;
}
"""
SET_LEVEL = """([sub, i]) => { const S = window.PCP.S; S.lv[sub] = i; (S.placed = S.placed || {})[sub] = true; (S.byHand = S.byHand || {})[sub] = true; localStorage.setItem('turbo:state', JSON.stringify(S)); }"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='ro-RO', reduced_motion='reduce')
        await ctx.add_init_script(STUB)
        pg = await ctx.new_page()
        errs, kinds = [], set()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'fonts.g' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        async def shot(n): await pg.screenshot(path=f'{OUT}/{n}.png')
        async def ride(tag, shots=False, limit=110):
            await pg.wait_for_function('window.PCP.R && window.PCP.cur() && document.querySelector("#task").children.length', timeout=8000)
            n, seen = 0, []
            for k in range(limit):
                if await pg.locator('.end').count():
                    if tag.startswith('work'): print(f'  {tag}: {seen}')
                    return True
                r = await pg.evaluate(ANSWER)
                if r == 'busy': await pg.wait_for_timeout(120); continue
                if r.startswith('MISSING') or r.startswith('?'): errs.append(f'{tag}: {r}'); return False
                kinds.add(r.split(':')[0] + (':' + r.split(':')[1] if r.startswith('line') else ''))
                n += 1; seen.append(r)
                if shots and n in (2, 3): await shot(f'{tag}-{n}')
                await pg.wait_for_timeout(260)
            print(f'  ride {tag} unfinished: {seen}')
            return bool(await pg.locator('.end').count())
        MISS = """async () => { const P = window.PCP, R = P.R, it = P.cur(), w = ms => new Promise(r => setTimeout(r, ms));
          if (it.kind === 'road') for (let k = 0; k < 30 && !R.roadDone; k++) { const g = document.querySelector('#gas'); if (g) g.click(); await w(60); }
          const b = [...document.querySelectorAll('.opt')].find(x => !x.disabled && x.dataset.id !== String(it.ans)); if (!b) return false; b.click(); return true; }"""
        async def task(miss=False):
            """One task (or card) of the ride on screen: solved alone, or after one wrong tap."""
            await pg.wait_for_function("window.PCP.R && window.PCP.cur() && !window.PCP.R.locked && !window.PCP.R.gate && document.querySelector('#task').children.length", timeout=8000)
            i0 = await pg.evaluate('window.PCP.R.i')
            if miss:
                assert await pg.evaluate(MISS), 'no wrong answer to tap'
                await pg.wait_for_timeout(500)
            for _ in range(40):
                if (await pg.evaluate(ANSWER)) != 'busy': break
                await pg.wait_for_timeout(120)
            await pg.wait_for_function(f"document.querySelector('.end') || window.PCP.R.i > {i0}", timeout=8000)

        await pg.goto(BASE); await pg.wait_for_selector('.gtile', timeout=40000); await pg.wait_for_timeout(1200); await shot('01-home')
        # a fresh start: an empty garage and the first vehicle on the lift, three parts to fit
        S = await pg.evaluate('window.PCP.S')
        assert S['garage'] == [] and S['proj'] == {'v': 'kart', 'parts': []}, f"a fresh start: {S['garage']} {S['proj']}"
        assert S['mute'] is True, 'sound effects must be off on a fresh start'
        # the menu: four games he can pick straight away, and his garage; nothing in between
        tiles = await pg.evaluate("[...document.querySelectorAll('.gtile[data-game]')].map(d => d.dataset.game)")
        assert tiles == ['pista', 'magazin', 'fabrica', 'boxe'], f'the menu should offer the four games: {tiles}'
        assert await pg.locator('.gtile.garage').count() == 1 and await pg.locator('.stage3d').count() == 0, 'the menu shows the garage as a tile, no 3D'
        await pg.click('.gtile.garage'); await pg.wait_for_selector('.stage3d.live', timeout=40000); await pg.wait_for_timeout(800); await shot('01-garage')
        assert await pg.locator('.proj-row .ptile').count() == 3, 'the garage shows the parts to win'
        # the first ride on each track finds his level: this walk answers everything alone, so it climbs
        # (writing first: while he does not read words yet, it stops at letter tracing). Practice rides fit no part.
        for sub in ['scriere', 'citire', 'matematica']:
            await pg.goto(BASE + f'#/cursa/{sub}')
            if not await ride(f'first-{sub}', shots=True): errs.append(f'first ride did not finish: {sub}')
            await shot(f'02-end-{sub}')
        S = await pg.evaluate('window.PCP.S')
        assert S['garage'] == [] and S['proj']['parts'] == [], f"practice rides fit no part: {S['proj']}"
        assert S['lv']['citire'] == 4 and S['lv']['matematica'] == 4, f"a boy who answers everything alone should start four levels up: {S['lv']}"
        assert not S['placed'].get('citire'), 'four levels solved alone: the next reading ride goes on looking'
        assert S['lv']['scriere'] == 1 and S['placed'].get('scriere'), f"before he reads words, writing starts with letter tracing: {S['lv']} {S['placed']}"
        assert S['days'] and sum(S['days'].values()) == 3 and S['half'] is None, f"finished rides are counted by day: {S['days']} {S['half']}"
        # a boy who has become a reader since then leaves letter tracing and the ride looks for his level after it; a level chosen by hand stays
        started = 'window.PCP.R && window.PCP.R.sub === "scriere" && window.PCP.R.items.length > 0'
        await pg.evaluate("() => { window.PCP.S.lv.citire = 4; }")
        await pg.goto(BASE + '#/'); await pg.goto(BASE + '#/cursa/scriere'); await pg.wait_for_function(started)
        lt = await pg.evaluate('[window.PCP.S.lv.scriere, window.PCP.R.items[0].probe, window.PCP.R.items.length]')
        assert lt == [3, 3, 4], f'a reader should leave letter tracing and be looked at after it: {lt}'
        await pg.evaluate(SET_LEVEL, ['scriere', 1])
        await pg.goto(BASE + '#/'); await pg.goto(BASE + '#/cursa/scriere'); await pg.wait_for_function(started)
        assert (await pg.evaluate('window.PCP.S.lv.scriere')) == 1, 'a level chosen by hand must stay'
        await pg.evaluate("() => { const S = window.PCP.S; S.lv.citire = 3; S.byHand = {}; }")
        # the games: each tile opens its game; its finish wins a part, which goes to his garage
        for k, (game, part, sub) in enumerate([('fabrica', 'volan', 'scriere'), ('magazin', 'motor', 'citire'), ('pista', 'roata', 'matematica')]):
            await pg.goto(BASE + '#/'); await pg.wait_for_selector('.gtile'); await pg.click(f'.gtile[data-game="{game}"]')
            await pg.wait_for_function('window.PCP.R && window.PCP.R.game')
            got = await pg.evaluate('[window.PCP.R.game, window.PCP.R.job, window.PCP.R.sub]')
            assert got == [game, part, sub], f'game {k}: {got}'
            assert await pg.locator(f'.gscene.{game}').count() == 1, f'the {game} scene is missing'
            if not await ride(f'game-{game}', shots=True): errs.append(f'game did not finish: {game}')
            await pg.wait_for_selector('.end .break'); await pg.wait_for_timeout(900); await shot(f'03-end-{game}')
            assert await pg.locator('.won-part').count() == 1, f'the end of {game} should show the part he won'
            S = await pg.evaluate('window.PCP.S')
            assert part in S['proj']['parts'], f'the part did not go on: {part} {S["proj"]}'
        assert S['garage'] == ['kart'] and S['car'] == 'kart', f"the finished kart should be in his garage: {S['garage']}"
        # the next vehicle: he picks one of two, and it goes on the lift
        await pg.goto(BASE + '#/garaj'); await pg.wait_for_selector('.card.pick')
        assert await pg.locator('.card.pick').count() == 2, 'he should choose between two vehicles'
        await shot('04-choose')
        await pg.click('.card.pick[data-car="quadzilla"]'); await pg.wait_for_selector('.to-menu')
        S = await pg.evaluate('window.PCP.S')
        assert S['proj'] == {'v': 'quadzilla', 'parts': []}, f"the chosen vehicle should be on the lift: {S['proj']}"
        await pg.wait_for_function("id => window.G3D.has(id)", arg='quadzilla', timeout=60000); await pg.wait_for_timeout(600); await shot('04-shop-quad')
        # the pit stop: numbers on tyres, the right one goes on the hub; it wins a numbers part of the new vehicle
        await pg.goto(BASE + '#/'); await pg.wait_for_selector('.gtile'); await pg.click('.gtile[data-game="boxe"]')
        await pg.wait_for_function('window.PCP.R && window.PCP.R.game')
        got = await pg.evaluate('[window.PCP.R.game, window.PCP.R.sub, window.PCP.R.job]')
        assert got[:2] == ['boxe', 'matematica'] and got[2], f'the pit stop: {got}'
        if not await ride('game-boxe', shots=True): errs.append('game did not finish: boxe')
        await pg.wait_for_selector('.end .break'); await pg.wait_for_timeout(900); await shot('04-end-boxe')
        S = await pg.evaluate('window.PCP.S')
        assert got[2] in S['proj']['parts'], f"the pit stop's part did not go to the garage: {S['proj']}"
        # his garage: the vehicles he built, in 3D; the paint chips show where a car's panels take a colour, and only there
        await pg.evaluate("() => { const S = window.PCP.S; S.garage.push('bmwm3', 'f458'); localStorage.setItem('turbo:state', JSON.stringify(S)); }")
        await pg.goto(BASE + '#/garaj/kart'); await pg.wait_for_timeout(400)
        assert (await pg.evaluate('window.PCP.S.car')) == 'kart' and not await pg.is_visible('#paints'), 'the kart should stand in the bay, without paint chips'
        await pg.click('[data-mc="bmwm3"]'); await pg.wait_for_function("id => window.G3D.has(id)", arg='bmwm3', timeout=60000)
        mine = await pg.evaluate('window.PCP.S.paint')
        await pg.click('#paints button:nth-child(5)'); await pg.wait_for_timeout(200); S2 = await pg.evaluate('window.PCP.S')
        assert S2['paints'].get('bmwm3') and S2['paint'] == mine, f"the colour of the M3 should be its own: {S2['paints']} {S2['paint']}"
        await shot('04-garage-m3')
        await pg.click('#prev'); await pg.wait_for_timeout(200)
        assert (await pg.evaluate('window.PCP.S.car')) != 'bmwm3', 'the arrow did not bring another car'
        await pg.click('[data-mc="f458"]'); await pg.wait_for_timeout(300)
        assert (await pg.evaluate('window.PCP.S.car')) == 'f458' and await pg.is_visible('#paints'), 'the Ferrari did not come to the bay'
        assert 'ITALIA' in (await pg.inner_text('#plate .name')).upper(), 'the name plate did not follow the car'
        await pg.click('[data-paint="#1E4FB5"]'); await pg.wait_for_timeout(200)
        assert (await pg.evaluate('window.PCP.S.paint')) == '#1E4FB5', 'paint did not apply'
        await shot('04-garage-blue')

        # wrong answers: two misses reveal the answer and bring the task back later in the ride
        await pg.evaluate(SET_LEVEL, ['matematica', 2]); await pg.evaluate("() => { const S = window.PCP.S; S.seenLevel.m3 = true; localStorage.setItem('turbo:state', JSON.stringify(S)); }")
        await pg.goto(BASE + '#/'); await pg.goto(BASE + '#/cursa/matematica')
        await pg.wait_for_function('window.PCP.cur() && !window.PCP.R.gate && document.querySelector("#task").children.length')
        while await pg.evaluate("window.PCP.cur().kind") == 'teach':
            await pg.click('#ok'); await pg.wait_for_timeout(400)
        n0 = await pg.evaluate('window.PCP.R.items.length')
        ans = await pg.evaluate('String(window.PCP.cur().ans)')
        wrong = [x for x in await pg.eval_on_selector_all('.opt', 'els => els.map(e => e.dataset.id)') if x != ans]
        await pg.click(f'.opt[data-id="{wrong[0]}"]'); await pg.wait_for_timeout(250); await shot('05-wrong-once')
        await pg.click(f'.opt[data-id="{wrong[1]}"]'); await pg.wait_for_timeout(150); await shot('06-revealed')
        await pg.wait_for_timeout(900)
        n1 = await pg.evaluate('window.PCP.R.items.length')
        assert n1 == n0 + 1, f'missed task not brought back {n0} {n1}'

        # every level of every track, ridden to the finish
        levels = await pg.evaluate("() => Object.fromEntries(Object.entries(window.PCP.LEVELS).map(([s, l]) => [s, l.length]))")
        for sub, cnt in levels.items():
            for i in range(cnt):
                await pg.evaluate(SET_LEVEL, [sub, i])
                await pg.goto(BASE + '#/'); await pg.goto(BASE + f'#/cursa/{sub}')
                if not await ride(f'L-{sub}-{i+1}', shots=(i % 3 == 0)): errs.append(f'ride did not finish: {sub} {i+1}')
        # English demo switch, then back
        await pg.click('.lang [data-lang="en"]'); await pg.goto(BASE + '#/cursa/citire'); await pg.wait_for_timeout(2500); await shot('08-en-ride')
        await pg.goto(BASE + '#/'); await pg.wait_for_timeout(300); await shot('09-home-en')
        await pg.goto(BASE + '#/adulti'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/10-adults-en.png', full_page=True)
        await pg.click('.lang [data-lang="ro"]'); await pg.wait_for_timeout(300)
        said = await pg.evaluate('window.__said || []')
        json.dump(sorted(set(said)), open(f'{OUT}/said.json', 'w'), ensure_ascii=False, indent=0)
        noclip = sorted(set(await pg.evaluate('window.__noClip || []')))
        if noclip: print(f'NO CLIP ({len(noclip)}):', noclip[:12])
        assert (await pg.evaluate('window.__helpTest')) == 'ok', 'a tap for help on a reading task did not count as help'
        # he reads first: no workshop task may be answered by listening and picking a photo
        bad = await pg.evaluate("""() => { const out = []; const lv0 = JSON.parse(JSON.stringify(S.lv));
          for (let c = 0; c <= 10; c++) for (let w = 0; w <= 5; w++) { S.lv.citire = c; S.lv.scriere = w;
            for (let k = 0; k < PARTS.length; k++) for (let n = 0; n < 6; n++) { const it = workTask(k, n); if (it.kind === 'choice' && it.hear && !it.signs) out.push(c + ':' + k + ':' + n); } }
          S.lv = lv0; return out; }""")
        assert not bad, f'workshop has listen-and-pick-photo tasks: {bad[:5]}'
        # finding his level: one miss is not yet his level (two right in a row after it pass the level, as a shaky pass); two misses at the next level end the search,
        # and because he came to it over a shaky pass he starts on the level below it. The ride goes on there as a normal one.
        await pg.evaluate("() => { const S = window.PCP.S; S.placed = {}; S.byHand = {}; S.lv.citire = 0; S.units = {}; S.hist = {}; S.seenLevel = {}; S.looked = {}; S.half = null; S.shaky = {}; S.prov = {}; }")
        await pg.goto(BASE + '#/'); await pg.goto(BASE + '#/cursa/citire'); await pg.wait_for_function('window.PCP.R && window.PCP.R.sub === "citire" && window.PCP.R.items.length > 0')
        probes = 'window.PCP.R.items.filter(x => x.probe != null).length'
        pl = [await pg.evaluate(probes)]
        await task(True); await task()            # one miss and one right at the first level
        pl.append(await pg.evaluate(probes))
        await task()                              # the third task from it, right: the level is passed
        pl += await pg.evaluate('[window.PCP.S.lv.citire, !!window.PCP.S.placed.citire]')
        await task(True); await task(True)        # two misses at the next level: the search ends
        pl += await pg.evaluate('[window.PCP.S.lv.citire, !!window.PCP.S.placed.citire, window.PCP.R.items.slice(window.PCP.R.i).filter(x => x.probe != null).length, window.PCP.R.items.length]')
        assert pl[:6] == [6, 7, 1, False, 0, True] and pl[6] == 0 and pl[7] >= 9, f'level finding: {pl}'

        async def search(extra=''):
            await pg.goto(BASE + '#/'); await pg.wait_for_timeout(200)
            await pg.evaluate("() => { const S = window.PCP.S; S.placed = {}; S.byHand = {}; S.lv.citire = 0; S.units = {}; S.hist = {}; S.seenLevel = {}; S.looked = {}; S.half = null; S.shaky = {}; S.prov = {}; %s }" % extra)
            await pg.goto(BASE + '#/cursa/citire'); await pg.wait_for_function('window.PCP.R && window.PCP.R.sub === "citire" && window.PCP.R.items.length > 0 && window.PCP.R.i === 0')
        # a clean pass of the first level, then two misses at the next: that level is his, until the first ride on it has confirmed it
        await search()
        await task(); await task(); await task(True); await task(True)
        pc = await pg.evaluate('[window.PCP.S.lv.citire, !!window.PCP.S.placed.citire, !!window.PCP.S.prov.citire]')
        assert pc == [1, True, True], f'level finding after a clean pass: {pc}'
        # his first three tasks at that fresh level all go wrong: one level down in the middle of the ride, the rest of the ride comes from there and the ride ends
        keep = await pg.evaluate('JSON.stringify(window.PCP.S)')
        async def to_task():
            for _ in range(8):   # cards on the way are passed
                await pg.wait_for_function("window.PCP.R && window.PCP.cur() && !window.PCP.R.locked && !window.PCP.R.gate && document.querySelector('#task').children.length", timeout=8000)
                if not await pg.evaluate("['teach', 'meet'].includes(window.PCP.cur().kind)"): break
                await task()
        await to_task(); await task(True); await to_task(); await task(True)
        eo = [await pg.evaluate('window.PCP.S.lv.citire')]
        # a miss counts at the wrong tap itself: if he leaves the ride now, the level is already one lower
        await to_task()
        assert await pg.evaluate(MISS), 'no wrong answer to tap'
        await pg.wait_for_timeout(300)
        eo.append(await pg.evaluate('window.PCP.S.lv.citire'))
        await task()
        eo += await pg.evaluate("[window.PCP.S.lv.citire, !!window.PCP.S.prov.citire, window.PCP.R.items.slice(window.PCP.R.i).every(x => x.lv === 'c1' || x.levelTeach === 'c1'), window.PCP.R.items.length - window.PCP.R.i]")
        for _ in range(8):   # the end screen comes a moment after the last task
            try: await pg.wait_for_function("document.querySelector('.end') || (window.PCP.R && window.PCP.cur() && !window.PCP.R.locked && !window.PCP.R.gate && document.querySelector('#task').children.length)", timeout=12000)
            except Exception: errs.append('after easing off the ride stood still: ' + await pg.evaluate("JSON.stringify([window.PCP.R.i, window.PCP.R.items.length, window.PCP.R.locked, !!window.PCP.R.gate, (window.PCP.cur() || {}).kind, (window.PCP.cur() || {}).lv, location.hash])")); break
            if await pg.locator('.end').count(): break
            await task()
        eo.append(await pg.locator('.end').count())
        assert eo[:5] == [1, 0, 0, True, True] and 2 <= eo[5] <= 5 and eo[6] == 1, f'three misses at a fresh level should ease off in the middle of the ride: {eo}'
        await pg.evaluate("s => { const S = window.PCP.S; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(s)); }", keep)
        # the same in single steps: in the middle of a ride only a fresh level with nothing right of three counts; between rides the whole rule does
        rs = await pg.evaluate("""() => { const S = window.PCP.S, keep = JSON.stringify(S), id = LEVELS.citire[5].id, out = [];
          for (const [h, prov, mid] of [[[0, 0, 0], true, true], [[0, 0], true, true], [[0, 0, 0], false, true], [[0, 1, 0, 0, 1, 0], false, true], [[0, 1, 0, 0, 1, 0], false, false]]) { S.lv.citire = 5; S.placed = { citire: true }; S.prov = { citire: prov }; S.byHand = {}; S.hist = { [id]: h }; out.push([stepBack('citire', mid), S.lv.citire]); }
          Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(keep)); return out; }""")
        assert rs == [[True, 4], [False, 5], [False, 5], [False, 5], [True, 4]], f'stepping back in the middle of a ride and between rides: {rs}'
        # a boy who left a ride that went badly: the next ride starts one level lower
        await pg.goto(BASE + '#/'); await pg.wait_for_timeout(200)
        await pg.evaluate("() => { const S = window.PCP.S; window.__keep = JSON.stringify(S); S.lv.citire = 5; S.placed = { citire: true }; S.prov = {}; S.byHand = {}; S.half = null; S.hist[LEVELS.citire[5].id] = [0, 1, 0, 0, 1, 0]; }")
        await pg.goto(BASE + '#/cursa/citire'); await pg.wait_for_function('window.PCP.R && window.PCP.R.sub === "citire" && window.PCP.R.items.length > 0 && window.PCP.R.i === 0')
        rl = await pg.evaluate("[window.PCP.S.lv.citire, window.PCP.R.items.some(x => x.lv === LEVELS.citire[5].id)]")
        assert rl == [4, False], f'a ride after one that went badly should start a level lower: {rl}'
        await pg.goto(BASE + '#/'); await pg.wait_for_timeout(200)
        await pg.evaluate("() => { const S = window.PCP.S; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(window.__keep)); }")
        # a level fresh from the search is taken back at three right of the first six; four right confirm it; fewer than six tasks decide nothing
        pv = await pg.evaluate("""() => { const S = window.PCP.S, keep = JSON.stringify(S), id = LEVELS.citire[5].id, out = [];
          for (const h of [[0, 1, 0, 1, 1, 0], [1, 1, 0, 1, 1, 0], [1, 0, 1]]) { S.lv.citire = 5; S.placed = { citire: true }; S.prov = { citire: true }; S.byHand = {}; S.hist = { [id]: h }; adjustLevel('citire'); out.push([S.lv.citire, S.prov.citire]); }
          Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(keep)); return out; }""")
        assert pv == [[4, True], [5, False], [5, True]], f'the first ride after the search: {pv}'
        # ten in a row before he has seen enough of a level to move up: the app looks again for his level, once (nine of ten do the same, eight do not)
        la = await pg.evaluate("""() => { const S = window.PCP.S, keep = JSON.stringify(S); S.lv.citire = 0; S.placed = { citire: true }; S.looked = {}; S.byHand = {}; S.hist = { c1: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] }; S.units = { 'c1:a': { b: 3, d: 0, n: 3 }, 'c1:m': { b: 3, d: 0, n: 3 } };
          const a = [adjustLevel('citire'), S.placed.citire, S.lv.citire, !!S.looked.c1]; S.placed.citire = true; adjustLevel('citire'); a.push(S.placed.citire);
          Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(keep)); return a; }""")
        assert la == [None, False, 0, True, True], f'ten in a row should make the app look again, once: {la}'
        lb = await pg.evaluate("""() => { const S = window.PCP.S, keep = JSON.stringify(S), out = [];
          for (const h of [[1, 1, 1, 0, 1, 1, 1, 1, 1, 1], [1, 0, 1, 1, 1, 0, 1, 1, 1, 1]]) { S.lv.citire = 0; S.placed = { citire: true }; S.looked = {}; S.prov = {}; S.byHand = {}; S.hist = { c1: h }; S.units = { 'c1:a': { b: 3, d: 0, n: 3 }, 'c1:m': { b: 3, d: 0, n: 3 } }; adjustLevel('citire'); out.push(S.placed.citire); }
          Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(keep)); return out; }""")
        assert lb == [False, True], f'nine of ten look again, eight of ten do not: {lb}'
        # a level that is plainly too hard (two right of the first six) steps back after one ride; three right of six does not
        sb = await pg.evaluate("""() => { const S = window.PCP.S, keep = JSON.stringify(S), id = LEVELS.citire[5].id, out = [];
          for (const h of [[0, 1, 0, 0, 1, 0], [0, 1, 0, 1, 1, 0], [1, 0, 0, 0, 1]]) { S.lv.citire = 5; S.placed = { citire: true }; S.prov = {}; S.byHand = {}; S.hist = { [id]: h }; adjustLevel('citire'); out.push(S.lv.citire); }
          Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(keep)); return out; }""")
        assert sb == [4, 5, 5], f'the quick step back: {sb}'
        # a ride he leaves goes on from the same place the same day; the lap bar shows the part already driven
        await pg.evaluate("() => { const S = window.PCP.S; S.lv.matematica = 3; S.placed = { citire: true, matematica: true, scriere: true }; S.seenLevel.m4 = true; S.half = null; }")
        await pg.goto(BASE + '#/'); await pg.goto(BASE + '#/cursa/matematica'); await pg.wait_for_function('window.PCP.R && window.PCP.R.sub === "matematica"')
        await task(); await task(); await task()
        done = await pg.evaluate('window.PCP.R.i')
        await pg.goto(BASE + '#/'); await pg.wait_for_timeout(200); await pg.goto(BASE + '#/cursa/matematica')
        await pg.wait_for_function('window.PCP.R && window.PCP.R.sub === "matematica" && document.querySelectorAll("#lap i").length > 0')
        hf = await pg.evaluate('[window.PCP.R.pre, document.querySelectorAll("#lap i.on").length, window.PCP.R.items.filter(x => x.kind !== "teach").length]')
        assert done == 3 and hf[0] == 3 and hf[1] == 3 and 1 <= hf[2] <= 3, f'a ride left halfway should go on where it stopped: {hf} after {done}'
        if not await ride('half'): errs.append('the rest of a half ride did not finish')
        assert (await pg.evaluate('window.PCP.S.half')) is None, 'a finished ride leaves nothing halfway'
        # the number road: taps on the throttle faster than the voice finish the hops once, with no error
        dbl = None
        for _ in range(5):
            await pg.goto(BASE + '#/'); await pg.goto(BASE + '#/cursa/matematica'); await pg.wait_for_function('window.PCP.R && window.PCP.R.sub === "matematica"')
            for _ in range(12):
                await pg.wait_for_function("document.querySelector('.end') || (window.PCP.R && window.PCP.cur() && !window.PCP.R.locked && !window.PCP.R.gate && document.querySelector('#task').children.length)", timeout=8000)
                if await pg.locator('.end').count(): break
                if await pg.evaluate("window.PCP.cur().kind === 'line' && window.PCP.cur().mode !== 'find'"):
                    dbl = await pg.evaluate("""async () => { const it = window.PCP.cur(), w = ms => new Promise(r => setTimeout(r, ms));
                      for (let k = 0; k < it.hops + 3; k++) { const g = document.querySelector('#gas'); if (g) g.click(); } await w(500);
                      return [document.querySelectorAll('.ask').length, !!document.querySelector('#gas'), window.PCP.R.pos === +it.ans]; }""")
                    break
                await task()
            if dbl: break
        assert dbl == [1, False, True], f'the throttle tapped fast: {dbl}'
        await pg.evaluate("() => { const S = window.PCP.S; S.placed = { citire: true, matematica: true, scriere: true }; S.lv.citire = 10; }")
        # practice levels never show the same item twice in a ride
        rep = await pg.evaluate("() => { const S = window.PCP.S, keep = JSON.stringify(S); S.units = {}; S.seenLevel = { s1: true, m1: true }; const out = []; for (const sub of ['scriere', 'matematica']) { S.lv[sub] = 0; const u = window.PCP.pickRound(sub).map(x => x.unit); out.push(new Set(u).size === u.length && u.length === 6); } Object.assign(S, JSON.parse(keep)); return out; }")
        assert rep == [True, True], f'a practice ride repeats an item: {rep}'
        # quiet is the default: nothing is said unasked, a tap on the speaker still speaks
        q = await pg.evaluate("""async () => { const S = window.PCP.S, w = ms => new Promise(r => setTimeout(r, ms)); S.talk = 'ask';
          location.hash = '#/'; await w(400); window.__said = []; location.hash = '#/cursa/citire'; await w(7000);
          const unasked = window.__said.length, b = document.querySelector('#sayBtn, #replay'); if (b) b.click(); await w(500);
          return [unasked, window.__said.length]; }""")
        assert q[0] == 0 and q[1] > 0, f'quiet mode: {q[0]} phrases said unasked, {q[1]} after a tap on the speaker'
        # quiet mode, a listening task: its answers wait until he has tapped the speaker; a tap on one of them only points at the speaker
        await pg.evaluate("() => { const S = window.PCP.S; S.talk = 'ask'; S.lv.scriere = 0; S.placed.scriere = true; S.half = null; }")
        await pg.goto(BASE + '#/'); await pg.goto(BASE + '#/cursa/scriere'); await pg.wait_for_function('window.PCP.R && window.PCP.R.sub === "scriere"'); gate = None
        for _ in range(60):
            await pg.wait_for_timeout(150)
            st = await pg.evaluate("() => { const P = window.PCP, R = P.R, it = P.cur(); return !R || !it || R.locked || !document.querySelector('#task').children.length ? 'wait' : it.hear && it.kind === 'choice' ? 'listen' : 'other'; }")
            if st == 'wait': continue
            if st == 'other': await pg.evaluate(ANSWER); continue
            gate = await pg.evaluate("""async () => { const P = window.PCP, R = P.R, it = P.cur(), w = ms => new Promise(r => setTimeout(r, ms)), q = s => document.querySelector(s);
              const look = () => [R.gate, q('.opts').classList.contains('wait'), q('#sayBtn').classList.contains('call')], before = look();
              [...document.querySelectorAll('.opt')].find(b => b.dataset.id !== String(it.ans)).click(); await w(100);
              const tapped = [R.tries, R.locked, R.gate, document.querySelectorAll('.opt.bad').length];
              q('#sayBtn').click(); await w(400); const after = look();
              [...document.querySelectorAll('.opt')].find(b => b.dataset.id === String(it.ans)).click(); await w(100);
              const locked = R.locked;
              // the next listening task: he never finds the speaker and taps a waiting answer twice; the second tap brings the voice
              for (let k = 0; k < 80 && !(P.cur() !== it && P.R.gate && !P.R.locked && q('.opts.wait')); k++) await w(100);
              const it2 = P.cur(), said0 = (window.__said || []).length, o = [...document.querySelectorAll('.opt')].find(b => b.dataset.id !== String(it2.ans));
              o.click(); await w(80); const once = P.R.gate; o.click(); await w(600);
              return [before, tapped, after, locked, [it2 !== it, once, P.R.gate, P.R.tries, (window.__said || []).length > said0]]; }""")
            break
        assert gate == [[True, True, True], [0, False, True, 0], [False, False, False], True, [True, True, False, 0, True]], f'the listening gate: {gate}'
        await pg.evaluate("() => { window.PCP.S.talk = 'auto'; }")
        # sound effects are off by default too: the whole walk made no sound; switched on, the same call does
        snd = await pg.evaluate("""async () => { const S = window.PCP.S, before = window.__nodes; S.mute = false; SFX.beep(); await new Promise(r => setTimeout(r, 200)); const on = window.__nodes - before; S.mute = true; return [before, on]; }""")
        assert snd[0] == 0 and snd[1] > 0, f'sound effects: {snd[0]} sounds made while off, {snd[1]} when switched on'
        print('KINDS:', sorted(kinds))
        print('ERRORS:', 'none' if not errs else errs)
        await b.close()
asyncio.run(main())
