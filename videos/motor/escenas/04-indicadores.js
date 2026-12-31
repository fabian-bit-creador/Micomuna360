/* 4 · Cómo leer un dato en 4 pasos */
/* La fuente va al lado del dato, en grande; la nota de abajo la repite completa. */
const FUENTE = (x, estilo) => `<div style="display:inline-block;background:var(--marino);color:#fff;border-radius:16px;padding:16px 24px;font:700 34px/1.2 'Public Sans';white-space:nowrap;${estilo}">Fuente: ${x}</div>`;
const PASOS = [["message-circle-question", "Pregunta", "pregunta"], ["scale", "Comparación", "comparacion"], ["history", "Historia", "historia"], ["eye-off", "Límite", "limite"]];
escena("gancho", { fondo: "marino", nota: "Dependencia del Fondo Común Municipal, La Pintana, 2025 (SINIM)" }, (s) => {
  const n = s.pon(`<div class="abs c num" style="left:0;right:0;top:330px;font-size:470px;transform-origin:50% 60%">81<span style="font-size:300px"> %</span></div>`);
  tl.fromTo(n, { scale: 1.12 }, { scale: 1, duration: 0.6, ease: "power3.out" }, 0);
  const b = s.pon(`<div class="abs c h2" style="left:90px;top:850px;width:430px;padding:46px 0;border-radius:34px;background:#1e8e89;color:#fff;font-size:84px">¿Bueno?</div>`);
  const m = s.pon(`<div class="abs c h2" style="left:560px;top:850px;width:430px;padding:46px 0;border-radius:34px;background:#c95b5b;color:#fff;font-size:84px">¿Malo?</div>`);
  pop(b, s.t("bueno") - 0.1, 1);
  pop(m, s.t("malo") - 0.1, 1);
  const t = s.t("solo") - 0.35;
  [b, m].forEach((x, k) => tl.to(x, { backgroundColor: "#2b5688", color: "#8fa9c4", rotation: k ? 5 : -5, y: 40, duration: 0.45, ease: "power2.out" }, t));
  const p = s.pon(`<div class="abs c h2" style="left:0;right:0;top:1150px;color:var(--senal);font-size:88px">Con el número solo,<br>no se sabe.</div>`);
  entra(p, s.t("nadie") - 0.15);
});

escena("intro", { fondo: "papel" }, (s) => {
  titulo(s, "Cómo leer<br>cualquier dato", s.t0 + 0.2, "font-size:124px");
  const t = s.ini + 0.75;
  const l = s.pon(`<svg class="abs" width="1080" height="1400" style="left:0;top:0"><path d="M205 650V1270" fill="none" stroke="#17375e" stroke-width="10"/></svg>`);
  traza(l, t, 1.6);
  PASOS.forEach(([, x], k) => {
    const f = s.pon(`<div class="abs fila" style="left:130px;top:${570 + k * 200}px;gap:44px;color:var(--marino)"><div class="icp" style="width:150px;height:150px;font:800 100px/1 Archivo">${k + 1}</div><div class="h2" style="font-size:88px">${x}</div></div>`);
    entra(f, t + k * 0.42, "izq", 0.4);
    fx("toque", t + k * 0.42, 0.8);
  });
});

