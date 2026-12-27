/* 6 · ¿En qué destaca cada colegio?
   Las listas salen de destacados.mjs: la misma regla para los 68, en orden
   alfabético. Todas las tarjetas son iguales: no es una escala de premios. */
const L6 = D.destacados;
const AZUL = "#2a6fbb"; // «Más alto», como en el sitio
const cabeza6 = (s, icono, html, t = s.t0 + 0.15, tam = 92) => entra(s.pon(`<div class="abs fila" style="left:90px;right:70px;top:236px;gap:30px;color:var(--marino)">${icp(icono, 136)}<div class="h1" style="font-size:${tam}px">${html}</div></div>`), t, "izq");
const hueco = (s, y, h, t) => entra(s.pon(`<div class="abs" style="left:90px;right:90px;top:${y}px;height:${h}px;border-radius:26px;background:rgba(23,55,94,.05);border:4px dashed #aebbc8"></div>`), t);
const sube = (t = 48) => `<span style="display:inline-grid;place-items:center;width:${t}px;height:${t}px;border-radius:50%;background:${AZUL};color:#fff">${ic("arrow-up", t * 0.66, 3.2)}</span>`;
/* Cuatro nombres que se dicen: cada tarjeta entra con su nombre. */
function cuatro(s, lista, voces, t, detalle, y0 = 470, paso = 228) {
  lista.forEach((c, k) => hueco(s, y0 + k * paso, 204, t + k * 0.12));
  lista.forEach((c, k) => {
    const [w, n = 1] = voces[k], tk = s.t(w, n) - 0.15;
    const e = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:${y0 + k * paso}px;height:204px;padding:36px 40px 0;color:var(--marino)"><div class="h3" style="font-size:${c.nombre.length > 41 ? 42 : 46}px;white-space:nowrap">${c.nombre}</div><div class="fila det" style="margin-top:24px;gap:14px"></div></div>`);
    entra(e, tk, "izq", 0.4);
    fx("toque", tk + 0.05, 0.9);
    detalle($(".det", e), c, tk + 0.25);
  });
}
/* Lista larga: en pantalla van todos los nombres, tal como los registra el
   MINEDUC. */
function nombres(padre, lista, { t, y, alto, tam, der, d = 0.045, parte = false }) {
  const h = alto / lista.length;
  lista.forEach((c, k) => {
    const e = pon(padre, `<div class="abs fila" style="left:90px;right:90px;top:${y + k * h}px;height:${h - 8}px;background:#fff;border-radius:14px;padding:0 26px;gap:18px;color:var(--marino)"><div class="h3" style="flex:1;font-size:${tam}px;line-height:1.06;${parte ? "" : "white-space:nowrap"}">${c.nombre}</div>${der ? der(c) : ""}</div>`);
    entra(e, t + k * d, "abajo", 0.3);
  });
}

escena("gancho", { fondo: "marino", nota: "Colegios: directorio MINEDUC, 2026. Destacan en al menos un área<br>de este video: cálculo de MiComuna360 con datos oficiales." }, (s) => {
  const h = s.pon(`<div class="abs h1" style="left:80px;right:60px;top:256px;font-size:132px;line-height:.98;white-space:nowrap">¿En qué destaca<br>cada colegio?</div>`);
  tl.fromTo(h, { y: 26 }, { y: 0, duration: 0.5, ease: "back.out(1.6)" }, 0);
  const m = mapa(s.el, { alto: 830, x: 742, y: 545, relleno: "#24507f", linea: "#67b7d1", sector: "#386491", grosor: 6 });
  m.dibuja(0.1, 0.9);
  s.el.appendChild(h);
  const ps = m.puntos("colegios", 0.5, 1.4, 17).map((p) => ({ n: p.n, nodo: p.nodo, p: p.p }));
  ps.forEach((p) => { p.nodo.setAttribute("fill", "#a9c6dd"); p.nodo.setAttribute("stroke", "#17375e"); });
  const r = s.t("revisamos") - 0.15, u = s.t("casi") - 0.15;
  const a = s.pon(`<div class="abs" style="left:80px;top:800px"><div class="num" style="font-size:270px"></div><div class="h2" style="font-size:72px">colegios<br>revisados</div></div>`);
  entra(a, r, "izq");
  cuenta($(".num", a), r + 0.1, 68, { d: 0.8 });
  sale(a, u - 0.1, 0.2);
  const b = s.pon(`<div class="abs" style="left:80px;top:800px"><div class="num" style="font-size:270px;color:var(--senal)"></div><div class="h2" style="font-size:72px">destacan<br>en algo</div></div>`);
  entra(b, u + 0.1, "izq");
  cuenta($(".num", b), u + 0.15, D.enAlguna.length, { d: 0.9 });
  const si = ps.filter((p) => D.enAlguna.includes(p.n));
  si.forEach((p, k) => {
    const t = u + 0.15 + (k / si.length) * 1.1;
    tl.to(p.nodo, { attr: { r: 30, fill: "#f2bd27" }, duration: 0.25, ease: "back.out(3)" }, t);
    if (k % 6 === 0) fx("toque", t, 0.5);
  });
  si.forEach((p) => m.g.appendChild(p.nodo));
});

