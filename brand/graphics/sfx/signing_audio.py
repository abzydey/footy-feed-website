"""Sound for the moving signing poster (hyperframes/signing-video.cjs, 8 s).
Made from scratch (no samples, nothing licensed):

    python3 brand/graphics/sfx/signing_audio.py out.wav <seasons> <moving 0|1>

0.0   low swell under the old club (or straight in, for a re-signing)
0.9   whoosh as the new club's colours sweep across, and the big hit
1.5+  a kick pulse, a soft pluck on the club line, a rising one per season
5.2   the logo: one hit and a two-note chime that rings out
"""
import sys, wave
import numpy as np

SR, DUR = 48000, 8.0
N = int(SR * DUR)
rng = np.random.default_rng(23)
out, seasons, moving = sys.argv[1], int(sys.argv[2]), sys.argv[3] == "1"
T0 = 0.9 if moving else 0.2


def tt(s):
    return np.arange(int(s * SR)) / SR


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def bp(x, lo, hi):
    X, f = np.fft.rfft(x), np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * np.clip((f - lo * 0.7) / (lo * 0.3), 0, 1) * np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1), len(x))


mix = np.zeros(N)


def place(sig, at, gain):
    s = max(0, int(at * SR))
    e = min(N, s + len(sig))
    mix[s:e] += sig[: e - s] * gain


def whoosh(ln):
    x = tt(ln)
    parts = np.array_split(rng.standard_normal(len(x)), 12)
    o = np.concatenate([bp(p, 250 + k * 280, 1200 + k * 650) for k, p in enumerate(parts)])
    return norm(o * np.sin(np.pi * x / ln) ** 2)


def hit(ln):
    x = tt(ln)
    sub = np.sin(2 * np.pi * (75 * np.exp(-x * 2.2) + 34) * x) * np.exp(-x * 2)
    return np.tanh((sub * 1.2 + bp(rng.standard_normal(len(x)), 60, 4000) * np.exp(-x * 12) * 0.9) * 1.3)


def kick():
    x = tt(0.4)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-x * 30)) / SR) * np.exp(-x * 8) * 1.4)


def pluck(f, ln, decay):
    p = 2 * np.pi * f * tt(ln)
    return norm((np.sin(p) + 0.4 * np.sin(2 * p) + 0.15 * np.sin(3 * p)) * np.exp(-tt(ln) * decay))


def crash():
    x = tt(1.8)
    return norm(bp(rng.standard_normal(len(x)), 3500, 15000) * np.exp(-x * 2.4))


x = tt(DUR)
pad = sum(np.sin(2 * np.pi * f * x + i) for i, f in enumerate((55, 110, 164.8, 220)))
mix += norm(pad) * 0.12 * np.minimum(1, x / 1.2) * np.clip((DUR - x) / 1.5, 0, 1)
place(whoosh(0.8), T0 - 0.1, 0.4)
place(hit(2.0), T0 + 0.55, 0.85)
place(crash(), T0 + 0.55, 0.28)
beat = 0.55
for k in range(6):
    place(kick(), T0 + 0.55 + beat * (k + 2), 0.42)
place(pluck(440.0, 0.8, 6), T0 + 1.25, 0.16)
for i, f in enumerate((523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66)[:seasons]):
    place(pluck(f, 0.6, 8), T0 + 1.9 + i * 0.16, 0.16)
place(hit(2.4), 5.2, 0.5)
place(crash(), 5.2, 0.16)
place(pluck(880.0, 1.8, 2.2), 5.2, 0.15)
place(pluck(1318.5, 2.0, 2.0), 5.36, 0.13)

mix[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))
mix = np.tanh(mix * 1.2)
mix = mix / np.max(np.abs(mix)) * 0.89
d = int(0.0004 * SR)
st = np.stack([mix, np.concatenate([np.zeros(d), mix[:-d]])], axis=1)
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype("<i2").tobytes())
