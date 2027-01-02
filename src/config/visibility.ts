/**
 * Dónde se puede ver un borrador.
 *
 * Son dos cosas distintas: el estado editorial de una comuna (`editorial`,
 * en su configuración) dice si Fabián ya aprobó publicarla; este archivo dice
 * en qué sitios se puede revisar mientras no lo esté. Publicar una comuna es
 * cambiar su estado, nunca este archivo.
 *
 * Un borrador se ve en desarrollo, en las vistas previas de Vercel y en las
 * pruebas que lo piden. En producción no existe, ni siquiera por su URL. Si
 * falta la variable del entorno, también queda oculto: ante la duda, no se
 * muestra.
 */
export function draftsVisible(): boolean {
  if (process.env.VERCEL_ENV === "production") return false;
  return (
    process.env.NODE_ENV === "development" ||
    process.env.VERCEL_ENV === "preview" ||
    process.env.MC360_BORRADORES === "visibles"
  );
}
