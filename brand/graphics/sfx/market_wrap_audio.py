"""Sound for the animated weekly market wrap (hyperframes/market-wrap-video.cjs).
Made from scratch (no samples, nothing licensed). Timings follow the video's
timeline for <confirmed> and <reported> row counts, so re-run it each week:

    python3 brand/graphics/sfx/market_wrap_audio.py out.wav 9 2

0.35/0.55  MARKET / WRAP slam in: two hits, whoosh under the purple streak
1.05-1.85  the deal count ticks up
1.9        section header: crash, then a groove locked to the rows
           (a row every 0.36 s = one eighth note, 83 BPM): kick, clap on 2
           and 4, hats, minor bass line, a tick under every row
reported   a softer pluck per row, a sparkle when each asterisk pops
end        footer and "Sponsored by House Money": one hit and a two-note
           chime, then the groove thins out and rings to the end (14 s)
"""
import sys, wave
import numpy as np

SR = 48000
DUR = 14.0
N = int(SR * DUR)
rng = np.random.default_rng(20)

out = sys.argv[1]
NC = int(sys.argv[2]) if len(sys.argv) > 2 else 9
NR = int(sys.argv[3]) if len(sys.argv) > 3 else 2

# Same formulas as the video's timeline.
ROW0, STEP = 2.15, 0.36
rows = [ROW0 + i * STEP for i in range(NC)]
tR = ROW0 + NC * STEP + 0.3
rep = [tR + 0.3 + j * 0.4 for j in range(NR)] if NR else []
tE = (tR + 0.3 + NR * 0.4 + 0.3) if NR else (ROW0 + NC * STEP + 0.3)
EIGHTH = STEP
BEAT = 2 * EIGHTH
GROOVE0 = ROW0 - BEAT  # one beat of lead-in from the header (1.43 s)
GROOVE_END = 12.0


def noise(n):
    return rng.standard_normal(n)


def bp(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.clip((f - lo * 0.7) / (lo * 0.3 + 1e-9), 0, 1) * np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1)
    return np.fft.irfft(X * m, len(x))


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def place(buf, sig, at, gain=1.0):
    s = int(round(at * SR))
    if s >= N or s + len(sig) <= 0:
        return
    if s < 0:
        sig, s = sig[-s:], 0
    e = min(N, s + len(sig))
    buf[s:e] += sig[: e - s] * gain


def kick():
    x = tt(0.4)
    f = 48 + 110 * np.exp(-x * 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 8)
    click = bp(noise(len(x)), 1500, 6000) * np.exp(-x * 400) * 0.4
    return np.tanh((body + click) * 1.5)


def clap():
    x = tt(0.3)
    n = bp(noise(len(x)), 900, 5000)
    e = np.zeros(len(x))
    for d in (0, 0.009, 0.018):
        e += np.exp(-np.maximum(0, x - d) * 90) * (x >= d)
    e += 0.6 * np.exp(-np.maximum(0, x - 0.027) * 14) * (x >= 0.027)
    return norm(n * e)


def hat():
    x = tt(0.06)
    return norm(bp(noise(len(x)), 7000, 14000) * np.exp(-x * 70))


def crash():
    x = tt(1.6)
    return norm(bp(noise(len(x)), 3500, 15000) * np.exp(-x * 2.6))


def tick():
    x = tt(0.04)
    return norm(bp(noise(len(x)), 2500, 8000) * np.exp(-x * 200))


def whoosh(ln):
    x = tt(ln)
    parts = np.array_split(noise(len(x)), 10)
    o = np.concatenate([bp(p, 300 + k * 300, 1400 + k * 700) for k, p in enumerate(parts)])
    return norm(o * np.sin(np.pi * x / ln) ** 2)


def hit(ln=1.8):
    x = tt(ln)
    sub = np.sin(2 * np.pi * (75 * np.exp(-x * 2.2) + 34) * x) * np.exp(-x * 2.2)
    body = bp(noise(len(x)), 60, 4000) * np.exp(-x * 12)
    return np.tanh((sub * 1.2 + body * 0.9) * 1.3)


