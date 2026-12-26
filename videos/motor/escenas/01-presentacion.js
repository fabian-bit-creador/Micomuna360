/* 1 · Lo que ya es tuyo */
escena("gancho", { fondo: "marino" }, (s) => {
  const m = mapa(s.el, { alto: 1060, y: 270, relleno: "#1d4371", linea: "#67b7d1", sector: "#2b5688", grosor: 5 });
  m.el.style.opacity = 0.55;
  const filas = [["16", "store", "ferias libres", "16", COLOR.ferias], ["10", "heart-pulse", "centros de salud", "10", COLOR.salud], ["75", "volleyball", "horarios de deporte", "75", COLOR.deporte]];
  const caja = s.pon(`<div class="abs" style="left:90px;top:290px;width:900px"></div>`);
  filas.forEach(([n, i, x, w, c], k) => {
    const f = pon(caja, `<div class="fila" style="margin-bottom:40px;gap:40px">${icp(i, 190, c)}<div><div class="num" style="font-size:230px"></div><div class="h3" style="margin-top:14px;font-size:58px">${x}</div></div></div>`);
    const t = k ? s.t(w) - 0.05 : 0.0;
    if (k) entra(f, t, "izq", 0.45);
    else tl.fromTo(f, { scale: 1.08, transformOrigin: "0 50%" }, { scale: 1, duration: 0.5, ease: "power3.out" }, 0);
    cuenta($(".num", f), t - 0.1, +n, { d: 0.45, de: k ? 0 : +n });
    if (k) fx("toque", t, 0.8);
  });
  const p = s.t("cuantos");
  mueve(caja, p - 0.35, { scale: 0.62, transformOrigin: "0 0", y: 380, opacity: 0.92 }, 0.5);
  const b = s.pon(`<div class="abs" style="left:90px;top:285px;width:900px"><div class="h1" style="font-size:134px;white-space:nowrap">¿Cuántos<br>estás usando?</div></div>`);
  entra(b, p - 0.1);
  tacha(b, p + 0.5, "left:6px;top:290px;width:560px", "var(--senal)");
});

escena("problema", { fondo: "papel" }, (s) => {
  const t1 = s.pon(`<div class="abs h1" style="left:90px;top:270px">Existe…</div>`);
  entra(t1, s.ini);
  const cosas = [["talleres", "volleyball", "Talleres"], ["beneficios", "hand-coins", "Beneficios"], ["oportunidades", "briefcase", "Oportunidades"]].map(([w, i, x], k) => {
    const el = s.pon(`<div class="tarj fila abs" style="left:90px;top:${440 + k * 280}px;width:900px;padding:54px 44px;font-size:0">${icp(i, 136)}<div class="h2" style="flex:1;font-size:80px">${x}</div><span style="color:var(--verde)">${ic("circle-check", 76, 2.4)}</span></div>`);
    entra(el, s.t(w) - 0.1, "der");
    fx("toque", s.t(w) - 0.1, 0.6);
    return el;
  });
  const r = s.t("repartida") - 0.75;
  cosas.forEach((c, k) => mueve(c, r, { scale: 0.42, x: [-260, 300, -120][k], y: [-30, -170, 330][k] - 60, rotation: [-9, 7, 5][k], opacity: 0.0 }, 0.7));
  sale(t1, r);
  const t2 = s.pon(`<div class="abs h1" style="left:90px;top:270px">…pero está<br>repartido.</div>`);
  entra(t2, r + 0.25);
  const papel = s.pon(`<div class="abs" style="left:100px;top:510px;width:380px"><div class="tarj" style="padding:44px 36px;height:400px;border-radius:12px;background:#fffdf4">${ic("file-text", 84, 1.8)}<div class="h3" style="margin:26px 0 24px">Talleres 2026</div>${[100, 82, 92, 60].map((w) => `<div style="height:14px;border-radius:7px;background:var(--borde);width:${w}%;margin-bottom:18px"></div>`).join("")}</div></div>`);
  const post = s.pon(`<div class="abs" style="left:565px;top:550px;width:400px"><div class="tarj" style="padding:32px"><div class="fila" style="gap:18px"><div style="width:72px;height:72px;border-radius:50%;background:var(--cielo)"></div><div style="flex:1"><div style="height:16px;width:80%;background:var(--borde);border-radius:8px"></div><div style="height:12px;width:50%;background:var(--tenue);border-radius:8px;margin-top:12px"></div></div></div><div style="height:180px;background:#dcedf3;border-radius:16px;margin-top:26px;display:grid;place-items:center;color:var(--cielo-t)">${ic("megaphone", 84, 1.7)}</div><div class="txt" style="font-size:28px;margin-top:20px;color:var(--gris)">hace 3 semanas</div></div></div>`);
  const web = s.pon(`<div class="abs" style="left:170px;top:1085px;width:700px"><div class="tarj" style="overflow:hidden"><div style="height:64px;background:var(--tenue);display:flex;gap:14px;align-items:center;padding:0 26px">${[1, 2, 3].map(() => `<i style="width:20px;height:20px;border-radius:50%;background:var(--borde)"></i>`).join("")}<div style="flex:1;height:34px;border-radius:17px;background:#fff"></div></div><div class="fila" style="padding:50px 44px;color:var(--gris)">${ic("eye-off", 92, 1.7)}<div class="h3">¿Y esta página?</div></div></div></div>`);
  [[papel, "papel", -5], [post, "publicacion", 4], [web, "pagina", -2]].forEach(([el, w, g], k) => {
    tl.fromTo(el, { y: -160, rotation: g * 3, opacity: 0 }, { y: 0, rotation: g, opacity: 1, duration: 0.55, ease: "back.out(1.4)" }, s.t(w) - 0.15);
    fx("toque", s.t(w) - 0.1, 0.7);
    flota(el.firstElementChild, 9, 3.4, k / 3);
  });
  const z = s.fin - 0.15;
  [papel, post, web].forEach((el) => sale(el, z, 0.35, { scale: 0.7 }));
});

