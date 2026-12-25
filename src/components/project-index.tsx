"use client";

import Link from "next/link";
import {
  type CSSProperties,
  type MouseEvent,
  useRef,
  useState,
  ViewTransition,
} from "react";
import type { Dictionary } from "@/lib/dictionaries";

export type IndexedProject = {
  slug: string;
  href: string;
  title: string;
  /** Short name for the list. */
  name: string;
  description: string;
  date: string;
  year: string;
  cover?: string;
  coverAlt: string;
  /** Names of the drawing's parts, bottom first; empty without a drawing. */
  parts: string[];
};

const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
const openMs = 750;
const closeMs = 450;

function wantsStillness() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The project's exploded drawing, or its photo, or its initials. */
function Figure({
  project,
  explode,
  focusPart = null,
  instant = false,
  className = "",
}: {
  project: IndexedProject;
  /** 0 is assembled, 1 is fully apart. */
  explode: number;
  focusPart?: number | null;
  /** Follow the slider or pointer directly instead of easing. */
  instant?: boolean;
  className?: string;
}) {
  if (project.parts.length === 0) {
    return project.cover ? (
      // biome-ignore lint/performance/noImgElement: Covers may be local or remote authored media.
      <img
        alt=""
        className={`${className} rounded-2xl object-cover`}
        loading="lazy"
        src={project.cover}
      />
    ) : (
      <span
        aria-hidden="true"
        className={`${className} flex items-center justify-center text-[8rem] font-black tracking-tighter text-accent`}
      >
        {project.name.slice(0, 2)}
      </span>
    );
  }
  const dimmed = Object.fromEntries(
    project.parts.map((_, index) => [
      `--part-${index}`,
      focusPart === null || focusPart === index ? 1 : 0.18,
    ]),
  );
  return (
    <svg
      aria-hidden="true"
      className={`project-figure ${className}`}
      data-instant={instant}
      style={{ "--explode": explode, ...dimmed } as CSSProperties}
      viewBox="-250 -250 500 500"
    >
      <use href={`#figure-${project.slug}`} />
    </svg>
  );
}

/**
 * All projects as a list beside a drawing board. Pressing one makes the board
 * take over the screen and the drawing come apart.
 */
