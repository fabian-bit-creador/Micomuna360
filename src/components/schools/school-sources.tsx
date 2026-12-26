import { SourceBadge } from "@/components/shared/source-badge";
import {
  getAdmission,
  getDataSource,
  getEnrollmentGuide,
} from "@/lib/repositories";
import type { getSchoolCards } from "@/lib/school-cards";

type SchoolData = NonNullable<Awaited<ReturnType<typeof getSchoolCards>>>;

/** Todas las fuentes de los datos de los colegios, por tema. */
export async function SchoolSources({
  communeId,
  data,
}: {
  communeId: string;
  data: SchoolData;
}) {
  const [admission, guide] = await Promise.all([
    getAdmission(communeId),
    getEnrollmentGuide(communeId),
  ]);
  const {
    reference,
    outcomes: { sourceIds },
    performance,
    profiles,
    technicalLinks: links,
    technicalNotes,
  } = data;
  const groups = await Promise.all(
    [
      {
        title: "Colegios y resultados",
        ids: [
          reference.simceSourceId,
          reference.sourceId,
          data.cards[0]?.school.sourceId,
          performance.sourceIds.schools,
          performance.sourceIds.country,
        ],
      },
      {
        title: "Cupos, cursos y vida en el colegio",
        ids: [
          profiles.sourceIds.places,
          profiles.sourceIds.waitingList,
          profiles.sourceIds.courses,
          profiles.sourceIds.declared,
          guide?.sourceId,
        ],
      },
      {
        title: "Enseñanza técnica y trabajo",
        ids: [
          links.sourceIds.practices,
          ...links.schools.flatMap((s) => s.agreements.map((a) => a.sourceId)),
          ...technicalNotes.map((n) => n.sourceId),
        ],
      },
      {
        title: "Después de 4° medio y admisión",
        ids: [
          sourceIds.graduates,
          sourceIds.enrollment,
          sourceIds.method,
          sourceIds.paes,
          sourceIds.aid,
          "cl-chileatiende-pace",
          ...(admission
            ? [
                ...admission.dates.map((d) => d.sourceId),
                admission.requirementSourceId,
              ]
            : []),
        ],
      },
    ].map(async ({ title, ids }) => ({
      title,
      sources: (
        await Promise.all(
          [...new Set(ids)].map((id) => (id ? getDataSource(communeId, id) : null))
        )
      ).filter((s) => s !== null),
    }))
  );
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-5 md:grid-cols-2">
      {groups.map(
        (group) =>
          group.sources.length > 0 && (
            <div key={group.title}>
              <h3 className="mb-1 text-sm font-bold text-primary">
                {group.title}
              </h3>
              <div className="space-y-1">
                {group.sources.map((s) => (
                  <SourceBadge key={s.id} source={s} />
                ))}
              </div>
            </div>
          )
      )}
    </div>
  );
}
