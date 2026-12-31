/* 3 · Tu barrio, en el mapa */
escena("gancho", { fondo: "marino", nota: "Días según el registro municipal de ferias (dic. 2022).<br>Pueden cambiar en festivos: confirma en tu feria" }, (s) => {
  const dias = [["L", "lunes"], ["M", "martes"], ["M", "miercoles"], ["J", "jueves"], ["V", "viernes"], ["S", "sabado"], ["D", "domingo"]];
  const Y = 655, ALTO = 720, X = 540;
  const m = mapa(s.el, { alto: ALTO, x: X, y: Y, relleno: "#1d4371", linea: "#67b7d1", sector: "#2b5688", grosor: 5 });
  const t0 = s.t("martes") - 0.1, t1 = s.t("domingo") + 0.35;
  const luz = (k) => (k ? t0 + ((k - 1) / 5) * (t1 - t0) * 0.95 : 0);
  /* La pregunta está desde el primer cuadro. */
  const q = s.pon(`<div class="abs h1" style="left:80px;top:240px;font-size:92px;line-height:1.03;white-space:nowrap">¿Qué feria te queda<br>más cerca?</div>`);
  const fila = s.pon(`<div class="abs" style="left:80px;top:458px;width:920px;display:grid;grid-template-columns:repeat(7,1fr);gap:14px"></div>`);
  dias.forEach(([d, id], k) => {
    const n = D.puntos.filter((p) => p.c === "ferias" && p.dias.includes(id)).length;
    const c = pon(fila, `<div class="c" style="border-radius:20px;padding:16px 0 15px;background:${k ? "#24507f" : "transparent"};border:4px solid ${k ? "#24507f" : "#3b5d86"};color:#8fa9c4"><div class="h2" style="font-size:58px">${d}</div><div style="font:700 30px/1 'Public Sans';margin-top:10px">${n || "–"}</div></div>`);
    if (k) { tl.to(c, { backgroundColor: "#f2bd27", borderColor: "#f2bd27", color: "#17375e", duration: 0.2 }, luz(k)); fx("toque", luz(k), 0.6); }
  });
  s.pon(`<div class="abs txt" style="left:80px;top:608px;font-size:32px;color:#c3d2e0">Ferias que funcionan cada día</div>`);
  const ferias = D.puntos.filter((p) => p.c === "ferias");
  ferias.forEach((p) => {
    const k = Math.min(...p.dias.map((d) => dias.findIndex((x) => x[1] === d)));
    const z = document.createElementNS("http://www.w3.org/2000/svg", "path");
    z.setAttribute("d", p.d); z.setAttribute("fill", "#ff7ac0"); z.setAttribute("stroke", "#ff7ac0"); z.setAttribute("stroke-width", 9); z.setAttribute("stroke-linejoin", "round");
    m.g.appendChild(z);
    tl.fromTo(z, { opacity: 0 }, { opacity: 1, duration: 0.3 }, luz(k));
  });
  const q1 = s.t("sabes") - 0.1;
  const aqui = [455, 560], lejos = (p) => Math.hypot(p.p[0] - aqui[0], p.p[1] - aqui[1]);
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.innerHTML = [...ferias].sort((a, b) => lejos(a) - lejos(b)).slice(0, 4).map((p) => `<line x1="${aqui[0]}" y1="${aqui[1]}" x2="${p.p[0]}" y2="${p.p[1]}" stroke="#f2bd27" stroke-width="7"/>`).join("");
  m.g.appendChild(g);
  traza(g, q1 + 0.5, 0.6);
  const pin = s.pon(`<div class="abs" style="left:${X + (aqui[0] - 500) * m.k - 64}px;top:${Y + aqui[1] * m.k - 160}px">${pinSuelto(160, "#f2bd27", "#17375e")}</div>`);
  tl.fromTo(pin, { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "bounce.out" }, q1);
  fx("toque", q1 + 0.25, 1);
  tl.to(q, { color: "#f2bd27", scale: 1.03, transformOrigin: "0 50%", duration: 0.3, ease: "back.out(2)" }, s.t("cual") - 0.1);
});

/* Los cinco grupos suman los 180 lugares. «Servicios» junta cuatro categorías
   del mapa: cada una conserva su color. */
