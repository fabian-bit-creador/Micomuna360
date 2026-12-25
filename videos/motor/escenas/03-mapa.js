/* 3 · Tu barrio, en el mapa */
escena("gancho", { fondo: "marino", nota: "Registro municipal de ferias (dic. 2022): pueden cambiar en festivos" }, (s) => {
  const dias = [["L", "lunes"], ["M", "martes"], ["M", "miercoles"], ["J", "jueves"], ["V", "viernes"], ["S", "sabado"], ["D", "domingo"]];
  const m = mapa(s.el, { alto: 860, x: 420, y: 490, relleno: "#1d4371", linea: "#67b7d1", sector: "#2b5688", grosor: 5 });
  const t0 = s.t("martes") - 0.1, t1 = s.t("domingo") + 0.35;
  const luz = (k) => (k ? t0 + ((k - 1) / 5) * (t1 - t0) * 0.95 : 0);
  const fila = s.pon(`<div class="abs" style="left:70px;top:262px;width:940px;display:grid;grid-template-columns:repeat(7,1fr);gap:14px"></div>`);
  dias.forEach(([d, id], k) => {
    const n = D.puntos.filter((p) => p.c === "ferias" && p.dias.includes(id)).length;
    const c = pon(fila, `<div class="c" style="border-radius:22px;padding:22px 0 20px;background:${k ? "#24507f" : "transparent"};border:4px solid ${k ? "#24507f" : "#3b5d86"};color:#8fa9c4"><div class="h2" style="font-size:66px">${d}</div><div style="font:700 30px/1 'Public Sans';margin-top:12px">${n || "–"}</div></div>`);
    if (k) { tl.to(c, { backgroundColor: "#f2bd27", borderColor: "#f2bd27", color: "#17375e", duration: 0.2 }, luz(k)); fx("toque", luz(k), 0.6); }
  });
  D.puntos.filter((p) => p.c === "ferias").forEach((p) => {
    const k = Math.min(...p.dias.map((d) => dias.findIndex((x) => x[1] === d)));
    const z = document.createElementNS("http://www.w3.org/2000/svg", "path");
    z.setAttribute("d", p.d); z.setAttribute("fill", "#ff7ac0"); z.setAttribute("stroke", "#ff7ac0"); z.setAttribute("stroke-width", 9); z.setAttribute("stroke-linejoin", "round");
    m.g.appendChild(z);
    tl.fromTo(z, { opacity: 0 }, { opacity: 1, duration: 0.3 }, luz(k));
  });
  const q1 = s.t("sabes") - 0.1;
  const aqui = [455, 560];
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.innerHTML = D.puntos.filter((p) => p.c === "ferias").sort((a, b) => Math.hypot(a.p[0] - aqui[0], a.p[1] - aqui[1]) - Math.hypot(b.p[0] - aqui[0], b.p[1] - aqui[1])).slice(0, 4).map((p) => `<line x1="${aqui[0]}" y1="${aqui[1]}" x2="${p.p[0]}" y2="${p.p[1]}" stroke="#f2bd27" stroke-width="7"/>`).join("");
  m.g.appendChild(g);
  traza(g, q1 + 0.5, 0.6);
  const pin = s.pon(`<div class="abs" style="left:${420 + (aqui[0] - 500) * m.k - 72}px;top:${490 + aqui[1] * m.k - 180}px">${pinSuelto(180, "#f2bd27", "#17375e")}</div>`);
  tl.fromTo(pin, { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "bounce.out" }, q1);
  fx("toque", q1 + 0.25, 1);
  const p = s.pon(`<div class="abs h2" style="right:50px;top:1215px;text-align:right;font-size:64px">¿Cuál te queda<br>más cerca?</div>`);
  entra(p, s.t("cual") - 0.1);
});

