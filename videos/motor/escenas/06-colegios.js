/* 6 · Elegir colegio: más que un puntaje */
escena("gancho", { fondo: "marino", nota: "Ejemplo ilustrativo, no son colegios reales" }, (s) => {
  const base = 1130;
  s.pon(`<div class="abs" style="left:-500px;right:-500px;top:${base}px;height:8px;background:#3b5d86"></div>`);
  const cole = (x, n, alto, t, c) => {
    const b = s.pon(`<div class="abs" style="left:${x}px;top:${base - alto}px;width:340px;height:${alto}px;background:${c};border-radius:20px 20px 0 0;transform-origin:50% 100%"></div>`);
    tl.fromTo(b, { scaleY: 0.25 }, { scaleY: 1, duration: 0.8, ease: "back.out(1.2)" }, t);
    const v = s.pon(`<div class="abs c h1" style="left:${x}px;width:340px;top:${base - alto + 40}px;font-size:120px;color:var(--marino)"></div>`);
    cuenta(v, t, n, { d: 0.8, de: 200 });
    const i = s.pon(`<div class="abs" style="left:${x + 80}px;top:${base - alto - 196}px;color:#fff">${ic("school", 180, 1.5)}</div>`);
    tl.fromTo(i, { y: alto * 0.6 }, { y: 0, duration: 0.8, ease: "back.out(1.2)" }, t);
  };
  cole(150, 280, 560, 0, "#67b7d1");
  cole(590, 245, 330, 0.1, "#a9bfd3");
  const p = s.t("es") - 0.2;
  const h = s.pon(`<div class="abs h1" style="left:90px;top:1185px;font-size:118px;white-space:nowrap">¿Es mejor colegio?</div>`);
  entra(h, p);
  gsap.set(h, { fontSize: 112 });
  const n = s.t("no") - 0.1;
  const w = s.pon(`<div class="abs c h1" style="left:240px;top:640px;width:600px;background:var(--senal);color:var(--marino);border-radius:36px;padding:56px 0;font-size:130px;rotate:-6deg">No siempre</div>`);
  pop(w, n, 1);
});

escena("porque", { fondo: "cielo", nota: "Fuente: Agencia de Calidad de la Educación" }, (s) => {
  /* El puntaje es lo que se ve; debajo está casi todo lo demás. */
  const agua = 640;
  s.pon(`<div class="abs" style="left:-500px;right:-500px;top:${agua}px;bottom:0;background:#b9dce8"></div>`);
  const hielo = s.pon(`<svg class="abs" width="1080" height="1400" style="left:0;top:0"><path d="M480 ${agua}L550 440L660 330L740 430L800 ${agua}Z" fill="#fff" stroke="#17375e" stroke-width="7" stroke-linejoin="round"/><path class="ab" d="M160 ${agua}H930L980 860L860 1130L620 1340L400 1280L190 1090L110 850Z" fill="#eef7fa" stroke="#17375e" stroke-width="7" stroke-linejoin="round"/></svg>`);
  tl.fromTo(hielo, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "back.out(1.4)" }, s.t0 + 0.2);
  tl.fromTo($(".ab", hielo), { opacity: 0 }, { opacity: 1, duration: 0.6 }, s.t("depende") - 0.2);
  flota(hielo, 5, 4);
  const p = s.pon(`<div class="abs" style="left:90px;top:258px;color:var(--marino)"><div class="h1" style="font-size:100px">El puntaje</div><div class="txt" style="font-size:42px">es lo que se ve</div></div>`);
  entra(p, s.t("puntaje") - 0.2, "izq");
  const f = s.pon(`<div class="abs c" style="left:140px;right:140px;top:${agua + 60}px;color:var(--marino)"><div class="h2" style="font-size:78px">La situación<br>de las familias</div><div style="display:flex;justify-content:center;gap:44px;margin-top:36px"></div></div>`);
  entra(f, s.t("situacion") - 0.25);
  ["house", "briefcase", "book-open", "users-round"].forEach((i, k) => pop(pon(f.lastElementChild, icp(i, 124, "#236887")), s.t("situacion") + 0.1 + k * 0.14, k % 2 ? 0 : 0.6));
  const g = s.pon(`<div class="abs c" style="left:250px;right:250px;top:${agua + 440}px;color:var(--marino)"><div class="h3" style="font-size:52px">y el trabajo<br>del colegio</div></div>`);
  entra(g, s.t("mirar") - 0.1);
  const d = s.pon(`<div class="abs h2" style="left:-500px;right:-500px;top:1230px;height:200px;padding:38px 590px;background:var(--marino);color:#fff;font-size:66px">Puedes descartar uno bueno</div>`);
  entra(d, s.t("descartar") - 0.3);
  fx("toque", s.t("descartar") - 0.15, 0.9);
});