escena("regla", { fondo: "papel", nota: "Los datos son de la Agencia de Calidad de la Educación y del MINEDUC" }, (s) => {
  [["scale", "La misma regla", "para los 68 colegios", "misma"], ["landmark", "Datos oficiales", "comparados con colegios similares", "datos"], ["list-checks", "Orden alfabético", "de la A a la Z, sin puestos", "orden"]].forEach(([i, x, y, w], k) => {
    const t = Math.max(s.t(w) - 0.25, s.t0 + 0.2);
    const e = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:${250 + k * 226}px;height:204px;padding:0 38px;gap:38px;color:var(--marino)">${icp(i, 132)}<div><div class="h2" style="font-size:74px">${x}</div><div class="txt" style="font-size:38px;color:var(--gris);margin-top:6px">${y}</div></div></div>`);
    entra(e, t, k % 2 ? "der" : "izq", 0.4);
    fx("toque", t + 0.05, 0.9);
  });
  const r = s.t("esto") - 0.2;
  const b = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:950px;height:450px;background:var(--marino);color:#fff"></div>`);
  entra(b, r, "abajo", 0.4);
  const pod = pon(b, `<div class="abs" style="left:590px;top:70px;width:360px;height:310px"></div>`);
  [[0, 150], [122, 230], [244, 100]].forEach(([x, h]) => pon(pod, `<div class="abs" style="left:${x}px;bottom:0;width:114px;height:${h}px;background:#6d87a3;border-radius:14px 14px 0 0"></div>`));
  tacha(pod, s.t("ranking") - 0.1, "left:-24px;top:170px;width:420px;height:24px;rotate:-24deg;border-radius:12px");
  fx("toque", s.t("ranking"), 1);
  pon(b, `<div class="abs h1" style="left:1010px;top:128px;font-size:112px">Esto no es<br>un ranking</div>`);
});

const NIVEL6 = { basica: "Básica", media: "Media" }, CAT6 = { alto: "Alto", medio: "Medio" };
escena("alto", { fondo: "marfil", nota: "Categoría de Desempeño 2026: Agencia de Calidad de la Educación.<br>La tienen 48 de los 68. Los otros 20 son escuelas especiales o de adultos." }, (s) => {
  cabeza6(s, "badge-check", "Categoría Alto", undefined, 112);
  const q = s.t("agencia") - 0.2;
  entra(s.pon(`<div class="abs txt" style="left:90px;right:70px;top:400px;font-size:41px;font-weight:650;white-space:nowrap;color:var(--cielo-t)">Sobresale de lo esperado para su contexto</div>`), q);
  const de = (n) => L6.alto.filter((c) => c.categorias.some(([e, k]) => e === n && k === "alto"));
  const grupo = (n, icono, titulo, y, w, voces) => {
    const l = de(n);
    l.forEach((c, k) => hueco(s, y + 76 + k * 204, 184, q + 0.25 + k * 0.12));
    entra(s.pon(`<div class="abs fila" style="left:90px;top:${y}px;gap:20px;color:var(--cielo-t)">${ic(icono, 58, 2.2)}<div class="h3" style="font-size:54px">${titulo}</div></div>`), s.t(w) - 0.2, "izq", 0.4);
    l.forEach((c, k) => {
      const t = s.t(voces[k]) - 0.2, otra = c.categorias.find(([e]) => e !== n);
      const e = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:${y + 76 + k * 204}px;height:184px;padding:30px 36px;color:var(--marino)"><div class="h3" style="font-size:47px;white-space:nowrap">${c.nombre}</div><div class="fila" style="margin-top:18px;gap:16px"><span class="etq" style="background:var(--marino);color:#fff">${ic("badge-check", 34, 2.4)}${NIVEL6[n]}: Alto</span><span class="etq" style="background:var(--tenue);color:var(--tinta)">${NIVEL6[otra[0]]}: ${CAT6[otra[1]]}</span></div></div>`);
      entra(e, t, "izq", 0.4);
      pop($(".etq", e), t + 0.3, 1);
    });
  };
  grupo("basica", "book-open", "En enseñanza básica", 500, "basica", ["bicentenario", "san"]);
  grupo("media", "graduation-cap", "En enseñanza media", 1010, "media", ["tecnico"]);
});

