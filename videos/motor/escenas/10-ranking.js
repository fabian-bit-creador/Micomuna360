/* 10 · ¿Qué colegio va primero?
   Las listas salen de rankings.mjs, con el mismo código de la página. Los tres
   primeros van con tarjetas iguales y cada lista dice que es un ejemplo. */
const R = D.rankings;
const DATO = {
  "matematica-2m": { t: "Matemática", c: "2° medio", i: "ruler", u: "puntos", m: "Cuánto dominan<br>de matemática" },
  "lectura-4b": { t: "Lectura", c: "4° básico", i: "book-open", u: "puntos", m: "Cuánto comprenden<br>de lo que leen" },
  "convivencia-8b": { t: "Convivencia", c: "8° básico", i: "heart-handshake", u: "de 100", m: "Si hay respeto,<br>orden y seguridad" },
  "estudian-ch": { t: "Seguir estudiando", c: "Liceo científico-humanista", i: "university", u: "sigue<br>estudiando", p: 1, m: "Cuántos entraron a estudiar<br>al año siguiente" },
};
const placa = (n, t) => `<div class="icp num" style="width:${t}px;height:${t}px;font-size:${t * 0.68}px;letter-spacing:0;line-height:1">${n}</div>`;

/* Una lista de ejemplo: cada tarjeta entra cuando se dice su nombre. */
function lista10(s, id, n, voces, tam = 104) {
  const d = DATO[id], r = R.ejemplos[id];
  entra(s.pon(`<div class="abs etq" style="right:60px;top:139px;background:#fff;border:3px solid var(--borde);color:var(--tinta);font-size:28px">Ejemplo ${n} de 4</div>`), s.t0 + 0.3, "der", 0.4);
  entra(s.pon(`<div class="abs fila" style="left:90px;right:60px;top:232px;gap:32px;color:var(--marino)">${icp(d.i, 160)}<div><div class="h1" style="font-size:${tam}px;white-space:nowrap">${d.t}</div><div class="h3" style="margin-top:12px;font-size:46px;color:var(--cielo-t)">${d.c}</div></div></div>`), s.t0 + 0.15, "izq", 0.4);
  const y0 = 440, paso = 316, alto = 292;
  r.tres.forEach((_, k) => entra(s.pon(`<div class="abs" style="left:90px;right:90px;top:${y0 + k * paso}px;height:${alto}px;border-radius:26px;background:rgba(23,55,94,.05);border:4px dashed #aebbc8"></div>`), s.t0 + 0.35 + k * 0.1));
  /* Mientras se anuncia la lista, qué mide. */
  const m = s.pon(`<div class="abs c" style="left:90px;right:90px;top:${y0 + paso}px;height:${alto}px;color:var(--marino);display:grid;place-content:center;gap:16px"><div class="txt" style="font-size:36px;font-weight:650;color:var(--gris)">Qué mide</div><div class="h2" style="font-size:66px">${d.m}</div></div>`);
  entra(m, s.t0 + 0.5);
  sale(m, s.t(...[].concat(voces[0])) - 0.2, 0.2);
  r.tres.forEach((e, k) => {
    const t = s.t(...[].concat(voces[k])) - 0.15;
    const empate = r.tres.filter((o) => o.lugar === e.lugar).length > 1;
    const chip = e.similares === "mayor" ? `${ic("arrow-up", 32, 3)}Más alto que similares` : empate ? "Empate" : "";
    const c = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:${y0 + k * paso}px;height:${alto}px;padding:0 34px;gap:30px;color:var(--marino)">${placa(e.lugar, 150)}<div style="flex:1"><div class="h3" style="font-size:45px">${e.nombre}</div>${chip ? `<div class="etq" style="margin-top:18px;padding:10px 16px;font-size:27px;background:#d8eceb;color:var(--verde-t)">${chip}</div>` : ""}</div><div class="c" style="width:190px"><div class="num v" style="font-size:112px;letter-spacing:-.01em"></div><div class="txt" style="margin-top:12px;font-size:32px;font-weight:650;color:var(--gris)">${d.u}</div></div></div>`);
    entra(c, t, "izq", 0.4);
    cuenta($(".v", c), t, e.valor, { f: (v) => Math.round(v) + (d.p ? "%" : "") });
    fx("toque", t + 0.05, 0.9);
    /* La que se está nombrando lleva el borde amarillo. */
    tl.fromTo(c, { outline: "0px solid #f2bd27" }, { outline: "10px solid #f2bd27", duration: 0.2 }, t + 0.1);
    tl.to(c, { outline: "0px solid #f2bd27", duration: 0.2 }, k < 2 ? s.t(...[].concat(voces[k + 1])) - 0.15 : s.fin);
  });
}