const MIRAR = [["scale", "Comparación justa"], ["history", "Varios años"], ["smile", "Cómo se vive"], ["badge-check", "La categoría"]];
escena("intro", { fondo: "papel", nota: "Colegios: directorio oficial MINEDUC, 2026" }, (s) => {
  const h = s.pon(`<div class="abs fila" style="left:90px;top:240px;gap:30px;color:var(--marino)"><div class="num" style="font-size:240px"></div><div class="h2">colegios de<br>La Pintana</div></div>`);
  entra(h, s.t0 + 0.3);
  cuenta($(".num", h), s.t0 + 0.35, 68, { d: 0.7 });
  const m = mapa(s.el, { alto: 840, x: 400, y: 500 });
  m.dibuja(s.t0 + 0.2, 0.9);
  m.puntos("colegios", s.t0 + 0.7, 1.6, 18);
  const t = s.t("cuatro") - 0.35;
  mueve(m.el, t - 0.2, { opacity: 0.22 }, 0.4);
  MIRAR.forEach(([i, x], k) => {
    const e = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:${500 + k * 214}px;height:190px;padding:0 34px;gap:36px;color:var(--marino)">${icp(i, 128)}<div class="h2" style="font-size:70px">${x}</div></div>`);
    entra(e, t + k * 0.3, k % 2 ? "der" : "izq", 0.4);
    fx("toque", t + k * 0.3, 0.8);
  });
});

escena("mirar1", { fondo: "marfil", paso: "lado", nota: "Simce 2025 y grupos similares: Agencia de Calidad de la Educación" }, (s) => {
  paso(s, 1, "Comparación<br>justa");
  const a = s.pon(`<div class="abs" style="inset:0"></div>`);
  entra(pon(a, `<div class="abs h3" style="left:90px;top:440px;font-size:54px;color:var(--marino)">Frente a colegios con<br>familias similares</div>`), s.t("comparacion") - 0.1);
  const dq = pon(a, `<div class="abs" style="left:330px;top:760px;color:var(--marino)">${ic("scale", 420, 1.3)}</div>`);
  entra(dq, s.t0 + 0.5);
  sale(dq, s.t("mejor") - 0.4, 0.2);
  /* Tres resultados posibles, no una lista ordenada. */
  const op = [["Más alto", "mejor", "#2a6fbb", "arrow-up", 620], ["Similar", "parecido", "#1e9e8f", "minus", 850], ["Más bajo", "peor", "#e0a100", "arrow-down", 1080]];
  op.forEach(([x, w, c, i, y]) => {
    const e = pon(a, `<div class="abs tarj fila" style="left:90px;right:90px;top:${y}px;height:205px;padding:0 40px;gap:40px;color:var(--marino)">${icp(i, 128, c)}<div class="h2" style="flex:1;font-size:84px">${x}</div></div>`);
    entra(e, s.t(w) - 0.2, "izq", 0.4);
    fx("toque", s.t(w) - 0.1, 0.9);
  });
});

escena("mirar2", { fondo: "cielo", paso: "lado", nota: "Ejemplo ilustrativo, no son colegios reales" }, (s) => {
  paso(s, 2, "Varios años,<br>no uno");
  const g = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:450px;height:900px"></div>`);
  entra(g, s.t0 + 0.4);
  const X = (k) => 110 + k * 170;
  const l1 = [330, 150, 390, 120, 300], l2 = [650, 636, 652, 630, 640];
  const v = pon(g, `<svg class="abs" width="900" height="900" style="left:0;top:0">${[0, 1, 2, 3, 4].map((k) => `<line x1="${X(k)}" x2="${X(k)}" y1="90" y2="760" stroke="#e8ecf0" stroke-width="4"/><text x="${X(k)}" y="830" text-anchor="middle" font-family="Public Sans" font-size="34" font-weight="700" fill="#566170">año ${k + 1}</text>`).join("")}<path class="a" d="M${l1.map((y, k) => X(k) + " " + y).join("L")}" fill="none" stroke="#c95b5b" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path class="b" d="M${l2.map((y, k) => X(k) + " " + y).join("L")}" fill="none" stroke="#1e8e89" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/></svg>`);
  const t = s.t("varios"), u = s.t("fijate") - 0.2;
  traza($(".a", v), t, 3.2, "none");
  traza($(".b", v), u, 1, "power2.inOut");
  const puntos = (l, c, t0, d) => l.forEach((y, k) => pop(pon(g, `<div class="abs" style="left:${X(k) - 24}px;top:${y - 24}px;width:48px;height:48px;border-radius:50%;background:${c};border:7px solid #fff;outline:4px solid ${c}"></div>`), t0 + (k / 4) * d, k % 2 ? 0.5 : 0));
  puntos(l1, "#c95b5b", t, 3.2);
  puntos(l2, "#1e8e89", u, 0.8);
  entra(pon(g, `<div class="abs h3" style="left:60px;top:440px;color:var(--terra-t);font-size:46px">Curso chico: salta mucho</div>`), s.t("sube") - 0.1);
  entra(pon(g, `<div class="abs h3" style="left:60px;top:540px;color:var(--verde-t);font-size:46px">Se mantiene: buena señal</div>`), s.t("mantiene") - 0.35);
});

