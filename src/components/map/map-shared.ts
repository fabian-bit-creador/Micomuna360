import type { TerritoryArea } from "@/data/communes";
import { googleMapsUrls } from "@/lib/maps";
import type { Weekday } from "@/types";

/** Lugar con coordenadas verificadas, listo para dibujarse en el mapa. */
export interface MapPlace {
  id: string;
  name: string;
  /** Dirección; null si ninguna fuente oficial la trae. */
  address: string | null;
  category: string;
  lat: number;
  lng: number;
  /** Enlace a la ficha propia en MiComuna360; null si todo va en el mapa. */
  href: string | null;
  /** Sector y unidad vecinal donde cae el lugar, si la comuna los publica. */
  sector?: string | null;
  unit?: string | null;
  /** Teléfono publicado del lugar, si tiene. */
  phone?: string | null;
  /** Días y horario, en palabras (ferias). */
  schedule?: string | null;
  /** Otros datos cortos, uno por línea (niveles y costo de un colegio). */
  details?: string[];
  /** Días en que funciona (ferias), para el filtro «hoy». */
  days?: Weekday[];
  /** Franja que ocupa en la calle [lat, lng] (ferias). */
  shape?: [number, number][] | null;
}

/** Lo que comparten el mapa plano (Leaflet) y el mapa en 3D (MapLibre). */
export interface MapViewProps {
  places: MapPlace[];
  center: { lat: number; lng: number };
  zoom: number;
  /** Color de marca por categoría, para los marcadores. */
  colors: Record<string, string>;
  /** Límite comunal oficial [lat, lng], dibujado como contorno. */
  boundary?: [number, number][] | null;
  /** División territorial visible (sectores o unidades vecinales), con rótulos. */
  areas?: TerritoryArea[];
  /** Zoom mínimo al que se muestran los rótulos de `areas`. */
  labelMinZoom?: number;
  /** Sector destacado (el elegido o el del vecino). */
  highlight?: TerritoryArea | null;
  /** Encuadre al filtrar (p. ej. el sector elegido); si no, toda la comuna. */
  frame?: [number, number][] | null;
  /** Lugar elegido en la lista: el mapa lo muestra y abre su ficha. */
  selectedId?: string | null;
  /** Avisa qué lugar abrió el vecino en el mapa (para marcarlo en la lista). */
  onSelect?: (id: string | null) => void;
  /** Posición del vecino («cerca de mí»); solo vive en su navegador. */
  userPosition?: { lat: number; lng: number } | null;
  /**
   * En el celular la ficha del lugar la muestra el padre en una hoja
   * inferior: el mapa no abre ventanas emergentes, solo avisa la selección.
   */
  sheetMode?: boolean;
  /**
   * Mapa ampliado a toda la pantalla: ahí un dedo mueve el mapa y la rueda
   * del mouse acerca, porque ya no hay página que bajar.
   */
  expanded?: boolean;
  onToggleExpanded?: () => void;
  /** Botón «Mi ubicación» sobre el mapa (el mismo «Cerca de mí»). */
  onLocate?: () => void;
  locating?: boolean;
}

/* Glifo blanco por categoría (trazos simples, 24×24), para no depender
   solo del color. */
export const glyphs: Record<string, string> = {
  municipal:
    '<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10h20L12 3z" stroke="#fff" stroke-width="2.2" fill="none" stroke-linejoin="round"/>',
  salud:
    '<path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>',
  deporte:
    '<circle cx="12" cy="12" r="7" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M5 12h14M12 5c3 3 3 11 0 14M12 5c-3 3-3 11 0 14" stroke="#fff" stroke-width="1.6" fill="none"/>',
  seguridad:
    '<path d="M12 3l7 3v5c0 4.4-3 7.8-7 10-4-2.2-7-5.6-7-10V6z" fill="#fff"/>',
  /* Toldo de feria. */
  feria:
    '<path d="M3 9l2-5h14l2 5c0 1.4-1.1 2.5-2.5 2.5S16 10.4 16 9c0 1.4-1.1 2.5-2.5 2.5S11 10.4 11 9c0 1.4-1.1 2.5-2.5 2.5S6 10.4 6 9c0 1.4-1.1 2.5-2.5 2.5" fill="#fff"/><path d="M5 13v7h14v-7" stroke="#fff" stroke-width="2.2" fill="none" stroke-linejoin="round"/>',
  /* Birrete. */
  educacion:
    '<path d="M12 4L1.5 9.5 12 15l10.5-5.5z" fill="#fff"/><path d="M6 13v4c0 1.6 2.7 3 6 3s6-1.4 6-3v-4" stroke="#fff" stroke-width="2.2" fill="none"/>',
};

export function escapeHtml(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c] ?? c
  );
}

/** Contenido de la ventana emergente de un lugar, igual en los dos mapas. */
export function popupHtml(place: MapPlace): string {
  const urls = googleMapsUrls(place);
  const line = (text: string, style = "margin-top:2px;color:#4b5563") =>
    `<span style="display:block;${style}">${escapeHtml(text)}</span>`;
  const sector = place.sector
    ? `Sector ${place.sector}${place.unit ? ` · ${place.unit}` : ""}`
    : null;
  return `<div style="min-width:200px">
    <strong style="display:block;font-size:14px;padding-right:14px">${escapeHtml(place.name)}</strong>
    ${place.address ? line(place.address) : ""}
    ${place.schedule ? line(place.schedule, "margin-top:4px;font-weight:700;color:#374151") : ""}
    ${(place.details ?? []).map((d) => line(d, "margin-top:4px;color:#374151")).join("")}
    ${sector ? line(sector) : ""}
    <span style="display:flex;flex-direction:column;gap:4px;margin-top:8px">
      ${
        place.href
          ? `<a href="${escapeHtml(place.href)}" style="color:#136a66;font-weight:700">Ver ficha en MiComuna360</a>`
          : ""
      }
      <a href="${urls.llegar}" target="_blank" rel="noopener noreferrer">Cómo llegar ↗</a>
      <a href="${urls.calle}" target="_blank" rel="noopener noreferrer">Ver la calle (Street View) ↗</a>
      <a href="${urls.ver}" target="_blank" rel="noopener noreferrer">Ver en Google Maps ↗</a>
    </span>
  </div>`;
}
