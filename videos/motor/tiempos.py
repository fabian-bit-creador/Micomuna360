"""Une el guion con los tiempos por palabra de la locución.

Entrada: guiones/guiones.json y audio/<id>.palabras.json (lista de
{text,start,end} de ElevenLabs Scribe, alineada con el texto locutado).
Salida: motor/tiempos.json, con cada segmento, sus palabras en pantalla y el
segundo en que se dicen. Falla si el guion y la locución no calzan.
"""
import json, re, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
guion = json.loads((raiz / "guiones/guiones.json").read_text())
norma = lambda t: re.sub(r"[^\wáéíóúñü,%]", "", t.lower()).strip(",")
salida = {}
for v in guion["videos"]:
    ruta = raiz / f"audio/{v['id']}.palabras.json"
    if not ruta.exists(): print("falta", ruta.name); continue
    palabras = [w for w in json.loads(ruta.read_text()) if w.get("type", "word") == "word" and not w["text"].startswith("[")]
    i, segs = 0, []
    for sid, texto in v["segmentos"]:
        texto = re.sub(r"\[[^\]]*\]\s*", "", texto)
        fichas = []  # (lo que se ve, [lo que se dice])
        for m in re.finditer(r"\{([^|]*)\|([^}]*)\}(\S*)|(\S+)", texto):
            ver, decir = (m[1] + m[3], (m[2] + m[3]).split()) if m[1] is not None else (m[4], [m[4]])
            fichas.append((ver, decir))
        ws = []
        for ver, decir in fichas:
            tramo = palabras[i:i + len(decir)]
            assert [norma(w["text"]) for w in tramo] == [norma(d) for d in decir], (v["id"], sid, ver, [w["text"] for w in tramo])
            i += len(decir)
            ws.append([ver, round(tramo[0]["start"], 2), round(tramo[-1]["end"], 2)])
        segs.append({"id": sid, "ini": ws[0][1], "fin": ws[-1][2], "palabras": ws})
    assert i == len(palabras), (v["id"], "sobran palabras", palabras[i:])
    salida[v["id"]] = segs
    print(v["id"], len(segs), "segmentos,", segs[-1]["fin"], "s")
(raiz / "motor/tiempos.json").write_text(json.dumps(salida, ensure_ascii=False))
