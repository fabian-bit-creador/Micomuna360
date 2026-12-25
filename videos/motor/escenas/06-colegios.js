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
  const mar = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:${agua}px;bottom:0;background:#b9dce8"></div>`);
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

const MIRAR = [["scale", "Comparación justa"], ["history", "Varios años"], ["smile", "Cómo se vive"], ["calendar-check", "Asistencia y retiro"]];
escena("intro", { fondo: "papel", nota: "Colegios: directorio oficial MINEDUC, 2026" }, (s) => {
  const h = s.pon(`<div class="abs fila" style="left:90px;top:240px;gap:30px;color:var(--marino)"><div class="num" style="font-size:240px"></div><div class="h2">colegios de<br>La Pintana</div></div>`);
  entra(h, s.t0 + 0.3);
  cuenta($(".num", h), s.t0 + 0.4, 68, { d: 1.8 });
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
  const t = s.t("eso") - 0.2;
  sale(a, t, 0.25);
  const b = s.pon(`<div class="abs" style="left:90px;right:90px;top:460px;color:var(--marino)"></div>`);
  entra(b, t + 0.1);
  b.innerHTML = `<div class="h2" style="font-size:72px">Así le va a la comuna frente a colegios parecidos</div><div class="ba" style="display:flex;gap:8px;margin-top:60px;height:230px"></div><div class="txt" style="margin-top:40px;font-size:36px;color:var(--gris)">216 resultados del Simce 2025: cada curso y prueba de cada colegio cuenta por separado.</div>`;
  [[73, "más altos", "#2a6fbb", "#fff"], [69, "similares", "#1e9e8f", "#17375e"], [74, "más bajos", "#e0a100", "#17375e"]].forEach(([n, x, c, tx], k) => {
    const e = pon($(".ba", b), `<div style="flex:${n};background:${c};color:${tx};border-radius:16px;padding:40px 26px;transform-origin:0 50%"><div class="h1" style="font-size:110px">${n}</div><div style="font:700 38px/1 'Public Sans';margin-top:16px">${x}</div></div>`);
    tl.fromTo(e, { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power3.out" }, t + 0.35 + k * 0.2);
    fx("toque", t + 0.4 + k * 0.2, 0.6);
  });
});

escena("mirar2", { fondo: "cielo", paso: "lado", nota: "Ejemplo ilustrativo, no son colegios reales" }, (s) => {
  paso(s, 2, "Varios años,<br>no uno");
  const g = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:450px;height:900px"></div>`);
  entra(g, s.t0 + 0.4);
  const X = (k) => 110 + k * 170;
  const l1 = [330, 150, 390, 120, 300], l2 = [650, 636, 652, 630, 640];
  const v = pon(g, `<svg class="abs" width="900" height="900" style="left:0;top:0">${[0, 1, 2, 3, 4].map((k) => `<line x1="${X(k)}" x2="${X(k)}" y1="90" y2="760" stroke="#e8ecf0" stroke-width="4"/><text x="${X(k)}" y="830" text-anchor="middle" font-family="Public Sans" font-size="34" font-weight="700" fill="#566170">año ${k + 1}</text>`).join("")}<path class="a" d="M${l1.map((y, k) => X(k) + " " + y).join("L")}" fill="none" stroke="#c95b5b" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path class="b" d="M${l2.map((y, k) => X(k) + " " + y).join("L")}" fill="none" stroke="#1e8e89" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/></svg>`);
  const t = s.t("curso") - 0.1, u = s.t("fijate") - 0.2;
  traza($(".a", v), t, 2.6, "none");
  traza($(".b", v), u, 1, "power2.inOut");
  const puntos = (l, c, t0, d) => l.forEach((y, k) => pop(pon(g, `<div class="abs" style="left:${X(k) - 24}px;top:${y - 24}px;width:48px;height:48px;border-radius:50%;background:${c};border:7px solid #fff;outline:4px solid ${c}"></div>`), t0 + (k / 4) * d, k % 2 ? 0.5 : 0));
  puntos(l1, "#c95b5b", t, 2.6);
  puntos(l2, "#1e8e89", u, 0.8);
  entra(pon(g, `<div class="abs h3" style="left:60px;top:440px;color:var(--terra-t);font-size:46px">Curso chico: salta mucho</div>`), s.t("subir") - 0.1);
  entra(pon(g, `<div class="abs h3" style="left:60px;top:540px;color:var(--verde-t);font-size:46px">Se mantiene: buena señal</div>`), s.t("mantiene") - 0.35);
});

escena("mirar3", { fondo: "verde", paso: "lado", nota: "Indicadores de desarrollo personal y social: Agencia de Calidad" }, (s) => {
  paso(s, 3, "Cómo se vive");
  [["Convivencia", "heart-handshake", "convivencia"], ["Autoestima", "smile", "autoestima"]].forEach(([x, i, w], k) => {
    const e = s.pon(`<div class="abs c" style="left:${90 + k * 460}px;top:440px;width:440px;height:440px;border-radius:44px;background:#136a66;color:#fff;padding-top:64px"><div style="display:grid;place-items:center">${ic(i, 210, 1.5)}</div><div class="h2" style="margin-top:36px;font-size:70px">${x}</div></div>`);
    pop(e, s.t(w) - 0.1, 1);
  });
  entra(s.pon(`<div class="abs txt" style="left:90px;top:930px;font-size:44px;color:var(--verde-t);font-weight:700">Según lo que responden:</div>`), s.t("segun") - 0.1);
  [["Estudiantes", "user-round", "estudiantes"], ["Familias", "house", "familias"], ["Docentes", "presentation", "docentes"]].forEach(([x, i, w], k) => {
    const e = s.pon(`<div class="abs tarj c" style="left:${90 + k * 306}px;top:1020px;width:288px;height:300px;padding-top:44px;color:var(--marino)"><div style="display:grid;place-items:center">${ic(i, 130, 1.8)}</div><div class="h3" style="margin-top:26px;font-size:46px">${x}</div></div>`);
    pop(e, s.t(w) - 0.1, 0.8);
  });
});

escena("mirar4", { fondo: "marfil", paso: "lado", nota: "Asistencia y retiro: MINEDUC" }, (s) => {
  paso(s, 4, "Asistencia<br>y retiro");
  const c = s.pon(`<div class="abs tarj" style="left:90px;top:450px;width:900px;padding:40px 44px"><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:18px"></div></div>`);
  entra(c, s.t0 + 0.4);
  const t = s.t("asistencia") - 0.2;
  "LMMJV".split("").forEach((d) => pon(c.firstElementChild, `<div class="c" style="font:700 36px/1 'Public Sans';color:var(--gris)">${d}</div>`));
  for (let k = 0; k < 15; k++) {
    const x = pon(c.firstElementChild, `<div style="height:92px;border-radius:18px;background:var(--papel);display:grid;place-items:center;color:var(--verde)">${ic("check", 62, 3.4)}</div>`);
    tl.fromTo(x.firstElementChild, { scale: 0 }, { scale: 1, duration: 0.25, ease: "back.out(3)" }, t + k * 0.075);
    if (k % 3 === 0) fx("toque", t + k * 0.075, 0.45);
  }
  const u = s.t("retiene") - 0.5;
  const f = s.pon(`<div class="abs" style="left:90px;right:90px;top:960px;height:390px;background:var(--marino);border-radius:40px;color:#fff"></div>`);
  entra(f, u);
  pon(f, `<div class="abs" style="left:46px;top:40px;color:var(--senal)">${ic("school", 200, 1.5)}</div>`);
  for (let k = 0; k < 6; k++) pop(pon(f, `<div class="abs" style="left:${280 + k * 96}px;top:90px">${ic("user-round", 120, 2)}</div>`), u + 0.3 + k * 0.1, k % 2 ? 0 : 0.5);
  entra(pon(f, `<div class="abs h2" style="left:50px;top:280px;font-size:58px">Quienes entran, se quedan</div>`), s.t("estudiantes") - 0.1);
});

escena("ranking", { fondo: "papel", nota: "Fuente: MINEDUC, 2026" }, (s) => {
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
  const t = s.t("vas", 2) - 0.2;
  sale(a, t, 0.25);
  const mk = (x, n, txt, tt, c) => {
    const e = s.pon(`<div class="abs c" style="left:${x}px;top:262px;width:440px;height:330px;border-radius:40px;background:${c};color:#fff;padding-top:48px"><div class="num" style="font-size:190px"></div><div class="h3" style="margin-top:26px;font-size:48px">${txt}</div></div>`);
    pop(e, tt, 1);
    cuenta($(".num", e), tt, n, { d: 0.7 });
  };
  mk(90, 61, "gratuitos", s.t("61") - 0.1, "#17375e");
  mk(550, 19, "con excelencia", s.t("19") - 0.1, "#136a66");
  const tel = telefono(s, { y: 640, t: t + 0.3 });
  const p = tel.pagina("colegios", 2300, 4200).en(2530);
  const y0 = D.pos.colegios["#buscar"];
  p.marca(27, y0 + 60, 336, 82, s.t("nombre") - 0.1, s.t("sector") - 0.1);
  p.marca(27, y0 + 144, 336, 82, s.t("sector") - 0.05, s.t("ensenanza") - 0.2);
  p.ve(y0 + 215, s.t("ensenanza") - 0.55, 0.4);
  p.marca(27, y0 + 312, 336, 140, s.t("ensenanza") - 0.1);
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
