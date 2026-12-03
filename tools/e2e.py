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
  if (R.locked) return 'busy';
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
    const b = qa('.stop').find(x => x.dataset.k === it.ans); if (!b || b.disabled) return 'MISSING line ' + it.key + ' ans=' + it.ans + ' pos=' + R.pos; b.click(); return 'line:' + it.mode;
  }
  if (it.kind === 'build') {
    if (R.slots && !R.slots.includes(null)) return 'busy'; // the trailer is being checked
    for (const want of it.target) { const b = qa('.tile:not(.used)').find(x => x.textContent === want); if (!b) return 'MISSING build ' + it.key + ' want=' + want + ' tiles=' + it.tiles.join('|'); b.click(); await sl(20); }
    return 'build:' + it.lv;
  }
  if (it.kind === 'trace') { for (let k = 0; k < 40 && !R.autoTrace; k++) await sl(100); if (!R.autoTrace) return 'MISSING trace'; R.autoTrace(); return 'trace:' + it.lv; }
  return '?' + it.kind;
}
"""
SET_LEVEL = """([sub, i]) => { const S = window.PCP.S; S.lv[sub] = i; (S.placed = S.placed || {})[sub] = true; localStorage.setItem('turbo:state', JSON.stringify(S)); }"""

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
        async def ride(tag, shots=False, limit=40):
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

        await pg.goto(BASE); await pg.wait_for_selector('.stage3d.live', timeout=40000); await pg.wait_for_timeout(1200); await shot('01-home')
        # a fresh start: a small garage of his own, and the first ride already wins a car
        S = await pg.evaluate('window.PCP.S')
        assert len(S['cars']) == 4 and S['carRides'] == 2, f"a fresh start should have four cars and a car one ride away: {S['cars']} {S['carRides']}"
        assert S['mute'] is True, 'sound effects must be off on a fresh start'
        # the first ride on each track finds his level: this walk answers everything alone, so it climbs
        for sub in ['citire', 'matematica', 'scriere']:
            await pg.goto(BASE + f'#/cursa/{sub}')
            if not await ride(f'first-{sub}', shots=True): errs.append(f'first ride did not finish: {sub}')
            await shot(f'02-end-{sub}')
        S = await pg.evaluate('window.PCP.S')
        assert len(S['cars']) == 5 and S['carRides'] == 2, f"the first ride should win a car, the next two bring the following one close: {S['cars']} {S['carRides']}"
        assert S['lv']['citire'] == 4 and S['lv']['matematica'] == 4, f"a boy who answers alone should start four levels up: {S['lv']}"
        assert S['lv']['scriere'] == 5 and S['placed'].get('scriere'), f"a reader skips letter tracing and is placed in writing: {S['lv']} {S['placed']}"
        # the Start button picks the ride: after three rides it is reading again
        await pg.goto(BASE + '#/'); await pg.wait_for_timeout(300); await pg.click('#go'); await pg.wait_for_function('window.PCP.R && window.PCP.R.sub')
        assert (await pg.evaluate('window.PCP.R.sub')) == 'citire', 'Start should pick reading after three rides'
        # the showroom: his cars in colour, a tap shows one large; a car still to win stays an outline
        await pg.goto(BASE + '#/colectie'); await pg.wait_for_timeout(500)
        await pg.click('.card[data-car="bmw2002"]'); await pg.wait_for_timeout(200)
        assert 'BMW 2002' in await pg.inner_text('#showcase') and await pg.locator('#showcase .carpic.own').count() == 1, 'showroom did not show the BMW'
        await pg.click('.card[data-car="f40"]'); await pg.wait_for_timeout(200)
        assert await pg.locator('#showcase .carpic.own').count() == 0, 'a car still to win must stay an outline'
        # he picks the car he rides for: it becomes the next one, and the ride after wins it
        await pg.click('#want'); await pg.wait_for_timeout(300)
        assert (await pg.evaluate('window.PCP.S.want')) == 'f40' and await pg.locator('#showcase .kicker.gold').count() == 1, 'choosing a car to ride for did not work'
        await shot('02-showroom')
        # the workshop: six stations build the whole car, then a new build starts
        for k in range(6):
            await pg.goto(BASE + '#/'); await pg.goto(BASE + '#/atelier')
            if not await ride(f'work-{k}', shots=(k in (0, 1))): errs.append(f'workshop ride {k} did not finish')
            await shot(f'03-work-end-{k}')
        S = await pg.evaluate('window.PCP.S')
        assert S['build']['done'] == 1 and S['build']['parts'] == [], f"the workshop car should be finished: {S['build']}"
        # a reader and writer gets reading, letter and crate tasks in the workshop
        await pg.evaluate(SET_LEVEL, ['citire', 8]); await pg.evaluate(SET_LEVEL, ['scriere', 4])
        await pg.goto(BASE + '#/'); await pg.goto(BASE + '#/atelier')
        if not await ride('work-reader', shots=True): errs.append('workshop reader ride did not finish')
        await pg.evaluate(SET_LEVEL, ['citire', 0]); await pg.evaluate(SET_LEVEL, ['scriere', 0])
        # paint in the garage
        await pg.goto(BASE + '#/'); await pg.wait_for_timeout(300)
        # the car he won last waits in the bay; a photo car has no paint; the arrows and his cars below bring another one
        won = await pg.evaluate('window.PCP.S.car')
        assert won and won != 'f458' and won in (await pg.evaluate('window.PCP.S.cars')), f'the car he won should stand in the bay: {won}'
        # a car with a 3D model arrives in the bay and turns; the paint chips show where its panels take a colour, and only there
        m3 = await pg.evaluate('id => (window.M3D || {})[id] || null', won)
        assert (await pg.is_visible('#paints')) == bool(m3 and m3['paint']), 'the paint chips and the car in the bay disagree'
        if m3:
            await pg.wait_for_function('id => window.G3D.has(id)', arg=won, timeout=60000)
            if m3['paint']:
                mine = await pg.evaluate('window.PCP.S.paint')
                await pg.click('[data-paint="#F5C518"]') if await pg.query_selector('[data-paint="#F5C518"]') else await pg.click('#paints button:nth-child(5)')
                await pg.wait_for_timeout(200); S2 = await pg.evaluate('window.PCP.S')
                assert S2['paints'].get(won) and S2['paint'] == mine, f"the colour of {won} should be its own: {S2['paints']} {S2['paint']}"
            await shot('04-home-won')
        await pg.click('#prev'); await pg.wait_for_timeout(200)
        assert (await pg.evaluate('window.PCP.S.car')) != won, 'the arrow did not bring another car'
        await pg.click('[data-mc="f458"]'); await pg.wait_for_timeout(300)
        assert (await pg.evaluate('window.PCP.S.car')) == 'f458' and await pg.is_visible('#paints'), 'the Ferrari did not come back to the bay'
        assert 'ITALIA' in (await pg.inner_text('#plate .name')).upper(), 'the name plate did not follow the car'
        await pg.click('[data-paint="#1E4FB5"]'); await pg.wait_for_timeout(200)
        assert (await pg.evaluate('window.PCP.S.paint')) == '#1E4FB5', 'paint did not apply'
        await shot('04-home-blue')

        # wrong answers: two misses reveal the answer and bring the task back later in the ride
        await pg.evaluate(SET_LEVEL, ['matematica', 2]); await pg.evaluate("() => { const S = window.PCP.S; S.seenLevel.m3 = true; localStorage.setItem('turbo:state', JSON.stringify(S)); }")
        await pg.goto(BASE + '#/'); await pg.goto(BASE + '#/cursa/matematica')
        await pg.wait_for_function('window.PCP.cur() && document.querySelector("#task").children.length')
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
        # the first ride finds his level: a miss on the first task keeps him there and the ride goes on as a normal one
        pl = await pg.evaluate("""async () => { const S = window.PCP.S, w = ms => new Promise(r => setTimeout(r, ms)); S.placed = {}; S.lv.citire = 0; S.units = {}; S.hist = {}; S.seenLevel = {};
          location.hash = '#/'; await w(300); location.hash = '#/cursa/citire'; await w(2500);
          const R = window.PCP.R, it = window.PCP.cur(), probes = R.items.filter(x => x.probe != null).length;
          const bad = [...document.querySelectorAll('.opt')].find(b => b.dataset.id !== String(it.ans)); bad.click(); await w(400);
          [...document.querySelectorAll('.opt')].find(b => b.dataset.id === String(it.ans)).click(); await w(2500);
          return [probes, S.lv.citire, !!S.placed.citire, window.PCP.R.items.slice(1).filter(x => x.probe != null).length, window.PCP.R.items.length]; }""")
        assert pl[0] == 8 and pl[1] == 0 and pl[2] and pl[3] == 0 and pl[4] >= 6, f'level finding after a miss: {pl}'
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
        # sound effects are off by default too: the whole walk made no sound; switched on, the same call does
        snd = await pg.evaluate("""async () => { const S = window.PCP.S, before = window.__nodes; S.mute = false; SFX.beep(); await new Promise(r => setTimeout(r, 200)); const on = window.__nodes - before; S.mute = true; return [before, on]; }""")
        assert snd[0] == 0 and snd[1] > 0, f'sound effects: {snd[0]} sounds made while off, {snd[1]} when switched on'
        print('KINDS:', sorted(kinds))
        print('ERRORS:', 'none' if not errs else errs)
        await b.close()
asyncio.run(main())
