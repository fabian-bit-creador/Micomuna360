/* Render de un video: cuadros en paralelo → ffmpeg → mezcla de audio → MP4 y SRT.
   Uso: node render.cjs <video> [v|h] [audio]   («audio» rehace solo la mezcla) */
const { chromium } = require("playwright");
const { spawn, execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const [, , id, f = "v", solo] = process.argv;
const FPS = 30;
const PARTES = 4;
const [w, h] = f === "h" ? [1920, 1080] : [1080, 1920];
const tmp = path.join(__dirname, "salida", `${id}-${f}`);
const entrega = path.join(__dirname, "..", "entrega");
fs.mkdirSync(tmp, { recursive: true });
fs.mkdirSync(entrega, { recursive: true });
const hms = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace(".", ",");

(async () => {
  const ini = Date.now();
  const b = await chromium.launch(require("./navegador.cjs"));
  let info;
  const parte = async (k) => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on("pageerror", (e) => { throw e; });
    await p.goto("file://" + path.join(__dirname, `escena.html?v=${id}&f=${f}`));
    await p.evaluate(() => document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode()))));
    if (!(await p.evaluate(() => document.fonts.check("800 40px Archivo") && document.fonts.check("500 40px 'Public Sans'")))) throw new Error("Faltan las fuentes");
    info ??= await p.evaluate(() => INFO);
    const n = Math.round(info.total * FPS), a = Math.round((n * k) / PARTES), z = Math.round((n * (k + 1)) / PARTES);
    const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-g", "60", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-threads", "1", path.join(tmp, `p${k}.mp4`)], { stdio: ["pipe", "inherit", "inherit"] });
    const listo = new Promise((ok, mal) => ff.on("close", (c) => (c ? mal(new Error("ffmpeg " + c)) : ok())));
    const cdp = await p.context().newCDPSession(p);
    for (let i = a; i < z; i++) {
      await p.evaluate((t) => ir(t), i / FPS);
      const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 94, optimizeForSpeed: true });
      if (!ff.stdin.write(Buffer.from(data, "base64"))) await new Promise((r) => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    await listo;
    await p.close();
  };
  if (solo === "audio") info = JSON.parse(fs.readFileSync(path.join(tmp, "info.json")));
  else await Promise.all([0, 1, 2, 3].map(parte));
  await b.close();
  fs.writeFileSync(path.join(tmp, "info.json"), JSON.stringify(info));
  fs.writeFileSync(path.join(tmp, "partes.txt"), [0, 1, 2, 3].map((k) => `file 'p${k}.mp4'`).join("\n"));
  execFileSync("python3", [path.join(__dirname, "mezcla.py"), id, path.join(tmp, "info.json"), path.join(tmp, "audio.m4a")], { stdio: "inherit" });
  const nombre = `${id}${f === "h" ? "-horizontal" : ""}`;
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(tmp, "partes.txt"), "-i", path.join(tmp, "audio.m4a"), "-map", "0:v", "-map", "1:a", "-c", "copy", "-movflags", "+faststart", path.join(entrega, nombre + ".mp4")]);
  fs.writeFileSync(path.join(entrega, id + ".srt"), info.trozos.map(([a, z, x], i) => `${i + 1}\n${hms(a)} --> ${hms(Math.min(z + 0.3, info.trozos[i + 1]?.[0] ?? 1e9))}\n${x}\n`).join("\n"));
  console.log(nombre, info.total.toFixed(1) + " s", (fs.statSync(path.join(entrega, nombre + ".mp4")).size / 1e6).toFixed(1) + " MB", "render", ((Date.now() - ini) / 1000).toFixed(0) + " s");
})().catch((e) => { console.error("FALLÓ", id, e); process.exit(1); });
