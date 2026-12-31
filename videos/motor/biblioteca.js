/* Biblioteca de los videos. Todo se dibuja en función del tiempo t (segundos):
   ir(t) deja el lienzo exactamente como se ve en ese instante, así el render
   puede sacar los cuadros en cualquier orden y en paralelo. */
const q = new URLSearchParams(location.search);
const D = window.DATOS;
const ID = q.get("v") || "01-presentacion";
const HORIZ = q.get("f") === "h";
if (HORIZ) document.documentElement.classList.add("h");
const VIDEO = D.guion.videos.find((v) => v.id === ID);
const SEG = D.tiempos[ID];
const COLA = 2.6; // segundos de cierre después de la última palabra
const TOTAL = SEG.at(-1).fin + COLA;
const EFECTOS = [];
const tl = gsap.timeline({ paused: true });
const pintores = [];
const escenas = [];
const $ = (s, r = document) => r.querySelector(s);

/* ── Utilidades ─────────────────────────────────────────────── */
const limpia = (w) => w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9%]/g, "");
const limpiaFin = (w) => w.replace(/[«».,;:?!¿¡…]/g, "");
const cada = (f) => pintores.push(f);
const sujeta = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x) => 1 - Math.pow(1 - sujeta(x), 3);
const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const fx = (nombre, t, vol = 1) => EFECTOS.push({ nombre, t: +t.toFixed(3), vol });
function pon(padre, html, estilo) {
  const d = document.createElement("div");
  d.innerHTML = html.trim();
  const el = d.childElementCount === 1 ? d.firstElementChild : d;
  if (estilo) el.style.cssText += ";" + estilo;
  padre.appendChild(el);
  return el;
}
const ic = (n, t = 48, sw = 2) => {
  if (!D.iconos[n]) throw new Error("Falta el ícono " + n);
  return `<svg class="ic" width="${t}" height="${t}" viewBox="0 0 24 24" stroke-width="${sw}">${D.iconos[n]}</svg>`;
};
const icp = (n, t = 120, fondo = "") => `<div class="icp" style="width:${t}px;height:${t}px;${fondo ? "background:" + fondo : ""}">${ic(n, t * 0.52)}</div>`;

/* ── Marca ──────────────────────────────────────────────────── */
const ANILLO = `<g class="anillo"><path d="M6.4 27.5A26 26 0 0 1 29.7 6.1" stroke="#1e8e89"/><path d="M34.3 6.1A26 26 0 0 1 57.6 27.5" stroke="#67b7d1"/><path d="M56.4 40.9A26 26 0 0 1 7.6 40.9" stroke="#c95b5b"/><g stroke="none"><circle cx="6" cy="32" r="4.5" fill="#1e8e89"/><circle cx="58" cy="32" r="4.5" fill="#67b7d1"/><circle cx="32" cy="58" r="4.5" fill="#c95b5b"/></g></g>`;
const PIN = (color = "#17375e", ojo = "#f7f7f2") => `<g class="pin"><path d="M32 14c-7.7 0-14 6-14 13.4 0 9.8 14 21.6 14 21.6s14-11.8 14-21.6C46 20 39.7 14 32 14z" fill="${color}"/><circle cx="32" cy="27.5" r="5" fill="${ojo}"/></g>`;
const isotipo = (t, fondo = "#f7f7f2") => `<svg class="iso" width="${t}" height="${t}" viewBox="-4 -4 72 72" style="overflow:visible;display:block">${fondo ? `<circle cx="32" cy="32" r="36" fill="${fondo}"/>` : ""}<g fill="none" stroke-width="5" stroke-linecap="round">${ANILLO}</g>${PIN()}</svg>`;
const pinSuelto = (t, color = "#17375e", ojo = "#f7f7f2") => `<svg width="${t * 0.8}" height="${t}" viewBox="18 14 28 35" style="display:block;overflow:visible">${PIN(color, ojo)}</svg>`;
/* Entrada de la marca: el anillo da una vuelta y el pin cae en su lugar. */
function animaIsotipo(el, t) {
  tl.fromTo($(".anillo", el), { rotation: -360, svgOrigin: "32 32" }, { rotation: 0, duration: 1.3, ease: "power2.out" }, t);
  tl.fromTo($(".pin", el), { y: -34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "bounce.out" }, t + 0.45);
}

