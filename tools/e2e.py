# End-to-end walk through Turbo in headless Chromium at phone size.
# Speech is stubbed (headless has no voices) and motion reduced, so the walk runs fast.
# Usage: python3 tools/e2e.py <out_dir>   (server: python3 -m http.server 8771 --bind 127.0.0.1)
import asyncio, sys, json
from playwright.async_api import async_playwright
OUT = sys.argv[1]; BASE = 'http://127.0.0.1:8771/'
STUB = """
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
  if (it.kind === 'teach') { q('#ok').click(); return 'teach'; }
  if (it.kind === 'choice') return pickOpt() || 'choice:' + it.lv;
  if (it.kind === 'road') {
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
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='ro-RO', reduced_motion='reduce')
        await ctx.add_init_script(STUB)
        pg = await ctx.new_page()
        errs, kinds = [], set()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'fonts.g' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        async def shot(n): await pg.screenshot(path=f'{OUT}/{n}.png')
        async def ride(tag, shots=False, limit=40):
            await pg.wait_for_function('window.PCP.R && window.PCP.cur() && document.querySelector("#task").children.length', timeout=8000)
            for k in range(limit):
                if await pg.locator('.end').count(): return True
                r = await pg.evaluate(ANSWER)
                if r == 'busy': await pg.wait_for_timeout(120); continue
                if r.startswith('MISSING') or r.startswith('?'): errs.append(f'{tag}: {r}'); return False
                kinds.add(r.split(':')[0] + (':' + r.split(':')[1] if r.startswith('line') else ''))
                if shots and k in (1, 2): await shot(f'{tag}-{k}')
                await pg.wait_for_timeout(260)
            return bool(await pg.locator('.end').count())

        await pg.goto(BASE); await pg.wait_for_timeout(700); await shot('01-home')
        # a first ride on each track, from a fresh start
        for sub in ['citire', 'matematica', 'scriere']:
            await pg.goto(BASE + f'#/cursa/{sub}')
            if not await ride(f'first-{sub}', shots=True): errs.append(f'first ride did not finish: {sub}')
            await shot(f'02-end-{sub}')
        pj = await pg.evaluate('window.PCP.S.project')
        assert pj and pj['parts'] == 3, f'three rides should give three parts: {pj}'
        await pg.goto(BASE + '#/cursa/citire'); await ride('fourth')
        S = await pg.evaluate('window.PCP.S')
        assert 'truck' in S['owned']['veh'] and S['project'] is None, 'the fourth part should finish the monster truck'
        await shot('03-truck-done')
        await pg.goto(BASE + '#/'); await pg.wait_for_timeout(300); await shot('04-home-choose-next')
        await pg.click('.pj-opt >> nth=0'); await pg.wait_for_timeout(200)
        assert (await pg.evaluate('window.PCP.S.project'))['parts'] == 0, 'next project not chosen'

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
        # paint shop: a free color applies, a locked one does not
        await pg.goto(BASE + '#/vopsea'); await pg.wait_for_timeout(300)
        await pg.click('.p-cell[data-k="col"][data-v="#2C6BE0"]'); await pg.wait_for_timeout(200)
        veh = await pg.evaluate('window.PCP.S.raceVeh')
        assert (await pg.evaluate(f'window.PCP.S.look["{veh}"].col')) == '#2C6BE0', 'paint did not apply'
        await shot('07-paint')
        # English demo switch, then back
        await pg.click('.lang [data-lang="en"]'); await pg.goto(BASE + '#/cursa/citire'); await pg.wait_for_timeout(2500); await shot('08-en-ride')
        await pg.goto(BASE + '#/'); await pg.wait_for_timeout(300); await shot('09-home-en')
        await pg.goto(BASE + '#/adulti'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/10-adults-en.png', full_page=True)
        await pg.click('.lang [data-lang="ro"]'); await pg.wait_for_timeout(300)
        said = await pg.evaluate('window.__said || []')
        json.dump(said, open(f'{OUT}/said.json', 'w'), ensure_ascii=False, indent=0)
        print('KINDS:', sorted(kinds))
        print('ERRORS:', 'none' if not errs else errs)
        await b.close()
asyncio.run(main())
