"""Sound for hyperframes/premiers-video.cjs: no music (the owner adds a song in
Instagram), just a soft thud as each jersey lands, heavier on the big years.
    python3 premiers_audio.py out.wav <seconds> <jersey times> <big times> <end time>"""
import json, sys, wave
import numpy as np
SR = 48000; out, DUR = sys.argv[1], float(sys.argv[2]); J, BIG, TE = json.loads(sys.argv[3]), json.loads(sys.argv[4]), float(sys.argv[5])
rng = np.random.default_rng(8); b = np.zeros(int(SR * DUR))
def thud(f, ln, g):  # a leather-on-hand knock: low body and a short dull slap
    x = np.arange(int(ln * SR)) / SR; n = rng.standard_normal(len(x)); n = np.convolve(n, np.ones(24) / 24, "same")
    return g * (np.sin(2 * np.pi * (f * x + 1.6 * (1 - np.exp(-x * 45)))) * np.exp(-x * 20) + n * 2.2 * np.exp(-x * 75))
def put(s, at):
    i = int(at * SR); e = min(len(b), i + len(s)); b[i:e] += s[:e - i]
for t in J:
    big = any(abs(t - k) < .01 for k in BIG)
    put(thud((62 if big else 88) * rng.uniform(.95, 1.06), .4, (1. if big else .5) * rng.uniform(.88, 1.05)), t + .13)
put(thud(52, .6, 1.1), TE + .1)
b = np.tanh(b); b = b / np.max(np.abs(b)) * .8; st = np.stack([b, b], 1)
with wave.open(out, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes())
