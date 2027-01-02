"use client";

import { useEffect, useRef, useState } from "react";

import L from "./leaflet-global";
import "leaflet.markercluster";

import { MapControls } from "./map-controls";
import {
  escapeHtml,
  glyphs,
  isSquare,
  popupHtml,
  type MapViewProps,
} from "./map-shared";

import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";

/** Acercamiento con que se ve un lugar elegido en la lista: su manzana. */
const PLACE_ZOOM = 16;

/** Va hasta el lugar y lo separa de su grupo; después avisa. */
function goTo(
  map: L.Map,
  cluster: L.MarkerClusterGroup,
  marker: L.Marker,
  done: () => void
) {
  if (map.getZoom() < PLACE_ZOOM) {
    map.setView(marker.getLatLng(), PLACE_ZOOM, { animate: false });
  }
  /* Los grupos se separan con una animación. Pedir el lugar antes de que
     termine deja el aviso sin llegar, y la ficha sin abrirse. En ese rato se
     pudo salir de la página o cambiar de filtro: entonces no se hace nada. */
  const show = () => {
    if (map.hasLayer(cluster) && cluster.hasLayer(marker)) {
      cluster.zoomToShowLayer(marker, done);
    }
  };
  const { _inZoomAnimation: moving } = cluster as L.MarkerClusterGroup & {
    _inZoomAnimation?: number;
  };
  if (moving) cluster.once("animationend", show);
  else show();
}

/** Superficie aproximada de un polígono (para ordenar rótulos). */
function ringArea(ring: [number, number][]): number {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += (ring[j][1] + ring[i][1]) * (ring[j][0] - ring[i][0]);
  }
  return Math.abs(sum / 2);
}

/**
 * Mapa comunal sobre OpenStreetMap. Se carga solo en el navegador
 * (next/dynamic con ssr:false) porque Leaflet necesita el DOM. Los lugares
 * cercanos se agrupan en un círculo con el número de lugares; al acercarse
 * se separan.
 */
