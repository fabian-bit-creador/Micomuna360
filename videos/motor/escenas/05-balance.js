/* 5 · ¿Cómo está la plata de la comuna? */
escena("gancho", { fondo: "marino", nota: "Ingresos y gastos del municipio, 2025 (SINIM): gastó 4,9 % más de lo que recibió" }, (s) => {
  const lado = (x, txt, n, t, col) => {
    const e = s.pon(`<div class="abs" style="left:${x}px;top:262px;width:430px"><div class="h3" style="color:#c3d2e0">${txt}</div><div class="num" style="font-size:210px;margin-top:22px;color:${col}"></div></div>`);
    cuenta($(".num", e), t, n, { f: (v) => "$" + Math.round(v) });
    return e;
  };
  lado(90, "Recibió", 100, 0, "#fff");
  const g = s.t("105") - 0.25;
  entra(lado(560, "Gastó", 105, g, "#fff"), g - 0.2, "der");
  fx("toque", g + 0.3, 1);
  /* Cada moneda es un peso: las cinco de abajo no estaban. */
  const r = s.pon(`<div class="abs" style="left:90px;top:640px;width:900px;display:grid;grid-template-columns:repeat(15,1fr);gap:14px"></div>`);
  const mon = (c, b) => `<i style="aspect-ratio:1;border-radius:50%;background:${c};border:5px solid ${b};display:grid;place-items:center;font:800 26px/1 Archivo;font-style:normal;color:rgba(23,55,94,.65)">$</i>`;
  for (let k = 0; k < 105; k++) {
    const x = pon(r, mon(k < 100 ? "#67b7d1" : "#f2bd27", k < 100 ? "#a9d6e5" : "#ffe08a"));
    if (k < 100) tl.fromTo(x, { scale: 0.3, opacity: 0.25 }, { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(2)" }, 0.2 + k * 0.022);
    else { tl.fromTo(x, { y: -700, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "bounce.out" }, g + 0.35 + (k - 100) * 0.09); }
  }
  const q = s.t("alarmarse") - 0.55;
  const p = s.pon(`<div class="abs h1" style="left:90px;top:1175px;font-size:112px;color:var(--senal);white-space:nowrap">¿Hay que alarmarse?</div>`);
  gsap.set(p, { fontSize: 104 });
  entra(p, q);
});

escena("contexto", { fondo: "papel", nota: "Fuente: SINIM (SUBDERE), 2025 · Región Metropolitana" }, (s) => {
  titulo(s, "Primero,<br>el contexto", s.t0 + 0.2);
  const r = s.pon(`<div class="abs" style="left:90px;top:530px;width:900px;display:grid;grid-template-columns:repeat(13,1fr);gap:14px"></div>`);
  const t = s.t("42") - 0.15;
  for (let k = 0; k < 52; k++) {
    const x = pon(r, `<div style="aspect-ratio:1;border-radius:14px;background:#dde3e9;display:grid;place-items:center;color:#fff">${ic("landmark", 34, 2.2)}</div>`);
    tl.fromTo(x, { scale: 0 }, { scale: 1, duration: 0.25, ease: "back.out(2)" }, s.t0 + 0.4 + k * 0.022);
    if (k < 42) tl.to(x, { backgroundColor: "#17375e", duration: 0.12 }, t + k * 0.024);
    if (k === 0) tl.to(x, { backgroundColor: "#f2bd27", color: "#17375e", duration: 0.15 }, t);
  }
  const n = s.pon(`<div class="abs fila" style="left:90px;top:900px;gap:40px;color:var(--marino);align-items:flex-end"><div class="num" style="font-size:270px"></div><div class="h2" style="padding-bottom:6px;font-size:68px">de 52 comunas<br>también gastaron<br>más</div></div>`);
  entra(n, t);
  cuenta($(".num", n), t, 42);
  fx("toque", t + 0.9, 1);
  const e = s.pon(`<div class="abs txt fila" style="left:90px;top:1240px;gap:20px;font-weight:700">${`<i style="width:44px;height:44px;border-radius:10px;background:var(--senal)"></i>`}La Pintana es una de ellas</div>`);
  entra(e, s.t("solo") - 0.6);
});

const SENALES = [["hand-coins", "Dependencia del Fondo Común"], ["trending-up", "Ritmo del gasto"], ["heart-pulse", "Aporte municipal a salud"], ["wallet", "Gasto sobre los ingresos"], ["receipt-text", "Gastos fijos"], ["sparkles", "Recaudación propia"]];
escena("senales", { fondo: "marfil", paso: "lado", nota: "Esquema de la regla: cada barra representa una comuna" }, (s) => {
  const tel = telefono(s, { y: 262 });
  tel.pagina("balance", 0, 2600).en(130).ve(1125, s.t("balance") + 0.3, 1.1);
  tl.to(tel.el, { y: 1300, duration: 0.4, ease: "power3.in" }, s.t("6") - 0.55);
  const a = s.pon(`<div class="abs" style="inset:0"></div>`);
  entra(pon(a, `<div class="abs h1" style="left:90px;top:258px;color:var(--marino);font-size:112px">6 señales</div>`), s.t("6") - 0.1);
  SENALES.forEach(([i, x], k) => {
    const f = pon(a, `<div class="abs tarj fila" style="left:90px;right:90px;top:${410 + k * 158}px;height:140px;padding:0 30px;gap:30px;color:var(--marino)">${icp(i, 96)}<div class="h3" style="font-size:48px;white-space:nowrap">${x}</div></div>`);
    entra(f, s.t("6") + 0.1 + k * 0.42, "izq", 0.4);
    fx("toque", s.t("6") + 0.1 + k * 0.42, 0.6);
  });
  const t = s.t("si", 1) - 0.25;
  sale(a, t - 0.15, 0.2);
  s.desde = t;
  const b = s.pon(`<div class="abs" style="inset:0"></div>`);
  entra(pon(b, `<div class="abs h1" style="left:90px;top:258px;color:var(--marino)">Una misma regla<br>para las 52</div>`), t + 0.1);
  const y = 960;
  const c = s.t("cuarto") - 0.15;
  const z = pon(b, `<div class="abs" style="left:762px;top:${y - 300}px;width:240px;height:470px;border-radius:26px;background:#f5e3e3;border:5px solid var(--terra);transform-origin:50% 100%"></div>`);
  tl.fromTo(z, { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.5, ease: "back.out(1.3)" }, c);
  fx("toque", c + 0.1, 0.9);
  for (let k = 0; k < 52; k++) {
    const h = 90 + k * 3.2;
    const e = pon(b, `<i class="abs" style="left:${84 + k * 17.6}px;top:${y - h + 80}px;width:11px;height:${h}px;border-radius:6px;background:#8a97a5;transform-origin:50% 100%"></i>`);
    tl.fromTo(e, { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: "power3.out" }, t + 0.3 + k * 0.014);
    if (k >= 39) tl.to(e, { backgroundColor: "#c95b5b", duration: 0.15 }, c + 0.15 + (k - 39) * 0.02);
  }
  entra(pon(b, `<div class="abs txt" style="left:90px;top:${y + 104}px;color:var(--gris)">menos expuesta</div>`), t + 0.6);
  entra(pon(b, `<div class="abs c" style="left:762px;width:240px;top:${y + 104}px;color:var(--terra-t);font:700 32px/1.2 'Public Sans'">más expuesta</div>`), c + 0.2);
  pop(pon(b, `<div class="abs c h2" style="left:762px;width:240px;top:${y - 280}px;color:var(--terra-t)">Alto</div>`), s.t("alto") - 0.15, 1);
  entra(pon(b, `<div class="abs h3" style="left:90px;top:1200px;right:90px;color:var(--marino)">El cuarto más expuesto de la región queda en «alto»</div>`), s.t("region") - 0.2);
});

const senal = (s, y, i, x, v, sub, nivel, t, alto = 300) => {
  const n = { alto: ["Alto", "triangle-alert"], medio: ["Medio", "circle-help"], bajo: ["Bajo", "circle-check"] }[nivel];
  const e = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:${y}px;height:${alto}px;padding:26px 36px"><div class="fila" style="gap:30px">${icp(i, 104, nivel === "bajo" ? "#136a66" : "")}<div style="flex:1"><div class="h3" style="font-size:47px;color:var(--marino)">${x}</div></div></div><div style="display:flex;align-items:flex-end;justify-content:space-between;margin-top:14px"><div><div class="h1 v" style="font-size:80px;color:var(--marino)">${v}</div>${sub ? `<div class="txt" style="font-size:33px;color:var(--gris);margin-top:4px">${sub}</div>` : ""}</div><span class="etq ${nivel}" style="font-size:38px;padding:16px 24px">${ic(n[1], 40, 2.4)}${n[0]}</span></div></div>`);
  entra(e, t, "der");
  tl.fromTo($(".etq", e), { scale: 0 }, { scale: 1, duration: 0.35, ease: "back.out(2.4)" }, t + 0.35);
  fx("toque", t + 0.35, 0.9);
  return e;
};
escena("alto", { fondo: "terra", nota: "Fuente: SINIM (SUBDERE), 2025. Señales calculadas por MiComuna360" }, (s) => {
  titulo(s, "Tres en alto", s.t0 + 0.2, "font-size:100px");
  [390, 724, 1058].forEach((y, k) => entra(s.pon(`<div class="abs" style="left:90px;right:90px;top:${y}px;height:320px;border:5px dashed #dfb9b9;border-radius:26px"></div>`), s.t("tres") + k * 0.16, "nada", 0.25));
  senal(s, 390, "hand-coins", "Depende mucho del Fondo Común", "81,2 %", "de sus ingresos propios", "alto", s.t("depende") - 0.45, 320);
  senal(s, 724, "trending-up", "El gasto crece más rápido que los ingresos", "+42 % y +19 %", "gasto e ingresos, 2023 a 2025", "alto", s.t("gasto") - 0.2, 320);
  senal(s, 1058, "heart-pulse", "La salud pide más aporte municipal", "6,5 %", "de los ingresos del municipio", "alto", s.t("salud") - 0.25, 320);
});

escena("favor", { fondo: "verde", paso: "lado", nota: "Fuente: SINIM (SUBDERE), 2023 y 2025" }, (s) => {
  const a = s.pon(`<div class="abs h1" style="left:90px;top:258px;color:var(--marino);font-size:100px">Dos al medio</div>`);
  entra(a, s.t0 + 0.2);
  [["wallet", "Gasto sobre<br>los ingresos"], ["receipt-text", "Gastos fijos"]].forEach(([i, x], k) => {
    const e = s.pon(`<div class="abs tarj" style="left:${90 + k * 460}px;top:400px;width:440px;height:330px;padding:26px 34px">${icp(i, 88)}<div class="h3" style="margin-top:16px;font-size:44px;color:var(--marino);height:104px">${x}</div><span class="etq medio">${ic("circle-help", 34, 2.4)}Medio</span></div>`);
    entra(e, s.t("dos", 1) + k * 0.18);
    fx("toque", s.t("dos", 1) + k * 0.18, 0.7);
  });
  const t = s.t("favor") - 0.55;
  const c = s.pon(`<div class="abs" style="left:90px;right:90px;top:780px;height:580px;background:#136a66;color:#fff;border-radius:44px;padding:46px 56px"><div class="h2" style="font-size:72px">Una a favor</div><div class="num" style="font-size:260px;margin-top:52px"></div><div class="h3" style="margin-top:34px">más recaudado en la comuna<br>en dos años</div><svg class="abs" width="250" height="150" viewBox="0 0 300 180" style="right:56px;top:44px;overflow:visible"><path d="M10 170L100 105L165 130L280 15" fill="none" stroke="#f2bd27" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`);
  entra(c, t);
  traza($("svg", c), s.t("recauda") - 0.2, 1);
  cuenta($(".num", c), s.t("31") - 0.35, 31, { f: (v) => "+" + Math.round(v) + " %" });
  tl.fromTo($(".num", c), { opacity: 0 }, { opacity: 1, duration: 0.2 }, s.t("crecio") - 0.2);
  fx("toque", s.t("31") + 0.2, 1);
});

escena("resultado", { fondo: "marino", nota: "Lectura de MiComuna360 con datos de SINIM, 2025.<br>No es una clasificación oficial" }, (s) => {
  entra(s.pon(`<div class="abs txt" style="left:90px;top:270px;font-size:48px;color:#c3d2e0">Riesgo financiero del municipio</div>`), s.t0 + 0.2);
  const t = s.t("medio") - 0.15;
  const h = s.pon(`<div class="abs h1" style="left:90px;top:340px;font-size:190px">Medio-alto</div>`);
  pop(h, t, 1);
  h.style.transformOrigin = "0 50%";
  for (let k = 0; k < 5; k++) {
    const e = s.pon(`<div class="abs" style="left:${90 + k * 182}px;top:640px;width:168px;height:62px;border-radius:14px;background:#3b5d86"></div>`);
    tl.fromTo(e, { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 0.25 }, s.t0 + 0.4 + k * 0.08);
    if (k === 3) tl.to(e, { backgroundColor: "#f2bd27", duration: 0.2 }, t);
  }
  /* El marcador recorre la escala y se detiene. */
  const p = s.pon(`<div class="abs" style="left:0;top:716px;color:var(--senal)"><svg width="70" height="56" viewBox="0 0 70 56"><path d="M35 0L70 56H0Z" fill="currentColor"/></svg></div>`);
  tl.fromTo(p, { x: 100, opacity: 0 }, { x: 685, opacity: 1, duration: 1.1, ease: "back.out(1.2)" }, t - 0.95);
  entra(s.pon(`<div class="abs txt" style="left:90px;top:800px;color:#c3d2e0">Bajo</div>`), s.t0 + 0.6);
  entra(s.pon(`<div class="abs txt" style="right:90px;top:800px;color:#c3d2e0">Alto</div>`), s.t0 + 0.6);
  pop(s.pon(`<div class="abs fila" style="left:90px;right:90px;top:880px;height:96px;border-radius:20px;background:var(--senal);color:var(--marino);justify-content:center;gap:18px;white-space:nowrap"><span style="flex:none">${ic("scale", 56, 2.2)}</span><div class="h3" style="font-size:47px">Evaluación propia de MiComuna360</div></div>`), t + 0.25, 0.8);
  const a = s.pon(`<div class="abs h2" style="left:90px;top:1040px;font-size:88px;color:#8fa9c4">No es una crisis</div>`);
  entra(a, s.t("crisis") - 0.45);
  const b = s.pon(`<div class="abs h2" style="left:90px;top:1150px;right:60px;font-size:88px">Es una comuna con<br>poco margen</div>`);
  entra(b, s.t("comuna") - 0.2);
});

escena("limite", { fondo: "papel", paso: "lado" }, (s) => {
  const a = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:330px;padding:56px 50px;gap:44px;color:var(--marino)">${icp("file-text", 190)}<div class="h2">Lectura nuestra,<br>con datos oficiales</div></div>`);
  entra(a, s.t0 + 0.25, "izq");
  const b = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:760px;padding:56px 50px;gap:44px;color:var(--marino);border-color:var(--terra);border-width:6px"><div style="position:relative">${icp("users-round", 190, "#8a97a5")}</div><div class="h2">No evalúa<br>a personas</div></div>`);
  entra(b, s.t("evalua") - 0.3, "der");
  tacha($("div", b), s.t("personas") - 0.1, "left:2px;top:158px;width:236px;height:16px;rotate:-40deg");
  fx("toque", s.t("personas") - 0.1, 0.9);
});

escena("sirve", { fondo: "cielo" }, (s) => {
  const p1 = titulo(s, "¿Para qué<br>te sirve?", s.t0 + 0.2, "font-size:116px");
  sale(p1, s.t("preguntar") - 0.5, 0.2);
  titulo(s, "Para preguntar<br>mejor", s.t("preguntar") - 0.3, "font-size:116px");
  const g = (y, l, x, t, i) => {
    const e = s.pon(`<div class="burbuja fila" style="left:${l}px;top:${y}px;width:860px;gap:36px;color:var(--marino)"><span style="color:var(--verde)">${ic(i, 130, 1.7)}</span><div class="h2" style="font-size:74px">${x}</div></div>`);
    const c = pon(e, `<i style="position:absolute;${l < 100 ? "left:70px" : "right:70px"};bottom:-42px;width:0;height:0;border:22px solid transparent;border-top-color:#fff"></i>`);
    pop(e, t, 1);
    e.style.transformOrigin = l < 100 ? "10% 100%" : "90% 100%";
    return c;
  };
  g(580, 80, "¿Cuánta plata<br>quedó en caja?", s.t("cuanta") - 0.15, "piggy-bank");
  g(960, 140, "¿Cuánto se debe a<br>proveedores?", s.t("cuanto") - 0.15, "receipt-text");
});

escena("derecho", { fondo: "marfil", paso: "lado", nota: "Ley de Transparencia. El plazo se puede extender 10 días hábiles más, avisando" }, (s) => {
  titulo(s, "Pedirla es<br>tu derecho", s.t0 + 0.2, "font-size:112px");
  [["Es gratis", "coins", s.t("gratis") - 0.2], ["Sin explicar para qué", "message-circle-question", s.t("explicar") - 0.3]].forEach(([x, i, t], k) => {
    const e = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:${530 + k * 190}px;height:170px;padding:0 36px;gap:36px;color:var(--marino)">${icp(i, 116, "#136a66")}<div class="h2" style="font-size:68px">${x}</div></div>`);
    entra(e, t, k ? "der" : "izq");
    fx("toque", t + 0.1, 0.9);
  });
  const t = s.t("20") - 0.3;
  const c = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:910px;height:440px;padding:36px 40px;color:var(--marino);display:flex;gap:40px;align-items:center"><div><div class="num" style="font-size:240px"></div><div class="h3" style="margin-top:18px">días hábiles<br>para responder</div></div><div class="rj" style="flex:1;display:grid;grid-template-columns:repeat(5,1fr);gap:14px"></div></div>`);
  entra(c, t);
  cuenta($(".num", c), t, 20);
  for (let k = 0; k < 20; k++) {
    const x = pon($(".rj", c), `<i style="aspect-ratio:1;border-radius:14px;background:var(--tenue)"></i>`);
    tl.to(x, { backgroundColor: "#1e8e89", duration: 0.1 }, t + 0.2 + k * 0.055);
  }
  fx("toque", t + 1.2, 0.9);
});

escena("cierre", { fondo: "marino" }, (s) => {
  const y0 = D.pos.transparencia["#pedir-informacion"];
  const tel = telefono(s, { y: 262 });
  const p = tel.pagina("transparencia", y0 - 300, y0 + 1700).en(y0 - 10);
  p.ve(y0 + 440, s.t0 + 0.8, 0.8);
  p.marca(36, y0 + 667, 182, 42, s.t("como") - 0.1);
  p.toca(127, y0 + 688, s.t("hacerlo"));
  const t = s.t("es", 1) - 0.4;
  tl.to(tel.el, { y: 1300, duration: 0.45, ease: "power3.in" }, t - 0.1);
  cierre(s, { t: t + 0.3, frase: "Es la plata de tu comuna: pregunta" });
});