const GRUPOS = [
  { n: "Ferias y persas", i: "store", c: ["ferias"], w: "ferias" },
  { n: "Servicios", i: "landmark", c: ["deporte", "salud", "municipal", "seguridad"], w: "canchas", sub: "canchas, salud,<br>municipio y seguridad" },
  { n: "Colegios", i: "school", c: ["colegios"], w: "68" },
  { n: "Jardines", i: "baby", c: ["jardines"], w: "38" },
  { n: "Comercio", i: "shopping-bag", c: ["comercio"], w: "31" },
];
escena("mapa", { fondo: "papel", nota: "Lugares: Municipalidad de La Pintana (GeoPintana) y MINEDUC, 2025 y 2026" }, (s) => {
  const h = s.pon(`<div class="abs fila" style="left:90px;top:240px;gap:26px;color:var(--marino)"><div class="num" style="font-size:190px"></div><div class="h2">lugares<br>en el mapa</div></div>`);
  const u = s.t("180");
  const h0 = s.pon(`<div class="abs h1" style="left:90px;top:262px;font-size:110px;color:var(--marino)">Abre el mapa</div>`);
  entra(h0, s.t0 + 0.25);
  sale(h0, u - 0.5, 0.2);
  entra(h, u - 0.3);
  cuenta($(".num", h), u - 0.35, 180);
  const m = mapa(s.el, { alto: 920, x: 330, y: 450 });
  m.dibuja(s.t0 + 0.4, 1.6);
  /* Cada servicio aparece cuando se dice; municipio y seguridad, después. */
  const cuando = { deporte: s.t("canchas") - 0.1, salud: s.t("centros") - 0.1, municipal: s.t("salud") + 0.3, seguridad: s.t("salud") + 0.3 };
  let y = 690, suma = 0;
  GRUPOS.forEach((r) => {
    const t = s.t(r.w) - 0.1, muchos = !r.sub && r.i !== "store", alto = r.sub ? 186 : 96;
    const n = r.c.reduce((x, c) => x + m.puntos(c, cuando[c] ?? t, muchos ? 1 : 0.4, muchos ? 13 : 19).length, 0);
    suma += n;
    const e = s.pon(`<div class="abs" style="right:106px;width:412px;top:${y}px;height:${alto}px;padding:14px 24px 0 14px;border-radius:${r.sub ? 34 : 48}px;background:#fff;border:3px solid var(--borde);font:700 35px/1 'Public Sans';color:var(--tinta)"><div class="fila" style="gap:14px;height:62px"><span style="flex:none;width:62px;height:62px;border-radius:50%;background:${r.sub ? "var(--marino)" : COLOR[r.c[0]]};color:#fff;display:grid;place-items:center">${ic(r.i, 38, 2.2)}</span><span style="flex:1;white-space:nowrap">${r.n}</span><b style="font:800 46px/1 Archivo;font-stretch:90%">${n}</b></div>${r.sub ? `<div style="margin:10px 0 0 78px;font:500 28px/1.25 'Public Sans';color:var(--gris)">${r.sub}</div>` : ""}</div>`);
    entra(e, t, "der", 0.4);
    fx("toque", t, 0.7);
    y += alto + 12;
  });
  if (suma !== 180) throw new Error("La leyenda suma " + suma);
});

escena("cerca", { fondo: "cielo", paso: "lado", nota: "Mapa: © colaboradores de OpenStreetMap" }, (s) => {
  const tel = telefono(s, { y: 262 });
  const p = tel.pagina("mapa", 0, 1700).en(330);
  p.marca(233, 454, 146, 46, s.t("cerca") - 0.25, s.t("mi") + 0.55);
  p.toca(306, 477, s.t("mi") + 0.05);
  p.ve(610, s.t("muestra") - 0.35, 0.6);
  /* La ubicación de ejemplo y su radio, sobre el mapa real. */
  const t = s.t("muestra") + 0.1;
  const [x, y] = p.px(196, 800);
  const r = pon(p.el, `<div class="abs" style="left:${x - 190}px;top:${y - 190}px;width:380px;height:380px;border-radius:50%;background:rgba(242,189,39,.22);border:7px solid var(--senal)"></div>`);
  tl.fromTo(r, { scale: 0 }, { scale: 1, duration: 0.7, ease: "back.out(1.4)" }, t);
  const o = pon(p.el, `<div class="abs" style="left:${x - 60}px;top:${y - 150}px">${pinSuelto(150, "#17375e", "#f2bd27")}</div>`);
  tl.fromTo(o, { y: -500, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "bounce.out" }, t);
  fx("toque", t + 0.2, 1);
  const u = s.t("tu") - 0.2;
  const c = s.pon(`<div class="abs fila" style="left:70px;right:70px;top:1125px;background:var(--marino);color:#fff;border-radius:34px;padding:42px 44px;gap:34px">${ic("shield-check", 140, 1.7)}<div class="h2" style="font-size:66px">No se guarda<br>ni se envía</div></div>`);
  entra(c, u);
  fx("toque", u + 0.1, 0.8);
});

