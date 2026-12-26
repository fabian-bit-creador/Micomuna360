/* 7 · ¿Cómo consigo un cupo? */
const SAE = "Postulación para 2026: Sistema de Admisión Escolar, MINEDUC.<br>Colegios de La Pintana";
/* Una hoja de postulación con cinco líneas; `llenas` se escriben en su momento. */
function hoja(s, y, alto = 860) {
  const h = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:${y}px;height:${alto}px;border-radius:30px;background:#fffdf4"></div>`);
  pon(h, `<div class="abs fila" style="left:0;right:0;top:0;height:130px;border-radius:27px 27px 0 0;background:var(--verde);color:#fff;padding:0 44px;gap:24px">${ic("clipboard-list", 72, 2)}<div class="h2" style="font-size:62px">Mi postulación</div></div>`);
  const paso1 = (alto - 170) / 5;
  h.linea = (k, t, txt, icono = "school") => {
    const f = pon(h, `<div class="abs fila" style="left:44px;right:44px;top:${150 + k * paso1}px;height:${paso1 - 14}px;gap:28px"></div>`);
    pon(f, `<div class="h1" style="width:70px;font-size:76px;color:${t == null ? "#b9c3cd" : "var(--marino)"}">${k + 1}</div>`);
    const v = pon(f, `<div style="flex:1;height:100%;border-radius:20px;border:4px dashed #c3ccd5;position:relative"></div>`);
    if (t == null) return f;
    const l = pon(v, `<div class="fila abs" style="inset:-4px;border-radius:20px;background:#d8eceb;color:var(--marino);padding:0 30px;gap:26px"><span style="color:var(--verde-t)">${ic(icono, 64, 2)}</span><div class="h3" style="font-size:48px">${txt}</div></div>`);
    if (t > 0) { tl.fromTo(l, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.35, ease: "power3.out" }, t); fx("toque", t, 0.8); }
    return f;
  };
  return h;
}
escena("gancho", { fondo: "marino" }, (s) => {
  const a = s.pon(`<div class="abs h1" style="left:90px;top:258px;font-size:124px">¿Un solo colegio?</div>`);
  gsap.set(a, { fontSize: 116 });
  const h = hoja(s, 420, 900);
  h.linea(0, 0, "El que más quiero");
  for (let k = 1; k < 5; k++) h.linea(k, null);
  tl.fromTo(h, { scale: 1.05, transformOrigin: "50% 0" }, { scale: 1, duration: 0.6, ease: "power3.out" }, 0);
  const luz = pon(h, `<div class="abs" style="left:30px;right:30px;top:140px;height:152px;border:9px solid var(--senal);border-radius:28px"></div>`);
  tl.fromTo(luz, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, s.t("solo") - 0.05);
  fx("toque", s.t("solo"), 0.8);
  pop(s.pon(`<div class="abs c h1" style="left:170px;top:860px;width:740px;background:var(--senal);color:var(--marino);border-radius:36px;padding:52px 0;font-size:112px;rotate:-5deg">Mira esto<br>antes</div>`), s.t("mira") - 0.1, 1);
});

