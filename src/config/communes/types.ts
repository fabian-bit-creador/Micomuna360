/**
 * Configuración multicomuna de MiComuna360.
 *
 * Cada comuna es una configuración + un dataset (src/data/communes/<id>).
 * Las páginas y componentes son compartidos: nunca se duplica la aplicación.
 */

export type CommuneStatus = "demo" | "piloto" | "activa";

/**
 * Estado editorial. «borrador»: se revisa en la vista previa y no existe en
 * producción. «publicada»: aprobada para el público. Dónde se ve un borrador
 * lo decide `src/config/visibility.ts`.
 */
export type EditorialState = "borrador" | "publicada";

/** Funcionalidades activas por comuna (las páginas se ocultan si están off). */
export interface CommuneFeatures {
  /** Noticias y anuncios. */
  news: boolean;
  /** Agenda de actividades. */
  events: boolean;
  /** Guías de trámites. */
  procedures: boolean;
  /** Teléfonos útiles. */
  phones: boolean;
  /** Indicadores comunales. */
  dataPage: boolean;
  /** Colegios con sus estudiantes y resultados oficiales. */
  schools: boolean;
  /** Balance de la comuna: finanzas y señales de riesgo. */
  balance: boolean;
  /** Principales comercios y patentes por rubro. */
  commerce: boolean;
  /** Historia de la comuna y el dibujo de sus calles. */
  history: boolean;
  /** Hub comunidad (organizaciones, buenas noticias). */
  community: boolean;
  /** Directorio territorial de lugares. */
  directory: boolean;
  /** Hub de servicios con enlaces oficiales. */
  services: boolean;
  /** Buscador ciudadano. */
  search: boolean;
  /** Transparencia ciudadana y presupuesto abierto. */
  transparency: boolean;
  /** Orientador de beneficios ("¿a qué puedo postular?"). */
  benefits: boolean;
  /** Escuelas y talleres deportivos. */
  sports: boolean;
  /** Página de reportes (demo/explicativa). */
  reports: boolean;
  /** Plano ilustrado demo en la home. */
  demoMap: boolean;
  /** Mapa real Leaflet (etapa 3 del piloto). */
  realMap: boolean;
}

export interface CommuneConfig {
  /** Identificador y segmento de URL, p. ej. "los-aromos". */
  id: string;
  name: string;
  region: string;
  /**
   * Código Único Territorial (CUT) de la comuna, con el que se buscan sus
   * datos en las bases nacionales. Ausente en la comuna de ejemplo.
   */
  code?: string;
  status: CommuneStatus;
  editorial: EditorialState;
  /** true = todos los datos son ficticios y la UI debe señalarlo. */
  isDemo: boolean;
  /** Lema corto de la comuna dentro de la plataforma. */
  tagline: string;
  /** Centro y zoom del mapa. */
  center: { lat: number; lng: number };
  zoom: number;
  /**
   * Rectángulo que contiene el límite comunal oficial. Toda coordenada
   * publicada debe caer dentro: un punto fuera es un error de datos.
   */
  bounds?: { south: number; west: number; north: number; east: number };
  /** Última actualización general del dataset (YYYY-MM-DD). */
  updatedAt: string;
  features: CommuneFeatures;
}
