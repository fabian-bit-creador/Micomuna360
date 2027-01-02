/**
 * Tipos de dominio de MiComuna360.
 *
 * Espejan el modelo de datos que se creará en Supabase en la Fase 3
 * (ver docs/modelo-datos.md). Mientras tanto, los repositorios de
 * src/lib/repositories los alimentan con datos ficticios.
 */

export type UserRole = "vecino" | "funcionario" | "admin";

export type RequestStatus =
  | "recibida"
  | "en_revision"
  | "asignada"
  | "en_proceso"
  | "resuelta"
  | "cerrada"
  | "rechazada";

export type RequestPriority = "baja" | "media" | "alta" | "urgente";

export type TaskStatus = "pendiente" | "en_proceso" | "completada";

export type NewsType =
  | "noticia"
  | "anuncio"
  | "taller"
  | "beneficio"
  | "buena_noticia";

export type LocationType = "sector" | "barrio" | "unidad";

export interface Profile {
  id: string;
  fullName: string;
  role: UserRole;
  sectorId: string | null;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  /** Nombre de ícono de lucide-react. */
  icon: string;
  /** Color hex asociado para mapa y gráficos. */
  color: string;
  isActive: boolean;
}

export interface Location {
  id: string;
  name: string;
  type: LocationType;
  lat: number;
  lng: number;
}