export default function MapView({
  places,
  center,
  zoom,
  colors,
  boundary = null,
  areas = [],
  labelMinZoom = 13,
  highlight = null,
  frame = null,
  selectedId = null,
  onSelect,
  userPosition = null,
  sheetMode = false,
  expanded = false,
  onToggleExpanded,
  onLocate,
  locating = false,
}: MapViewProps) {
  /* Aviso breve sobre el mapa (cómo moverlo o acercarlo). */
  const [hint, setHint] = useState<string | null>(null);
  const touchRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null);
  const markersRef = useRef(new Map<string, L.Marker>());
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const areaLayerRef = useRef<L.LayerGroup | null>(null);
  const shapeLayerRef = useRef<L.LayerGroup | null>(null);
  /* El aviso al padre se guarda en una ref para no recrear los marcadores
     cada vez que cambia la función. */
  const onSelectRef = useRef(onSelect);
  /* El #id de llegada se atiende una sola vez: después, filtrar o cambiar
     de sector debe encuadrar lo filtrado y no volver a ese lugar. */
  const hashHandledRef = useRef(false);
  /* Tocó el marcador en el mapa: ahí se respeta el acercamiento que tenía. */
  const tappedRef = useRef(false);
  /* Reacomoda los rótulos de sectores (ver más abajo); los marcadores la
     llaman cuando cambian. */
  const syncLabelsRef = useRef<() => void>(() => {});
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Crear el mapa una sola vez.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    /* En pantallas táctiles un dedo baja la página y dos mueven el mapa
       (el gesto de pellizco de Leaflet también lo desplaza). */
    const touch = window.matchMedia("(pointer: coarse)").matches;
    touchRef.current = touch;
    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom,
      // Evita capturar el scroll de la página al pasar por encima.
      scrollWheelZoom: false,
      // Los botones de acercar y alejar son propios (más grandes, en español).
      zoomControl: false,
      dragging: !touch,
    });
    map.on("popupopen", (e) => {
      e.popup
        .getElement()
        ?.querySelector(".leaflet-popup-close-button")
        ?.setAttribute("aria-label", "Cerrar ficha");
    });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    if (boundary && boundary.length > 3) {
      L.polygon(boundary, {
        color: "#17375e",
        weight: 2,
        dashArray: "6 4",
        fillColor: "#17375e",
        fillOpacity: 0.04,
        interactive: false,
      }).addTo(map);
    }
    /* Rótulos de sectores y unidades vecinales: sobre los polígonos, bajo
       los marcadores, y sin capturar toques. */
    const labelPane = map.createPane("areaLabels");
    labelPane.style.zIndex = "450";
    labelPane.style.pointerEvents = "none";
    areaLayerRef.current = L.layerGroup().addTo(map);
    /* Franjas de las ferias y áreas verdes: bajo los marcadores. */
    shapeLayerRef.current = L.layerGroup().addTo(map);
    clusterRef.current = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 44,
      spiderfyOnMaxZoom: true,
      /* Círculo azul marino con el número de lugares, en la paleta del sitio. */
      iconCreateFunction: (cluster) => {
        const n = cluster.getChildCount();
        return L.divIcon({
          className: "",
          html: `<span style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:999px;background:#17375e;color:#fff;font:700 13px/1 sans-serif;box-shadow:0 0 0 3px #fff,0 1px 5px rgba(0,0,0,.45)" aria-label="${n} lugares">${n}</span>`,
          iconSize: [34, 34],
        });
      },
    }).addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    let hintTimer: number | undefined;
    const flash = (text: string) => {
      setHint(text);
      window.clearTimeout(hintTimer);
      hintTimer = window.setTimeout(() => setHint(null), 1500);
    };
    const container = containerRef.current;
    /* Celular: un dedo baja la página; si intenta mover el mapa, se le
       explica cómo. Ampliado, un dedo ya mueve el mapa. */
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1 || map.dragging.enabled()) return;
      flash("Usa dos dedos para mover el mapa, o presiona «Ampliar»");
    };
    /* Computador: la rueda baja la página; con Ctrl (o el gesto de
       pellizco del panel táctil) acerca y aleja. */
    let lastWheel = 0;
    const onWheel = (e: WheelEvent) => {
      if (map.scrollWheelZoom.enabled()) return;
      if (!e.ctrlKey && !e.metaKey) {
        flash("Para acercar, usa Ctrl + la rueda del mouse o los botones + y −");
        return;
      }
      e.preventDefault();
      const now = Date.now();
      if (now - lastWheel < 250) return;
      lastWheel = now;
      map.setZoomAround(
        map.mouseEventToContainerPoint(e),
        map.getZoom() + (e.deltaY < 0 ? 1 : -1)
      );
    };
    if (touch) container.addEventListener("touchmove", onTouchMove, { passive: true });
    else container.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      container.removeEventListener("touchmove", onTouchMove);
      container.removeEventListener("wheel", onWheel);
      window.clearTimeout(hintTimer);
      /* Leaflet deja un temporizador de 250 ms al animar el zoom que falla
         si el mapa ya se quitó (p. ej. al pasar a la lista justo al cargar);
         ese temporizador no hace nada si no hay una animación en curso. */
      (map as L.Map & { _animatingZoom?: boolean })._animatingZoom = false;
      map.remove();
      mapRef.current = null;
      clusterRef.current = null;
      userLayerRef.current = null;
      areaLayerRef.current = null;
      shapeLayerRef.current = null;
    };
  }, [center.lat, center.lng, zoom, boundary]);

  // Redibujar marcadores cuando cambian los filtros.
  useEffect(() => {
    const cluster = clusterRef.current;
    const shapes = shapeLayerRef.current;
    if (!cluster) return;
    cluster.clearLayers();
    /* Si el mapa venía acercándose a un lugar, la biblioteca lo busca de nuevo
       al terminar, y sin grupo falla y se lleva la página. Con el conjunto
       como grupo entiende que ya no está y deja de buscarlo. */
    for (const marker of markersRef.current.values()) {
      Object.assign(marker, { __parent: cluster });
    }
    shapes?.clearLayers();

    const markers = new Map<string, L.Marker>();
    for (const place of places) {
      const color = colors[place.category] ?? "#2a78d6";
      const glyph = glyphs[place.category] ?? "";
      const radius = isSquare(place.category) ? 7 : 999;
      const icon = L.divIcon({
        className: "",
        /* Anillo blanco de 2px: separa marcadores que se tocan. */
        html: `<span style="display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:${radius}px;background:${color};box-shadow:0 0 0 2px #fff,0 1px 4px rgba(0,0,0,.45)"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">${glyph}</svg></span>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        popupAnchor: [0, -15],
      });
      const marker = L.marker([place.lat, place.lng], { icon, title: place.name });
      if (place.shape && shapes) {
        L.polygon(place.shape.map((ring) => [ring]), {
          color,
          weight: 2,
          fillColor: color,
          fillOpacity: 0.45,
        })
          .on("click", () =>
            cluster.zoomToShowLayer(marker, () =>
              sheetMode ? onSelectRef.current?.(place.id) : marker.openPopup()
            )
          )
          .addTo(shapes);
      }
      if (sheetMode) {
        marker.on("click", () => {
          tappedRef.current = true;
          onSelectRef.current?.(place.id);
        });
        cluster.addLayer(marker);
        markers.set(place.id, marker);
        continue;
      }
      marker.bindPopup(popupHtml(place));
      marker.on("popupopen", () => onSelectRef.current?.(place.id));
      marker.on("popupclose", () => onSelectRef.current?.(null));
      cluster.addLayer(marker);
      markers.set(place.id, marker);
    }
    markersRef.current = markers;

    // Si se llegó con #id (buscador, Servicios, una ficha), abrir ese lugar.
    const targetId = hashHandledRef.current
      ? ""
      : decodeURIComponent(window.location.hash.slice(1));
    hashHandledRef.current = true;
    const target = markers.get(targetId);
    if (target && mapRef.current) {
      goTo(mapRef.current, cluster, target, () =>
        sheetMode ? onSelectRef.current?.(targetId) : target.openPopup()
      );
    } else if (places.length > 1 && mapRef.current) {
      // Encuadrar los marcadores visibles y la comuna (o el sector elegido).
      const points = places.map((p) => [p.lat, p.lng] as [number, number]);
      mapRef.current.fitBounds(
        L.latLngBounds([...points, ...(frame ?? boundary ?? [])]),
        { padding: [24, 24], maxZoom: 16 }
      );
    } else if (frame && mapRef.current) {
      mapRef.current.fitBounds(L.latLngBounds(frame), { padding: [24, 24] });
    }
    /* Los grupos de marcadores cambian: reacomodar los rótulos cuando
       terminen de moverse. */
    requestAnimationFrame(() => syncLabelsRef.current());
  }, [places, colors, boundary, frame, sheetMode]);

  // Sectores o unidades vecinales, con su rótulo, y el sector destacado.
  useEffect(() => {
    const layer = areaLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;
    layer.clearLayers();
    const labels: { el: HTMLElement | null; priority: number }[] = [];
    for (const area of areas) {
      L.polygon(area.ring, {
        color: "#17375e",
        weight: 1.5,
        opacity: 0.6,
        fill: false,
        interactive: false,
      }).addTo(layer);
      const text = escapeHtml(area.shortName ?? area.name);
      const label = L.marker(area.label, {
        pane: "areaLabels",
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: "",
          /* Caja del tamaño del texto, centrada en el punto: así se puede
             saber si choca con otro rótulo. */
          html: `<span data-area-label style="display:block;width:max-content;max-width:112px;transform:translate(-50%,-50%);text-align:center;font:700 ${area.shortName ? 11 : 12}px/1.15 var(--font-sans),sans-serif;color:#17375e;text-shadow:0 0 2px #fff,0 0 3px #fff,0 0 4px #fff">${text}</span>`,
          iconSize: [0, 0],
        }),
      }).addTo(layer);
      labels.push({
        el: (label.getElement()?.firstElementChild as HTMLElement | null) ?? null,
        /* Primero el sector destacado; después, los más grandes. */
        priority: (highlight?.id === area.id ? 1e6 : 0) + ringArea(area.ring) * 1e4,
      });
    }
    labels.sort((a, b) => b.priority - a.priority);
    if (highlight) {
      L.polygon(highlight.ring, {
        color: "#136a66",
        weight: 3,
        fillColor: "#1e8e89",
        fillOpacity: 0.12,
        interactive: false,
      }).addTo(layer);
    }
    /* Rótulos solo cuando caben: con poco zoom no se muestran, y un rótulo
       que chocaría con otro más importante se oculta hasta acercarse. */
    const pane = map.getPane("areaLabels");
    const syncLabels = () => {
      const show = map.getZoom() >= labelMinZoom;
      if (pane) pane.style.display = show ? "" : "none";
      if (!show) return;
      /* Los marcadores y grupos mandan: un rótulo que quedaría debajo de
         uno se oculta (se lee al acercarse o en la lista de sectores). */
      const placed: DOMRect[] = [
        ...map
          .getPane("markerPane")!
          .querySelectorAll<HTMLElement>(".leaflet-marker-icon"),
        /* Y los botones sobre el mapa (ampliar, acercar…). */
        ...(map
          .getContainer()
          .parentElement?.querySelectorAll<HTMLElement>(":scope > div > button, :scope > div > div > button") ??
          []),
      ].map((m) => m.getBoundingClientRect());
      for (const { el } of labels) {
        if (!el) continue;
        el.style.visibility = "";
        const r = el.getBoundingClientRect();
        const hit = placed.some(
          (p) =>
            r.left < p.right + 4 &&
            r.right > p.left - 4 &&
            r.top < p.bottom + 2 &&
            r.bottom > p.top - 2
        );
        if (hit) el.style.visibility = "hidden";
        else placed.push(r);
      }
    };
    syncLabels();
    syncLabelsRef.current = syncLabels;
    const cluster = clusterRef.current;
    map.on("zoomend moveend resize", syncLabels);
    cluster?.on("animationend", syncLabels);
    return () => {
      map.off("zoomend moveend resize", syncLabels);
      cluster?.off("animationend", syncLabels);
      syncLabelsRef.current = () => {};
    };
  }, [areas, highlight, labelMinZoom]);

  // Lugar elegido desde la lista: separarlo del grupo y abrir su ficha.
  useEffect(() => {
    if (!selectedId) return;
    const marker = markersRef.current.get(selectedId);
    const cluster = clusterRef.current;
    const map = mapRef.current;
    if (!map || !marker || !cluster || marker.isPopupOpen()) return;
    const open = () => {
      if (!sheetMode) {
        marker.openPopup();
        return;
      }
      /* La hoja del celular tapa la parte de abajo del mapa: el lugar va en
         el cuarto superior. */
      const point = map.latLngToContainerPoint(marker.getLatLng());
      const size = map.getSize();
      map.panBy([point.x - size.x / 2, point.y - size.y / 4]);
    };
    if (tappedRef.current) cluster.zoomToShowLayer(marker, open);
    else goTo(map, cluster, marker, open);
    tappedRef.current = false;
  }, [selectedId, sheetMode]);

  // Posición del vecino: un punto azul que no sale de su navegador.
  useEffect(() => {
    const layer = userLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;
    layer.clearLayers();
    if (!userPosition) return;
    L.circleMarker([userPosition.lat, userPosition.lng], {
      radius: 8,
      color: "#fff",
      weight: 3,
      fillColor: "#2a78d6",
      fillOpacity: 1,
    })
      .bindTooltip("Estás aquí")
      .addTo(layer);
    map.setView([userPosition.lat, userPosition.lng], Math.max(map.getZoom(), 15));
  }, [userPosition]);

  // Ampliado: el mapa toma su nuevo tamaño y un dedo (o la rueda) lo mueve.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.invalidateSize();
    if (expanded) {
      map.dragging.enable();
      map.scrollWheelZoom.enable();
    } else {
      if (touchRef.current) map.dragging.disable();
      map.scrollWheelZoom.disable();
    }
  }, [expanded]);

  /* «Ver toda la comuna»: vuelve a encuadrar lo que está filtrado. */
  function showAll() {
    const map = mapRef.current;
    if (!map) return;
    map.closePopup();
    const points = [
      ...places.map((p) => [p.lat, p.lng] as [number, number]),
      ...(frame ?? boundary ?? []),
    ];
    if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { padding: [24, 24], maxZoom: 16 });
    }
  }

  return (
    /* El tamaño y el borde van en este contenedor: Leaflet agrega sus
       propias clases al div del mapa, y si React le cambiara la clase al
       ampliar, las borraría. */
    <div
      className={
        expanded
          ? "relative h-full overflow-hidden"
          : "relative h-[480px] overflow-hidden rounded-xl border md:h-[640px] lg:h-[680px]"
      }
    >
      <div
        ref={containerRef}
        role="application"
        aria-label="Mapa de lugares de la comuna"
        /* z-0 aísla el apilado de Leaflet para que sus capas y fichas no
           se dibujen por encima del encabezado fijo. */
        className="relative z-0 h-full w-full"
      />
      <p
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/45 px-6 text-center text-base font-semibold text-white transition-opacity duration-300 ${hint ? "opacity-100" : "opacity-0"}`}
      >
        {hint}
      </p>

      <MapControls
        onZoomIn={() => mapRef.current?.zoomIn()}
        onZoomOut={() => mapRef.current?.zoomOut()}
        onShowAll={showAll}
        expanded={expanded}
        onToggleExpanded={onToggleExpanded}
        onLocate={onLocate}
        locating={locating}
      />
    </div>
  );
}
