"""Mezcla de un video: voz al frente, música que baja cuando se habla y
efectos en los instantes que anotan las escenas (INFO.efectos).
Uso: python3 mezcla.py <video> <info.json> <salida.m4a>"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

AUDIO = Path(__file__).parent.parent / "audio"
HZ = 48000
MUSICA = {"01-presentacion": "calida", "02-resolver": "calida", "03-mapa": "calida",
          "04-indicadores": "curiosa", "05-balance": "curiosa", "06-colegios": "calida"}
EFECTO_DB = {"toque": 4, "pase": -13, "marca": -9}


def leer(nombre):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(AUDIO / nombre), "-ac", "2", "-ar", str(HZ), "-f", "f32le", "-"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).copy()


def sonoridad(x):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(HZ), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"],
                       input=x.astype(np.float32).tobytes(), capture_output=True)
    s = r.stderr.decode()
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", s)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", s)[-1])


db = lambda v: 10 ** (v / 20)
vid, info, salida = sys.argv[1:]
info = json.load(open(info))
n = int(info["total"] * HZ)
voz = np.zeros((n, 2), np.float32)
v = leer(f"{vid}.mp3")[:n]
voz[: len(v)] = v
voz *= db(-16 - sonoridad(voz)[0])

# Cuánto se está hablando: baja la música en 0,15 s y la devuelve en 0,6 s.
paso = 480
nivel = np.sqrt((voz[: n // paso * paso].mean(1).reshape(-1, paso) ** 2).mean(1))
habla = (nivel > db(-38)).astype(float)
env = np.zeros_like(habla)
e = 0.0
for i, h in enumerate(habla):
    e += (h - e) * (1 - np.exp(-0.01 / (0.15 if h > e else 0.6)))
    env[i] = e
env = np.interp(np.arange(n), np.arange(len(env)) * paso, env)

mus = leer(f"musica-{MUSICA[vid]}.mp3")[:n]
mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
mus *= db(-21 - sonoridad(mus)[0])
mus *= (db(-8) + (1 - db(-8)) * (1 - env))[:, None]
t = np.arange(n) / HZ
mus *= (np.clip(t / 0.4, 0, 1) * np.clip((info["total"] - t) / 1.6, 0, 1))[:, None]

fx = np.zeros_like(voz)
cache = {k: leer(f"fx-{k}.mp3") for k in EFECTO_DB}
ultimo = {}
for ev in sorted(info["efectos"], key=lambda x: x["t"]):
    # Dos toques casi juntos suenan a error: queda el primero.
    if ev["nombre"] == "toque" and ev["t"] - ultimo.get("toque", -1) < 0.07:
        continue
    ultimo[ev["nombre"]] = ev["t"]
    s = cache[ev["nombre"]]
    a = max(0, int(ev["t"] * HZ))
    z = min(n, a + len(s))
    if z > a:
        fx[a:z] += s[: z - a] * db(EFECTO_DB[ev["nombre"]]) * ev["vol"]

mez = voz + mus + fx
mez *= db(-14.5 - sonoridad(mez)[0])
# Limitador suave por encima de -4 dB para no pasar de -2 dB.
u, m = db(-4), db(-2.2)
a = np.abs(mez)
mez = np.where(a > u, np.sign(mez) * (u + (m - u) * np.tanh((a - u) / (m - u))), mez)
i, p = sonoridad(mez)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(HZ), "-ac", "2", "-i", "-", "-c:a", "aac", "-b:a", "192k", salida],
               input=mez.astype(np.float32).tobytes(), check=True)
print(f"{vid}: {i:.1f} LUFS, pico {p:.1f} dBFS, {len(info['efectos'])} efectos")