escena("mirar3", { fondo: "verde", paso: "lado", nota: "Convivencia: Agencia de Calidad, 2025 · Asistencia y retiro: MINEDUC, 2025" }, (s) => {
  paso(s, 3, "Cómo se vive");
  const fila = (y, w, i, x, der) => {
    const e = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:${y}px;height:284px;color:var(--marino)"><div class="abs" style="left:40px;top:44px">${icp(i, 128)}</div><div class="abs h2" style="left:204px;top:70px;font-size:70px">${x}</div><div class="abs fila der" style="left:40px;right:40px;bottom:30px;gap:16px"></div></div>`);
    entra(e, s.t0 + 0.45 + (y - 440) / 1540, "izq", 0.4);
    const luz = pon(e, `<div class="abs" style="inset:-3px;border:8px solid var(--senal);border-radius:26px;opacity:0"></div>`);
    tl.to(luz, { opacity: 1, duration: 0.2 }, s.t(w) - 0.1);
    tl.to(luz, { opacity: 0, duration: 0.3 }, s.t(w) + 1);
    der($(".der", e), s.t(w) + 0.05);
  };
  fila(440, "convivencia", "heart-handshake", "Convivencia", (d, t) => pop(pon(d, `<span class="etq" style="background:#d8eceb;color:var(--verde-t);font-size:37px;height:72px">Según estudiantes, familias y docentes</span>`), t, 0.6));
  fila(748, "asistencia", "calendar-check", "Asistencia", (d, t) => "LMMJV".split("").forEach((x, k) => {
    const c = pon(d, `<div class="fila" style="gap:10px;flex:1;height:70px;border-radius:16px;background:var(--papel);justify-content:center;font:700 34px/1 'Public Sans';color:var(--gris)">${x}<span style="color:var(--verde)">${ic("check", 48, 3.6)}</span></div>`);
    tl.fromTo(c.lastElementChild, { scale: 0 }, { scale: 1, duration: 0.25, ease: "back.out(3)" }, t + k * 0.1);
    if (k % 2 === 0) fx("toque", t + k * 0.1, 0.45);
  }));
  fila(1056, "cuantos", "school", "Cuántos se quedan", (d, t) => {
    for (let k = 0; k < 9; k++) pop(pon(d, `<div style="color:var(--verde)">${ic("user-round", 68, 2.4)}</div>`), t + k * 0.08, k % 3 ? 0 : 0.45);
  });
});

