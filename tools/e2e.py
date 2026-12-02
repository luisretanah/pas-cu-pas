# End-to-end walk through Pas cu pas in headless Chromium at phone size.
# Speech is stubbed (headless has no voices) so the walk runs at full speed.
# Usage: python3 tools/e2e.py <out_dir>   (server: python3 -m http.server 8771 --bind 127.0.0.1, port 8771)
import asyncio, sys, json
from playwright.async_api import async_playwright
OUT = sys.argv[1]; BASE = 'http://127.0.0.1:8771/'
STUB = """
(() => { const s = window.speechSynthesis; if (!s) return;
  s.speak = u => setTimeout(() => { window.__said = (window.__said || []).concat(u.text); u.onend && u.onend(); }, 30);
  s.cancel = () => {}; })();
"""
ANSWER = """
async () => {
  const R = window.PCP.R; if (!R || !R.items.length) return 'none';
  const it = R.items[R.i]; if (!it) return 'none';
  if (it.kind === 'teach') { document.querySelector('#ok').click(); return 'teach'; }
  if (it.kind === 'choice') { const o = [...document.querySelectorAll('.opt')]; const b = o.find(b => b.dataset.id === String(it.ans)); if (!b) return 'MISSING ' + it.key + ' ans=' + it.ans + ' opts=' + o.map(x => x.dataset.id).join('|') + ' shown=' + document.querySelector('.cap')?.textContent; b.click(); return 'choice:' + it.lv; }
  if (it.kind === 'build') { const used = new Set(); for (const want of it.target) { const tiles = [...document.querySelectorAll('.tile:not(.used)')]; const b = tiles.find(x => x.textContent === want); if (!b) return 'MISSING build ' + it.key + ' want=' + want + ' tiles=' + tiles.map(x => x.textContent).join('|') + ' target=' + it.target.join('|') + ' all=' + it.tiles.join('|'); b.click(); } return 'build:' + it.lv; }
  if (it.kind === 'trace') { for (let k = 0; k < 30 && !R.autoTrace; k++) await new Promise(r => setTimeout(r, 100)); R.autoTrace(); return 'trace:' + it.lv; }
  return '?';
}
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='ro-RO')
        await ctx.add_init_script(STUB)
        pg = await ctx.new_page()
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'fonts.g' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        async def shot(n): await pg.screenshot(path=f'{OUT}/{n}.png')
        await pg.goto(BASE); await pg.wait_for_timeout(900); await shot('01-home')
        # one daily mixed round, all answers right
        await pg.click('.go'); await pg.wait_for_timeout(500); await shot('02-mix-first')
        seen = []
        for k in range(30):
            r = await pg.evaluate(ANSWER); seen.append(r)
            if r == 'none': break
            await pg.wait_for_timeout(700 if r != 'teach' else 300)
        await pg.wait_for_timeout(400); await shot('03-end')
        assert await pg.locator('.end .sticker').count() == 1, 'no end screen'
        # wrong answers: two misses reveal the answer and requeue the item
        await pg.evaluate("() => { const S = window.PCP.S; S.seenLevel.m3 = true; S.lv.matematica = 2; localStorage.setItem('pcp:state', JSON.stringify(S)); }")
        await pg.goto(BASE + '#/runda/matematica'); await pg.wait_for_timeout(500)
        n0 = await pg.evaluate('window.PCP.R.items.length')
        while await pg.evaluate("window.PCP.R.items[window.PCP.R.i].kind") == 'teach':
            await pg.click('#ok'); await pg.wait_for_timeout(300)
        ans = await pg.evaluate('String(window.PCP.R.items[window.PCP.R.i].ans)')
        wrong = [x for x in await pg.eval_on_selector_all('.opt', 'els => els.map(e => e.dataset.id)') if x != ans]
        await pg.click(f'.opt[data-id="{wrong[0]}"]'); await pg.wait_for_timeout(300); await shot('04-wrong-once')
        await pg.click(f'.opt[data-id="{wrong[1]}"]'); await pg.wait_for_timeout(200); await shot('05-revealed')
        await pg.wait_for_timeout(1200)
        n1 = await pg.evaluate('window.PCP.R.items.length')
        assert n1 == n0 + 1, f'missed item not requeued {n0} {n1}'
        # first card of every level, in both languages
        levels = await pg.evaluate("() => Object.fromEntries(Object.entries(window.PCP.LEVELS).map(([s, l]) => [s, l.length]))")
        for sub, cnt in levels.items():
            for i in range(cnt):
                await pg.evaluate(f"() => {{ const S = window.PCP.S; S.lv['{sub}'] = {i}; localStorage.setItem('pcp:state', JSON.stringify(S)); }}")
                await pg.goto(BASE + '#/'); await pg.goto(BASE + f'#/runda/{sub}'); await pg.wait_for_timeout(450)
                await shot(f'L-{sub}-{i+1}-a')
                for k in range(16):  # answer through to the end of the round
                    r = await pg.evaluate(ANSWER)
                    if r == 'none': break
                    if k == 1: await shot(f'L-{sub}-{i+1}-b')
                    await pg.wait_for_timeout(650 if r != 'teach' else 250)
                if not await pg.locator('.end').count(): errs.append(f'round did not finish: {sub} {i+1}')
        await pg.click('.lang [data-lang="en"]'); await pg.goto(BASE + '#/runda/citire'); await pg.wait_for_timeout(500); await shot('06-en-card')
        await pg.goto(BASE + '#/'); await pg.wait_for_timeout(300); await shot('07-home-en')
        await pg.goto(BASE + '#/adulti'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/08-adults-en.png', full_page=True)
        await pg.click('.lang [data-lang="ro"]'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/09-adults-ro.png', full_page=True)
        said = await pg.evaluate('window.__said || []')
        json.dump(said, open(f'{OUT}/said.json', 'w'), ensure_ascii=False, indent=0)
        print('MIX:', seen)
        print('ERRORS:', 'none' if not errs else errs)
        await b.close()
asyncio.run(main())