escena("paso1", { fondo: "marfil", paso: "lado", nota: "Fuente: SINIM (SUBDERE), 2025" }, (s) => {
  paso(s, 1, "¿Qué pregunta<br>responde?");
  const q1 = s.pon(`<div class="abs h3" style="left:90px;right:90px;top:450px;color:var(--verde-t);font-size:60px">¿Cuánto depende el municipio del Fondo Común?</div>`);
  entra(q1, s.t("cuanto") - 0.2);
  const dq = s.pon(`<div class="abs c" style="left:0;right:0;top:640px"><div style="display:grid;place-items:center;color:var(--marino)">${ic("message-circle-question", 420, 1.4)}</div><div class="num" style="font-size:170px;margin-top:40px;color:var(--verde)">81 %</div></div>`);
  entra(dq, s.t0 + 0.5);
  flota(dq.firstElementChild, 12, 2.6);
  sale(dq, s.t("fondo") - 0.4, 0.3);
  /* El fondo: todas las comunas aportan y el fondo reparte. */
  const g = s.pon(`<div class="abs" style="inset:0"></div>`);
  const cx = 540, cy = 980, t = s.t("fondo") - 0.1;
  const lin = pon(g, `<svg class="abs" width="1080" height="1400" style="left:0;top:0"></svg>`);
  pop(pon(g, `<div class="abs" style="left:${cx - 110}px;top:${cy - 110}px;z-index:2">${icp("coins", 220, "#136a66")}</div>`), t, 0.9);
  const N = 10;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * 385, y = cy + Math.sin(a) * 310;
    const tk = s.t("reparte") - 0.35 + k * 0.05;
    const l = pon(lin, `<svg><line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#1e8e89" stroke-width="6"/></svg>`);
    traza(l, tk, 0.35);
    pop(pon(g, `<div class="abs" style="left:${x - 56}px;top:${y - 56}px">${icp("landmark", 112)}</div>`), t + 0.35 + k * 0.05, k % 4 ? 0 : 0.5);
    const mo = pon(g, `<div class="abs" style="left:0;top:0;width:36px;height:36px;margin:-18px;border-radius:50%;background:var(--senal);border:5px solid var(--marino);z-index:1"></div>`);
    cada((T) => { const u = ((T - tk - 0.3) / 0.9 + k * 0.13) % 1; mo.style.opacity = T > tk + 0.3 && u > 0.2 ? 1 : 0; mo.style.transform = `translate(${cx + (x - cx) * u}px,${cy + (y - cy) * u}px)`; });
  }
  const u = s.t("2025") - 0.35;
  sale(g, u - 0.1, 0.3);
  /* 100 pesos: 81 vienen del fondo. */
  const r = s.pon(`<div class="abs" style="left:90px;top:650px;display:grid;grid-template-columns:repeat(10,1fr);gap:10px;width:500px"></div>`);
  for (let k = 0; k < 100; k++) {
    const c = pon(r, `<i style="height:41px;border-radius:9px;background:#dfe5ea"></i>`);
    if (k < 81) tl.to(c, { backgroundColor: "#1e8e89", duration: 0.12 }, u + 0.35 + k * 0.014);
  }
  tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: 0.3 }, u);
  const n = s.pon(`<div class="abs" style="left:640px;top:650px;color:var(--marino)"><div class="num" style="font-size:260px"></div><div class="h2" style="margin-top:10px">por ciento</div><div class="txt" style="margin-top:26px;width:370px">de sus ingresos propios, contando el Fondo, vino del Fondo Común</div>${FUENTE("SINIM, 2025", "margin-top:30px")}</div>`);
  entra(n, u + 0.1, "der");
  cuenta($(".num", n), u + 0.35, 81);
  fx("toque", s.t("81"), 1);
});