export interface CitizenRequest {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  locationId: string;
  lat: number;
  lng: number;
  status: RequestStatus;
  priority: RequestPriority;
  /** Si es false, no aparece en el mapa ni listados públicos. */
  isPublic: boolean;
  /** Denuncias sensibles: nunca se publican con ubicación exacta. */
  isSensitive: boolean;
  createdBy: string;
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RequestPhoto {
  id: string;
  requestId: string;
  /** Ruta en Supabase Storage (Fase 3). En el MVP, ruta local o URL demo. */
  storagePath: string;
  createdAt: string;
}

export interface MunicipalTask {
  id: string;
  requestId: string;
  assignedTo: string;
  description: string;
  dueDate: string | null;
  status: TaskStatus;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  coverImage: string | null;
  type: NewsType;
  publishedAt: string;
  authorId: string;
}

export interface CommunalEvent {
  id: string;
  title: string;
  description: string;
  /** Fecha y hora ISO con zona horaria de Chile (p. ej. -03:00 en verano). */
  startsAt: string;
  endsAt: string | null;
  locationId: string | null;
  category: string;
  /** Lugar en texto, cuando no es una ubicación del dataset. */
  venue?: string | null;
  /** Cómo se entra: entrada liberada, inscripción, etc. */
  access?: string | null;
  /** Página oficial de la actividad (entradas o inscripción). */
  url?: string | null;
  /** Fuente de procedencia; obligatoria fuera de la demo. */
  sourceId?: string | null;
}

export interface Indicator {
  id: string;
  name: string;
  /** Área temática: demografía, presupuesto, educación, seguridad, medioambiente. */
  area: string;
  value: number;
  unit: string;
  period: string;
  /** Fuente citada (SINIM, INE, etc.). En el MVP: "Datos de demostración". */
  source: string;
}

/**
 * Indicador comunal con contexto (pilotos con datos reales).
 *
 * REGLA: contexto, no puntaje. Se compara la comuna con su propia historia
 * y con el promedio de las comunas de su región; nunca se ordena ni se
 * califica. Cada serie declara su fuente y los años sin dato válido quedan
 * en null (se muestran como vacío, no como cero).
 */
export interface ContextIndicator {
  id: string;
  area: "comuna" | "salud" | "educacion" | "finanzas";
  /** Pregunta ciudadana que responde el indicador. */
  question: string;
  /** Nombre corto del indicador. */
  title: string;
  unit: "percent" | "clp" | "people" | "index";
  /**
   * Frase del valor más reciente, con {value} y {year} como marcadores; la
   * UI los reemplaza con el dato para que el texto nunca se desfase.
   */
  headline: string;
  /** Serie de la comuna, en orden cronológico. */
  series: { year: number; value: number | null }[];
  /** Promedio simple de las comunas de la región con dato válido. */
  regional: { year: number; value: number | null; communes: number }[] | null;
  /** Cómo leerlo, en lenguaje simple y neutral. */
  reading: string;
  /** Advertencia sobre la calidad o el alcance del dato, si la hay. */
  caveat: string | null;
  /** Código de la variable en la fuente (p. ej. "ISAL005"). */
  sourceCode: string | null;
  sourceId: string;
}

/** Matrícula escolar por dependencia en los establecimientos de la comuna. */
export interface EnrollmentByDependency {
  year: number;
  /** Estudiantes por dependencia, en la comuna y en toda la región. */
  commune: Partial<Record<SchoolDependency, number>>;
  region: Partial<Record<SchoolDependency, number>>;
  /** Establecimientos en funcionamiento en la comuna. */
  schools: number;
  /** Servicio Local de Educación Pública a cargo, si ya hubo traspaso. */
  slep: string | null;
  sourceId: string;
}

export type SchoolDependency =
  | "municipal"
  | "slep"
  | "particular_subvencionado"
  | "particular_pagado"
  | "administracion_delegada";

export type ProcedureCategory =
  | "certificados"
  | "beneficios"
  | "permisos"
  | "social";

export interface Procedure {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category: ProcedureCategory;
  /** Requisitos que debe reunir el vecino. */
  requirements: string[];
  /** Pasos en orden (secuencia real del trámite). */
  steps: string[];
  cost: string;
  duration: string;
  place: string;
  schedule: string;
}

export type PhoneCategory =
  | "emergencia"
  | "municipal"
  | "salud"
  | "apoyo";

export interface UsefulPhone {
  id: string;
  name: string;
  number: string;
  description: string;
  category: PhoneCategory;
  /** Horario de atención, p. ej. "24 horas"; null si la fuente no lo dice. */
  available: string | null;
  /** Fuente de procedencia; obligatoria fuera de la demo. */
  sourceId?: string | null;
}

/* ── Procedencia de datos (piloto multicomuna) ──────────────────────────── */

export type SourceStatus =
  | "verificado"
  | "pendiente"
  | "enlace_caido"
  | "archivado";

/**
 * Fuente de un dato publicado en una comuna real. Todo dato del piloto debe
 * referenciar una fuente; la fuente y la fecha se muestran al ciudadano.
 */
export interface DataSource {
  id: string;
  /** Institución responsable de la información. */
  institution: string;
  /** Nombre de la página o documento consultado. */
  pageName: string;
  /** Qué aporta esta fuente, en lenguaje ciudadano. */
  description: string;
  /** true: se muestra en la portada de la comuna como sitio oficial. */
  featured: boolean;
  url: string;
  /** Fecha de publicación del contenido original, si se conoce. */
  publishedAt: string | null;
  /** Fecha de consulta y verificación (YYYY-MM-DD). */
  verifiedAt: string;
  status: SourceStatus;
  /** Hasta cuándo se considera vigente sin nueva revisión (YYYY-MM-DD). */
  validUntil: string | null;
  /** Observaciones: método de verificación, advertencias, pendientes. */
  notes: string | null;
}

/** Servicio/trámite ciudadano que se resuelve en un sitio oficial externo. */
export interface CitizenService {
  id: string;
  title: string;
  category:
    | "pagos"
    | "tramites"
    | "social"
    | "empleo"
    | "deporte_cultura"
    | "transparencia";
  /** Qué puede hacer la persona (en lenguaje ciudadano). */
  description: string;
  /** Pasos o requisitos mínimos, si se conocen de la fuente. */
  steps: string[];
  institution: string;
  externalUrl: string;
  /** Nombre de ícono del kit cívico. */
  icon: string;
  sourceId: string;
  /** Ficha de cuatro casillas, solo para trámites con página oficial completa. */
  guide?: ServiceGuide;
}

/**
 * Las cuatro casillas de un trámite (para quién, costo, dónde, plazo) más
 * lo que hay que llevar. Todo sale de la fuente del servicio; lo que la
 * fuente no publica va en null y la ficha lo dice.
 */
export interface ServiceGuide {
  forWhom: string;
  cost: string | null;
  where: string;
  deadline: string | null;
  /** Lugar del directorio donde se atiende en persona. */
  placeId: string | null;
  /** Horario de atención presencial, tal como lo publica la fuente. */
  hours: string | null;
  phone: string | null;
  /** Qué llevar o tener a mano. */
  documents: string[];
  /** Advertencias que la fuente destaca (impedimentos, recomendaciones). */
  warnings: string[];
}

/** Situación del hogar que el vecino marca en el orientador. */
export type BenefitSituation =
  | "adulto_mayor"
  | "ninos"
  | "estudiantes"
  | "empleo"
  | "emprendimiento"
  | "vivienda_servicios"
  | "salud"
  | "discapacidad";

/**
 * Orientación sobre un beneficio o programa al que una persona podría
 * postular según su situación.
 *
 * IMPORTANTE: orienta, no decide. Los requisitos y la resolución están
 * siempre en la institución responsable; MiComuna360 no evalúa postulaciones
 * ni pide datos personales.
 */
export interface BenefitOrientation {
  id: string;
  title: string;
  /** Qué es, en lenguaje ciudadano. */
  summary: string;
  institution: string;
  /** Situaciones que hacen relevante esta orientación (`benefitSituations`). */
  triggers: BenefitSituation[];
  /** true: se muestra siempre, sin importar las respuestas. */
  always?: boolean;
  /**
   * «municipal»: lo entrega la municipalidad de la comuna. Los del Estado
   * («nacional») son iguales en todo el país y se escriben una sola vez, en
   * `src/data/national/benefits.ts`.
   */
  scope: "municipal" | "nacional";
  /** Condiciones principales, como las publica la ficha oficial. */
  requirements?: string[];
  /** Dónde y cómo se pide. */
  how?: string | null;
  /**
   * Fechas útiles para el vecino, en orden. Se muestra la primera que no ha
   * pasado; `until` es el último día en que sirve (AAAA-MM-DD).
   */
  notices?: { text: string; until: string }[];
  /** Último día en que la tarjeta tiene sentido; después se oculta sola. */
  hideAfter?: string | null;
  /** Solo en los municipales: a quién llamar y dónde queda. */
  phone?: string | null;
  placeId?: string | null;
  url: string;
  /** Qué buscar cuando el enlace lleva a un catálogo y no a la ficha. */
  searchHint?: string | null;
  /** Nombre de ícono del kit cívico. */
  icon: string;
  sourceId: string;
}

/**
 * Documento financiero publicado por el municipio en Transparencia Activa
 * (balance, estado de resultado, situación presupuestaria, etc.).
 */
export interface FinancialReport {
  id: string;
  /** Año del ejercicio contable al que corresponde el documento. */
  year: number;
  /** Fecha del informe publicado (YYYY-MM-DD). */
  reportDate: string;
  /** Nombre del documento tal como lo publica el municipio. */
  name: string;
  /** Qué muestra el documento, en lenguaje ciudadano. */
  summary: string;
  /** Enlace oficial al documento. */
  url: string;
  sourceId: string;
}

/**
 * Fila del inventario de informes de ejecución presupuestaria publicados en
 * Transparencia Activa. Es un enlace a un documento, NO una cifra.
 */
export interface BudgetDocumentIndexRow {
  id: string;
  /** "municipal" o "salud". */
  area: string;
  year: number;
  monthNumber: number;
  monthName: string;
  /** "ingresos" o "gastos". */
  flowType: string;
  /** Fecha en que el portal publicó el documento; null si no la informa. */
  publicationDate: string | null;
  /** Fecha de corte declarada en el informe (YYYY-MM-DD). */
  reportEndDate: string;
  description: string;
  url: string;
  sourceId: string;
}

/**
 * Fila del informe "Pasivos" publicado por el municipio. Los prefijos 215 y
 * 115 son familias contables distintas y no deben sumarse entre sí.
 */
export interface ReportedLiabilityRow {
  id: string;
  accountCode: string;
  accountPrefix: string;
  /** Denominación tal como fue publicada (se conservan truncados y erratas). */
  accountName: string;
  amountClp: number;
  /** Período del informe, formato AAAA-MM. */
  period: string;
  sourcePage: number;
  sourceId: string;
}

/**
 * Fila del balance de comprobación y saldos (partida doble). Sus columnas no
 * equivalen a presupuesto, gasto ejecutado ni pagos.
 */
export interface AccountingBalanceRow {
  id: string;
  accountCode: string;
  /** Primer dígito del código; no reemplaza una clasificación oficial. */
  accountClass: string;
  accountName: string;
  openingDebitClp: number;
  openingCreditClp: number;
  periodDebitsClp: number;
  periodCreditsClp: number;
  endingDebitClp: number;
  endingCreditClp: number;
  period: string;
  sourcePage: number;
  sourceId: string;
}

/**
 * Una fila del balance presupuestario mensual del municipio, tal como la
 * imprime el informe oficial: acumulada a la fecha de corte y en MILES de
 * pesos (la UI convierte a pesos). Se guarda el saldo impreso para que la
 * transcripción se pueda verificar fila por fila.
 */
export interface BudgetLine {
  id: string;
  /** Presupuesto del área municipal o del área de salud (son distintos). */
  area: "municipal" | "salud";
  flow: "gastos" | "ingresos";
  year: number;
  /** Fecha de corte del informe (YYYY-MM-DD); los montos son acumulados. */
  cutoffDate: string;
  /**
   * Código del clasificador: "215"/"115" para el total, "215-21" para un
   * subtítulo y "115-08-03" para un ítem de detalle.
   */
  code: string;
  level: "total" | "subtitulo" | "item";
  /** Denominación oficial del clasificador presupuestario. */
  officialName: string;
  /** La misma partida en lenguaje ciudadano. */
  label: string;
  /** Presupuesto inicial (aprobado), en miles de pesos. */
  initialK: number;
  /** Presupuesto vigente (con modificaciones), en miles de pesos. */
  currentK: number;
  /**
   * Gastos: lo que mide el informe de la comuna (`BudgetReading.basis`):
   * obligado acumulado o devengado acumulado.
   * Ingresos: devengado acumulado (lo que se tiene derecho a cobrar).
   */
  committedK: number;
  /** Gastos: pagado acumulado. Ingresos: percibido acumulado. */
  paidK: number;
  /** Saldo presupuestario impreso: vigente menos `committedK`. */
  balanceK: number;
  /** Aclaración ciudadana cuando la fila se presta a confusión. */
  note: string | null;
  /**
   * Ítem de gasto que se muestra aparte, en palabras de todos los días: lo que
   * el vecino ve en la calle, o los aportes y ayudas a personas e instituciones.
   */
  highlight?: "calle" | "aportes";
  /** Informe del inventario (`BudgetDocumentIndexRow.id`) de donde sale. */
  documentId: string;
  sourceId: string;
}

/**
 * Cómo se lee el presupuesto de una comuna. Cada municipio publica un informe
 * distinto, y las palabras de la página dependen de lo que ese informe mide.
 */
export interface BudgetReading {
  /**
   * Qué trae el informe en los gastos: lo «comprometido» (obligado: contratos y
   * compras en curso) o lo «devengado» (lo que ya se recibió y hay que pagar).
   */
  basis: "comprometido" | "devengado";
  /** Cómo se obtuvieron y se comprobaron las cifras, un párrafo por elemento. */
  checks: string[];
  /** Cuentas municipales que no están en este presupuesto, y dónde verlas. */
  outside: { text: string; linkLabel: string; url: string } | null;
}

/**
 * Presupuesto inicial de un año, aprobado por el Concejo Municipal (área
 * municipal: no suma las cuentas aparte de salud, educación o cementerio).
 */
export interface ApprovedBudget {
  year: number;
  /** Total aprobado de ingresos y gastos, en miles de pesos. */
  totalK: number;
  /** Documento oficial que trae la cifra. */
  documentName: string;
  documentUrl: string;
  /** Fecha del documento (YYYY-MM-DD); null si no la informa. */
  documentDate: string | null;
  sourceId: string;
}

export type PlaceCategory =
  | "municipal"
  | "salud"
  | "educacion"
  | "deporte"
  | "comunitario"
  | "medioambiente"
  | "seguridad"
  | "transporte";

/** Lugar o servicio útil del directorio comunal. */
export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  description: string;
  /** Dirección; null si ninguna fuente la publica (la ficha lo dice). */
  address: string | null;
  /** Sector; null cuando la comuna aún no define unidades territoriales. */
  sectorId: string | null;
  /** Horario de atención; null si no está verificado (nunca inventar). */
  schedule: string | null;
  phone: string | null;
  /** Nombre de ícono del kit cívico (components/shared/civic-icon). */
  icon: string;
  /**
   * Coordenadas verificadas. Solo se completan con una fuente geográfica
   * confiable: sin ellas, el lugar no aparece en el mapa.
   */
  lat?: number | null;
  lng?: number | null;
  /**
   * Fuente de las coordenadas, que puede ser distinta de la del resto de la
   * ficha (p. ej. la dirección sale de pintana.cl y el punto del geoportal).
   * Obligatoria fuera de la demo cuando hay coordenadas.
   */
  coordsSourceId?: string | null;
  /** Fuente de procedencia (pilotos con datos reales). */
  sourceId?: string | null;
}

