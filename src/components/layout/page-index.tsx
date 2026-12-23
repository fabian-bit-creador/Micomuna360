/**
 * «En esta página»: enlaces a las secciones de una página larga. En el
 * celular es una fila que se desliza de lado.
 */
export function PageIndex({
  items,
}: {
  items: { href: string; label: string }[];
}) {
  return (
    <nav
      aria-label="En esta página"
      className="-mx-4 mb-10 overflow-x-auto border-y bg-card px-4 [scrollbar-width:none] sm:mx-0 sm:rounded-lg sm:border sm:px-2"
    >
      <ul className="flex w-max gap-1">
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              className="flex min-h-11 items-center border-b-2 border-transparent px-3 text-sm font-semibold whitespace-nowrap text-primary hover:border-brand-amber"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