escena("gancho", { fondo: "marino", nota: "Cálculo de MiComuna360 con datos de la Agencia de Calidad<br>de la Educación y del MINEDUC. Incluye empates." }, (s) => {
  const h = s.pon(`<div class="abs h1" style="left:80px;right:60px;top:256px;font-size:140px;line-height:.98;white-space:nowrap">¿Qué colegio<br>va primero?</div>`);
  tl.fromTo(h, { y: 26 }, { y: 0, duration: 0.5, ease: "back.out(1.6)" }, 0);
  /* Los que van primero en alguna lista pasan por el lugar 1. */
  const d = s.t("depende") - 0.1, l = s.t("22") - 0.2, alto = 300;
  const caja = s.pon(`<div class="abs fila" style="left:80px;right:80px;top:680px;height:${alto}px;gap:0;background:#fff;border-radius:30px;overflow:hidden;color:var(--marino)"><div style="width:${alto}px;height:${alto}px;background:var(--senal);display:grid;place-items:center;flex:none"><div class="num" style="font-size:250px;line-height:.8">1</div></div><div class="rueda" style="align-self:flex-start"></div></div>`);
  const orden = R.primeros.map((_, i) => R.primeros[(i * 5 + 7) % R.primeros.length]);
  const rueda = $(".rueda", caja);
  rueda.innerHTML = [...orden, "Depende de<br>qué mires"].map((n, i) => `<div style="height:${alto}px;width:620px;padding:0 44px;display:flex;align-items:center"><div class="${i === orden.length ? "h2" : "h3"}" style="font-size:${i === orden.length ? 88 : 62}px">${n}</div></div>`).join("");
  tl.fromTo(rueda, { y: 0 }, { y: -alto * orden.length, duration: d + 0.25 - 0.25, ease: "power1.inOut" }, 0.25);
  for (let k = 0; k < 6; k++) fx("toque", 0.45 + k * 0.36, 0.45);
  fx("toque", d + 0.2, 1);
  const flecha = s.pon(`<div class="abs c" style="left:80px;right:80px;top:1060px"></div>`);
  ["ruler", "book-open", "heart-handshake", "university"].forEach((i, k) => {
    const e = pon(flecha, `<div class="abs" style="left:${k * 235}px;top:0">${icp(i, 200, ["#1e8e89", "#236887", "#a43e3e", "#24507f"][k])}</div>`);
    pop(e, d + 0.35 + k * 0.12, 0.6);
  });
  sale(caja, l - 0.1, 0.2);
    tl.to(h, { scale: 0.62, transformOrigin: "0 0", duration: 0.35, ease: "power3.inOut" }, l - 0.15);
  const dos = s.t("12") - 0.2;
  sale(flecha, dos - 0.05, 0.2);
  [[80, R.listas, "listas, una por<br>dato y curso", l], [560, R.primeros.length, "colegios van<br>primero en alguna", dos]].forEach(([x, n, y, t], k) => {
    const e = s.pon(`<div class="abs" style="left:${x}px;top:470px;width:450px"><div class="num" style="font-size:230px;${k ? "color:var(--senal)" : ""}"></div><div class="h3" style="margin-top:18px;font-size:46px">${y}</div></div>`);
    entra(e, t, "izq", 0.4);
    cuenta($(".num", e), t + 0.05, n);
    fx("toque", t + 0.1, 1);
  });
  R.primeros.forEach((n, k) => {
    const c = k % 2, f = k >> 1;
    entra(s.pon(`<div class="abs fila" style="left:${80 + c * 466}px;top:${826 + f * 92}px;width:454px;height:82px;border-radius:14px;background:#fff;color:var(--marino);padding:0 22px"><div class="h3" style="font-size:31px;line-height:1.05">${n}</div></div>`), dos + 0.3 + k * 0.08, "abajo", 0.3);
    if (k % 3 === 0) fx("toque", dos + 0.3 + k * 0.08, 0.5);
  });
});