export type Weekday =
  | "lunes"
  | "martes"
  | "miercoles"
  | "jueves"
  | "viernes"
  | "sabado"
  | "domingo";

/**
 * Escuela o taller deportivo publicado por la institución a cargo. Las
 * escuelas tienen inscripción por semestre; los talleres se hacen en sedes y
 * canchas de barrio.
 */
export interface SportsProgram {
  id: string;
  /** Nombre legible, sin recinto ni día (p. ej. "Rugby infantil"). */
  name: string;
  /** Disciplina para agrupar y filtrar (p. ej. "Rugby"). */
  discipline: string;
  kind: "escuela" | "taller";
  /** Recinto o sede, cuando la fuente lo nombra. */
  venue: string | null;
  address: string;
  /** Lugar del directorio en la misma dirección, si existe. */
  placeId: string | null;
  days: Weekday[];
  /** Hora de inicio y término, "HH:MM". */
  startTime: string;
  endTime: string;
  sourceId: string;
}

/**
 * Feria libre o persa autorizada: un tramo de calle que funciona ciertos
 * días. Se dibuja como franja sobre la calle y se lista por día.
 */
export interface StreetMarket {
  id: string;
  name: string;
  /** «feria» (feria libre) o «persa» (feria persa o de cachureo). */
  kind: "feria" | "persa";
  days: Weekday[];
  /** También funciona los días festivos. */
  holidays: boolean;
  /** Horario "HH:MM". */
  startTime: string;
  endTime: string;
  /** Puestos autorizados, si la fuente los informa. */
  stalls: number | null;
  /** Tramo de calle, en palabras. */
  location: string;
  note: string | null;
  /** Punto interior para el marcador [lat, lng]. */
  label: [number, number];
  /** Franja ocupada por la feria [lat, lng]. */
  ring: [number, number][];
  sourceId: string;
}

