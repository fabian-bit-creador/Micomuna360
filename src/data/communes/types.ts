import type {
  AccountingBalanceRow,
  AdmissionProcess,
  BipNetwork,
  BusNetwork,
  CommerceProfile,
  CommuneHistory,
  GraduateOutcomes,
  GreenArea,
  Nursery,
  Shop,
  StreetMap,
  ApprovedBudget,
  BudgetDocumentIndexRow,
  BenefitOrientation,
  BudgetLine,
  BudgetReading,
  Category,
  ContextIndicator,
  EnrollmentByDependency,
  EnrollmentGuide,
  FinancialReport,
  ReportedLiabilityRow,
  CitizenRequest,
  CitizenService,
  CommunalEvent,
  DataSource,
  Indicator,
  Location,
  NewsArticle,
  Organization,
  PerformanceCategories,
  Photo,
  Place,
  Procedure,
  Profile,
  SportsProgram,
  KeyPlace,
  CommuneBalance,
  School,
  SchoolProfiles,
  SchoolReference,
  SchoolResults,
  StreetMarket,
  TechnicalLinks,
  TechnicalNote,
  UsefulPhone,
} from "@/types";

/** Límite comunal oficial, como anillo de puntos [lat, lng]. */
export interface CommuneBoundary {
  coordinates: [number, number][];
  sourceId: string;
}

/** Área de una división territorial (sector o unidad vecinal). */
export interface TerritoryArea {
  id: string;
  /** Nombre para mostrar: «Centro», «Unidad vecinal 7». */
  name: string;
  /** Rótulo corto en el mapa (unidades vecinales: «UV 7»). */
  shortName?: string;
  /** Centro de salud que le corresponde, cuando la red local atiende así. */
  healthPlaceId?: string;
  /** Punto interior donde va el rótulo [lat, lng]. */
  label: [number, number];
  /** Anillo exterior [lat, lng]. */
  ring: [number, number][];
}

/** Divisiones territoriales oficiales, para ubicarse en el mapa. */
export interface CommuneTerritory {
  sourceId: string;
  /** Vacío cuando la municipalidad no publica sectores. */
  sectors: TerritoryArea[];
  /** Fuente de los sectores, si es distinta de la de las unidades vecinales. */
  sectorsSourceId?: string;
  /** Los sectores dejan zonas sin cubrir (una base aérea, un parque). */
  gaps?: boolean;
  /** No siempre cubren toda la comuna: puede haber zonas sin unidad. */
  neighborhoodUnits: TerritoryArea[];
}

/**
 * Sector de una dirección que no está en el directorio (p. ej. un taller
 * deportivo en una sede de barrio), ubicada con su fuente.
 */
export interface AddressSector {
  address: string;
  sectorId: string;
  /** «numero»: la dirección exacta; «calle»: la calle entera en un sector. */
  method: "numero" | "calle";
  sourceId: string;
}

/** Horario general de atención de la municipalidad, con su fuente. */
export interface OfficeHours {
  /** «lunes a jueves de 8:30 a 14:00…», sin punto final. */
  text: string;
  sourceId: string;
}