const n10 = (id) => R.ejemplos[id].colegios;
escena("matematica", { fondo: "cielo", nota: `Simce Matemática 2° medio, 2025: Agencia de Calidad.<br>Van los 3 primeros de ${n10("matematica-2m")} colegios con este dato.` }, (s) => lista10(s, "matematica-2m", 1, ["nocedal", "san", "bicentenario"], 118));
escena("lectura", { fondo: "marfil", nota: `Simce Lectura 4° básico, 2025: Agencia de Calidad.<br>Van los 3 primeros de ${n10("lectura-4b")} colegios con este dato.` }, (s) => lista10(s, "lectura-4b", 2, ["jorge", "almendral", "presidente"], 118));
escena("convivencia", { fondo: "verde", nota: `Clima de convivencia 8° básico, 2025: Agencia de Calidad.<br>Van los 3 primeros de ${n10("convivencia-8b")} colegios con este dato.` }, (s) => lista10(s, "convivencia-8b", 3, ["huenecito", "pablo", "san"], 118));
escena("despues", { fondo: "papel", nota: `Egresados de 2023 a 2025: MINEDUC. Cálculo de MiComuna360.<br>Van los 3 primeros de ${n10("estudian-ch")} colegios con este dato.` }, (s) => lista10(s, "estudian-ch", 4, ["alto", "san", "presidente"], 84));

escena("orden", { fondo: "marino" }, (s) => {
  const a = s.t("cambia") - 0.2, o = s.t("cambia", 2) - 0.1, p = s.t("por") - 0.2;
  let y = 236;
  Object.entries(R.ejemplos).forEach(([id, r], k) => {
    const d = DATO[id], uno = r.tres.filter((e) => e.lugar === 1).map((e) => e.nombre), alto = uno.length > 1 ? 246 : 194;
    const f = s.pon(`<div class="abs tarj fila" style="left:70px;right:70px;top:${y}px;height:${alto}px;padding:0 30px;gap:28px;color:var(--marino)"><div class="i">${icp(d.i, 124)}</div><div style="width:250px"><div class="h3" style="font-size:42px">${d.t}</div><div class="txt" style="margin-top:8px;font-size:29px;line-height:1.15;color:var(--gris)">${id === "estudian-ch" ? "Después del liceo" : d.c}</div></div><div class="u fila" style="flex:1;gap:22px"><div class="c" style="width:${uno.length > 1 ? 112 : 66}px"><div class="num" style="font-size:120px;letter-spacing:0;color:#2a6fbb">1</div>${uno.length > 1 ? `<div style="margin-top:10px;font:700 27px/1 'Public Sans';color:var(--cielo-t)">Empate</div>` : ""}</div><div class="h3" style="font-size:39px;line-height:1.08;text-wrap:balance">${uno.map((x, j) => `<div style="${j ? "margin-top:9px;padding-top:9px;border-top:4px solid var(--borde)" : ""}">${x}</div>`).join("")}</div></div></div>`);
    y += alto + 20;
    entra(f, s.t0 + 0.12 + k * 0.08, "izq", 0.4);
    tl.fromTo($(".i", f), { scale: 1 }, { scale: 1.14, duration: 0.16, yoyo: true, repeat: 1 }, a + k * 0.13);
    entra($(".u", f), o + k * 0.13, "der", 0.35);
    fx("toque", o + k * 0.13, 0.8);
  });
  const b = s.pon(`<div class="abs fila" style="left:70px;right:70px;top:1156px;height:200px;border-radius:26px;background:var(--senal);color:var(--marino);justify-content:center;gap:36px"><div class="h2 x" style="font-size:88px;white-space:nowrap;position:relative">Puntaje total</div></div>`);
  entra(b, p, "abajo", 0.4);
  fx("toque", p, 1);
  tacha($(".x", b), s.t("puntaje") + 0.15, "left:-16px;right:-16px;top:44px", "#a43e3e");
});

