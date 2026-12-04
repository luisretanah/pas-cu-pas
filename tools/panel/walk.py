# A first sitting as a child meets it, screen by screen, for looking at: fresh start, the app as it ships (quiet),
# first ride with a right answer, a miss and a shown answer, the car he wins, two more rides, then the garage,
# the showroom, a numbers ride and the adults page.
#   python3 tools/panel/walk.py <out_dir> [width height]     (server: python3 -m http.server 8771 --bind 127.0.0.1)
import asyncio, os, re, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 390; H = int(sys.argv[3]) if len(sys.argv) > 3 else 844
B = 'http://127.0.0.1:8771/'; os.makedirs(OUT, exist_ok=True); shots = []
HERE = os.path.dirname(os.path.abspath(__file__))
ANSWER = re.search(r'ANSWER = """(.*?)"""', open(os.path.join(HERE, '..', 'e2e.py')).read(), re.S).group(1)   # the solver of the end-to-end walk
WRONG = """() => { const R = window.PCP.R, it = R.items[R.i]; if (!it || R.locked || it.kind !== 'choice') return false; const b = [...document.querySelectorAll('.opt')].find(x => !x.disabled && x.dataset.id !== String(it.ans)); if (!b) return false; b.click(); return true; }"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='ro-RO', reduced_motion='reduce')
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'fonts.g' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))

        async def shot(n, full=False):
            f = f'{OUT}/{len(shots):02d}-{n}.png'; await pg.screenshot(path=f, full_page=full); shots.append((n, f))

        async def ready():
            await pg.wait_for_function('window.PCP.R && window.PCP.cur() && !window.PCP.R.locked && document.querySelector("#task").children.length', timeout=20000)

        async def ride(tag, misses=()):
            """Plays one ride. misses: task numbers (from 1) where he taps wrong once (1) or twice (2)."""
            n = 0; plan = dict(misses)
            for _ in range(60):
                if await pg.locator('.end').count(): break
                try: await ready()
                except Exception:
                    if await pg.locator('.end').count(): break
                    raise
                kind = await pg.evaluate('window.PCP.cur().kind'); gated = await pg.evaluate('!!window.PCP.R.gate')
                n += 1
                if n <= 4: await pg.wait_for_timeout(500); await shot(f'{tag}-{n}-{kind}' + ('-waits' if gated else ''))
                if gated:   # a listening task: he taps an answer first (it only points at the speaker), then the speaker
                    await pg.evaluate("() => { const b = document.querySelector('.opt'); if (b) b.click(); }")
                    await pg.evaluate("() => document.querySelector('#sayBtn').click()")
                    await pg.wait_for_function('!window.PCP.R.gate', timeout=9000); await pg.wait_for_timeout(300)
                    if n <= 4: await shot(f'{tag}-{n}-{kind}-heard')
                for k in range(plan.get(n, 0)):
                    if await pg.evaluate(WRONG):
                        await pg.wait_for_timeout(500); await shot(f'{tag}-{n}-miss{k + 1}')
                        if k == 1:   # the answer is shown and waits for his own tap
                            await pg.wait_for_selector('.opt.tapme', timeout=9000); await pg.wait_for_timeout(400); await shot(f'{tag}-{n}-shown')
                            await pg.click('.opt.tapme'); await pg.wait_for_timeout(900)
                if await pg.locator('.end').count(): break
                i0 = await pg.evaluate('window.PCP.R.i')
                if not await pg.evaluate('window.PCP.R.locked'):
                    r = 'busy'
                    for _ in range(50):
                        r = await pg.evaluate(ANSWER)
                        if r != 'busy': break
                        await pg.wait_for_timeout(150)
                    if n == 1 and r not in ('busy', 'none'): await pg.wait_for_timeout(450); await shot(f'{tag}-{n}-right')
                try: await pg.wait_for_function(f"document.querySelector('.end') || window.PCP.R.i > {i0}", timeout=12000)
                except Exception: pass
                await pg.wait_for_timeout(300)
            await pg.wait_for_selector('.end', timeout=20000); await pg.wait_for_timeout(700); await shot(f'{tag}-end')

        await pg.goto(B); await pg.wait_for_selector('.stage3d.live', timeout=60000); await pg.wait_for_timeout(1500); await shot('home-fresh')
        await pg.click('#oNext'); await pg.wait_for_timeout(1500); await shot('opening-2')
        await pg.click('#oNext'); await pg.wait_for_selector('.door'); await pg.wait_for_timeout(900); await shot('home-doors')
        for i, g in enumerate(['pista', 'magazin', 'fabrica']):
            await pg.goto(B + '#/'); await pg.wait_for_selector('.door'); await pg.click(f'.door[data-game="{g}"]'); await pg.wait_for_timeout(700)
            if i == 0: await shot('lights')
            await ride(f'ride{i + 1}-{g}', misses=((2, 1), (3, 2)) if i == 0 else ())
            await pg.click('#fitnow'); await pg.wait_for_selector('.end .break'); await pg.wait_for_timeout(1200); await shot(f'ride{i + 1}-fitted')
        await pg.wait_for_timeout(3500); await shot('built')
        await pg.click('a[href="#/alege"]'); await pg.wait_for_selector('.card.pick'); await pg.wait_for_timeout(900); await shot('choose', full=True)
        await pg.click('.card.pick'); await pg.wait_for_selector('.stage3d.live', timeout=60000); await pg.wait_for_timeout(2200); await shot('home-after')
        await pg.goto(B + '#/garaj'); await pg.wait_for_selector('.stage3d.live', timeout=60000); await pg.wait_for_timeout(2200); await shot('garage')
        await pg.goto(B + '#/'); await pg.wait_for_timeout(400); await pg.goto(B + '#/cursa/matematica'); await ride('numbers')
        await pg.goto(B + '#/'); await pg.wait_for_timeout(400); await pg.goto(B + '#/adulti'); await pg.wait_for_timeout(700); await shot('adults', full=True)
        print('ERRORS', errs[:8]); await b.close()

asyncio.run(main())
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 15)
PER = 6 if W < 700 else 3
sw, sh = (W, H) if W < 700 else (W // 2, H // 2)
for s in range(0, len(shots), PER):
    ims = [(n, Image.open(f).convert('RGB')) for n, f in shots[s:s + PER]]
    ims = [(n, im.crop((0, 0, im.width, min(im.height, H * 2))).resize((sw, sh))) for n, im in ims]
    sheet = Image.new('RGB', (len(ims) * (sw + 8), sh + 22), (60, 0, 60)); d = ImageDraw.Draw(sheet)
    for i, (n, im) in enumerate(ims): sheet.paste(im, (i * (sw + 8), 22)); d.text((i * (sw + 8) + 4, 3), n[:44], fill=(255, 255, 255), font=font)
    sheet.save(f'{OUT}/sheet{s // PER:02d}.jpg', quality=85)
print(len(shots), 'shots')
