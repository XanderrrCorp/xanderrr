"""Banda sonora sintetizada (piano y cuerdas suaves), latido, efectos y mezcla con la voz. Sale out/mezcla.wav (sin normalizar).
La música se escribe en círculo (lo que pasa de DUR vuelve al inicio) para que el loop no se note."""
import json, subprocess, wave, pathlib
import numpy as np

AQUI = pathlib.Path(__file__).parent; SR = 44100
T = json.loads((AQUI / "out/tiempos.json").read_text()); L = T["lineas"]; DUR = T["dur"]; N = int(DUR * SR)
rng = np.random.default_rng(11)
NOTA = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}
hz = lambda n: 440 * 2 ** ((NOTA[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
INI = lambda i: L[i]["ini"]

def poner(pista, x, t0, g=1.0, pan=0.0):          # circular: lo que sobra al final entra por el inicio
    i = int(t0 * SR) % N; x = x[:N] * g; a = min(len(x), N - i)
    for c, gc in ((0, 1 - max(0, pan)), (1, 1 + min(0, pan))):
        pista[i:i + a, c] += x[:a] * gc
        if a < len(x): pista[:len(x) - a, c] += x[a:] * gc
def piano(f, dur=2.5):
    t = np.arange(int(dur * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * (0.6 ** (k - 1)) * np.exp(-t * (0.9 + 0.7 * k)) for k in range(1, 7) if f * k < 8000)
    return x * np.clip(t / 0.004, 0, 1) * np.clip((dur - t) / 0.3, 0, 1)
def cuerda(f, dur, ataque=1.2, cola=1.5):
    t = np.arange(int((dur + cola) * SR)) / SR; fase = 2 * np.pi * f * t + 0.12 * np.sin(2 * np.pi * 5 * t)
    x = sum(np.sin(k * fase + k) / k * np.exp(-k * 0.35) for k in range(1, 8))
    return x * np.clip(t / ataque, 0, 1) ** 1.5 * np.clip((dur + cola - t) / cola, 0, 1) ** 1.5

musica = np.zeros((N, 2))
# Am · F · C · G (y en la parte de la culpa: F · G · Em · Am), 4 s por acorde, arpegio en corcheas
PROG = [["A2", "E3", "A3", "C4", "E4"], ["F2", "C3", "F3", "A3", "C4"], ["C3", "G3", "C4", "E4", "G4"], ["G2", "D3", "G3", "B3", "D4"]]
MEL = ["E5", "C5", "A4", "B4", "C5", "A4", "E5", "D5", "C5", "G4", "C5", "D5", "B4", "G4", "D5", "B4"]
CORCHEA = 4.0 / 8
ciclo = int(DUR // 16)
paso = DUR / (ciclo * 32)                          # se estira un poco para que el ciclo cierre justo en DUR
k = 0; t = 0.0
while k < ciclo * 32:
    ac = PROG[(k // 8) % 4]
    patron = [0, 2, 3, 4, 3, 2, 1, 2]
    poner(musica, piano(hz(ac[patron[k % 8]]), 2.2), t, 0.05, pan=(patron[k % 8] - 2) * 0.15)
    if k % 8 == 0:
        poner(musica, piano(hz(ac[0]) / 2, 3.5), t, 0.07)
        for j, n in enumerate(ac[1:]): poner(musica, cuerda(hz(n), 3.6), t, 0.012, pan=(j - 1.5) * 0.3)
    if k % 4 == 0 and (k // 64) % 2 == 1:           # melodía en ciclos alternos
        poner(musica, piano(hz(MEL[(k // 4) % len(MEL)]), 3.0), t + 0.02, 0.06, pan=-0.15)
    t += paso; k += 1
# reverberación circular
ri = rng.standard_normal((int(2.4 * SR), 2)) * np.exp(-np.arange(int(2.4 * SR)) / (0.6 * SR))[:, None]
rev = np.stack([np.fft.irfft(np.fft.rfft(musica[:, c]) * np.fft.rfft(ri[:, c], N), N) for c in (0, 1)], 1)
musica = musica + 0.45 * rev / np.abs(rev).max() * np.abs(musica).max()
musica /= np.abs(musica).max()

# --- voz
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(AQUI / "out/voz.wav"), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
voz = np.frombuffer(raw, np.int16).astype(np.float64) / 32768; voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]
voz = voz / np.abs(voz).max() * 0.9
_k = int(0.3 * SR); _c = np.concatenate([[0], np.cumsum(np.abs(voz))]); env = (_c[np.clip(np.arange(N) + _k // 2, 0, N)] - _c[np.clip(np.arange(N) - _k // 2, 0, N)]) / _k   # media móvil rápida; env = np.clip(env / 0.08, 0, 1)
musica *= (0.16 * (1 - 0.35 * env))[:, None]

# --- efectos
fx = np.zeros((N, 2))
def latido():
    t = np.arange(int(0.18 * SR)) / SR; return np.sin(2 * np.pi * (60 - 60 * t) * t) * np.exp(-t / 0.05)
# latido del gato: suena con la casa de interruptores y se va espaciando hasta parar (líneas 38-42)
t, inter, fin = INI(38), 0.75, INI(42) + 0.3
while t < fin:
    poner(fx, latido(), t, 0.5); poner(fx, latido(), t + 0.22, 0.32)
    t += inter; inter *= 1.12
def whoosh(dur=0.5):
    n = int(dur * SR); x = rng.standard_normal(n); tt = np.arange(n) / n
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR); x = np.fft.irfft(X / (1 + (fr / 1800) ** 2) / (1 + (250 / np.maximum(fr, 1)) ** 2), n)
    return x / np.abs(x).max() * np.sin(np.pi * tt) ** 2
CORTES = [7, 13, 20, 29, 35, 45, 47, 61, 64, 68, 72, 80, 87, 94]
for j, i in enumerate(CORTES): poner(fx, whoosh(), INI(i) - 0.4, 0.06, pan=0.4 if j % 2 else -0.4)
def campana():
    t = np.arange(int(2.0 * SR)) / SR
    return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((1047, 1, .7), (2094, .35, .4), (1568, .3, .5)))
poner(fx, campana(), INI(45) + 0.05, 0.12); poner(fx, campana(), INI(99) + 0.05, 0.12); poner(fx, campana(), INI(100) + 0.05, 0.1)

mezcla = musica + fx + voz[:, None]
mezcla /= max(1.0, np.abs(mezcla).max() / 0.97)
with wave.open(str(AQUI / "out/mezcla.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mezcla * 32767).astype(np.int16).tobytes())
print("mezcla", round(DUR, 2), "s · música RMS dB", round(20 * np.log10(np.sqrt((musica ** 2).mean())), 1), "· voz RMS dB", round(20 * np.log10(np.sqrt((voz ** 2).mean())), 1))