/* 100 personas: las que entraron a su primera opción van llenas. */
function cien(s, y, n, t, d, color) {
  const g = s.pon(`<div class="abs" style="left:90px;top:${y}px;width:900px;display:grid;grid-template-columns:repeat(20,1fr);row-gap:14px"></div>`);
  for (let i = 0; i < 100; i++) {
    const p = pon(g, `<div style="display:grid;place-items:center;color:#c3ccd5"><svg width="42" height="84" viewBox="0 0 22 44"><circle cx="11" cy="7" r="6.4" fill="currentColor"/><path d="M11 15.5c-5.6 0-9.4 3.6-9.4 9v8.2a2.6 2.6 0 0 0 5.2 0V42h8.4v-9.3a2.6 2.6 0 0 0 5.2 0v-8.2c0-5.4-3.8-9-9.4-9z" fill="currentColor"/></svg></div>`);
    if (i < n) tl.to(p, { color, duration: 0.2 }, t + (i / n) * d);
  }
  return g;
}
const curso = (id, op, nombre, n, w, casos, color, extra) => escena(id, { nota: SAE, ...op }, (s) => {
  entra(s.pon(`<div class="abs fila" style="left:90px;top:244px;gap:28px;color:var(--marino)">${icp(op.icono, 128, color)}<div class="h1" style="font-size:112px">${nombre}</div></div>`), s.t0 + 0.2, "izq");
  const t = s.t(w) - 0.15;
  const c = cien(s, 830, n, t, 1.1, color);
  entra(c, s.t0 + 0.3);
  const q = s.pon(`<div class="abs h2" style="left:90px;top:470px;font-size:80px;color:${color}">¿Cuántos entraron<br>al colegio que<br>pusieron primero?</div>`);
  entra(q, s.t0 + 0.5);
  sale(q, t - 0.2, 0.15);
  const num = s.pon(`<div class="abs fila" style="left:90px;top:430px;gap:34px;color:var(--marino)"><div class="num" style="font-size:330px;color:${color}"></div><div class="h2" style="font-size:66px">de cada 100<br>entraron al que<br>pusieron primero</div></div>`);
  entra(num, t - 0.1);
  cuenta($(".num", num), t, n, { d: 1 });
  fx("marca", t + 0.9, 0.6);
  entra(s.pon(`<div class="abs txt" style="left:90px;top:758px;font-size:38px;font-weight:700;color:var(--gris)">${casos}</div>`), t + 0.5);
  extra?.(s);
});
curso("prekinder", { fondo: "verde", icono: "baby" }, "Prekínder", 93, "93", "758 de 814 estudiantes", "#136a66");
curso("primero", { fondo: "terra", icono: "graduation-cap", paso: "lado" }, "1° medio", 44, "44", "304 de 698 estudiantes", "#a43e3e", (s) => {
  /* La mitad son 50: dos filas y media. */
  const m = s.pon(`<div class="abs" style="left:540px;top:1022px;width:10px;height:98px;margin-left:-5px;border-radius:5px;background:var(--marino)"></div>`);
  tl.fromTo(m, { scaleY: 0 }, { scaleY: 1, duration: 0.3 }, s.t("menos") - 0.1);
  pop(s.pon(`<div class="abs c h2" style="left:560px;top:1040px;background:var(--marino);color:#fff;border-radius:18px;padding:14px 26px;font-size:46px;white-space:nowrap">La mitad</div>`), s.t("menos"), 0.8);
});

escena("varias", { fondo: "marino" }, (s) => {
  entra(s.pon(`<div class="abs h1" style="left:90px;top:258px;font-size:116px">Pon varias</div>`), s.t("pon") - 0.15);
  const h = hoja(s, 420, 900);
  entra(h, s.t0 + 0.2);
  h.linea(0, 0, "El que más quiero");
  const t = s.t("varias") - 0.1;
  ["Uno que me gusta", "Uno que conozco", "Uno que queda cerca", "Otro que visité"].forEach((x, k) => h.linea(k + 1, t + k * 0.22, x));
  const v = s.t("ver") - 0.25;
  const f = s.pon(`<div class="abs fila" style="left:-500px;right:-500px;top:1120px;height:280px;background:var(--senal);color:var(--marino);padding:0 590px;gap:36px">${ic("map-pinned", 150, 1.7)}<div class="h2" style="font-size:76px">Y anda a ver<br>más de uno</div></div>`);
  entra(f, v);
  fx("toque", v + 0.1, 0.9);
});