/** Dataset completo de una comuna. Los repositorios leen de aquí. */
export interface CommuneData {
  categories: Category[];
  locations: Location[];
  profiles: Profile[];
  requests: CitizenRequest[];
  news: NewsArticle[];
  events: CommunalEvent[];
  indicators: Indicator[];
  procedures: Procedure[];
  phones: UsefulPhone[];
  /** Horario general de la municipalidad; null si ninguna fuente lo publica. */
  officeHours: OfficeHours | null;
  places: Place[];
  organizations: Organization[];
  /** Servicios ciudadanos con enlace oficial (pilotos). */
  services: CitizenService[];
  /** Registro de fuentes de la comuna (pilotos). */
  sources: DataSource[];
  /** Ejecución del presupuesto municipal, cuenta por cuenta. */
  budget: BudgetLine[];
  /** Cómo se lee ese presupuesto; null si la comuna no lo publica aquí. */
  budgetReading: BudgetReading | null;
  /** Presupuesto inicial de cada año, para compararlo entre comunas. */
  approvedBudgets: ApprovedBudget[];
  /** Estados financieros publicados en Transparencia Activa (pilotos). */
  financialReports: FinancialReport[];
  /** Inventario de informes de ejecución presupuestaria (enlaces, no cifras). */
  budgetDocumentIndex: BudgetDocumentIndexRow[];
  /** Filas del informe "Pasivos" publicado. */
  reportedLiabilities: ReportedLiabilityRow[];
  /** Balance de comprobación y saldos (vista técnica). */
  accountingBalance: AccountingBalanceRow[];
  /** Orientaciones de beneficios para el orientador ciudadano. */
  benefits: BenefitOrientation[];
  /** Límite comunal oficial para el mapa; null si no está verificado. */
  boundary: CommuneBoundary | null;
  /** Sectores y unidades vecinales; null si no están verificados. */
  territory: CommuneTerritory | null;
  /** Indicadores con contexto (pilotos con datos reales). */
  contextIndicators: ContextIndicator[];
  /** Matrícula escolar por dependencia (pilotos con datos reales). */
  enrollment: EnrollmentByDependency[];
  /** Escuelas y talleres deportivos. */
  sportsPrograms: SportsProgram[];
  /** Sector de las direcciones de talleres que no están en el directorio. */
  addressSectors: AddressSector[];
  /** Ferias libres y persas autorizadas, con su tramo de calle. */
  streetMarkets: StreetMarket[];
  /** Colegios en funcionamiento, para el mapa. */
  schools: School[];
  /** Estudiantes y resultados de cada colegio (mismos ids que `schools`). */
  schoolResults: SchoolResults[];
  /** Promedios de la comuna y la región; null si no hay resultados. */
  schoolReference: SchoolReference | null;
  /** Qué pasa después de 4° medio; null si no hay datos. */
  graduateOutcomes: GraduateOutcomes | null;
  /** Fechas de la admisión a la educación superior, en orden. */
  admission: AdmissionProcess | null;
  /** Categoría de Desempeño de cada colegio; null si no hay datos. */
  performance: PerformanceCategories | null;
  /** Cursos, cupos y vida de cada colegio; null si no hay datos. */
  schoolProfiles: SchoolProfiles | null;
  /** Cómo pedir un cupo hoy; null si no hay datos. */
  enrollmentGuide: EnrollmentGuide | null;
  /** Prácticas y convenios de los colegios técnicos; null si no hay datos. */
  technicalLinks: TechnicalLinks | null;
  /** Lo que publican colegios y fundaciones sobre sus vínculos. */
  technicalNotes: TechnicalNote[];
  /** Jardines infantiles y salas cuna públicos. */
  nurseries: Nursery[];
  /** Paraderos y recorridos de micros; null si no hay datos. */
  busNetwork: BusNetwork | null;
  /** Dónde cargar la tarjeta bip!; null si no hay datos. */
  bipNetwork: BipNetwork | null;
  /** Plazas, parques y otras áreas verdes, de mayor a menor. */
  greenAreas: GreenArea[];
  /** Supermercados, farmacias, bancos, bencineras y otros locales. */
  shops: Shop[];
  /** Patentes municipales por rubro y sector; null si no hay datos. */
  commerce: CommerceProfile | null;
  /** Hitos, etapas y censos de la comuna; null si no hay fuentes. */
  history: CommuneHistory | null;
  /** La comuna dibujada con sus calles; null si no hay datos. */
  streetMap: StreetMap | null;
  /** Finanzas, economía local y señales de riesgo; null si no hay datos. */
  communeBalance: CommuneBalance | null;
  /** Accesos directos del mapa, en el orden en que se muestran. */
  keyPlaces: KeyPlace[];
  /** Fotos reales con crédito (lugares y portadas de sección). */
  photos: Photo[];
  /**
   * Fuentes que una sección enlaza sin que salgan de sus filas de datos
   * (p. ej. el formulario de solicitud o la página de inscripción). Así las
   * páginas compartidas no nombran ids de una comuna.
   */
  sectionSources: SectionSources;
  /** Foto que encabeza una sección (id de `photos`), si la hay. */
  sectionPhotos: SectionPhotos;
}

export interface SectionPhotos {
  /** Portada de la comuna. */
  home?: string;
  /** Página de deportes. */
  sports?: string;
}

export interface SectionSources {
  /** Organismo que resuelve reclamos de transparencia. */
  transparencyAuthority?: string;
  /** Formulario para pedir información al municipio. */
  transparencyRequest?: string;
  /** Inscripción a escuelas deportivas. */
  sportsEnrollment?: string;
}
