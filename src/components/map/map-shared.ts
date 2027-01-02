import type { TerritoryArea } from "@/data/communes";
import { googleMapsUrls } from "@/lib/maps";
import type { BusLine, Weekday } from "@/types";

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
  /** Contornos que ocupa [lat, lng]: la franja de una feria, una plaza. */
  shape?: [number, number][][] | null;
  /** Recorridos que paran ahí, con su destino (paraderos). */
  lines?: BusLine[];
  /** Recorridos que paran a menos de 300 m. */
  buses?: string[];
  /** Enlace oficial propio del lugar. */
  link?: { label: string; href: string };
  /** Foto real del lugar, con su crédito. */
  photo?: PlacePhoto;
}

export interface PlacePhoto {
  src: string;
  srcSet?: string;
  alt: string;
  author: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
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
  /* Dos vecinos: el mismo color de las oficinas municipales, otra figura. */
  comunitario:
    '<circle cx="8.6" cy="8" r="3.4" fill="#fff"/><path d="M2 19.5c0-4 2.8-6.6 6.6-6.6s6.6 2.6 6.6 6.6z" fill="#fff"/><circle cx="17" cy="9.2" r="2.6" fill="#fff"/><path d="M15.4 13.6c3.9-1 6.8 1.5 6.8 5.9h-5.1c0-2.4-.6-4.4-1.7-5.9z" fill="#fff"/>',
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
  /* Torre de argollas: el mismo color de los colegios, otra figura. */
  jardin:
    '<path d="M12 3v3" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><rect x="8" y="6" width="8" height="4" rx="2" fill="#fff"/><rect x="5.5" y="11" width="13" height="4" rx="2" fill="#fff"/><rect x="3" y="16" width="18" height="4.4" rx="2.2" fill="#fff"/>',
  /* Bolsa de compras. */
  comercio:
    '<path d="M5 8.5h14l1 12H4z" fill="#fff"/><path d="M8.5 8.5V7a3.5 3.5 0 017 0v1.5" stroke="#fff" stroke-width="2.2" fill="none"/>',
  /* Micro de frente. */
  paradero:
    '<path d="M6.5 3h11A2.5 2.5 0 0120 5.5V18H4V5.5A2.5 2.5 0 016.5 3zM6 18h3.5v3H6zM14.5 18H18v3h-3.5z" fill="#fff"/><path d="M6.5 7h11v4.5h-11z" fill="#17375e"/><circle cx="7.7" cy="14.8" r="1.2" fill="#17375e"/><circle cx="16.3" cy="14.8" r="1.2" fill="#17375e"/>',
  /* Tren de frente. */
  transporte:
    '<path d="M7 2.5h10a3 3 0 013 3V14a3 3 0 01-3 3H7a3 3 0 01-3-3V5.5a3 3 0 013-3z" fill="#fff"/><path d="M6.5 6h11v4.6h-11z" fill="#17375e"/><circle cx="8" cy="13.8" r="1.3" fill="#17375e"/><circle cx="16" cy="13.8" r="1.3" fill="#17375e"/><path d="M8 18.4L5.8 21.6M16 18.4l2.2 3.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
  /* Tarjeta con chip. */
  bip:
    '<rect x="2" y="5" width="20" height="14" rx="2.4" fill="#fff"/><path d="M5.2 9.2h4.6v3.6H5.2z" fill="#17375e"/><path d="M5.2 15.8h7.6" stroke="#17375e" stroke-width="1.6"/><path d="M14.6 9a4 4 0 010 4M17.2 7.6a7 7 0 010 6.8" stroke="#17375e" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  /* Árbol. */
  verde:
    '<path d="M12 2.5l6.5 8.5h-3l4 6h-15l4-6h-3z" fill="#fff"/><path d="M12 16v6" stroke="#fff" stroke-width="2.6"/>',
};

/**
 * Categorías con marcador cuadrado. Ya no quedan colores que se distingan de
 * los demás (ver `categoryColors`), así que al Metro lo separa su forma.
 */
