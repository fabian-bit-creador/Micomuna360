/* 9 · La Pintana, calle por calle */
const PLANO = "Memoria La Platina, Ministerio de Vivienda, 2018";
/* Lleva a la vista un grupo de barrios: centro en (cx, cy) y aumento z. */
function enfoca(m, filtro, t, { cx = 540, cy = 900, z = 1.5, d = 1.1 } = {}) {
  const base = { x: parseFloat(m.el.style.left), y: parseFloat(m.el.style.top) };
  const c = centro(m, filtro);
  gsap.set(m.el, { transformOrigin: "0 0" });
  tl.fromTo(m.el, { x: 0, y: 0, scale: 1 }, { x: cx - base.x - c[0] * z, y: cy - base.y - c[1] * z, scale: z, duration: d, ease: "power3.inOut", immediateRender: false }, t);
}
/* Marco del dibujo de un grupo, en px de la escena sin mover. */
function marco(m, filtro) {
  const b = m.barrios.filter((x) => filtro(x)).map((x) => x.nodo.getBBox());
  const x0 = Math.min(...b.map((r) => r.x)), x1 = Math.max(...b.map((r) => r.x + r.width)), y0 = Math.min(...b.map((r) => r.y)), y1 = Math.max(...b.map((r) => r.y + r.height));
  return { x0: x0 * m.k, x1: x1 * m.k, y0: y0 * m.k, y1: y1 * m.k };
}
const centro = (m, filtro) => { const r = marco(m, filtro); return [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2]; };
/* Época grande arriba, con una banda para que el dibujo no se cruce. */
function epoca(s, anios, texto, t = s.t0 + 0.2) {
  pon(s.el, `<div class="abs" style="left:-500px;right:-500px;top:0;height:470px;background:var(--marino)"></div>`);
  const a = s.pon(`<div class="abs" style="left:90px;top:236px"><div class="num" style="font-size:150px;color:var(--senal);white-space:nowrap">${anios}</div><div class="h2" style="margin-top:18px;font-size:66px;white-space:nowrap">${texto}</div></div>`);
  entra(a, t, "izq");
  fx("toque", t + 0.1, 0.8);
  return a;
}

escena("gancho", { fondo: "marino", nota: "Calles y pasajes: GeoPintana, Municipalidad de La Pintana, 2026" }, (s) => {
  const m = calles(s.el, { alto: 810, y: 418 });
  /* El borde y los ejes ya están en el primer cuadro; el resto se traza. */
  m.barrios.forEach((b, i, l) => traza(b.nodo, 0.1 + (i / l.length) * 4.6, 0.8, "none"));
  const a = s.pon(`<div class="abs h1" style="left:90px;top:258px;font-size:112px;white-space:nowrap">¿Lo reconoces?</div>`);
  const t = s.t("son") - 0.1;
  sale(a, t, 0.15);
  const n = s.pon(`<div class="abs fila" style="left:90px;top:240px;gap:30px"><div class="num" style="font-size:180px;color:var(--senal)"></div><div class="h3" style="font-size:60px">calles y<br>pasajes</div></div>`);
  entra(n, t + 0.15);
  cuenta($(".num", n), t + 0.15, D.calles.total);
  fx("marca", s.t("pasajes") - 0.2, 0.7);
  const u = s.t("tuya") - 0.2;
  /* El dibujo completo queda quieto mientras se busca la calle. */
  pop(s.pon(`<div class="abs c h1" style="left:90px;right:90px;top:1252px;height:128px;border-radius:26px;background:var(--senal);color:var(--marino);font-size:92px;padding-top:17px;white-space:nowrap">¿Encuentras la tuya?</div>`), u, 1);
});

escena("huertos", { fondo: "marino", nota: PLANO + ".<br>Revista Mundo Agrario, 2018" }, (s) => {
  const m = calles(s.el, { alto: 960, y: 420 });
  const es = (b) => b.e === "1946";
  m.enciende(es, s.t0 + 0.6, { d: 1 });
  enfoca(m, es, s.t("nacen") - 0.5, { cy: 890, z: 1.22 });
  epoca(s, "Años 40", "Nacen los huertos");
  const f = s.pon(`<div class="abs fila" style="right:50px;top:520px;gap:24px;flex-direction:column"></div>`);
  [["casa", "house", "#a43e3e"], ["tierra", "sprout", "#136a66"]].forEach(([w, i, c]) => pop(pon(f, icp(i, 170, c)), s.t(w) - 0.1, 0.9));
  const e = s.t("separadas") - 0.8;
  sale(f, e - 0.2, 0.2);
  pop(s.pon(`<div class="abs c h2" style="left:190px;top:1180px;width:700px;background:var(--senal);color:var(--marino);border-radius:26px;padding:34px 0;font-size:62px">Parcelas grandes,<br>calles separadas</div>`), e, 0.9);
});