/* ── Movimiento ─────────────────────────────────────────────── */
const DESDE = { abajo: { y: 70 }, arriba: { y: -70 }, izq: { x: -110 }, der: { x: 110 }, nada: {} };
function entra(el, t, de = "abajo", d = 0.5) {
  tl.fromTo(el, { ...DESDE[de], opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: d, ease: "back.out(1.5)" }, t);
  return el;
}
function pop(el, t, sonido = 0.7) {
  tl.fromTo(el, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: "back.out(2.2)" }, t);
  if (sonido) fx("toque", t, sonido);
  return el;
}
const sale = (el, t, d = 0.3, a = {}) => tl.to(el, { opacity: 0, duration: d, ease: "power2.in", ...a }, t);
const mueve = (el, t, a, d = 0.7) => tl.to(el, { duration: d, ease: "power3.inOut", ...a }, t);
function traza(el, t, d = 1.2, ease = "power2.inOut") {
  for (const p of el.matches("path,line,polyline,circle") ? [el] : el.querySelectorAll("path,line,polyline")) {
    p.setAttribute("pathLength", 1000);
    p.style.strokeDasharray = "1000 1000";
    tl.fromTo(p, { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: d, ease }, t);
  }
  return el;
}
/* Flota: va en un envoltorio propio para no pelear con las entradas. */
function flota(el, amp = 8, periodo = 3.2, fase = 0) {
  cada((t) => { el.style.translate = `0 ${(Math.sin((t / periodo + fase) * Math.PI * 2) * amp).toFixed(2)}px`; });
  return el;
}
/* La cifra va completa desde que aparece y solo da un salto al entrar. Un
   contador mostraría números falsos a quien pausa o saca una captura. */
function cuenta(el, t, valor, { f = miles } = {}) {
  el.textContent = f(valor);
  const eje = getComputedStyle(el).textAlign === "center" ? "50% 60%" : "0 60%";
  tl.fromTo(el, { scale: 0.84, transformOrigin: eje }, { scale: 1, duration: 0.4, ease: "back.out(2.4)" }, t);
  return el;
}
function tacha(padre, t, estilo, color = "var(--terra)") {
  const el = pon(padre, `<div class="abs" style="height:12px;border-radius:6px;background:${color};transform-origin:0 50%"></div>`, estilo);
  tl.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power3.out" }, t);
  return el;
}