escena("ficha", { fondo: "cielo", paso: "lado", nota: "Colegio de ejemplo. Cupos para 2026: Sistema de Admisión Escolar, MINEDUC" }, (s) => {
  entra(s.pon(`<div class="abs fila" style="left:90px;top:236px;gap:28px;color:var(--marino)">${icp("ticket", 136)}<div><div class="h1" style="font-size:92px">Mira los cupos</div><div class="txt" style="margin-top:6px;font-weight:700;font-size:36px;color:var(--cielo-t)">Un colegio de ejemplo</div></div></div>`), s.t0 + 0.2, "izq");
  const tel = telefono(s, { y: 412 });
  const p = tel.pagina("ficha-cupos", 0, 1500).en(78);
  p.ve(275, s.t("cada") - 0.1, 0.8);
  p.marca(174, 357, 48, 330, s.t("cupos") - 0.1, s.t("cuantos", 2) - 0.1);
  p.marca(224, 357, 72, 330, s.t("cuantos", 2) - 0.05);
});

/* ── Reemplazable: pasos de «Anótate en la Lista» para 2027 ──── */
const LISTA = "Pasos para 2027: Ministerio de Educación, dic. 2026.<br>Vigentes hasta el 31 de marzo de 2027";
const persona = (t, c = "#fff", f = "#2b5688") => `<div style="width:${t}px;height:${t}px;border-radius:50%;background:${f};color:${c};display:grid;place-items:center;flex:none">${ic("user-round", t * 0.6, 2.1)}</div>`;
escena("lista", { fondo: "marino", nota: LISTA }, (s) => {
  const q = s.pon(`<div class="abs h1" style="left:90px;top:262px;font-size:120px">¿No quedaste?</div>`);
  entra(q, s.ini - 0.1);
  const r = s.pon(`<div class="abs h2" style="left:90px;top:400px;font-size:72px;color:#a9bfd3">¿Se te pasó la fecha?</div>`);
  entra(r, s.t("se") - 0.1);
  /* La puerta se abre y deja ver el nombre. */
  const t = s.t("queda") - 0.1, n = s.t("anotate") - 0.2;
  const m = s.pon(`<div class="abs" style="left:480px;top:640px;width:480px;height:760px;perspective:2000px"></div>`);
  pon(m, `<div class="abs" style="inset:0;background:var(--senal);border:16px solid #0f2747;border-bottom:0;border-radius:26px 26px 0 0"></div>`);
  const hojaP = pon(m, `<div class="abs" style="left:16px;top:16px;right:16px;bottom:0;background:#1e8e89;border-radius:12px 12px 0 0;transform-origin:0 50%"><div class="abs" style="left:50px;right:50px;top:60px;height:270px;border:7px solid rgba(255,255,255,.4);border-radius:16px"></div><div class="abs" style="left:50px;right:50px;top:380px;height:320px;border:7px solid rgba(255,255,255,.4);border-radius:16px"></div><div class="abs" style="right:26px;top:348px;width:44px;height:44px;border-radius:50%;background:var(--senal)"></div></div>`);
  entra(m, t - 0.3);
  tl.fromTo(hojaP, { rotationY: 0 }, { rotationY: -102, duration: 1.1, ease: "power2.inOut" }, t + 0.2);
  fx("marca", t + 0.6, 0.7);
  mueve(m, n - 0.1, { scale: 0.5, x: -110, y: -330, transformOrigin: "50% 0" }, 0.5);
  sale(q, n - 0.15, 0.2); sale(r, n - 0.15, 0.2);
  entra(s.pon(`<div class="abs c h1" style="left:0;right:0;top:760px;font-size:122px">«Anótate<br>en la Lista»</div>`), n + 0.1);
  /* Por orden de llegada: la fila. */
  const f = s.t("orden") - 1.1;
  const fila = s.pon(`<div class="abs" style="left:90px;right:90px;top:1080px;display:flex;justify-content:space-between"></div>`);
  for (let k = 0; k < 5; k++) pop(pon(fila, `<div class="c" style="width:150px">${persona(150, k ? "#fff" : "#17375e", k ? "#2b5688" : "#f2bd27")}<div class="h2" style="margin-top:16px;font-size:64px">${k + 1}°</div></div>`), f + k * 0.28, 0.6);
});

