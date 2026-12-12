"""Sound design for the stadium "App out now" video (app-launch-stadium.cjs),
made from scratch (no samples, nothing licensed), timed to its setT timeline:
floodlight clunks + hum (0.7/1.05/1.4/1.7 s), crowd murmur building to a roar,
spotlight thump (2.2 s), phone rise swell, whooshes on the light sweeps
(5.2/8.6 s), a referee's whistle into a bass hit as OUT NOW lands (7.1 s),
camera shutter clicks, fade at the end.

python3 brand/graphics/sfx/launch_stadium_audio.py out.wav [seconds=10] [cut]
cut "stadium" (default): templates/app-launch-stadium.cjs, 10 s.
cut "ad": the HyperFrames ad (hyperframes/launch-stadium.cjs), 11 s: lamp
ticks in the close-up, whips on each feature cut, everything later.
"""
import sys, wave
import numpy as np

SR = 48000
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 10.0
CUT = sys.argv[3] if len(sys.argv) > 3 else "stadium"
C = {
    "stadium": dict(bangs=[0.7, 1.05, 1.4, 1.7], ticks=[], spot=2.2, rise=(2.4, 4.6), whoosh=[(5.15, 0.9), (8.55, 0.85)],
                    riser=(5.9, 7.1), whistle=(6.55, 7.02), hit=7.1, clicks=2.3,
                    crowd=[(0, 0), (0.6, 0.0), (1.0, 0.12), (2.2, 0.22), (3.0, 0.35), (4.4, 0.6), (6.6, 0.55), (7.1, 1.0), (8.5, 0.85), (9.4, 0.7)]),
    "ad": dict(bangs=[1.6, 1.85, 2.1, 2.35], ticks=[round(0.25 + k * 0.11, 2) for k in range(8)], spot=3.1, rise=(3.15, 4.9),
               whoosh=[(1.25, 0.35), (4.85, 0.3), (5.3, 0.3), (5.75, 0.3), (6.2, 0.3), (8.85, 0.85)],
               riser=(6.3, 7.3), whistle=(6.75, 7.22), hit=7.3, clicks=3.2,
               crowd=[(0, 0), (1.5, 0.0), (1.8, 0.15), (3.1, 0.3), (4.9, 0.6), (6.7, 0.55), (7.3, 1.0), (8.8, 0.85), (10.2, 0.7)]),
}[CUT]
N = int(SR * DUR)
rng = np.random.default_rng(7)
t = np.arange(N) / SR


def noise(n):
    return rng.standard_normal(n)


