"""Sound for the 16 s "set of six" launch ad (hyperframes/set-of-six.cjs).
Made from scratch (no samples, nothing licensed). 120 BPM, so every cut
(1.5, 3.5, 5.5, 8.5, 10.5, 12.5 s) lands on a beat.

0-0.9   spinning-ball whoosh into the smash (0.9) as the logo lands
1.0-1.5 snare pickup; HUD tick at 1.2
1.5-12.5 the groove: kick, clap/snare on 2 and 4, 16th hats, driving bass;
        a crash and lead-in swell on every cut, a tick on every HUD change,
        soft ticks for the clock and the team-sheet numbers, word slams in
        tackle 5 and whips on the pass arcs, build into 12.5
12.5    6/6: whistle blast, then the one big hit at 13.0 (THAT'S THE FULL SET.)
13.5    logo hit, 13.9 OUT NOW; ring out to 16 s

python3 brand/graphics/sfx/set_of_six_audio.py out.wav
"""
import sys, wave
import numpy as np

SR = 48000
DUR = 16.0
N = int(SR * DUR)
rng = np.random.default_rng(6)
t = np.arange(N) / SR
BEAT = 0.5

CUTS = [1.5, 3.5, 5.5, 8.5, 10.5]
SMASH, HUD_ON, WHISTLE, BIG, LOGO = 0.9, 1.2, 12.5, 13.0, 13.5
STAMPS = [6.15, 6.8, 7.75]  # INITIAL, 24-HOUR, FINAL
STRIKES = [6.98, 7.13, 7.28]  # players crossed off
CARDS = [8.6, 8.85, 9.1, 9.35]  # tackle 4 screens
PING = 10.75  # Full Set alert on the lock screen
SCORE = (11.7, 12.22)  # Grand Final score ticks up, then FULL TIME
WORDS = [10.5, 11.0, 11.25, 11.5]
PHONES = [1.75, 3.75, 5.85, 10.52]  # phones arriving
TL_SCROLL = (7.55, 8.05)
SCROLL = (8.95, 10.35)
BAR_FILL = (4.2, 4.9)


def noise(n):
    return rng.standard_normal(n)


def bp(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.clip((f - lo * 0.7) / (lo * 0.3 + 1e-9), 0, 1) * np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1)
    return np.fft.irfft(X * m, len(x))


def place(buf, sig, at, gain=1.0):
    s = int(round(at * SR))
    if s >= N or s + len(sig) <= 0:
        return
    if s < 0:
        sig, s = sig[-s:], 0
    e = min(N, s + len(sig))
    buf[s:e] += sig[: e - s] * gain


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


# --- instruments -----------------------------------------------------------
def kick(big=1.0):
    x = tt(0.45)
    f = 48 + 110 * np.exp(-x * 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * (7 / big))
    click = bp(noise(len(x)), 1500, 6000) * np.exp(-x * 400) * 0.5
    return np.tanh((body + click) * 1.6)


def snare():
    x = tt(0.3)
    tone = (np.sin(2 * np.pi * 190 * x) + 0.5 * np.sin(2 * np.pi * 330 * x)) * np.exp(-x * 28)
    rattle = bp(noise(len(x)), 1800, 9000) * np.exp(-x * 16)
    return norm(tone * 0.7 + rattle)


def clap():
    x = tt(0.35)
    n = bp(noise(len(x)), 900, 5000)
    e = np.zeros(len(x))
    for d in (0, 0.009, 0.018):
        e += np.exp(-np.maximum(0, x - d) * 90) * (x >= d)
    e += 0.6 * np.exp(-np.maximum(0, x - 0.027) * 14) * (x >= 0.027)
    return norm(n * e)


def hat(open_=False):
    x = tt(0.25 if open_ else 0.06)
    return norm(bp(noise(len(x)), 7000, 14000) * np.exp(-x * (12 if open_ else 70)))


def crash():
    x = tt(1.6)
    return norm(bp(noise(len(x)), 3500, 15000) * np.exp(-x * 2.6) + bp(noise(len(x)), 600, 3000) * np.exp(-x * 9) * 0.4)


def tick(hi=True):
    x = tt(0.03)
    return norm(bp(noise(len(x)), 3000 if hi else 1500, 9000 if hi else 4000) * np.exp(-x * 260))


def swell(ln):
    """Reverse-cymbal style lead-in that peaks at its end."""
    x = tt(ln)
    return norm(bp(noise(len(x)), 2500, 12000)) * (x / x[-1]) ** 3


