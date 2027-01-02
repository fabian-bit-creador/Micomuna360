"use client";

import { catchError } from "next/error";

import { Button } from "@/components/ui/button";

/**
 * Si el mapa falla (la conexión se cortó al descargarlo, un error de la
 * biblioteca), se pierde solo el mapa: los filtros, la lista y las fichas
 * siguen funcionando. Sin esto, la página entera mostraba «Algo falló».
 */
export const MapBoundary = catchError(function MapFailed() {
  return (
    <div
      role="alert"
      className="flex h-[480px] w-full flex-col items-center justify-center gap-3 rounded-xl border bg-muted px-6 text-center md:h-[640px] lg:h-[680px]"
    >
      <p className="font-semibold text-primary">No pudimos mostrar el mapa</p>
      <p className="max-w-sm text-sm text-muted-foreground">
        Los lugares siguen en la lista y en las fichas de esta página, con su
        dirección y cómo llegar.
      </p>
      {/* Una descarga que falló queda así hasta cargar la página de nuevo. */}
      <Button variant="outline" onClick={() => window.location.reload()}>
        Volver a intentar
      </Button>
    </div>
  );
});