export function ProjectIndex({
  labels,
  projects,
}: {
  labels: Dictionary["projects"];
  projects: IndexedProject[];
}) {
  const [active, setActive] = useState(0);
  const [scrub, setScrub] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [explode, setExplode] = useState(0);
  const [sliding, setSliding] = useState(false);
  const [focusPart, setFocusPart] = useState<number | null>(null);

  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  const busy = useRef(false);
  const timer = useRef(0);

  const project = projects[active];

  /** Assembles the drawing, then takes it apart after `delay`. */
  function playApart(delay: number) {
    window.clearTimeout(timer.current);
    setSliding(false);
    setFocusPart(null);
    setExplode(0);
    timer.current = window.setTimeout(() => setExplode(1), delay);
  }

  /** Grows the dialog out of `from`, or shrinks it back in. */
  function morph(from: HTMLElement, direction: "normal" | "reverse") {
    const element = dialog.current;
    const rect = from.getBoundingClientRect();
    const figure = element?.querySelector("[data-figure]");
    if (!element || wantsStillness()) {
      return null;
    }
    const options: KeyframeAnimationOptions = {
      duration: direction === "normal" ? openMs : closeMs,
      easing: ease,
      direction,
      fill: "both",
    };
    const right = element.clientWidth - rect.right;
    const bottom = element.clientHeight - rect.bottom;
    if (figure) {
      // The drawing travels with the board, so it reads as one object.
      const to = figure.getBoundingClientRect();
      const size = Math.min(rect.width, rect.height);
      const x = rect.left + rect.width / 2 - (to.left + to.width / 2);
      const y = rect.top + rect.height / 2 - (to.top + to.height / 2);
      const scale = size / Math.min(to.width, to.height);
      figure.animate(
        [
          { transform: `translate(${x}px, ${y}px) scale(${scale})` },
          { transform: "none" },
        ],
        { ...options, fill: "none" },
      );
    }
    return element.animate(
      [
        {
          clipPath: `inset(${rect.top}px ${right}px ${bottom}px ${rect.left}px round 1.5rem)`,
        },
        { clipPath: "inset(0px 0px 0px 0px round 0rem)" },
      ],
      options,
    );
  }

  function openProject(index: number, from: HTMLElement) {
    if (busy.current) {
      return;
    }
    origin.current = from;
    setActive(index);
    setScrub(null);
    setOpen(true);
    playApart(380);
    dialog.current?.showModal();
    // Otherwise the slider takes the focus, and the arrow keys with it.
    dialog.current?.focus();
    // The next frame has the chosen project's content in the dialog.
    requestAnimationFrame(() => {
      const animation = morph(from, "normal");
      animation?.finished.then(() => animation.cancel()).catch(() => {});
    });
  }

  async function closeProject() {
    if (busy.current || !dialog.current?.open) {
      return;
    }
    busy.current = true;
    window.clearTimeout(timer.current);
    setSliding(false);
    setFocusPart(null);
    setExplode(0);
    setOpen(false);
    const animation = origin.current ? morph(origin.current, "reverse") : null;
    await animation?.finished.catch(() => {});
    dialog.current.close();
    animation?.cancel();
    busy.current = false;
  }

  function step(by: number) {
    setActive((active + by + projects.length) % projects.length);
    playApart(260);
  }

  const boardButton =
    "inline-flex min-h-12 items-center justify-center rounded-full border border-border px-5 text-sm font-bold transition-colors hover:border-accent hover:text-accent";

  return (
    <div className="lg:grid lg:min-h-[40rem] lg:grid-cols-2 lg:gap-12">
      <ul className="grid grid-cols-2 lg:flex lg:flex-col lg:justify-center">
        {projects.map((item, index) => (
          <li
            className="border-border not-last:border-b odd:not-last:border-e max-lg:odd:pe-4 max-lg:even:ps-4 lg:odd:not-last:border-e-0"
            key={item.slug}
          >
            <Link
              aria-haspopup="dialog"
              className="group flex h-full flex-col gap-1 py-4 outline-offset-4 transition-colors lg:min-h-16 lg:flex-row lg:items-baseline lg:gap-6 lg:py-5"
              data-active={index === active}
              href={item.href}
              onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                // Modified clicks still open the project's page in a new tab.
                if (
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                ) {
                  return;
                }
                event.preventDefault();
                const board = document.getElementById("project-board");
                openProject(
                  index,
                  board?.offsetParent ? board : event.currentTarget,
                );
              }}
              onFocus={() => setActive(index)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  setActive(index);
                }
              }}
            >
              <Figure
                className="aspect-square w-full lg:hidden"
                explode={0.35}
                project={item}
              />
              <span className="font-black leading-tight tracking-tight transition-colors duration-300 lg:text-4xl lg:text-subtle lg:group-data-[active=true]:text-foreground">
                {item.name}
              </span>
              <span className="text-sm text-subtle transition-colors lg:ms-auto lg:group-data-[active=true]:text-accent">
                {item.year}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* biome-ignore lint/a11y/noStaticElementInteractions: a mouse shortcut; the list's links open the same view. */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the list's links are the keyboard route. */}
      <div
        className="relative hidden cursor-pointer lg:block"
        id="project-board"
        onClick={(event) => openProject(active, event.currentTarget)}
        onPointerLeave={() => setScrub(null)}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setScrub(
            Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
          );
        }}
      >
        {projects.map((item, index) => (
          <div
            className="absolute inset-0 flex items-center justify-center pb-12 transition-opacity duration-500 data-[active=false]:opacity-0"
            data-active={index === active}
            key={item.slug}
          >
            <Figure
              className="size-full max-h-[48rem]"
              explode={index === active ? (scrub ?? 0.45) : 0}
              project={item}
            />
          </div>
        ))}
        <p className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-sm text-subtle">
          {labels.boardHint}
        </p>
      </div>

      <dialog
        aria-labelledby="project-dialog-title"
        className="project-dialog project-grid outline-none theme-black m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-background p-0 text-foreground backdrop:bg-transparent"
        data-open={open}
        onCancel={(event) => {
          event.preventDefault();
          closeProject();
        }}
        onKeyDown={(event) => {
          // The slider uses the arrow keys itself.
          if (event.target instanceof HTMLInputElement) {
            return;
          }
          if (event.key === "ArrowRight") {
            step(1);
          } else if (event.key === "ArrowLeft") {
            step(-1);
          }
        }}
        ref={dialog}
        tabIndex={-1}
      >
        <div className="mx-auto grid min-h-full max-w-[100rem] items-center gap-6 px-6 pt-20 pb-10 sm:px-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14 lg:py-12">
          <div data-figure="">
            <Figure
              className="mx-auto h-[44dvh] w-full lg:h-[84dvh]"
              explode={explode}
              focusPart={focusPart}
              instant={sliding}
              key={project.slug}
              project={project}
            />
          </div>
          <div className="project-panel" key={project.slug}>
            <p className="text-sm text-accent">{project.date}</p>
            <h3
              className="mt-3 text-4xl font-black leading-[1.05] tracking-tight text-balance sm:text-5xl xl:text-6xl"
              id="project-dialog-title"
            >
              {project.title}
            </h3>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted text-pretty">
              {project.description}
            </p>
            {project.parts.length > 0 ? (
              <div className="mt-8 max-w-xl">
                <label className="flex items-center gap-4 text-sm font-bold">
                  {labels.takeApart}
                  <input
                    className="h-11 flex-1 cursor-ew-resize accent-accent-solid"
                    max={1}
                    min={0}
                    onChange={(event) => {
                      window.clearTimeout(timer.current);
                      setSliding(true);
                      setExplode(Number(event.target.value));
                    }}
                    step={0.01}
                    type="range"
                    value={explode}
                  />
                </label>
                <ul className="mt-2">
                  {[...project.parts.entries()]
                    .reverse()
                    .map(([index, part]) => (
                      <li key={part}>
                        <button
                          aria-pressed={focusPart === index}
                          className="min-h-11 w-full border-t border-border text-start transition-[color,padding] duration-300 hover:ps-2 hover:text-accent aria-pressed:ps-2 aria-pressed:text-accent"
                          onClick={() => setFocusPart(index)}
                          onPointerEnter={(event) => {
                            if (event.pointerType === "mouse") {
                              setFocusPart(index);
                            }
                          }}
                          onPointerLeave={(event) => {
                            if (event.pointerType === "mouse") {
                              setFocusPart(null);
                            }
                          }}
                          type="button"
                        >
                          {part}
                        </button>
                      </li>
                    ))}
                </ul>
                <p className="mt-3 text-xs text-subtle">
                  {labels.illustration}
                </p>
              </div>
            ) : null}
            {project.cover && project.parts.length > 0 ? (
              <ViewTransition
                default="none"
                name={`project-cover-${project.slug}`}
                share="project-cover"
              >
                {/* biome-ignore lint/performance/noImgElement: Covers may be local or remote authored media. */}
                <img
                  alt={project.coverAlt}
                  className="mt-6 aspect-video w-full max-w-xs rounded-xl object-cover"
                  loading="lazy"
                  src={project.cover}
                />
              </ViewTransition>
            ) : null}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent-solid px-6 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent-solid-hover"
                href={project.href}
              >
                {labels.fullStory}
              </Link>
              <button
                className={boardButton}
                onClick={() => step(-1)}
                type="button"
              >
                {labels.previous}
              </button>
              <button
                className={boardButton}
                onClick={() => step(1)}
                type="button"
              >
                {labels.next}
              </button>
            </div>
          </div>
        </div>
        <button
          className={`${boardButton} fixed end-5 top-5 bg-background`}
          onClick={closeProject}
          type="button"
        >
          {labels.close}
        </button>
      </dialog>
    </div>
  );
}
