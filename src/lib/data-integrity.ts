import { z } from "zod";

import type { CommuneData } from "@/data/communes/types";
import { benefitSituations } from "@/lib/benefits";
import { findArea, insideRing, metersOutside } from "@/lib/maps";

/**
 * Integridad de los datos publicados.
 *
 * La promesa del piloto es que ningún dato real se muestre sin fuente y sin
 * fecha. Esta validación corre al cargar el dataset (dev, build y despliegue),
 * así que un error de datos rompe el build en vez de llegar al vecino.
 */

/**
 * Metros que una estación de Metro o tren puede quedar fuera del límite: las
 * que están en la avenida que separa dos comunas sirven a ambas.
 */
const STATION_MARGIN = 60;

/** Fecha YYYY-MM-DD que existe en el calendario (rechaza 2026-02-31). */
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "debe tener formato YYYY-MM-DD")
  .refine((v) => {
    const date = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(v);
  }, "no es una fecha válida");

/** URL https bien formada, con dominio y sin espacios. */
const httpsUrl = z.string().refine((v) => {
  if (/\s/.test(v)) return false;
  try {
    const url = new URL(v);
    return url.protocol === "https:" && url.hostname.includes(".");
  } catch {
    return false;
  }
}, "debe ser una URL https válida");

const hhmm = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "debe ser una hora HH:MM");

const sportsProgramSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    discipline: z.string().min(1),
    kind: z.enum(["escuela", "taller"]),
    venue: z.string().min(1).nullable(),
    address: z.string().min(1),
    placeId: z.string().min(1).nullable(),
    days: z
      .array(
        z.enum([
          "lunes",
          "martes",
          "miercoles",
          "jueves",
          "viernes",
          "sabado",
          "domingo",
        ])
      )
      .min(1),
    startTime: hhmm,
    endTime: hhmm,
    sourceId: z.string().min(1),
  })
  .refine((p) => p.startTime < p.endTime, "termina antes de empezar");

/** Fecha y hora ISO con zona horaria explícita (p. ej. -03:00). */
const isoDateTime = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/,
    "debe ser fecha y hora ISO con zona horaria"
  )
  .refine(
    (v) => !Number.isNaN(Date.parse(v)) && isoDate.safeParse(v.slice(0, 10)).success,
    "no es una fecha válida"
  );

const eventSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    startsAt: isoDateTime,
    endsAt: isoDateTime.nullable(),
    url: httpsUrl.nullable().optional(),
  })
  .refine(
    (e) => !e.endsAt || Date.parse(e.endsAt) > Date.parse(e.startsAt),
    "termina antes de empezar"
  );

/* Un solo formato en todo el sitio, para que el mismo número se lea igual en
   la página, el buscador y las descargas: 133 o *4141, 600 360 7777,
   2 2810 1600 (Santiago), 32 225 1234 (otras regiones) y +56 9 1234 5678. */
const phoneNumber = z
  .string()
  .regex(
    /^(\d{3,4}|\*\d{4}|[68]00 \d{3} \d{3,4}|2 [23]\d{3} \d{4}|[3-7]\d \d{3} \d{4}|\+56 9 \d{4} \d{4})$/,
    "no sigue el formato de teléfonos (133, 600 360 7777, 2 2810 1600, +56 9 1234 5678)"
  );

const phoneSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  number: phoneNumber,
  description: z.string().min(1),
  available: z.string().min(1).nullable(),
});

const photoSchema = z.object({
  id: z.string().min(1),
  src: z.string().regex(/^\/images\/[a-z0-9-]+\/[a-z0-9-]+\.(webp|jpg)$/),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().min(10),
  author: z.string().min(1),
  license: z.string().min(1),
  licenseUrl: httpsUrl,
  sourceUrl: httpsUrl,
  retrievedAt: isoDate,
  placeId: z.string().min(1).nullable(),
});

const sourceSchema = z.object({
  id: z.string().min(1),
  institution: z.string().min(1),
  pageName: z.string().min(1),
  description: z.string().min(1),
  featured: z.boolean(),
  url: httpsUrl,
  publishedAt: isoDate.nullable(),
  verifiedAt: isoDate,
  status: z.enum(["verificado", "pendiente", "enlace_caido", "archivado"]),
  validUntil: isoDate.nullable(),
  notes: z.string().nullable(),
});

const serviceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  institution: z.string().min(1),
  externalUrl: httpsUrl,
  sourceId: z.string().min(1),
  guide: z
    .object({
      forWhom: z.string().min(1),
      cost: z.string().min(1).nullable(),
      where: z.string().min(1),
      deadline: z.string().min(1).nullable(),
      placeId: z.string().min(1).nullable(),
      hours: z.string().min(1).nullable(),
      phone: phoneNumber.nullable(),
      documents: z.array(z.string().min(1)),
      warnings: z.array(z.string().min(1)),
    })
    .optional(),
});

const placeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  address: z.string().min(1).nullable(),
  schedule: z.string().nullable(),
  phone: phoneNumber.nullable(),
  sourceId: z.string().nullable().optional(),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  coordsSourceId: z.string().nullable().optional(),
});

/*
 * Montos en miles de pesos, enteros como en el informe. El saldo puede ser
 * negativo (se recaudó más de lo presupuestado), los demás no.
 */
const budgetSchema = z.object({
  id: z.string().min(1),
  area: z.enum(["municipal", "salud"]),
  flow: z.enum(["gastos", "ingresos"]),
  year: z.number().int().min(2000).max(2100),
  cutoffDate: isoDate,
  code: z.string().regex(/^(115|215)(-\d{2,3})*$/, "código de clasificador inválido"),
  level: z.enum(["total", "subtitulo", "item"]),
  officialName: z.string().min(1),
  label: z.string().min(1),
  initialK: z.number().int().min(0),
  currentK: z.number().int().min(0),
  committedK: z.number().int().min(0),
  paidK: z.number().int().min(0),
  balanceK: z.number().int(),
  note: z.string().min(1).nullable(),
  highlight: z.enum(["calle", "aportes"]).optional(),
  documentId: z.string().min(1),
  sourceId: z.string().min(1),
});