escena("uno", { fondo: "papel", paso: "lado", nota: LISTA }, (s) => {
  paso(s, 1, "Mira dónde<br>quedan cupos");
  const tel = telefono(s, { y: 420 });
  const p = tel.pagina("colegios", 14000, 15500).en(14700);
  p.toca(120, 14837, s.t("buscador") - 0.1);
  const t = s.t("ministerio") - 0.4;
  const b = s.pon(`<div class="abs tarj" style="left:60px;right:60px;top:850px;height:500px;overflow:hidden;border-width:6px;border-color:var(--marino)"><div class="fila" style="height:128px;background:var(--marino);color:#fff;padding:0 36px;gap:22px">${ic("globe", 60, 2)}<div class="h3" style="font-size:56px">vacantes.mineduc.cl</div></div></div>`);
  entra(b, t);
  fx("toque", t + 0.1, 0.8);
  pon(b, `<div class="abs h2" style="left:44px;top:168px;color:var(--marino);font-size:66px">El buscador oficial</div>`);
  const d = pon(b, `<div class="abs fila" style="left:44px;top:290px;gap:30px;color:var(--verde-t)"><span class="gira">${ic("refresh-cw", 130, 2)}</span><div class="h2" style="font-size:62px;color:var(--tinta)">Cambia<br>cada día</div></div>`);
  entra(d, s.t("se") - 0.1);
  tl.fromTo($(".gira", d), { rotation: 0 }, { rotation: 360, duration: 1.2, ease: "power2.inOut" }, s.t("actualiza"));
});

escena("dos", { fondo: "cielo", paso: "lado", nota: LISTA }, (s) => {
  paso(s, 2, "Entra con<br>tu cuenta");
  const w = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:440px;height:150px;padding:0 36px;gap:24px;color:var(--marino);background:#fff">${ic("globe", 66, 2)}<div class="h3" style="font-size:51px;white-space:nowrap">sistemadeadmisionescolar.cl</div></div>`);
  entra(w, s.t0 + 0.55);
  const llave = (y, x, sub, c, t) => {
    const e = s.pon(`<div class="abs tarj fila" style="left:90px;right:90px;top:${y}px;height:320px;padding:0 44px;gap:40px;color:var(--marino);border-width:6px;border-color:${c}">${icp("key-round", 190, c)}<div><div class="h2" style="font-size:66px">${x}</div><div class="txt" style="margin-top:14px;color:var(--gris);font-size:40px">${sub}</div></div></div>`);
    entra(e, t, "izq");
    fx("toque", t, 0.8);
    return e;
  };
  const a = llave(660, "Cuenta de Anótate<br>en la Lista", "Esta sí", "#136a66", s.t("sitio") - 0.1);
  const b = llave(1020, "Cuenta con que<br>postulaste", "Es otra", "#8894a1", s.t("misma") - 0.3);
  pop(pon(a, `<div class="abs" style="right:-22px;top:-34px;width:110px;height:110px;border-radius:50%;background:var(--senal);color:var(--marino);display:grid;place-items:center">${ic("check", 72, 3.4)}</div>`), s.t("cuenta") + 0.1, 0.8);
  tacha(b, s.t("postulaste") - 0.1, "left:40px;top:150px;width:800px;height:16px;rotate:-9deg");
});

