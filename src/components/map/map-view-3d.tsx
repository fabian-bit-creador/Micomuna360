"use client";

import { useEffect, useRef, useState } from "react";
import {
  LngLatBounds,
  Map as GLMap,
  Popup,
  setWorkerUrl,
  type GeoJSONSource,
} from "maplibre-gl";
import type { Feature, FeatureCollection, Position } from "geojson";

import { MapControls } from "./map-controls";
import { glyphs, isSquare, popupHtml, type MapViewProps } from "./map-shared";

import "maplibre-gl/dist/maplibre-gl.css";

/* El trabajador de MapLibre se sirve desde el propio sitio, así la política
   de seguridad no necesita permitir scripts externos ni «blob:». */
setWorkerUrl(
  new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString()
);

/** Mapa de OpenStreetMap con la altura de los edificios: libre y sin clave. */
const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const TILT = 58;

const LOCALE = {
  "Map.Title": "Mapa en 3D de la comuna",
  "Popup.Close": "Cerrar ficha",
  "AttributionControl.ToggleAttribution": "Ver los créditos del mapa",
  "CooperativeGesturesHandler.WindowsHelpText":
    "Para acercar, usa Ctrl + la rueda del mouse o los botones + y −",
  "CooperativeGesturesHandler.MacHelpText":
    "Para acercar, usa ⌘ + la rueda del mouse o los botones + y −",
  "CooperativeGesturesHandler.MobileHelpText":
    "Usa dos dedos para mover el mapa, o presiona «Ampliar»",
};

/* Los datos del sitio van en [lat, lng]; GeoJSON usa [lng, lat]. */
const flip = (ring: [number, number][]): Position[] =>
  ring.map(([lat, lng]) => [lng, lat]);

const collection = (features: Feature[]): FeatureCollection => ({
  type: "FeatureCollection",
  features,
});

const polygon = (
  ring: [number, number][],
  properties: Feature["properties"] = {}
): Feature => ({
  type: "Feature",
  properties,
  geometry: { type: "Polygon", coordinates: [flip(ring)] },
});

function boundsOf(points: [number, number][]): LngLatBounds {
  const bounds = new LngLatBounds();
  for (const [lat, lng] of points) bounds.extend([lng, lat]);
  return bounds;
}

/** Dibuja el marcador de una categoría (color, glifo blanco y su forma). */
async function markerImage(
  color: string,
  glyph: string,
  square: boolean
): Promise<ImageData> {
  const size = 64;
  const shape = (r: number, fill: string) =>
    `<rect x="${16 - r}" y="${16 - r}" width="${r * 2}" height="${r * 2}" rx="${square ? r * 0.54 : r}" fill="${fill}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">${shape(15, "#fff")}${shape(13, color)}<svg x="8.5" y="8.5" width="15" height="15" viewBox="0 0 24 24">${glyph}</svg></svg>`;
  const image = new Image(size, size);
  image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d")!;
  context.drawImage(image, 0, 0, size, size);
  return context.getImageData(0, 0, size, size);
}

interface MapView3DProps extends MapViewProps {
  /** Punto donde parte la vista: ahí los edificios ya se ven en relieve. */
  start: { lat: number; lng: number };
  /** El equipo no puede mostrar 3D, o el mapa no se pudo descargar. */
  onUnavailable: () => void;
}

/**
 * La misma comuna en 3D: edificios con volumen, calles y los mismos lugares,
 * filtros y ficha del mapa plano. Se descarga solo cuando el vecino lo pide.
 */
