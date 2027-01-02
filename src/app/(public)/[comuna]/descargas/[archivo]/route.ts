import { getCommune, listCommunes, type CommuneConfig } from "@/config/communes";
import { getCommuneData } from "@/data/communes";
import { arrivalsHref } from "@/lib/buses";
import { shopKinds } from "@/lib/commerce";
import { findArea } from "@/lib/maps";
import { nurseryLevels } from "@/lib/nurseries";
import {
  bipCollection,
  greenCollection,
  stopCollection,
  zoneOf,
} from "@/lib/open-data";
import { communePhones } from "@/lib/phones";
import {
  categoryLabels,
  courseName,
  genderLabels,
  openCourses,
  schoolCost,
  schoolGrades,
  schoolLevels,
  shiftNames,
  takesApplications,
} from "@/lib/schools";
import type { DataSource, StreetMap } from "@/types";

/*
 * Datos abiertos para guardar en el teléfono y usar sin internet, cada fila
 * con su fuente. Se generan en el build; la comuna de ejemplo no tiene
 * descargas porque sus datos son ficticios. El sitio usa los mismos archivos:
 * el mapa pide los paraderos, los puntos bip! y las áreas verdes recién al
 * elegirlos, y la historia, el índice de calles recién al buscar una.
 */
export const dynamicParams = false;

const files = [
  "lugares.csv",
  "lugares.geojson",
  "colegios.csv",
  "cupos-colegios.csv",
  "telefonos.csv",
  "jardines.csv",
  "comercio.csv",
  "paraderos.csv",
  "paraderos.geojson",
  "carga-bip.csv",
  "carga-bip.geojson",
  "areas-verdes.csv",
  "areas-verdes.geojson",
  "calles.csv",
  "calles.json",
  "calles.svg",
] as const;
type FileName = (typeof files)[number];

/* Cada archivo existe solo si su sección está activa: lo que no está
   verificado no se publica, tampoco como descarga. */
function enabled(commune: CommuneConfig, archivo: FileName): boolean {
  if (commune.isDemo) return false;
  const { features } = commune;
  const data = getCommuneData(commune.id);
  switch (archivo) {
    case "colegios.csv":
      return features.realMap && data.schools.length > 0;
    case "cupos-colegios.csv":
      return features.schools && data.schoolProfiles !== null;
    case "jardines.csv":
      return features.realMap && data.nurseries.length > 0;
    case "paraderos.csv":
    case "paraderos.geojson":
      return features.realMap && data.busNetwork !== null;
    case "carga-bip.csv":
    case "carga-bip.geojson":
      return features.realMap && data.bipNetwork !== null;
    case "areas-verdes.csv":
    case "areas-verdes.geojson":
      return features.realMap && data.greenAreas.length > 0;
    case "comercio.csv":
      return features.commerce && data.shops.length > 0;
    case "calles.csv":
    case "calles.json":
    case "calles.svg":
      return features.history && data.streetMap !== null;
    case "telefonos.csv":
      return features.phones;
    default:
      return features.directory;
  }
}

export function generateStaticParams() {
  return listCommunes().flatMap((c) =>
    files
      .filter((archivo) => enabled(c, archivo))
      .map((archivo) => ({ comuna: c.id, archivo }))
  );
}