escena("ficha", { fondo: "verde" }, (s) => {
  const y0 = D.pos.mapa["#ficha-lp-pl-cesfam-pablo-de-rokha"];
  const tel = telefono(s, { y: 262 });
  const p = tel.pagina("mapa", y0 - 700, y0 + 900).en(y0 - 4);
  const a = s.t("direccion") - 0.15, b = s.t("como") - 0.15, c = s.t("telefono") - 0.15, d = s.t("horario") - 0.2;
  p.marca(76, y0 + 93, 290, 26, a, b - 0.1);
  p.marca(92, y0 + 354, 146, 46, b, c - 0.4);
  p.marca(92, y0 + 309, 144, 46, c, d - 0.05);
  p.marca(76, y0 + 119, 290, 86, d);
});

escena("paraderos", { fondo: "cielo", nota: "Paraderos y recorridos: Directorio de Transporte Público Metropolitano, 2026" }, (s) => {
  const g = s.pon(`<div class="abs" style="inset:0"></div>`);
  const h = pon(g, `<div class="abs fila" style="left:90px;top:240px;gap:30px;color:var(--marino)"><div class="num" style="font-size:200px"></div><div class="h2">paraderos</div></div>`);
  const h0 = pon(g, `<div class="abs h1" style="left:90px;top:262px;font-size:110px;color:var(--marino)">¿Vas en micro?</div>`);
  entra(h0, s.t0 + 0.25);
  sale(h0, s.t("paraderos") - 0.35, 0.2);
  entra(h, s.t("paraderos") - 0.15);
  cuenta($(".num", h), s.t("391") - 0.45, 391);
  const m = mapa(g, { alto: 900, y: 465 });
  gsap.set($(".sect", m.el), { opacity: 0.6 });
  /* De norte a sur, como si la micro bajara por la comuna. */
  [...D.paraderos].sort((a, b) => a[1] - b[1]).forEach((p, i, l) => {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    Object.entries({ cx: p[0], cy: p[1], r: 8.5, fill: "#17375e", stroke: "#fff", "stroke-width": 2.5 }).forEach(([a, b]) => c.setAttribute(a, b));
    m.g.appendChild(c);
    tl.fromTo(c, { scale: 0, svgOrigin: p.join(" ") }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, s.t("prende") + 0.15 + (i / l.length) * 2);
  });
  const bus = pon(g, `<div class="abs" style="left:800px;top:930px">${icp("bus-front", 190, "#17375e")}</div>`);
  pop(bus, s.t("micro") - 0.2, 0.9);
  fx("marca", s.t("391"), 0.6);
  const t = s.t("micros") - 0.75;
  const tel = telefono(s, { y: 262, t });
  sale(g, t + 0.35, 0.2);
  const p = tel.pagina("paradero", 0, 844).en(260);
  p.marca(8, 391, 60, 150, s.t("micros") - 0.1, s.t("hacia") - 0.15);
  p.marca(68, 391, 312, 150, s.t("hacia") - 0.05);
});

