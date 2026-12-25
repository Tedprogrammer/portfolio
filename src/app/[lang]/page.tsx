import Image from "next/image";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Experience } from "@/components/experience";
import { HomeBootController } from "@/components/home-boot-controller";
import { HomeScrollMemory } from "@/components/home-scroll-memory";
import { ProjectList } from "@/components/project-list";
import { ResumePreviewDialog } from "@/components/resume-preview-dialog";
import { SkillGraph } from "@/components/skill-graph";
import { SmoothScrollLink } from "@/components/smooth-scroll-link";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";
import { surgicalRobot } from "@/lib/project-figures";
import { getAllProjects } from "@/lib/projects";

const contactLinks: Array<{
  label: "email" | "linkedin" | "github" | "phone";
  value: string;
  href: string;
}> = [
  {
    label: "email",
    value: "luonghieutrinh@gmail.com",
    href: "mailto:luonghieutrinh@gmail.com",
  },
  {
    label: "linkedin",
    value: "linkedin.com/in/luonghieutrinh",
    href: "https://linkedin.com/in/luonghieutrinh",
  },
  {
    label: "github",
    value: "github.com/Tedprogrammer",
    href: "https://github.com/Tedprogrammer",
  },
  {
    label: "phone",
    value: "+61 401 966 608",
    href: "tel:+61401966608",
  },
];

const heroName = "Luong Hieu Trinh";
const heroNameCenter = (heroName.length - 1) / 2;
const heroNameWords = [
  { id: "luong", text: "Luong", startIndex: 0 },
  { id: "hieu", text: "Hieu", startIndex: 6 },
  { id: "trinh", text: "Trinh", startIndex: 11 },
];
const heroSymbolOffsets = [
  0, -71, -23, -109, -47, -131, -11, -83, -59, -149, -31, -97, -67, -127, -17,
  -113,
];
const heroSymbolDirections = [
  "normal",
  "reverse",
  "reverse",
  "normal",
  "reverse",
  "normal",
  "normal",
  "reverse",
  "normal",
  "reverse",
  "reverse",
  "normal",
  "normal",
  "reverse",
  "normal",
  "reverse",
];

function ContactIcon({ label }: { label: keyof typeof contactIcons }) {
  return (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d={contactIcons[label]} />
    </svg>
  );
}

