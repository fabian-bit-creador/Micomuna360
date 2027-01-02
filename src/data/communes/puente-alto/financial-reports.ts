import type { FinancialReport } from "@/types";

/**
 * Documentos de las cuentas municipales que publica la Municipalidad de Puente
 * Alto en su Transparencia Activa. Los resúmenes dicen qué trae cada uno; las
 * cifras no se copian: se enlaza el original.
 */
export const financialReports: FinancialReport[] = [
  {
    id: "pa-fin-2026-presupuesto",
    year: 2026,
    reportDate: "2025-12-18",
    name: "Presupuesto 2026 aprobado por el Concejo",
    summary:
      "El decreto con todo lo que se esperaba recibir y gastar en el año, cuenta por cuenta.",
    url: "https://transparencia.mpuentealto.cl/doctos/1770907844.pdf",
    sourceId: "pa-transparencia",
  },
  {
    id: "pa-fin-2026-pasivos-septiembre",
    year: 2026,
    reportDate: "2026-10-08",
    name: "Pasivos al 30 de septiembre de 2026",
    summary:
      "Lo que el municipio tenía por pagar ese día: servicios, compras, obras y retenciones.",
    url: "https://transparencia.mpuentealto.cl/doctos/1791906505.pdf",
    sourceId: "pa-transparencia",
  },
  {
    id: "pa-fin-2025-estados-financieros",
    year: 2025,
    reportDate: "2026-03-30",
    name: "Estados financieros 2025",
    summary:
      "Un solo documento de 81 páginas: lo que tiene y lo que debe el municipio, el resultado del año, el movimiento del dinero y las notas que los explican.",
    url: "https://transparencia.mpuentealto.cl/doctos/1776281377.pdf",
    sourceId: "pa-transparencia",
  },
];
