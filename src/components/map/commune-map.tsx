"use client";

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import dynamic from "next/dynamic";
import {
  ListIcon,
  LocateFixedIcon,
  MapIcon,
  NavigationIcon,
  PhoneIcon,
  ScanEyeIcon,
  SearchIcon,
} from "lucide-react";

import type { CommuneTerritory } from "@/data/communes";
import type { KeyPlace } from "@/types";
import {
  distanceMeters,
  findArea,
  formatDistance,
  googleMapsUrls,
} from "@/lib/maps";
import { onHashNavigation } from "@/lib/hash";
import { foldText, telHref } from "@/lib/format";
import { todayInChile } from "@/lib/weekdays";
import { cn } from "@/lib/utils";

import {
  categoryHashes,
  layerNames,
  loadLayer,
  type MapLayer,
} from "./map-layers";
import { MapBoundary } from "./map-boundary";
import { glyphs, isSquare, type MapPlace } from "./map-shared";
import { PlaceSheet } from "./place-sheet";

/* Leaflet necesita el DOM: se carga solo en el navegador. */
const MapView = dynamic(() => import("./map-view"), {
  ssr: false,
  loading: () => (
    <div className="h-[480px] w-full animate-pulse rounded-xl border bg-muted md:h-[640px] lg:h-[680px]" />
  ),
});

/* La vista 3D pesa más (MapLibre): se descarga solo al presionar «3D». */
const MapView3D = dynamic(() => import("./map-view-3d"), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="flex h-[480px] w-full items-center justify-center rounded-xl border bg-muted font-semibold text-muted-foreground md:h-[640px] lg:h-[680px]"
    >
      Cargando el mapa en 3D…
    </div>
  ),
});

/*
 * Color por categoría. Los marcadores van sobre el mapa base claro de
 * OpenStreetMap, así que la paleta se validó en modo claro y con todos los
 * pares (un mapa es un gráfico de dispersión): municipal, salud, deporte,
 * seguridad, ferias, educación y comercio pasan el validador de dataviz
 * (peor par para daltonismo: deporte–salud, ΔE 9,2). Más colores ya no se
 * distinguirían entre sí, por eso los jardines llevan el de los colegios con
 * otra figura y los espacios de cultura y comunidad, el de las oficinas
 * municipales. El Metro tampoco tiene un color libre: lleva el azul marino de
 * los paraderos en un marcador cuadrado. Las capas a pedido (paraderos, carga
 * de la tarjeta bip!, áreas verdes) se ven solas, nunca junto a otra
 * categoría. Medioambiente aún no aparece en ningún mapa real; al sumarla hay
 * que volver a validar. El color nunca es la única pista: cada marcador,
 * filtro y fila de la lista lleva su figura.
 */
const categoryColors: Record<string, string> = {
  municipal: "#2a78d6",
  deporte: "#eb6834",
  salud: "#1baf7a",
  seguridad: "#4a3aa7",
  feria: "#c2398a",
  educacion: "#7a5a00",
  jardin: "#7a5a00",
  comercio: "#8a2849",
  transporte: "#17375e",
  paradero: "#17375e",
  bip: "#17375e",
  verde: "#008300",
  comunitario: "#2a78d6",
  medioambiente: "#008300",
};

const categoryLabels: Record<string, string> = {
  municipal: "Municipal",
  salud: "Salud",
  educacion: "Colegios",
  jardin: "Jardines infantiles",
  deporte: "Deporte",
  comunitario: "Cultura y comunidad",
  medioambiente: "Medioambiente",
  seguridad: "Seguridad",
  feria: "Ferias",
  comercio: "Comercio",
  transporte: "Metro y tren",
  paradero: "Paraderos",
  bip: "Carga bip!",
  verde: "Áreas verdes",
};

/** El marcador del mapa en chico: color y figura de su categoría. */
function CategoryDot({
  category,
  className = "size-5",
}: {
  category: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center",
        isSquare(category) ? "rounded-[27%]" : "rounded-full",
        className
      )}
      style={{ background: categoryColors[category] ?? "#17375e" }}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-[60%]"
        dangerouslySetInnerHTML={{ __html: glyphs[category] ?? "" }}
      />
    </span>
  );
}

