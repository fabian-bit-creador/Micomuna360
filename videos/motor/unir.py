"""Une las partes de una locución grabada por separado.

Los videos 7 y 8 tienen un tramo con fecha de vencimiento. Ese tramo se graba
aparte: audio/partes/<id>.1.mp3, .2.mp3, .3.mp3, cada una con su
.palabras.json. Para cambiarlo se reemplaza solo esa parte y se vuelve a unir.
Salida: audio/<id>.mp3 y audio/<id>.palabras.json.
Uso: python3 unir.py [id ...]
"""
import json, pathlib, subprocess, sys
audio = pathlib.Path(__file__).resolve().parent.parent / "audio"
PAUSA = 0.45  # segundos entre partes
ids = sys.argv[1:] or sorted({p.name.split(".")[0] for p in (audio / "partes").glob("*.mp3")})
for v in ids:
    partes = sorted((audio / "partes").glob(f"{v}.*.mp3"))
    todas, inicio, entradas, filtros = [], 0.0, [], []
    for n, p in enumerate(partes):
        ps = json.loads(p.with_name(p.name.replace(".mp3", ".palabras.json")).read_text())
        largo = max(w["end"] for w in ps) + PAUSA
        todas += [{**w, "start": round(w["start"] + inicio, 3), "end": round(w["end"] + inicio, 3)} for w in ps]
        entradas += ["-i", str(p)]
        filtros.append(f"[{n}:a]apad,atrim=0:{largo:.3f},asetpts=PTS-STARTPTS[p{n}]")
        inicio += largo
    filtros.append("".join(f"[p{n}]" for n in range(len(partes))) + f"concat=n={len(partes)}:v=0:a=1[s]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *entradas, "-filter_complex", ";".join(filtros), "-map", "[s]",
                    "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "128k", str(audio / f"{v}.mp3")], check=True)
    (audio / f"{v}.palabras.json").write_text(json.dumps(todas, ensure_ascii=False))
    print(v, len(partes), "partes,", round(inicio, 1), "s")
