/* 2 · Que no se te pase un beneficio */
escena("gancho", { fondo: "marino" }, (s) => {
  const boleto = (i, x) => `<div class="abs" style="width:360px;height:190px;background:var(--marfil);border-radius:22px;color:var(--marino);display:flex;align-items:center;gap:22px;padding:0 30px"><i style="position:absolute;left:-22px;top:73px;width:44px;height:44px;border-radius:50%;background:var(--marino)"></i><i style="position:absolute;right:-22px;top:73px;width:44px;height:44px;border-radius:50%;background:var(--marino)"></i>${ic(i, 84, 1.8)}<div class="h3" style="font-size:48px">${x}</div></div>`;
  const xs = [["graduation-cap", "Beca", 90, -8], ["zap", "Subsidio", 600, 7], ["heart-handshake", "Pensión", 330, -4], ["banknote", "Bono", 640, 9], ["book-open", "Curso", 80, 6], ["house", "Vivienda", 420, -7]];
  xs.forEach(([i, x, l, g], k) => {
    const b = pon(s.el, boleto(i, x), `left:${l}px;top:0`);
    const t = -0.95 + k * 0.62;
    cada((T) => {
      const u = (T - t) / 2.5;
      b.style.transform = `translateY(${460 + u * 1000}px) rotate(${g + u * g * 2}deg)`;
      b.style.opacity = u < 0 || u > 1 ? 0 : Math.min(1, u * 6) * (1 - 0.65 * u);
    });
  });
  const h = s.pon(`<div class="abs" style="left:-500px;right:-500px;top:0;padding:256px 590px 40px;background:var(--marino)"><div class="h1" style="font-size:106px;line-height:1.04;white-space:nowrap">¿Cuántos beneficios<br>se pierden?</div></div>`);
  tl.fromTo(h, { scale: 1.05, transformOrigin: "590px 262px" }, { scale: 1, duration: 0.6, ease: "power3.out" }, 0);
  const n = s.t("nadie") - 0.15;
  const c = s.pon(`<div class="abs h2" style="left:-500px;right:-500px;top:1170px;height:240px;background:var(--marino);padding:30px 590px 0;color:var(--senal)">Nadie supo que existían</div>`);
  entra(c, n);
});

escena("orienta", { fondo: "verde" }, (s) => fichaTel(s, "¿A qué puedo postular?", "hand-heart", "#136a66", (tel) => {
  const p = tel.pagina("beneficios", 0, 1500).en(660);
  p.ve(395, s.t("orientador") - 0.3, 1.8);
  [["persona", 447, 44], ["estudiando", 499, 44], ["trabajo", 551, 62], ["cuesta", 691, 62]].forEach(([w, y, h]) => {
    const t = s.t(w) + 0.1;
    p.toca(52, y + h / 2, t);
    p.parche("beneficios-marcado", 30, y - 3, 330, h + 6, t + 0.05);
  });
  p.ve(500, s.t("busca") - 0.1, 0.8);
  const r = tel.pagina("beneficios-marcado", 500, 2700, { en: s.t("muestra") - 0.25 }).en(990);
  r.ve(1117, s.t("conviene") - 0.1, 0.7);
  r.marca(33, 1310, 150, 42, s.t("donde") - 0.1);
}, 72));

escena("privado", { fondo: "marino" }, (s) => {
  titulo(s, "No te pide", s.ini, "color:var(--marfil)");
  [["rut", "id-card", "RUT"], ["clave", "key-round", "Clave"], ["nombre", "user-round", "Tu nombre"]].forEach(([w, i, x], k) => {
    const y = 400 + k * 176;
    const f = s.pon(`<div class="abs fila" style="left:90px;top:${y}px;gap:40px;color:var(--marfil)">${ic(i, 124, 1.8)}<div class="h1" style="font-size:112px">${x}</div></div>`);
    entra(f, s.t(w) - 0.2, "izq", 0.35);
    tacha(f, s.t(w) + 0.2, `left:-14px;top:58px;width:${[400, 460, 700][k]}px;height:14px`);
    fx("toque", s.t(w) + 0.2, 0.8);
  });
  const t = s.t("queda") - 0.3;
  const c = s.pon(`<div class="abs fila" style="left:90px;right:90px;top:980px;background:var(--marfil);color:var(--marino);border-radius:34px;padding:44px 48px;gap:40px">${ic("smartphone", 190, 1.5)}<div><div class="h2">Se queda en<br>tu teléfono</div></div><span style="position:absolute;left:112px;top:112px;color:var(--verde)">${ic("lock-keyhole", 74, 2.4)}</span></div>`);
  pop(c, t, 1);
});