/* ── Escenas ────────────────────────────────────────────────── */
function escena(id, { fondo = "papel", nota = "", paso = "sube", entra: ent } = {}, armar) {
  const i = SEG.findIndex((s) => s.id === id);
  if (i !== escenas.length) throw new Error(`La escena ${id} no va en orden`);
  const s = SEG[i];
  const caja = pon($("#escenas"), `<div class="escena ${fondo}"><div class="esc"></div></div>`);
  /* El corte va en la pausa entre frases. */
  const t0 = ent ? s.ini - ent : i ? Math.max(SEG[i - 1].fin - 0.05, (SEG[i - 1].fin + s.ini) / 2 - 0.25, s.ini - 0.75) : 0; // tras un silencio largo, la escena anterior se queda en pantalla
  const o = {
    id, caja, t0, el: $(".esc", caja), ini: s.ini, fin: s.fin, nota,
    /* Momento en que se dice la n-ésima palabra que empieza con «w». */
    t(w, n = 1) {
      const k = limpia(w);
      let v = 0;
      for (const p of s.palabras) if (limpia(p[0]).startsWith(k) && ++v === n) return p[1];
      throw new Error(`«${w}» (${n}) no está en ${ID}/${id}`);
    },
    pon(html, estilo) { return pon(this.el, html, estilo); },
  };
  escenas.push(o);
  if (i) {
    const v = { sube: ["inset(100% 0 0 0)", { left: 0, right: 0, top: 0, height: 12 }, "y"], lado: ["inset(0 0 0 100%)", { top: 0, bottom: 0, left: 0, width: 12 }, "x"] }[paso];
    tl.set(caja, { visibility: "visible" }, t0);
    tl.fromTo(caja, { clipPath: v[0] }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power3.inOut" }, t0);
    const canto = pon(caja, `<div class="canto"></div>`);
    Object.assign(canto.style, Object.fromEntries(Object.entries(v[1]).map(([k, x]) => [k, x + "px"])));
    const largo = v[2] === "y" ? (HORIZ ? 1080 : 1260) : (HORIZ ? 1180 : 1080);
    tl.fromTo(canto, { [v[2]]: largo }, { [v[2]]: -14, duration: 0.5, ease: "power3.inOut" }, t0);
    tl.set(escenas[i - 1].caja, { visibility: "hidden" }, t0 + 0.52);
    fx("pase", t0 - 0.12, 0.5);
  } else tl.set(caja, { visibility: "visible" }, 0);
  armar(o);
}

/* ── Teléfono con páginas reales del sitio ──────────────────── */
function telefono(s, { y = 262, t = s.t0 + 0.15, e = 2.25, sinEntrada = false } = {}) {
  const w = 390 * e;
  const marco = s.pon(`<div class="tel" style="left:${540 - w / 2 - 18}px;top:${y}px;width:${w + 36}px"><div class="pant" style="height:${844 * e}px"><img class="cab" src="salida/trozos/cabecera.png"></div></div>`);
  const pant = $(".pant", marco);
  if (!sinEntrada) tl.fromTo(marco, { y: 1150 }, { y: 0, duration: 0.75, ease: "power3.out" }, t);
  const tel = { el: marco, pant, actual: null };
  /* Una página: solo los trozos entre `desde` y `hasta` (px del sitio). */
  tel.pagina = (cap, desde, hasta, { en = null, de = "der" } = {}) => {
    const pag = pon(pant, `<div class="pag"></div>`);
    let h = "";
    for (let i = Math.floor(desde / 500); i * 500 < hasta; i++) h += `<img src="salida/trozos/${cap}-${String(i).padStart(2, "0")}.png" style="top:${(i * 500 - desde) * e}px">`;
    pag.innerHTML = h;
    const p = {
      el: pag,
      px: (x, yy) => [x * e, (yy - desde) * e],
      va: (yy) => -(yy - 80 - desde) * e,
      /* Deja el alto `yy` de la página justo bajo la cabecera. */
      ve(yy, tt, d = 0.8) { tl.to(pag, { y: p.va(yy), duration: d, ease: "power2.inOut" }, tt); return p; },
      en(yy) { gsap.set(pag, { y: p.va(yy) }); return p; },
      toca(x, yy, tt) {
        const [a, b] = p.px(x, yy);
        const c = pon(pag, `<div class="toque" style="left:${a}px;top:${b}px"></div>`);
        tl.fromTo(c, { scale: 1.7, opacity: 0 }, { scale: 0.8, opacity: 1, duration: 0.2, ease: "power2.in" }, tt - 0.18);
        tl.to(c, { scale: 1.7, opacity: 0, duration: 0.45, ease: "power2.out" }, tt + 0.08);
        fx("toque", tt, 1);
        return p;
      },
      marca(x, yy, ww, hh, tt, fin) {
        const [a, b] = p.px(x, yy);
        const c = pon(pag, `<div class="marca" style="left:${a}px;top:${b}px;width:${ww * e}px;height:${hh * e}px"></div>`);
        tl.fromTo(c, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, tt);
        if (fin) sale(c, fin, 0.25);
        return p;
      },
    };
    /* Cambia un trozo por el mismo trozo de otra captura (una casilla que se
       marca). Va con el borde del trozo exacto. */
    p.parche = (cap2, x, yy, ww, hh, tt) => {
      const [a, b] = p.px(x, yy);
      const c = pon(pag, `<div class="parche" style="left:${a}px;top:${b}px;width:${ww * e}px;height:${hh * e}px"></div>`);
      for (let i = Math.floor(yy / 500); i * 500 < yy + hh; i++) pon(c, `<img src="salida/trozos/${cap2}-${String(i).padStart(2, "0")}.png" style="left:${-x * e}px;top:${(i * 500 - yy) * e}px;width:${390 * e}px">`);
      tl.fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.12 }, tt);
      return p;
    };
    if (en != null) {
      gsap.set(pag, { xPercent: de === "der" ? 100 : -100 });
      tl.fromTo(pag, { xPercent: de === "der" ? 100 : -100 }, { xPercent: 0, duration: 0.45, ease: "power3.out", immediateRender: true }, en);
      if (tel.actual) tl.to(tel.actual.el, { xPercent: de === "der" ? -35 : 35, duration: 0.45, ease: "power3.out" }, en);
    }
    tel.actual = p;
    return p;
  };
  return tel;
}