/** Nivel o tipo de enseñanza que imparte un colegio. */
export type SchoolLevel =
  | "parvularia"
  | "basica"
  | "media"
  | "media_tp"
  | "especial"
  | "adultos";

/** Colegio en funcionamiento, según el directorio oficial de MINEDUC. */
export interface School {
  id: string;
  name: string;
  /** Dirección; null si ninguna fuente oficial la trae. */
  address: string | null;
  /** Niveles con estudiantes en el último año informado. */
  levels: SchoolLevel[];
  dependency: SchoolDependency;
  /** «gratuito» o el tramo que informa MINEDUC; null si no lo informa. */
  monthlyFee: string | null;
  /** Especialidades técnico-profesionales que imparte. */
  specialties: string[];
  /** Tiene convenio del Programa de Integración Escolar (PIE). */
  integration: boolean;
  /** Participa en el Programa de Acceso a la Educación Superior (PACE). */
  pace: boolean;
  lat: number;
  lng: number;
  /** Fuente de la dirección y la ubicación. */
  coordsSourceId: string;
  sourceId: string;
}

/** Nivel que atiende un jardín infantil. */
export type NurseryLevel = "sala_cuna" | "medio" | "transicion";

/** Jardín infantil o sala cuna público en funcionamiento. */
export interface Nursery {
  id: string;
  name: string;
  address: string;
  /** Red pública a la que pertenece. */
  network: "junji" | "integra";
  /** Institución que lo administra, si no es la propia red. */
  operator: string | null;
  levels: NurseryLevel[];
  /** Niñas y niños inscritos; null si son menos de 10. */
  children: number | null;
  lat: number;
  lng: number;
  /** Fuente de la dirección y la ubicación. */
  coordsSourceId: string;
  sourceId: string;
}

