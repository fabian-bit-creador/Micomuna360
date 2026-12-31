/* 8 · ¿Y después de 4° medio? */
const EGRESO = "Egresados de 2022 a 2025, sin educación de adultos: MINEDUC.<br>Cálculo de MiComuna360 con el método del SIES";
/* Señal con flechas del mismo tamaño: ningún camino va primero. */
const CAMINOS = [["Estudiar", "book-open", "#236887", 1], ["Trabajar", "briefcase", "#a43e3e", -1], ["Prepararse", "notebook-pen", "#136a66", 1], ["Entrar más tarde", "calendar-days", "#7a5200", -1]];
function poste(padre, y, tiempos, tam = 60) {
  const g = pon(padre, `<div class="abs" style="left:0;top:${y}px;width:1080px;height:${1400 - y}px"></div>`);
  pon(g, `<div class="abs" style="left:520px;top:0;width:40px;bottom:0;background:#8fa3b8;border-radius:20px 20px 0 0"></div>`);
  CAMINOS.forEach(([x, i, c, d], k) => {
    const f = pon(g, `<div class="abs" style="left:${d > 0 ? 250 : 110}px;top:${50 + k * 196}px;width:720px;height:168px;transform-origin:${d > 0 ? 290 : 430}px 50%"><svg class="abs" width="720" height="168" style="left:0;top:0"><path d="${d > 0 ? "M16 0H630L720 84L630 168H16Q0 168 0 152V16Q0 0 16 0Z" : "M704 0H90L0 84L90 168H704Q720 168 720 152V16Q720 0 704 0Z"}" fill="${c}"/></svg><div class="fila abs" style="${d > 0 ? "left:44px" : "left:110px"};top:0;height:168px;gap:28px;color:#fff">${ic(i, 92, 2)}<div class="h2" style="font-size:${tam}px;white-space:nowrap">${x}</div></div></div>`);
    if (tiempos[k] == null) return;
    tl.fromTo(f, { rotationY: 90, opacity: 0 }, { rotationY: 0, opacity: 1, duration: 0.45, ease: "back.out(1.8)" }, tiempos[k]);
    fx("toque", tiempos[k] + 0.05, 0.8);
  });
  return g;
}
escena("gancho", { fondo: "marino" }, (s) => {
  const a = s.pon(`<div class="abs c" style="left:0;right:0;top:330px"></div>`);
  const cap = pon(a, `<div style="display:grid;place-items:center;color:var(--senal)">${ic("graduation-cap", 470, 1.2)}</div>`);
  const n = pon(a, `<div class="h1" style="font-size:200px;margin-top:10px">4° medio</div>`);
  tl.fromTo(n, { scale: 1.06 }, { scale: 1, duration: 0.5, ease: "power3.out" }, 0);
  tl.fromTo(cap, { y: 0, rotation: 0 }, { y: -90, rotation: -14, duration: 0.45, ease: "power2.out", yoyo: true, repeat: 1 }, s.t("termina") + 0.1);
  const q = s.t("ahora") - 0.25, m = s.t("hay") - 0.15;
  mueve(a, q, { scale: 0.42, y: -90, transformOrigin: "50% 0" }, 0.4);
  const p = s.pon(`<div class="abs c h1" style="left:0;right:0;top:680px;font-size:176px;color:var(--senal)">¿Y ahora<br>qué?</div>`);
  entra(p, q + 0.15);
  fx("marca", q + 0.2, 0.7);
  sale(p, m - 0.05, 0.15); sale(a, m - 0.05, 0.15);
  entra(s.pon(`<div class="abs h1" style="left:90px;top:258px;font-size:104px">Más de un camino</div>`), m + 0.1);
  entra(poste(s.el, 430, [0, 1, 2, 3].map((k) => m + 0.2 + k * 0.2)), m, "abajo", 0.3);
});