def whoosh(ln):
    x = tt(ln)
    parts = np.array_split(noise(len(x)), 10)
    out = np.concatenate([bp(p, 300 + k * 300, 1400 + k * 700) for k, p in enumerate(parts)])
    return norm(out * np.sin(np.pi * x / ln) ** 2)


def hit(ln=2.5):
    x = tt(ln)
    sub = np.sin(2 * np.pi * (75 * np.exp(-x * 2.2) + 34) * x) * np.exp(-x * 1.5)
    body = bp(noise(len(x)), 60, 4000) * np.exp(-x * 10)
    return np.tanh((sub * 1.2 + body * 0.9) * 1.3)


mix = np.zeros(N)
drums = np.zeros(N)
bass = np.zeros(N)

# --- 0-0.9: the logo's ball tumbles in (whoosh whose wobble speeds up) and lands at 0.9.
x = tt(0.9)
spin = bp(noise(len(x)), 500, 5000)
rate = 6 + 22 * (x / x[-1]) ** 1.5
wob = 0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(rate) / SR)
place(mix, norm(spin * wob * (x / x[-1]) ** 1.8), 0.0, 0.42)
place(mix, hit(1.6), SMASH, 0.9)
place(mix, crash(), SMASH, 0.35)
place(mix, clap(), SMASH, 0.5)
# low thud as the ball lands in the mark
x = tt(0.3)
place(mix, norm(np.sin(2 * np.pi * (70 + 90 * np.exp(-x * 30)) * x) * np.exp(-x * 12)), SMASH, 0.5)

# --- 1.0-1.5: snare pickup into the first cut, HUD tick.
for k in range(8):
    place(drums, snare(), 1.0 + k * 0.0625, 0.12 + 0.05 * k)
place(mix, tick(), HUD_ON, 0.35)

# --- the groove, 1.5-12.5 (bars every 2 s from 1.5).
for bar in range(6):
    b0 = 1.5 + bar * 2.0
    for beat in range(4):
        tb = b0 + beat * BEAT
        if tb >= 12.5:
            break
        if beat in (0, 2):
            place(drums, kick(), tb, 0.95)
        if beat in (1, 3):
            place(drums, clap(), tb, 0.55)
            place(drums, snare(), tb, 0.45)
        for s16 in range(4):
            th = tb + s16 * BEAT / 4
            if th < 12.25:
                place(drums, hat(open_=(s16 == 2 and beat == 3)), th, 0.16 if s16 % 2 == 0 else 0.09)
    # kick pickups on the "a" of 2 and 4 for drive
    for p in (1.75, 3.75):
        if b0 + p * BEAT < 12.25:
            place(drums, kick(), b0 + p * BEAT, 0.6)

# bass: 8th-note pulse, ducked by the kick; root moves per tackle.
ROOTS = [(1.5, 55.0), (3.5, 43.65), (5.5, 49.0), (8.5, 41.2), (10.5, 55.0)]
for k in range(int((12.5 - 1.5) / 0.25)):
    at = 1.5 + k * 0.25
    f = [r for s, r in ROOTS if s <= at + 1e-6][-1]
    x = tt(0.24)
    ph = 2 * np.pi * f * x
    tone = np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(4 * ph)
    e = np.minimum(1, x / 0.006) * np.exp(-x * 7)
    duck = 0.55 if k % 2 == 0 else 1.0  # kick sits on the downbeats
    place(bass, tone * e * duck, at, 0.32)

# cuts: lead-in swell + crash; HUD tick on every counter change.
for c in CUTS:
    place(mix, swell(0.35), c - 0.35, 0.22)
    place(mix, crash(), c, 0.34)
    place(mix, tick(), c + 0.02, 0.32)
    place(mix, kick(1.4), c, 0.5)

# clock: a soft tick each second.
for s in range(2, 16):
    place(mix, tick(False), float(s), 0.08)

# phones arriving: short whoosh landing on the phone.
for p in PHONES:
    place(mix, whoosh(0.3), p - 0.22, 0.22)

# free agency bar fill: rising ticks, then a pop.
a, b = BAR_FILL
for k in range(12):
    place(mix, tick(), a + (b - a) * (k / 11) ** 0.7, 0.06 + 0.012 * k)
x = tt(0.12)
place(mix, norm(np.sin(2 * np.pi * (900 + 600 * np.exp(-x * 40)) * x) * np.exp(-x * 30)), b, 0.18)