/* Filtro especial: las ferias que funcionan hoy. */
const TODAY = "__hoy";

interface CommuneMapProps {
  places: MapPlace[];
  center: { lat: number; lng: number };
  zoom: number;
  /** Límite comunal oficial [lat, lng]; se dibuja como contorno. */
  boundary?: [number, number][] | null;
  /** Accesos directos a los lugares más buscados. */
  keyPlaces?: KeyPlace[];
  /** Sectores y unidades vecinales oficiales, si la comuna los publica. */
  territory?: CommuneTerritory | null;
  /** Capas que se descargan al elegirlas (paraderos, carga bip!, plazas). */
  layers?: MapLayer[];
}

const noLayers: MapLayer[] = [];
/** Filas que muestra la lista antes de «Ver los N». */
const LIST_LIMIT = 60;

type Division = "sectors" | "units" | "none";

const noSubscribe = () => () => {};

/** Pantalla de escritorio (mapa y lista lado a lado). */
function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(min-width: 1024px)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => false
  );
}

/** El teléfono pidió ahorrar datos o la conexión es muy lenta. */
function useLowData(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => {
      const connection = (
        navigator as Navigator & {
          connection?: { saveData?: boolean; effectiveType?: string };
        }
      ).connection;
      return Boolean(
        connection?.saveData ||
          connection?.effectiveType === "2g" ||
          connection?.effectiveType === "slow-2g"
      );
    },
    () => false
  );
}

const divisionLabels: Record<Division, string> = {
  sectors: "Sectores",
  units: "Unidades vecinales",
  none: "Ninguna",
};

/*
 * La división con que se filtran los lugares: los sectores que publica la
 * municipalidad o, si no los publica, las unidades vecinales.
 */
const zoneCopy = {
  sector: {
    filter: "Lugares del sector",
    all: "Todos los sectores",
    of: (name: string) => `el sector ${name}`,
    outside: "Tu ubicación queda fuera de los sectores de la comuna.",
    onlyMine: "Ver solo los lugares de mi sector",
  },
  unit: {
    filter: "Lugares de la unidad vecinal",
    all: "Todas las unidades",
    of: (name: string) => `la ${name.charAt(0).toLowerCase()}${name.slice(1)}`,
    outside:
      "Tu ubicación queda fuera de las unidades vecinales de la comuna.",
    onlyMine: "Ver solo los lugares de mi unidad vecinal",
  },
};

const chipClass = (active: boolean) =>
  cn(
    "min-h-9 shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors",
    active
      ? "border-transparent bg-primary text-primary-foreground"
      : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
  );

type Locate =
  | { state: "idle" }
  | { state: "locating" }
  | { state: "error"; message: string }
  | { state: "ready"; position: { lat: number; lng: number } };

/**
 * Mapa con filtros por categoría, lista sincronizada (elegir un lugar en la
 * lista lo abre en el mapa y al revés), «cerca de mí» y la división oficial
 * de la comuna: sectores y unidades vecinales, o solo estas últimas. La
 * ubicación del vecino se pide solo al tocar el botón, se usa en su navegador
 * para ordenar la lista y decirle dónde está, y no se guarda ni se envía.
 */
