import Link from "next/link";
import AttemptBadge from "@/components/AttemptBadge";
import { getBank } from "@/lib/bank.server";
import type { ExamId, TestDef } from "@/lib/types";

/** Units/topics with their topic and unit tests. `onlyTopics` limits the list (text-wise page). */
export default function TopicTestList({
  exam,
  onlyTopics,
  showUnitTests = true,
}: {
  exam: ExamId;
  onlyTopics?: { units: string[]; exclude: string[] };
  showUnitTests?: boolean;
}) {
  const { tests, syllabus, metas } = getBank(exam);
  const topicTests = tests.filter((t) => t.mode === "topic" || t.mode === "unit");
  const keep = (u: string, t: string) => !onlyTopics || (onlyTopics.units.includes(u) && !onlyTopics.exclude.includes(t));
  return (
    <div className="mt-6 space-y-8">
      {syllabus.subjects.map((s) => {
        const units = s.units.map((u) => ({ u, topics: u.topics.filter((t) => keep(u.id, t.id)) })).filter((x) => x.topics.length);
        if (!units.length) return null;
        return (
          <section key={s.id}>
            <h2 className="text-xl font-bold">{s.name}</h2>
            <div className="mt-3 space-y-4">
              {units.map(({ u, topics }) => {
                const unitTests = showUnitTests ? topicTests.filter((t) => t.mode === "unit" && t.unit === u.id) : [];
                const unitQ = metas.filter((m) => m.unit === u.id && m.subject === s.id).length;
                return (
                  <details key={u.id} className="card group" open={unitQ > 0}>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                      <span className="font-semibold">{u.name}</span>
                      <span className="flex items-center gap-2 text-xs text-muted">
                        {unitQ} प्रश्न <span className="transition group-open:rotate-90">›</span>
                      </span>
                    </summary>
                    <div className="space-y-3 border-t border-line px-4 py-3">
                      {unitTests.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {unitTests.map((t) => (
                            <TestLink key={t.id} t={t} strong />
                          ))}
                        </div>
                      )}
                      <ul className="divide-y divide-line">
                        {topics.map((tp) => {
                          const tt = topicTests.filter((t) => t.mode === "topic" && t.topic === tp.id);
                          const n = metas.filter((m) => m.topic === tp.id && m.subject === s.id).length;
                          return (
                            <li key={tp.id} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center">
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-medium">{tp.name}</div>
                                <div className="text-xs text-muted">{n} प्रश्न</div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {tt.length ? tt.map((t) => <TestLink key={t.id} t={t} />) : <span className="text-xs text-muted">जल्द आ रहा है</span>}
                                {n > 0 && (
                                  <Link href={`/${exam}/custom?topics=${tp.id}`} className="rounded-lg px-2 py-1 text-xs text-muted underline hover:text-ink">
                                    कस्टम…
                                  </Link>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </details>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function TestLink({ t, strong }: { t: TestDef; strong?: boolean }) {
  const n = t.sections.reduce((a, s) => a + s.questionIds.length, 0);
  const label = t.title.includes(" — ") ? t.title.split(" — ")[1] : "टेस्ट";
  return (
    <Link
      href={`/test/${t.id}`}
      className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition hover:border-primary ${strong ? "border-primary/40 bg-primary-soft" : "border-line"}`}
    >
      <span className="font-medium">{label}</span>
      <span className="text-xs text-muted">{n} प्रश्न</span>
      <AttemptBadge testId={t.id} />
    </Link>
  );
}
