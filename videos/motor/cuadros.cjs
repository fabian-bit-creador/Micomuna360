/* Hoja de cuadros para revisar: node cuadros.cjs <video> <v|h> <salida.png> [t1,t2,… | cada=2.5] */
const { chromium } = require("playwright");
const path = require("path");
const { execFileSync } = require("child_process");
const [, , id, f = "v", out = "hoja.png", ts = "cada=2.5"] = process.argv;
(async () => {
  const b = await chromium.launch(require("./navegador.cjs"));
  const [w, h] = f === "h" ? [1920, 1080] : [1080, 1920];
  const url = "file://" + path.join(__dirname, `escena.html?v=${id}&f=${f}`);
  const abre = async () => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on("pageerror", (e) => { console.error("ERROR", e.message); process.exitCode = 1; });
    await p.goto(url); await p.evaluate(() => document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => console.error("img", i.src))))));
    return p;
  };
  const ps = await Promise.all([0, 1, 2, 3].map(abre));
  const total = await ps[0].evaluate(() => INFO.total);
  const t = ts.startsWith("cada=") ? Array.from({ length: Math.ceil(total / +ts.slice(5)) }, (_, i) => +(i * +ts.slice(5) + 0.9).toFixed(2)).filter((x) => x < total) : ts.split(",").map(Number);
  const files = t.map((_, i) => `${out}.${String(i).padStart(3, "0")}.jpg`);
  await Promise.all(ps.map(async (p, k) => {
    for (let i = k; i < t.length; i += ps.length) { await p.evaluate((x) => ir(x), t[i]); await p.screenshot({ path: files[i], type: "jpeg", quality: 85 }); }
  }));
  await b.close();
  execFileSync("python3", ["-c", `
import sys,os
from PIL import Image,ImageDraw
out,ts,f=sys.argv[1],sys.argv[2].split(','),sys.argv[3]; fs=sys.argv[4:]
W,H=(300,533) if f=='v' else (560,315); n=8 if f=='v' else 4
S=Image.new('RGB',(n*(W+6),((len(fs)+n-1)//n)*(H+6)),'white')
for i,p in enumerate(fs):
    im=Image.open(p).resize((W,H),Image.LANCZOS); ImageDraw.Draw(im).text((4,2),ts[i],fill=(255,0,120)); S.paste(im,((i%n)*(W+6),(i//n)*(H+6))); os.remove(p)
S.save(out)`, out, t.join(","), f, ...files]);
  console.log(id, "total", total.toFixed(2), "cuadros", t.length);
})();
