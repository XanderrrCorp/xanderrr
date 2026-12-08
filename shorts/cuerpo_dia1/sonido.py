"""Banda sonora sintetizada (cuerdas + violín), efectos y mezcla con la voz. Sale out/mezcla.wav (sin normalizar)."""
import json, subprocess, wave, pathlib
import numpy as np

AQUI = pathlib.Path(__file__).parent; SR = 44100
T = json.loads((AQUI / "out/tiempos.json").read_text()); L = T["lineas"]; DUR = T["dur"]; N = int(DUR * SR)
rng = np.random.default_rng(7)
NOTA = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}
def hz(n):                      # "A4" → 440
    return 440 * 2 ** ((NOTA[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def cuerda(f, dur, ataque=0.5, cola=0.8, vib=0.0, arm=9, brillo=1.0):
    t = np.arange(int((dur + cola) * SR)) / SR
    fase = 2 * np.pi * f * t + (vib * f / 5.6) * np.sin(2 * np.pi * 5.6 * t) * np.clip(t / 0.35, 0, 1)
    x = sum(np.sin(k * fase + k) * (1 / k) * np.exp(-k * 0.16 / brillo) for k in range(1, arm + 1) if k * f < 9000)
    env = np.clip(t / ataque, 0, 1) ** 1.5 * np.clip((dur + cola - t) / cola, 0, 1) ** 1.5
    return x * env
def poner(pista, x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[: N - i]; pista[i:i + len(x), 0] += x * g * (1 - max(0, pan)); pista[i:i + len(x), 1] += x * g * (1 + min(0, pan))
def pasa(x, lo=None, hi=None):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi: m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * (m[:, None] if x.ndim == 2 else m), len(x), axis=0)

INI = lambda i: L[i]["ini"]
T_TENSO, T_PORQUE, T_CTA = INI(6) - 0.1, INI(10) - 0.07, INI(26)
musica = np.zeros((N, 2))
# --- colchón de cuerdas: Dm · Bb · F · C, 4 s por acorde
PROG = [["D3", "A3", "D4", "F4"], ["A#2", "F3", "A#3", "D4"], ["F3", "A3", "C4", "F4"], ["C3", "G3", "C4", "E4"]]
def colchon(t0, t1, prog, g=1.0):
    t, k = t0, 0
    while t < t1 - 0.3:
        d = min(4.0, t1 - t)
        for j, n in enumerate(prog[k % len(prog)]):
            for des in (-0.004, 0.004):
                poner(musica, cuerda(hz(n) * (1 + des), d, 0.7, 1.1, brillo=0.8), t, 0.05 * g, pan=(j - 1.5) * 0.25)
        t += 4.0; k += 1
colchon(0, T_TENSO, PROG)
colchon(T_PORQUE + 0.5, DUR, [["F3", "A3", "C4", "F4"], ["A#2", "F3", "A#3", "D4"], ["C3", "G3", "C4", "E4"], ["D3", "A3", "D4", "F#4"]], 1.1)
# --- violín solista: entra cuando «empieza a tocar»
MEL = [("A4", 1), ("D5", 1), ("F5", 1.5), ("E5", .5), ("D5", 1), ("F5", 1), ("A#4", 2), ("C5", 1), ("A4", 1), ("F4", 1.5), ("G4", .5), ("E4", 1), ("G4", 1), ("C5", 2)]
def melodia(t0, t1, g, notas=MEL):
    t, k = t0, 0
    while t < t1 - 0.4:
        n, d = notas[k % len(notas)]; d = min(d, t1 - t)
        poner(musica, cuerda(hz(n), d * 0.92, 0.09, 0.3, vib=0.035, arm=12, brillo=1.6), t, 0.05 * g, pan=-0.2); t += d; k += 1
melodia(1.0, T_TENSO, 0.8)
melodia(T_PORQUE + 0.5, DUR - 0.5, 0.9, [("C5", 1), ("F5", 1), ("A5", 1.5), ("G5", .5), ("F5", 1), ("D5", 1), ("F5", 2), ("E5", 1), ("G5", 1), ("C5", 2), ("D5", 1), ("F#5", 1), ("A5", 2)])
# --- tramo tenso: pedal grave en trémolo, pulso y disonancia que sube
d = T_PORQUE - T_TENSO; t = np.arange(int(d * SR)) / SR; sube = (t / d) ** 1.5
trem = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 11 * t)) * np.clip(np.abs(np.sin(2 * np.pi * 11 * t)) * 3, 0, 1)
for n, g, p in (("D2", 0.11, 0), ("D3", 0.07, 0.2), ("A3", 0.04, -0.2), ("A#4", 0.03, 0.4), ("A5", 0.022, -0.4), ("C#5", 0.022, 0)):
    x = cuerda(hz(n), d - 0.25, 0.8, 0.25, brillo=1.2)[: len(t)]
    poner(musica, x * trem[: len(x)] * (0.45 + 0.55 * sube[: len(x)]), T_TENSO, g, pan=p)
tp = T_TENSO + 0.5
while tp < T_PORQUE - 0.3:                       # pulso tipo latido
    poner(musica, cuerda(hz("D2"), 0.12, 0.01, 0.25, brillo=0.6), tp, 0.2); poner(musica, cuerda(hz("D2"), 0.1, 0.01, 0.22, brillo=0.6), tp + 0.2, 0.13); tp += 0.8
musica = pasa(musica, lo=70, hi=5200)
# reverberación sencilla
ri = rng.standard_normal((int(1.8 * SR), 2)) * np.exp(-np.arange(int(1.8 * SR)) / (0.45 * SR))[:, None]
rev = np.stack([np.fft.irfft(np.fft.rfft(musica[:, c], N + len(ri)) * np.fft.rfft(ri[:, c], N + len(ri)))[:N] for c in (0, 1)], 1)
musica = musica + 0.35 * rev / np.abs(rev).max() * np.abs(musica).max()
musica /= np.abs(musica).max()

# --- voz
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(AQUI / "out/voz.wav"), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
voz = np.frombuffer(raw, np.int16).astype(np.float64) / 32768; voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]
voz = voz / np.abs(voz).max() * 0.9
env = np.convolve(np.abs(voz), np.ones(int(0.25 * SR)) / int(0.25 * SR), "same"); env = np.clip(env / 0.08, 0, 1)
ganancia = np.full(N, 0.15); i0, i1 = int(T_TENSO * SR), int(T_PORQUE * SR); ganancia[i0:i1] = 0.2      # la música va baja, debajo de la voz
musica *= (ganancia * (1 - 0.35 * env))[:, None]
f = int(1.0 * SR); musica[-f:] *= np.linspace(1, 0.35, f)[:, None]