escena("paso2", { fondo: "cielo", paso: "lado", nota: "Fuente: SINIM (SUBDERE), 2025 · promedio de las 52 comunas de la región" }, (s) => {
  paso(s, 2, "Compáralo");
  const base = 1270, alto = (v) => v * 8.4;
  const a = D.fcm.series.at(-1).value, b = D.fcm.regional.at(-1).value;
  s.pon(`<div class="abs" style="left:90px;right:90px;top:${base}px;height:6px;background:var(--marino)"></div>`);
  const col = (x, v, c, nom, t) => {
    const e = s.pon(`<div class="abs" style="left:${x}px;top:${base - alto(v)}px;width:250px;height:${alto(v)}px;background:${c};border-radius:14px 14px 0 0;transform-origin:50% 100%"></div>`);
    tl.fromTo(e, { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "power3.out" }, t);
    const n = s.pon(`<div class="abs c" style="left:${x - 90}px;width:430px;top:${base - alto(v) - 124}px"><div class="h1" style="font-size:118px;color:var(--marino)"></div></div>`);
    cuenta(n.firstElementChild, t, v, { f: (z) => Math.round(z) + " %" });
    entra(n, t);
    entra(s.pon(`<div class="abs c h3" style="left:${x - 90}px;width:430px;top:${base + 24}px;font-size:46px">${nom}</div>`), t);
    fx("toque", t + 0.1, 0.8);
  };
  col(470, b, "#8a97a5", "Región", s.t("promedio"));
  col(130, a, "#1e8e89", "La Pintana", s.t0 + 0.5);
  const t = s.t("casi") - 0.15;
  const c = s.pon(`<div class="abs" style="left:470px;width:250px;top:${base - alto(a)}px;height:${alto(a) - alto(b) - 130}px;border:7px dashed var(--marino);border-bottom:none;border-radius:14px 14px 0 0"></div>`);
  entra(c, t, "abajo");
  const d = s.pon(`<div class="abs h2" style="left:765px;top:${base - alto(a) + 20}px;color:var(--marino);font-size:88px">Casi<br>el<br>doble</div>`);
  pop(d, s.t("doble") - 0.2, 1);
  entra(s.pon(FUENTE("<br>SINIM, 2025", "position:absolute;left:765px;top:1010px")), s.t("promedio") + 0.3);
});

escena("paso3", { fondo: "marfil", paso: "lado", nota: "Fuente: SINIM (SUBDERE), 2017–2025" }, (s) => {
  paso(s, 3, "Mira su historia");
  const L = 150, R = 960, T = 480, B = 1230;
  const x = (a) => L + ((a - 2017) / 8) * (R - L), y = (v) => B - (v / 100) * (B - T);
  const linea = (se) => se.map((p, i) => (i ? "L" : "M") + x(p.year).toFixed(1) + " " + y(p.value).toFixed(1)).join("");
  const g = s.pon(`<svg class="abs" width="1080" height="1400" style="left:0;top:0;font-family:'Public Sans'">
    ${[0, 25, 50, 75, 100].map((v) => `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" stroke="${v ? "#d2d9e0" : "#17375e"}" stroke-width="${v ? 2 : 4}"/><text x="${L - 18}" y="${y(v) + 11}" text-anchor="end" font-size="30" fill="#566170">${v}%</text>`).join("")}
    ${[2017, 2020, 2025].map((a) => `<text x="${x(a)}" y="${B + 52}" text-anchor="middle" font-size="36" font-weight="700" fill="#1f2937">${a}</text>`).join("")}
    <path class="re" d="${linea(D.fcm.regional)}" fill="none" stroke="#7b8794" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 16"/>
    <path class="lp" d="${linea(D.fcm.series)}" fill="none" stroke="#1e8e89" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/></svg>`);
  tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: 0.35 }, s.t0 + 0.35);
  tl.fromTo($(".re", g), { opacity: 0 }, { opacity: 1, duration: 0.6 }, s.t0 + 0.8);
  traza($(".lp", g), s.t0 + 0.7, 2.2);
  entra(s.pon(`<div class="abs h3" style="left:${L + 14}px;top:${y(83) + 34}px;color:var(--verde-t)">La Pintana</div>`), s.t0 + 1.1);
  entra(s.pon(`<div class="abs h3" style="left:${L + 14}px;top:${y(38) + 34}px;color:var(--gris)">Promedio región</div>`), s.t0 + 1.1);
  const punto = (a, w, txt, dx) => {
    const v = D.fcm.series.find((p) => p.year === a).value;
    pop(s.pon(`<div class="abs" style="left:${x(a) - 24}px;top:${y(v) - 24}px;width:48px;height:48px;border-radius:50%;background:var(--senal);border:8px solid var(--marino)"></div>`), w, 1);
    pop(s.pon(`<div class="abs" style="left:${x(a) + dx}px;top:${y(v) - 128}px;background:var(--marino);color:#fff;border-radius:16px;padding:14px 24px;font:800 56px/1 Archivo;white-space:nowrap">${txt}</div>`), w, 0);
  };
  entra(s.pon(FUENTE("SINIM, 2017 a 2025", "position:absolute;left:150px;top:1310px")), s.t0 + 0.9);
  punto(2020, s.t("2020") - 0.05, "86 %", -70);
  punto(2025, s.t("bajando") - 0.1, "81 %", -110);
});

escena("paso4", { fondo: "terra", paso: "lado" }, (s) => {
  paso(s, 4, "Lee lo que<br>NO dice");
  const a = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:480px;padding:52px 54px;border-width:6px;border-color:var(--terra)"><div class="fila" style="gap:26px;color:var(--terra-t)">${ic("circle-x", 86, 2.4)}<div class="h3" style="font-size:58px">No mide</div></div><div class="h2" style="margin-top:26px;color:var(--marino);font-size:80px">Si el municipio<br>trabaja bien o mal</div></div>`);
  entra(a, s.t("mide") - 0.25);
  fx("toque", s.t("mide") - 0.1, 0.9);
  const b = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:930px;padding:52px 54px;border-width:6px;border-color:var(--verde)"><div class="fila" style="gap:26px;color:var(--verde-t)">${ic("circle-check", 86, 2.4)}<div class="h3" style="font-size:58px">Sí muestra</div></div><div class="h2" style="margin-top:26px;color:var(--marino);font-size:80px">Cuánto se puede<br>recaudar aquí</div></div>`);
  entra(b, s.t("muestra") - 0.2);
  fx("toque", s.t("muestra") - 0.05, 0.9);
});