/* ── Mapa: contorno oficial, sectores y lugares ─────────────── */
const COLOR = { municipal: "#2a78d6", salud: "#1baf7a", deporte: "#eb6834", seguridad: "#4a3aa7", ferias: "#c2398a", colegios: "#7a5a00", jardines: "#7a5a00", comercio: "#8a2849", paraderos: "#17375e", verdes: "#008300" };
const NOMBRE = { municipal: "Municipalidad", salud: "Salud", deporte: "Deporte", seguridad: "Seguridad", ferias: "Ferias", colegios: "Colegios", jardines: "Jardines", comercio: "Comercio" };
function mapa(padre, { alto = 1080, x = 540, y = 280, relleno = "#fff", linea = "var(--marino)", sector = "var(--borde)", grosor = 7 } = {}) {
  const C = D.contorno;
  const k = alto / C.height;
  const el = pon(padre, `<svg class="abs" width="${C.width * k}" height="${alto}" viewBox="0 0 ${C.width} ${C.height}" style="left:${x - (C.width * k) / 2}px;top:${y}px;overflow:visible">
    <path class="rell" d="${C.boundary}" fill="${relleno}"/>
    <g class="sect" fill="none" stroke="${sector}" stroke-width="${3 / k * 0.8}">${C.sectors.map((s) => `<path d="${s.d}"/>`).join("")}</g>
    <path class="borde" d="${C.boundary}" fill="none" stroke="${linea}" stroke-width="${grosor}" stroke-linejoin="round"/>
    <g class="ptos"></g></svg>`);
  const g = $(".ptos", el);
  const m = {
    el, k, g,
    dibuja(t, d = 1.4) {
      traza($(".borde", el), t, d);
      tl.fromTo($(".rell", el), { opacity: 0 }, { opacity: 1, duration: 0.6 }, t + d * 0.5);
      tl.fromTo($(".sect", el), { opacity: 0 }, { opacity: 1, duration: 0.6 }, t + d * 0.6);
      return m;
    },
    /* Puntos de una categoría, que aparecen de norte a sur. */
    puntos(filtro, t, d = 0.8, r = 15) {
      const ps = D.puntos.filter(typeof filtro === "string" ? (p) => p.c === filtro : filtro).sort((a, b) => a.p[1] - b.p[1]);
      ps.forEach((p, i) => {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        Object.entries({ cx: p.p[0], cy: p.p[1], r, fill: COLOR[p.c], stroke: "#fff", "stroke-width": 5 }).forEach(([a, b]) => c.setAttribute(a, b));
        g.appendChild(c);
        p.nodo = c;
        tl.fromTo(c, { scale: 0, svgOrigin: p.p.join(" ") }, { scale: 1, duration: 0.35, ease: "back.out(3)" }, t + (i / ps.length) * d);
      });
      return ps;
    },
  };
  return m;
}

/* ── La comuna dibujada con sus calles ──────────────────────── */
/* Los mismos trazos de /historia. Los barrios van de norte a sur para que el
   dibujo se arme como una página que se lee. */