escena("simce", { fondo: "cielo", nota: "Simce 2025 y grupos similares: Agencia de Calidad de la Educación" }, (s) => {
  cabeza6(s, "book-open", "Lectura y<br>matemática");
  /* Primero qué se mide: seis pruebas, y en todas sobre los similares. */
  const g = s.pon(`<div class="abs" style="inset:0"></div>`), ini = s.t0 + 0.35;
  entra(pon(g, `<div class="abs h3" style="left:90px;top:440px;font-size:54px;color:var(--marino)">Más alto que colegios<br>con familias similares</div>`), s.t("superan") - 0.1);
  ["4° básico", "8° básico", "2° medio"].forEach((c, k) => {
    const x = 90 + k * 306;
    entra(pon(g, `<div class="abs c h3" style="left:${x}px;width:288px;top:620px;font-size:44px;color:var(--cielo-t)">${c}</div>`), ini + k * 0.1);
    ["Lectura", "Matemática"].forEach((m, j) => {
      const e = pon(g, `<div class="abs tarj c" style="left:${x}px;width:288px;top:${700 + j * 320}px;height:298px;color:var(--marino)"><div class="h3" style="margin-top:34px;font-size:43px">${m}</div><div class="f" style="margin-top:26px">${sube(136)}</div></div>`);
      entra(e, ini + 0.1 + k * 0.1 + j * 0.15);
      pop($(".f", e), s.t("todas") - 0.1 + (j * 3 + k) * 0.16, 0.6);
    });
  });
  const n = s.t("bicentenario") - 0.55;
  sale(g, n, 0.2);
  cuatro(s, L6.simce, [["bicentenario"], ["almendral"], ["san"], ["presidente"]], n + 0.1, (d, c, t) => {
    d.innerHTML = Array.from({ length: c.pruebas }, () => sube(54)).join("") + `<span class="h3" style="font-size:40px;margin-left:12px;color:var(--tinta)">en sus ${c.pruebas} pruebas</span>`;
    [...d.children].forEach((x, k) => tl.fromTo(x, { scale: 0 }, { scale: 1, duration: 0.25, ease: "back.out(2.5)" }, t + k * 0.05));
  });
});

escena("convivencia", { fondo: "verde", nota: "Clima de convivencia escolar 2025 y grupos similares:<br>Agencia de Calidad de la Educación" }, (s) => {
  cabeza6(s, "heart-handshake", "Convivencia", undefined, 118);
  const q = s.t("aqui") - 0.2;
  entra(s.pon(`<div class="abs txt" style="left:90px;right:70px;top:398px;font-size:39px;font-weight:650;white-space:nowrap;color:var(--verde-t)">Lo que cuentan estudiantes, familias y docentes</div>`), q);
  cuatro(s, L6.convivencia, [["san"], ["huenecito"], ["san", 2], ["victor"]], q + 0.2, (d, c, t) => {
    d.innerHTML = `${sube(54)}<span class="h3" style="font-size:40px;color:var(--tinta)">Más alto en ${c.cursos.join(" y ").replace("básico y", "y")}</span>`;
    pop(d.firstElementChild, t, 0);
    entra(d.lastElementChild, t, "izq", 0.3);
  }, 476);
});