escena("tuyo", { fondo: "cielo", nota: "Pantallas de MiComuna360. El colegio elegido es un ejemplo." }, (s) => {
  entra(s.pon(`<div class="abs fila" style="left:90px;top:236px;gap:28px;color:var(--marino)">${icp("pointer", 128)}<div class="h1" style="font-size:112px">Te toca a ti</div></div>`), s.t0 + 0.2, "izq");
  const tel = telefono(s, { y: 402 });
  const p = tel.pagina("ranking", 0, 1500).en(92);
  const q = s.t("elige") - 0.35, c = s.t("curso") - 0.1, b = s.t("busca"), u = s.t("te", 3) - 0.1;
  p.ve(398, q, 0.6);
  p.toca(85, 591, s.t("importa") - 0.05).parche("ranking-elegido", 17, 415, 356, 340, s.t("importa") + 0.05);
  p.ve(715, c - 0.5, 0.45);
  p.toca(170, 830, c).parche("ranking-elegido", 17, 800, 356, 58, c + 0.1);
  p.toca(195, 1002, b + 0.05).parche("ranking-elegido", 17, 950, 356, 76, b + 0.2);
  const f = tel.pagina("ranking-elegido", 2500, 3900, { en: u }).en(D.pos["ranking-elegido"]["#tu-colegio"] - 10);
  f.ve(D.pos["ranking-elegido"]["#tu-colegio"] + 330, u + 0.9, 1.5);
});

escena("consejo", { fondo: "marfil", nota: "Colegios similares: Agencia de Calidad; en PAES y egresados,<br>MiComuna360. Ejemplo: Simce Lectura 4° básico, 2025." }, (s) => {
  entra(s.pon(`<div class="abs fila" style="left:90px;top:236px;gap:28px;color:var(--marino)">${icp("lightbulb", 128)}<div class="h1" style="font-size:112px">Un consejo</div></div>`), s.t0 + 0.15, "izq");
  const m = s.t("mira") - 0.2, l = s.t("lo") - 0.2, u = s.t("unos") - 0.3;
  const g = s.pon(`<div class="abs" style="inset:0"></div>`);
  const e = pon(g, `<div class="abs fila" style="left:90px;right:90px;top:440px;height:250px;border-radius:30px;background:#d8eceb;color:var(--verde-t);justify-content:center;gap:34px">${ic("trending-up", 150, 2.6)}<div class="h1" style="font-size:150px;white-space:nowrap">Más alto</div></div>`);
  entra(e, m, "izq", 0.4);
  tl.fromTo(e, { outline: "0px solid #f2bd27" }, { outline: "12px solid #f2bd27", duration: 0.25 }, s.t("mas") - 0.05);
  fx("toque", s.t("mas") - 0.05, 1);
  const v = pon(g, `<div class="abs" style="left:90px;right:90px;top:760px;height:560px"></div>`);
  entra(pon(v, `<div class="abs tarj c" style="left:0;top:0;width:330px;height:420px;color:var(--marino)"><div style="display:grid;place-items:center;height:270px">${ic("school", 210, 1.5)}</div><div class="h3" style="font-size:50px">Este<br>colegio</div></div>`), l);
  pop(pon(v, `<div class="abs c h2" style="left:345px;width:100px;top:160px;font-size:64px;color:var(--gris)">con</div>`), l + 0.25, 0);
  entra(pon(v, `<div class="abs tarj c" style="left:460px;top:0;width:440px;height:420px;color:var(--marino)"><div style="display:flex;justify-content:center;align-items:center;gap:22px;height:270px">${["", "", ""].map(() => ic("school", 112, 1.6)).join("")}</div><div class="h3" style="font-size:50px">Los de familias<br>parecidas</div></div>`), s.t("colegios") - 0.15, "der", 0.4);
  fx("toque", s.t("colegios") - 0.1, 0.9);
  sale(g, u, 0.2);
  const dos = R.ejemplos["lectura-4b"].tres.slice(1);
  dos.forEach((x, k) => {
    const c = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:${440 + k * 290}px;height:262px;padding:0 44px;gap:44px;color:var(--marino)">${placa(x.lugar, 160)}<div class="num" style="font-size:210px;letter-spacing:-.01em">${x.valor}</div><div class="h3" style="font-size:54px;color:var(--gris)">puntos</div></div>`);
    entra(c, u + 0.15 + k * 0.18, k ? "der" : "izq", 0.4);
    fx("toque", u + 0.2 + k * 0.18, 0.9);
  });
  const b = s.pon(`<div class="abs c h2" style="left:90px;right:90px;top:1050px;height:250px;border-radius:26px;background:var(--marino);color:#fff;font-size:78px;display:grid;place-items:center"><div>Casi iguales:<br><span style="color:var(--senal)">${dos[0].valor - dos[1].valor} punto</span> no es diferencia</div></div>`);
  entra(b, s.t("no") - 0.15, "abajo", 0.4);
  fx("toque", s.t("no") - 0.1, 1);
});

