import type { CommuneConfig } from "@/config/communes";
import { getCommuneData } from "@/data/communes";
import { shopKinds } from "@/lib/commerce";
import { foldText } from "@/lib/format";
import { collectsLess } from "@/lib/balance";
import { currentBenefits } from "@/lib/benefits";
import { budgetWords } from "@/lib/budget";
import { nurseryLevels } from "@/lib/nurseries";
import { communePhones, isDirectoryPhone } from "@/lib/phones";
import { financesAvailable } from "@/lib/repositories/finances";
import { schoolCost, schoolLevels } from "@/lib/schools";
import { todayInChile } from "@/lib/sources";
import { formatMarketSchedule } from "@/lib/weekdays";
import { placeHref } from "@/lib/maps";

/** Entrada del índice del buscador ciudadano (serializable a cliente). */
export interface SearchEntry {
  title: string;
  description: string;
  href: string;
  group: string;
  /** true cuando el enlace lleva a un sitio oficial externo. */
  external: boolean;
}

/**
 * Índice estático del buscador ciudadano, construido en el servidor desde
 * el dataset de la comuna. Sin backend: se filtra en el cliente.
 */
export function buildSearchIndex(commune: CommuneConfig): SearchEntry[] {
  const data = getCommuneData(commune.id);
  const base = `/${commune.id}`;
  const entries: SearchEntry[] = [];

  if (commune.features.services) {
    for (const s of data.services) {
      entries.push({
        title: s.title,
        description: `${s.institution} · ${s.description}`,
        href: `${base}/servicios#${s.id}`,
        group: "Servicios",
        external: false,
      });
    }
  }
  if (commune.features.benefits) {
    entries.push({
      title: "¿A qué puedo postular?",
      description:
        "Marca tu situación y te mostramos qué beneficios revisar y dónde se postula. Sin RUT ni clave.",
      href: `${base}/beneficios`,
      group: "Beneficios",
      external: false,
    });
    for (const b of currentBenefits(data.benefits)) {
      /* Llega con su situación ya marcada. Va en el fragmento (#s=), que el
         navegador no envía al servidor. */
      const query = b.triggers.length > 0 ? `#s=${b.triggers[0]}` : "";
      entries.push({
        title: b.title,
        description: `${b.institution} · ${b.summary}`,
        href: `${base}/beneficios${query}`,
        group: "Beneficios",
        external: false,
      });
    }
  }
  if (commune.features.sports && data.sportsPrograms.length > 0) {
    const byDiscipline = new Map<string, number>();
    for (const p of data.sportsPrograms) {
      byDiscipline.set(p.discipline, (byDiscipline.get(p.discipline) ?? 0) + 1);
    }
    entries.push({
      title: "Escuelas y talleres deportivos",
      description: `${data.sportsPrograms.length} escuelas y talleres, con días, horario y lugar.`,
      href: `${base}/deportes`,
      group: "Deportes",
      external: false,
    });
    for (const [discipline, count] of byDiscipline) {
      entries.push({
        title: discipline,
        description: `${count} ${count === 1 ? "escuela o taller" : "escuelas y talleres"} en ${commune.name}: días, horario y lugar.`,
        href: `${base}/deportes#d=${encodeURIComponent(discipline)}`,
        group: "Deportes",
        external: false,
      });
    }
  }
  if (commune.features.transparency) {
    entries.push({
      title: "Transparencia municipal",
      description:
        "Qué publica el municipio por ley, qué puedes pedir tú y en qué plazos deben responderte.",
      href: `${base}/transparencia`,
      group: "Transparencia",
      external: false,
    });
    if (data.budget.length > 0 && data.budgetReading) {
      const { done } = budgetWords(data.budgetReading.basis);
      const health = data.budget.some((l) => l.area === "salud");
      entries.push({
        title: "Presupuesto municipal: en qué se usa y de dónde viene",
        description: `Cuánto se ha ${done} y pagado, el Fondo Común Municipal y ${
          health
            ? "el presupuesto de salud"
            : "lo que cuestan el aseo, las plazas y la luz"
        }.`,
        href: `${base}/transparencia#presupuesto`,
        group: "Transparencia",
        external: false,
      });
    }
  }
  if (commune.features.dataPage) {
    for (const i of data.contextIndicators) {
      entries.push({
        title: i.question,
        description: `${i.title} · comparado con la historia de la comuna y con la región`,
        href: `${base}/datos`,
        group: "Datos",
        external: false,
      });
    }
    if (data.enrollment.length > 0) {
      entries.push({
        title: "¿Cuántos estudiantes hay en los colegios de la comuna?",
        description: "Matrícula escolar y tipo de colegio, según MINEDUC",
        href: `${base}/datos`,
        group: "Datos",
        external: false,
      });
    }
  }
  if (commune.features.schools && data.schoolResults.length > 0) {
    entries.push({
      title: "Resultados de los colegios: Simce, asistencia y PAES",
      description: "Puntajes oficiales de cada colegio y qué mirar al elegir",
      href: `${base}/colegios`,
      group: "Colegios",
      external: false,
    });
    if (data.graduateOutcomes) {
      entries.push({
        title: "¿Cuántos siguen estudiando después de 4° medio?",
        description:
          "Ingreso a la universidad, instituto o CFT, PAES y título técnico de cada colegio",
        href: `${base}/colegios#despues`,
        group: "Colegios",
        external: false,
      });
    }
    if (data.performance && data.schoolProfiles && data.technicalLinks) {
      const guide = data.enrollmentGuide;
      const pages: [string, string, string][] = [
        [
          "Comparar dos colegios",
          "Cupos, resultados, especialidades y talleres, lado a lado",
          "/comparar",
        ],
        [
          "Ranking de colegios por dato",
          "Los colegios ordenados por Simce, PAES, convivencia o cuántos siguen estudiando",
          "/ranking",
        ],
        ...(guide
          ? [
              [
                `Cómo pedir un cupo en un colegio para ${guide.year}`,
                `${guide.name}: matrícula, vacantes y postulación escolar paso a paso`,
                "#postular",
              ] as [string, string, string],
            ]
          : []),
        [
          "¿Cómo evalúa a los colegios la Agencia de Calidad?",
          "Categoría de Desempeño: Alto, Medio, Medio-Bajo e Insuficiente",
          "#categoria",
        ],
        [
          "Colegios técnicos: especialidades, prácticas y empresas",
          "Qué enseña cada uno, dónde practican y convenios para seguir estudiando",
          "#tecnicos",
        ],
      ];
      for (const [title, description, path] of pages) {
        entries.push({
          title,
          description,
          href: `${base}/colegios${path}`,
          group: "Colegios",
          external: false,
        });
      }
    }
    const today = todayInChile();
    if (data.admission?.dates.some((d) => d.end >= today)) {
      entries.push({
        title: "Fechas de la PAES, la postulación y la matrícula",
        description:
          "Admisión a la educación superior: resultados, gratuidad y becas",
        href: `${base}/colegios#fechas`,
        group: "Colegios",
        external: false,
      });
    }
  }
  if (commune.features.balance && data.communeBalance) {
    entries.push(
      {
        title: "¿Cómo está la plata del municipio? Riesgos y consejos",
        description: "Balance con seis señales de riesgo financiero",
        href: `${base}/balance`,
        group: "Datos",
        external: false,
      },
      {
        title: collectsLess(data.communeBalance)
          ? "¿Por qué el municipio recauda poco por habitante?"
          : "¿Cuánto recauda el municipio por habitante?",
        description: "Contribuciones, patentes, trabajo en otras comunas e informalidad",
        href: `${base}/balance#recaudacion`,
        group: "Datos",
        external: false,
      }
    );
    if (financesAvailable()) {
      entries.push({
        title: "Comparar la plata del municipio con la de otras comunas",
        description: "Ingresos, gastos y presupuesto, en total y por habitante",
        href: "/finanzas",
        group: "Datos",
        external: false,
      });
    }
  }
  if (commune.features.commerce && data.shops.length > 0) {
    entries.push({
      title: "Comercio de la comuna: supermercados, farmacias y negocios",
      description: data.commerce
        ? "Los principales locales y a qué se dedican los negocios de barrio"
        : "Supermercados, bancos, farmacias y bencineras, con su dirección",
      href: `${base}/comercio`,
      group: "Comercio",
      external: false,
    });
  }
  if (commune.features.history && data.history) {
    entries.push(
      {
        title: `Historia de ${commune.name}`,
        description: "Cómo creció la comuna y qué cuentan los nombres de sus calles",
        href: `${base}/historia`,
        group: "Historia",
        external: false,
      },
      {
        title: "¿Cómo se llamaba antes mi calle?",
        description: "Calles que cambiaron de nombre, según el registro municipal",
        href: `${base}/historia#nombres`,
        group: "Historia",
        external: false,
      }
    );
  }
  if (commune.features.directory) {
    for (const p of data.places) {
      const href = placeHref(commune, p);
      entries.push({
        title: p.name,
        description: [p.address, p.phone, p.description]
          .filter(Boolean)
          .join(" · "),
        href,
        group: "Lugares",
        external: false,
      });
    }
  }
  if (commune.features.realMap) {
    for (const m of data.streetMarkets) {
      const kind = m.kind === "feria" ? "Feria libre" : "Persa";
      entries.push({
        title: `${kind} ${m.name}`,
        description: `${formatMarketSchedule(m)} · ${m.location}`,
        href: `${base}/mapa#${m.id}`,
        group: "Ferias",
        external: false,
      });
    }
    if (data.busNetwork) {
      entries.push({
        title: "Paraderos y micros de la comuna",
        description: "Qué micros paran en cada paradero y cuándo llegan",
        href: `${base}/mapa#paraderos`,
        group: "Mapa",
        external: false,
      });
    }
    if (data.bipNetwork) {
      entries.push({
        title: "Dónde cargar la tarjeta bip!",
        description: `${data.bipNetwork.points.length} puntos en el mapa: negocios, supermercados y estaciones`,
        href: `${base}/mapa#carga-bip`,
        group: "Mapa",
        external: false,
      });
    }
    if (data.greenAreas.length > 0) {
      entries.push({
        title: "Plazas, parques y áreas verdes",
        description: `${data.greenAreas.length} áreas verdes en el mapa`,
        href: `${base}/mapa#areas-verdes`,
        group: "Mapa",
        external: false,
      });
    }
    for (const nursery of data.nurseries) {
      entries.push({
        title: nursery.name,
        description: `${nursery.address} · ${nurseryLevels(nursery)}`,
        href: `${base}/mapa#${nursery.id}`,
        group: "Jardines infantiles",
        external: false,
      });
    }
    for (const shop of data.shops) {
      entries.push({
        title: shop.name,
        description: [shopKinds[shop.kind].one, shop.address]
          .filter(Boolean)
          .join(" · "),
        href: `${base}/mapa#${shop.id}`,
        group: "Comercio",
        external: false,
      });
    }
    for (const school of data.schools) {
      entries.push({
        title: school.name,
        description: [
          school.address,
          schoolLevels(school),
          schoolCost(school),
          school.specialties.join(", "),
        ]
          .filter(Boolean)
          .join(" · "),
        href: commune.features.schools
          ? `${base}/colegios#${school.id}`
          : `${base}/mapa#${school.id}`,
        group: "Colegios",
        external: false,
      });
    }
  }
  if (commune.features.phones) {
    /* Los centros de salud ya salen en «Lugares», con su teléfono. */
    const listed = communePhones(data).filter(
      (p) => !commune.features.directory || !isDirectoryPhone(p)
    );
    for (const t of listed) {
      entries.push({
        title: `${t.name} (${t.number})`,
        description: t.description,
        href: `${base}/telefonos`,
        group: "Teléfonos",
        external: false,
      });
    }
  }
  if (commune.features.procedures) {
    for (const pr of data.procedures) {
      entries.push({
        title: pr.title,
        description: pr.summary,
        href: `${base}/tramites/${pr.slug}`,
        group: "Trámites",
        external: false,
      });
    }
  }
  if (commune.features.events) {
    /* En una comuna real, solo las actividades que aún no terminan. */
    const now = Date.now();
    for (const e of data.events.filter(
      (ev) => commune.isDemo || Date.parse(ev.endsAt ?? ev.startsAt) >= now
    )) {
      entries.push({
        title: e.title,
        description: e.description,
        href: `${base}/actividades`,
        group: "Actividades",
        external: false,
      });
    }
  }
  if (commune.features.news) {
    for (const n of data.news) {
      entries.push({
        title: n.title,
        description: n.summary,
        href: `${base}/noticias/${n.slug}`,
        group: "Noticias",
        external: false,
      });
    }
  }
  if (commune.features.community) {
    for (const o of data.organizations) {
      entries.push({
        title: o.name,
        description: o.description,
        href: `${base}/comunidad/organizaciones`,
        group: "Organizaciones",
        external: false,
      });
    }
  }
  // Sitios oficiales destacados (registro único de fuentes de la comuna)
  for (const src of data.sources.filter((s) => s.featured)) {
    entries.push({
      title: src.pageName,
      description: src.description,
      href: src.url,
      group: "Sitios oficiales",
      external: true,
    });
  }

  return entries;
}

/*
 * Búsquedas frecuentes de un vecino. Solo se ofrecen las que tienen
 * resultados en la comuna: así ninguna lleva a «sin resultados».
 */
const frequentSearches = [
  "Licencia de conducir",
  "Permiso de circulación",
  "Registro Social de Hogares",
  "CESFAM",
  "Feria libre",
  "Fútbol",
  "Farmacia",
];

/** Las que caben en la portada sin empujar lo demás. */
const MAX_SUGGESTIONS = 6;

export function searchSuggestions(entries: SearchEntry[]): string[] {
  return frequentSearches
    .filter((term) => {
      const q = foldText(term);
      return entries.some((e) =>
        foldText(`${e.title} ${e.description}`).includes(q)
      );
    })
    .slice(0, MAX_SUGGESTIONS);
}