escena("tres", { fondo: "marfil", paso: "lado", nota: LISTA }, (s) => {
  paso(s, 3, "Pide número");
  /* Un papelito por colegio, como en la farmacia. */
  const t = s.t0 + 0.6, u = s.t("pedir") - 0.35, z = s.t("si") - 0.25;
  const g = s.pon(`<div class="abs" style="inset:0"></div>`);
  [["Colegio 1", 90, -5], ["Colegio 2", 400, 3], ["Colegio 3", 710, -2]].forEach(([x, l, r], k) => {
    const e = pon(g, `<div class="abs c" style="left:${l}px;top:450px;width:280px;height:380px;background:#fff;border:3px solid var(--borde);border-radius:20px;color:var(--marino);padding-top:40px"><div style="display:grid;place-items:center;color:var(--verde-t)">${ic("school", 120, 1.8)}</div><div class="h3" style="margin-top:22px;font-size:46px">${x}</div><div class="n h1" style="margin-top:18px;font-size:92px;color:var(--terra-t)">N° ${[12, 4, 27][k]}</div></div>`);
    gsap.set(e, { rotation: r });
    entra(e, k ? s.t("todos") - 0.25 + k * 0.2 : t);
    fx("toque", k ? s.t("todos") - 0.25 + k * 0.2 : t, 0.6);
    tl.fromTo($(".n", e), { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.4)" }, u + 0.75 + k * 0.12);
  });
  const b = pon(g, `<div class="abs c h2" style="left:240px;top:930px;width:600px;background:var(--marino);color:#fff;border-radius:28px;padding:40px 0;font-size:72px">Pedir número</div>`);
  entra(b, u - 0.1);
  const q = pon(g, `<div class="toque" style="left:780px;top:985px"></div>`);
  tl.fromTo(q, { scale: 1.7, opacity: 0 }, { scale: 0.9, opacity: 1, duration: 0.22, ease: "power2.in" }, u + 0.45);
  tl.to(q, { scale: 1.7, opacity: 0, duration: 0.45 }, u + 0.72);
  tl.to(b, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 }, u + 0.62);
  fx("toque", u + 0.66, 1);
  const f = s.pon(`<div class="abs fila" style="left:-500px;right:-500px;top:1120px;height:280px;background:#f5e3e3;color:var(--terra-t);padding:0 590px;gap:36px">${ic("save", 140, 1.8)}<div class="h2" style="font-size:72px">Solo guardar<br>no te da lugar</div></div>`);
  entra(f, z);
  fx("toque", z + 0.1, 0.9);
});

escena("cuatro", { fondo: "verde", paso: "lado", nota: LISTA }, (s) => {
  paso(s, 4, "Sigue tu lugar");
  const g = s.pon(`<div class="abs" style="left:0;top:470px;width:1080px;height:330px"></div>`);
  /* La fila avanza un puesto; «tú» vas marcado. */
  pon(g, `<div class="abs" style="left:70px;top:36px;color:var(--marino)">${ic("school", 210, 1.5)}</div>`);
  for (let k = 0; k < 6; k++) {
    const yo = k === 4;
    const p = pon(g, `<div class="abs c" style="left:${316 + k * 124}px;top:84px;width:110px">${persona(110, yo ? "#17375e" : "#fff", yo ? "#f2bd27" : "#4e8f8b")}${yo ? `<div class="h3" style="margin-top:14px;color:var(--marino)">Tú</div>` : ""}</div>`);
    entra(p, s.t0 + 0.4 + k * 0.08, "der", 0.35);
    if (k === 0) tl.to(p, { x: -150, opacity: 0, duration: 0.5, ease: "power2.in" }, s.t("lugar") - 0.1);
    else tl.to(p, { x: -124, duration: 0.5, ease: "power2.inOut" }, s.t("lugar") + 0.1 + k * 0.05);
  }
  fx("toque", s.t("lugar") + 0.2, 0.7);
  const t = s.t("muchas") - 0.3;
  entra(s.pon(`<div class="abs h2" style="left:90px;top:860px;color:var(--marino);font-size:72px">¿Muchos antes que tú?</div>`), t);
  const o = s.t("anotate") - 0.2;
  [0, 1, 2].forEach((k) => {
    const c = s.pon(`<div class="abs c tarj" style="left:${90 + k * 310}px;top:1000px;width:280px;height:310px;padding-top:42px;color:var(--marino)"><div style="display:grid;place-items:center">${ic("school", 150, 1.7)}</div><div class="abs" style="right:-16px;top:-24px;width:90px;height:90px;border-radius:50%;background:var(--senal);display:grid;place-items:center">${ic("plus", 60, 3.4)}</div><div class="h3" style="margin-top:22px;font-size:44px">Otro más</div></div>`);
    pop(c, o + k * 0.16, 0.7);
  });
});

