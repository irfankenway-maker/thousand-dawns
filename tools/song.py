# Makes public/audio/dawns.ogg from the Suno track Irfan picked: python3 tools/song.py track.wav
# The big battle part goes round once more, joined where the drums and the chords match, so the song passes five minutes.
import subprocess, sys, wave
import numpy as np
w = wave.open(sys.argv[1]); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).astype(np.float64) / 32768; m = x.mean(1)
hop = 480; win = np.hanning(4096); n = (len(m) - 4096) // hop; f = np.fft.rfftfreq(4096, 1 / sr); bands = np.geomspace(60, 9000, 41); idx = np.digitize(f, bands)
S = np.array([np.bincount(idx, np.abs(np.fft.rfft(m[i * hop:i * hop + 4096] * win)) ** 2, 42)[1:41] for i in range(n)]); L = np.log1p(S * 40); L = L - L.mean(1, keepdims=True); fr = sr / hop; W = int(2.5 * fr)
best = (-9, 0, 0)
for a in range(int(228 * fr), int(256 * fr), 3):
    A = L[a - W:a + W]; An = A / np.linalg.norm(A)
    for b in range(int(193 * fr), int((a / fr - 25) * fr), 3):
        B = L[b - W:b + W]; c = float((An * B).sum() / np.linalg.norm(B))
        if c > best[0]: best = (c, a, b)
c, a, b = best
for q in range(b - 4, b + 5):
    for p in range(a - 2, a + 3):
        A, B = L[p - W:p + W], L[q - W:q + W]; k = float((A * B).sum() / np.linalg.norm(A) / np.linalg.norm(B))
        if k > c: c, a, b = k, p, q
A, B = int(a * hop), int(b * hop); e = lambda t: np.convolve(np.abs(m[t - sr:t + sr]), np.ones(120) / 120, 'same'); ea = e(A); d = max(range(-960, 961, 12), key=lambda d: float(np.corrcoef(ea, e(B + d))[0, 1])); B += d
print(f'join {A / sr:.2f}s -> {B / sr:.2f}s, likeness {c:.3f}, nudged {1000 * d / sr:.1f} ms')
k = int(.18 * sr); t = np.linspace(0, np.pi / 2, k)[:, None]; y = np.vstack([x[:A - k], x[A - k:A] * np.cos(t) + x[B - k:B] * np.sin(t), x[B:]]); g = int(1.5 * sr); y[-g:] *= np.linspace(1, 0, g)[:, None] ** 1.5
r = lambda s: 20 * np.log10(np.sqrt((y[int(s * sr):int((s + .1) * sr)] ** 2).mean()) + 1e-9); print('level around the join', [round(r(A / sr + i / 10), 1) for i in range(-8, 9)], f'length {len(y) / sr:.1f} s')
raw = (np.clip(y, -1, 1) * 32767).astype('<i2').tobytes(); src = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '2', '-i', '-', '-af', 'volume=4dB,alimiter=limit=0.93:attack=3:release=120:level=false']
subprocess.run(src + ['-c:a', 'libopus', '-b:a', '112k', 'public/audio/dawns.ogg'], input=raw, check=True)
if len(sys.argv) > 2: subprocess.run(src + [sys.argv[2]], input=raw, check=True)