/** Recorrido de micro y su destino. */
export interface BusLine {
  route: string;
  to: string;
  /** Pasa solo de lunes a viernes. */
  weekdaysOnly?: true;
  /** Pasa de lunes a sábado. */
  notSundays?: true;
}

export interface BusStop {
  /** Código del letrero del paradero («PG123»). */
  code: string;
  name: string;
  lat: number;
  lng: number;
  /** Posiciones en la lista de recorridos. */
  lines: number[];
}

/** Paraderos de la comuna y los recorridos que se detienen en cada uno. */
export interface BusNetwork {
  sourceId: string;
  lines: BusLine[];
  stops: BusStop[];
}

/** Dónde se carga la tarjeta bip!. */
export type BipKind = "metro" | "centro" | "supermercado" | "punto";

export interface BipPoint {
  id: string;
  kind: BipKind;
  /** Nombre del tipo de lugar o de la cadena; nunca el de un almacén, que
      suele ser el de su dueño. */
  name: string;
  address: string;
  /** Horario, si Metro lo publica. */
  hours: string | null;
  lat: number;
  lng: number;
}

/** Lugares donde cargar la tarjeta bip!, según Metro de Santiago. */
export interface BipNetwork {
  sourceId: string;
  points: BipPoint[];
}

/** Plaza, parque u otra área verde. */
export interface GreenArea {
  id: string;
  name: string;
  /** Superficie dibujada en la capa de origen, en metros cuadrados. */
  areaM2: number;
  /** Partes separadas que comparten el nombre. */
  parts: number;
  /** Punto interior para el marcador [lat, lng]. */
  label: [number, number];
  /** Contornos exteriores [lat, lng]. */
  rings: [number, number][][];
  sourceId: string;
}

export type ShopKind =
  | "supermercado"
  | "farmacia"
  | "banco"
  | "bencinera"
  | "revision"
  | "servicio";

/** Local comercial o de servicios, con la fuente que lo registra. */
export interface Shop {
  id: string;
  kind: ShopKind;
  name: string;
  address: string | null;
  note: string | null;
  phone?: string;
  lat: number;
  lng: number;
  sourceId: string;
}

/** Tipos de patente municipal, como los separa la capa oficial. */
export interface LicenceCount {
  comercial: number;
  /** Microempresa familiar: funciona en la casa de quien la trabaja. */
  microempresa: number;
  alcoholes: number;
  industrial: number;
}

/** Patentes municipales agrupadas por rubro y por sector, sin titulares. */
export interface CommerceProfile {
  sourceId: string;
  licences: LicenceCount;
  rubros: {
    id: string;
    name: string;
    comercial: number;
    microempresa: number;
  }[];
  sectors: ({ sectorId: string } & LicenceCount)[];
  /** Patentes que la capa no asigna a un sector. */
  withoutSector: number;
}

/** Etapa en que se pobló un barrio (año de inicio) o sin fecha en el plano. */
export type SettlementStageId = "1946" | "1962" | "1979" | "1990" | "reciente";

/** Población o villa, con el trazo de sus calles. */
export interface StreetBlock {
  name: string;
  sector: string;
  stage: SettlementStageId;
  /** Tema de los nombres de sus calles (id de `StreetTheme`). */
  theme: string | null;
  /** Viviendas que registra hoy la capa oficial. */
  homes: number;
  /** Trazo SVG de sus calles. */
  path: string;
}

export interface StreetTheme {
  id: string;
  name: string;
  description: string;
  /** Poblaciones del tema (posición en `blocks`) con calles de ejemplo. */
  examples: { block: number; streets: string[] }[];
}

export interface NamedStreet {
  name: string;
  /** Nombres anteriores que registra la capa oficial. */
  former?: string[];
  /** Poblaciones por las que pasa (posición en `blocks`). */
  blocks: number[];
  path: string;
}

/** La comuna dibujada con sus calles, en unidades de 5 metros. */
export interface StreetMap {
  sourceId: string;
  width: number;
  height: number;
  /** Límite comunal. */
  outline: string;
  /** Ejes principales y calles fuera de las poblaciones. */
  base: string;
  blocks: StreetBlock[];
  themes: StreetTheme[];
  streets: NamedStreet[];
}

/** Hito de la historia de la comuna, con sus fuentes. */
export interface HistoryMilestone {
  id: string;
  /** Año o período, como se muestra: «1937», «1945 a 1955». */
  when: string;
  title: string;
  text: string;
  /** Diferencia entre fuentes o límite del dato. */
  note: string | null;
  sourceIds: string[];
}

export interface SettlementStage {
  id: SettlementStageId;
  /** Período del plano: «1946 a 1961». */
  years: string;
  title: string;
  text: string;
}

/** Calle cuyo nombre anterior registra la capa oficial. */
export interface RenamedStreet {
  name: string;
  former: string;
  /** Qué se sabe del cambio; null si la fuente solo registra el nombre. */
  note: string | null;
}