escena("encuentro", { fondo: "marino" }, (s) => {
  const cx = 540, cy = 850;
  const aro = s.pon(`<svg class="abs" width="800" height="800" viewBox="0 0 64 64" style="left:${cx - 400}px;top:${cy - 400}px;overflow:visible"><circle cx="32" cy="32" r="34" fill="#f7f7f2"/><g fill="none" stroke-width="3.2" stroke-linecap="round">${ANILLO}</g></svg>`);
  tl.fromTo(aro, { scale: 0 }, { scale: 1, duration: 0.6, ease: "back.out(1.3)" }, s.t0 + 0.25);
  tl.fromTo($(".anillo", aro), { rotation: -300, svgOrigin: "32 32" }, { rotation: 0, duration: 2.2, ease: "power2.out" }, s.t0 + 0.25);
  const t1 = s.pon(`<div class="abs c" style="left:0;right:0;top:262px"><div class="h1" style="font-size:92px">El punto de encuentro</div></div>`);
  entra(t1, s.t("punto") - 0.1);
  const cosas = ["store", "heart-pulse", "volleyball", "hand-coins", "graduation-cap", "file-text", "phone", "calendar-days"];
  const col = [COLOR.ferias, COLOR.salud, COLOR.deporte, "#1e8e89", "#a87600", "#17375e", "#a43e3e", "#236887"];
  const j = s.t("junta");
  cosas.forEach((i, k) => {
    const a = (k / cosas.length) * Math.PI * 2 - Math.PI / 2;
    const p = s.pon(`<div class="abs" style="left:${cx - 54}px;top:${cy - 54}px">${icp(i, 108, col[k])}</div>`);
    const lejos = 1050;
    tl.fromTo(p, { x: Math.cos(a) * lejos, y: Math.sin(a) * lejos, opacity: 1, scale: 0.8 }, { x: Math.cos(a) * 208, y: Math.sin(a) * 208, scale: 1, duration: 0.8, ease: "back.out(1.1)" }, j - 0.25 + k * 0.1);
    if (k % 2 === 0) fx("toque", j + 0.25 + k * 0.1, 0.5);
    flota(p.firstElementChild, 6, 3, k / 8);
  });
  const tu = s.t("tu");
  /* La persona va dentro del pin: es el centro del encuentro. */
  const pin = s.pon(`<div class="abs" style="left:${cx - 116}px;top:${cy - 138}px"><svg width="232" height="290" viewBox="18 14 28 35" style="display:block;overflow:visible"><path d="M32 14c-7.7 0-14 6-14 13.4 0 9.8 14 21.6 14 21.6s14-11.8 14-21.6C46 20 39.7 14 32 14z" fill="#17375e"/><circle cx="32" cy="27.6" r="8.4" fill="#f2bd27"/></svg><div class="h1 c" style="position:absolute;left:0;right:0;top:76px;font-size:78px;color:var(--marino)">tú</div></div>`);
  const cae = s.t("persona") - 0.1;
  tl.fromTo(pin, { y: -1000 }, { y: 0, duration: 0.6, ease: "bounce.out" }, cae);
  fx("toque", cae + 0.22, 1);
  const dice = pin.lastElementChild;
  tl.fromTo(dice, { scale: 0 }, { scale: 1, duration: 0.35, ease: "back.out(2.5)" }, tu - 0.12);
  tl.fromTo(pin.firstElementChild, { scale: 1, transformOrigin: "50% 100%" }, { scale: 1.12, duration: 0.2, yoyo: true, repeat: 1 }, tu - 0.12);
  fx("toque", tu - 0.1, 1);
});