def fft_filter(x, lo, hi):
    """Band-pass by zeroing FFT bins (fine for sound design)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    mask = np.clip((f - lo * 0.7) / (lo * 0.3 + 1e-9), 0, 1) * np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1)
    return np.fft.irfft(X * mask, len(x))


def reverb(x, secs=2.2, mix=0.35):
    n = int(SR * secs)
    ir = noise(n) * np.exp(-np.arange(n) / (SR * secs / 6.5))
    ir = fft_filter(ir, 80, 6000)
    ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x) + n
    wet = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[: len(x)]
    return x * (1 - mix) + wet * mix * 2.5


def env(start, attack, hold, release):
    e = np.zeros(N)
    a, h, r = int(attack * SR), int(hold * SR), int(release * SR)
    s = int(start * SR)
    seg = np.concatenate([np.linspace(0, 1, max(a, 1)), np.ones(h), np.exp(-np.linspace(0, 6, max(r, 1)))])
    end = min(N, s + len(seg))
    if s < N:
        e[s:end] = seg[: end - s]
    return e


def place(buf, sig, at, gain=1.0):
    s = int(at * SR)
    if s >= N:
        return
    e = min(N, s + len(sig))
    buf[s:e] += sig[: e - s] * gain


def ramp(points):
    """Piecewise-linear envelope over the whole clip from [(time, value)]."""
    xs, ys = zip(*points)
    return np.interp(t, xs, ys)


mix = np.zeros(N)

# --- Crowd: band-passed noise layers with slow swells, plus a "voices" layer.
crowd_lvl = ramp(C["crowd"] + [(DUR, 0.0)])
wash = fft_filter(noise(N), 250, 2500)
wash /= np.max(np.abs(wash))
wobble = 1 + 0.25 * np.sin(2 * np.pi * 0.37 * t) + 0.15 * np.sin(2 * np.pi * 1.13 * t + 1)
voices = np.zeros(N)
for _ in range(60):  # individual shouts: short formant-ish bursts
    at = rng.uniform(1.0, DUR - 0.5)
    ln = int(rng.uniform(0.15, 0.5) * SR)
    f0 = rng.uniform(500, 1400)
    burst = fft_filter(noise(ln), f0 * 0.8, f0 * 1.25) * np.hanning(ln)
    place(voices, burst / (np.max(np.abs(burst)) + 1e-9), at, rng.uniform(0.05, 0.18) * np.interp(at, t, crowd_lvl))
mix += (wash * wobble * 0.55 + voices) * crowd_lvl

# --- Floodlight bangs: deep clunk + metallic ring + the hum that stays on.
for i, at in enumerate(C["bangs"]):
    n = int(1.6 * SR)
    tt = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (55 - 20 * tt) * tt) * np.exp(-tt * 9)
    crack = fft_filter(noise(n), 800, 7000) * np.exp(-tt * 40) * 0.6
    ring = np.sin(2 * np.pi * (180 + 40 * i) * tt) * np.exp(-tt * 6) * 0.12
    place(mix, thump * 0.9 + crack + ring, at, 0.8)
_b = C["bangs"]
on = ramp([(0, 0), (_b[0], 0), (_b[0] + 0.02, 0.25), (_b[1], 0.25), (_b[1] + 0.02, 0.5), (_b[2], 0.5), (_b[2] + 0.02, 0.75), (_b[3], 0.75), (_b[3] + 0.02, 1.0), (DUR - 0.7, 1.0), (DUR, 0)])
buzz = (np.sin(2 * np.pi * 100 * t) + 0.5 * np.sin(2 * np.pi * 200 * t) + 0.25 * np.sin(2 * np.pi * 300 * t)) * 0.025
mix += buzz * on

# --- Lamp ticks (close-up shot): small electrical clicks with a zap.
for at in C["ticks"]:
    n = int(0.25 * SR); tt = np.arange(n) / SR
    tick = fft_filter(noise(n), 1500, 8000) * np.exp(-tt * 120) * 0.5 + np.sin(2 * np.pi * 120 * tt) * np.exp(-tt * 25) * 0.25
    place(mix, tick, at, 0.6)

# --- Spotlight hits halfway: big low thump.
n = int(1.8 * SR); tt = np.arange(n) / SR
place(mix, np.sin(2 * np.pi * (48 - 14 * tt) * tt) * np.exp(-tt * 5) * 1.0 + fft_filter(noise(n), 60, 400) * np.exp(-tt * 8) * 0.5, C["spot"], 0.9)

# --- Phone rises: a rising tonal swell (2.4–4.4 s).
rise = np.zeros(N)
s, e = int(C["rise"][0] * SR), int(C["rise"][1] * SR)
tt = np.arange(e - s) / SR
f = 110 + 110 * (tt / tt[-1]) ** 2
ph = 2 * np.pi * np.cumsum(f) / SR
sw = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3.01 * ph)) * np.sin(np.pi * tt / tt[-1]) ** 2
rise[s:e] = sw * 0.12
mix += rise

# --- Whooshes on the light sweeps (5.2 s, 8.6 s).
for at, ln in C["whoosh"]:
    n = int(ln * SR); tt = np.arange(n) / SR
    w = noise(n)
    # sweep the band upward across the whoosh
    parts = np.array_split(w, 12)
    out = np.concatenate([fft_filter(p, 400 + k * 350, 1500 + k * 600) for k, p in enumerate(parts)])
    out *= np.sin(np.pi * tt / ln) ** 2
    place(mix, out / (np.max(np.abs(out)) + 1e-9), at, 0.35)

# --- Riser into the hit (5.9–7.1 s).
s, e = int(C["riser"][0] * SR), int(C["riser"][1] * SR)
tt = np.arange(e - s) / SR
r = fft_filter(noise(e - s), 300, 9000) * (tt / tt[-1]) ** 2.5
mix[s:e] += r / np.max(np.abs(r)) * 0.35

# --- Referee's whistle (6.55–7.0 s): ~3.1 kHz with the pea's rattle.
s, e = int(C["whistle"][0] * SR), int(C["whistle"][1] * SR)
tt = np.arange(e - s) / SR
trill = 1 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * tt)) * 0.5
fw = 3150 + 60 * np.sin(2 * np.pi * 38 * tt)
wh = np.sin(2 * np.pi * np.cumsum(fw) / SR) * trill
wh += fft_filter(noise(e - s), 2800, 3600) * 0.25
wh *= np.minimum(1, tt / 0.02) * np.minimum(1, (tt[-1] - tt) / 0.04)
mix[s:e] += wh * 0.22

# --- OUT NOW lands (7.1 s): sub drop + impact + bright shimmer.
n = int(3.0 * SR); tt = np.arange(n) / SR
sub = np.sin(2 * np.pi * (70 * np.exp(-tt * 1.5) + 32) * tt) * np.exp(-tt * 1.6)
impact = fft_filter(noise(n), 40, 5000) * np.exp(-tt * 12)
shimmer = sum(np.sin(2 * np.pi * f * tt + k) for k, f in enumerate([1568, 2093, 2637, 3136])) * np.exp(-tt * 1.4) * 0.05
place(mix, sub * 1.1 + impact * 0.8 + shimmer, C["hit"], 1.0)

# --- Camera shutter clicks in the crowd.
clicks = np.zeros(N)
for _ in range(45):
    at = rng.uniform(C["clicks"], DUR - 0.3)
    n = int(0.05 * SR); tt = np.arange(n) / SR
    c = fft_filter(noise(n), 2000, 9000) * (np.exp(-tt * 300) + 0.6 * np.exp(-np.maximum(0, tt - 0.022) * 300) * (tt > 0.022))
    place(clicks, c, at, rng.uniform(0.04, 0.12) * (1.6 if at > C["hit"] else 1))
mix += clicks

# --- Space, level, fade.
mix = reverb(mix, 2.4, 0.3)
mix *= ramp([(0, 0), (0.05, 1), (DUR - 0.8, 1), (DUR, 0)])
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.9) * 0.9) * 0.89  # gentle limiter
stereo = np.stack([mix, np.roll(mix, int(0.012 * SR)) * 0.96], axis=1)  # a little width

with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((stereo * 32767).astype("<i2").tobytes())
print(sys.argv[1])
