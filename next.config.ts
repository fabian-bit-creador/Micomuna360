import type { NextConfig } from "next";

/**
 * Rutas públicas previas a la arquitectura multicomuna, sin nombre de comuna.
 * Llevan a la portada, donde el vecino elige la suya: antes iban a la comuna
 * de ejemplo, que tiene datos ficticios. No son permanentes, para que el
 * navegador no las recuerde si una de ellas vuelve a usarse.
 */
const legacyPublicPaths = [
  "noticias",
  "actividades",
  "tramites",
  "telefonos",
  "datos",
  "reportar",
  "comunidad",
  "directorio",
  "mapa",
];

const isDev = process.env.NODE_ENV === "development";

/*
 * Política de seguridad de contenido. Sin nonces para que las páginas sigan
 * siendo estáticas (ver la guía "Content Security Policy" de Next): scripts y
 * estilos propios más los inline que genera Next; imágenes propias y las
 * teselas de OpenStreetMap; las conexiones van solo al propio sitio y a
 * OpenFreeMap (el mapa en 3D, que se descarga cuando el vecino lo pide); nada de objetos incrustados ni de terceros que
 * puedan enmarcar el sitio. En desarrollo se permite 'unsafe-eval' (recarga
 * en caliente).
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://tile.openstreetmap.org",
  "font-src 'self'",
  "connect-src 'self' https://tiles.openfreemap.org",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  /* Envía solo el origen a otros sitios: OpenStreetMap exige un Referer
     válido para usar sus teselas, pero no necesita la ruta completa. */
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  /* Sin cámara, micrófono ni pagos. La ubicación solo para el propio sitio
     («Cerca de mí» en el mapa, que no la guarda ni la envía). */
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(self), payment=(), usb=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    // La política habitual sigue intacta fuera de la página técnica.
    const measurement = [
      "default-src 'none'",
      "script-src 'unsafe-inline' https://www.googletagmanager.com",
      "connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
      "img-src https://*.google-analytics.com https://*.googletagmanager.com",
      "frame-ancestors 'self'",
      "base-uri 'none'",
      "form-action 'none'",
    ].join("; ");
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/medicion.html",
        headers: [
          { key: "Content-Security-Policy", value: measurement },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      /* La dirección antigua lleva a la oficial, para que los buscadores no
         vean dos copias del sitio. Es exacta: las vistas previas de Vercel
         usan otras direcciones y siguen abriendo. */
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "micomuna360.vercel.app" }],
        destination: "https://micomuna360.cl/:path*",
        permanent: true,
      },
      ...legacyPublicPaths.map((path) => ({
        source: `/${path}/:rest*`,
        destination: "/",
        permanent: false,
      })),
    ];
  },
};

export default nextConfig;