escena("rafael", { fondo: "marino", nota: PLANO + ".<br>Según el municipio, San Rafael empezó a formarse en los años 40" }, (s) => {
  const m = calles(s.el, { alto: 960, y: 420 });
  const es = (b) => b.n === "Población San Rafael";
  gsap.set(m.barrios.filter((b) => !es(b)).map((b) => b.nodo), { opacity: 0.28 });
  m.enciende(es, s.t("fundo") - 0.2, { d: 0.3, ancho: 4.6 });
  enfoca(m, es, s.t("pobladores") - 0.2, { cy: 930, z: 2.7, d: 1.5 });
  epoca(s, "Años 60", "San Rafael");
  fx("marca", s.t("rafael"), 0.7);
  pop(s.pon(`<div class="abs c h2" style="left:90px;right:90px;top:1200px;background:var(--senal);color:var(--marino);border-radius:26px;padding:34px 0;font-size:62px">El primer barrio de<br>calles y pasajes</div>`), s.t("primera") - 0.2, 0.9);
});

escena("nace", { fondo: "papel", nota: "DFL 1-3.260 de 1981, Biblioteca del Congreso Nacional" }, (s) => {
  /* Placa con la fecha y la comuna que se desprende hacia el sur. */
  const p = s.pon(`<div class="abs c" style="left:90px;right:90px;top:244px;height:330px;background:var(--marino);color:#fff;border-radius:32px;padding-top:52px"><div class="abs" style="inset:14px;border:4px solid rgba(255,255,255,.38);border-radius:22px"></div><div class="h2" style="font-size:78px">17 de marzo de</div><div class="num" style="font-size:180px;margin-top:22px;color:var(--senal)">1981</div></div>`);
  pop(p, s.t0 + 0.25, 0.9);
  const n = s.t("nace") - 0.2;
  const g = s.pon(`<div class="abs fila c h2" style="left:90px;right:90px;top:620px;height:120px;border-radius:24px;background:#c3ccd5;color:var(--marino);justify-content:center;font-size:58px">La Granja</div>`);
  entra(g, s.t0 + 0.5);
  const m = mapa(s.el, { alto: 600, y: 730, relleno: "#1e8e89", linea: "#17375e", sector: "#4fa9a4", grosor: 9 });
  const pin = s.pon(`<div class="abs c h1" style="left:240px;width:600px;top:930px;font-size:88px;color:#fff;opacity:0">La<br>Pintana</div>`);
  tl.fromTo(m.el, { opacity: 0 }, { opacity: 1, duration: 0.3 }, s.t0 + 0.6);
  tl.fromTo(m.el, { y: -6 }, { y: 54, duration: 0.7, ease: "back.out(1.6)" }, n);
  tl.to(pin, { opacity: 1, duration: 0.3 }, s.t("comuna") - 0.1);
  tl.to(g, { backgroundColor: "#f2bd27", duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.8 }, s.t("sur") - 0.1);
  fx("marca", n + 0.1, 0.9);
});