export interface CommuneHistory {
  /** Fuente de las etapas de poblamiento. */
  stagesSourceId: string;
  stages: SettlementStage[];
  milestones: HistoryMilestone[];
  /** Población según cada censo. */
  census: { year: number; population: number; sourceId: string }[];
  /** Calles que cambiaron de nombre, elegidas de `StreetMap.streets`. */
  renamed: RenamedStreet[];
}

/** Comparación oficial de un resultado Simce: ¿la diferencia es significativa? */
export type SimceComparison = "mayor" | "similar" | "menor";

/** 4° básico, 8° básico o 2° medio. */
export type SimceGrade = "4b" | "8b" | "2m";

export interface SimceResult {
  /** Puntaje promedio del último año. */
  score: number;
  /** Estudiantes que rindieron. */
  students: number;
  /** Frente a colegios del mismo grupo socioeconómico; null si no se informa. */
  vsGroup: SimceComparison | null;
  /** Frente a la evaluación anterior del mismo colegio. */
  vsPrevious: SimceComparison | null;
  history: { year: number; score: number }[];
}

/** Estudiantes y resultados oficiales de un colegio (mismo id que `School`). */
export interface SchoolResults {
  schoolId: string;
  /** Matrícula del último año y del anterior. */
  students: number;
  studentsPrevious: number | null;
  /** Docentes de aula. */
  teachers: number | null;
  /** Estudiantes prioritarios (subvención escolar preferencial). */
  priorityPct: number | null;
  /** Grupo socioeconómico de la Agencia: 1 bajo a 5 alto. */
  socioeconomicGroup: number | null;
  approvalPct: number | null;
  dropoutPct: number | null;
  attendancePct: number | null;
  /** Reconocido por excelencia académica (SNED) en el período vigente. */
  excellence: boolean;
  simce: {
    grade: SimceGrade;
    reading: SimceResult | null;
    math: SimceResult | null;
  }[];
  /** Indicadores de desarrollo personal y social, de 0 a 100. */
  wellbeing: {
    grade: SimceGrade;
    selfEsteem: number | null;
    climate: number | null;
    participation: number | null;
    habits: number | null;
  }[];
}

/**
 * Qué pasó con quienes egresaron de un colegio, por tipo de enseñanza. Suma
 * varias generaciones, porque una sola varía demasiado.
 */
export interface GraduateOutcome {
  /** Mismo id que `School`. */
  schoolId: string;
  program: "media" | "media_tp";
  graduates: number;
  /** Se matricularon en la educación superior al año siguiente. */
  enteredPct: number;
  /** De todos los egresados, cuántos entraron a una universidad. */
  universityPct: number;
  /** Colegios de la región con igual enseñanza y grupo socioeconómico. */
  similarPct: number;
  vsSimilar: SimceComparison;
  /** Egresados técnicos que obtuvieron su título al año siguiente. */
  titled: {
    graduates: number;
    pct: number;
    similarPct: number;
    vsSimilar: SimceComparison;
  } | null;
}

/**
 * PAES de los últimos egresados de un colegio, frente a colegios similares.
 * Solo si la rindieron 10 o más.
 */
export interface SchoolPaes {
  schoolId: string;
  /** De todos los egresados, cuántos rindieron las dos pruebas obligatorias. */
  tookPct: number;
  similarTookPct: number;
  vsSimilarTook: SimceComparison;
  /** Promedio de Competencia Lectora y Matemática 1. */
  average: number;
  similarAverage: number;
  vsSimilarAverage: SimceComparison;
}

interface CommuneAndRegion {
  commune: number;
  region: number;
}

interface CohortTotals {
  graduates: number;
  entered: number;
  university: number;
}

/** Qué pasa después de 4° medio: la comuna, la región y cada colegio. */
export interface GraduateOutcomes {
  /** Año de egreso de la última generación. */
  cohort: number;
  /** Primera y última generación que se suman por colegio. */
  pooledCohorts: [number, number];
  /** Lo mismo para el título técnico, que se conoce un año después. */
  titledCohorts: [number, number];
  commune: CohortTotals;
  region: CohortTotals;
  /** % que entró a la educación superior al año siguiente, por generación. */
  trend: ({ cohort: number } & CommuneAndRegion)[];
  byProgram: Record<"media" | "media_tp", CommuneAndRegion>;
  adults: CommuneAndRegion;
  /** Proceso de admisión que rindió la última generación. */
  paesYear: number;
  /** Quienes rindieron lectura y matemática, y su promedio. */
  paes: Record<"commune" | "region" | "country", { students: number; average: number }>;
  tookPaes: CommuneAndRegion;
  /** Cumplieron para postular a las universidades de la admisión central. */
  eligible: CommuneAndRegion;
  /** De quienes entraron, siguen matriculados un año después. */
  stayed: CommuneAndRegion;
  tuitionFree: CommuneAndRegion;
  titled: CommuneAndRegion;
  /** Áreas más elegidas, de mayor a menor. */
  areas: ({ name: string } & CommuneAndRegion)[];
  sourceIds: Record<
    "graduates" | "enrollment" | "paes" | "titled" | "aid" | "method",
    string
  >;
  /** Uno por colegio y tipo de enseñanza, desde 30 egresados. */
  schools: GraduateOutcome[];
  schoolPaes: SchoolPaes[];
}