escena("cinco", { fondo: "terra", paso: "lado", nota: LISTA }, (s) => {
  paso(s, 5, "Responde a tiempo");
  const c = s.pon(`<div class="abs tarj" style="left:90px;right:90px;top:440px;height:430px;overflow:hidden"><div class="fila" style="height:108px;background:var(--marino);color:#fff;padding:0 40px;gap:20px">${ic("bell-ring", 58, 2.1)}<div class="h3" style="font-size:52px">Te asignaron un cupo</div></div></div>`);
  entra(c, s.t("responde") - 0.2);
  fx("marca", s.t("responde"), 0.7);
  /* Dos días hábiles: el aviso llega un jueves y vence el lunes. */
  const dias = ["J", "V", "S", "D", "L", "M"], cal = pon(c, `<div class="abs" style="left:36px;right:36px;top:142px;display:grid;grid-template-columns:repeat(6,1fr);gap:16px"></div>`);
  dias.forEach((d, k) => {
    const habil = k === 1 || k === 4;
    const e = pon(cal, `<div class="c" style="height:250px;border-radius:20px;background:${k === 2 || k === 3 ? "#e3e7eb" : "var(--papel)"};color:${k === 2 || k === 3 ? "#8894a1" : "var(--marino)"};padding-top:28px"><div class="h2" style="font-size:66px">${d}</div><div class="m" style="height:120px;display:grid;place-items:center">${k === 0 ? ic("mail", 76, 2) : ""}</div></div>`);
    if (!habil) return;
    const t = s.t("2") - 0.05 + (k === 4 ? 0.5 : 0);
    tl.to(e, { backgroundColor: "#f2bd27", duration: 0.2 }, t);
    const n = pon($(".m", e), `<div class="h1" style="font-size:104px">${k === 1 ? 1 : 2}</div>`);
    pop(n, t, 0.9);
  });
  const z = s.t("si") - 0.2;
  const b = s.pon(`<div class="abs h2" style="left:90px;top:905px;font-size:62px;color:var(--marino)">2 días hábiles para aceptar</div>`);
  entra(b, s.t("dias") - 0.1);
  const f = s.pon(`<div class="abs fila" style="left:90px;right:90px;top:1000px;gap:30px;justify-content:space-between"></div>`);
  entra(f, z);
  pon(f, `<div class="fila" style="gap:24px;color:var(--gris)">${persona(130, "#17375e", "#f2bd27")}<div style="color:var(--terra-t)">${ic("arrow-right", 110, 2.4)}</div>${persona(130, "#fff", "#1e8e89")}</div>`);
  pon(f, `<div class="h3" style="font-size:48px;color:var(--terra-t)">Si no, pasa a la<br>familia siguiente</div>`);
  const h = s.pon(`<div class="abs fila" style="left:90px;right:90px;top:1190px;height:160px;border-radius:26px;background:var(--marino);color:#fff;padding:0 44px;gap:30px">${ic("phone", 76, 2)}<div><div class="txt" style="font-size:32px;color:#c3d2e0">Ayuda del ministerio</div><div class="h2" style="font-size:68px">600 600 2626</div></div></div>`);
  entra(h, s.t("familia") - 0.2);
});

escena("cierre", { fondo: "marino" }, (s) => {
  const a = s.pon(`<div class="abs" style="inset:0"></div>`);
  const t = s.t("mandaselo") - 0.45;
  entra(pon(a, `<div class="abs h1" style="left:90px;top:252px;font-size:106px">Todo en «Colegios»</div>`), s.t0 + 0.2);
  const tel = telefono(s, { y: 402 });
  a.appendChild(tel.el);
  const p = tel.pagina("colegios", 14000, 15500).en(14178);
  p.ve(14560, s.t("enlaces") - 0.5, 0.8);
  p.marca(28, 14806, 222, 110, s.t("enlaces") + 0.25);
  sale(a, t - 0.05, 0.3);
  cierre(s, { t: t + 0.1, frase: "Los pasos para postular, con sus enlaces" });
});