escena("resolver", { fondo: "verde", paso: "lado", entra: 0.1 }, (s) => fichaTel(s, "Resolver", "clipboard-list", "#136a66", (tel) => {
  tel.pagina("servicios", 0, 1500).en(0).ve(340, s.t("tramites") - 0.2, 0.8);
  const f = tel.pagina("telefonos", 0, 1500, { en: s.t("telefonos") - 0.2 }).en(290);
  f.marca(12, 347, 366, 98, s.t("telefonos") + 0.25);
  const b = tel.pagina("beneficios-marcado", 0, 2600, { en: s.t("orientador") - 0.2 }).en(240);
  b.ve(990, s.t("beneficios") - 0.1, 0.8);
}));
escena("salir", { fondo: "cielo", paso: "lado", nota: "Mapa: © colaboradores de OpenStreetMap" }, (s) => fichaTel(s, "Salir", "map", "#236887", (tel) => {
  tel.pagina("mapa", 0, 1700).en(560).ve(620, s.t0 + 0.7, 1.2);
  const f = D.pos.mapa["#ferias"];
  tel.pagina("mapa", f, f + 1100, { en: s.t("ferias") - 0.2 }).en(f + 205);
  tel.pagina("comercio", 800, 2000, { en: s.t("comercio") - 0.2 }).en(985);
  tel.pagina("mapa-paraderos", 400, 1500, { en: s.t("micros") - 0.2 }).en(590);
  tel.pagina("deportes", 1200, 3000, { en: s.t("deporte") - 0.2 }).en(1690).ve(1850, s.t("barrio") - 0.2, 0.9);
}));
escena("colegio", { fondo: "marfil", paso: "lado", nota: "Dos colegios de ejemplo. Datos: MINEDUC, postulación para 2026" }, (s) => fichaTel(s, "Comparar", "scale", "#7a5200", (tel) => {
  pop(s.pon(`<div class="abs etq" style="left:775px;top:262px;background:var(--senal);color:var(--marino);font-size:36px;padding:18px 24px">Ejemplo</div>`), s.t0 + 0.6, 0.6);
  const p = tel.pagina("comparar", 280, 1500).en(360);
  const c = D.pos.comparar.cajas;
  p.toca(200, 424, s.t("poner"));
  p.toca(200, 510, s.t("lado", 2) + 0.05);
  const [x, y, w, h] = c["¿A qué curso"];
  p.marca(x - 8, y - 6, w + 16, h + 12, s.t("ver") - 0.35);
  const a = s.t("cambia") - 0.25;
  tel.pagina("comparar", 1700, 2900, { en: a }).en(1930 - 62).ve(2010 - 62, a + 0.6, 1.4);
  const barra = pon(tel.pant, `<img class="abs" src="salida/trozos/comparar-nombres.png" style="left:${16 * 2.25}px;top:${64 * 2.25}px;width:${358 * 2.25}px;z-index:4;opacity:0">`);
  tl.set(barra, { opacity: 1 }, a + 0.3);
}));
escena("entender", { fondo: "terra", paso: "lado" }, (s) => fichaTel(s, "Entender", "chart-line", "#a43e3e", (tel) => {
  tel.pagina("transparencia", 1000, 2500).en(1270).ve(1420, s.t("municipio") - 0.1, 0.9);
  tel.pagina("datos", 1500, 3600, { en: s.t("cifras") - 0.2 }).en(1730).ve(2440, s.t("explicadas") - 0.2, 1);
}));
escena("calle", { fondo: "marino", nota: "Calles: GeoPintana, Municipalidad de La Pintana, 2026" }, (s) => {
  entra(s.pon(`<div class="abs h1" style="left:90px;top:252px;font-size:128px">¿Y tu calle?</div>`), s.ini - 0.1);
  const c = calles(s.el, { alto: 960, y: 410 });
  c.dibuja(s.t0 + 0.2, 3.4);
  /* Una calle cualquiera, para mostrar que se puede buscar. */
  const v = document.createElementNS("http://www.w3.org/2000/svg", "path");
  v.setAttribute("d", D.calles.paicavi); v.setAttribute("stroke", "#f2bd27"); v.setAttribute("stroke-width", 13);
  c.el.appendChild(v);
  traza(v, s.t("dibujada") - 0.1, 1);
  fx("marca", s.t("dibujada"), 0.6);
});

