import { measurementPage } from "@/lib/measurement";

/* Se escribe en el build: la lista de páginas cambia solo al publicar. */
export const dynamic = "force-static";

export function GET() {
  return new Response(measurementPage(), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