escena("llegan", { fondo: "marfil", paso: "lado", nota: PLANO + ".<br>Censos de 1982 y 1992, INE, en Memoria Chilena" }, (s) => {
  const h = s.pon(`<div class="abs" style="left:90px;top:236px;color:var(--marino)"><div class="num" style="font-size:150px;color:var(--terra-t)">Desde 1983</div><div class="h2" style="margin-top:20px;font-size:66px">Miles de familias<br>trasladadas</div></div>`);
  entra(h, s.t0 + 0.25, "izq");
  /* Llegan desde el oriente: entran por la derecha. */
  const t = s.t("llegan") - 0.3, u = s.t("entre") - 0.3;
  const g = s.pon(`<div class="abs" style="inset:0"></div>`);
  const cs = ["#236887", "#a43e3e", "#136a66", "#7a5200"];
  for (let k = 0; k < 24; k++) {
    const x = 100 + (k % 6) * 150, y = 640 + Math.floor(k / 6) * 180;
    const f = pon(g, `<div class="abs" style="left:${x}px;top:${y}px;color:${cs[(k * 7) % 4]}">${ic(k % 3 === 1 ? "users" : "users-round", 122, 1.9)}</div>`);
    tl.fromTo(f, { x: 1150 }, { x: 0, duration: 1.1, ease: "power2.out" }, t + (k % 6) * 0.22 + Math.floor(k / 6) * 0.35);
    if (k % 5 === 0) fx("toque", t + 0.8 + k * 0.07, 0.4);
  }
  sale(g, u - 0.1, 0.25); sale(h, u - 0.1, 0.25);
  const q = s.pon(`<div class="abs h1" style="left:90px;top:250px;color:var(--marino);font-size:104px">En diez años,<br>más del doble</div>`);
  entra(q, u + 0.1);
  [["1982", 73932, "74", 150, "#8fb4c4"], ["1992", 169640, "170", 580, "#236887"]].forEach(([a, n, w, x, c]) => {
    const alto = (n / 169640) * 640, tt = s.t(w) - 0.35;
    entra(s.pon(`<div class="abs c h2" style="left:${x}px;width:350px;top:1318px;font-size:58px;color:var(--marino)">Censo ${a}</div>`), u + 0.3);
    const b = s.pon(`<div class="abs" style="left:${x}px;width:350px;top:${1290 - alto}px;height:${alto}px;background:${c};border-radius:20px 20px 0 0;transform-origin:50% 100%"></div>`);
    tl.fromTo(b, { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "power3.out" }, tt);
    const v = s.pon(`<div class="abs c h1" style="left:${x - 40}px;width:430px;top:${1290 - alto - 112}px;font-size:92px;color:var(--marino)"></div>`);
    entra(v, tt + 0.15);
    cuenta(v, tt + 0.1, n);
    fx("marca", tt + 0.2, 0.7);
  });
  s.pon(`<div class="abs" style="left:90px;right:90px;top:1290px;height:8px;background:var(--marino);border-radius:4px"></div>`);
  tl.fromTo(s.el.lastElementChild, { opacity: 0 }, { opacity: 1, duration: 0.2 }, u + 0.2);
});

escena("noventa", { fondo: "marino", nota: PLANO }, (s) => {
  const m = calles(s.el, { alto: 940, y: 445 });
  const es = (b) => b.e === "1990";
  gsap.set(m.barrios.filter((b) => b.e === "reciente").map((b) => b.nodo), { opacity: 0.28 });
  m.enciende(es, s.t("ocupan") - 0.3, { d: 1.6, resto: 0.32 });
  epoca(s, "Años 90", "Los últimos terrenos");
  /* Cada sector lleva su nombre donde está en el dibujo. */
  [["El Roble", "roble", -75], ["El Castillo", "castillo", 0], ["Santo Tomás", "santo", 45]].forEach(([n, w, dx]) => {
    const r = marco(m, (b) => b.s === n);
    const e = s.pon(`<div class="abs h2" style="left:${parseFloat(m.el.style.left) + (r.x0 + r.x1) / 2 + dx}px;top:${445 + r.y1 + 14}px;translate:-50% 0;background:var(--marfil);color:var(--marino);border-radius:20px;padding:14px 24px;font-size:50px;white-space:nowrap">${n}</div>`);
    pop(e, s.t(w) - 0.1, 0.9);
  });
});