const budgetReadingSchema = z.object({
  basis: z.enum(["comprometido", "devengado"]),
  checks: z.array(z.string().min(1)).min(1),
  outside: z
    .object({ text: z.string().min(1), linkLabel: z.string().min(1), url: httpsUrl })
    .nullable(),
});

const approvedBudgetSchema = z.object({
  year: z.number().int().min(2000).max(2100),
  totalK: z.number().int().positive(),
  documentName: z.string().min(1),
  documentUrl: httpsUrl,
  documentDate: isoDate.nullable(),
  sourceId: z.string().min(1),
});

const financialReportSchema = z.object({
  id: z.string().min(1),
  year: z.number().int().min(2000).max(2100),
  reportDate: isoDate,
  name: z.string().min(1),
  summary: z.string().min(1),
  url: httpsUrl,
  sourceId: z.string().min(1),
});

const budgetIndexSchema = z.object({
  id: z.string().min(1),
  area: z.enum(["municipal", "salud"]),
  year: z.number().int().min(2000).max(2100),
  monthNumber: z.number().int().min(1).max(12),
  flowType: z.enum(["ingresos", "gastos"]),
  publicationDate: isoDate.nullable(),
  reportEndDate: isoDate,
  url: httpsUrl,
  sourceId: z.string().min(1),
});

const liabilitySchema = z.object({
  id: z.string().min(1),
  accountCode: z.string().min(1),
  /* Solo las dos familias del informe; nunca deben sumarse entre sí. */
  accountPrefix: z.enum(["115", "215"]),
  accountName: z.string().min(1),
  amountClp: z.number().int(),
  period: z.string().regex(/^\d{4}-\d{2}$/, "debe tener formato AAAA-MM"),
  sourceId: z.string().min(1),
});

/*
 * Los montos pueden ser negativos: el balance original incluye asientos de
 * reversa (p. ej. una recaudación pendiente de aplicación con crédito
 * negativo). Se conservan tal como los publica el municipio.
 */
const balanceRowSchema = z.object({
  id: z.string().min(1),
  accountCode: z.string().min(1),
  accountName: z.string().min(1),
  openingDebitClp: z.number().int(),
  openingCreditClp: z.number().int(),
  periodDebitsClp: z.number().int(),
  periodCreditsClp: z.number().int(),
  endingDebitClp: z.number().int(),
  endingCreditClp: z.number().int(),
  sourceId: z.string().min(1),
});

const benefitSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  institution: z.string().min(1),
  triggers: z.array(z.enum(benefitSituations.map((s) => s.id))),
  scope: z.enum(["municipal", "nacional"]),
  requirements: z.array(z.string().min(1)).optional(),
  how: z.string().min(1).nullish(),
  notices: z
    .array(z.object({ text: z.string().min(1), until: isoDate }))
    .optional(),
  hideAfter: isoDate.nullish(),
  phone: phoneNumber.nullish(),
  placeId: z.string().min(1).nullish(),
  url: httpsUrl,
  icon: z.string().min(1),
  sourceId: z.string().min(1),
});

const yearPoint = z.object({
  year: z.number().int().min(1990).max(2100),
  value: z.number().nullable(),
});

const contextIndicatorSchema = z.object({
  id: z.string().min(1),
  area: z.enum(["comuna", "salud", "educacion", "finanzas"]),
  question: z.string().min(1),
  title: z.string().min(1),
  unit: z.enum(["percent", "clp", "people", "index"]),
  headline: z.string().includes("{value}"),
  series: z.array(yearPoint).min(1),
  regional: z
    .array(yearPoint.extend({ communes: z.number().int().min(0) }))
    .nullable(),
  reading: z.string().min(1),
  caveat: z.string().min(1).nullable(),
  sourceCode: z.string().min(1).nullable(),
  sourceId: z.string().min(1),
});

const enrollmentSchema = z.object({
  year: z.number().int().min(1990).max(2100),
  commune: z.record(z.string(), z.number().int().min(0)),
  region: z.record(z.string(), z.number().int().min(0)),
  schools: z.number().int().min(0),
  slep: z.string().min(1).nullable(),
  sourceId: z.string().min(1),
});

/** Los problemas de una fila, en una línea. */
const describeIssues = (error: z.ZodError) =>
  error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ");

function duplicates(ids: string[]): string[] {
  const seen = new Set<string>();
  return ids.filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
}

/**
 * Valida el dataset de una comuna. `isDemo` relaja la exigencia de fuente:
 * los datos ficticios de la demo no la necesitan, los reales sí.
 */