/** Proceso de admisión a la educación superior que viene. */
export interface AdmissionProcess {
  year: number;
  /** Qué se pide para postular a las universidades de la admisión central. */
  requirement: string;
  requirementSourceId: string;
  dates: AdmissionDate[];
}

/** Hito del proceso de admisión a la educación superior. */
export interface AdmissionDate {
  id: string;
  /** Primer y último día (iguales si dura uno). */
  start: string;
  end: string;
  title: string;
  /** Hora de Chile continental u otra precisión de la fuente. */
  detail: string | null;
  sourceId: string;
}

/** Promedios de la comuna y la región para leer los resultados. */
export interface SchoolReference {
  simceYear: number;
  simce: {
    grade: SimceGrade;
    subject: "reading" | "math";
    commune: number;
    region: number;
    history: { year: number; score: number }[];
  }[];
  simceSourceId: string;
  /** Matrícula, rendimiento, docentes, prioritarios y SNED. */
  sourceId: string;
}

/** Enseñanza que recibe por separado una Categoría de Desempeño. */
export type SchoolStage = "basica" | "media";

/** Categoría de Desempeño de la Agencia de Calidad de la Educación. */
export type PerformanceCategory =
  | "alto"
  | "medio"
  | "medio_bajo"
  | "insuficiente";

export interface SchoolPerformance {
  /** Mismo id que `School`. */
  schoolId: string;
  stage: SchoolStage;
  category: PerformanceCategory;
  /** Entregas anteriores; null si ese año quedó sin categoría. */
  history: { year: number; category: PerformanceCategory | null }[];
}

/** Cómo evalúa la Agencia de Calidad a los colegios de la comuna. */
export interface PerformanceCategories {
  year: number;
  /** Entrega anterior, con la que se compara el cambio. */
  previousYear: number;
  /** Último año de resultados que considera. */
  resultsUntil: number;
  /** En el país: establecimientos y % que subió, se mantuvo o bajó. */
  country: Record<
    SchoolStage,
    { schools: number; up: number; same: number; down: number }
  >;
  /** Uno por colegio y enseñanza; no están los que quedaron sin categoría. */
  schools: SchoolPerformance[];
  sourceIds: Record<"schools" | "country", string>;
}

export type SchoolShift = "manana" | "tarde" | "completa" | "vespertina";

/** Un curso de un colegio: su matrícula y su última admisión publicada. */
export interface SchoolCourse {
  /** −1 prekínder, 0 kínder, 1 a 8 básico y 9 a 12 para 1° a 4° medio. */
  grade: number;
  /** Cursos paralelos y estudiantes al 30 de abril. */
  classes: number;
  students: number;
  shifts: SchoolShift[];
  /** Cupos del período principal y estudiantes que postularon. */
  places: number;
  applicants: number;
  /** Lo pusieron en primer lugar y, de ellos, cuántos entraron. */
  firstChoice: number;
  firstAdmitted: number;
  /** Cupos abiertos después de los resultados (período complementario). */
  placesLeft: number;
  /** «Anótate en la Lista»: quienes pidieron cupo y quienes lo tomaron. */
  listRequests: number;
  listAdmitted: number;
}

/** Cursos, cupos y vida de un colegio (mismo id que `School`). */
export interface SchoolProfile {
  schoolId: string;
  shifts: SchoolShift[];
  /** Sitio del colegio o de su fundación, si abre y es suyo. */
  website: string | null;
  /** Vacío en escuelas de adultos o especiales sin cursos regulares. */
  courses: SchoolCourse[];
  /** Lo que declara en la vitrina de admisión; null si no tiene ficha. */
  declared: {
    gender: "mixto" | "hombres" | "mujeres";
    religion: string;
    sports: string[];
    workshops: string[];
    languages: string[];
    supports: string[];
    facilities: string[];
  } | null;
}

export interface SchoolProfiles {
  /** Año escolar de los cupos y de la matrícula. */
  year: number;
  /** Año del registro «Anótate en la Lista». */
  listYear: number;
  schools: SchoolProfile[];
  sourceIds: Record<"places" | "waitingList" | "courses" | "declared", string>;
}

/** Cómo conseguir un cupo hoy, según el sistema oficial de admisión. */
export interface EnrollmentGuide {
  /** Año escolar al que se postula. */
  year: number;
  name: string;
  /** Desde cuándo está abierta en la región. */
  opensOn: string;
  url: string;
  /** Buscador oficial de los cupos del día. */
  vacanciesUrl: string;
  steps: { title: string; detail: string }[];
  phones: { label: string; phone: string }[];
  phoneHours: string;
  sourceId: string;
}

/** Dónde hicieron su práctica los titulados técnicos. */
interface PracticeSummary {
  /** Titulados con la práctica aprobada. */
  titled: number;
  /** Empresas e instituciones distintas que los recibieron. */
  organizations: number;
  /** La hicieron en el propio colegio o en quien lo administra. */
  ownSchool: number;
  /** Las que recibieron a más, de mayor a menor. */
  top: { name: string; students: number }[];
}

export interface TechnicalSchool extends PracticeSummary {
  /** Mismo id que `School`. */
  schoolId: string;
  /** Cursos que alternan el colegio y la empresa. */
  dual: { specialty: string; grade: number; students: number }[];
  /** Acuerdos para seguir estudiando con ramos ya reconocidos. */
  agreements: { institution: string; specialties: string[]; sourceId: string }[];
}

