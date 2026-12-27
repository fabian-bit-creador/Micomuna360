"""Agrega silencio después de una palabra de la locución.

Sirve para dar tiempo de leer una lista en pantalla sin volver a grabar. El
corte va en el punto más callado entre esa palabra y la siguiente, y los
tiempos de audio/<id>.palabras.json se corren lo mismo.
Uso: python3 pausas.py <id> <grabación.mp3> <palabras.json> "palabra=segundos" ...
"""
import json, pathlib, subprocess, sys
import numpy as np
HZ = 44100
vid, origen, tiempos, *pausas = sys.argv[1:]
audio = pathlib.Path(__file__).resolve().parent.parent / "audio"
ps = json.loads(pathlib.Path(tiempos).read_text())
ps = ps if isinstance(ps, list) else ps["words"]
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", origen, "-ac", "1", "-ar", str(HZ), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
cortes = []
for p in pausas:
    palabra, seg = p.rsplit("=", 1)
    i = [k for k, w in enumerate(ps) if w["text"] == palabra]
    assert len(i) == 1, (palabra, "aparece", len(i), "veces")
    a, b = ps[i[0]]["end"] - 0.25, ps[i[0] + 1]["start"] + 0.05
    v = int(0.04 * HZ)
    zona = x[int(a * HZ) : int(b * HZ)] ** 2
    media = np.convolve(zona, np.ones(v) / v, "valid")
    c = a + (int(media.argmin()) + v / 2) / HZ
    cortes.append((c, float(seg), i[0]))
    print(f"{palabra} corte en {c:.2f} s, nivel {10 * np.log10(media.min() + 1e-12):.0f} dB, +{seg} s")
cortes.sort()
trozos, ini, borde = [], 0, int(0.008 * HZ)
for c, seg, _ in cortes:
    t = x[ini : int(c * HZ)].copy()
    t[-borde:] *= np.linspace(1, 0, borde)
    trozos += [t, np.zeros(int(seg * HZ), np.float32)]
    ini = int(c * HZ)
trozos.append(x[ini:])
suma = lambda k: sum(s for _, s, i in cortes if k > i)
nuevas = [{**w, "start": round(w["start"] + suma(k), 3), "end": round(w["end"] + suma(k), 3)} for k, w in enumerate(ps)]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(HZ), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "128k", str(audio / f"{vid}.mp3")], input=np.concatenate(trozos).tobytes(), check=True)
(audio / f"{vid}.palabras.json").write_text(json.dumps(nuevas, ensure_ascii=False))
print(vid, round(sum(map(len, trozos)) / HZ, 1), "s")