function CommuneMapBase({
  places,
  center,
  zoom,
  boundary = null,
  keyPlaces = [],
  territory = null,
  layers = noLayers,
}: CommuneMapProps) {
  const categories = useMemo(
    () => [...new Set(places.map((p) => p.category))],
    [places]
  );
  const [active, setActive] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /* Capa elegida: reemplaza a los lugares mientras está activa. */
  const layer = layers.find((l) => l.category === active) ?? null;
  const [loaded, setLoaded] = useState<
    Record<string, MapPlace[] | "loading" | "error">
  >({});
  const requestedRef = useRef(new Set<string>());
  const layerData = layer ? loaded[layer.category] : undefined;
  const source = useMemo(
    () => (layer ? (Array.isArray(layerData) ? layerData : []) : places),
    [layer, layerData, places]
  );
  const openLayer = useCallback((next: MapLayer) => {
    const { category } = next;
    setActive(category);
    setSelectedId(null);
    if (requestedRef.current.has(category)) return;
    requestedRef.current.add(category);
    setLoaded((all) => ({ ...all, [category]: "loading" }));
    loadLayer(next).then(
      (data) => setLoaded((all) => ({ ...all, [category]: data })),
      () => {
        requestedRef.current.delete(category);
        setLoaded((all) => ({ ...all, [category]: "error" }));
      }
    );
  }, []);
  const [locate, setLocate] = useState<Locate>({ state: "idle" });
  const position = locate.state === "ready" ? locate.position : null;
  const sectors = useMemo(() => territory?.sectors ?? [], [territory]);
  const units = useMemo(() => territory?.neighborhoodUnits ?? [], [territory]);
  const bySector = sectors.length > 0;
  const zones = bySector ? sectors : units;
  const copy = bySector ? zoneCopy.sector : zoneCopy.unit;
  const divisions: Division[] = bySector
    ? ["sectors", "units", "none"]
    : ["units", "none"];
  const [division, setDivision] = useState<Division>(
    bySector ? "sectors" : "none"
  );
  const [zoneId, setZoneId] = useState<string | null>(null);
  const isDesktop = useIsDesktop();
  const lowData = useLowData();
  /* En el celular se elige mapa o lista; con datos limitados parte en lista
     y el mapa (Leaflet y las teselas) no se descarga hasta pedirlo. */
  const [viewChoice, setViewChoice] = useState<"map" | "list" | null>(null);
  const view = viewChoice ?? (lowData ? "list" : "map");
  const showMap = isDesktop || view === "map";
  /* Mapa plano (por defecto, más liviano) o en 3D. */
  const [mode, setMode] = useState<"2d" | "3d">("2d");
  const [no3d, setNo3d] = useState(false);
  const [query, setQuery] = useState("");
  /* Mapa a pantalla completa: un dedo lo mueve y la página no se desliza
     debajo. Escape lo cierra. */
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  const zone = zones.find((z) => z.id === zoneId) ?? null;
  /* Sector y unidad vecinal del vecino: se calculan en su navegador. */
  const myZone = position ? findArea(position, zones) : null;
  const myUnit = position && bySector ? findArea(position, units) : null;
  /* El centro de salud del sector elegido o, si no eligió, del suyo. */
  const healthZone = zone ?? myZone;
  const zoneHealth =
    places.find((p) => p.id === healthZone?.healthPlaceId) ?? null;

  /* El día se lee en el navegador: la página se genera cada hora en el
     servidor y no puede saber qué día es para el vecino. */
  const today = useSyncExternalStore(noSubscribe, todayInChile, () => null);
  const todayCount = today
    ? places.filter((p) => p.days?.includes(today)).length
    : 0;

  const inCategory = useMemo(() => {
    const words = foldText(query).split(/\s+/).filter(Boolean);
    return source.filter((p) => {
      if (active === TODAY) {
        if (!today || !p.days?.includes(today)) return false;
      } else if (active && p.category !== active) return false;
      if (words.length === 0) return true;
      const text = foldText(
        [
          p.name,
          p.address,
          p.sector ?? p.unit,
          p.schedule,
          categoryLabels[p.category],
          ...(p.details ?? []),
          ...(p.lines ?? []).map((l) => `${l.route} ${l.to}`),
        ]
          .filter(Boolean)
          .join(" ")
      );
      return words.every((w) => text.includes(w));
    });
  }, [source, active, today, query]);
  const inZone = useCallback(
    (place: MapPlace, name: string) =>
      (bySector ? place.sector : place.unit) === name,
    [bySector]
  );
  const visible = useMemo(
    () => (zone ? inCategory.filter((p) => inZone(p, zone.name)) : inCategory),
    [inCategory, zone, inZone]
  );
  const areas = useMemo(
    () => (division === "sectors" ? sectors : division === "units" ? units : []),
    [division, sectors, units]
  );
  const listed = useMemo(() => {
    if (!position) return visible.map((p) => ({ place: p, distance: null }));
    return visible
      .map((p) => ({ place: p, distance: distanceMeters(position, p) }))
      .sort((a, b) => a.distance - b.distance);
  }, [visible, position]);

  const filtered = active !== null || zoneId !== null || query.trim() !== "";
  const layerName = layer ? layerNames[layer.category] : null;
  function clearFilters() {
    setActive(null);
    setZoneId(null);
    setQuery("");
  }
  /* La vista 3D parte en el edificio municipal: ahí hay volúmenes que ver. */
  const start = useMemo(() => {
    const place =
      places.find((p) => p.category === "municipal" && keyPlaces.some((k) => k.placeId === p.id)) ??
      center;
    return { lat: place.lat, lng: place.lng };
  }, [places, keyPlaces, center]);
  /* En el celular, bajo el mapa van solo los primeros lugares (o los más
     cercanos): una lista larga con su propio scroll dentro de la página
     cuesta manejarla con el dedo. La lista completa está a un toque. */
  const COMPACT = 5;
  const compactList = !isDesktop && showMap;
  /* Con cientos de filas la página se pone lenta: van las primeras y el
     resto a pedido. Al cambiar de filtro vuelve a la lista corta. */
  const listKey = `${active}|${zoneId}|${query}`;
  const [fullList, setFullList] = useState<string | null>(null);
  const shownList = compactList
    ? listed.slice(0, COMPACT)
    : fullList === listKey
      ? listed
      : listed.slice(0, LIST_LIMIT);

  const selected = visible.find((p) => p.id === selectedId) ?? null;
  const nearby = useMemo(() => {
    if (!selected) return [];
    return visible
      .filter((p) => p.id !== selected.id)
      .map((p) => ({ place: p, distance: distanceMeters(selected, p) }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 6);
  }, [visible, selected]);

  /* Llegar con #<id> o presionar «Ver en el mapa» en una ficha de la misma
     página: se abre ese lugar (sin filtros que lo oculten), en vista de mapa
     aunque el teléfono ahorre datos, y el mapa sube a la vista. */
  useEffect(
    () =>
      onHashNavigation(
        (id) => {
          /* El # de un sector (el contorno de la portada) o de una unidad
             vecinal: sus lugares, con el mapa encuadrado ahí. */
          if (zones.some((z) => z.id === id)) {
            setActive(null);
            setQuery("");
            setSelectedId(null);
            setZoneId(id);
            setViewChoice("map");
            document
              .getElementById("mapa-comunal")
              ?.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
          }
          /* #paraderos, #carga-bip o #areas-verdes: abre esa capa. */
          const target = layers.find((l) => l.hash === id);
          if (target) {
            setQuery("");
            setZoneId(null);
            openLayer(target);
            document
              .getElementById("mapa-comunal")
              ?.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
          }
          /* #salud, #colegios: solo esa categoría. */
          const category = categoryHashes[id];
          if (category && categories.includes(category)) {
            setActive(category);
            setQuery("");
            setZoneId(null);
            setSelectedId(null);
            document
              .getElementById("mapa-comunal")
              ?.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
          }
          if (!places.some((p) => p.id === id)) return;
          setActive(null);
          setQuery("");
          setZoneId(null);
          setViewChoice("map");
          setSelectedId(id);
          document
            .getElementById("mapa-comunal")
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        },
        { initial: true }
      ),
    [places, zones, layers, openLayer, categories]
  );

  function findMe() {
    if (!("geolocation" in navigator)) {
      setLocate({ state: "error", message: "Tu navegador no permite ubicarte." });
      return;
    }
    setLocate({ state: "locating" });
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setLocate({
          state: "ready",
          position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
        }),
      (err) =>
        setLocate({
          state: "error",
          message:
            err.code === err.PERMISSION_DENIED
              ? "No diste permiso para usar tu ubicación. Puedes activarlo en los ajustes del navegador."
              : "No pudimos obtener tu ubicación. Inténtalo de nuevo.",
        }),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }

  function choose(id: string) {
    setSelectedId(id);
    /* Desde la lista del celular, elegir un lugar abre el mapa con su ficha. */
    if (!isDesktop && view === "list") setViewChoice("map");
    document
      .getElementById("mapa-comunal")
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* En el celular la hoja tapa la mitad de abajo de la pantalla: el mapa
     sube hasta el encabezado para que el lugar quede a la vista sobre ella. */
  useEffect(() => {
    if (!selectedId || isDesktop || expanded || !showMap) return;
    document
      .getElementById("mapa-comunal")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selectedId, isDesktop, expanded, showMap]);

  /* Acceso directo: quita los filtros que lo ocultarían y abre el lugar. */
  function goTo(id: string) {
    clearFilters();
    setViewChoice("map");
    setSelectedId(id);
    document
      .getElementById("mapa-comunal")
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  const mapProps = {
    places: visible,
    center,
    zoom,
    colors: categoryColors,
    boundary,
    areas,
    labelMinZoom: division === "units" ? 13 : 12,
    highlight: zone ?? myZone,
    frame: zone?.ring ?? null,
    selectedId,
    onSelect: setSelectedId,
    userPosition: position,
    sheetMode: !isDesktop,
    expanded,
    onToggleExpanded: () => setExpanded((e) => !e),
    onLocate: findMe,
    locating: locate.state === "locating",
  };

  const locateButton = position ? (
    <button
      type="button"
      onClick={() => setLocate({ state: "idle" })}
      className="flex min-h-9 items-center gap-2 rounded-full border border-brand-sky/60 bg-brand-sky/15 px-4 py-1.5 text-sm font-semibold text-brand-sky-ink"
    >
      <LocateFixedIcon className="size-4" />
      Dejar de usar mi ubicación
    </button>
  ) : (
    <button
      type="button"
      onClick={findMe}
      disabled={locate.state === "locating"}
      className="flex min-h-9 items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm font-semibold text-brand-teal-ink hover:bg-accent disabled:opacity-60"
    >
      <LocateFixedIcon className="size-4" />
      {locate.state === "locating" ? "Buscando tu ubicación…" : "Cerca de mí"}
    </button>
  );

  return (
    <div>
      <div className="mb-4 grid gap-3 lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-4">
        <div className="relative self-start">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedId(null);
            }}
            aria-label="Buscar en el mapa"
            placeholder="Busca un lugar o una calle"
            className="h-11 w-full rounded-lg border bg-card pr-3 pl-9 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        </div>
        {keyPlaces.length > 0 && (
          <div
            role="group"
            aria-label="Ir directo a"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {keyPlaces.map((key) => {
              const place = places.find((p) => p.id === key.placeId);
              if (!place) return null;
              return (
                <button
                  key={key.placeId}
                  type="button"
                  onClick={() => goTo(key.placeId)}
                  title={place.name}
                  className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg border bg-card py-1 pr-3 pl-1.5 text-sm font-semibold whitespace-nowrap text-primary hover:bg-accent"
                >
                  <CategoryDot category={place.category} className="size-7" />
                  {key.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {/* En el celular, filtros en una fila que se desliza de lado. */}
        <div
          className="-mx-4 flex w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:w-auto sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          role="group"
          aria-label="Filtrar lugares por categoría"
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            aria-pressed={active === null}
            className={chipClass(active === null)}
          >
            Todos ({places.length})
          </button>
          {todayCount > 0 && (
            <button
              type="button"
              onClick={() => setActive(active === TODAY ? null : TODAY)}
              aria-pressed={active === TODAY}
              className={cn(chipClass(active === TODAY), "flex items-center gap-2 pl-2")}
            >
              <CategoryDot category="feria" />
              Ferias de hoy ({todayCount})
            </button>
          )}
          {categories.map((category) => {
            const count = places.filter((p) => p.category === category).length;
            const isActive = active === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActive(isActive ? null : category)}
                aria-pressed={isActive}
                className={cn(chipClass(isActive), "flex items-center gap-2 pl-2")}
              >
                <CategoryDot category={category} />
                {categoryLabels[category] ?? category} ({count})
              </button>
            );
          })}
          {layers.map((l) => {
            const isActive = active === l.category;
            return (
              <button
                key={l.category}
                type="button"
                onClick={() => (isActive ? setActive(null) : openLayer(l))}
                aria-pressed={isActive}
                className={cn(chipClass(isActive), "flex items-center gap-2 pl-2")}
              >
                <CategoryDot category={l.category} />
                {categoryLabels[l.category]} ({l.count})
              </button>
            );
          })}
        </div>
        {/* Solo en el celular: mapa o lista, a elección */}
        <div
          role="group"
          aria-label="Cómo ver los lugares"
          className="inline-flex rounded-full border bg-card p-1 lg:hidden"
        >
          {(
            [
              ["map", "Mapa", MapIcon],
              ["list", "Lista", ListIcon],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setViewChoice(value);
                if (value === "list") {
                  setSelectedId(null);
                  setExpanded(false);
                }
              }}
              aria-pressed={view === value}
              className={cn(
                "flex min-h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold",
                view === value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground"
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </button>
          ))}
        </div>
        <div className="ml-auto lg:hidden">{locateButton}</div>
      </div>

      <div className="lg:mb-3 lg:flex lg:items-center lg:justify-between">
        {zones.length > 0 && (
          /* Dos listas desplegables en una sola fila: la primera filtra los
             lugares; «Divisiones» solo cambia lo que se dibuja en el mapa. */
          <div className="mb-3 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5 lg:mb-0">
            <label className="grid min-w-0 gap-1 text-xs font-semibold text-muted-foreground sm:flex sm:items-center sm:gap-2 sm:text-sm">
              {copy.filter}
              <select
                value={zoneId ?? ""}
                onChange={(e) => setZoneId(e.target.value || null)}
                className="h-11 min-w-0 rounded-lg border bg-card px-2 text-sm font-semibold text-foreground sm:h-9"
              >
                <option value="">{copy.all}</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {bySector ? (z.shortName ?? z.name) : z.name} (
                    {inCategory.filter((p) => inZone(p, z.name)).length})
                  </option>
                ))}
              </select>
            </label>
            <label className="grid min-w-0 gap-1 text-xs font-semibold text-muted-foreground sm:flex sm:items-center sm:gap-2 sm:text-sm">
              Divisiones en el mapa
              <select
                value={division}
                onChange={(e) => setDivision(e.target.value as Division)}
                className="h-11 min-w-0 rounded-lg border bg-card px-2 text-sm font-semibold text-foreground sm:h-9"
              >
                {divisions.map((value) => (
                  <option key={value} value={value}>
                    {divisionLabels[value]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        <div className="ml-auto hidden lg:block">{locateButton}</div>
      </div>

      <div aria-live="polite" className="mb-3 text-sm text-muted-foreground">
        <p className="flex min-h-9 flex-wrap items-center gap-x-3">
          {layerData === "loading" ? (
            <span>Cargando {layerName}…</span>
          ) : layerData === "error" ? (
            <span>
              No pudimos cargar {layerName}.{" "}
              <button
                type="button"
                onClick={() => layer && openLayer(layer)}
                className="inline-flex min-h-9 items-center font-semibold text-brand-teal-ink underline underline-offset-4"
              >
                Intentar de nuevo
              </button>
            </span>
          ) : filtered ? (
            <span>
              Mostrando <strong className="text-foreground">{visible.length}</strong>{" "}
              de {source.length} {layerName ?? "lugares"}
            </span>
          ) : (
            <span>
              <strong className="text-foreground">{places.length}</strong> lugares
              en el mapa
            </span>
          )}
          {filtered && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-9 items-center font-semibold text-brand-teal-ink underline underline-offset-4"
            >
              Quitar filtros
            </button>
          )}
        </p>
        {zoneHealth && healthZone && (
          <p className="mb-1 flex min-h-9 flex-wrap items-center gap-x-1.5 text-foreground">
            {zone
              ? `Al sector ${zone.name} le corresponde:`
              : "Por tu sector te corresponde:"}
            <button
              type="button"
              onClick={() => goTo(zoneHealth.id)}
              className="inline-flex min-h-9 items-center font-semibold text-brand-teal-ink underline underline-offset-4"
            >
              {zoneHealth.name}
            </button>
          </p>
        )}
        {locate.state === "error" && <p>{locate.message}</p>}
        {position && (
          <>
            {zones.length > 0 && (
              <p className="mb-1 font-semibold text-foreground">
                {myZone
                  ? `Estás en ${copy.of(myZone.name)}${myUnit ? `, ${myUnit.name.toLowerCase()}` : ""}.`
                  : copy.outside}
                {myZone && myZone.id !== zoneId && (
                  <button
                    type="button"
                    onClick={() => setZoneId(myZone.id)}
                    className="ml-2 inline-flex min-h-8 items-center font-semibold text-brand-teal-ink underline-offset-2 hover:underline"
                  >
                    {copy.onlyMine}
                  </button>
                )}
              </p>
            )}
            <p>
              Ordenamos los lugares por distancia en línea recta. Tu ubicación
              queda en tu teléfono: no la guardamos ni la enviamos.
            </p>
          </>
        )}
      </div>

      {!isDesktop && view === "list" && lowData && viewChoice === null && (
        <p className="mb-3 text-sm text-muted-foreground">
          Tu teléfono está ahorrando datos: mostramos la lista. El mapa se
          descarga solo si lo pides.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[272px_minmax(0,1fr)]">
        <div
          id="mapa-comunal"
          className={cn(
            "scroll-mt-20 lg:order-2",
            !showMap && "hidden",
            expanded && "fixed inset-0 z-50 bg-background"
          )}
        >
          {/* Se superpone al mapa, arriba a la izquierda, plano o en 3D. */}
          {showMap && (
            <div className={cn("relative", expanded && "h-full")}>
              <MapBoundary key={mode}>
                {mode === "3d" ? (
                  <MapView3D
                    {...mapProps}
                    start={start}
                    onUnavailable={() => {
                      setMode("2d");
                      setNo3d(true);
                    }}
                  />
                ) : (
                  <MapView {...mapProps} />
                )}
              </MapBoundary>
              <div
                role="group"
                aria-label="Tipo de mapa"
                className="absolute top-3 left-3 z-20 flex rounded-lg border bg-white p-0.5 shadow-md"
              >
                {(
                  [
                    ["2d", "Plano"],
                    ["3d", "3D"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={mode === value}
                    onClick={() => {
                      setMode(value);
                      setNo3d(false);
                    }}
                    className={cn(
                      "min-h-10 min-w-11 rounded-md px-3 text-sm font-semibold focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                      mode === value
                        ? "bg-primary text-primary-foreground"
                        : "text-primary hover:bg-accent"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {no3d && (
            <p role="status" className="mt-2 text-sm text-muted-foreground">
              No pudimos mostrar el mapa en 3D en este equipo o con esta
              conexión. El mapa plano tiene los mismos lugares.
            </p>
          )}
          {mode === "3d" && !expanded && (
            <p className="mt-2 text-sm text-muted-foreground">
              Los edificios vienen de OpenStreetMap: donde nadie registró la
              altura, el volumen es aproximado.
            </p>
          )}
        </div>

        {/* La misma información como lista: es también la alternativa
            accesible al mapa. */}
        <section aria-label="Lugares" className="lg:order-1">
          <h2 className="sr-only">Lugares en el mapa</h2>
          {compactList && position && listed.length > 0 && (
            <p className="mb-1.5 text-sm font-semibold">Los más cercanos a ti</p>
          )}
          {listed.length === 0 && (!layer || Array.isArray(layerData)) && (
            <p className="rounded-lg border bg-card px-3 py-3 text-sm text-muted-foreground">
              No hay lugares{active ? " de esta categoría" : ""}
              {query.trim() && ` que calcen con «${query.trim()}»`}
              {zone && ` en ${copy.of(zone.name)}`}.
            </p>
          )}
          <ul
            className={cn(
              "space-y-1.5",
              showMap && "lg:max-h-[680px] lg:overflow-y-auto lg:pr-1"
            )}
          >
            {shownList.map(({ place, distance }) => {
              const urls = googleMapsUrls(place);
              const isSelected = selectedId === place.id;
              return (
                <li
                  key={place.id}
                  className={cn(
                    "rounded-lg border bg-card px-2.5 py-2 transition-colors",
                    isSelected && "border-brand-teal ring-2 ring-brand-teal/30"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => choose(place.id)}
                    aria-pressed={isSelected}
                    className="block w-full text-left"
                  >
                    <span className="flex items-center gap-2">
                      <CategoryDot category={place.category} />
                      <span className="text-sm leading-snug font-semibold text-primary">
                        <span className="sr-only">
                          {categoryLabels[place.category] ?? place.category}:{" "}
                        </span>
                        {place.name}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {[
                        place.address,
                        zone
                          ? null
                          : place.sector
                            ? `Sector ${place.sector}`
                            : place.unit,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      {distance !== null && (
                        <>
                          {" · "}
                          <strong className="text-foreground">
                            a {formatDistance(distance)}
                          </strong>
                        </>
                      )}
                    </span>
                    {place.schedule && (
                      <span className="mt-0.5 block text-xs font-semibold text-foreground">
                        {place.schedule}
                      </span>
                    )}
                    {place.details?.map((detail) => (
                      <span
                        key={detail}
                        className="mt-0.5 block text-xs text-foreground"
                      >
                        {detail}
                      </span>
                    ))}
                    {place.lines && (
                      <span className="mt-0.5 block text-xs text-foreground">
                        {[...new Set(place.lines.map((l) => l.route))].join(", ")}
                      </span>
                    )}
                  </button>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 text-xs font-semibold">
                    {place.phone && (
                      <a
                        href={telHref(place.phone)}
                        className="inline-flex min-h-8 items-center gap-1 text-brand-teal-ink hover:underline"
                      >
                        <PhoneIcon className="size-3.5" />
                        Llamar
                      </a>
                    )}
                    {place.href && (
                      <a
                        href={place.href}
                        className="inline-flex min-h-8 items-center text-brand-teal-ink hover:underline"
                      >
                        Ficha
                      </a>
                    )}
                    {place.link && (
                      <a
                        href={place.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-8 items-center text-brand-teal-ink hover:underline"
                      >
                        {place.link.label}
                      </a>
                    )}
                    <a
                      href={urls.llegar}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-8 items-center gap-1 text-brand-teal-ink hover:underline"
                    >
                      <NavigationIcon className="size-3.5" />
                      Cómo llegar
                    </a>
                    <a
                      href={urls.calle}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-8 items-center gap-1 text-brand-teal-ink hover:underline"
                    >
                      <ScanEyeIcon className="size-3.5" />
                      Ver la calle
                    </a>
                  </div>
                </li>
              );
            })}
            {/* Dentro de la lista: así mide lo mismo que el mapa. */}
            {!compactList && listed.length > shownList.length && (
              <li>
                <button
                  type="button"
                  onClick={() => setFullList(listKey)}
                  className="flex min-h-11 w-full items-center justify-center rounded-lg border bg-card text-sm font-semibold text-brand-teal-ink hover:bg-accent"
                >
                  Ver la lista completa ({listed.length})
                </button>
              </li>
            )}
          </ul>
          {compactList && listed.length > COMPACT && (
            <button
              type="button"
              onClick={() => {
                setViewChoice("list");
                setFullList(listKey);
                setSelectedId(null);
              }}
              className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border bg-card text-sm font-semibold text-brand-teal-ink hover:bg-accent"
            >
              <ListIcon aria-hidden="true" className="size-4" />
              Ver la lista completa ({listed.length})
            </button>
          )}
        </section>
      </div>

      {!isDesktop && showMap && selected && (
        <PlaceSheet
          place={selected}
          categoryLabel={categoryLabels[selected.category] ?? selected.category}
          color={categoryColors[selected.category] ?? "#17375e"}
          distance={position ? distanceMeters(position, selected) : null}
          nearby={nearby}
          onSelect={setSelectedId}
          onClose={() => setSelectedId(null)}
          overlay={expanded}
        />
      )}
    </div>
  );
}

/*
 * Si se toca un enlace mientras la página se precarga, Next la entrega dos
 * veces: lo precargado y, más tarde, la respuesta completa. Son los mismos
 * datos en objetos nuevos. Sin esta comparación, la segunda entrega rehace el
 * mapa y cierra la ficha que el vecino acababa de abrir.
 */
export const CommuneMap = memo(
  CommuneMapBase,
  (before, after) => JSON.stringify(before) === JSON.stringify(after)
);
