"""Sound for hyperframes/wins-race-video.cjs, made from scratch (nothing licensed).
    python3 wins_race_audio.py out.wav <seconds> <time of the 500th win>
128 BPM, two beats a season. It starts with a pulse and adds a layer every few
seasons, a tick on each new year, and lands a big hit on 500."""
import sys, wave
import numpy as np
SR = 48000; out, DUR, HIT = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
N = int(SR * DUR); rng = np.random.default_rng(26); B = 60 / 128; T0 = 4 * B; NS = 29; TE = T0 + NS * 2 * B
tt = lambda s: np.arange(int(s * SR)) / SR
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * np.clip((f - lo * .7) / (lo * .3), 0, 1) * np.clip((hi * 1.3 - f) / (hi * .3), 0, 1), len(x))
norm = lambda x: x / (np.max(np.abs(x)) + 1e-9)
noise = lambda s: rng.standard_normal(int(s * SR))
def put(b, s, at, g=1.):
    i = int(round(at * SR))
    if i < N: e = min(N, i + len(s)); b[i:e] += s[:e - i] * g
x = tt(.4); kick = np.tanh((np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-x * 30)) / SR) * np.exp(-x * 8)) * 1.6)
x = tt(.3); clap = norm(bp(noise(.3), 900, 5000) * (np.exp(-x * 60) + .5 * np.exp(-x * 14)))
x = tt(.06); hat = norm(bp(noise(.06), 7000, 14000) * np.exp(-x * 70))
x = tt(.05); tick = norm(bp(noise(.05), 2500, 8000) * np.exp(-x * 160))
x = tt(2.); crash = norm(bp(noise(2.), 3500, 15000) * np.exp(-x * 2.2))
x = tt(2.4); hit = np.tanh((np.sin(2 * np.pi * (75 * np.exp(-x * 2.2) + 34) * x) * np.exp(-x * 2) * 1.2 + bp(noise(2.4), 60, 4000) * np.exp(-x * 12) * .9) * 1.3)
def bass(f, ln):
    x = tt(ln); p = 2 * np.pi * f * x
    return np.tanh((np.sin(p) + .4 * np.sin(2 * p) + .15 * np.sin(3 * p)) * 1.4) * np.minimum(1, x / .008) * np.exp(-x * 3) * np.minimum(1, (ln - x) / .01)
def pluck(f, ln=.35, d=10):
    x = tt(ln); p = 2 * np.pi * f * x
    return norm((np.sin(p) + .4 * np.sin(2 * p) + .12 * np.sin(3 * p)) * np.exp(-x * d) * np.minimum(1, x / .003))
def pad(fs, ln):
    x = tt(ln); s = sum(np.sin(2 * np.pi * f * x) + .5 * np.sin(2 * np.pi * f * 1.004 * x) for f in fs)
    return norm(s) * np.minimum(1, x / .15) * np.minimum(1, (ln - x) / .2)
def riser(ln):
    x = tt(ln); parts = np.array_split(noise(ln), 16)
    return norm(np.concatenate([bp(p, 300 + k * 350, 1500 + k * 700) for k, p in enumerate(parts)]) * (x / ln) ** 2)
mu, dr = np.zeros(N), np.zeros(N)
A = lambda n: 55 * 2 ** (n / 12)
prog = [(0, [0, 3, 7]), (-4, [-4, 0, 3]), (3, [3, 7, 10]), (-2, [-2, 2, 5])]  # Am F C G
put(dr, hit, 0, .5); put(mu, riser(T0), 0, .16)
end = TE + 1.3
b = 0
while b * B < end:
    t = b * B; s = (t - T0) / (2 * B); lv = max(0, s) / NS; root, ch = prog[(b // 4) % 4]
    if s >= 0 or b % 2 == 0: put(dr, kick, t, .75 if s >= 0 else .4)
    if s >= 0:
        if s >= 4 and b % 2: put(dr, clap, t, .4)
        put(dr, hat, t + B / 2, .16)
        if s >= 10: put(dr, hat, t + B / 4, .09); put(dr, hat, t + 3 * B / 4, .09)
        for k in range(2): put(mu, bass(A(root), B / 2), t + k * B / 2, .42)
        if b % 2 == 0: put(mu, tick, t, .22)  # a new season
        up = 24 if s < 16 else 36  # the tune jumps an octave past halfway
        if s >= 7:
            for k in range(4): put(mu, pluck(A(ch[(b * 4 + k) % 3] + up + (12 if k == 3 else 0))), t + k * B / 4, .07 + .06 * lv)
    if b % 4 == 0 and s >= 0: put(mu, pad([A(n + 24) for n in ch], 4 * B), t, .05 + .08 * lv)
    b += 1
for s in (4, 10, 16, 22): put(mu, crash, T0 + s * 2 * B, .22)
put(mu, riser(4 * B), HIT - 4 * B, .3)
put(dr, hit, HIT, .95); put(mu, crash, HIT, .4)
for k, n in enumerate((36, 40, 43, 48)): put(mu, pluck(A(n + 3), 1.2, 3), HIT + k * .07, .14)
put(dr, hit, TE + 1.55, .7); put(mu, crash, TE + 1.55, .25); put(mu, pad([A(n + 24) for n in (3, 7, 10, 15)], DUR - TE - 1.6), TE + 1.55, .22)
m = np.tanh((mu + dr * .85) * 1.15); k = int(.9 * SR); m[-k:] *= np.linspace(1, 0, k); m = norm(m) * .89
d = int(.0004 * SR); st = np.stack([m, np.concatenate([np.zeros(d), m[:-d]])], 1)
with wave.open(out, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes())