escena("nombres", { fondo: "cielo", paso: "lado", nota: "Votación del 20 de enero de 2013: El Ciudadano, 21 de mayo de 2013" }, (s) => {
  entra(s.pon(`<div class="abs h1" style="left:90px;top:252px;font-size:104px;color:var(--marino)">Las calles también<br>cambian</div>`), s.t0 + 0.2);
  /* La placa de la esquina gira y cambia de nombre. */
  const g = s.t("gano") - 0.2;
  const placa = (x, sub, c) => `<div class="abs c" style="inset:0;background:${c};color:#fff;border-radius:30px;display:grid;place-content:center"><div class="abs" style="inset:14px;border:5px solid rgba(255,255,255,.42);border-radius:20px"></div><div class="txt" style="font-size:36px;font-weight:700;color:#dbe6ef">${sub}</div><div class="h1" style="font-size:${x.length > 15 ? 72 : 104}px;margin-top:10px;white-space:nowrap">${x}</div></div>`;
  s.pon(`<div class="abs" style="left:525px;top:520px;width:30px;height:900px;background:#7d8fa3"></div>`);
  const a = s.pon(`<div class="abs" style="left:90px;top:530px;width:900px;height:270px">${placa("General Francisco Franco", "Avenida, hasta 2013", "#5a6b7d")}</div>`);
  const b = s.pon(`<div class="abs" style="left:90px;top:530px;width:900px;height:270px">${placa("Violeta Parra", "Avenida, desde 2013", "#17375e")}</div>`);
  entra(a, s.t0 + 0.45);
  tl.to(a, { scaleY: 0, duration: 0.2, ease: "power2.in" }, g);
  tl.fromTo(b, { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: "back.out(2)" }, g + 0.2);
  fx("marca", g + 0.25, 1);
  /* La votación. */
  const v = s.t("vecinos") - 0.3;
  const caja = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:870px;height:480px;color:var(--marino);padding:36px 44px"><div class="fila h2" style="gap:24px;font-size:62px">${ic("vote", 84, 2)}Votan los vecinos</div></div>`);
  [146, 316].forEach((y) => pon(caja, `<div class="abs" style="left:44px;top:${y + 62}px;width:610px;height:74px;border-radius:0 14px 14px 0;background:#e8ecf0"></div>`));
  entra(caja, v);
  fx("toque", v + 0.1, 0.8);
  [["Violeta Parra", 149, "149", "#17375e", 130], ["Otros votos", 68, "68", "#8894a1", 300]].forEach(([x, n, w, c, y]) => {
    const t = s.t(w) - 0.2;
    const f = pon(caja, `<div class="abs" style="left:44px;right:44px;top:${y + 16}px;height:150px"><div class="txt" style="font-weight:700;font-size:38px">${x}</div><div class="abs" style="left:0;top:62px;height:74px;width:${(n / 149) * 610}px;background:${c};border-radius:0 14px 14px 0;transform-origin:0 50%"></div><div class="abs h1 n" style="left:${(n / 149) * 610 + 26}px;top:58px;font-size:84px"></div></div>`);
    tl.fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t - 0.1);
    tl.fromTo(f.children[1], { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power3.out" }, t);
    cuenta($(".n", f), t, n);
    fx("toque", t + 0.1, 0.9);
  });
});

escena("tuya", { fondo: "verde", paso: "lado", nota: "Calles: GeoPintana, 2026 · Etapas: Ministerio de Vivienda, 2018" }, (s) => {
  entra(s.pon(`<div class="abs h1" style="left:90px;top:252px;font-size:120px;color:var(--marino)">¿Y la tuya?</div>`), s.t0 + 0.2);
  const tel = telefono(s, { y: 402 });
  const a = tel.pagina("historia-busca", 280, 1400).en(325);
  const b = s.t("buscala");
  a.marca(12, 435, 366, 60, b - 0.1, b + 0.7);
  a.toca(120, 518, b + 0.95);
  const c = tel.pagina("historia-calle", 280, 1500, { en: b + 1.15 }).en(560);
  c.ve(935, s.t("dice") - 0.45, 0.7);
  c.marca(8, 1106, 374, 32, s.t("barrio") - 0.15, s.t("cuando") - 0.1);
  c.marca(8, 1130, 374, 32, s.t("cuando") - 0.05, s.t("si") - 0.1);
  c.marca(8, 1070, 230, 36, s.t("si") - 0.05);
});

escena("cierre", { fondo: "marino" }, (s) => {
  const a = s.pon(`<div class="abs" style="inset:0"></div>`);
  const t = s.t("esa") - 0.35;
  entra(pon(a, `<div class="abs h1" style="left:90px;top:262px;font-size:112px">Pregunta en tu casa</div>`), s.t0 + 0.25);
  const c = pon(a, `<div class="abs" style="left:300px;top:860px;color:#8fb4d4">${ic("house", 480, 1.1)}</div>`);
  entra(c, s.t0 + 0.4);
  const b = pon(a, `<div class="abs c h1" style="left:130px;top:450px;width:820px;background:var(--senal);color:var(--marino);border-radius:44px;padding:56px 0;font-size:108px">¿Quién llegó<br>primero?<svg class="abs" width="120" height="80" style="left:350px;bottom:-72px"><path d="M10 0H110L52 76Z" fill="#f2bd27"/></svg></div>`);
  pop(b, s.t("quien") - 0.15, 1);
  sale(a, t - 0.05, 0.3);
  cierre(s, { t: t + 0.05, frase: "La historia de La Pintana, calle por calle" });
});