/* Las cuatro van del mismo tamaño y color: no es una escala de premios. */
const CATEGORIAS = [["Alto", "Sobresale de lo esperado", "alto", 1], ["Medio", "Logra lo esperado", "medio", 1], ["Medio-Bajo", "Por debajo de lo esperado", "medio", 2], ["Insuficiente", "Muy por debajo. Recibe apoyo prioritario", "insuficiente", 1]];
const NOTA_CATEGORIA = "Categoría de Desempeño 2026: Agencia de Calidad de la Educación";
escena("categoria", { fondo: "marfil", paso: "lado", nota: NOTA_CATEGORIA }, (s) => {
  paso(s, 4, "La categoría");
  entra(s.pon(`<div class="abs txt" style="left:90px;top:410px;font-size:44px;font-weight:700;color:var(--cielo-t)">De la Agencia de Calidad de la Educación</div>`), s.t("agencia") - 0.2);
  const sello = s.pon(`<div class="abs" style="left:330px;top:640px;color:var(--marino)">${ic("badge-check", 420, 1.2)}</div>`);
  entra(sello, s.t0 + 0.45);
  sale(sello, s.t("alto") - 0.4, 0.2);
  CATEGORIAS.forEach(([x, que, w, n], k) => {
    const e = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:${490 + k * 158}px;height:144px;padding:0 40px;gap:30px;color:var(--marino)"><div class="h2" style="width:372px;font-size:64px;white-space:nowrap">${x}</div><div class="txt" style="flex:1;font-size:36px;line-height:1.2;color:var(--tinta)">${que}</div></div>`);
    entra(e, s.t(w, n) - 0.15, "izq", 0.35);
    fx("toque", s.t(w, n) - 0.05, 0.9);
  });
  const p = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:1150px;height:250px;background:var(--marino);color:#fff"></div>`);
  const t = s.t("no") - 0.2, u = s.t("dice") - 0.15;
  entra(p, t, "abajo", 0.4);
  const a = pon(p, `<div class="abs c h2" style="left:500px;width:1080px;top:78px;font-size:92px">No es una nota</div>`);
  entra(a, t + 0.05);
  tacha(a, s.t("nota") + 0.1, "left:560px;top:48px;width:265px;height:14px");
  sale(a, u - 0.05, 0.18);
  entra(pon(p, `<div class="abs c h2" style="left:500px;width:1080px;top:46px;font-size:70px">¿Logra lo esperado<br><span style="color:var(--senal)">para su contexto?</span></div>`), u + 0.1);
});

/* Qué colegio y en qué enseñanza. Orden alfabético, con la categoría de su
   otra enseñanza a la vista. Datos: school-categories.ts. */
const ALTO = [
  ["Colegio Bicentenario Aprender", "Básica", "Alto", "Media", "Medio", "bicentenario", 534],
  ["Escuela Básica San José de la Familia", "Básica", "Alto", "Media", "Medio", "escuela", 724],
  ["Colegio Técnico Profesional Nocedal", "Media", "Alto", "Básica", "Medio", "tecnico", 994],
];
escena("alto", { fondo: "papel", nota: NOTA_CATEGORIA + ".<br>La tienen 48 de los 68: las especiales y las de adultos no la reciben." }, (s) => {
  const h = s.pon(`<div class="abs fila" style="left:90px;top:234px;gap:34px;color:var(--marino)"><div class="num" style="font-size:210px"></div><div class="h2" style="font-size:80px">colegios con<br>categoría Alto</div></div>`);
  const anio = s.pon(`<div class="abs c num" style="left:0;right:0;top:560px;font-size:360px;color:var(--marino)">2026</div>`);
  entra(anio, s.t0 + 0.3);
  const tr = s.t("tres") - 0.15;
  sale(anio, tr - 0.2, 0.2);
  entra(h, tr);
  cuenta($(".num", h), tr, 3, { d: 0.1, de: 3 });
  ALTO.forEach(([, , , , , , y], k) => {
    const v = s.pon(`<div class="abs" style="left:90px;right:90px;top:${y}px;height:176px;border-radius:26px;background:var(--tenue);border:4px dashed #b4bfca"></div>`);
    entra(v, tr + 0.1 + k * 0.16);
    fx("toque", tr + 0.1 + k * 0.16, 0.7);
  });
  const rot = (y, i, x, t) => entra(s.pon(`<div class="abs fila" style="left:90px;top:${y}px;gap:20px;color:var(--cielo-t)">${ic(i, 60, 2.2)}<div class="h3" style="font-size:54px">${x}</div></div>`), t, "izq", 0.4);
  rot(464, "book-open", "En enseñanza básica", s.t("ensenanza") - 0.2);
  rot(924, "graduation-cap", "En enseñanza media", s.t("ensenanza", 2) - 0.2);
  ALTO.forEach(([n, e1, c1, e2, c2, w, y]) => {
    const t = s.t(w) - 0.25;
    const e = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:${y}px;height:176px;padding:28px 36px;color:var(--marino)"><div class="h3" style="font-size:45px;white-space:nowrap">${n}</div><div class="fila" style="margin-top:16px;gap:16px"><span class="etq" style="background:var(--marino);color:#fff">${ic("badge-check", 34, 2.4)}${e1}: ${c1}</span><span class="etq" style="background:var(--tenue);color:var(--tinta)">${e2}: ${c2}</span></div></div>`);
    entra(e, t, "izq", 0.4);
    pop($(".etq", e), t + 0.3, 1);
  });
  const o = s.t("ojo") - 0.35;
  const p = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:1190px;height:210px;background:var(--marino);color:#fff"></div>`);
  entra(p, o, "abajo", 0.4);
  pon(p, `<div class="abs c h2" style="left:500px;width:1080px;top:34px;font-size:64px"><span style="color:var(--senal)">Medio</span> también es lograr<br>lo esperado</div>`);
});