escena("repaso", { fondo: "marino" }, (s) => {
  PASOS.forEach(([i, x, w], k) => {
    const c = s.pon(`<div class="abs c" style="left:${90 + (k % 2) * 460}px;top:${290 + Math.floor(k / 2) * 540}px;width:440px;height:500px;border-radius:44px;background:#24507f;color:#fff;padding-top:64px"><div style="display:grid;place-items:center;color:var(--senal)">${ic(i, 210, 1.6)}</div><div class="h2" style="margin-top:44px;font-size:68px">${x}</div><div class="h3" style="position:absolute;left:30px;top:24px;color:#8fa9c4">${k + 1}</div></div>`);
    pop(c, s.t(w) - 0.12, 1);
  });
});

escena("practica", { fondo: "papel", nota: "CASEN 2024, Ministerio de Desarrollo Social. Es una estimación:<br>con alta probabilidad está entre 18,6 % y 28,0 %" }, (s) => {
  const a = s.pon(`<div class="abs" style="inset:0"></div>`);
  entra(pon(a, `<div class="abs h1" style="left:90px;top:258px;color:var(--marino);font-size:120px">Ahora tú</div>`), s.t0 + 0.2);
  entra(pon(a, `<div class="abs txt" style="left:90px;top:410px;font-size:46px;color:var(--gris)">Pobreza por ingresos, La Pintana, 2024</div>`), s.t("pobreza") - 0.2);
  entra(pon(a, FUENTE("CASEN 2024", "position:absolute;left:640px;top:276px")), s.t("23,3") + 0.2);
  const n = pon(a, `<div class="abs num" style="left:80px;top:510px;font-size:300px;color:var(--marino)"></div>`);
  entra(n, s.t("23,3") - 0.1);
  cuenta(n, s.t("23,3") - 0.2, 23.3, { f: (v) => v.toFixed(1).replace(".", ",") + " %" });
  const li = pon(a, `<div class="abs" style="left:350px;top:640px;color:var(--marino)">${ic("notebook-pen", 380, 1.3)}</div>`);
  entra(li, s.t0 + 0.4);
  sale(li, s.t("23,3") - 0.35, 0.25);
  const op = [["trending-up", "¿Subió?", "subio", 90], ["trending-down", "¿Bajó?", "bajo", 560]].map(([i, x, w, l]) => {
    const e = pon(a, `<div class="abs tarj fila" style="left:${l}px;top:850px;width:430px;padding:46px 30px;gap:24px;justify-content:center;color:var(--marino)">${ic(i, 90, 2.2)}<div class="h2">${x}</div></div>`);
    pop(e, s.t(w) - 0.1, 1);
    return e;
  });
  /* Cuenta regresiva para que quien mira alcance a pensar. */
  const t0 = s.t("bajo") + 0.45, t1 = s.t("no", 1) - 0.05;
  const re = pon(a, `<svg class="abs" width="170" height="170" viewBox="0 0 100 100" style="left:455px;top:1130px"><circle cx="50" cy="50" r="42" fill="none" stroke="#d2d9e0" stroke-width="14"/><circle class="k" cx="50" cy="50" r="42" fill="none" stroke="#f2bd27" stroke-width="14" stroke-dasharray="264" transform="rotate(-90 50 50)"/></svg>`);
  cada((T) => { const u = sujeta((T - t0) / (t1 - t0)); re.style.opacity = T > t0 - 0.2 && T < t1 ? 1 : 0; $(".k", re).style.strokeDashoffset = 264 * u; });
  op.forEach((e) => tl.to(e, { opacity: 0.35, scale: 0.94, duration: 0.3 }, t1));
  const r = pon(a, `<div class="abs c" style="left:90px;right:90px;top:1110px;background:var(--marino);color:#fff;border-radius:34px;padding:40px 30px"><div class="h2" style="font-size:82px">No se puede saber</div><div class="txt" style="margin-top:14px;font-size:42px;color:#c3d2e0">En 2024 cambió la forma de medirla</div></div>`);
  pop(r, t1, 1);
  const t = s.t("por", 2) - 0.25;
  sale(a, t, 0.3);
  const y0 = D.pos.pobreza["#comuna-pobreza"];
  const tel = telefono(s, { y: 262, t });
  const p = tel.pagina("pobreza", y0 - 600, y0 + 1200).en(y0);
  const yc = y0 + 405;
  p.ve(yc - 60, t + 0.7, 0.8);
  p.toca(110, yc + 10, s.t("como") - 0.1);
  p.marca(26, yc - 18, 338, 272, s.t("como") + 0.2);
});