escena("despues", { fondo: "papel", nota: "PAES 2026, egresados 2023 a 2025 y titulados 2023 y 2024: MINEDUC.<br>Comparación con colegios similares: cálculo de MiComuna360." }, (s) => {
  cabeza6(s, "milestone", "Después de 4° medio", undefined, 80);
  const cartel = s.pon(`<div class="abs" style="left:90px;right:90px;top:470px"></div>`);
  [["pen-line", "PAES"], ["university", "Seguir estudiando"], ["wrench", "Título técnico"]].forEach(([i, x], k) => entra(pon(cartel, `<div class="tarj fila" style="height:250px;margin-bottom:28px;padding:0 44px;gap:44px;color:var(--marino)">${icp(i, 150, "#236887")}<div class="h2" style="font-size:78px">${x}</div></div>`), s.t0 + 0.3 + k * 0.14, "izq", 0.4));
  const PROG = { media: "Científico-humanista", media_tp: "Técnica" };
  const panel = (lista, w, fin, titulo, tam, der) => {
    const t = s.t(w) - 0.3;
    const p = s.pon(`<div class="abs" style="inset:0"></div>`);
    tl.set(p, { opacity: 0 }, 0);
    tl.set(p, { opacity: 1 }, t);
    const h = pon(p, `<div class="abs fila" style="left:90px;top:410px;height:170px;gap:34px;color:var(--marino)"><div class="num" style="font-size:196px;color:${AZUL}">${lista.length}</div><div class="h3" style="font-size:52px">${titulo}</div></div>`);
    entra(h, t, "izq", 0.4);
    pop($(".num", h), t, 1);
    nombres(p, lista, { t: t + 0.25, y: 610, alto: 780, tam, der });
    if (fin) sale(p, fin, 0.2);
    return t;
  };
  const a = s.t("diez") - 0.55, b = s.t("seis") - 0.55;
  const u = panel(L6.paes, "once", a, "con promedio PAES más alto<br>que colegios similares", 35);
  sale(cartel, u - 0.05, 0.2);
  panel(L6.estudian, "diez", b, "con más egresados que<br>siguen estudiando", 32, (c) => `<span class="txt" style="font-size:26px;font-weight:650;color:var(--cielo-t);white-space:nowrap">${c.en.map((e) => PROG[e]).join(" y ")}</span>`);
  panel(L6.titulo, "seis", null, "con más jóvenes que<br>sacan su título técnico", 42);
});

escena("avance", { fondo: "cielo", nota: "Categoría de Desempeño 2019 y 2026: Agencia de Calidad de la Educación" }, (s) => {
  cabeza6(s, "trending-up", "También el avance", undefined, 90);
  const v = s.pon(`<svg class="abs" width="900" height="760" style="left:90px;top:500px"><path d="M30 700H250V500H470V300H690V110H860" fill="none" stroke="#17375e" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/></svg>`);
  traza(v, s.t0 + 0.2, 1.1);
  const t = s.t("siete") - 0.3;
  sale(v, t - 0.1, 0.2);
  const h = s.pon(`<div class="abs fila" style="left:90px;top:410px;height:170px;gap:34px;color:var(--marino)"><div class="num" style="font-size:196px;color:${AZUL}">${L6.avance.length}</div><div class="h3" style="font-size:52px">subieron de categoría<br>entre 2019 y 2026</div></div>`);
  entra(h, t, "izq", 0.4);
  pop($(".num", h), t, 1);
  nombres(s.el, L6.avance, { t: t + 0.3, y: 610, alto: 660, tam: 38, d: 0.08, parte: true, der: (c) => `<span class="fila" style="gap:12px;font:700 32px/1 'Public Sans';color:var(--cielo-t);white-space:nowrap">${sube(44)}${c.en.map(([e]) => NIVEL6[e]).join(" y ")}</span>` });
  const b = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:1284px;height:116px;background:var(--marino);color:#fff"></div>`);
  entra(b, s.t("hoy") - 0.25, "abajo", 0.35);
  pon(b, `<div class="abs c h3" style="left:500px;width:1080px;top:32px;font-size:50px">Hoy están en <span style="color:var(--senal)">Medio</span>: logran lo esperado</div>`);
});