escena("verdes", { fondo: "verde", paso: "lado", nota: "Áreas verdes: GeoPintana, Municipalidad de La Pintana, 2026" }, (s) => {
  const h = s.pon(`<div class="abs fila" style="left:90px;top:240px;gap:30px;color:var(--marino)"><div class="num" style="font-size:200px"></div><div class="h2">áreas<br>verdes</div></div>`);
  const h0 = s.pon(`<div class="abs h1" style="left:90px;top:262px;font-size:100px;color:var(--marino)">¿Aire libre?</div>`);
  entra(h0, s.t0 + 0.25);
  sale(h0, s.t("areas") - 0.35, 0.2);
  entra(h, s.t("areas") - 0.15);
  cuenta($(".num", h), s.t("353") - 0.6, 353);
  const m = mapa(s.el, { alto: 900, y: 465 });
  const vs = [...D.verdes].sort((a, b) => a.p[1] - b.p[1]);
  vs.forEach((v, i) => {
    const z = document.createElementNS("http://www.w3.org/2000/svg", "path");
    Object.entries({ d: v.d, fill: "#0a9a2c", stroke: "#0a9a2c", "stroke-width": 7, "stroke-linejoin": "round" }).forEach(([a, b]) => z.setAttribute(a, b));
    m.g.appendChild(z);
    tl.fromTo(z, { opacity: 0, scale: 0.2, svgOrigin: v.p.join(" ") }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, s.t("prende") + 0.1 + (i / vs.length) * 1.5);
  });
  pop(s.pon(`<div class="abs" style="left:800px;top:930px">${icp("trees", 190, "#008300")}</div>`), s.t("aire") - 0.1, 0.9);
  fx("marca", s.t("353"), 0.6);
});

/* El mapa del sitio en 3D, grabado cuadro a cuadro (relieve.cjs). */
escena("relieve", { fondo: "marfil", paso: "lado", nota: "Mapa en 3D: OpenFreeMap © OpenMapTiles, con datos de OpenStreetMap" }, (s) => {
  const tel = telefono(s, { y: 262 });
  $(".cab", tel.el).remove();
  const e = 2.25, N = 48;
  const img = (n) => pon(tel.pant, `<img class="abs" src="salida/relieve/${n}.jpg" style="left:0;top:0;width:${390 * e}px;visibility:hidden">`);
  const plano = img("plano"), cuadros = Array.from({ length: N }, (_, i) => img(String(i).padStart(2, "0")));
  const a = s.t("3d") + 0.1, b = s.t("edificios") - 0.5, z = s.t("cuadra") + 0.1;
  cada((t) => {
    const u = sujeta((t - b) / (z - b)), v = u * u * (3 - 2 * u), k = Math.round(v * (N - 1));
    plano.style.visibility = t < a ? "inherit" : "hidden";
    cuadros.forEach((c, i) => { c.style.visibility = t >= a && i === k ? "inherit" : "hidden"; });
  });
  const x = 98 * e, y = 35 * e;
  const c = pon(tel.pant, `<div class="toque" style="left:${x}px;top:${y}px"></div>`);
  tl.fromTo(c, { scale: 1.7, opacity: 0 }, { scale: 0.8, opacity: 1, duration: 0.25, ease: "power2.in" }, a - 0.3);
  tl.to(c, { scale: 1.7, opacity: 0, duration: 0.45, ease: "power2.out" }, a);
  fx("toque", a - 0.05, 1);
  fx("marca", s.t("levantan") - 0.2, 0.8);
});

escena("deporte", { fondo: "marino", nota: "Programación 2026: Corporación Municipal de Deportes" }, (s) => {
  const f1 = foto(s.el, "estadio-municipal", { t: s.t0, d: 7, estilo: "left:-500px;right:-500px;top:0;height:650px" });
  $(".credito", f1).style.right = "580px";
  const n = s.pon(`<div class="abs fila" style="left:-500px;right:-500px;top:640px;background:var(--marino);padding:44px 590px 30px;gap:60px;color:#fff"></div>`);
  entra(n, s.t("75") - 0.2);
  [["75", "horarios", "75"], ["23", "deportes", "23"]].forEach(([v, x, w]) => {
    const c = pon(n, `<div><div class="num" style="font-size:230px"></div><div class="h2" style="margin-top:16px">${x}</div></div>`);
    if (w === "23") entra(c, s.t(w) - 0.15, "der");
    cuenta($(".num", c), s.t(w) - 0.2, +v);
    fx("toque", s.t(w), 0.8);
  });
  const ch = s.pon(`<div class="abs" style="left:90px;top:1060px;width:900px;display:flex;flex-wrap:wrap;gap:20px"></div>`);
  [["Fútbol", "futbol"], ["Boxeo", "boxeo"], ["Yoga", "yoga"], ["Zumba", "zumba"]].forEach(([x, w]) => {
    const c = pon(ch, `<div class="pastilla" style="font-size:48px;padding:24px 40px">${x}</div>`);
    pop(c, s.t(w) - 0.08, 0.8);
  });
  const t = s.t("elige") - 0.45;
  const g = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:0;height:1400px;background:#fbe6dc"></div>`);
  tl.fromTo(g, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.4, ease: "power3.inOut" }, t);
  const tel = telefono(s, { y: 262, t: t + 0.05 });
  const p = tel.pagina("deportes", 1000, 3300).en(1290);
  p.marca(29, 1588, 332, 84, s.t("dia") - 0.1, s.t("sector") - 0.1);
  p.marca(29, 1416, 332, 84, s.t("sector") - 0.05);
});