export function validateCommuneData(
  communeId: string,
  data: CommuneData,
  isDemo: boolean,
  bounds?: { south: number; west: number; north: number; east: number }
): void {
  const problems: string[] = [];
  const fail = (msg: string) => problems.push(msg);

  for (const source of data.sources) {
    const result = sourceSchema.safeParse(source);
    if (!result.success) {
      fail(
        `fuente "${source.id}": ${describeIssues(result.error)}`
      );
    }
  }

  const sourceIds = new Set(data.sources.map((s) => s.id));
  const dupSources = duplicates(data.sources.map((s) => s.id));
  if (dupSources.length > 0) {
    fail(`fuentes con id repetido: ${dupSources.join(", ")}`);
  }

  for (const service of data.services) {
    const result = serviceSchema.safeParse(service);
    if (!result.success) {
      fail(
        `servicio "${service.id}": ${describeIssues(result.error)}`
      );
    }
    if (!sourceIds.has(service.sourceId)) {
      fail(
        `servicio "${service.id}" referencia la fuente inexistente "${service.sourceId}"`
      );
    }
    const placeId = service.guide?.placeId;
    if (placeId && !data.places.some((p) => p.id === placeId)) {
      fail(`servicio "${service.id}" referencia el lugar inexistente "${placeId}"`);
    }
  }

  for (const place of data.places) {
    const result = placeSchema.safeParse(place);
    if (!result.success) {
      fail(
        `lugar "${place.id}": ${describeIssues(result.error)}`
      );
    }
    if (place.sourceId && !sourceIds.has(place.sourceId)) {
      fail(
        `lugar "${place.id}" referencia la fuente inexistente "${place.sourceId}"`
      );
    }
    // Regla de oro: en una comuna real, ningún dato se publica sin fuente.
    if (!isDemo && !place.sourceId) {
      fail(`lugar "${place.id}" no declara fuente (obligatorio fuera de la demo)`);
    }
    // Coordenadas: las dos o ninguna, dentro de la comuna y con su fuente.
    const hasLat = typeof place.lat === "number";
    const hasLng = typeof place.lng === "number";
    if (hasLat !== hasLng) {
      fail(`lugar "${place.id}" tiene solo una de sus dos coordenadas`);
    }
    if (hasLat && hasLng) {
      const lat = place.lat as number;
      const lng = place.lng as number;
      if (
        bounds &&
        (lat < bounds.south || lat > bounds.north || lng < bounds.west || lng > bounds.east)
      ) {
        fail(`lugar "${place.id}" tiene coordenadas fuera del límite comunal (${lat}, ${lng})`);
      }
      /* Una estación sobre la avenida que es límite sirve a las dos comunas. */
      const margin = place.category === "transporte" ? STATION_MARGIN : 0;
      if (data.boundary && metersOutside(lat, lng, data.boundary.coordinates) > margin) {
        fail(`lugar "${place.id}" cae fuera del límite comunal oficial (${lat}, ${lng})`);
      }
      if (!isDemo && !place.coordsSourceId) {
        fail(`lugar "${place.id}" tiene coordenadas sin fuente (obligatorio fuera de la demo)`);
      }
      if (place.coordsSourceId && !sourceIds.has(place.coordsSourceId)) {
        fail(
          `lugar "${place.id}" referencia la fuente de coordenadas inexistente "${place.coordsSourceId}"`
        );
      }
    }
  }

  const documentIds = new Set(data.budgetDocumentIndex.map((d) => d.id));
  for (const line of data.budget) {
    const result = budgetSchema.safeParse(line);
    if (!result.success) {
      fail(
        `presupuesto "${line.id}": ${describeIssues(result.error)}`
      );
    }
    if (!sourceIds.has(line.sourceId)) {
      fail(
        `presupuesto "${line.id}" referencia la fuente inexistente "${line.sourceId}"`
      );
    }
    if (!documentIds.has(line.documentId)) {
      fail(
        `presupuesto "${line.id}" referencia el informe inexistente "${line.documentId}"`
      );
    }
  }

  // Las palabras de la página dependen de lo que mide el informe de la comuna.
  if (data.budget.length > 0 && !data.budgetReading) {
    fail("el presupuesto no dice cómo se lee (falta budgetReading)");
  }
  if (data.budgetReading) {
    const result = budgetReadingSchema.safeParse(data.budgetReading);
    if (!result.success) fail(`lectura del presupuesto: ${describeIssues(result.error)}`);
  }

  // Presupuesto inicial: uno por año e igual al del informe de ejecución.
  for (const dup of duplicates(data.approvedBudgets.map((b) => String(b.year)))) {
    fail(`hay dos presupuestos aprobados para ${dup}`);
  }
  for (const approved of data.approvedBudgets) {
    const result = approvedBudgetSchema.safeParse(approved);
    if (!result.success) {
      fail(`presupuesto aprobado ${approved.year}: ${describeIssues(result.error)}`);
    }
    if (!sourceIds.has(approved.sourceId)) {
      fail(`presupuesto aprobado ${approved.year}: no existe la fuente "${approved.sourceId}"`);
    }
    const total = data.budget.find(
      (l) => l.area === "municipal" && l.year === approved.year && l.code === "215"
    );
    if (total && total.initialK !== approved.totalK) {
      fail(`presupuesto aprobado ${approved.year}: dice ${approved.totalK} y el informe de ejecución ${total.initialK}`);
    }
  }

  for (const report of data.financialReports) {
    const result = financialReportSchema.safeParse(report);
    if (!result.success) {
      fail(
        `documento financiero "${report.id}": ${describeIssues(result.error)}`
      );
    }
    if (!sourceIds.has(report.sourceId)) {
      fail(
        `documento financiero "${report.id}" referencia la fuente inexistente "${report.sourceId}"`
      );
    }
  }

  const traceables: [string, { id: string; sourceId: string }[], z.ZodType][] =
    [
      ["informe presupuestario", data.budgetDocumentIndex, budgetIndexSchema],
      ["pasivo reportado", data.reportedLiabilities, liabilitySchema],
      ["cuenta del balance", data.accountingBalance, balanceRowSchema],
      ["beneficio", data.benefits, benefitSchema],
      ["programa deportivo", data.sportsPrograms, sportsProgramSchema],
    ];
  for (const [label, rows, schema] of traceables) {
    for (const row of rows) {
      const result = schema.safeParse(row);
      if (!result.success) {
        fail(
          `${label} "${row.id}": ${describeIssues(result.error)}`
        );
      }
      if (!sourceIds.has(row.sourceId)) {
        fail(
          `${label} "${row.id}" referencia la fuente inexistente "${row.sourceId}"`
        );
      }
    }
  }

  const placeIds = new Set(data.places.map((p) => p.id));
  for (const dup of duplicates(data.benefits.map((b) => b.id))) {
    fail(`beneficio con id repetido: ${dup}`);
  }
  for (const benefit of data.benefits) {
    if (!benefit.always && benefit.triggers.length === 0) {
      fail(`beneficio "${benefit.id}" no se mostraría nunca: no tiene situaciones`);
    }
    if (benefit.placeId && !placeIds.has(benefit.placeId)) {
      fail(`beneficio "${benefit.id}" referencia el lugar inexistente "${benefit.placeId}"`);
    }
  }

  for (const indicator of data.contextIndicators) {
    const result = contextIndicatorSchema.safeParse(indicator);
    if (!result.success) {
      fail(
        `indicador "${indicator.id}": ${describeIssues(result.error)}`
      );
    }
    if (!sourceIds.has(indicator.sourceId)) {
      fail(`indicador "${indicator.id}" referencia la fuente inexistente "${indicator.sourceId}"`);
    }
    // Serie en orden cronológico, sin años repetidos, y el regional alineado.
    const years = indicator.series.map((p) => p.year);
    if (years.some((y, i) => i > 0 && y <= years[i - 1])) {
      fail(`indicador "${indicator.id}" tiene años desordenados o repetidos`);
    }
    if (
      indicator.regional &&
      indicator.regional.map((p) => p.year).join() !== years.join()
    ) {
      fail(`indicador "${indicator.id}" tiene la serie regional desalineada`);
    }
    if (indicator.regional?.some((p) => p.value !== null && p.communes === 0)) {
      fail(`indicador "${indicator.id}" tiene un promedio regional sin comunas`);
    }
  }
  for (const row of data.enrollment) {
    const result = enrollmentSchema.safeParse(row);
    if (!result.success) {
      fail(
        `matrícula ${row.year}: ${describeIssues(result.error)}`
      );
    }
    if (!sourceIds.has(row.sourceId)) {
      fail(`matrícula ${row.year} referencia la fuente inexistente "${row.sourceId}"`);
    }
  }

  const rowsWithSource: [string, { id: string; sourceId?: string | null }[], z.ZodType][] =
    [
      ["actividad", data.events, eventSchema],
      ["teléfono", data.phones, phoneSchema],
    ];
  for (const [label, rows, schema] of rowsWithSource) {
    for (const dup of duplicates(rows.map((r) => r.id))) {
      fail(`${label} con id repetido: ${dup}`);
    }
    for (const row of rows) {
      const result = schema.safeParse(row);
      if (!result.success) {
        fail(
          `${label} "${row.id}": ${describeIssues(result.error)}`
        );
      }
      if (!isDemo && !row.sourceId) {
        fail(`${label} "${row.id}" no declara fuente (obligatorio fuera de la demo)`);
      }
      if (row.sourceId && !sourceIds.has(row.sourceId)) {
        fail(`${label} "${row.id}" referencia la fuente inexistente "${row.sourceId}"`);
      }
    }
  }

  const photoIds = new Set(data.photos.map((p) => p.id));
  for (const [section, id] of Object.entries(data.sectionPhotos)) {
    if (id && !photoIds.has(id)) {
      fail(`la sección "${section}" referencia la foto inexistente "${id}"`);
    }
  }

  for (const [section, id] of Object.entries(data.sectionSources)) {
    if (id && !sourceIds.has(id)) {
      fail(`la sección "${section}" referencia la fuente inexistente "${id}"`);
    }
  }

  for (const dup of duplicates(data.sportsPrograms.map((p) => p.id))) {
    fail(`programa deportivo con id repetido: ${dup}`);
  }
  for (const program of data.sportsPrograms) {
    if (program.placeId && !placeIds.has(program.placeId)) {
      fail(
        `programa deportivo "${program.id}" referencia el lugar inexistente "${program.placeId}"`
      );
    }
  }
  for (const photo of data.photos) {
    const result = photoSchema.safeParse(photo);
    if (!result.success) {
      fail(
        `foto "${photo.id}": ${describeIssues(result.error)}`
      );
    }
    if (!photo.src.startsWith(`/images/${communeId}/`)) {
      fail(`foto "${photo.id}" no está en /images/${communeId}/`);
    }
    if (photo.placeId && !placeIds.has(photo.placeId)) {
      fail(`foto "${photo.id}" referencia el lugar inexistente "${photo.placeId}"`);
    }
  }

  if (data.boundary) {
    const ring = data.boundary.coordinates;
    if (ring.length < 4) fail("el límite comunal tiene menos de 4 puntos");
    if (!sourceIds.has(data.boundary.sourceId)) {
      fail(`el límite comunal referencia la fuente inexistente "${data.boundary.sourceId}"`);
    }
    if (
      bounds &&
      ring.some(
        ([lat, lng]) =>
          lat < bounds.south || lat > bounds.north || lng < bounds.west || lng > bounds.east
      )
    ) {
      fail("el límite comunal se sale del rectángulo declarado en la configuración");
    }
  }

  if (data.territory) {
    const territory = data.territory;
    for (const id of [territory.sourceId, territory.sectorsSourceId]) {
      if (id && !sourceIds.has(id)) {
        fail(`el territorio referencia la fuente inexistente "${id}"`);
      }
    }
    const healthCentres = new Set(
      data.places.filter((p) => p.category === "salud").map((p) => p.id)
    );
    for (const sector of territory.sectors) {
      if (sector.healthPlaceId && !healthCentres.has(sector.healthPlaceId)) {
        fail(`el sector "${sector.id}" apunta al centro de salud inexistente "${sector.healthPlaceId}"`);
      }
    }
    const areaIds = new Set<string>();
    for (const area of [...territory.sectors, ...territory.neighborhoodUnits]) {
      if (areaIds.has(area.id)) fail(`área territorial duplicada "${area.id}"`);
      areaIds.add(area.id);
      if (area.ring.length < 4) fail(`el área "${area.id}" tiene menos de 4 puntos`);
      if (
        bounds &&
        area.ring.some(
          ([lat, lng]) =>
            lat < bounds.south || lat > bounds.north || lng < bounds.west || lng > bounds.east
        )
      ) {
        fail(`el área "${area.id}" se sale del rectángulo declarado en la configuración`);
      }
      if (!insideRing(area.label[0], area.label[1], area.ring)) {
        fail(`el rótulo del área "${area.id}" cae fuera de su polígono`);
      }
    }
    // Cada punto del mapa debe calzar con las divisiones publicadas: si no,
    // las capas no corresponden a las coordenadas.
    const places = data.places.flatMap((p) =>
      typeof p.lat === "number" && typeof p.lng === "number"
        ? [{ id: p.id, lat: p.lat, lng: p.lng }]
        : []
    );
    if (territory.sectors.length > 0 && !territory.gaps) {
      // Capas municipales: cubren toda la comuna, sin excepciones.
      for (const point of [...places, ...data.schools]) {
        if (!findArea(point, territory.sectors)) {
          fail(`"${point.id}" no cae en ningún sector`);
        }
      }
      for (const point of places) {
        if (!findArea(point, territory.neighborhoodUnits)) {
          fail(`lugar "${point.id}" no cae en ninguna unidad vecinal`);
        }
      }
    } else {
      // Capas que dejan zonas sin cubrir (un cerro, un parque, una base
      // aérea, una avenida ancha). Se exige que calce la gran mayoría.
      const points = [...places, ...data.schools, ...data.nurseries];
      const layers = [
        { name: "ningún sector", areas: territory.sectors },
        { name: "ninguna unidad vecinal", areas: territory.neighborhoodUnits },
      ];
      for (const { name, areas } of layers) {
        if (areas.length === 0) continue;
        const outside = points.filter((p) => !findArea(p, areas));
        if (outside.length > points.length * 0.05) {
          fail(
            `${outside.length} de ${points.length} puntos no caen en ${name}: ${outside
              .slice(0, 8)
              .map((p) => p.id)
              .join(", ")}`
          );
        }
      }
    }
  }

  // Sectores de las direcciones de talleres: cada una corresponde a un
  // programa sin recinto y apunta a un sector que existe.
  const sectorIds = new Set(data.territory?.sectors.map((s) => s.id) ?? []);
  const loose = new Set(
    data.sportsPrograms.filter((p) => !p.placeId).map((p) => p.address)
  );
  for (const dup of duplicates(data.addressSectors.map((a) => a.address))) {
    fail(`dirección con sector repetida: ${dup}`);
  }
  for (const entry of data.addressSectors) {
    if (!sectorIds.has(entry.sectorId)) {
      fail(`la dirección "${entry.address}" apunta al sector inexistente "${entry.sectorId}"`);
    }
    if (!sourceIds.has(entry.sourceId)) {
      fail(`la dirección "${entry.address}" referencia la fuente inexistente "${entry.sourceId}"`);
    }
    if (!loose.has(entry.address)) {
      fail(`la dirección "${entry.address}" no corresponde a ningún taller sin recinto`);
    }
  }

  // Ferias: comparten el mapa con los lugares, así que sus ids no pueden
  // repetirse con los de un lugar (el #id de la URL abre uno u otro).
  const mapIds = new Set(data.places.map((p) => p.id));
  for (const market of data.streetMarkets) {
    if (mapIds.has(market.id)) fail(`feria o lugar duplicado "${market.id}"`);
    mapIds.add(market.id);
    if (!sourceIds.has(market.sourceId)) {
      fail(`feria "${market.id}" referencia la fuente inexistente "${market.sourceId}"`);
    }
    if (market.days.length === 0) fail(`feria "${market.id}" no tiene días`);
    if (
      !hhmm.safeParse(market.startTime).success ||
      !hhmm.safeParse(market.endTime).success ||
      market.endTime <= market.startTime
    ) {
      fail(`feria "${market.id}" tiene un horario inválido`);
    }
    if (market.stalls !== null && (!Number.isInteger(market.stalls) || market.stalls <= 0)) {
      fail(`feria "${market.id}" tiene una cantidad de puestos inválida`);
    }
    if (market.ring.length < 4) fail(`feria "${market.id}" tiene menos de 4 puntos`);
    if (
      bounds &&
      market.ring.some(
        ([lat, lng]) =>
          lat < bounds.south || lat > bounds.north || lng < bounds.west || lng > bounds.east
      )
    ) {
      fail(`feria "${market.id}" se sale del rectángulo de la comuna`);
    }
    const [lat, lng] = market.label;
    if (!insideRing(lat, lng, market.ring)) {
      fail(`el marcador de la feria "${market.id}" cae fuera de su tramo`);
    }
    if (
      data.territory?.sectors.length &&
      !data.territory.gaps &&
      !findArea({ lat, lng }, data.territory.sectors)
    ) {
      fail(`feria "${market.id}" no cae en ningún sector`);
    }
  }

  // Colegios: también comparten el mapa y sus ids.
  for (const school of data.schools) {
    if (mapIds.has(school.id)) fail(`colegio o lugar duplicado "${school.id}"`);
    mapIds.add(school.id);
    for (const id of [school.sourceId, school.coordsSourceId]) {
      if (!sourceIds.has(id)) {
        fail(`colegio "${school.id}" referencia la fuente inexistente "${id}"`);
      }
    }
    if (school.levels.length === 0) fail(`colegio "${school.id}" no tiene niveles`);
    if (data.boundary && !insideRing(school.lat, school.lng, data.boundary.coordinates)) {
      fail(`colegio "${school.id}" cae fuera del límite comunal`);
    }
  }

  // Jardines, locales y áreas verdes: también se abren en el mapa por su id.
  const mapPoints: [string, { id: string; lat: number; lng: number; sources: string[] }[]][] = [
    [
      "jardín",
      data.nurseries.map((n) => ({ ...n, sources: [n.sourceId, n.coordsSourceId] })),
    ],
    ["local", data.shops.map((s) => ({ ...s, sources: [s.sourceId] }))],
    [
      "área verde",
      data.greenAreas.map((g) => ({
        id: g.id,
        lat: g.label[0],
        lng: g.label[1],
        sources: [g.sourceId],
      })),
    ],
    [
      "paradero",
      (data.busNetwork?.stops ?? []).map((s) => ({
        id: s.code,
        lat: s.lat,
        lng: s.lng,
        sources: [data.busNetwork!.sourceId],
      })),
    ],
    [
      "punto bip!",
      (data.bipNetwork?.points ?? []).map((p) => ({
        ...p,
        sources: [data.bipNetwork!.sourceId],
      })),
    ],
  ];
  const inMetro = new Set(
    data.bipNetwork?.points.filter((p) => p.kind === "metro").map((p) => p.id)
  );
  for (const [label, points] of mapPoints) {
    for (const point of points) {
      const margin = inMetro.has(point.id) ? STATION_MARGIN : 0;
      if (mapIds.has(point.id)) fail(`${label} o lugar duplicado "${point.id}"`);
      mapIds.add(point.id);
      for (const id of point.sources) {
        if (!sourceIds.has(id)) {
          fail(`${label} "${point.id}" referencia la fuente inexistente "${id}"`);
        }
      }
      if (
        data.boundary &&
        metersOutside(point.lat, point.lng, data.boundary.coordinates) > margin
      ) {
        fail(`${label} "${point.id}" cae fuera del límite comunal`);
      }
    }
  }
  for (const shop of data.shops) {
    if (shop.phone && !phoneNumber.safeParse(shop.phone).success) {
      fail(`local "${shop.id}" con un teléfono mal escrito (${shop.phone})`);
    }
  }
  for (const nursery of data.nurseries) {
    if (nursery.levels.length === 0) fail(`jardín "${nursery.id}" no tiene niveles`);
    if (nursery.children !== null && nursery.children < 10) {
      fail(`jardín "${nursery.id}" publica menos de 10 niños`);
    }
  }
  for (const area of data.greenAreas) {
    if (area.areaM2 <= 0) fail(`área verde "${area.id}" sin superficie`);
    if (!area.rings.some((ring) => insideRing(area.label[0], area.label[1], ring))) {
      fail(`el marcador del área verde "${area.id}" cae fuera de su contorno`);
    }
  }
  const { busNetwork } = data;
  if (busNetwork) {
    for (const stop of busNetwork.stops) {
      if (stop.lines.length === 0 || stop.lines.some((i) => !busNetwork.lines[i])) {
        fail(`paradero "${stop.code}" sin recorridos o con uno inexistente`);
      }
    }
  }

  // Comercio: rubros y sectores suman las patentes publicadas.
  const { commerce } = data;
  if (commerce) {
    if (!sourceIds.has(commerce.sourceId)) {
      fail(`comercio: no existe la fuente "${commerce.sourceId}"`);
    }
    const sum = (values: number[]) => values.reduce((total, n) => total + n, 0);
    for (const kind of ["comercial", "microempresa"] as const) {
      if (sum(commerce.rubros.map((r) => r[kind])) !== commerce.licences[kind]) {
        fail(`comercio: los rubros no suman las patentes de tipo ${kind}`);
      }
    }
    const placed = sum(
      commerce.sectors.map((s) => s.comercial + s.microempresa + s.alcoholes + s.industrial)
    );
    if (placed + commerce.withoutSector !== sum(Object.values(commerce.licences))) {
      fail("comercio: los sectores no suman el total de patentes");
    }
    for (const row of commerce.sectors) {
      if (!sectorIds.has(row.sectorId)) {
        fail(`comercio: no existe el sector "${row.sectorId}"`);
      }
    }
  }

  // Historia y dibujo de calles: fuentes, orden de los censos y referencias.
  const { history, streetMap } = data;
  if (history) {
    const cited = [
      history.stagesSourceId,
      ...history.census.map((c) => c.sourceId),
      ...history.milestones.flatMap((m) => m.sourceIds),
    ];
    for (const id of cited) {
      if (!sourceIds.has(id)) fail(`historia: no existe la fuente "${id}"`);
    }
    for (const dup of duplicates(history.milestones.map((m) => m.id))) {
      fail(`hito repetido: ${dup}`);
    }
    if (history.milestones.some((m) => m.sourceIds.length === 0)) {
      fail("historia: hay un hito sin fuente");
    }
    if (history.census.some((c, i) => i > 0 && c.year <= history.census[i - 1].year)) {
      fail("historia: los censos no están en orden");
    }
    for (const street of history.renamed) {
      const found = streetMap?.streets.some(
        (s) => s.name === street.name && s.former?.includes(street.former)
      );
      if (!found) fail(`historia: la capa no registra «${street.former}» → «${street.name}»`);
    }
  }
  if (streetMap) {
    if (!sourceIds.has(streetMap.sourceId)) {
      fail(`dibujo de calles: no existe la fuente "${streetMap.sourceId}"`);
    }
    const themeIds = new Set(streetMap.themes.map((t) => t.id));
    const stageIds = new Set(history?.stages.map((s) => s.id));
    for (const block of streetMap.blocks) {
      if (block.theme && !themeIds.has(block.theme)) {
        fail(`población "${block.name}": no existe el tema "${block.theme}"`);
      }
      if (data.territory && !data.territory.sectors.some((s) => s.name === block.sector)) {
        fail(`población "${block.name}": no existe el sector "${block.sector}"`);
      }
      if (!stageIds.has(block.stage)) {
        fail(`población "${block.name}": no existe la etapa "${block.stage}"`);
      }
    }
    const indexes = [
      ...streetMap.streets.flatMap((s) => s.blocks),
      ...streetMap.themes.flatMap((t) => t.examples.map((e) => e.block)),
    ];
    if (indexes.some((i) => !streetMap.blocks[i])) {
      fail("dibujo de calles: hay una población inexistente");
    }
  }

  // Resultados: uno por colegio, con puntajes y porcentajes posibles.
  const schoolIds = new Set(data.schools.map((s) => s.id));
  for (const dup of duplicates(data.schoolResults.map((r) => r.schoolId))) {
    fail(`resultados repetidos del colegio "${dup}"`);
  }
  for (const row of data.schoolResults) {
    const at = `resultados de "${row.schoolId}"`;
    if (!schoolIds.has(row.schoolId)) fail(`${at}: no existe ese colegio`);
    if (row.students <= 0) fail(`${at}: sin estudiantes`);
    const percents = [row.priorityPct, row.approvalPct, row.dropoutPct, row.attendancePct];
    if (percents.some((p) => p !== null && (p < 0 || p > 100))) {
      fail(`${at}: porcentaje fuera de 0 a 100`);
    }
    const scores = row.simce.flatMap((t) => [t.reading, t.math]);
    if (scores.some((s) => s && (s.score < 100 || s.score > 400 || s.students < 1))) {
      fail(`${at}: puntaje Simce imposible`);
    }
  }
  if (data.schoolResults.length > 0) {
    if (data.schoolResults.length !== data.schools.length) {
      fail(`hay ${data.schoolResults.length} resultados para ${data.schools.length} colegios`);
    }
    if (!data.schoolReference) fail("hay resultados de colegios sin promedios de referencia");
    // La suma por colegio tiene que dar la matrícula publicada del mismo año.
    const last = data.enrollment.at(-1);
    const total = data.schoolResults.reduce((sum, r) => sum + r.students, 0);
    const published = last
      ? Object.values(last.commune).reduce((sum, n) => sum + (n ?? 0), 0)
      : total;
    if (total !== published) {
      fail(`los colegios suman ${total} estudiantes y la matrícula dice ${published}`);
    }
  }
  if (data.schoolReference) {
    const { simceSourceId, sourceId } = data.schoolReference;
    for (const id of [simceSourceId, sourceId]) {
      if (!sourceIds.has(id)) fail(`resultados de colegios: no existe la fuente "${id}"`);
    }
  }

  // Después de 4° medio: partes que caben en su total y nunca con pocos casos.
  const outcomes = data.graduateOutcomes;
  if (outcomes) {
    for (const id of Object.values(outcomes.sourceIds)) {
      if (!sourceIds.has(id)) fail(`egresados: no existe la fuente "${id}"`);
    }
    for (const t of [outcomes.commune, outcomes.region]) {
      if (t.entered > t.graduates || t.university > t.entered) {
        fail("egresados: ingresaron más jóvenes de los que egresaron");
      }
    }
    const last = outcomes.trend.at(-1);
    const rate = (outcomes.commune.entered / outcomes.commune.graduates) * 100;
    if (last?.cohort !== outcomes.cohort || Math.abs(last.commune - rate) > 0.05) {
      fail("egresados: la última generación de la serie no es la que se publica");
    }
    const isPercent = (n: number) => n >= 0 && n <= 100;
    for (const dup of duplicates(outcomes.schools.map((o) => `${o.schoolId} ${o.program}`))) {
      fail(`egresados repetidos de "${dup}"`);
    }
    for (const o of outcomes.schools) {
      const at = `egresados de "${o.schoolId}"`;
      const school = data.schools.find((s) => s.id === o.schoolId);
      if (!school) fail(`${at}: no existe ese colegio`);
      if (o.graduates < 30 || (o.titled && o.titled.graduates < 30)) {
        fail(`${at}: con menos de 30 egresados no se publica`);
      }
      if (![o.enteredPct, o.similarPct, o.titled?.pct ?? 0].every(isPercent)) {
        fail(`${at}: porcentaje fuera de 0 a 100`);
      }
      if (o.universityPct > o.enteredPct) fail(`${at}: más universitarios que ingresos`);
      if (o.titled && o.program !== "media_tp") {
        fail(`${at}: solo la enseñanza técnica entrega título`);
      }
    }
    for (const dup of duplicates(outcomes.schoolPaes.map((p) => p.schoolId))) {
      fail(`PAES repetida del colegio "${dup}"`);
    }
    for (const p of outcomes.schoolPaes) {
      if (!schoolIds.has(p.schoolId)) fail(`PAES de "${p.schoolId}": no existe ese colegio`);
      if (!isPercent(p.tookPct) || p.average < 100 || p.average > 1000) {
        fail(`PAES de "${p.schoolId}": dato imposible`);
      }
    }
  }
  const admission = data.admission;
  if (admission && !sourceIds.has(admission.requirementSourceId)) {
    fail(`admisión: no existe la fuente "${admission.requirementSourceId}"`);
  }
  admission?.dates.forEach((d, i) => {
    const at = `fecha de admisión "${d.id}"`;
    if (![d.start, d.end].every((v) => isoDate.safeParse(v).success)) fail(`${at}: fecha inválida`);
    if (d.end < d.start) fail(`${at}: termina antes de empezar`);
    if (i > 0 && d.start < admission.dates[i - 1].start) fail(`${at}: fuera de orden`);
    if (!sourceIds.has(d.sourceId)) fail(`${at}: no existe la fuente "${d.sourceId}"`);
  });

  // Categoría de Desempeño: solo de enseñanzas que el colegio imparte.
  const schoolById = new Map(data.schools.map((s) => [s.id, s]));
  const teaches = (id: string, stage: "basica" | "media") =>
    schoolById
      .get(id)
      ?.levels.some((l) => l === stage || (stage === "media" && l === "media_tp"));
  const { performance } = data;
  if (performance) {
    for (const id of Object.values(performance.sourceIds)) {
      if (!sourceIds.has(id)) fail(`categorías: no existe la fuente "${id}"`);
    }
    for (const dup of duplicates(performance.schools.map((s) => `${s.schoolId} ${s.stage}`))) {
      fail(`categoría repetida de "${dup}"`);
    }
    for (const s of performance.schools) {
      if (!teaches(s.schoolId, s.stage)) {
        fail(`categoría de "${s.schoolId}": no imparte enseñanza ${s.stage}`);
      }
      if (s.history.some((h) => h.year >= performance.year)) {
        fail(`categoría de "${s.schoolId}": la historia llega hasta la actual`);
      }
    }
    for (const { up, same, down } of Object.values(performance.country)) {
      if (Math.abs(up + same + down - 100) > 0.2) {
        fail("categorías: los cambios del país no suman 100 %");
      }
    }
  }

  // Cursos y cupos: un perfil por colegio, y nadie entra sin haber postulado.
  const { schoolProfiles } = data;
  if (schoolProfiles) {
    for (const id of Object.values(schoolProfiles.sourceIds)) {
      if (!sourceIds.has(id)) fail(`cursos y cupos: no existe la fuente "${id}"`);
    }
    const ids = schoolProfiles.schools.map((s) => s.schoolId);
    if (duplicates(ids).length > 0 || ids.length !== schoolIds.size || !ids.every((id) => schoolIds.has(id))) {
      fail("cursos y cupos: tiene que haber un perfil por colegio");
    }
    for (const p of schoolProfiles.schools) {
      const at = `cursos de "${p.schoolId}"`;
      if (p.website && !httpsUrl.safeParse(p.website).success) fail(`${at}: sitio web inválido`);
      if (duplicates(p.courses.map((c) => String(c.grade))).length > 0) fail(`${at}: curso repetido`);
      for (const c of p.courses) {
        if (!Number.isInteger(c.grade) || c.grade < -1 || c.grade > 12) fail(`${at}: curso inexistente`);
        if (c.firstAdmitted > c.firstChoice || c.firstChoice > c.applicants || c.listAdmitted > c.listRequests) {
          fail(`${at}: entran más estudiantes de los que postulan`);
        }
      }
      const enrolled = p.courses.reduce((sum, c) => sum + c.students, 0);
      const total = data.schoolResults.find((r) => r.schoolId === p.schoolId)?.students ?? 0;
      if (enrolled > total) fail(`${at}: suman más estudiantes que el colegio`);
    }
  }
  const guide = data.enrollmentGuide;
  if (guide) {
    if (!sourceIds.has(guide.sourceId)) fail(`cupos: no existe la fuente "${guide.sourceId}"`);
    if (!isoDate.safeParse(guide.opensOn).success) fail("cupos: fecha de apertura inválida");
    if (![guide.url, guide.vacanciesUrl].every((u) => httpsUrl.safeParse(u).success)) {
      fail("cupos: enlace inválido");
    }
  }

  // Colegios técnicos: uno por colegio con especialidades, y solo las suyas.
  const { technicalLinks } = data;
  if (technicalLinks) {
    const technical = data.schools.filter((s) => s.specialties.length > 0).map((s) => s.id);
    const listed = technicalLinks.schools.map((s) => s.schoolId);
    if (listed.length !== technical.length || !technical.every((id) => listed.includes(id))) {
      fail("prácticas: tiene que haber una ficha por colegio técnico");
    }
    for (const id of Object.values(technicalLinks.sourceIds)) {
      if (!sourceIds.has(id)) fail(`prácticas: no existe la fuente "${id}"`);
    }
    for (const s of technicalLinks.schools) {
      const at = `prácticas de "${s.schoolId}"`;
      const own = schoolById.get(s.schoolId)?.specialties ?? [];
      const named = [...s.dual.map((d) => d.specialty), ...s.agreements.flatMap((a) => a.specialties)];
      if (!named.every((n) => own.includes(n))) fail(`${at}: especialidad que el colegio no imparte`);
      if (s.top.some((o) => o.students < 3 || o.students > s.titled) || s.top.length > s.organizations) {
        fail(`${at}: una organización se nombra desde tres estudiantes`);
      }
      for (const a of s.agreements) {
        if (!sourceIds.has(a.sourceId)) fail(`${at}: no existe la fuente "${a.sourceId}"`);
      }
    }
  }
  for (const n of data.technicalNotes) {
    if (!schoolById.get(n.schoolId)?.specialties.length) fail(`nota de "${n.schoolId}": no es un colegio técnico`);
    if (!sourceIds.has(n.sourceId)) fail(`nota de "${n.schoolId}": no existe la fuente "${n.sourceId}"`);
  }

  // Balance: el nivel de cada señal tiene que salir de sus propios cortes.
  const balance = data.communeBalance;
  if (balance) {
    for (const id of Object.values(balance.sourceIds)) {
      if (!sourceIds.has(id)) fail(`balance: no existe la fuente "${id}"`);
    }
    for (const s of balance.signals) {
      const level =
        s.value >= s.highCut ? "alto" : s.value < s.lowCut ? "bajo" : "medio";
      if (level !== s.level) fail(`señal "${s.id}": dice ${s.level} y sus cortes dan ${level}`);
    }
    // El comparador divide por estas poblaciones y muestra las partes del ingreso.
    for (const a of balance.accounts) {
      if (!(a.population > 0)) fail(`balance ${a.year}: falta la población`);
      if (a.ownIncomeK + a.commonFundK > a.incomeK) {
        fail(`balance ${a.year}: los ingresos propios y el Fondo Común suman más que el total`);
      }
    }
    if (!(balance.census.population > 0)) fail("balance: falta la población del censo");
    const parts = balance.ownIncome.parts.reduce((sum, p) => sum + p.commune, 0);
    if (Math.abs(parts - balance.ownIncome.commune) > 5) {
      fail("balance: las partes del ingreso propio no suman el total");
    }
  }

  // Accesos directos del mapa: apuntan a lugares que se pueden abrir en él.
  for (const dup of duplicates(data.keyPlaces.map((k) => k.placeId))) {
    fail(`acceso directo del mapa repetido: ${dup}`);
  }
  for (const key of data.keyPlaces) {
    const place = data.places.find((p) => p.id === key.placeId);
    if (!place || typeof place.lat !== "number") {
      fail(`el acceso directo "${key.label}" apunta a un lugar sin ubicación: "${key.placeId}"`);
    }
  }

  if (data.officeHours && !sourceIds.has(data.officeHours.sourceId)) {
    fail(`horario municipal: no existe la fuente "${data.officeHours.sourceId}"`);
  }

  if (problems.length > 0) {
    throw new Error(
      `Datos inválidos en la comuna "${communeId}":\n  - ${problems.join("\n  - ")}`
    );
  }
}

/**
 * Las comunas comparten páginas, no datos: un mismo id en dos comunas es casi
 * siempre una fila copiada de la otra, y se mezclarían al cambiar de comuna.
 * Los trámites quedan fuera: su id nombra el trámite («svc-omil») y es el mismo
 * en todas; una fila copiada se delata por su fuente, que no existiría aquí.
 */
export function validateSeparation(communes: Record<string, CommuneData>): void {
  const owner = new Map<string, string>();
  const repeated: string[] = [];
  for (const [communeId, data] of Object.entries(communes)) {
    const rows = [
      data.places,
      data.schools,
      data.nurseries,
      data.shops,
      data.streetMarkets,
      data.greenAreas,
      data.phones,
      data.events,
      data.photos,
    ].flat();
    for (const { id } of rows) {
      const other = owner.get(id);
      if (other && other !== communeId) repeated.push(`${id} (${other} y ${communeId})`);
      owner.set(id, communeId);
    }
  }
  if (repeated.length > 0) {
    throw new Error(`Datos repetidos entre comunas:\n  - ${repeated.join("\n  - ")}`);
  }
}