function gente(s, { y, n = 100, cols = 20, x = 90, w = 900, alto = 84 }) {
  const g = s.pon(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;display:grid;grid-template-columns:repeat(${cols},1fr);row-gap:14px"></div>`);
  for (let i = 0; i < n; i++) pon(g, `<div style="display:grid;place-items:center;color:#bcc6d0"><svg width="${alto / 2}" height="${alto}" viewBox="0 0 22 44"><circle cx="11" cy="7" r="6.4" fill="currentColor"/><path d="M11 15.5c-5.6 0-9.4 3.6-9.4 9v8.2a2.6 2.6 0 0 0 5.2 0V42h8.4v-9.3a2.6 2.6 0 0 0 5.2 0v-8.2c0-5.4-3.8-9-9.4-9z" fill="currentColor"/></svg></div>`);
  return g;
}
escena("siguen", { fondo: "papel", nota: EGRESO }, (s) => {
  entra(s.pon(`<div class="abs h2" style="left:90px;top:244px;color:var(--marino)">Egresaron en 2025</div>`), s.t0 + 0.2);
  const g = gente(s, { y: 680 });
  [...g.children].forEach((p, i) => tl.fromTo(p, { scale: 0 }, { scale: 1, duration: 0.25, ease: "back.out(2)" }, s.t("cada") + (i / 100) * 0.9));
  const t = s.t("56") - 0.15;
  const q = s.pon(`<div class="abs h2" style="left:90px;top:400px;font-size:84px;color:var(--cielo-t)">De cada 100,<br>¿cuántos siguen?</div>`);
  entra(q, s.t("jovenes") - 0.2);
  sale(q, t - 0.2, 0.15);
  [...g.children].slice(0, 56).forEach((p, i) => tl.to(p, { color: "#2a6fbb", duration: 0.2 }, t + (i / 56) * 1.1));
  const n = s.pon(`<div class="abs fila" style="left:90px;top:352px;gap:36px;color:var(--marino)"><div class="num" style="font-size:310px;color:#2a6fbb"></div><div class="h2" style="font-size:66px">siguieron<br>estudiando al<br>año siguiente</div></div>`);
  entra(n, t - 0.05);
  cuenta($(".num", n), t, 56);
  fx("marca", t + 0.9, 0.6);
  const r = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:1192px;height:170px;padding:0 44px;gap:34px;color:var(--marino)">${ic("map", 90, 1.8)}<div class="h2" style="flex:1;font-size:64px">En la región</div><div class="num" style="font-size:140px"></div></div>`);
  entra(r, s.t("region") - 0.2);
  cuenta($(".num", r), s.t("region") - 0.1, 55);
});

const SERIE = [[2022, 50, 54], [2023, 54, 54], [2024, 54, 55], [2025, 56, 55]];
const EXACTA = [[49.8, 54.1], [53.8, 53.6], [53.7, 54.8], [55.9, 55.3]];
escena("antes", { fondo: "papel", paso: "lado", nota: EGRESO }, (s) => {
  entra(s.pon(`<div class="abs h2" style="left:90px;top:244px;color:var(--marino);font-size:74px">Siguieron estudiando,<br>de cada 100</div>`), s.t0 + 0.2);
  const g = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:450px;height:880px"></div>`);
  entra(g, s.t0 + 0.3);
  const X = (k) => 120 + k * 220, Y = (v) => 690 - (v - 48) * 62;
  const v = pon(g, `<svg class="abs" width="900" height="880" style="left:0;top:0">${SERIE.map(([a], k) => `<line x1="${X(k)}" x2="${X(k)}" y1="120" y2="740" stroke="#e8ecf0" stroke-width="4"/><text x="${X(k)}" y="815" text-anchor="middle" font-family="Public Sans" font-size="42" font-weight="700" fill="#566170">${a}</text>`).join("")}<path class="r" d="M${EXACTA.map((e, k) => X(k) + " " + Y(e[1])).join("L")}" fill="none" stroke="#8894a1" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path class="l" d="M${EXACTA.map((e, k) => X(k) + " " + Y(e[0])).join("L")}" fill="none" stroke="#2a6fbb" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/></svg>`);
  const t = s.t("de") + 0.1;
  traza($(".r", v), t, 1, "none");
  /* Se dibuja de 2025 hacia atrás: la voz pregunta por los de antes. */
  const l = $(".l", v);
  l.setAttribute("d", "M" + EXACTA.map((e, k) => X(k) + " " + Y(e[0])).reverse().join("L"));
  traza(l, t, s.t("50") - t, "power1.inOut");
  const punto = (k, tt, arriba) => {
    pop(pon(g, `<div class="abs" style="left:${X(k) - 21}px;top:${Y(EXACTA[k][0]) - 21}px;width:42px;height:42px;border-radius:50%;background:#2a6fbb;border:7px solid #fff"></div>`), tt, 0.4);
    pop(pon(g, `<div class="abs c h1" style="left:${X(k) - 90}px;width:180px;top:${Y(EXACTA[k][0]) + (arriba ? -128 : 34)}px;font-size:${k === 0 || k === 3 ? 100 : 66}px;color:var(--marino)">${SERIE[k][1]}</div>`), tt, 0);
  };
  punto(3, t, true);
  punto(2, t + 0.7, false);
  punto(1, t + 1.5, false);
  punto(0, s.t("50") - 0.1, false);
  fx("marca", s.t("50"), 0.7);
  entra(pon(g, `<div class="abs fila" style="left:44px;top:34px;gap:36px;font:700 38px/1 'Public Sans';color:var(--tinta)"><span class="fila" style="gap:14px"><i style="width:44px;height:14px;border-radius:7px;background:#2a6fbb"></i>La Pintana</span><span class="fila" style="gap:14px"><i style="width:44px;height:8px;border-radius:4px;background:#8894a1"></i>Región Metropolitana</span></div>`), s.t0 + 0.5);
});

escena("donde", { fondo: "cielo", nota: EGRESO }, (s) => {
  entra(s.pon(`<div class="abs h2" style="left:90px;top:244px;color:var(--marino)">¿Dónde entraron?</div>`), s.t0 + 0.2);
  const lado = (x, nombre, c, w, i) => {
    const t = s.t(w) - 0.2;
    const e = s.pon(`<div class="abs tarj" style="left:${x}px;top:366px;width:435px;height:690px;color:var(--marino);padding:34px"><div class="fila" style="gap:20px">${icp(i, 110, c)}<div class="num" style="font-size:170px;color:${c};opacity:0"></div></div><div class="h3" style="margin-top:24px;font-size:36px;height:100px;white-space:nowrap">${nombre}</div></div>`);
    entra(e, s.t0 + 0.4 + (x > 300 ? 0.12 : 0));
    const g = gente({ pon: (h) => pon(e, h) }, { y: 330, n: 28, cols: 7, x: 30, w: 369, alto: 70 });
    [...g.children].forEach((p, k) => tl.to(p, { color: c, duration: 0.2 }, t + (k / 28) * 0.8));
    tl.to($(".num", e), { opacity: 1, duration: 0.15 }, t);
    cuenta($(".num", e), t, 28);
    fx("marca", t + 0.6, 0.6);
  };
  lado(90, "Universidad", "#2a6fbb", "universidad", "university");
  lado(555, "Instituto o centro<br>de formación técnica", "#167d72", "instituto", "wrench");
  const r = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:1090px;height:270px;color:var(--marino);padding:30px 40px;display:grid;grid-template-columns:1fr 190px 190px;row-gap:16px;align-items:center;font:700 42px/1.1 'Public Sans'"><span></span><span class="c" style="font-size:31px;color:var(--gris)">Universidad</span><span class="c" style="font-size:31px;color:var(--gris)">Inst. o CFT</span><span>La Pintana</span><b class="c h2" style="font-size:66px;color:#2a6fbb">28</b><b class="c h2" style="font-size:66px;color:#167d72">28</b><span>Región</span><b class="c h2" style="font-size:66px;color:#2a6fbb">38</b><b class="c h2" style="font-size:66px;color:#167d72">17</b></div>`);
  entra(r, s.t("centro") - 0.2);
  fx("toque", s.t("centro") - 0.1, 0.7);
});

escena("especialidad", { fondo: "marfil", nota: "Colegios técnicos: directorio oficial MINEDUC, 2026" }, (s) => {
  const a = s.pon(`<div class="abs" style="inset:0;color:var(--marino)"><div class="abs h1" style="left:90px;top:262px;font-size:112px">Otro camino<br>parte en el<br>colegio</div><div class="abs" style="left:330px;top:760px">${ic("school", 420, 1.2)}</div></div>`);
  entra(a, s.t0 + 0.25);
  const t = s.t("14") - 0.2;
  sale(a, t - 0.15, 0.2);
  const h = s.pon(`<div class="abs fila" style="left:90px;top:240px;gap:40px;color:var(--marino)"><div class="num" style="font-size:270px"></div><div class="h2" style="font-size:72px">colegios enseñan<br>una especialidad</div></div>`);
  entra(h, t + 0.05);
  cuenta($(".num", h), t, 14);
  fx("marca", t + 0.4, 0.6);
  /* Los 14, antes de nombrar lo que enseñan. */
  const l = s.pon(`<div class="abs" style="left:90px;top:620px;width:900px;display:grid;grid-template-columns:repeat(5,1fr);row-gap:50px;justify-items:center;color:var(--marino)"></div>`);
  for (let k = 0; k < 14; k++) pop(pon(l, `<div>${ic("school", 140, 1.7)}</div>`), t + 0.2 + k * 0.08, k % 3 ? 0 : 0.5);
  sale(l, s.t("enfermeria") - 0.4, 0.2);
  [["enfermeria", "Enfermería", "stethoscope", "#a43e3e"], ["electronica", "Electrónica", "circuit-board", "#136a66"], ["gastronomia", "Gastronomía", "chef-hat", "#7a5200"], ["mecanica", "Mecánica", "wrench", "#236887"], ["programacion", "Programación", "code-xml", "#4a3aa7"]].forEach(([w, x, i, c], k) => {
    const e = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:${540 + k * 168}px;height:150px;padding:0 30px;gap:36px;color:var(--marino)">${icp(i, 112, c)}<div class="h2" style="font-size:72px">${x}</div></div>`);
    entra(e, s.t(w) - 0.15, k % 2 ? "der" : "izq", 0.4);
    fx("toque", s.t(w) - 0.05, 0.9);
  });
});

escena("practica", { fondo: "marino", nota: "Practicantes y titulados técnicos de 2024 y 2025: MINEDUC.<br>76 de los 1.776 practicaron en su mismo colegio" }, (s) => {
  const a = s.pon(`<div class="abs h1" style="left:90px;top:262px;font-size:112px">Para titularse,<br>una práctica</div>`);
  entra(a, s.t0 + 0.25);
  const t = s.t("titularon") - 0.3, u = s.t("424") - 0.35;
  sale(a, t - 0.1, 0.2);
  const par = (top, n, x, c, tt, d) => {
    const e = s.pon(`<div class="abs fila" style="left:90px;top:${top}px;gap:32px;align-items:flex-end"><div class="num" style="font-size:190px;color:${c}"></div><div class="h3" style="font-size:54px;padding-bottom:6px">${x}</div></div>`);
    entra(e, tt);
    cuenta($(".num", e), tt + d, n);
  };
  par(240, 1776, "jóvenes<br>titulados", "#fff", t, 0.35);
  par(430, 424, "empresas e<br>instituciones", "#f2bd27", u - 0.7, 0.3);
  fx("marca", s.t("1776") + 0.2, 0.6);
  /* Un punto por cada lugar de práctica, alrededor del título. */
  const cx = 540, cy = 1010, N = 424;
  const v = s.pon(`<svg class="abs" width="1080" height="1400" style="left:0;top:0;overflow:visible"></svg>`);
  let h = "";
  for (let i = 0; i < N; i++) {
    const r = 128 + Math.sqrt((i + 1) / N) * 232, f = i * 2.399963;
    h += `<circle cx="${(cx + r * Math.cos(f)).toFixed(1)}" cy="${(cy + r * Math.sin(f)).toFixed(1)}" r="6.6" fill="#f2bd27"/>`;
  }
  v.innerHTML = h;
  [...v.children].forEach((c, i) => tl.fromTo(c, { attr: { r: 0 } }, { attr: { r: 6.6 }, duration: 0.25 }, u - 0.4 + (i / N) * 1.7));
  const cap = s.pon(`<div class="abs" style="left:${cx - 112}px;top:${cy - 112}px;width:224px;height:224px;border-radius:50%;background:var(--marfil);color:var(--marino);display:grid;place-items:center">${ic("graduation-cap", 140, 1.7)}</div>`);
  pop(pon(cap, `<div class="abs" style="inset:0"></div>`), s.t0 + 0.5, 0.8);
  tl.fromTo(cap, { scale: 0 }, { scale: 2, duration: 0.45, ease: "back.out(1.6)" }, s.t0 + 0.45);
  tl.to(cap, { scale: 1, duration: 0.5, ease: "power3.inOut" }, u - 0.7);
  const mal = s.pon(`<div class="abs" style="left:${cx + 80}px;top:${cy + 70}px">${icp("briefcase", 130, "#a43e3e")}</div>`);
  pop(mal, s.t("practica") - 0.1, 0.8);
  tl.to(mal, { x: -30, y: -30, scale: 0.8, duration: 0.5, ease: "power3.inOut" }, u - 0.7);
});

/* ── Reemplazable: convenios de la admisión 2027 ─────────────── */
escena("convenio", { fondo: "verde", paso: "lado", nota: "INACAP y Duoc UC, admisión 2027. Revisado el 31 de dic. de 2026.<br>Pide a cada institución la lista de carreras y ramos" }, (s) => {
  entra(s.pon(`<div class="abs h1" style="left:90px;top:236px;font-size:100px;color:var(--marino)">¿Seguir después?</div>`), s.t0 + 0.2);
  const v = s.pon(`<div class="abs fila" style="left:0;right:0;top:620px;justify-content:center;gap:50px;color:var(--marino)">${icp("school", 270, "#136a66")}${ic("arrow-right", 150, 2.4)}${icp("university", 270, "#17375e")}</div>`);
  entra(v, s.t0 + 0.4, "izq");
  sale(v, s.t("10") - 0.4, 0.2);
  [["INACAP", 10, "10", 366], ["Duoc UC", 5, "5", 646]].forEach(([x, n, w, y]) => {
    const t = s.t(w) - 0.2;
    const e = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:${y}px;height:262px;color:var(--marino);padding:24px 40px"><div class="fila" style="gap:30px"><div class="num" style="font-size:140px;width:170px;color:var(--verde-t)"></div><div><div class="h3" style="font-size:44px;font-weight:650">colegios con</div><div class="h2 nom" style="font-size:74px">${x}</div></div></div><div class="ps" style="display:flex;justify-content:space-between;margin-top:18px"></div></div>`);
    entra(e, t, "izq");
    cuenta($(".num", e), t, n);
    fx("toque", t, 0.9);
    for (let k = 0; k < 14; k++) {
      const p = pon($(".ps", e), `<div style="color:#c3ccd5">${ic("school", 52, 2.2)}</div>`);
      if (k < n) tl.to(p, { color: "#136a66", duration: 0.15 }, t + 0.25 + k * 0.06);
    }
  });
  /* Lo que ofrece el convenio se lee en pantalla, con su condición. */
  const r = s.t("duoc") + 0.1;
  const c = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:936px;height:464px;background:var(--marino);color:#fff"></div>`);
  entra(c, r);
  fx("toque", r, 0.8);
  pon(c, `<div class="abs h2" style="left:590px;top:34px;font-size:80px;color:var(--senal);white-space:nowrap">Podrías convalidar ramos</div>`);
  pon(c, `<div class="abs h3" style="left:590px;top:130px;font-size:49px;white-space:nowrap">según tu especialidad, carrera y convenio</div>`);
  const f = pon(c, `<div class="abs fila" style="left:590px;width:900px;top:222px;height:200px;border-radius:26px;background:#24507f;padding:0 34px;gap:32px"><span style="color:var(--senal)">${ic("list-checks", 104, 2)}</span><div><div class="h3" style="font-size:49px">Piden promedio 5,0 o más</div><div class="txt" style="margin-top:10px;font-size:35px;line-height:1.25">sin reprobar la especialidad. En INACAP,<br>tampoco Lenguaje ni Matemática.</div></div></div>`);
  entra(f, r + 0.7, "izq");
  fx("toque", r + 0.7, 0.8);
});

escena("sitio", { fondo: "cielo", paso: "lado", nota: "Colegio de ejemplo. Datos: MINEDUC, 2023 a 2026" }, (s) => {
  entra(s.pon(`<div class="abs fila" style="left:90px;top:236px;gap:28px;color:var(--marino)">${icp("graduation-cap", 136)}<div><div class="h1" style="font-size:92px">Cada colegio</div><div class="txt" style="margin-top:6px;font-weight:700;font-size:36px;color:var(--cielo-t)">Este es un ejemplo</div></div></div>`), s.t0 + 0.2, "izq");
  const tel = telefono(s, { y: 412 });
  let p = tel.pagina("ficha-tecnico", 0, 1000).en(78);
  p.marca(24, 201, 300, 46, s.t("que", 1) - 0.1);
  p = tel.pagina("ficha-tecnico", 3500, 4300, { en: s.t("donde") - 0.3 }).en(3615);
  p.marca(24, 3650, 344, 196, s.t("practican") - 0.05);
  p = tel.pagina("ficha-tecnico", 1400, 2300, { en: s.t("cuantos") - 0.3 }).en(1509);
  p.marca(20, 1601, 350, 118, s.t("siguen") - 0.1);
  /* El ejemplo muestra una sola fila: ningún colegio queda como mejor ni peor. */
  const f = s.pon(`<div class="abs fila" style="left:-500px;right:-500px;top:1086px;height:314px;gap:44px;padding-left:590px;background:var(--marino);color:#fff">${ic("scale", 130, 1.8, "#f2bd27")}<div class="h2" style="font-size:66px">Comparado con<br>colegios similares</div></div>`);
  tl.fromTo(f, { y: 330 }, { y: 0, duration: 0.3, ease: "power3.out" }, s.t("cuantos") - 0.6);
});

escena("caminos", { fondo: "marino" }, (s) => {
  const a = s.pon(`<div class="abs" style="inset:0"></div>`);
  const q = pon(a, `<div class="abs h1" style="left:90px;top:258px;font-size:112px">¿Y si hago otra cosa?</div>`);
  gsap.set(q, { fontSize: 98 });
  entra(q, s.t0 + 0.2);
  sale(q, s.t("tambien") - 0.3, 0.15);
  entra(pon(a, `<div class="abs h1" style="left:90px;top:258px;font-size:112px">Todos son caminos</div>`), s.t("tambien") - 0.15);
  poste(a, 430, [s.t0 + 0.35, s.t("trabajar") - 0.1, s.t("prepararse") - 0.1, s.t("entrar") - 0.1]);
  const t = s.t("ningun") - 0.3;
  const g = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:0;height:1400px;background:var(--senal);color:var(--marino)"></div>`);
  tl.fromTo(g, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.4, ease: "power3.inOut" }, t);
  fx("pase", t, 0.6);
  const n = pon(g, `<div class="abs c num" style="left:500px;width:1080px;top:380px;font-size:420px">%</div>`);
  entra(n, t + 0.2);
  tacha(g, s.t("porcentaje") + 0.2, "left:700px;top:560px;width:680px;height:34px;rotate:-24deg;border-radius:17px", "#a43e3e");
  fx("toque", s.t("porcentaje") + 0.25, 1);
  entra(pon(g, `<div class="abs c h1" style="left:500px;width:1080px;top:850px;font-size:150px">Decides tú</div>`), s.t("decide") - 0.15);
  entra(pon(g, `<div class="abs c h3" style="left:500px;width:1080px;top:1030px;font-size:56px;font-weight:650">Un porcentaje no decide por ti</div>`), s.t("decide") + 0.15);
});

escena("cierre", { fondo: "marino" }, (s) => {
  const a = s.pon(`<div class="abs" style="inset:0"></div>`);
  const t = s.t("hay") - 0.35;
  entra(pon(a, `<div class="abs h1" style="left:90px;top:262px;font-size:116px">Para elegir bien</div>`), s.t0 + 0.2);
  [["house", "Conversen<br>en la casa", "conversen"], ["split", "Miren más de<br>una opción", "miren"], ["school", "Pregunten en<br>el colegio", "pregunten"]].forEach(([i, x, w], k) => {
    const e = pon(a, `<div class="abs fila" style="left:90px;right:90px;top:${450 + k * 300}px;height:270px;border-radius:34px;background:var(--marfil);color:var(--marino);padding:0 50px;gap:44px">${icp(i, 170, ["#236887", "#7a5200", "#136a66"][k])}<div class="h2" style="font-size:80px">${x}</div></div>`);
    entra(e, s.t(w) - 0.15, "izq");
    fx("toque", s.t(w) - 0.05, 0.9);
  });
  sale(a, t - 0.05, 0.25);
  cierre(s, { t: t + 0.05, frase: "Hay tiempo para elegir bien" });
});