const inicioDe = (d) => d.match(/M(-?\d+) (-?\d+)/).slice(1).map(Number);
function calles(padre, { alto = 1080, x = 540, y = 280, color = "#f7f7f2", ejes = "#8fa9c4", borde = "#67b7d1", grosor = 3.4 } = {}) {
  const C = D.calles, k = alto / C.alto;
  const barrios = C.barrios.map((b) => ({ ...b, p: inicioDe(b.d) })).sort((a, b) => a.p[1] - b.p[1]);
  const el = pon(padre, `<svg class="abs" width="${C.ancho * k}" height="${alto}" viewBox="0 0 ${C.ancho} ${C.alto}" style="left:${x - (C.ancho * k) / 2}px;top:${y}px;overflow:visible" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path class="borde" d="${C.borde}Z" stroke="${borde}" stroke-width="${grosor * 1.6}"/>
    <path class="ejes" d="${C.ejes}" stroke="${ejes}" stroke-width="${grosor * 1.2}"/>
    <g stroke-width="${grosor}">${barrios.map((b, i) => `<path class="barrio" data-i="${i}" d="${b.d}" stroke="${color}"/>`).join("")}</g></svg>`);
  const nodos = [...el.querySelectorAll(".barrio")];
  barrios.forEach((b, i) => { b.nodo = nodos[i]; });
  const m = {
    el, k, barrios,
    dibuja(t, d = 3) {
      traza($(".borde", el), t, d * 0.5);
      traza($(".ejes", el), t + d * 0.1, d * 0.6);
      nodos.forEach((n, i) => traza(n, t + d * 0.15 + (i / nodos.length) * d * 0.6, d * 0.25, "none"));
      return m;
    },
    /* Barrios que cumplen: se encienden en amarillo; el resto se atenúa. */
    enciende(filtro, t, { d = 0.9, tono = "#f2bd27", resto = 0.28, ancho = grosor * 1.5 } = {}) {
      const si = nodos.filter((n) => filtro(barrios[+n.dataset.i]));
      nodos.filter((n) => !si.includes(n)).forEach((n) => tl.to(n, { opacity: resto, duration: 0.4 }, t));
      si.forEach((n, i) => tl.fromTo(n, { stroke: color, strokeWidth: grosor }, { stroke: tono, strokeWidth: ancho, opacity: 1, duration: 0.3, immediateRender: false }, t + (i / si.length) * d));
      return si.length;
    },
  };
  return m;
}

/* ── Foto real con crédito ──────────────────────────────────── */
function foto(padre, archivo, { t, d = 6, estilo = "inset:0", de = 1.02, a = 1.16, x = 0, dx = 0, credito = "Foto: Alexisaherven · CC BY 4.0" }) {
  const f = pon(padre, `<div class="foto" style="${estilo}"><img src="../../public/images/la-pintana/${archivo}.webp"></div>`);
  tl.fromTo($("img", f), { scale: de, xPercent: x - 50, yPercent: -50 }, { scale: a, xPercent: x + dx - 50, yPercent: -50, duration: d, ease: "none" }, t);
  if (credito) pon(f, `<div class="credito">${credito}</div>`);
  return f;
}

/* ── Encabezados ────────────────────────────────────────────── */
function paso(s, n, texto, t) {
  const el = s.pon(`<div class="paso"><div class="icp n">${n}</div><div class="h2" style="font-size:80px">${texto}</div></div>`);
  entra(el, t ?? s.t0 + 0.2, "izq");
  fx("toque", (t ?? s.t0 + 0.2) + 0.1, 0.9);
  return el;
}
function titulo(s, html, t, estilo = "") {
  return entra(s.pon(`<div class="abs h1" style="left:90px;right:70px;top:258px;color:var(--marino);${estilo}">${html}</div>`), t);
}
/* Teléfono con encabezado: palabra grande arriba y el sitio debajo. */
function fichaTel(s, palabra, icono, fondoIc, paginas, tam = 112) {
  const t = s.pon(`<div class="abs fila" style="left:90px;top:236px;gap:28px;color:var(--marino)">${icp(icono, 128, fondoIc)}<div class="h1" style="font-size:${tam}px">${palabra}</div></div>`);
  entra(t, s.t0 + 0.2, "izq");
  const tel = telefono(s, { y: 402 });
  paginas(tel);
  return tel;
}

