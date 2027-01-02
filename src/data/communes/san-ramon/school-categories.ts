import type { PerformanceCategories } from "@/types";

/**
 * Categoría de Desempeño de cada colegio.
 * Archivo generado por docs/fuentes/generadores/categorias.py: no se edita a
 * mano.
 */
export const schoolCategories: PerformanceCategories = {
  year: 2026,
  previousYear: 2019,
  resultsUntil: 2025,
  // Del país, sobre los colegios con categoría en 2019 y 2026 (Agencia, 9-12-2026).
  country: {
    basica: { schools: 4890, up: 25.1, same: 54.3, down: 20.6 },
    media: { schools: 2750, up: 16, same: 64.2, down: 19.8 },
  },
  schools: [
    {schoolId: "sr-col-9584", stage: "media", category: "medio", history: [{year: 2017, category: "medio"}, {year: 2018, category: "medio"}, {year: 2019, category: "medio"}]},
    {schoolId: "sr-col-9586", stage: "basica", category: "medio", history: [{year: 2016, category: "medio_bajo"}, {year: 2017, category: "medio_bajo"}, {year: 2018, category: "medio_bajo"}, {year: 2019, category: "medio_bajo"}]},
    {schoolId: "sr-col-9592", stage: "basica", category: "medio_bajo", history: [{year: 2016, category: "medio_bajo"}, {year: 2017, category: "medio_bajo"}, {year: 2018, category: "medio_bajo"}, {year: 2019, category: "medio_bajo"}]},
    {schoolId: "sr-col-9593", stage: "basica", category: "medio_bajo", history: [{year: 2016, category: "medio"}, {year: 2017, category: "medio"}, {year: 2018, category: "medio"}, {year: 2019, category: "medio"}]},
    {schoolId: "sr-col-9599", stage: "basica", category: "alto", history: [{year: 2016, category: "medio_bajo"}, {year: 2017, category: "medio_bajo"}, {year: 2018, category: "medio"}, {year: 2019, category: "medio"}]},
    {schoolId: "sr-col-9599", stage: "media", category: "medio_bajo", history: [{year: 2017, category: "insuficiente"}, {year: 2018, category: "medio_bajo"}, {year: 2019, category: "medio_bajo"}]},
    {schoolId: "sr-col-9600", stage: "basica", category: "alto", history: [{year: 2016, category: "insuficiente"}, {year: 2017, category: "insuficiente"}, {year: 2018, category: "insuficiente"}, {year: 2019, category: "insuficiente"}]},
    {schoolId: "sr-col-9601", stage: "media", category: "medio_bajo", history: [{year: 2017, category: "insuficiente"}, {year: 2018, category: "insuficiente"}, {year: 2019, category: "insuficiente"}]},
    {schoolId: "sr-col-9608", stage: "media", category: "medio_bajo", history: [{year: 2017, category: "insuficiente"}, {year: 2018, category: "insuficiente"}, {year: 2019, category: "medio_bajo"}]},
    {schoolId: "sr-col-9611", stage: "basica", category: "insuficiente", history: [{year: 2016, category: "insuficiente"}, {year: 2017, category: "insuficiente"}, {year: 2018, category: "insuficiente"}, {year: 2019, category: "medio_bajo"}]},
    {schoolId: "sr-col-9614", stage: "basica", category: "medio", history: [{year: 2016, category: "insuficiente"}, {year: 2017, category: "insuficiente"}, {year: 2018, category: "insuficiente"}, {year: 2019, category: "insuficiente"}]},
    {schoolId: "sr-col-9625", stage: "basica", category: "medio_bajo", history: [{year: 2016, category: "insuficiente"}, {year: 2017, category: "insuficiente"}, {year: 2018, category: "insuficiente"}, {year: 2019, category: "medio_bajo"}]},
    {schoolId: "sr-col-9629", stage: "basica", category: "medio", history: [{year: 2016, category: "medio_bajo"}, {year: 2017, category: "medio_bajo"}, {year: 2018, category: "medio_bajo"}, {year: 2019, category: "insuficiente"}]},
    {schoolId: "sr-col-9639", stage: "basica", category: "medio", history: [{year: 2016, category: "medio"}, {year: 2017, category: "medio"}, {year: 2018, category: "medio"}, {year: 2019, category: "medio"}]},
    {schoolId: "sr-col-9646", stage: "media", category: "alto", history: [{year: 2017, category: "alto"}, {year: 2018, category: "alto"}, {year: 2019, category: "alto"}]},
    {schoolId: "sr-col-9647", stage: "basica", category: "alto", history: [{year: 2016, category: "medio"}, {year: 2017, category: "medio"}, {year: 2018, category: "medio"}, {year: 2019, category: "alto"}]},
    {schoolId: "sr-col-9647", stage: "media", category: "medio", history: [{year: 2017, category: "medio"}, {year: 2018, category: "medio"}, {year: 2019, category: "medio"}]},
    {schoolId: "sr-col-9648", stage: "basica", category: "medio_bajo", history: [{year: 2016, category: "medio_bajo"}, {year: 2017, category: "medio"}, {year: 2018, category: "medio_bajo"}, {year: 2019, category: "medio"}]},
    {schoolId: "sr-col-9654", stage: "basica", category: "alto", history: [{year: 2016, category: "alto"}, {year: 2017, category: "alto"}, {year: 2018, category: "alto"}, {year: 2019, category: "alto"}]},
    {schoolId: "sr-col-9659", stage: "basica", category: "medio_bajo", history: [{year: 2016, category: "insuficiente"}, {year: 2017, category: "insuficiente"}, {year: 2018, category: "insuficiente"}, {year: 2019, category: "insuficiente"}]},
    {schoolId: "sr-col-9659", stage: "media", category: "medio_bajo", history: [{year: 2017, category: "insuficiente"}, {year: 2018, category: "insuficiente"}, {year: 2019, category: "medio_bajo"}]},
    {schoolId: "sr-col-9660", stage: "basica", category: "medio", history: [{year: 2016, category: "medio_bajo"}, {year: 2017, category: "medio"}, {year: 2018, category: "medio_bajo"}, {year: 2019, category: "medio_bajo"}]},
    {schoolId: "sr-col-9660", stage: "media", category: "medio", history: [{year: 2017, category: "medio_bajo"}, {year: 2018, category: "medio_bajo"}, {year: 2019, category: "medio"}]},
    {schoolId: "sr-col-9669", stage: "basica", category: "medio", history: [{year: 2016, category: "medio"}, {year: 2017, category: "medio"}, {year: 2018, category: "medio"}, {year: 2019, category: "medio"}]},
    {schoolId: "sr-col-9673", stage: "basica", category: "medio", history: [{year: 2016, category: "medio"}, {year: 2017, category: "medio"}, {year: 2018, category: "medio"}, {year: 2019, category: "medio"}]},
    {schoolId: "sr-col-9673", stage: "media", category: "alto", history: []},
    {schoolId: "sr-col-9674", stage: "basica", category: "medio_bajo", history: [{year: 2016, category: "medio_bajo"}, {year: 2017, category: "medio_bajo"}, {year: 2018, category: "insuficiente"}, {year: 2019, category: "insuficiente"}]},
    {schoolId: "sr-col-11809", stage: "basica", category: "medio", history: [{year: 2016, category: "medio_bajo"}, {year: 2017, category: "medio_bajo"}, {year: 2018, category: "medio"}, {year: 2019, category: "medio"}]},
    {schoolId: "sr-col-24400", stage: "basica", category: "medio", history: [{year: 2016, category: "medio"}, {year: 2017, category: "medio"}, {year: 2018, category: "medio"}, {year: 2019, category: "alto"}]},
    {schoolId: "sr-col-25014", stage: "basica", category: "alto", history: [{year: 2016, category: "medio"}, {year: 2017, category: "medio"}, {year: 2018, category: "alto"}, {year: 2019, category: "alto"}]},
  ],
  sourceIds: {
    schools: "cl-agencia-categoria",
    country: "cl-agencia-categoria-pais",
  },
};
