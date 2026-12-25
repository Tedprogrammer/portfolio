import type { CSSProperties } from "react";
import { ProjectIndex } from "@/components/project-index";
import type { Dictionary } from "@/lib/dictionaries";
import { intlLocales, type Locale, localePath } from "@/lib/i18n";
import { projectFigures } from "@/lib/project-figures";
import { type ProjectSummary, projectAssetUrl } from "@/lib/projects";
import { sources } from "@/lib/skills";

/** The skill graph's short names, for titles too long for the list. */
function shortName(slug: string, lang: Locale) {
  return Object.values(sources).find(
    (source) => "slug" in source && source.slug === slug,
  )?.name[lang];
}

/** A drawing's part names, bottom first; a part can span several layers. */
function partNames(slug: string, lang: Locale) {
  const layers = projectFigures[slug]?.layers ?? [];
  return [...new Set(layers.map(({ name }) => name[lang]))];
}

/** Every drawing once; the list and the full-screen view reuse them by id. */
function FigureDefinitions() {
  return (
    <svg aria-hidden="true" className="absolute size-0">
      <defs>
        {Object.entries(projectFigures).map(
          ([slug, { layers, clips, scale = 1 }]) => {
            const height = Math.max(...layers.map(({ lift }) => lift));
            const parts = partNames(slug, "en");
            return (
              <g
                className="figure-stack"
                id={`figure-${slug}`}
                key={slug}
                style={{ "--height": `${height / 2 + 30}px` } as CSSProperties}
              >
                {clips?.map(({ id, d }) => (
                  <clipPath id={id} key={id}>
                    <path d={d} />
                  </clipPath>
                ))}
                {layers.map(
                  ({ name, lift, slide = 0, scroll, shapes }, index) => (
                    <g
                      className="figure-layer"
                      // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing; layers never move.
                      key={index}
                      style={
                        {
                          "--lift": `${-lift}px`,
                          "--slide": `${slide}px`,
                          opacity: `var(--part-${parts.indexOf(name.en)}, 1)`,
                        } as CSSProperties
                      }
                    >
                      <g
                        clipPath={
                          scroll?.clip ? `url(#${scroll.clip})` : undefined
                        }
                        transform={`scale(${scale})`}
                      >
                        <g
                          className={scroll && "figure-scroll"}
                          style={
                            scroll &&
                            ({ "--scroll": `${-scroll.by}px` } as CSSProperties)
                          }
                        >
                          {shapes.map(({ d, tone, clip }, shape) => (
                            <path
                              className={`fig-${tone}`}
                              clipPath={clip ? `url(#${clip})` : undefined}
                              d={d}
                              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing; shapes never move.
                              key={shape}
                            />
                          ))}
                        </g>
                      </g>
                    </g>
                  ),
                )}
              </g>
            );
          },
        )}
      </defs>
    </svg>
  );
}

export function ProjectList({
  labels,
  lang,
  projects,
}: {
  labels: Dictionary["projects"];
  lang: Locale;
  projects: ProjectSummary[];
}) {
  if (projects.length === 0) {
    return <p className="text-center text-muted">{labels.empty}</p>;
  }

  const dateFormatter = new Intl.DateTimeFormat(intlLocales[lang], {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <>
      <FigureDefinitions />
      <ProjectIndex
        labels={labels}
        projects={projects.map((project) => ({
          slug: project.slug,
          href: localePath(lang, `/projects/${project.slug}`),
          title: project.title,
          name: shortName(project.slug, lang) ?? project.title,
          description: project.description,
          date: dateFormatter.format(new Date(project.date)),
          year: project.date.slice(0, 4),
          cover: project.cover && projectAssetUrl(project.slug, project.cover),
          coverAlt: project.coverAlt ?? "",
          parts: partNames(project.slug, lang),
        }))}
      />
    </>
  );
}