escena("excelencia", { fondo: "marfil", nota: "Excelencia académica (SNED) 2026-2027: MINEDUC" }, (s) => {
  const t = s.t("19") - 0.2;
  const h = s.pon(`<div class="abs fila" style="left:90px;top:226px;height:190px;gap:36px;color:var(--marino)"><div class="num" style="font-size:220px"></div><div class="h2" style="font-size:78px">con excelencia<br>académica</div></div>`);
  entra(h, s.t0 + 0.2, "izq", 0.4);
  cuenta($(".num", h), s.t0 + 0.2, L6.excelencia.length, { d: 0.6 });
  const mitad = Math.ceil(L6.excelencia.length / 2), c5 = s.t("cinco") - 0.1;
  let n = 0;
  L6.excelencia.forEach((c, k) => {
    const col = k < mitad ? 0 : 1, f = k - col * mitad;
    const e = s.pon(`<div class="abs fila" style="left:${70 + col * 478}px;width:462px;top:${440 + f * 84}px;height:76px;border-radius:14px;background:#fff;border:3px solid var(--borde);padding:0 20px;color:var(--marino)"><div class="h3" style="font-size:33px;line-height:1.04">${c.nombre}</div></div>`);
    entra(e, t + 0.15 + k * 0.05, "abajo", 0.3);
    if (k % 4 === 0) fx("toque", t + 0.15 + k * 0.05, 0.5);
    if (c.especial) tl.to(e, { backgroundColor: "#f2bd27", borderColor: "#f2bd27", duration: 0.25 }, c5 + n++ * 0.12);
  });
  const b = s.pon(`<div class="abs c h3" style="left:70px;right:70px;top:1294px;height:84px;border-radius:18px;background:var(--marino);color:#fff;font-size:46px;padding-top:17px"><span style="color:var(--senal)">${L6.excelencia.filter((c) => c.especial).length}</span> son escuelas especiales</div>`);
  entra(b, c5 + 0.25, "abajo", 0.35);
  fx("toque", c5 + 0.25, 1);
});

/* Entra tarde para dejar leer la lista anterior. */
escena("ojo", { fondo: "terra", entra: 0.5 }, (s) => {
  const h = s.pon(`<div class="abs h1" style="left:90px;right:60px;top:262px;font-size:128px;color:var(--marino)">¿No está<br>el tuyo?</div>`);
  entra(h, s.t0 + 0.15, "izq");
  const m = s.t("significa") - 0.3;
  const q = s.pon(`<div class="abs" style="left:310px;top:690px;color:var(--terra-t)">${ic("school", 460, 1.2)}</div>`);
  entra(q, s.t0 + 0.3);
  sale(q, m - 0.1, 0.2);
  const b = s.pon(`<div class="abs h2" style="left:90px;right:90px;top:570px;height:200px;border-radius:26px;background:var(--marino);color:#fff;font-size:72px;padding:26px 44px">No significa<br>que <span style="color:var(--senal)">sea malo</span></div>`);
  entra(b, m, "izq", 0.4);
  fx("toque", m, 1);
  [["ruler", "A algunos no se<br>les mide todo", "algunos"], ["sprout", "Hay trabajo que un<br>dato no muestra", "hay"]].forEach(([i, x, w], k) => {
    const e = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:${822 + k * 270}px;height:240px;padding:0 42px;gap:42px;color:var(--marino)">${icp(i, 150, "#a43e3e")}<div class="h2" style="font-size:68px">${x}</div></div>`);
    entra(e, s.t(w) - 0.25, k ? "der" : "izq", 0.4);
    fx("toque", s.t(w) - 0.2, 0.9);
  });
});

escena("cierre", { fondo: "marino" }, (s) => {
  const h = s.pon(`<div class="abs fila" style="left:90px;top:236px;gap:28px">${icp("search", 128, "#1e8e89")}<div class="h1" style="font-size:112px">Búscalo</div></div>`);
  entra(h, s.t0 + 0.15, "izq");
  const tel = telefono(s, { y: 402 });
  let p = tel.pagina("colegios", 0, 1500).en(82);
  const c = s.t("colegios") - 0.35;
  p.toca(200, 348, c);
  p = tel.pagina("colegios", 16500, 18000, { en: c + 0.25 }).en(D.pos.colegios["#buscar"] - 16);
  const u = s.t("si") - 0.35;
  sale(h, u, 0.25);
  tl.to(tel.el, { y: 1300, duration: 0.45, ease: "power3.in" }, u - 0.05);
  cierre(s, { t: u + 0.35, frase: "Si tu colegio destaca, felicita a su equipo" });
});
