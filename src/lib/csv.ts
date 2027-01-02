import type { DataSource } from "@/types";

/*
 * Archivos CSV de datos abiertos. Van con punto y coma y BOM: así Excel en
 * español los abre en columnas y con tildes.
 */
export type CsvValue = string | number | null | undefined;

const cell = (value: CsvValue) => {
  const text = value === null || value === undefined ? "" : String(value);
  return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function csv(rows: CsvValue[][]): string {
  return (
    "\uFEFF" + rows.map((r) => r.map(cell).join(";")).join("\r\n") + "\r\n"
  );
}

/** Respuesta que descarga el archivo con ese nombre. */
export function csvResponse(name: string, rows: CsvValue[][]): Response {
  return new Response(csv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
    },
  });
}

/** De dónde salió cada fila: fuente, enlace y fecha de verificación. */
export const originColumns = ["fuente", "fuente_url", "verificado"];

export const origin = (source: DataSource | null | undefined): CsvValue[] => [
  source ? `${source.institution} — ${source.pageName}` : null,
  source?.url,
  source?.verifiedAt,
];