escena("sirve", { fondo: "verde", paso: "lado" }, (s) => {
  titulo(s, "¿Para qué te sirve?", s.t0 + 0.2, "font-size:100px");
  [["book-open", "Una tarea<br>del colegio", "tarea"], ["users-round", "Un proyecto de tu<br>junta de vecinos", "proyecto"], ["message-square-text", "Llegar a la reunión<br>con datos", "reunion"]].forEach(([i, x, w], k) => {
    const c = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:${430 + k * 310}px;height:280px;padding:0 46px;gap:44px;color:var(--marino)">${icp(i, 180)}<div class="h2" style="font-size:70px">${x}</div></div>`);
    entra(c, s.t(w) - 0.25, k % 2 ? "der" : "izq");
    fx("toque", s.t(w) - 0.15, 0.9);
  });
});

escena("cierre", { fondo: "marino" }, (s) => {
  const t = s.t("buscalos") - 0.35;
  const a = s.pon(`<div class="abs" style="left:90px;right:90px;top:360px"><div style="color:var(--senal)">${ic("lightbulb", 220, 1.5)}</div><div class="h1" style="margin-top:40px;font-size:126px">Un dato bien<br>leído es una<br><span class="mp">mejor pregunta.</span></div></div>`);
  entra(a, s.t0 + 0.2);
  tacha(a, s.t("pregunta") - 0.1, "left:4px;top:652px;width:800px", "var(--senal)");
  sale(a, t, 0.3);
  cierre(s, { t: t + 0.15, frase: "Búscalos en «La Pintana en cifras»" });
});
