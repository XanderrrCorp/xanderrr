"""Banda sonora sintetizada (marimba y pads alegres, en círculo para el loop), whoosh en los cortes, pop en textos y campana en los CTA.
Uso: python3 sonido.py  (lee out/tiempos.json, out/voz.wav y sonido.json con {"cortes": [...líneas], "cta": [...líneas]}). Sale out/mezcla.wav."""
import json, subprocess, wave, pathlib
import numpy as np
AQUI = pathlib.Path(__file__).parent; SR = 44100
T = json.loads((AQUI / "out/tiempos.json").read_text()); L = T["lineas"]; DUR = T["dur"]; N = int(DUR * SR)
CFG = json.loads((AQUI / "sonido.json").read_text()); rng = np.random.default_rng(5)
NOTA = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}
hz = lambda n: 440 * 2 ** ((NOTA[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
INI = lambda i: L[i]["ini"]
def poner(pista, x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR) % N; x = x[:N] * g; a = min(len(x), N - i)
    for c, gc in ((0, 1 - max(0, pan)), (1, 1 + min(0, pan))):
        pista[i:i + a, c] += x[:a] * gc
        if a < len(x): pista[:len(x) - a, c] += x[a:] * gc
def marimba(f, dur=0.9):
    t = np.arange(int(dur * SR)) / SR; return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * np.exp(-t * 6) * np.clip(t / 0.003, 0, 1)
def pad(f, dur):
    t = np.arange(int(dur * SR)) / SR; x = sum(np.sin(2 * np.pi * f * k * t * (1 + d)) / k for k in (1, 2, 3) for d in (-0.003, 0.003))
    return x * np.clip(t / 0.6, 0, 1) * np.clip((dur - t) / 0.8, 0, 1)
def bombo():
    t = np.arange(int(0.25 * SR)) / SR; return np.sin(2 * np.pi * (55 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 14)
def hat():
    n = int(0.05 * SR); x = rng.standard_normal(n); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(X * (f > 6000), n) * np.exp(-np.arange(n) / SR * 80)
musica = np.zeros((N, 2))
PROG = [["C3", "E4", "G4", "C5"], ["A2", "E4", "A4", "C5"], ["F2", "F4", "A4", "C5"], ["G2", "D4", "G4", "B4"]]
compases = max(4, round(DUR / 2.0)); comp = DUR / compases; paso = comp / 8
for c in range(compases):
    ac = PROG[c % 4]; t0 = c * comp
    poner(musica, pad(hz(ac[0]), comp + 0.6), t0, 0.05); poner(musica, pad(hz(ac[1]) / 2, comp + 0.6), t0, 0.03)
    for k, j in enumerate([1, 2, 3, 2, 1, 3, 2, 3]): poner(musica, marimba(hz(ac[j])), t0 + k * paso, 0.09 if k % 2 == 0 else 0.06, pan=(j - 2) * 0.25)
    for k in range(4): poner(musica, bombo(), t0 + k * 2 * paso, 0.22)
    for k in range(8): poner(musica, hat(), t0 + k * paso + paso / 2, 0.05)
musica /= np.abs(musica).max()
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(AQUI / "out/voz.wav"), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
voz = np.frombuffer(raw, np.int16).astype(np.float64) / 32768; voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]; voz = voz / np.abs(voz).max() * 0.9
_k = int(0.25 * SR); _c = np.concatenate([[0], np.cumsum(np.abs(voz))]); env = (_c[np.clip(np.arange(N) + _k // 2, 0, N)] - _c[np.clip(np.arange(N) - _k // 2, 0, N)]) / _k   # media móvil rápida; env = np.clip(env / 0.08, 0, 1)
musica *= (0.17 * (1 - 0.35 * env))[:, None]
fx = np.zeros((N, 2))
def whoosh(dur=0.32):
    n = int(dur * SR); x = rng.standard_normal(n); tt = np.arange(n) / n; X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR)
    x = np.fft.irfft(X / (1 + (fr / 2600) ** 2) / (1 + (300 / np.maximum(fr, 1)) ** 2), n); return x / np.abs(x).max() * np.sin(np.pi * tt) ** 2
def pop():
    t = np.arange(int(0.09 * SR)) / SR; return np.sin(2 * np.pi * (520 * t + 3800 * t * t)) * np.exp(-t / 0.022)
def ding():
    t = np.arange(int(1.6 * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((1568, 1, .5), (3136, .4, .3), (2349, .35, .4), (4704, .15, .2)))
for k, i in enumerate(CFG["cortes"]): poner(fx, whoosh(), INI(i) - 0.21, 0.14, pan=0.5 if k % 2 else -0.5)
for i in range(1, len(L)): poner(fx, pop(), INI(i) + 0.05, 0.12)
for i in CFG["cta"]: poner(fx, ding(), INI(i) + 0.05, 0.2)
def pitido(n=4, dur=0.09):                   # despertador: bip-bip-bip-bip
    t = np.arange(int(dur * SR)) / SR; b = np.sign(np.sin(2 * np.pi * 1950 * t)) * 0.5 + np.sin(2 * np.pi * 1950 * t) * 0.5; b *= np.clip(t / 0.004, 0, 1) * np.clip((dur - t) / 0.004, 0, 1)
    x = np.zeros(int(n * 0.14 * SR)); [x.__setitem__(slice(int(k * 0.14 * SR), int(k * 0.14 * SR) + len(b)), b) for k in range(n)]; return x
for i, off, dur in CFG.get("alarma", []):
    t0 = INI(i) + off; k = 0
    while k < dur: poner(fx, pitido(), t0 + k, 0.13); k += 1.0
mezcla = musica + fx + voz[:, None]; mezcla /= max(1.0, np.abs(mezcla).max() / 0.97)
with wave.open(str(AQUI / "out/mezcla.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mezcla * 32767).astype(np.int16).tobytes())
print("mezcla", round(DUR, 2), "s")
