import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { SiteFooter } from "@/components/layout/site-footer";
import { SkipLink } from "@/components/layout/skip-link";
import { Button } from "@/components/ui/button";
import { financesAvailable } from "@/lib/repositories";

/** Chrome del nivel plataforma: portal de comunas y páginas de propósito. */
export default function PortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const finances = financesAvailable();
  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-card">
        <SkipLink />
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          {/* Bajo 360 px queda el isotipo solo: el nombre está en la placa. */}
          <Logo className="max-[359px]:[&>span]:hidden" />
          <nav className="flex items-center gap-1" aria-label="Principal">
            {/* En el celular no caben los tres: a las comunas lleva el logo. */}
            <Button
              variant="ghost"
              size="sm"
              asChild
              className={finances ? "hidden sm:inline-flex" : undefined}
            >
              <Link href="/">Comunas</Link>
            </Button>
            {finances && (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/finanzas">Finanzas</Link>
              </Button>
            )}
            <Button variant="ghost" size="sm" asChild>
              <Link href="/nosotros">Nosotros</Link>
            </Button>
          </nav>
        </div>
      </header>
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
