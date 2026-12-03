# App icon: the app's own motorcycle drawing (art.js) on a sky and road tile.
# Rendered in headless Chromium so the icon always matches the drawing in the app.
# Usage (from the repo root): python3 tools/make_icons.py
import asyncio, pathlib
from playwright.async_api import async_playwright
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
ART = (ROOT / 'art.js').read_text()
def page(pad):
    inset = int(1024 * pad)
    return f"""<!doctype html><html><body style="margin:0">
<div id="t" style="width:1024px;height:1024px;position:relative;overflow:hidden;background:linear-gradient(#7CC4FF,#D6EEFF 62%,#4A505C 62%)">
  <div style="position:absolute;left:0;right:0;top:{620 + inset // 3}px;height:20px;background:repeating-linear-gradient(90deg,#F6D34A 0 90px,transparent 90px 160px);top:780px"></div>
  <div id="v" style="position:absolute;left:{90 + inset}px;right:{90 + inset}px;top:{250 + inset // 2}px"></div>
</div>
<script>{ART}</script>
<script>document.getElementById('v').innerHTML = ART.draw('moto', {{ col: '#E8602C', rim: '#FFD33D', deco: 'flame', helmet: '#FFFFFF' }}).replace('class="veh', 'style="width:100%;height:auto;overflow:visible" class="veh');</script>
</body></html>"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1024, 'height': 1024})
        for pad, name in [(0, 'full'), (0.14, 'mask')]:
            await pg.set_content(page(pad)); await pg.wait_for_timeout(200)
            await pg.locator('#t').screenshot(path=str(ROOT / f'icons/_{name}.png'))
        await b.close()
    full, mask = Image.open(ROOT / 'icons/_full.png').convert('RGB'), Image.open(ROOT / 'icons/_mask.png').convert('RGB')
    full.resize((180, 180), Image.LANCZOS).save(ROOT / 'icons/apple-touch-icon.png')
    full.resize((192, 192), Image.LANCZOS).save(ROOT / 'icons/icon-192.png')
    full.resize((512, 512), Image.LANCZOS).save(ROOT / 'icons/icon-512.png')
    mask.resize((512, 512), Image.LANCZOS).save(ROOT / 'icons/icon-maskable-512.png')
    (ROOT / 'icons/_full.png').unlink(); (ROOT / 'icons/_mask.png').unlink()
    print('ok')
asyncio.run(main())