export default function MapView3D({
  places,
  colors,
  boundary = null,
  areas = [],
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
  start,
  onUnavailable,
}: MapView3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GLMap | null>(null);
  const [ready, setReady] = useState(false);
  const firstFrameRef = useRef(true);
  const onSelectRef = useRef(onSelect);
  const onUnavailableRef = useRef(onUnavailable);
  useEffect(() => {
    onSelectRef.current = onSelect;
    onUnavailableRef.current = onUnavailable;
  }, [onSelect, onUnavailable]);

  // Crear el mapa una sola vez.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let loaded = false;
    let map: GLMap;
    try {
      map = new GLMap({
        container,
        style: STYLE_URL,
        center: [start.lng, start.lat],
        zoom: 15.6,
        pitch: TILT,
        bearing: -20,
        maxPitch: 70,
        minZoom: 11,
        locale: LOCALE,
        cooperativeGestures: true,
        attributionControl: { compact: false },
      });
    } catch {
      /* Sin WebGL 2 no hay 3D. */
      onUnavailableRef.current();
      return;
    }
    mapRef.current = map;
    /* Solo cuenta como falla no recibir el mapa base; una tesela suelta que
       no llega deja un hueco, nada más. */
    const giveUp = () => {
      if (!loaded && !cancelled) onUnavailableRef.current();
    };
    map.on("error", giveUp);
    const timeout = window.setTimeout(giveUp, 20000);

    map.once("style.load", async () => {
      loaded = true;
      const images = await Promise.all(
        Object.entries(colors).map(
          async ([category, color]) =>
            [
              category,
              await markerImage(color, glyphs[category] ?? "", isSquare(category)),
            ] as const
        )
      );
      if (cancelled) return;
      for (const [category, image] of images) {
        map.addImage(`lugar-${category}`, image, { pixelRatio: 2 });
      }
      /* Los comercios del mapa base competirían con los lugares del sitio. */
      for (const id of ["poi_r7", "poi_r20"]) {
        if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "none");
      }
      if (map.getLayer("building-3d")) {
        map.setPaintProperty("building-3d", "fill-extrusion-color", "#d5dde6");
        map.setPaintProperty("building-3d", "fill-extrusion-opacity", 0.92);
      }

      const empty = collection([]);
      map.addSource("limite", {
        type: "geojson",
        data: boundary ? collection([polygon(boundary)]) : empty,
      });
      for (const id of ["sectores", "rotulos", "destacado", "franjas", "vecino"]) {
        map.addSource(id, { type: "geojson", data: empty });
      }
      map.addSource("lugares", {
        type: "geojson",
        data: empty,
        cluster: true,
        clusterRadius: 44,
        clusterMaxZoom: 14,
      });

      map.addLayer({
        id: "sectores",
        type: "line",
        source: "sectores",
        paint: { "line-color": "#17375e", "line-width": 1.5, "line-opacity": 0.5 },
      });
      map.addLayer({
        id: "limite",
        type: "line",
        source: "limite",
        paint: { "line-color": "#17375e", "line-width": 3, "line-dasharray": [3, 2] },
      });
      map.addLayer({
        id: "destacado",
        type: "line",
        source: "destacado",
        paint: { "line-color": "#136a66", "line-width": 4 },
      });
      map.addLayer({
        id: "franjas",
        type: "fill",
        source: "franjas",
        paint: { "fill-color": ["get", "color"], "fill-opacity": 0.55 },
      });
      map.addLayer({
        id: "rotulos",
        type: "symbol",
        source: "rotulos",
        maxzoom: 15.5,
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Noto Sans Bold"],
          "text-size": 13,
          "text-max-width": 7,
        },
        paint: {
          "text-color": "#17375e",
          "text-halo-color": "#fff",
          "text-halo-width": 2,
        },
      });
      map.addLayer({
        id: "vecino",
        type: "circle",
        source: "vecino",
        paint: {
          "circle-radius": 8,
          "circle-color": "#2a78d6",
          "circle-stroke-color": "#fff",
          "circle-stroke-width": 3,
        },
      });
      map.addLayer({
        id: "grupos",
        type: "circle",
        source: "lugares",
        filter: ["has", "point_count"],
        paint: {
          "circle-radius": 17,
          "circle-color": "#17375e",
          "circle-stroke-color": "#fff",
          "circle-stroke-width": 3,
        },
      });
      map.addLayer({
        id: "grupos-numero",
        type: "symbol",
        source: "lugares",
        filter: ["has", "point_count"],
        layout: {
          "text-field": ["get", "point_count"],
          "text-font": ["Noto Sans Bold"],
          "text-size": 13,
          "text-allow-overlap": true,
          "icon-allow-overlap": true,
        },
        paint: { "text-color": "#fff" },
      });
      map.addLayer({
        id: "lugares",
        type: "symbol",
        source: "lugares",
        filter: ["!", ["has", "point_count"]],
        layout: {
          "icon-image": ["concat", "lugar-", ["get", "category"]],
          "icon-allow-overlap": true,
          "text-field": ["step", ["zoom"], "", 15, ["get", "name"]],
          "text-font": ["Noto Sans Bold"],
          "text-size": 12,
          "text-max-width": 9,
          "text-anchor": "top",
          "text-offset": [0, 1.4],
          "text-optional": true,
        },
        paint: {
          "text-color": "#17375e",
          "text-halo-color": "#fff",
          "text-halo-width": 2,
        },
      });

      map.on("click", "lugares", (e) => {
        const id = e.features?.[0]?.properties?.id;
        if (typeof id === "string") onSelectRef.current?.(id);
      });
      map.on("click", "grupos", async (e) => {
        const feature = e.features?.[0];
        const cluster = feature?.properties?.cluster_id;
        if (!feature || typeof cluster !== "number") return;
        const zoom = await map
          .getSource<GeoJSONSource>("lugares")!
          .getClusterExpansionZoom(cluster);
        if (cancelled || feature.geometry.type !== "Point") return;
        map.easeTo({
          center: feature.geometry.coordinates as [number, number],
          zoom: zoom + 0.3,
        });
      });
      for (const layer of ["lugares", "grupos"]) {
        map.on("mouseenter", layer, () => {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", layer, () => {
          map.getCanvas().style.cursor = "";
        });
      }
      setReady(true);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      mapRef.current = null;
      firstFrameRef.current = true;
      setReady(false);
      map.remove();
    };
  }, [start.lat, start.lng, boundary, colors]);

  /** Encuadra todo lo filtrado (o el sector elegido, o la comuna). */
  function frameAll(map: GLMap) {
    const points = [
      ...places.map((p): [number, number] => [p.lat, p.lng]),
      ...(frame ?? boundary ?? []),
    ];
    if (points.length === 0) return;
    map.fitBounds(boundsOf(points), {
      padding: 32,
      maxZoom: 16,
      pitch: 45,
      bearing: map.getBearing(),
    });
  }

  // Lugares visibles, franjas de las ferias y áreas verdes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.getSource<GeoJSONSource>("lugares")?.setData(
      collection(
        places.map((p) => ({
          type: "Feature",
          properties: { id: p.id, name: p.name, category: p.category },
          geometry: { type: "Point", coordinates: [p.lng, p.lat] },
        }))
      )
    );
    map.getSource<GeoJSONSource>("franjas")?.setData(
      collection(
        places
          .flatMap((p) =>
            (p.shape ?? []).map((ring) =>
              polygon(ring, { color: colors[p.category] ?? "#17375e" })
            )
          )
      )
    );
    /* Al abrir parte en el centro, con los edificios a la vista; después,
       cada filtro encuadra lo que quedó. */
    if (firstFrameRef.current) {
      firstFrameRef.current = false;
      if (!frame) return;
    }
    frameAll(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- encuadra solo al cambiar lo filtrado
  }, [ready, places, frame, colors]);

  // Sectores o unidades vecinales, y el sector destacado.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map
      .getSource<GeoJSONSource>("sectores")
      ?.setData(collection(areas.map((a) => polygon(a.ring))));
    map.getSource<GeoJSONSource>("rotulos")?.setData(
      collection(
        areas.map((a) => ({
          type: "Feature",
          properties: { name: a.shortName ?? a.name },
          geometry: { type: "Point", coordinates: [a.label[1], a.label[0]] },
        }))
      )
    );
    map
      .getSource<GeoJSONSource>("destacado")
      ?.setData(collection(highlight ? [polygon(highlight.ring)] : []));
  }, [ready, areas, highlight]);

  // Lugar elegido: la cámara va hacia él y, en el computador, abre su ficha.
  useEffect(() => {
    const map = mapRef.current;
    const place = places.find((p) => p.id === selectedId);
    if (!map || !ready || !place) return;
    map.flyTo({
      center: [place.lng, place.lat],
      zoom: Math.max(map.getZoom(), 16.6),
      pitch: TILT,
      /* En el celular la hoja tapa la parte de abajo del mapa: el lugar va
         en el cuarto superior. En el computador, espacio para su ficha. */
      offset: [0, sheetMode ? -map.getContainer().clientHeight / 4 : 90],
      maxDuration: 2500,
    });
    if (sheetMode) return;
    const popup = new Popup({
      offset: 18,
      maxWidth: "280px",
      /* Llevar el foco a la ficha haría saltar la página. */
      focusAfterOpen: false,
    })
      .setLngLat([place.lng, place.lat])
      .setHTML(popupHtml(place))
      .addTo(map);
    let closing = false;
    popup.on("close", () => {
      if (!closing) onSelectRef.current?.(null);
    });
    return () => {
      closing = true;
      popup.remove();
    };
  }, [ready, places, selectedId, sheetMode]);

  // Posición del vecino: un punto azul que no sale de su navegador.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.getSource<GeoJSONSource>("vecino")?.setData(
      collection(
        userPosition
          ? [
              {
                type: "Feature",
                properties: {},
                geometry: {
                  type: "Point",
                  coordinates: [userPosition.lng, userPosition.lat],
                },
              },
            ]
          : []
      )
    );
    if (userPosition) {
      map.flyTo({ center: [userPosition.lng, userPosition.lat], zoom: 16, maxDuration: 2500 });
    }
  }, [ready, userPosition]);

  // Ampliado, un dedo (o la rueda) mueve el mapa.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (expanded) map.cooperativeGestures.disable();
    else map.cooperativeGestures.enable();
    map.resize();
  }, [expanded, ready]);

  return (
    <div
      className={
        expanded
          ? "relative h-full overflow-hidden"
          : "relative h-[480px] overflow-hidden rounded-xl border md:h-[640px] lg:h-[680px]"
      }
    >
      <div
        ref={containerRef}
        data-mapa-3d={ready ? "listo" : "cargando"}
        className="z-0 h-full w-full [&_.maplibregl-popup-content]:font-sans [&_.maplibregl-popup-content]:text-[13px] [&_.maplibregl-popup-close-button]:size-8 [&_.maplibregl-popup-close-button]:text-lg"
      />
      {!ready && (
        <p
          role="status"
          className="absolute inset-0 z-10 flex items-center justify-center bg-muted px-6 text-center font-semibold text-muted-foreground"
        >
          Cargando el mapa en 3D…
        </p>
      )}
      <MapControls
        onZoomIn={() => mapRef.current?.zoomIn()}
        onZoomOut={() => mapRef.current?.zoomOut()}
        onRotate={() => {
          const map = mapRef.current;
          map?.easeTo({ bearing: map.getBearing() + 45, duration: 700 });
        }}
        onShowAll={() => {
          onSelect?.(null);
          if (mapRef.current) frameAll(mapRef.current);
        }}
        expanded={expanded}
        onToggleExpanded={onToggleExpanded}
        onLocate={onLocate}
        locating={locating}
      />
    </div>
  );
}
