import { SkillGraphLink } from "@/components/skill-graph";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { type SourceId, skillsUsedIn } from "@/lib/skills";

// [first month, last month]; no last month means it is still going.
const education = ["2025-07"];
const dates: Partial<Record<SourceId, string[]>> = {
  haemograph: ["2026-08", "2026-12"],
  electra: ["2026-05", "2026-11"],
  voteguard: ["2025-12"],
  pointprecision: ["2025-11", "2026-02"],
  cas: ["2024-01", "2025-08"],
};
const firstYear = 2024;
const shownSkills = 8;

/** Months since January of the first year. */
function monthIndex(month: string) {
  const [year, number] = month.split("-").map(Number);
  return (year - firstYear) * 12 + number - 1;
}

function Monogram({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-lg font-black text-accent"
    >
      {name.slice(0, 1)}
    </span>
  );
}

function Card({
  name,
  title,
  subtitle,
  period,
  summary,
  children,
}: {
  name: string;
  title: string;
  subtitle: string;
  period: string;
  summary: string;
  children?: React.ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-s-4 border-border border-s-accent-solid bg-background p-6 sm:p-7">
      <div className="flex flex-wrap items-start gap-4">
        <Monogram name={name} />
        <div className="min-w-0 flex-1 basis-56">
          <h4 className="text-xl font-black tracking-tight text-foreground">
            {title}
          </h4>
          <p className="mt-1 text-accent">{subtitle}</p>
        </div>
        <p className="rounded-full bg-surface px-4 py-2 text-sm font-bold text-foreground">
          {period}
        </p>
      </div>
      <p className="mt-5 max-w-4xl leading-7 text-muted text-pretty">
        {summary}
      </p>
      {children}
    </article>
  );
}

export function Experience({
  labels,
  lang,
}: {
  labels: Dictionary["experience"];
  lang: Locale;
}) {
  // shortcut: "today" is the build date, so open-ended bars stop at the last
  // deploy; compute it in the browser if the site goes months without one.
  const now = new Date();
  const today = (now.getFullYear() - firstYear) * 12 + now.getMonth() + 1;
  const years = Array.from(
    { length: now.getFullYear() - firstYear + 1 },
    (_, index) => firstYear + index,
  );
  const percent = (months: number) => `${(months / today) * 100}%`;
  const rows = [
    {
      key: "education",
      name: labels.education.school,
      role: labels.education.degree,
      range: education,
    },
    ...labels.roles.map((role) => ({
      key: role.id as string,
      name: role.organization,
      role: role.role,
      range: dates[role.id] ?? [],
    })),
  ].filter(({ range }) => range.length > 0);
  const heading = "mt-16 mb-6 text-2xl font-black tracking-tight";

  return (
    <>
      <h3 className={heading}>{labels.education.label}</h3>
      <Card
        name={labels.education.school}
        period={labels.education.period}
        subtitle={labels.education.school}
        summary={labels.education.summary}
        title={labels.education.degree}
      />

      <h3 className={heading}>{labels.professional}</h3>
      <div className="rounded-2xl border border-border bg-background p-5 sm:p-7">
        <div className="relative ms-0 h-6 font-mono text-xs text-subtle sm:ms-64">
          {years.map((year, index) => (
            <span
              className="absolute top-0"
              key={year}
              style={{ insetInlineStart: percent(index * 12) }}
            >
              {year}
            </span>
          ))}
        </div>
        <ul className="space-y-4">
          {rows.map(({ key, name, role, range }) => {
            const start = monthIndex(range[0]);
            const end = range[1] ? monthIndex(range[1]) + 1 : today;
            return (
              <li
                className="grid items-center gap-2 sm:grid-cols-[15rem_1fr] sm:gap-4"
                key={key}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">
                    {name}
                  </p>
                  <p className="text-xs text-subtle">{role}</p>
                </div>
                <div
                  aria-hidden="true"
                  className="relative h-3.5 rounded-full bg-surface"
                >
                  <span
                    className={`absolute inset-y-0 rounded-full ${key === "education" ? "bg-foreground" : "bg-accent-solid"}`}
                    style={{
                      insetInlineStart: percent(start),
                      width: percent(end - start),
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-6 space-y-6">
        {labels.roles.map((role) => {
          const skills = skillsUsedIn(role.id);
          return (
            <Card
              key={role.id}
              name={role.organization}
              period={role.period}
              subtitle={`${role.organization} | ${role.location}`}
              summary={role.summary}
              title={role.role}
            >
              <ul className="mt-5 flex flex-wrap gap-2">
                {skills.slice(0, shownSkills).map((skill) => (
                  <li
                    className="inline-flex min-h-8 items-center gap-2 rounded-full border border-border px-3 text-sm text-foreground"
                    key={skill.name}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2.5 rounded-full"
                      style={{ background: skill.discipline.color }}
                    />
                    {lang === "vi" ? (skill.vi ?? skill.name) : skill.name}
                  </li>
                ))}
              </ul>
              <div className="mt-2">
                <SkillGraphLink source={role.id}>
                  {labels.seeSkills}
                </SkillGraphLink>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
