# End-to-end walk through Turbo in headless Chromium at phone size.
# Speech is stubbed (__fastVoice: every phrase is logged instead of played, and phrases with no
# recorded clip are listed) and motion reduced, so the walk runs fast. WebGL runs on SwiftShader,
# so the 3D garage, ride strip and workshop are exercised too.
# Usage: python3 tools/e2e.py <out_dir>   (server: python3 -m http.server 8771 --bind 127.0.0.1)
import asyncio, sys, json
from playwright.async_api import async_playwright
OUT = sys.argv[1]; BASE = 'http://127.0.0.1:8771/'
STUB = """
window.__fastVoice = true;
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
SET_LEVEL = """([sub, i]) => { const S = window.PCP.S; S.lv[sub] = i; localStorage.setItem('turbo:state', JSON.stringify(S)); }"""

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
        # a first ride on each track, from a fresh start: three rides earn the next car
        for sub in ['citire', 'matematica', 'scriere']:
            await pg.goto(BASE + f'#/cursa/{sub}')
            if not await ride(f'first-{sub}', shots=True): errs.append(f'first ride did not finish: {sub}')
            await shot(f'02-end-{sub}')
        S = await pg.evaluate('window.PCP.S')
        assert S['cars'] == ['f458', 'bmw2002'] and S['carRides'] == 0, f"three rides should earn the BMW: {S['cars']} {S['carRides']}"
        # the Start button picks the ride: after three rides it is reading again
        await pg.goto(BASE + '#/'); await pg.wait_for_timeout(300); await pg.click('#go'); await pg.wait_for_function('window.PCP.R && window.PCP.R.sub')
        assert (await pg.evaluate('window.PCP.R.sub')) == 'citire', 'Start should pick reading after three rides'
        # the showroom: his cars in colour, a tap shows one large; a car still to win stays an outline
        await pg.goto(BASE + '#/colectie'); await pg.wait_for_timeout(500)
        await pg.click('.card[data-car="bmw2002"]'); await pg.wait_for_timeout(200)
        assert 'BMW 2002' in await pg.inner_text('#showcase') and await pg.locator('#showcase .carpic.own').count() == 1, 'showroom did not show the BMW'
        await pg.click('.card[data-car="f40"]'); await pg.wait_for_timeout(200)
        assert await pg.locator('#showcase .carpic.own').count() == 0, 'a car still to win must stay an outline'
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
        # quiet is the default: nothing is said unasked, a tap on the speaker still speaks
        q = await pg.evaluate("""async () => { const S = window.PCP.S, w = ms => new Promise(r => setTimeout(r, ms)); S.talk = 'ask';
          location.hash = '#/'; await w(400); window.__said = []; location.hash = '#/cursa/citire'; await w(7000);
          const unasked = window.__said.length, b = document.querySelector('#sayBtn, #replay'); if (b) b.click(); await w(500);
          return [unasked, window.__said.length]; }""")
        assert q[0] == 0 and q[1] > 0, f'quiet mode: {q[0]} phrases said unasked, {q[1]} after a tap on the speaker'
        print('KINDS:', sorted(kinds))
        print('ERRORS:', 'none' if not errs else errs)
        await b.close()
asyncio.run(main())