# team list stamps (INITIAL, 24-HOUR, FINAL): a thump each.
x = tt(0.25)
for at in STAMPS:
    place(mix, norm(bp(noise(len(x)), 150, 2500) * np.exp(-x * 22)), at, 0.4)
# a pen scratch for each player crossed off
x = tt(0.13)
for at in STRIKES:
    env = np.minimum(1, x / 0.02) * np.exp(-np.maximum(0, x - 0.02) * 25)
    place(mix, norm(bp(noise(len(x)), 1800, 7000) * env * (0.6 + 0.4 * np.sin(2 * np.pi * 70 * x))), at, 0.3)
place(mix, whoosh(TL_SCROLL[1] - TL_SCROLL[0]), TL_SCROLL[0], 0.18)
# tackle 4 screens landing on the beat
for at in CARDS:
    place(mix, whoosh(0.22), at - 0.16, 0.16)

# news scroll: a long flick.
place(mix, whoosh(SCROLL[1] - SCROLL[0]), SCROLL[0], 0.2)

# tackle 5: each word slams; the alert pings; the score ticks up.
for w in WORDS:
    place(mix, kick(1.2), w, 0.5)
    place(mix, clap(), w, 0.35)
x = tt(0.35)
for f, d in ((1568.0, 0.0), (2093.0, 0.09)):
    place(mix, norm(np.sin(2 * np.pi * f * x) * np.exp(-x * 14)), PING + d, 0.22)
a, b = SCORE
for k in range(10):
    place(mix, tick(), a + (b - a - 0.05) * (k / 9) ** 0.8, 0.07)
x = tt(0.12)
place(mix, norm(np.sin(2 * np.pi * (900 + 600 * np.exp(-x * 40)) * x) * np.exp(-x * 30)), b, 0.18)

# build into 12.5: snare roll and riser, a short drop-out just before.
for k in range(16):
    at = 12.0 + k * 0.0234
    place(drums, snare(), at, 0.1 + 0.025 * k)
x = tt(0.5)
place(mix, norm(bp(noise(len(x)), 400, 10000)) * (x / x[-1]) ** 2.5, 12.0, 0.25)

# --- 12.5: 6/6. Whistle blast, then the big hit.
place(mix, tick(), 12.5, 0.4)
x = tt(0.45)
trill = 1 + 0.25 * np.sign(np.sin(2 * np.pi * 38 * x))
fw = 3150 + 60 * np.sin(2 * np.pi * 38 * x)
wh = np.sin(2 * np.pi * np.cumsum(fw) / SR) * trill + bp(noise(len(x)), 2800, 3600) * 0.25
wh *= np.minimum(1, x / 0.015) * np.minimum(1, (x[-1] - x) / 0.04)
place(mix, wh, WHISTLE, 0.24)
place(mix, hit(3.0), BIG, 1.1)
place(mix, crash(), BIG, 0.5)
place(mix, clap(), BIG, 0.6)
# half-time feel after the hit
for at in (14.0, 15.0):
    place(drums, kick(1.3), at, 0.6)
place(mix, kick(1.2), 13.9, 0.5)  # OUT NOW
for at in (14.5, 15.5):
    place(drums, clap(), at, 0.3)
place(mix, hit(2.0), LOGO, 0.55)
x = tt(2.0)
place(bass, (np.sin(2 * np.pi * 55 * x) + 0.5 * np.sin(2 * np.pi * 110 * x)) * np.exp(-x * 1.4), BIG, 0.4)

# --- mix and level.
mix += drums * 0.9 + bass
# short room so the hits have a tail
n = int(SR * 0.9)
ir = bp(noise(n), 200, 7000) * np.exp(-np.arange(n) / (SR * 0.14))
ir /= np.sqrt(np.sum(ir ** 2))
L = N + n
wet = np.fft.irfft(np.fft.rfft(mix, L) * np.fft.rfft(ir, L), L)[:N]
mix = mix + wet * 0.12
fade = np.interp(t, [0, 0.02, DUR - 0.6, DUR], [0, 1, 1, 0])
mix *= fade
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.95) * 0.85)
mix = mix / np.max(np.abs(mix)) * 0.89  # about -1 dBFS peak
stereo = np.stack([mix, np.roll(mix, int(0.01 * SR)) * 0.97], axis=1)

with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((stereo * 32767).astype("<i2").tobytes())
print(sys.argv[1])
