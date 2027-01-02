"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const key = "mc360:medicion:v1";
const changed = "mc360:preferencias";

function subscribe(update: () => void) {
  window.addEventListener(changed, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener("storage", update);
  };
}

function preference() {
  if (location.origin !== "https://micomuna360.cl") return "off";
  try {
    return localStorage.getItem(key) ?? "pending";
  } catch {
    return "off";
  }
}

function choose(value: "yes" | "no" | "pending") {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
  if (value !== "yes") {
    for (const name of ["_ga", "_ga_JMMGQSPWZZ"]) {
      document.cookie = name + "=; Max-Age=0; Path=/; Domain=micomuna360.cl; Secure";
    }
  }
  window.dispatchEvent(new Event(changed));
}

const option = "rounded-md border border-current px-3 py-2 text-sm font-semibold hover:underline";

export function Measurement() {
  const path = usePathname();
  const state = useSyncExternalStore(subscribe, preference, () => "off");
  if (state === "off") return null;
  return (
    <aside aria-label="Privacidad y medición" className={state === "pending"
        ? "fixed inset-x-3 bottom-16 z-40 mx-auto max-h-[55dvh] max-w-xl overflow-auto rounded-xl border border-white/30 bg-brand-navy p-4 text-sm text-brand-ivory shadow-lg lg:bottom-4"
        : "mx-auto max-w-6xl px-4 py-3 text-sm text-brand-ivory"}>
      {state === "pending" ? (
        <>
          <p className="max-w-2xl">
            ¿Nos ayudas a mejorar MiComuna360? Si aceptas, Google Analytics usará
            cookies para contar visitas a secciones públicas. No compartimos tus
            búsquedas ni tus respuestas. Puedes cambiar tu elección al pie de la página.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className={option} onClick={() => choose("yes")}>Aceptar medición</button>
            <button type="button" className={option} onClick={() => choose("no")}>Rechazar</button>
          </div>
        </>
      ) : (
        <button type="button" className="underline" onClick={() => choose("pending")}>
          Cambiar preferencias de medición
        </button>
      )}
      {state === "yes" && (
        <iframe key={path} title="Medición de visitas" hidden referrerPolicy="no-referrer"
          src="/medicion.html" />
      )}
    </aside>
  );
}