escena("confianza", { fondo: "papel" }, (s) => {
  const mk = (i, x, w, k) => {
    const el = s.pon(`<div class="abs tarj c" style="left:${100 + k * 450}px;top:260px;width:430px;padding:44px 20px;color:var(--marino)"><div style="display:grid;place-items:center">${ic(i, 150, 1.7)}</div><div class="h2" style="margin-top:18px;font-size:68px">${x}</div></div>`);
    pop(el, s.t(w, k + 1) - 0.05, 0.8);
  };
  mk("user-x", "Sin cuenta", "sin", 0);
  mk("key-round", "Sin clave", "sin", 1);
  const d = s.t("cada") - 0.15;
  const c = s.pon(`<div class="abs tarj" style="left:90px;top:660px;width:900px;padding:46px 50px 50px"></div>`);
  entra(c, d);
  c.innerHTML = `<div class="txt" style="color:var(--gris);font-size:32px">¿Cuántas personas contó el último Censo?</div><div class="num" style="font-size:190px;margin:26px 0 34px;color:var(--marino)"></div>`;
  cuenta($(".num", c), d + 0.1, 175421, { d: 0.7 });
  const v = pon(c, `<div class="fila" style="gap:20px;color:var(--verde-t);font:700 38px/1.2 'Public Sans'">${ic("circle-check", 54, 2.4)}<span>Verificado</span></div>`);
  const de = pon(c, `<div class="txt" style="margin-top:20px;font-size:36px;color:var(--tinta)"><b>Fuente:</b> Reporte comunal 2026,<br>Biblioteca del Congreso</div>`);
  const cu = pon(c, `<div class="txt" style="margin-top:10px;font-size:36px;color:var(--tinta)"><b>Consultado:</b> 24 de diciembre de 2026</div>`);
  entra(v, d + 0.6, "izq");
  entra(de, s.t("salio") - 0.5, "izq");
  entra(cu, s.t("reviso") - 0.5, "izq");
  fx("toque", s.t("salio") - 0.5, 0.7);
  fx("toque", s.t("reviso") - 0.5, 0.7);
});

escena("independiente", { fondo: "marfil" }, (s) => {
  const m = s.pon(`<div class="abs c" style="left:0;right:0;top:300px;color:var(--gris)"><div style="display:grid;place-items:center">${ic("landmark", 380, 1.3)}</div><div class="h2" style="margin-top:20px">Sitio de la municipalidad</div></div>`);
  entra(m, s.ini - 0.1);
  const x = s.t("municipalidad");
  tacha(m, x + 0.1, "left:170px;top:205px;width:740px;height:22px;rotate:-14deg;border-radius:11px");
  fx("toque", x + 0.1, 0.9);
  const c = s.t("ciudadano") - 0.35;
  sale(m, c - 0.15, 0.25, { y: -60 });
  const g = s.pon(`<div class="abs c" style="left:80px;right:80px;top:330px;background:var(--marino);color:#fff;border-radius:44px;padding:70px 40px 74px"><div style="position:absolute;inset:18px;border:4px solid rgba(255,255,255,.38);border-radius:32px"></div><div style="display:grid;place-items:center">${isotipo(260)}</div><div class="h1" style="margin-top:44px">Sitio ciudadano<br>independiente</div></div>`);
  pop(g, c, 0.9);
  const u = s.t("uses") - 0.4;
  const f = foto(s.el, "plaza-de-la-pintana", { t: u, d: 3.6, estilo: "left:-500px;right:-500px;top:0;bottom:0" });
  $(".credito", f).style.right = "560px";
  tl.fromTo(f, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(90% at 50% 50%)", duration: 0.7, ease: "power2.inOut" }, u);
  const l = s.pon(`<div class="abs" style="left:80px;top:255px;background:var(--marino);color:#fff;border-radius:26px;padding:34px 44px"><div class="h1">Usa lo que<br>ya es tuyo</div></div>`);
  entra(l, u + 0.35, "izq");
});

escena("cierre", { fondo: "marino" }, (s) => {
  cierre(s, { t: s.t0 + 0.2, frase: "El punto de encuentro de La Pintana" });
  const v = s.t("mandaselo") - 0.2;
  const p = s.pon(`<div class="abs pastilla" style="left:50%;top:1240px;translate:-50% 0;background:var(--senal);border-color:var(--senal);color:var(--marino);font-size:40px">${ic("send", 44, 2.2)}Mándaselo a un vecino</div>`);
  pop(p, v, 1);
});