escena("falta", { fondo: "terra", nota: `${R.colegios} de los ${R.total} colegios tienen dato en al menos una lista:<br>Agencia de Calidad de la Educación y MINEDUC.` }, (s) => {
  entra(s.pon(`<div class="abs h1" style="left:90px;right:60px;top:250px;font-size:124px;color:var(--marino)">¿No aparece<br>el tuyo?</div>`), s.t0 + 0.15, "izq");
  const m = s.t("no", 2) - 0.2, a = s.t("algunos") - 0.3;
  const faltan = new Set(Array.from({ length: R.total - R.colegios }, (_, i) => (i * 27 + 5) % R.total));
  for (let k = 0; k < R.total; k++) {
    const x = 90 + (k % 17) * 53.4, y = 550 + Math.floor(k / 17) * 64;
    const p = s.pon(`<div class="abs" style="left:${x}px;top:${y}px;width:44px;height:44px;border-radius:50%;background:var(--marino);border:6px solid var(--marino)"></div>`);
    tl.fromTo(p, { scale: 0 }, { scale: 1, duration: 0.25, ease: "back.out(2)" }, s.t0 + 0.35 + k * 0.009);
    if (faltan.has(k)) tl.to(p, { backgroundColor: "#f5e3e3", borderColor: "#a43e3e", duration: 0.25 }, a + 0.15);
  }
  const b = s.pon(`<div class="abs h2" style="left:90px;right:90px;top:840px;height:220px;border-radius:26px;background:var(--marino);color:#fff;font-size:78px;padding:28px 44px">No quiere decir<br>que <span style="color:var(--senal)">le vaya mal</span></div>`);
  entra(b, m, "izq", 0.4);
  fx("toque", m, 1);
  const c = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:1084px;height:250px;padding:0 42px;gap:40px;color:var(--marino)">${icp("ruler", 160, "#a43e3e")}<div class="h2" style="font-size:68px">A algunos no se<br>les mide ese dato</div></div>`);
  entra(c, a, "der", 0.4);
  fx("toque", a, 0.9);
});

escena("cierre", { fondo: "marino" }, (s) => {
  const h = s.pon(`<div class="abs fila" style="left:90px;top:236px;gap:28px">${icp("search", 128, "#1e8e89")}<div class="h1" style="font-size:112px">Búscalo</div></div>`);
  entra(h, s.t0 + 0.15, "izq");
  const tel = telefono(s, { y: 402 });
  const p = tel.pagina("colegios-inicio", 0, 844).en(190), c = s.t("colegios") - 0.1;
  p.marca(18, 451, 354, 64, s.t("en", 2) - 0.6);
  p.toca(195, 483, c);
  tel.pagina("ranking", 0, 1000, { en: c + 0.2 }).en(92);
  const u = s.t("en", 3) - 0.3;
  sale(h, u, 0.2);
  tl.to(tel.el, { y: 1300, duration: 0.45, ease: "power3.in" }, u - 0.05);
  cierre(s, { t: u + 0.3, frase: "¿En qué lugar quedó el tuyo?" });
});