/* Punto y coma y BOM: Excel en español lo abre en columnas y con tildes. */
function csv(rows: (string | number | null | undefined)[][]): string {
  const cell = (v: string | number | null | undefined) => {
    const text = v === null || v === undefined ? "" : String(v);
    return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n") + "\r\n";
}

const origin = (source: DataSource | undefined) => [
  source ? `${source.institution} — ${source.pageName}` : null,
  source?.url,
  source?.verifiedAt,
];
const originColumns = ["fuente", "fuente_url", "verificado"];

/** El plano de las calles como imagen, sobre la placa azul. */
function streetsSvg(map: StreetMap): string {
  const margin = 24;
  const size = `${map.width + 2 * margin} ${map.height + 2 * margin}`;
  const line = (d: string, color: string, width: number) =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}"/>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-margin} ${-margin} ${size}" fill="none" stroke-linejoin="round" stroke-linecap="round">`,
    line(map.outline, "#8b9baf", 3),
    line(map.base, "#74879e", 3),
    ...map.blocks.map((block) => line(block.path, "#fff", 2.4)),
    "</svg>",
  ].join("");
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/[comuna]/descargas/[archivo]">
) {
  const { comuna, archivo } = await params;
  const commune = getCommune(comuna);
  if (
    !commune ||
    !files.includes(archivo as FileName) ||
    !enabled(commune, archivo as FileName)
  ) {
    return new Response("No encontrado", { status: 404 });
  }
  const data = getCommuneData(commune.id);
  const sources = new Map(data.sources.map((s) => [s.id, s]));
  const territory = data.territory;

  const places = data.places
    .map((p) => {
      const point =
        typeof p.lat === "number" && typeof p.lng === "number"
          ? { lat: p.lat, lng: p.lng }
          : null;
      const zone = point
        ? zoneOf(point, territory)
        : { sector: null, unidad_vecinal: null };
      const source = p.sourceId ? sources.get(p.sourceId) : undefined;
      return {
        nombre: p.name,
        categoria: p.category,
        direccion: p.address,
        telefono: p.phone,
        latitud: point?.lat ?? null,
        longitud: point?.lng ?? null,
        ...zone,
        fuente: source ? `${source.institution} — ${source.pageName}` : null,
        fuente_url: source?.url ?? null,
        verificado: source?.verifiedAt ?? null,
      };
    });

  const name = `${commune.id}-${archivo}`;
  const headers = (type: string) => ({
    "Content-Type": type,
    "Content-Disposition": `attachment; filename="${name}"`,
  });

  if (archivo === "lugares.geojson") {
    const geojson = {
      type: "FeatureCollection",
      /* Un lugar sin ubicación verificada va igual, con geometría nula
         (RFC 7946): así el CSV y el GeoJSON traen las mismas filas. */
      features: places.map(({ latitud, longitud, ...properties }) => ({
        type: "Feature",
        geometry:
          latitud === null
            ? null
            : { type: "Point", coordinates: [longitud, latitud] },
        properties,
      })),
    };
    return new Response(JSON.stringify(geojson, null, 2), {
      headers: headers("application/geo+json; charset=utf-8"),
    });
  }

  if (archivo === "lugares.csv") {
    const keys = Object.keys(places[0] ?? {}) as (keyof (typeof places)[number])[];
    return new Response(csv([keys, ...places.map((p) => keys.map((k) => p[k]))]), {
      headers: headers("text/csv; charset=utf-8"),
    });
  }

  if (archivo === "jardines.csv") {
    return new Response(
      csv([
        [
          "nombre", "direccion", "niveles", "red", "administra", "inscritos_agosto_2025", "latitud", "longitud", "sector", "unidad_vecinal",
          ...originColumns,
        ],
        ...data.nurseries.map((n) => {
          const zone = zoneOf(n, territory);
          return [
            n.name,
            n.address,
            nurseryLevels(n),
            n.network === "junji" ? "JUNJI" : "Integra",
            n.operator,
            n.children,
            n.lat,
            n.lng,
            zone.sector,
            zone.unidad_vecinal,
            ...origin(sources.get(n.sourceId)),
          ];
        }),
      ]),
      { headers: headers("text/csv; charset=utf-8") }
    );
  }

  if (archivo === "comercio.csv") {
    return new Response(
      csv([
        ["nombre", "tipo", "direccion", "telefono", "nota", "latitud", "longitud", "sector", "unidad_vecinal", ...originColumns],
        ...data.shops.map((s) => {
          const zone = zoneOf(s, territory);
          return [
            s.name,
            shopKinds[s.kind].one,
            s.address,
            s.phone,
            s.note,
            s.lat,
            s.lng,
            zone.sector,
            zone.unidad_vecinal,
            ...origin(sources.get(s.sourceId)),
          ];
        }),
      ]),
      { headers: headers("text/csv; charset=utf-8") }
    );
  }

  const network = data.busNetwork;
  if (network && archivo === "paraderos.geojson") {
    return new Response(
      JSON.stringify(stopCollection(network, territory, sources.get(network.sourceId))),
      { headers: headers("application/geo+json; charset=utf-8") }
    );
  }
  if (network && archivo === "paraderos.csv") {
    return new Response(
      csv([
        ["codigo", "nombre", "recorridos", "latitud", "longitud", "sector", "unidad_vecinal", "cuando_llega", ...originColumns],
        ...network.stops.map((stop) => {
          const zone = zoneOf(stop, territory);
          return [
            stop.code,
            stop.name,
            stop.lines
              .map((i) => `${network.lines[i].route} a ${network.lines[i].to}`)
              .join(", "),
            stop.lat,
            stop.lng,
            zone.sector,
            zone.unidad_vecinal,
            arrivalsHref(stop.code),
            ...origin(sources.get(network.sourceId)),
          ];
        }),
      ]),
      { headers: headers("text/csv; charset=utf-8") }
    );
  }

  const bip = data.bipNetwork;
  const bipPlaces =
    bip && bipCollection(bip, territory, sources.get(bip.sourceId));
  if (bipPlaces && archivo === "carga-bip.geojson") {
    return new Response(JSON.stringify(bipPlaces), {
      headers: headers("application/geo+json; charset=utf-8"),
    });
  }
  if (bip && bipPlaces && archivo === "carga-bip.csv") {
    return new Response(
      csv([
        ["nombre", "tipo", "direccion", "horario", "servicios", "latitud", "longitud", "sector", "unidad_vecinal", ...originColumns],
        ...bipPlaces.features.map(({ properties: p, geometry }) => [
          p.nombre,
          p.tipo,
          p.direccion,
          p.horario,
          p.servicios,
          geometry.coordinates[1],
          geometry.coordinates[0],
          p.sector,
          p.unidad_vecinal,
          ...origin(sources.get(bip.sourceId)),
        ]),
      ]),
      { headers: headers("text/csv; charset=utf-8") }
    );
  }

  if (archivo === "areas-verdes.geojson") {
    const [first] = data.greenAreas;
    return new Response(
      JSON.stringify(
        greenCollection(data.greenAreas, territory, sources.get(first.sourceId))
      ),
      { headers: headers("application/geo+json; charset=utf-8") }
    );
  }
  if (archivo === "areas-verdes.csv") {
    return new Response(
      csv([
        ["nombre", "superficie_m2", "partes", "latitud", "longitud", "sector", "unidad_vecinal", ...originColumns],
        ...data.greenAreas.map((area) => {
          const [lat, lng] = area.label;
          const zone = zoneOf({ lat, lng }, territory);
          return [
            area.name,
            area.areaM2,
            area.parts,
            lat,
            lng,
            zone.sector,
            zone.unidad_vecinal,
            ...origin(sources.get(area.sourceId)),
          ];
        }),
      ]),
      { headers: headers("text/csv; charset=utf-8") }
    );
  }

  const streetMap = data.streetMap;
  if (streetMap && archivo === "calles.json") {
    return new Response(JSON.stringify(streetMap.streets), {
      headers: headers("application/json; charset=utf-8"),
    });
  }
  if (streetMap && archivo === "calles.svg") {
    return new Response(streetsSvg(streetMap), {
      headers: { "Content-Type": "image/svg+xml; charset=utf-8" },
    });
  }
  if (streetMap && archivo === "calles.csv") {
    return new Response(
      csv([
        ["nombre", "nombre_anterior", "poblaciones", "sectores", ...originColumns],
        ...streetMap.streets.map((street) => {
          const blocks = street.blocks.map((i) => streetMap.blocks[i]);
          return [
            street.name,
            street.former?.join(", "),
            blocks.map((b) => b.name).join(", "),
            [...new Set(blocks.map((b) => b.sector))].join(", "),
            ...origin(sources.get(streetMap.sourceId)),
          ];
        }),
      ]),
      { headers: headers("text/csv; charset=utf-8") }
    );
  }

  /* Una fila por colegio y curso, con la última postulación publicada. */
  if (archivo === "cupos-colegios.csv" && data.schoolProfiles) {
    const { schools, year, listYear, sourceIds } = data.schoolProfiles;
    const names = new Map(data.schools.map((s) => [s.id, s.name]));
    return new Response(
      csv([
        [
          "colegio", "curso", `cursos_${year}`, `estudiantes_${year}`, "jornada", `cupos_${year}`,
          "postularon", "lo_pusieron_primero", "de_ellos_entraron", "cupos_segundo_periodo",
          `lista_${listYear}_pidieron`, `lista_${listYear}_lo_consiguieron`, ...originColumns,
        ],
        ...schools
          .filter(takesApplications)
          .flatMap((p) =>
            openCourses(p).map((c) => [
              names.get(p.schoolId),
              courseName(c.grade),
              c.classes,
              c.students,
              c.shifts.length ? shiftNames(c.shifts) : null,
              c.places,
              c.applicants,
              c.firstChoice,
              c.firstAdmitted,
              c.placesLeft,
              c.listRequests,
              c.listAdmitted,
              ...origin(sources.get(sourceIds.places)),
            ])
          ),
      ]),
      { headers: headers("text/csv; charset=utf-8") }
    );
  }

  if (archivo === "colegios.csv") {
    const results = new Map(data.schoolResults.map((r) => [r.schoolId, r]));
    const resultSources = data.schoolReference
      ? [data.schoolReference.simceSourceId, data.schoolReference.sourceId]
          .map((id) => sources.get(id)?.institution)
          .join("; ")
      : null;
    const outcomes = data.graduateOutcomes;
    const paes = new Map(outcomes?.schoolPaes.map((p) => [p.schoolId, p]));
    const profiles = new Map(
      data.schoolProfiles?.schools.map((p) => [p.schoolId, p])
    );
    const technical = new Map(
      data.technicalLinks?.schools.map((t) => [t.schoolId, t])
    );
    const rows = data.schools.map((s) => {
      const r = results.get(s.id);
      const own = (["media", "media_tp"] as const).map((program) =>
        outcomes?.schools.find((o) => o.schoolId === s.id && o.program === program)
      );
      const simce = schoolGrades.flatMap((grade) => {
        const test = r?.simce.find((t) => t.grade === grade);
        return [test?.reading?.score, test?.math?.score];
      });
      const source = sources.get(s.sourceId);
      const profile = profiles.get(s.id);
      const declared = profile?.declared;
      const links = technical.get(s.id);
      return [
        s.name,
        s.address,
        schoolLevels(s),
        schoolCost(s),
        s.lat,
        s.lng,
        territory ? (findArea(s, territory.sectors)?.name ?? null) : null,
        source ? `${source.institution} — ${source.pageName}` : null,
        source?.url ?? null,
        source?.verifiedAt ?? null,
        r?.students,
        r?.attendancePct,
        r?.approvalPct,
        r?.dropoutPct,
        ...simce,
        paes.get(s.id)?.average,
        r ? (r.excellence ? "sí" : "no") : null,
        r ? resultSources : null,
        s.specialties.join(", "),
        s.integration ? "sí" : "no",
        s.pace ? "sí" : "no",
        paes.get(s.id)?.tookPct,
        ...own.flatMap((o) => [o?.graduates, o?.enteredPct, o?.universityPct, o?.similarPct]),
        own[1]?.titled?.pct,
        ...(["basica", "media"] as const).map((stage) => {
          const category = data.performance?.schools.find(
            (c) => c.schoolId === s.id && c.stage === stage
          )?.category;
          return category && categoryLabels[category];
        }),
        profile?.shifts.length ? shiftNames(profile.shifts) : null,
        declared && genderLabels[declared.gender],
        declared?.religion,
        declared?.sports.join(", "),
        declared?.workshops.join(", "),
        declared?.languages.join(", "),
        declared?.supports.join(", "),
        profile?.website,
        links?.titled,
        links?.organizations,
        links?.dual.map((d) => `${d.specialty} (${courseName(d.grade)})`).join(", "),
        links?.agreements.map((a) => a.institution).join(", "),
      ];
    });
    return new Response(
      csv([
        [
          "nombre", "direccion", "niveles", "tipo", "latitud", "longitud", "sector", "fuente", "fuente_url", "verificado",
          "estudiantes_2026", "asistencia_2025", "aprobacion_2025", "retiro_2025",
          "simce_2025_lectura_4b", "simce_2025_matematica_4b", "simce_2025_lectura_8b", "simce_2025_matematica_8b",
          "simce_2025_lectura_2m", "simce_2025_matematica_2m", "paes_2026", "excelencia_sned", "fuente_resultados",
          "especialidades", "integracion_pie", "pace", "paes_2026_rinden_pct",
          "egresados_2023_2025_ch", "educacion_superior_ch_pct", "universidad_ch_pct", "similares_ch_pct",
          "egresados_2023_2025_tp", "educacion_superior_tp_pct", "universidad_tp_pct", "similares_tp_pct",
          "titulo_tecnico_pct",
          "categoria_2026_basica", "categoria_2026_media", "jornada", "estudian", "orientacion",
          "deportes", "talleres", "idiomas", "apoyos", "sitio_web",
          "titulados_con_practica_2024_2025", "empresas_e_instituciones", "dual_2026", "convenios_2027",
        ],
        ...rows,
      ]),
      { headers: headers("text/csv; charset=utf-8") }
    );
  }

  const phones = communePhones(data).map((p) => {
    const source = p.sourceId ? sources.get(p.sourceId) : undefined;
    return [
      p.name,
      p.number,
      p.description,
      p.category,
      p.available,
      source ? `${source.institution} — ${source.pageName}` : null,
      source?.url ?? null,
      source?.verifiedAt ?? null,
    ];
  });
  return new Response(
    csv([
      ["nombre", "numero", "descripcion", "categoria", "horario", "fuente", "fuente_url", "verificado"],
      ...phones,
    ]),
    { headers: headers("text/csv; charset=utf-8") }
  );
}