/* Una persona le pasa el dato a sus vecinos. */
function compartir(s, t, fin, texto) {
  const g = s.pon(`<div class="abs" style="inset:0"></div>`);
  tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: 0.25 }, t);
  entra(pon(g, `<div class="abs h1 c" style="left:0;right:0;top:270px;font-size:100px">${texto}</div>`), t);
  const cx = 540, cy = 900;
  const lin = pon(g, `<svg class="abs" width="1080" height="1400" style="left:0;top:0"></svg>`);
  const yo = pon(g, `<div class="abs" style="left:${cx - 105}px;top:${cy - 105}px;width:210px;height:210px;border-radius:50%;background:var(--senal);color:var(--marino);display:grid;place-items:center;z-index:2">${ic("user-round", 130, 2)}</div>`);
  pop(yo, t + 0.1, 0.8);
  const n = 7;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * 330, y = cy + Math.sin(a) * 330;
    const tk = t + 0.55 + k * 0.17;
    const l = pon(lin, `<svg><line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#f2bd27" stroke-width="7"/></svg>`);
    traza(l, tk, 0.3);
    const v = pon(g, `<div class="abs" style="left:${x - 74}px;top:${y - 74}px;width:148px;height:148px;border-radius:50%;background:#2b5688;color:#fff;display:grid;place-items:center">${ic(["house", "user-round", "baby", "user-round", "accessibility", "user-round", "graduation-cap"][k], 84, 2)}</div>`);
    tl.fromTo(v, { scale: 0.7, backgroundColor: "#24507f" }, { scale: 1, backgroundColor: "#1e8e89", duration: 0.35, ease: "back.out(2.5)" }, tk + 0.25);
    if (k % 2 === 0) fx("toque", tk + 0.25, 0.6);
  }
  sale(g, fin, 0.3);
}