escena("comparar", { fondo: "cielo", nota: "Ejemplo con dos colegios. Cupos de la postulación para 2026,<br>jornada y talleres: MINEDUC" }, (s) => {
  const t0 = s.pon(`<div class="abs fila" style="left:90px;top:236px;gap:28px;color:var(--marino)">${icp("scale", 136)}<div><div class="h1" style="font-size:98px">Lado a lado</div><div class="txt" style="margin-top:6px;font-weight:700;font-size:36px;color:var(--cielo-t)">Dos colegios de ejemplo</div></div></div>`);
  entra(t0, s.t0 + 0.2, "izq");
  const tel = telefono(s, { y: 412 });
  const c = D.pos.comparar.cajas;
  /* Parte sin elegir y se completa sobre la misma página. */
  let p = tel.pagina("comparar", 280, 1500).en(360);
  const vacio = (y, h) => { p.parche("comparar-vacio", 0, y, 390, h, s.t0 - 0.2); return p.el.lastElementChild; };
  const resto = vacio(534, 966), uno = vacio(400, 48), dos = vacio(486, 48);
  const e = s.t("dudas") + 0.35;
  p.toca(200, 424, e);
  sale(uno, e + 0.12, 0.1);
  p.toca(200, 510, s.t("ponlos") + 0.1);
  sale(dos, s.t("ponlos") + 0.22, 0.1);
  sale(resto, s.t("lado") + 0.1, 0.25);
  const [x, y, w, h] = c["¿A qué curso"];
  p.marca(x - 8, y - 6, w + 16, h + 12, s.t("eliges") - 0.05);
  /* La barra con los dos nombres acompaña al bajar. */
  const barra = pon(tel.pant, `<img class="abs" src="salida/trozos/comparar-nombres.png" style="left:${16 * 2.25}px;top:${64 * 2.25}px;width:${358 * 2.25}px;z-index:4;opacity:0">`);
  const fila = (k, t, fin) => { const [, a, , b] = c[Object.keys(c).find((q) => q.startsWith(k))]; p.marca(6, a + 3, 378, b - 6, t, fin); };
  const a = s.t("ves") - 0.35;
  p = tel.pagina("comparar", 1700, 2900, { en: a }).en(1930 - 62);
  tl.set(barra, { opacity: 1 }, a + 0.3);
  fila("Cupos que ofreció", s.t("cupos") - 0.1);
  fila("Jornada de ese curso", s.t("jornada") - 0.1);
  const b = s.t("talleres") - 0.4;
  p = tel.pagina("comparar", 4900, 6000, { en: b }).en(5110 - 62);
  fila("Talleres", s.t("talleres") + 0.05);
  const d = s.t("con") - 0.1;
  tl.set(barra, { opacity: 0 }, d);
  p = tel.pagina("comparar", 400, 1700, { en: d, de: "izq" }).en(600);
  const m = s.t("mostrar") + 0.1;
  p.toca(43, 652, m);
  p.parche("comparar-dif", 0, 620, 390, 60, m + 0.05);
  /* Las filas iguales se apagan y quedan solo las que cambian. */
  const baja = s.t("solo") + 0.1;
  p.ve(908 - 62, baja, 0.45);
  tl.set(barra, { opacity: 1 }, baja + 0.4);
  ["Tipo de colegio", "Mensualidad"].forEach((k, i) => {
    const [, fy, , fh] = c[Object.keys(c).find((q) => q.startsWith(k))], [px, py] = p.px(8, fy);
    const v = pon(p.el, `<div class="abs" style="left:${px}px;top:${py + 6}px;width:${374 * 2.25}px;height:${fh * 2.25 - 12}px;border-radius:20px;background:#d2d9e0;display:grid;place-items:center;font:700 46px/1 Archivo;color:var(--gris)">Igual en los dos</div>`);
    tl.fromTo(v, { opacity: 0 }, { opacity: 1, duration: 0.15 }, baja + 0.5 + i * 0.12);
  });
  p.parche("comparar-dif", 0, 960, 390, 740, s.t("queda") + 0.1);
  fx("toque", s.t("queda") + 0.1, 0.8);
  tl.set(barra, { opacity: 0 }, s.t("toca") - 0.3);
  p.ve(600, s.t("toca") - 0.3, 0.4);
  p.toca(95, 708, s.t("compartir"));
  /* La familia recibe lo mismo. */
  const f = s.t("toda") - 0.25;
  const g = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:860px;height:540px;background:var(--marino);color:#fff"></div>`);
  tl.fromTo(g, { y: 560 }, { y: 0, duration: 0.4, ease: "power3.out" }, f);
  pon(g, `<div class="abs c h2" style="left:500px;width:1080px;top:50px;font-size:76px">Toda la familia<br>ve lo mismo</div>`);
  ["user-round", "users-round", "user-round"].forEach((i, k) => {
    const q = pon(g, `<div class="abs" style="left:${500 + 180 + k * 260}px;top:260px;width:200px;height:200px;border-radius:50%;background:#1e8e89;display:grid;place-items:center">${ic(i, 116, 2)}<div class="abs" style="right:-12px;top:-12px;width:80px;height:80px;border-radius:50%;background:var(--senal);color:var(--marino);display:grid;place-items:center">${ic("scale", 48, 2.2)}</div></div>`);
    pop(q, f + 0.25 + k * 0.16, 0.8);
  });
});