escena("encuentro", { fondo: "marino" }, (s) => {
  const f = foto(s.el, "plaza-de-la-pintana", { t: s.t0, d: 7.4, estilo: "left:-500px;right:-500px;top:0;bottom:0", dx: -3 });
  $(".credito", f).style.right = "580px";
  const l = s.pon(`<div class="abs" style="left:70px;top:262px;background:var(--marino);color:#fff;border-radius:28px;padding:38px 48px"><div class="h1">Donde la comuna<br>se encuentra</div></div>`);
  entra(l, s.t("comuna") - 0.4, "izq");
  [["feria", "store", COLOR.ferias, 180, 760], ["cancha", "volleyball", COLOR.deporte, 460, 660], ["plaza", "trees", COLOR.salud, 740, 780]].forEach(([w, i, c, x, y]) => {
    const p = s.pon(`<div class="abs" style="left:${x}px;top:${y}px;width:190px;height:240px"><svg width="190" height="238" viewBox="18 14 28 35" style="display:block"><path d="M32 14c-7.7 0-14 6-14 13.4 0 9.8 14 21.6 14 21.6s14-11.8 14-21.6C46 20 39.7 14 32 14z" fill="${c}" stroke="#fff" stroke-width="1.2"/></svg><div style="position:absolute;left:45px;top:42px;color:#fff">${ic(i, 100, 2)}</div></div>`);
    tl.fromTo(p, { y: -1100 }, { y: 0, duration: 0.6, ease: "bounce.out" }, s.t(w) - 0.3);
    fx("toque", s.t(w) - 0.05, 0.9);
  });
});

escena("cierre", { fondo: "marino" }, (s) => {
  const a = s.pon(`<div class="abs" style="inset:0"></div>`);
  const m = mapa(a, { alto: 860, y: 500, relleno: "#1d4371", linea: "#67b7d1", sector: "#2b5688", grosor: 5 });
  const ps = m.puntos(() => true, s.t0 + 0.1, 0.4, 14);
  entra(pon(a, `<div class="abs h1" style="left:90px;top:262px">Elige uno y anda</div>`), s.t0 + 0.2);
  const pin = pon(a, `<div class="abs" style="left:0;top:0">${pinSuelto(150, "#f2bd27", "#17375e")}</div>`);
  const ruta = [ps[45], ps[96], ps[58], ps[108], ps.find((p) => p.c === "deporte")];
  const t0 = s.ini, paso1 = (s.t("semana") - s.ini) / ruta.length;
  const xy = (p) => [540 + (p.p[0] - 500) * m.k - 60, 500 + p.p[1] * m.k - 152];
  cada((T) => {
    const u = Math.max(0, (T - t0) / paso1), i = Math.min(ruta.length - 1, Math.floor(u));
    const [x0, y0] = xy(ruta[Math.max(0, i - 1)]), [x1, y1] = xy(ruta[i]);
    const v = i < ruta.length - 1 || u < ruta.length ? suave((u - i) * 1.7) : 1;
    pin.style.transform = `translate(${x0 + (x1 - x0) * v}px,${y0 + (y1 - y0) * v - Math.sin(Math.PI * v) * 110}px)`;
  });
  ruta.forEach((_, i) => fx("toque", t0 + (i + 0.55) * paso1, 0.7));
  const t = s.t("esta", 2) - 0.45;
  sale(a, t - 0.05, 0.3);
  cierre(s, { t: t + 0.1, frase: "Mapa, ferias, micros y deporte" });
});
