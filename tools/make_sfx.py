#!/usr/bin/env python3
"""Build the sound effects in sfx/ from Wikimedia Commons recordings.

Reads tools/sfx.json (one entry per clip: Commons file, author, license, the
stretch used), downloads each original once into a cache folder outside the
repo, cuts the stretch, fades it (and filters out rumble where highpass_hz is set), sets the
peak to -3 dBFS and writes
sfx/<name>.m4a (AAC, mono, 64 kbps, 44.1 kHz) plus sfx/credits.html.

    python3 -I tools/make_sfx.py                    # build sfx/ and credits
    python3 -I tools/make_sfx.py --alt-out DIR      # also render the alternates into DIR
    python3 -I tools/make_sfx.py --credits-only     # rewrite sfx/credits.html only
    python3 -I tools/make_sfx.py --cache DIR        # reuse a download folder

Downloads are untrusted data: keep the cache outside the repo and run with -I.
Needs afconvert (macOS). Decoding uses ffmpeg when it is installed, otherwise
afconvert on the MP3 transcode Commons serves for OGG files.
Only the standard library is used.
"""
import argparse, array, html, json, math, os, re, shutil, struct, subprocess, sys, tempfile, time
import urllib.error, urllib.parse, urllib.request, wave

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SPEC = os.path.join(HERE, "sfx.json")
OUT = os.path.join(ROOT, "sfx")
UA = "family-learning-app/1.0"
GAP = 6.0           # seconds between downloads; Commons answers 429 when hurried
SR = 44100
PEAK_DB = -3.0
FADE_IN_MS = 10
ALLOWED = re.compile(r"^(CC0|Public domain|CC BY(-SA)? [0-9.]+( [a-z]+)?)$", re.I)


def safe(title):
    return re.sub(r"[^A-Za-z0-9._-]+", "_", title.split(":", 1)[-1])


def find_ffmpeg():
    return shutil.which("ffmpeg") or next(
        (p for p in (os.path.expanduser("~/.local/bin/ffmpeg"), "/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg")
         if os.path.exists(p)), None)


def download(url, dst):
    time.sleep(GAP)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            data = r.read()
    except urllib.error.HTTPError as e:
        raise SystemExit(f"download failed ({e.code}) for {url}; if 429, wait {e.headers.get('Retry-After', '600')} s and run again")
    with open(dst, "wb") as f:
        f.write(data)