escena("mapa", { fondo: "papel", nota: "Capas oficiales: GeoPintana y MINEDUC" }, (s) => {
  const h = s.pon(`<div class="abs fila" style="left:90px;top:240px;gap:26px;color:var(--marino)"><div class="num" style="font-size:190px"></div><div class="h2">lugares<br>en el mapa</div></div>`);
  entra(h, s.t("111") - 0.3);
  cuenta($(".num", h), s.t("111") - 0.35, 111, { d: 0.7 });
  const m = mapa(s.el, { alto: 920, x: 440, y: 450 });
  m.dibuja(s.t0 + 0.4, 1.6);
  const cats = [["salud", "centros"], ["colegios", "colegios"], ["deporte", "canchas"], ["seguridad", "seguridad"], ["ferias", "ferias"], ["municipal", "ferias"]];
  cats.forEach(([c, w], k) => {
    const t = s.t(w) - 0.1 + (c === "municipal" ? 0.3 : 0);
    const n = m.puntos(c, t, c === "colegios" ? 0.7 : 0.4, c === "colegios" ? 13 : 19).length;
    if (c === "municipal") return;
    const e = s.pon(`<div class="abs pastilla" style="right:40px;top:${985 + k * 80}px;padding:13px 24px;font-size:34px"><i style="width:28px;height:28px;border-radius:50%;background:${COLOR[c]}"></i>${NOMBRE[c]} <b style="font-weight:800">${n}</b></div>`);
    entra(e, t, "der", 0.4);
    fx("toque", t, 0.7);
  });
  const f = D.puntos.find((p) => p.n === "21 de Mayo");
  const u = s.t("calle") - 0.35;
  const z = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:500px;padding:40px 46px;border-width:6px;border-color:${COLOR.ferias}"><div class="fila" style="gap:26px">${icp("store", 110, COLOR.ferias)}<div><div class="h2" style="color:var(--marino)">Feria ${f.n}</div></div></div><div class="txt" style="margin-top:28px;display:flex;gap:20px">${ic("map-pin", 48)}<span>General Bernardino Parada, entre José Toribio Medina y Profesor Julio Chávez</span></div><div class="txt hor" style="margin-top:18px;display:flex;gap:20px;font-weight:700">${ic("clock", 48)}<span>Martes, viernes y domingo<br>09:00 a 14:45</span></div></div>`);
  pop(z, u, 1);
  tl.fromTo($(".hor", z), { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.35 }, s.t("horario") - 0.2);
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

escena("deporte", { fondo: "marino", nota: "Programación 2026: Corporación Municipal de Deportes" }, (s) => {
  const f1 = foto(s.el, "estadio-municipal", { t: s.t0, d: 7, estilo: "left:-500px;right:-500px;top:0;height:650px" });
  $(".credito", f1).style.right = "530px";
  const n = s.pon(`<div class="abs fila" style="left:0;right:0;top:640px;background:var(--marino);padding:44px 90px 30px;gap:60px;color:#fff"></div>`);
  entra(n, s.t("75") - 0.2);
  [["75", "horarios", "75"], ["23", "deportes", "23"]].forEach(([v, x, w]) => {
    const c = pon(n, `<div><div class="num" style="font-size:230px"></div><div class="h2" style="margin-top:16px">${x}</div></div>`);
    if (w === "23") entra(c, s.t(w) - 0.15, "der");
    cuenta($(".num", c), s.t(w) - 0.2, +v, { d: 0.45 });
    fx("toque", s.t(w), 0.8);
  });
  const ch = s.pon(`<div class="abs" style="left:90px;top:1060px;width:900px;display:flex;flex-wrap:wrap;gap:20px"></div>`);
  [["Fútbol", "futbol"], ["Boxeo", "boxeo"], ["Yoga", "yoga"], ["Zumba", "zumba"], ["Escalada", "escalada"]].forEach(([x, w]) => {
    const c = pon(ch, `<div class="pastilla" style="font-size:48px;padding:24px 40px">${x}</div>`);
    pop(c, s.t(w) - 0.08, 0.8);
  });
  const t = s.t("filtra") - 0.4;
  const g = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:0;height:1400px;background:#fbe6dc"></div>`);
  tl.fromTo(g, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.45, ease: "power3.inOut" }, t);
  const tel = telefono(s, { y: 262, t: t + 0.1 });
  const p = tel.pagina("deportes", 1000, 3300).en(1290);
  p.marca(29, 1326, 332, 84, s.t("deporte", 1) > t ? s.t("deporte") : s.t("deporte", 2), s.t("dia") - 0.15);
  p.marca(29, 1588, 332, 84, s.t("dia") - 0.05, s.t("sector") - 0.2);
  p.marca(29, 1416, 332, 84, s.t("sector") - 0.1, s.t("elige") - 0.3);
  p.ve(1690, s.t("elige") - 0.3, 0.7);
  p.toca(195, 1990, s.t("acomoda") - 0.1);
});

escena("encuentro", { fondo: "marino" }, (s) => {
  const f = foto(s.el, "plaza-de-la-pintana", { t: s.t0, d: 7.4, estilo: "left:-500px;right:-500px;top:0;bottom:0", dx: -3 });
  $(".credito", f).style.right = "530px";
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
  cierre(s, { t: t + 0.1, frase: "Mapa, ferias y deporte de La Pintana" });
});
