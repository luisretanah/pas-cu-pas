# Records every phrase in tools/phrases.json with Azure's Romanian neural voice into voice/*.m4a
# and writes voice/index.json (phrase hash -> file). Only phrases without a clip are recorded,
# so a run after a content change costs only the new phrases.
# Key: ~/.config/azure-speech/family-voice-ro.key (free F0 resource "family-voice-ro"), region beside it.
# Phrases go 25 to a request with long pauses between them; the audio is cut at the pauses and
# each piece is encoded to AAC with macOS afconvert. A batch that does not cut cleanly is redone
# one phrase per request. The free tier allows 20 requests a minute, so requests are spaced.
# Usage: python3 tools/make_voice.py [--voice ro-RO-EmilNeural] [--limit N]
import json, pathlib, subprocess, sys, tempfile, time, wave, array, urllib.request, urllib.error
from xml.sax.saxutils import escape
ROOT = pathlib.Path(__file__).resolve().parent.parent
CFG = pathlib.Path.home() / '.config/azure-speech'
KEY = (CFG / 'family-voice-ro.key').read_text().strip()
REGION = (CFG / 'family-voice-ro.region').read_text().strip()
VOICE = sys.argv[sys.argv.index('--voice') + 1] if '--voice' in sys.argv else 'ro-RO-EmilNeural'
LIMIT = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 10**9
RATE = '-6%'      # a little slower than normal; the app slows further with playbackRate
BATCH, GAP_MS, CUT_MS = 25, 1600, 1000
OUT = ROOT / 'voice'; OUT.mkdir(exist_ok=True)

def norm(t): return ' '.join(t.split())
def vkey(t):  # same as core.js vkey: FNV-1a over code points
    h = 0x811c9dc5
    for ch in norm(t):
        h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return f'{h:08x}'

last = [0.0]
def tts(texts):
    body = ''.join(escape(t) + (f'<break time="{GAP_MS}ms"/>' if i < len(texts) - 1 else '') for i, t in enumerate(texts))
    ssml = f"<speak version='1.0' xml:lang='ro-RO'><voice name='{VOICE}'><prosody rate='{RATE}'>{body}</prosody></voice></speak>"
    for attempt in range(6):
        wait = 3.2 - (time.time() - last[0])
        if wait > 0: time.sleep(wait)
        last[0] = time.time()
        req = urllib.request.Request(f'https://{REGION}.tts.speech.microsoft.com/cognitiveservices/v1', data=ssml.encode(), method='POST', headers={
            'Ocp-Apim-Subscription-Key': KEY, 'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm', 'User-Agent': 'family-learning-app'})
        try:
            with urllib.request.urlopen(req, timeout=120) as r: return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500: time.sleep(10 * (attempt + 1)); continue
            raise SystemExit(f'Azure error {e.code}: {e.read()[:300]}')
    raise SystemExit('Azure kept refusing (rate limit). Run again later; finished clips are kept.')

def pieces(wav_bytes):
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        f.write(wav_bytes); f.flush()
        w = wave.open(f.name); sr = w.getframerate(); a = array.array('h', w.readframes(w.getnframes()))
    win = sr // 100  # 10 ms windows
    loud = [max(abs(x) for x in a[i:i + win]) > 350 for i in range(0, len(a), win)]
    segs, start, quiet = [], None, 0
    for i, on in enumerate(loud):
        if on:
            if start is None: start = i
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet * 10 >= CUT_MS: segs.append((start, i - quiet + 1)); start, quiet = None, 0
    if start is not None: segs.append((start, len(loud) - quiet))
    pad = 6  # 60 ms of air around each piece
    return sr, [a[max(0, s - pad) * win:min(len(loud), e + pad) * win] for s, e in segs]

def whole(wav_bytes):  # one phrase: trim the silence at both ends, keep inner pauses
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        f.write(wav_bytes); f.flush()
        w = wave.open(f.name); sr = w.getframerate(); a = array.array('h', w.readframes(w.getnframes()))
    on = [i for i, x in enumerate(a) if abs(x) > 350]
    pad = sr * 6 // 100
    return sr, (a[max(0, on[0] - pad):on[-1] + pad] if on else a[:2400])

def encode(sr, samples, dest):
    with tempfile.TemporaryDirectory() as d:
        src = pathlib.Path(d) / 'p.wav'
        w = wave.open(str(src), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(samples.tobytes()); w.close()
        subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '32000', str(src), str(dest)], check=True, capture_output=True)

phrases = json.loads((ROOT / 'tools/phrases.json').read_text())
idx_path = OUT / 'index.json'
index = json.loads(idx_path.read_text()) if idx_path.exists() else {}
keys = {vkey(t): t for t in phrases}
assert len(keys) == len(set(map(norm, phrases))), 'hash collision: change vkey in core.js and here'
todo = [t for k, t in keys.items() if k not in index or not (OUT / index[k]).exists()][:LIMIT]
print(f'{len(keys)} phrases, {len(todo)} to record ({sum(map(len, todo))} characters) with {VOICE}')
done = 0
def save_index(): idx_path.write_text(json.dumps(dict(sorted(index.items())), indent=0))
for b in range(0, len(todo), BATCH):
    group = todo[b:b + BATCH]
    sr, parts = pieces(tts(group))
    if len(parts) != len(group):
        print(f'  batch {b // BATCH}: {len(parts)} pieces for {len(group)} phrases, recording one by one')
        parts = []
        keep = []
        for t in group:
            try: sr, smp = whole(tts([t]))
            except Exception as e: print(f'  skipped (Azure returned no audio): {t!r}', flush=True); continue
            parts.append(smp); keep.append(t)
        group = keep
    for t, smp in zip(group, parts):
        k = vkey(t); encode(sr, smp, OUT / f'{k}.m4a'); index[k] = f'{k}.m4a'
    done += len(group); save_index()
    print(f'  {done}/{len(todo)}')
# drop clips no phrase uses any more
for k in [k for k in index if k not in keys]:
    (OUT / index[k]).unlink(missing_ok=True); del index[k]
save_index()
print('done:', len(index), 'clips')