/** Vínculos de los colegios técnicos con empresas y educación superior. */
export interface TechnicalLinks {
  titledYears: [number, number];
  dualYear: number;
  agreementsYear: number;
  commune: PracticeSummary;
  schools: TechnicalSchool[];
  sourceIds: Record<"practices" | "dual", string>;
}

/** Lo que un colegio, su fundación o un servicio cuenta de sus vínculos. */
export interface TechnicalNote {
  schoolId: string;
  text: string;
  /** Fecha como se muestra («mayo de 2025»); null si la página no la trae. */
  when: string | null;
  sourceId: string;
}

export type RiskLevel = "bajo" | "medio" | "alto";

/** Señal de riesgo financiero: un número más alto es más exposición. */
export interface BalanceSignal {
  id: "dependencia" | "ritmo" | "salud" | "resultado" | "rigidez" | "recaudacion";
  value: number;
  regionalMedian: number;
  /** Bajo este valor está el cuarto de comunas menos expuesto. */
  lowCut: number;
  /** Desde este valor está el cuarto de comunas más expuesto. */
  highCut: number;
  /** Comunas con dato. */
  communes: number;
  level: RiskLevel;
}

interface PerPerson {
  commune: number;
  region: number;
  median: number;
}

/** Balance de la comuna: finanzas, economía local y señales de riesgo. */
export interface CommuneBalance {
  year: number;
  /** Lectura general; intermedia si depende de una sola señal. */
  overall: RiskLevel | "medio_alto" | "medio_bajo";
  signals: BalanceSignal[];
  /** Montos en miles de pesos de cada año. */
  accounts: {
    year: number;
    incomeK: number;
    spendingK: number;
    /** Lo que el municipio recauda por su cuenta, sin el Fondo Común. */
    ownIncomeK: number;
    /** Lo que recibió del Fondo Común Municipal. */
    commonFundK: number;
    healthK: number;
    /** Población estimada de ese año (proyección del INE que usa SINIM). */
    population: number;
  }[];
  /** Personas que contó el último censo. */
  census: { year: number; population: number };
  communesInDeficit: number;
  communes: number;
  /** Pesos por habitante: comuna, promedio simple y mediana de comunas. */
  ownIncome: PerPerson & {
    parts: {
      id: "contribuciones" | "patentes" | "permisos" | "aseo" | "otros";
      commune: number;
      region: number;
    }[];
  };
  commonFund: PerPerson;
  totalIncome: PerPerson;
  economy: {
    year: number;
    companies: number;
    employees: number;
    companiesPer1000: { commune: number; median: number };
    employeesPer1000: { commune: number; median: number };
  };
  commuting: { year: number; workers: number; jobs: number; outsidePct: number }[];
  destinations: { name: string; people: number }[];
  /** Ocupación informal: solo existe dato regional. */
  informality: { region: number; period: string };
  /** Viviendas del país que no pagan contribuciones. */
  exemptHomesPct: number;
  sourceIds: {
    finances: string;
    economy: string;
    commuting: string;
    informality: string;
    property: string;
  };
}

/**
 * Referencia regional del comparador de finanzas: ingresos municipales por
 * habitante de la comuna del medio de la región, en pesos de cada año.
 */
export interface RegionalFinances {
  region: string;
  communes: number;
  /** Con la proyección del INE de ese año y con las personas del censo. */
  incomePerPerson: { year: number; projection: number; census: number }[];
}

/** Acceso directo del mapa a un lugar muy buscado, con una palabra corta. */
export interface KeyPlace {
  placeId: string;
  /** Lo que el vecino va a hacer o busca: «Licencias», «Urgencia 24 h». */
  label: string;
}

/**
 * Foto real publicada en el sitio, con su crédito. Solo fotos propias, con
 * licencia libre o con permiso escrito (docs/imagenes.md).
 */
export interface Photo {
  id: string;
  /** Ruta dentro de /public, p. ej. "/images/la-pintana/polideportivo.webp". */
  src: string;
  width: number;
  height: number;
  /** Qué se ve, en una frase (texto alternativo). */
  alt: string;
  /** Rótulo corto visible sobre la foto (p. ej. el nombre del lugar). */
  caption?: string | null;
  author: string;
  /** Licencia corta, p. ej. "CC BY 4.0". */
  license: string;
  licenseUrl: string;
  /** Página de origen de la imagen. */
  sourceUrl: string;
  /** Fecha en que se descargó (YYYY-MM-DD). */
  retrievedAt: string;
  /** Lugar del directorio que muestra, si corresponde. */
  placeId: string | null;
}

export type OrganizationType =
  | "junta_vecinos"
  | "club_deportivo"
  | "comite_vivienda"
  | "fundacion"
  | "cultural"
  | "adulto_mayor"
  | "medioambiente";

/** Organización comunitaria del territorio. */
export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  sectorId: string;
  description: string;
  /** Cuándo/dónde se reúnen o actividad principal. */
  meetingInfo: string;
  /** Contacto institucional demo (nunca datos personales). */
  contact: string | null;
  icon: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  createdAt: string;
}
