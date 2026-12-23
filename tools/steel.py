# Our own sword sounds, made from nothing: a struck bar rings at uneven overtones, each with its own length.
# python3 tools/steel.py  ->  public/audio/steel.ogg (cuts listed at the end, used in src/audio.js)
import numpy as np, subprocess, wave
SR = 48000; rng = np.random.default_rng(1281)
def band(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); w = np.fft.rfftfreq(n, 1 / SR); f *= 1 / (1 + (lo / np.maximum(w, 1)) ** 8) / (1 + (w / hi) ** 8); x = np.fft.irfft(f, n); return x / np.abs(x).max()
def bar(n, f0, ring, bright, spread=.006):  # free bar modes, each split in two so that it shimmers
    t = np.arange(n) / SR; o = np.zeros(n)
    for k, r in enumerate([1, 1.506, 2.0, 2.757, 3.41, 4.52, 5.404, 6.63, 8.93, 10.7, 13.34]):
        f = f0 * r * rng.uniform(.992, 1.008)
        if f > 19000: break
        d = ring / (1 + .42 * k); a = bright ** k * rng.uniform(.7, 1.1)
        for q in (-1, 1): o += a * .5 * np.sin(2 * np.pi * f * (1 + q * spread * rng.uniform(.2, .6)) * t + rng.uniform(0, 6.28)) * np.exp(-t / d)
    return o
def scrape(n, t0, d, f0, f1):  # two edges sliding apart
    t = np.arange(n) / SR; x = band(n, f0, f1); e = np.where(t < t0, 0, np.exp(-(t - t0) / d) * np.minimum(1, (t - t0) / .006)); chat = .6 + .4 * np.sign(np.sin(2 * np.pi * (170 - 60 * t) * t)); return x * e * chat
def hit(sec, f0, ring, bright, body, crack, slide, tail=0, low=0):
    n = int(SR * sec); t = np.arange(n) / SR; o = bar(n, f0, ring, bright) * .34 + bar(n, f0 * 1.37, ring * .7, bright, .009) * .24
    o += band(n, 3500, 17000) * np.exp(-t / .0035) * crack + band(n, 1400, 6000) * np.exp(-t / .014) * crack * .55
    o += np.sin(2 * np.pi * (210 * np.exp(-t * 26) + 88) * t) * np.exp(-t / .055) * body + band(n, 160, 900) * np.exp(-t / .02) * body * .8
    o += scrape(n, .012, .07, 4200, 12500) * slide
    for _ in range(int(9 * slide)):  # sparks: tiny ticks after the blow
        i = int(rng.uniform(.03, .26) * SR); m = 500; o[i:i + m] += band(m, 6000, 16000) * np.exp(-np.arange(m) / 70) * rng.uniform(.05, .16)
    if tail: o += bar(n, f0 * .5, ring * 1.5, .55, .012) * tail * np.minimum(1, t / .03)
    if low: o += np.sin(2 * np.pi * (52 + 60 * np.exp(-t * 18)) * t) * np.exp(-t / .3) * low
    o = np.tanh(o * 1.5); o *= np.minimum(1, t / .0004) * np.minimum(1, (sec - t) / .06); return o / np.abs(o).max() * .92
P = [hit(1.1, f, .3, .84, .5, 1, .7) for f in (1510, 1660, 1390, 1580)]
X = [hit(2.3, f, .75, .87, .7, 1.25, 1, .3, .8) for f in (1760, 1880, 1690)]
C = [hit(.5, f, .1, .78, .6, .8, .35) for f in (1120, 1260, 1010)]
gap = np.zeros(int(.08 * SR)); out = []; at = 0; L = {}
for name, S in (('parry', P), ('perfect', X), ('clang', C)):
    for s in S: L.setdefault(name, []).append([round(at / SR, 3), round(len(s) / SR, 3)]); out += [s, gap]; at += len(s) + len(gap)
x = (np.concatenate(out) * 32767).astype('<i2'); w = wave.open('/tmp/td/steel.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/td/steel.wav', '-c:a', 'libvorbis', '-q:a', '6', 'public/audio/steel.ogg'], check=True); print(L)