/* ── Cierre común ───────────────────────────────────────────── */
function cierre(s, { t, frase, url = "micomuna360.cl" }) {
  const c = s.pon(`<div class="abs c" style="left:0;right:0;top:330px;color:var(--marfil)"></div>`);
  const iso = pon(c, `<div style="width:360px;margin:0 auto">${isotipo(360)}</div>`);
  tl.fromTo(iso, { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(1.6)" }, t);
  animaIsotipo(iso, t + 0.1);
  const n = pon(c, `<div class="h1" style="margin-top:44px;font-size:118px">MiComuna<span style="color:var(--senal)">360</span></div>`);
  entra(n, t + 0.55);
  const f = pon(c, `<div class="h3" style="margin-top:20px;font-weight:600">${frase}</div>`);
  entra(f, t + 0.8);
  const u = pon(c, `<div style="display:inline-flex;align-items:center;gap:20px;margin-top:60px;background:var(--marfil);color:var(--marino);border-radius:22px;padding:28px 44px;font:750 64px/1 Archivo;font-stretch:92%">${ic("globe", 60)}<span style="white-space:nowrap">${url}</span></div>`);
  entra(u, t + 1.05);
  const g = pon(c, `<div class="txt" style="margin-top:34px;color:#c3d2e0;font-size:34px">Sitio ciudadano independiente · gratis y sin cuenta</div>`);
  entra(g, t + 1.35);
  fx("marca", t + 0.2, 0.9);
  return c;
}

/* ── Subtítulos, avance y pie ───────────────────────────────── */
const TROZOS = [];
function armarSubtitulos() {
  const cont = $("#subtitulos");
  const MAX = 38;
  /* Frases completas primero; las largas se parten donde menos moleste: tras
     una coma, nunca dejando colgado un artículo o una preposición. */
  const CUELGA = /^(a|al|de|del|la|las|el|los|un|una|y|e|o|que|en|con|por|para|se|tu|te|su|sus|no|si|lo|le|es|está|hay|más|cada|mi|muy|sin|desde|entre|como|ni|qué|cuánta|cuántos)$/i;
  for (const s of SEG) {
    const frases = [[]];
    s.palabras.forEach((p, i) => {
      frases.at(-1).push(p);
      const sig = s.palabras[i + 1];
      if (sig && (/[.?!…:]»?$/.test(p[0]) || sig[1] - p[2] > 0.45)) frases.push([]);
    });
    /* Una frase de una o dos palabras se queda con la siguiente si va pegada. */
    for (let i = frases.length - 1; i > 0; i--) {
      const l = (f) => f.reduce((n, w) => n + w[0].length + 1, -1);
      if (l(frases[i - 1]) < 9 && l(frases[i - 1]) + l(frases[i]) < MAX && frases[i][0][1] - frases[i - 1].at(-1)[2] < 0.3) frases.splice(i - 1, 2, frases[i - 1].concat(frases[i]));
    }
    for (const f of frases) {
      const n = f.length;
      const largo = (i, j) => f.slice(i, j).reduce((x, w) => x + w[0].length + 1, -1);
      const total = largo(0, n);
      const meta = total / Math.ceil(total / MAX);
      const mejor = [0], prev = [0];
      for (let j = 1; j <= n; j++) {
        mejor[j] = Infinity;
        for (let i = 0; i < j; i++) {
          const l = largo(i, j);
          if (l > MAX + 4 && j - i > 1) continue;
          const c = mejor[i] + 12 + ((l - meta) / 5) ** 2 + (j < n ? (CUELGA.test(limpiaFin(f[j - 1][0])) ? 60 : 0) - (/[,;]$/.test(f[j - 1][0]) ? 22 : 0) : 0) + (l < 9 ? 25 : 0);
          if (c < mejor[j]) { mejor[j] = c; prev[j] = i; }
        }
      }
      const cortes = [];
      for (let j = n; j > 0; j = prev[j]) cortes.unshift(f.slice(prev[j], j));
      TROZOS.push(...cortes);
    }
  }
  const divs = TROZOS.map((t) => pon(cont, `<div class="sub"><div>${t.map((w) => `<span>${w[0]}</span>`).join("<wbr>")}</div></div>`));
  const ini = TROZOS.map((t) => t[0][1] - 0.06);
  const fin = TROZOS.map((t, i) => Math.min(t.at(-1)[2] + 0.55, ini[i + 1] ?? 1e9));
  cada((t) => divs.forEach((d, i) => {
    const v = t >= ini[i] && t < fin[i];
    d.style.display = v ? "flex" : "none";
    if (!v) return;
    let k = 0;
    TROZOS[i].forEach((w, j) => { if (t >= w[1] - 0.04) k = j; });
    [...d.firstElementChild.querySelectorAll("span")].forEach((sp, j) => { sp.className = j === k ? "on" : j > k ? "fu" : ""; });
  }));
}
function arrancar() {
  if (escenas.length !== SEG.length) throw new Error(`Faltan escenas: ${SEG.slice(escenas.length).map((s) => s.id)}`);
  $("#cabecera").innerHTML = `<div id="avance">${SEG.map(() => "<i></i>").join("")}</div><div id="chapa">${ic(ICONO_VIDEO[VIDEO.id], 34)}<span>${VIDEO.tema}</span></div>`;
  $("#pie").innerHTML = `${isotipo(50)}<span>MiComuna<b>360</b></span><small>micomuna360.cl</small>`;
  const barras = [...document.querySelectorAll("#avance i")];
  cada((t) => barras.forEach((b, i) => {
    const a = escenas[i].t0, z = escenas[i + 1]?.t0 ?? TOTAL - 0.3;
    b.style.setProperty("--p", sujeta((t - a) / (z - a)).toFixed(4));
  }));
  escenas.forEach((s, i) => {
    if (!s.nota) return;
    const n = pon($("#nota"), `<div>${s.nota}</div>`);
    const z = escenas[i + 1]?.t0 ?? TOTAL;
    const a = (s.desde ?? s.t0) + 0.3;
    cada((t) => { n.style.opacity = t >= a && t < z ? sujeta((t - a) / 0.3) : 0; });
  });
  armarSubtitulos();
  /* Se recorre una vez para fijar los valores de partida, en orden. */
  tl.progress(1).progress(0);
  window.ir = (t) => { tl.time(t); for (const p of pintores) p(t); };
  window.ir(+(q.get("t") || 0));
  window.INFO = { id: ID, total: TOTAL, efectos: EFECTOS, trozos: TROZOS.map((t) => [t[0][1], t.at(-1)[2], t.map((w) => w[0]).join(" ")]) };
  if (q.get("ver")) { const a = performance.now(); (function f() { window.ir(((performance.now() - a) / 1000) % TOTAL); requestAnimationFrame(f); })(); }
}
const ICONO_VIDEO = { "01-presentacion": "map-pin", "02-resolver": "hand-heart", "03-mapa": "map", "04-indicadores": "chart-line", "05-balance": "gauge", "06-colegios": "graduation-cap", "07-cupo": "ticket", "08-despues": "milestone", "09-historia": "signpost", "10-ranking": "list-ordered" };