# --- efectos
fx = np.zeros((N, 2))
def whoosh(dur=0.32):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / n
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR); x = np.fft.irfft(X / (1 + (fr / 2600) ** 2) / (1 + (300 / np.maximum(fr, 1)) ** 2), n)
    return x / np.abs(x).max() * np.sin(np.pi * t) ** 2
def pop():
    t = np.arange(int(0.09 * SR)) / SR; return np.sin(2 * np.pi * (520 * t + 3800 * t * t)) * np.exp(-t / 0.022)
def ding():
    t = np.arange(int(1.6 * SR)) / SR
    return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((1568, 1, .5), (3136, .4, .3), (2349, .35, .4), (4704, .15, .2)))
ESC = [1, 2, 4, 6, 9, 10, 13, 16, 19, 22, 25, 26, 27]
cortes = [INI(i) - 0.07 for i in ESC] + [INI(i) - 0.06 for i in (8, 12, 21, 23)]
for k, c in enumerate(sorted(cortes)): poner(fx, whoosh(), c - 0.14, 0.16, pan=0.5 if k % 2 else -0.5)
e = lambda i: INI(i) - 0.07
pops = [0.25, INI(1) + .7, INI(2) - .05, INI(3) + 1.35, INI(4) + .3, INI(5), INI(6) - .05, INI(7) + .6, INI(7) + 1.35, INI(7) + 2.0, INI(9) + .05, INI(9) + 1.25,
        INI(10) - .05, INI(11) + .5, INI(12) + .05, INI(13) - .05, INI(14) + .3, INI(15), INI(16) - .05, INI(18) + .4, INI(19) + .3, INI(20), INI(21) + 1.0, INI(22) - .05,
        INI(23) + .2, INI(24) + .1, INI(25) + .1, INI(26) + .1, INI(26) + 1.0]
# cubos de azúcar que caen (tic) y la fresa (golpe suave)
def tic():
    t = np.arange(int(0.06 * SR)) / SR; return np.sin(2 * np.pi * 2400 * t) * np.exp(-t / 0.008)
for k in range(6): poner(fx, tic(), INI(4) + 0.5 + k / 6 + 0.3, 0.18)
for k in range(12): poner(fx, tic(), INI(5) + k * 0.9 / 12 + 0.3, 0.15)
golpe = np.sin(2 * np.pi * 110 * np.arange(int(0.25 * SR)) / SR) * np.exp(-np.arange(int(0.25 * SR)) / SR / 0.06)
poner(fx, golpe, INI(21) + 0.45, 0.5)
# sirena: suena al empezar y vuelve al final, con la misma fase, para que el loop no se note
def sirena(t):
    f = 760 + 260 * np.sin(2 * np.pi * 0.85 * t); fase = 2 * np.pi * np.cumsum(f) / SR
    return (np.sign(np.sin(fase)) * 0.35 + np.sin(fase) * 0.65) * (0.75 + 0.25 * np.sin(2 * np.pi * 7 * t))
n1 = int((INI(1) + 0.6) * SR); t = np.arange(n1) / SR
poner(fx, pasa(sirena(t) * np.clip((INI(1) + 0.6 - t) / 0.6, 0, 1), lo=300, hi=3500), 0, 0.09)
t2a = L[27]["fin"] - 0.55; n2 = int((DUR - t2a) * SR); t = np.arange(n2) / SR + t2a - DUR
x = sirena(t); x = x * (1 - (np.arange(n2) / n2 - 1) ** 2); poner(fx, pasa(x, lo=300, hi=3500), t2a, 0.09)
for p_ in pops: poner(fx, pop(), p_, 0.22)
poner(fx, ding(), T_CTA + 0.05, 0.2); poner(fx, ding(), INI(9) + 0.08, 0.2)      # ding en los dos CTA

mezcla = musica + fx + voz[:, None]
mezcla /= max(1.0, np.abs(mezcla).max() / 0.97)
with wave.open(str(AQUI / "out/mezcla.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mezcla * 32767).astype(np.int16).tobytes())
print("mezcla", round(DUR, 2), "s · música RMS dB", round(20 * np.log10(np.sqrt((musica ** 2).mean())), 1), "· voz RMS dB", round(20 * np.log10(np.sqrt((voz ** 2).mean())), 1))