def source_wav(clip, cache):
    """Return the path of the decoded mono 44.1 kHz 16-bit WAV of the clip's source file."""
    raw_dir, wav_dir = os.path.join(cache, "raw"), os.path.join(cache, "wav")
    os.makedirs(raw_dir, exist_ok=True)
    os.makedirs(wav_dir, exist_ok=True)
    name = safe(clip["title"])
    wav = os.path.join(wav_dir, os.path.splitext(name)[0] + ".wav")
    if os.path.exists(wav):
        return wav
    ffmpeg = find_ffmpeg()
    ext = os.path.splitext(name)[1].lower()
    raw = os.path.join(raw_dir, name)
    if ffmpeg or ext in (".wav", ".flac", ".mp3"):
        if not os.path.exists(raw):
            download(clip["url"], raw)
    else:
        # no ffmpeg: take the MP3 transcode Commons keeps for OGG/Opus files
        base = clip["url"].split("?")[0]
        mp3 = base.replace("/commons/", "/commons/transcoded/", 1) + "/" + base.rsplit("/", 1)[1] + ".mp3"
        raw = raw + ".mp3"
        if not os.path.exists(raw):
            download(mp3, raw)
    if ffmpeg:
        cmd = [ffmpeg, "-nostdin", "-v", "error", "-y", "-i", raw, "-vn", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", wav]
    else:
        cmd = ["afconvert", "-f", "WAVE", "-d", f"LEI16@{SR}", "-c", "1", raw, wav]
    subprocess.run(cmd, check=True)
    return wav


def read_wav(path):
    """Mono 16-bit 44.1 kHz PCM samples. Reads the RIFF chunks directly, because afconvert
    writes the "extensible" WAV header that the wave module refuses."""
    with open(path, "rb") as f:
        data = f.read()
    assert data[:4] == b"RIFF" and data[8:12] == b"WAVE", path
    pos, fmt, pcm = 12, None, None
    while pos + 8 <= len(data):
        tag, size = data[pos:pos + 4], struct.unpack("<I", data[pos + 4:pos + 8])[0]
        body = data[pos + 8:pos + 8 + size]
        if tag == b"fmt ":
            fmt = struct.unpack("<HHIIHH", body[:16])
        elif tag == b"data":
            pcm = body
        pos += 8 + size + (size & 1)
    assert fmt and pcm is not None, path
    code, channels, rate, _, _, bits = fmt
    assert code in (1, 0xFFFE) and channels == 1 and rate == SR and bits == 16, (path, fmt)
    a = array.array("h")
    a.frombytes(pcm[:len(pcm) // 2 * 2])
    if sys.byteorder == "big":
        a.byteswap()
    return a


def cut(samples, clip):
    """Trim, fade and level one clip. Returns a list of floats in -1..1."""
    a, b = int(clip["start"] * SR), int(clip["end"] * SR)
    if clip.get("loop"):
        x = loop_body(samples, a, b, clip)
    else:
        x = [s / 32768.0 for s in samples[a:b]]
    if clip.get("highpass_hz"):
        x = highpass(x, clip["highpass_hz"])
    fi = int(FADE_IN_MS * SR / 1000)
    fo = int(clip.get("fade_out_ms", 80) * SR / 1000)
    for i in range(min(fi, len(x))):
        x[i] *= i / fi
    n = len(x)
    for i in range(min(fo, n)):
        # raised cosine tail: no click and no audible "cut" at the end
        x[n - 1 - i] *= 0.5 - 0.5 * math.cos(math.pi * i / fo)
    peak = max(abs(v) for v in x) or 1.0
    g = (10 ** (PEAK_DB / 20)) / peak
    return [v * g for v in x]


def highpass(x, hz):
    """Second-order Butterworth high-pass: takes out handling rumble that would eat the headroom."""
    w = 2 * math.pi * hz / SR
    alpha = math.sin(w) / math.sqrt(2)
    b0 = (1 + math.cos(w)) / 2
    b1, b2, a0, a1, a2 = -(1 + math.cos(w)), b0, 1 + alpha, -2 * math.cos(w), 1 - alpha
    out, x1, x2, y1, y2 = [], 0.0, 0.0, 0.0, 0.0
    for v in x:
        y = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
        x2, x1, y2, y1 = x1, v, y1, y
        out.append(y)
    return out


def loop_body(samples, a, b, clip):
    """A stretch that repeats without a seam.

    The last 150 ms of the stretch are cross-faded into the audio just before
    its start, so the end runs straight into the beginning. The stretch is then
    extended by itself on both sides (lead_in before, lead_out after); the fades
    sit in those extensions. Any window exactly (end - start) long between
    loop_start and loop_start + (end - start) therefore loops cleanly, which is
    what Web Audio's loopStart/loopEnd need.
    """
    n = int(0.150 * SR)
    assert a - n >= 0, "loop start must leave 150 ms before it"
    body = [s / 32768.0 for s in samples[a:b]]
    L = len(body)
    for i in range(n):
        w = (i + 1) / n
        body[L - n + i] = body[L - n + i] * math.cos(w * math.pi / 2) + samples[a - n + i] / 32768.0 * math.sin(w * math.pi / 2)
    lead_in, lead_out = int(clip["lead_in"] * SR), int(clip["lead_out"] * SR)
    return body[L - lead_in:] + body + body[:lead_out]


def write_m4a(x, dst):
    pcm = array.array("h", (max(-32768, min(32767, int(round(v * 32767)))) for v in x))
    if sys.byteorder == "big":
        pcm.byteswap()
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, "clip.wav")
        with wave.open(wav, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(pcm.tobytes())
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "64000", "-s", "0", "-c", "1", wav, dst], check=True)


def stats(x):
    peak = max(abs(v) for v in x)
    rms = math.sqrt(sum(v * v for v in x) / len(x))
    db = lambda v: 20 * math.log10(max(v, 1e-9))
    return len(x) / SR, db(peak), db(rms)


def credits(spec):
    rows = []
    for c in spec["clips"]:
        e = lambda k: html.escape(str(c[k]))
        rows.append(
            f'<tr><td><b>{e("name")}</b></td><td>{e("what")}</td><td>{e("author")}</td><td>{e("license")}</td>'
            f'<td><small><a href="{e("page")}">{e("page")}</a></small></td></tr>')
    page = (
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sound credits</title>\n'
        '<style>body{font:15px/1.45 system-ui,sans-serif;background:#0B0D11;color:#E8ECF2;margin:0;padding:20px 16px}h1{font-size:20px}p{color:#9AA4B2;max-width:640px}'
        'table{border-collapse:collapse;width:100%}td small{word-break:break-all}td{border-top:1px solid #232936;padding:8px 6px;vertical-align:middle}'
        'a{color:#7FB8FF}small{color:#9AA4B2}</style></head><body>\n'
        '<p><a href="../#/">&larr; Turbo</a></p><h1>Sound credits</h1>'
        '<p>The sounds are recordings from Wikimedia Commons. Each clip was trimmed to a short stretch, faded in and out and level-adjusted for this app, '
        'and keeps the license of its original, listed here with its author and a link to the original.</p>\n'
        '<table>' + "\n".join(rows) + '</table>\n</body></html>\n')
    with open(os.path.join(OUT, "credits.html"), "w", encoding="utf-8") as f:
        f.write(page)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--cache", default=os.path.join(tempfile.gettempdir(), "pas-cu-pas-sfx-cache"))
    ap.add_argument("--alt-out", help="also render the alternates into this folder (not the repo)")
    ap.add_argument("--credits-only", action="store_true")
    args = ap.parse_args()
    with open(SPEC, encoding="utf-8") as f:
        spec = json.load(f)
    os.makedirs(OUT, exist_ok=True)
    jobs = [] if args.credits_only else [(c, OUT) for c in spec["clips"]]
    if args.alt_out and not args.credits_only:
        os.makedirs(args.alt_out, exist_ok=True)
        jobs += [(c, args.alt_out) for c in spec.get("alternates", [])]
    for clip, out in jobs:
        if not ALLOWED.match(clip["license"]):
            raise SystemExit(f'{clip["name"]}: license {clip["license"]!r} is not on the allowed list')
        x = cut(read_wav(source_wav(clip, args.cache)), clip)
        dst = os.path.join(out, clip["name"] + ".m4a")
        write_m4a(x, dst)
        dur, peak, rms = stats(x)
        print(f'{clip["name"]:18} {dur:5.2f} s  peak {peak:5.1f} dBFS  rms {rms:5.1f} dBFS  {os.path.getsize(dst) / 1024:5.1f} KB')
    credits(spec)
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f"sfx/ total {total / 1024:.0f} KB")


if __name__ == "__main__":
    main()