function HeroNameCharacters({ animated = false }: { animated?: boolean }) {
  return (
    <span aria-hidden="true" className="hero-name__text">
      {heroNameWords.map((word) => (
        <span className="hero-name__word" key={word.id}>
          {Array.from(word.text).map((character, characterIndex) => {
            const index = word.startIndex + characterIndex;
            const revealStep = Math.floor(Math.abs(index - heroNameCenter));
            // 0 to 9 for the ten symbols outside the middle word.
            const growStep =
              (revealStep - 3) * 2 + (index > heroNameCenter ? 1 : 0);

            return (
              <span
                className={
                  animated
                    ? "hero-name__character boot-name__character"
                    : "hero-name__character"
                }
                key={character}
                style={
                  animated
                    ? ({
                        // The ends go first. Then the line grows back slowly
                        // from the middle word, one symbol at a time, left
                        // and right in turn, and each turns into its letter.
                        "--character-out": `${120 + (7 - revealStep) * 18}ms`,
                        "--character-in": `${420 + growStep * 48}ms`,
                        "--character-delay": `${960 + revealStep * 24}ms`,
                        "--symbol-offset": `${heroSymbolOffsets[index]}ms`,
                        "--symbol-direction": heroSymbolDirections[index],
                      } as CSSProperties)
                    : undefined
                }
              >
                {character}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

// Puts the middle of the name at the middle of the screen: 50svh less the menu
// bar (4rem), the eyebrow and its gap (2.5rem) and half the name's height, which
// is two lines until 54rem (the side padding sees to that) and one line after.
// The intro shares it.
const heroPadding =
  "px-4 pt-[max(8rem,calc(50svh-9.92rem))] sm:px-[calc(50vw-17rem)] sm:pt-[max(8rem,calc(50svh-11.63rem))] min-[54rem]:px-10 min-[54rem]:pt-[max(5rem,calc(50svh-9.07rem))]";

const contactIcons = {
  email:
    "M3 5h18a1 1 0 0 1 1 1v.6l-10 6.2L2 6.6V6a1 1 0 0 1 1-1Zm-1 4v9a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V9l-10 6.2L2 9Z",
  linkedin:
    "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.54h.05c.53-.95 1.83-1.95 3.77-1.95 3.98 0 4.78 2.66 4.78 5.96V21h-4v-5.05c0-1.2-.02-2.75-1.68-2.75-1.68 0-1.94 1.3-1.94 2.66V21h-4V9.75Z",
  github:
    "M12 .3a12 12 0 0 0-3.79 23.4c.6.1.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.69.82.57A12 12 0 0 0 12 .3Z",
  phone:
    "M6.6 2.5 9.5 3l1.2 4.6-2.2 1.9a13 13 0 0 0 6 6l1.9-2.2 4.6 1.2.5 2.9c.2 1.8-1 3.6-2.9 3.6A15.6 15.6 0 0 1 3 5.4c0-1.900 1.800-3.100 3.600-2.900Z",
};

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;

  if (!isLocale(lang)) {
    notFound();
  }

  const t = getDictionary(lang);
  const projects = getAllProjects(lang);

  return (
    <>
      <HomeBootController />
      <HomeScrollMemory />
      {/* The intro lands on the real name only while both share the same
          padding, eyebrow height and name classes as the #top section. */}
      <div aria-hidden="true" className="boot-sequence">
        <div className={`boot-sequence__positioner boot-shake ${heroPadding}`}>
          <div className="mx-auto max-w-3xl text-center">
            <div className="h-4" />
            <div className="mt-6 max-w-3xl text-[3.6rem] font-black leading-[0.95] tracking-[-0.04em] text-balance sm:text-[5.4rem]">
              <span className="boot-name">
                <HeroNameCharacters animated />
                <span className="boot-laser" />
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* Hangs from the menu bar at the top right and stays there while the page
          scrolls. It sits in front of #projects, and behind the text and
          cards of the other sections (z-20) so they stay readable. It shrinks
          on short windows to stay off the project drawings. The
          earlier picture is still at /assets/robot.png (1536 x 1024). */}
      <div
        aria-hidden="true"
        className="boot-shake pointer-events-none fixed end-[1.5vw] top-16 z-10 hidden w-[23vw] max-w-[min(34rem,max(14rem,80svh-20.6rem))] lg:block xl:w-[27vw]"
      >
        <svg
          aria-hidden="true"
          className="figure-layer block h-auto w-full"
          viewBox="-16 0 532 358"
        >
          {surgicalRobot.map(({ d, tone }, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing; shapes never move.
            <path className={`fig-${tone}`} d={d} key={index} />
          ))}
        </svg>
      </div>
      <main id="main-content">
        <section
          className={`theme-black scroll-mt-20 min-h-[calc(100svh-4rem)] bg-background pb-20 text-foreground ${heroPadding}`}
          id="top"
        >
          <div className="boot-shake relative z-20 mx-auto max-w-3xl text-center">
            {/* As tall as the intro's small line, and the text grows upwards out
                of it, so the name stays where the intro lands. */}
            <div className="relative h-4">
              <p className="absolute inset-x-0 bottom-1.5 font-mono text-[0.8rem] font-bold uppercase tracking-[0.12em] text-accent sm:text-lg sm:tracking-[0.2em]">
                {t.hero.eyebrow}
              </p>
            </div>
            <h1
              aria-label={heroName}
              className="hero-name--static mt-6 max-w-3xl text-[3.6rem] font-black leading-[0.95] tracking-[-0.04em] text-balance text-foreground sm:text-[5.4rem]"
            >
              <HeroNameCharacters />
            </h1>
            <p className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-muted text-pretty sm:text-xl sm:leading-9">
              {t.hero.intro}
            </p>
            {/* From lg up the photo leaves the flow and sits level with the name,
                which stays centred for the intro. */}
            <div className="mx-auto mt-10 lg:absolute lg:end-[calc(50%+var(--photo-offset))] lg:top-[5.1rem] lg:mt-0 lg:size-(--photo-size) lg:-translate-y-1/2">
              <Image
                alt={t.about.portraitAlt}
                className="mx-auto size-52 rounded-full bg-white object-cover object-top lg:size-full"
                height={1355}
                sizes="20rem"
                src="/assets/me.png"
                width={1161}
              />
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ResumePreviewDialog labels={t.resume} />
              <SmoothScrollLink
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-border px-6 text-sm font-bold text-foreground transition-[border-color,color,transform] hover:border-accent hover:text-accent active:scale-[0.96]"
                href="#projects"
              >
                {t.hero.exploreWork}
              </SmoothScrollLink>
            </div>
            <ul
              aria-label={t.about.links}
              className="mt-8 flex justify-center gap-3"
            >
              {contactLinks.map((link) => (
                <li key={link.label}>
                  <a
                    className="flex size-11 items-center justify-center rounded-full border border-border text-accent transition-colors hover:border-accent-solid hover:bg-accent-solid hover:text-accent-foreground"
                    href={link.href}
                    title={t.contact.labels[link.label]}
                  >
                    <ContactIcon label={link.label} />
                    <span className="sr-only">
                      {t.contact.labels[link.label]}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="skills-heading"
          className="scroll-mt-16"
          id="skills"
        >
          <div className="page-column relative z-20 py-24 sm:py-32">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent">
              {t.skills.eyebrow}
            </p>
            <h2
              className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl"
              id="skills-heading"
            >
              {t.skills.heading}
            </h2>
            <div className="mt-12">
              <SkillGraph labels={t.skills} lang={lang} />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="projects-heading"
          className="theme-black project-grid scroll-mt-16 bg-background text-foreground"
          id="projects"
        >
          <div className="page-column relative py-24 sm:py-32">
            <div className="mb-10">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent">
                {t.projects.eyebrow}
              </p>
              <h2
                className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl"
                id="projects-heading"
              >
                {t.projects.heading}
              </h2>
            </div>
            <ProjectList labels={t.projects} lang={lang} projects={projects} />
          </div>
        </section>

        <section
          aria-labelledby="experience-heading"
          className="scroll-mt-24 border-t border-border"
          id="experience"
        >
          <div className="page-column relative z-20 py-24 sm:py-32">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent">
              {t.experience.eyebrow}
            </p>
            <h2
              className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl"
              id="experience-heading"
            >
              {t.experience.heading}
            </h2>
            <Experience labels={t.experience} lang={lang} />
          </div>
        </section>

        <section
          aria-labelledby="contact-heading"
          className="scroll-mt-24 border-t border-border bg-surface"
          id="contact"
        >
          <div className="page-column relative z-20 grid gap-12 py-24 sm:py-32 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent">
                {t.contact.eyebrow}
              </p>
              <h2
                className="mt-4 text-3xl font-black tracking-tight text-balance text-foreground sm:text-4xl"
                id="contact-heading"
              >
                {t.contact.heading}
              </h2>
              <p className="mt-6 max-w-md leading-7 text-muted text-pretty">
                {t.contact.intro}
              </p>
            </div>

            <address className="not-italic">
              <ul className="divide-y divide-border border-y border-border">
                {contactLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      className="group flex items-center gap-4 py-5 sm:gap-6"
                      href={link.href}
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-colors group-hover:bg-accent-solid group-hover:text-accent-foreground">
                        <ContactIcon label={link.label} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm text-muted">
                          {t.contact.labels[link.label]}
                        </span>
                        <span className="block wrap-anywhere text-base font-bold text-foreground transition-colors group-hover:text-accent sm:text-xl">
                          {link.value}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </address>
          </div>
        </section>
      </main>
    </>
  );
}