def pluck(f, ln=0.5, decay=9):
    x = tt(ln)
    ph = 2 * np.pi * f * x
    return norm((np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.exp(-x * decay))


def bassnote(f, ln):
    x = tt(ln)
    ph = 2 * np.pi * f * x
    env = np.minimum(1, x / 0.01) * np.exp(-x * 2.5)
    return np.tanh((np.sin(ph) + 0.35 * np.sin(2 * ph)) * 1.4) * env


mix = np.zeros(N)
drums = np.zeros(N)
bass = np.zeros(N)

# Title: whoosh under the streak, two slams.
place(mix, whoosh(0.7), 0.25, 0.35)
place(mix, hit(1.2), 0.35, 0.55)
place(mix, hit(1.6), 0.55, 0.7)
# Count-up ticks (0 -> total over 0.8 s, easing out).
total = NC + NR
for k in range(1, total + 1):
    frac = 1 - (1 - k / total) ** 0.5  # inverse of power1.out
    place(mix, tick(), 1.05 + 0.8 * frac, 0.25)

# Groove from one beat before the first row.
place(mix, crash(), 1.9, 0.3)
A, F, C, G = 55.0, 43.65, 65.41, 49.0  # A minor: Am F C G, two beats each
prog = [A, F, C, G]
b = 0
tb = GROOVE0
while tb < GROOVE_END:
    fade = 1.0 if tb < GROOVE_END - 2 else max(0.0, (GROOVE_END - tb) / 2)
    place(drums, kick(), tb, 0.9 * fade)
    if b % 2 == 1:
        place(drums, clap(), tb, 0.45 * fade)
    place(drums, hat(), tb + EIGHTH, 0.18 * fade)
    place(drums, hat(), tb, 0.1 * fade)
    if b % 2 == 0:
        f = prog[(b // 2) % 4]
        place(bass, bassnote(f, BEAT * 2 - 0.02), tb, 0.55 * fade)
    tb += BEAT
    b += 1

# A tick and a soft pluck (minor pentatonic, rising) under every confirmed row.
pent = [440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1567.98]
for i, t0 in enumerate(rows):
    place(mix, tick(), t0, 0.3)
    place(mix, pluck(pent[i % len(pent)], 0.4, 12), t0 + 0.04, 0.12)
# Reported section: header tick, lower plucks, a sparkle on each asterisk.
if NR:
    place(mix, tick(), tR, 0.25)
    for j, t0 in enumerate(rep):
        place(mix, pluck(329.63 if j % 2 == 0 else 293.66, 0.6, 7), t0 + 0.04, 0.18)
        for d, f in ((0, 1760.0), (0.05, 2349.3), (0.1, 2637.0)):
            place(mix, pluck(f, 0.25, 22), t0 + 0.3 + d, 0.07)

# Footer and sponsor: one hit and a two-note chime.
place(mix, hit(2.4), tE + 0.45, 0.5)
place(mix, crash(), tE + 0.45, 0.22)
place(mix, pluck(880.0, 1.6, 2.5), tE + 0.45, 0.16)
place(mix, pluck(1318.5, 1.8, 2.2), tE + 0.6, 0.14)

full = mix + drums * 0.8 + bass * 0.9
# Fade the last 0.6 s to silence.
fade_n = int(0.6 * SR)
full[-fade_n:] *= np.linspace(1, 0, fade_n)
full = np.tanh(full * 1.2)
full = full / (np.max(np.abs(full)) + 1e-9) * 0.89
# Light stereo: hats/ticks slightly wide via a 0.4 ms offset on one side.
d = int(0.0004 * SR)
left = full
right = np.concatenate([np.zeros(d), full[:-d]])
stereo = np.stack([left, right], axis=1)
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((stereo * 32767).astype("<i2").tobytes())
print(out)
