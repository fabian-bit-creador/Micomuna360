"use client";

import { useMemo, useSyncExternalStore } from "react";

/*
 * Lo que el vecino elige va en el fragmento de la URL (#a=…&b=…): se puede
 * compartir y no llega al servidor.
 */
const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
/* «Saltar al contenido» también cambia el fragmento, pero no borra lo elegido. */
let last = { path: "", hash: "" };
const read = () => {
  const path = window.location.pathname;
  const hash = window.location.hash.slice(1);
  if (hash === "" || hash.includes("=")) last = { path, hash };
  return last.path === path ? last.hash : "";
};
const readServer = () => "";

/** Cambia el fragmento sin sumar un paso al botón «Atrás»; "" quita la clave. */
function update(changes: Record<string, string>) {
  const next = new URLSearchParams(read());
  for (const [key, value] of Object.entries(changes)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  window.history.replaceState(null, "", `#${next}`);
  /* `replaceState` no avisa que cambió el fragmento. */
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/** Parámetros del fragmento de la URL y cómo cambiarlos. */
export function useHashParams() {
  const hash = useSyncExternalStore(subscribe, read, readServer);
  const params = useMemo(() => new URLSearchParams(hash), [hash]);
  return { hash, params, update };
}

/**
 * Comparte la página con lo elegido, o copia su enlace. Devuelve qué decirle
 * al vecino.
 */
export async function shareSelection(title: string): Promise<string> {
  const url = new URL(`#${read()}`, window.location.href).href;
  try {
    if (navigator.share) {
      await navigator.share({ title, url });
      return "";
    }
    await navigator.clipboard.writeText(url);
    return "Enlace copiado";
  } catch (error) {
    /* Cerrar el menú de compartir no es un error. */
    return error instanceof DOMException && error.name === "AbortError"
      ? ""
      : "No se pudo copiar: usa la dirección del navegador";
  }
}
