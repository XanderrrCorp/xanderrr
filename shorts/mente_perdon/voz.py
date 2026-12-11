"""Voz línea por línea con MiniMax (voz clonada del canal, config/proveedores.json) y tiempos exactos."""
import json, subprocess, sys, wave, pathlib, requests
import numpy as np

AQUI = pathlib.Path(__file__).parent
CFG = json.loads((AQUI / "../../config/proveedores.json").read_text())["voz"]
VEL = float(sys.argv[1]) if len(sys.argv) > 1 else 1.1
SR = 32000
PAUSA_FRASE, PAUSA_CONT = 0.15, 0.04          # entre frases / dentro de una frase partida con «…»

def tts(texto):
    cuerpo = {"model": CFG["modelo"], "text": texto, "stream": False, "language_boost": "Spanish",
              "voice_setting": {"voice_id": CFG["voz_id"], "speed": VEL, "vol": 1, "pitch": 0},
              "audio_setting": {"sample_rate": SR, "bitrate": 128000, "format": "mp3", "channel": 1}}
    r = requests.post(CFG["url"], headers={"Content-Type": "application/json", "Authorization": "Bearer x"},
                      data=json.dumps(cuerpo), timeout=180)
    r.raise_for_status()
    d = r.json()
    if (d.get("base_resp") or {}).get("status_code") not in (0, None):
        raise SystemExit(f"MiniMax: {d['base_resp']}")
    return bytes.fromhex(d["data"]["audio"])

def pcm(mp3):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def recortar(x, umbral=0.012):
    env = np.convolve(np.abs(x), np.ones(320) / 320, "same")
    i = np.flatnonzero(env > umbral)
    a, b = max(0, i[0] - int(.015 * SR)), min(len(x), i[-1] + int(.05 * SR))
    y = x[a:b].copy()
    f = int(.008 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y

lineas = [l.strip() for l in (AQUI / "guion.txt").read_text().splitlines() if l.strip()]
pista, tiempos, t = [np.zeros(int(.15 * SR), np.float32)], [], .15
for n, linea in enumerate(lineas):
    hablado = linea.lstrip("…").strip().replace(chr(34), "")
    if hablado.endswith("…"):
        hablado = hablado[:-1] + ","
    mp3 = AQUI / "voz" / f"{n:02d}_{VEL}.mp3"
    if not mp3.exists():
        mp3.write_bytes(tts(hablado))
    x = recortar(pcm(mp3))
    tiempos.append({"i": n, "texto": linea, "ini": round(t, 3), "fin": round(t + len(x) / SR, 3)})
    pausa = PAUSA_CONT if linea.endswith("…") else PAUSA_FRASE
    pista += [x, np.zeros(int(pausa * SR), np.float32)]
    t += len(x) / SR + pausa
audio = np.concatenate(pista + [np.zeros(int(.35 * SR), np.float32)])
with wave.open(str(AQUI / "out/voz.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())
(AQUI / "out/tiempos.json").write_text(json.dumps({"dur": round(len(audio) / SR, 3), "lineas": tiempos}, ensure_ascii=False, indent=1))
print("duración", round(len(audio) / SR, 2))
for x in tiempos: print(f"{x['ini']:6.2f} {x['fin']:6.2f}  {x['texto']}")