escena("ranking", { fondo: "papel" }, (s) => {
  const a = s.pon(`<div class="abs" style="inset:0"></div>`);
  entra(pon(a, `<div class="abs h1 c" style="left:0;right:0;top:262px;color:var(--marino);font-size:120px">Sin ranking</div>`), s.t("ranking") - 0.5);
  const pod = pon(a, `<div class="abs" style="left:190px;top:520px;width:700px;height:600px"></div>`);
  [[0, 300, 2], [240, 420, 1], [480, 210, 3]].forEach(([x, h, n], k) => {
    const e = pon(pod, `<div class="abs c h1" style="left:${x}px;bottom:0;width:220px;height:${h}px;background:#c3ccd5;border-radius:18px 18px 0 0;color:#fff;padding-top:40px;transform-origin:50% 100%">${n}</div>`);
    tl.fromTo(e, { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: "back.out(1.4)" }, s.t0 + 0.3 + k * 0.1);
  });
  tacha(pod, s.t("ranking") + 0.15, "left:-40px;top:480px;width:850px;height:30px;rotate:-24deg;border-radius:15px");
  fx("toque", s.t("ranking") + 0.2, 1);
  entra(pon(a, `<div class="abs c h2" style="left:0;right:0;top:1190px;color:var(--terra-t)">Y es a propósito</div>`), s.t("proposito") - 0.3);
});

escena("cierre", { fondo: "marino" }, (s) => {
  const a = s.pon(`<div class="abs" style="left:90px;right:90px;top:270px;height:1040px;background:#fffdf4;border-radius:32px;color:var(--marino);padding:60px 60px 0 120px"></div>`);
  entra(a, s.t0 + 0.2);
  for (let k = 0; k < 9; k++) pon(a, `<i class="abs" style="left:36px;top:${70 + k * 108}px;width:36px;height:36px;border-radius:50%;background:var(--marino)"></i>`);
  pon(a, `<div class="h2" style="font-size:80px">Mis preguntas</div>`);
  const t = s.t("anota") - 0.9;
  ["¿Cómo les va frente<br>a otros parecidos?", "¿Cómo resuelven<br>los conflictos?", "¿Qué talleres tienen?"].forEach((x, k) => {
    const f = pon(a, `<div class="fila" style="margin-top:${k ? 62 : 64}px;gap:32px;align-items:flex-start"><span style="color:var(--verde)">${ic("square-check", 74, 2.2)}</span><div class="h3" style="font-size:56px;font-weight:650">${x}</div></div>`);
    entra(f, t + k * 0.5, "izq");
    fx("toque", t + k * 0.5, 0.7);
  });
  const v = pon(a, `<div class="abs fila h2" style="left:0;right:0;bottom:0;height:200px;background:#1e8e89;color:#fff;border-radius:0 0 32px 32px;padding-left:104px;gap:28px;font-size:68px">${ic("map-pinned", 100, 1.8)}Anda a conocerlos</div>`);
  entra(v, s.t("conocerlos") - 0.35);
  const u = s.t("mejor") - 0.5;
  sale(a, u - 0.05, 0.3);
  cierre(s, { t: u + 0.2, frase: "El mejor es el que le sirve a tu hijo o hija" });
});