escena("limite", { fondo: "papel", paso: "lado" }, (s) => {
  const a = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:330px;padding:60px 50px;gap:44px">${icp("signpost", 200)}<div><div class="txt" style="color:var(--gris)">MiComuna360</div><div class="h1" style="color:var(--marino);font-size:120px">Orienta</div></div></div>`);
  entra(a, s.t0 + 0.25, "izq");
  const vo = $(".h1", a);
  tl.fromTo(vo, { scale: 1, transformOrigin: "0 50%" }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" }, s.t("orienta"));
  fx("toque", s.t("orienta"), 0.8);
  const fl = s.pon(`<div class="abs" style="left:470px;top:690px;color:var(--marino)">${ic("arrow-down", 140, 2.2)}</div>`);
  entra(fl, s.t("ultima") - 0.3, "arriba");
  const b = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:870px;padding:60px 50px;gap:44px;border-color:var(--verde);border-width:6px">${icp("landmark", 200, "#136a66")}<div><div class="txt" style="color:var(--gris)">Cada institución</div><div class="h1" style="color:var(--marino);font-size:120px">Decide</div></div></div>`);
  entra(b, s.t("ultima"), "der");
  fx("toque", s.t("ultima") + 0.1, 0.8);
});

escena("tramite", { fondo: "cielo" }, (s) => fichaTel(s, "Tu trámite, claro", "clipboard-list", "#236887", (tel) => {
  const p = tel.pagina("licencia", 500, 3000).en(838);
  const q1 = s.t("quien") - 0.15, q2 = s.t("donde") - 0.15, q3 = s.t("plazo") - 0.2, q4 = s.t("llevar") - 0.35, q5 = s.t("boton") - 0.15;
  p.ve(1000, s.t("ficha") - 0.2, 0.6);
  p.marca(33, 1081, 324, 150, q1, q2 - 0.1);
  p.ve(1235, q2 - 0.35, 0.5).marca(33, 1321, 324, 130, q2, q3 - 0.1);
  p.ve(1370, q3 - 0.35, 0.5).marca(33, 1451, 324, 130, q3, q4 - 0.3);
  p.ve(1880, q4 - 0.35, 0.6).marca(31, 1903, 328, 250, q4 + 0.15, q5 - 0.2);
  p.ve(2300, q5 - 0.3, 0.6).marca(33, 2456, 150, 42, q5 + 0.2);
  p.toca(108, 2477, s.t("oficial"));
}, 92));

escena("dato", { fondo: "marfil", nota: "Fuente: Municipalidad de La Pintana, licencias de conducir.<br>Revisado el 31 de diciembre de 2026" }, (s) => {
  titulo(s, "Anota este dato", s.ini, "font-size:108px");
  const cal = s.pon(`<div class="abs tarj" style="left:90px;top:420px;width:900px;overflow:hidden"><div style="background:var(--marino);color:#fff;padding:30px 40px;display:flex;align-items:center;gap:24px;font:700 44px/1 Archivo">${ic("calendar-days", 56)}Licencia de conducir</div><div id="rej" style="display:grid;grid-template-columns:repeat(7,1fr);gap:14px;padding:34px 36px 40px"></div></div>`);
  entra(cal, s.t("horas") - 0.4);
  const r = $("#rej", cal);
  "LMMJVSD".split("").forEach((d) => pon(r, `<div class="c" style="font:700 34px/1 'Public Sans';color:var(--gris);padding-bottom:8px">${d}</div>`));
  /* Un mes cualquiera que parte en domingo: el primer día hábil es el lunes. */
  for (let i = 0; i < 6; i++) pon(r, "<i></i>");
  let dia;
  for (let n = 1; n <= 15; n++) {
    const w = (n + 5) % 7;
    const c = pon(r, `<div class="c" style="height:104px;border-radius:18px;display:grid;place-items:center;font:750 48px/1 Archivo;background:${w > 4 ? "transparent" : "var(--papel)"};color:${w > 4 ? "#a6b0ba" : "var(--tinta)"};position:relative">${n}</div>`);
    if (n === 2) dia = c;
  }
  const t = s.t("primer") - 0.05;
  const m = pon(dia, `<div style="position:absolute;inset:-6px;background:var(--senal);border-radius:22px;display:grid;place-items:center;font:800 62px/1 Archivo;color:var(--marino)">2</div>`);
  pop(m, t, 1);
  const e = s.pon(`<div class="abs h3" style="left:90px;top:1075px;right:90px;color:var(--marino)">Primer día hábil de cada mes</div>`);
  entra(e, t + 0.25);
  const u = s.t("cupos") - 0.15;
  const f = s.pon(`<div class="abs" style="left:90px;top:1170px;right:90px"><div style="display:flex;gap:16px"></div><div class="txt" style="margin-top:20px;color:var(--terra-t);font-weight:700">Cupos limitados</div></div>`);
  entra(f, u);
  for (let i = 0; i < 9; i++) {
    const x = pon(f.firstElementChild, `<span style="color:var(--marino)">${ic("ticket", 84, 1.8)}</span>`);
    if (i > 1) tl.to(x, { opacity: 0.16, duration: 0.15 }, u + 0.5 + (8 - i) * 0.16);
  }
});

escena("telefonos", { fondo: "terra", paso: "lado" }, (s) => fichaTel(s, "¿Es urgente?", "siren", "#a43e3e", (tel) => {
  const p = tel.pagina("telefonos", 0, 1500).en(270);
  p.marca(12, 347, 366, 98, s.t("ambulancia") - 0.1, s.t("bomberos") - 0.15);
  p.marca(12, 447, 366, 98, s.t("bomberos") - 0.1, s.t("seguridad") - 0.15);
  p.ve(560, s.t("seguridad") - 0.45, 0.5).marca(12, 727, 366, 98, s.t("seguridad") - 0.05, s.t("centro") - 0.3);
  const r = tel.pagina("telefonos", 2500, 4000, { en: s.t("centro") - 0.35 }).en(3090);
  const t = s.t("tocas") + 0.1;
  r.marca(12, 3215, 366, 122, s.t("centro") + 0.1, t + 0.3);
  r.toca(325, 3262, t);
  const ll = s.pon(`<div class="abs c" style="left:150px;right:150px;top:860px;background:var(--verde-t);color:#fff;border-radius:40px;padding:56px 30px">${`<div style="display:grid;place-items:center">${ic("phone-call", 150, 1.8)}</div>`}<div class="h2" style="margin-top:24px">Llamando…</div></div>`);
  pop(ll, s.t("llamas") - 0.25, 1);
  const i = $("svg", ll);
  cada((T) => { i.style.rotate = `${Math.sin(T * 34) * 7 * (Math.sin(T * 5) > 0 ? 1 : 0)}deg`; });
}));

escena("cierre", { fondo: "marino" }, (s) => {
  const a = s.pon(`<div class="abs" style="inset:0"></div>`);
  entra(pon(a, `<div class="abs h1" style="left:90px;top:270px;font-size:118px">Antes de hacer<br>la fila…</div>`), s.t0 + 0.2);
  const y = 640;
  pon(a, `<div class="abs" style="left:-500px;right:-500px;top:${y + 250}px;height:8px;background:#3b5d86"></div>`);
  pon(a, `<div class="abs" style="left:800px;top:${y + 10}px;color:var(--cielo)">${ic("landmark", 240, 1.5)}</div>`);
  const f = s.t("fila");
  for (let i = 0; i < 5; i++) {
    const p = pon(a, `<div class="abs" style="left:${90 + i * 135}px;top:${y + 96}px;color:${i === 2 ? "var(--senal)" : "#8fa9c4"}">${ic("user-round", 152, 2)}</div>`);
    entra(p, s.t0 + 0.35 + i * 0.12, "izq", 0.35);
    if (i === 2) mueve(p, f + 0.1, { y: 330, x: 20, scale: 1.25 }, 0.6);
    else if (i < 2) mueve(p, f + 0.7, { x: 135 }, 0.5);
  }
  const r = pon(a, `<div class="abs fila" style="left:590px;top:${y + 410}px;gap:18px;color:var(--marfil)">${ic("smartphone", 160, 1.6)}<div class="h2" style="font-size:70px">Revisa<br>aquí</div></div>`);
  pop(r, s.t("revisa") - 0.05, 1);
  const t = s.t("compartelo") - 0.55;
  sale(a, t - 0.05, 0.3);
  const f2 = s.t("falta") + 0.35;
  compartir(s, t + 0.1, f2, "Compártelo con<br>quien lo necesite");
  cierre(s, { t: f2 + 0.25, frase: "Beneficios, trámites y teléfonos" });
});