const squareCategories = new Set(["transporte"]);
export const isSquare = (category: string) => squareCategories.has(category);

/** Sector del lugar o, si la comuna no publica sectores, su unidad vecinal. */
export const zoneText = (place: Pick<MapPlace, "sector" | "unit">) =>
  place.sector
    ? `Sector ${place.sector}${place.unit ? ` · ${place.unit}` : ""}`
    : (place.unit ?? null);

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

export const NEAR_LABEL = "Micros a menos de 300 m";

/** «Alameda» o «Mapocho (lunes a viernes)». */
export const lineTo = (line: BusLine) => {
  const days = line.weekdaysOnly
    ? " (lunes a viernes)"
    : line.notSundays
      ? " (lunes a sábado)"
      : "";
  return `${line.to[0].toUpperCase()}${line.to.slice(1)}${days}`;
};

/** Contenido de la ventana emergente de un lugar, igual en los dos mapas. */
export function popupHtml(place: MapPlace): string {
  const urls = googleMapsUrls(place);
  const line = (text: string, style = "margin-top:2px;color:#4b5563") =>
    `<span style="display:block;${style}">${escapeHtml(text)}</span>`;
  const zone = zoneText(place);
  const lines = (place.lines ?? [])
    .map(
      (l) =>
        `<li style="display:flex;gap:8px;padding:3px 0"><b style="flex:0 0 42px;color:#17375e">${escapeHtml(l.route)}</b><span>${escapeHtml(lineTo(l))}</span></li>`
    )
    .join("");
  const { photo } = place;
  const credit = (text: string, href: string) =>
    `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="color:#4b5563">${escapeHtml(text)}</a>`;
  return `<div style="min-width:200px">
    ${
      photo
        ? `<img src="${escapeHtml(photo.src)}"${photo.srcSet ? ` srcset="${escapeHtml(photo.srcSet)}"` : ""} alt="${escapeHtml(photo.alt)}" width="320" height="160" style="display:block;width:100%;height:120px;object-fit:cover;border-radius:6px"><span style="display:block;margin:2px 0 8px;font-size:11px;color:#4b5563">Foto: ${credit(photo.author, photo.sourceUrl)} · ${credit(photo.license, photo.licenseUrl)}</span>`
        : ""
    }
    <strong style="display:block;font-size:14px;padding-right:14px">${escapeHtml(place.name)}</strong>
    ${place.address ? line(place.address) : ""}
    ${place.schedule ? line(place.schedule, "margin-top:4px;font-weight:700;color:#374151") : ""}
    ${(place.details ?? []).map((d) => line(d, "margin-top:4px;color:#374151")).join("")}
    ${lines ? `<ul style="list-style:none;margin:6px 0 0;padding:0;max-height:170px;overflow-y:auto;color:#374151">${lines}</ul>` : ""}
    ${place.buses?.length ? line(`${NEAR_LABEL}: ${place.buses.join(", ")}`, "margin-top:4px;color:#374151") : ""}
    ${zone ? line(zone) : ""}
    <span style="display:flex;flex-direction:column;gap:4px;margin-top:8px">
      ${
        place.href
          ? `<a href="${escapeHtml(place.href)}" style="color:#136a66;font-weight:700">Ver ficha en MiComuna360</a>`
          : ""
      }
      ${
        place.link
          ? `<a href="${escapeHtml(place.link.href)}" target="_blank" rel="noopener noreferrer" style="color:#136a66;font-weight:700">${escapeHtml(place.link.label)} ↗</a>`
          : ""
      }
      <a href="${urls.llegar}" target="_blank" rel="noopener noreferrer">Cómo llegar ↗</a>
      <a href="${urls.calle}" target="_blank" rel="noopener noreferrer">Ver la calle (Street View) ↗</a>
      <a href="${urls.ver}" target="_blank" rel="noopener noreferrer">Ver en Google Maps ↗</a>
    </span>
  </div>`;
}
