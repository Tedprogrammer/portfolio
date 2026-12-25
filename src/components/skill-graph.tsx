"use client";

import Link from "next/link";
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Dictionary } from "@/lib/dictionaries";
import { type Locale, localePath } from "@/lib/i18n";
import {
  allSkills,
  byLevel,
  type DisciplineId,
  disciplines,
  type FlatSkill,
  type Level,
  type Skill,
  type SourceId,
  sources,
} from "@/lib/skills";

type Labels = Dictionary["skills"];

type Focus =
  | { type: "skill"; id: string }
  | { type: "discipline"; id: DisciplineId }
  | { type: "source"; id: SourceId }
  | { type: "level"; id: number }
  | null;

const views = ["graph", "tree", "bars"] as const;
const sorts = ["high", "low", "name", "discipline"] as const;
const levels = [1, 2, 3, 4, 5, 0];
const sourceEntries = Object.entries(sources) as Array<
  [SourceId, (typeof sources)[SourceId]]
>;
const focusEvent = "skill-graph-focus";

function skillName(skill: Skill, lang: Locale) {
  return lang === "vi" ? (skill.vi ?? skill.name) : skill.name;
}

/** Half steps count towards the level below: 2.5 is listed under level 2. */
function levelBucket(level: Level | null) {
  return Math.floor(level ?? 0);
}

function matches(skill: FlatSkill, focus: Focus, query: string) {
  if (query) {
    const needle = query.toLocaleLowerCase();
    const haystack = [
      skill.name,
      skill.vi ?? "",
      ...skill.used.flatMap((id) => Object.values(sources[id].name)),
    ];
    return haystack.some((text) => text.toLocaleLowerCase().includes(needle));
  }

  switch (focus?.type) {
    case "discipline":
      return skill.discipline.id === focus.id;
    case "source":
      return skill.used.includes(focus.id);
    case "level":
      return levelBucket(skill.level) === focus.id;
    default:
      return true;
  }
}

/** A button elsewhere on the page that opens the graph on one job or project. */
export function SkillGraphLink({
  source,
  children,
}: {
  source: SourceId;
  children: React.ReactNode;
}) {
  return (
    <button
      className="min-h-11 text-sm font-bold text-accent underline-offset-4 hover:underline"
      onClick={() => {
        window.dispatchEvent(new CustomEvent(focusEvent, { detail: source }));
        document.getElementById("skills")?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
      }}
      type="button"
    >
      {children}
    </button>
  );
}

function Chip({
  active,
  color,
  onClick,
  children,
}: {
  active: boolean;
  color?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      aria-pressed={active}
      className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-bold transition-colors ${
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-background text-foreground hover:border-accent hover:text-accent"
      }`}
      onClick={onClick}
      type="button"
    >
      {color ? <Dot color={color} /> : null}
      {children}
    </button>
  );
}

function Dot({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="size-2.5 shrink-0 rounded-full ring-1 ring-background"
      style={{ background: color }}
    />
  );
}

function Pips({ level, color }: { level: Level | null; color: string }) {
  return (
    <span aria-hidden="true" className="flex gap-0.5">
      {[0, 1, 2, 3, 4].map((step) => (
        <span className="h-1.5 w-4 rounded-sm bg-border" key={step}>
          <span
            className="block h-full rounded-sm"
            style={{
              background: color,
              width: `${Math.min(1, Math.max(0, (level ?? 0) - step)) * 100}%`,
            }}
          />
        </span>
      ))}
    </span>
  );
}

// ---------------------------------------------------------------- Graph view

const half = 700;
const radius = { discipline: 140, skill: 270, child: 505 };

type Node = {
  key: string;
  x: number;
  y: number;
  angle: number;
  color: string;
  /** Path from the parent node. */
  path: string;
  discipline?: (typeof disciplines)[number];
  skill?: FlatSkill;
};

function polar(angle: number, distance: number) {
  // Rounded so the server and every browser render identical markup.
  return {
    x: Math.round(Math.cos(angle) * distance * 10) / 10,
    y: Math.round(Math.sin(angle) * distance * 10) / 10,
  };
}

function branch(fromAngle: number, from: number, toAngle: number, to: number) {
  const start = polar(fromAngle, from);
  const end = polar(toAngle, to);
  const middle = (from + to) / 2;
  const first = polar(fromAngle, middle);
  const second = polar(toAngle, middle);
  return `M${start.x} ${start.y}C${first.x} ${first.y} ${second.x} ${second.y} ${end.x} ${end.y}`;
}

/** With a language, branches leave room for the names; without, no gaps. */
function layout(lang?: Locale): Node[] {
  const gap = 0.8;
  const weight = (skill: Skill) => Math.max(1.2, skill.children?.length ?? 0);
  const total = disciplines.reduce(
    (sum, { skills }) =>
      sum +
      gap +
      (skills as Skill[]).reduce((inner, skill) => inner + weight(skill), 0),
    0,
  );
  const step = (Math.PI * 2) / total;
  const nodes: Node[] = [];
  let cursor = -Math.PI / 2;

  for (const discipline of disciplines) {
    const { color } = discipline;
    const groups = discipline.skills as Skill[];
    const span = groups.reduce((sum, skill) => sum + weight(skill), 0) * step;
    const angle = cursor + span / 2;
    nodes.push({
      key: discipline.id,
      ...polar(angle, radius.discipline),
      angle,
      color,
      path: branch(angle, 0, angle, radius.discipline),
      discipline,
    });

    for (const group of groups) {
      const groupSpan = weight(group) * step;
      const groupAngle = cursor + groupSpan / 2;
      nodes.push({
        key: group.name,
        ...polar(groupAngle, radius.skill),
        angle: groupAngle,
        color,
        path: branch(angle, radius.discipline, groupAngle, radius.skill),
        skill: allSkills.find(({ name }) => name === group.name),
      });

      // Branches leave from the far end of the name, so no line runs behind it.
      // The width is a guess from the letter count; the white outline on the
      // text covers any difference.
      const nameEnd = lang
        ? Math.min(
            radius.child - 50,
            radius.skill +
              28 +
              skillName(group, lang).length * (lang === "vi" ? 9.2 : 8.3),
          )
        : radius.skill;
      const children = group.children ?? [];
      children.forEach((child, index) => {
        const childAngle =
          cursor + (groupSpan * (index + 0.5)) / children.length;
        nodes.push({
          key: child.name,
          ...polar(childAngle, radius.child),
          angle: childAngle,
          color,
          path: branch(groupAngle, nameEnd, childAngle, radius.child),
          skill: allSkills.find(({ name }) => name === child.name),
        });
      });
      cursor += groupSpan;
    }
    cursor += gap * step;
  }

  return nodes;
}

const nodes = layout();
const layouts = { en: layout("en"), vi: layout("vi") };

function Graph({
  focus,
  isActive,
  labels,
  lang,
  onFocus,
}: {
  focus: Focus;
  isActive: (skill: FlatSkill) => boolean;
  labels: Labels;
  lang: Locale;
  onFocus: (focus: Focus) => void;
}) {
  const [camera, setCamera] = useState({ zoom: 1, x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const size = half / camera.zoom;

  function zoomBy(factor: number) {
    setCamera((current) => {
      const zoom = Math.min(4, Math.max(1, current.zoom * factor));
      return zoom === 1 ? { zoom, x: 0, y: 0 } : { ...current, zoom };
    });
  }

  function handleMove(event: PointerEvent<SVGSVGElement>) {
    const start = drag.current;
    if (!start || camera.zoom === 1) {
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < 5) {
      return;
    }
    if (!start.moved) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const scale = (size * 2) / event.currentTarget.clientWidth;
    const clamp = (value: number) => Math.min(half, Math.max(-half, value));
    drag.current = { x: event.clientX, y: event.clientY, moved: true };
    setCamera((current) => ({
      ...current,
      x: clamp(current.x - dx * scale),
      y: clamp(current.y - dy * scale),
    }));
  }

  function nodeProps(next: Focus, label: string) {
    return {
      "aria-label": label,
      className:
        "cursor-pointer outline-none [&:focus-visible>circle]:stroke-foreground [&:focus-visible>circle]:stroke-[4] [&:hover>text]:fill-accent",
      onClick: () => {
        if (!drag.current?.moved) {
          onFocus(next);
        }
      },
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onFocus(next);
        }
      },
      role: "button",
      tabIndex: 0,
    };
  }

  return (
    <div className="relative">
      {/* biome-ignore lint/a11y/useSemanticElements: an SVG group of buttons has no HTML equivalent. */}
      <svg
        aria-label={labels.views.graph}
        className="block aspect-square w-full select-none"
        onPointerDown={(event) => {
          drag.current = { x: event.clientX, y: event.clientY, moved: false };
        }}
        onPointerLeave={() => {
          if (!drag.current?.moved) {
            drag.current = null;
          }
        }}
        onPointerMove={(event) => {
          if (event.buttons) {
            handleMove(event);
          }
        }}
        role="group"
        style={{ touchAction: camera.zoom > 1 ? "none" : "pan-y" }}
        viewBox={`${camera.x - size} ${camera.y - size} ${size * 2} ${size * 2}`}
      >
        {layouts[lang].map((node) => {
          const active = node.skill ? isActive(node.skill) : true;
          return (
            <path
              d={node.path}
              fill="none"
              key={node.key}
              opacity={active ? 0.45 : 0.07}
              stroke={node.color}
              strokeWidth={1.5}
            />
          );
        })}
        {layouts[lang].map((node) => {
          const { skill } = node;
          if (!skill) {
            return null;
          }
          const degrees = (node.angle * 180) / Math.PI;
          const flipped = Math.cos(node.angle) < 0;
          const dot = 5 + (skill.level ?? 0) * 1.6;
          const selected = focus?.type === "skill" && focus.id === skill.name;
          return (
            <g
              key={node.key}
              opacity={isActive(skill) ? 1 : 0.16}
              transform={`translate(${node.x} ${node.y})`}
              {...nodeProps(
                { type: "skill", id: skill.name },
                `${skillName(skill, lang)}, ${skill.level ?? labels.unrated}`,
              )}
            >
              <circle
                fill={skill.level === null ? "var(--background)" : node.color}
                r={dot}
                stroke={selected ? "var(--foreground)" : node.color}
                strokeWidth={selected ? 4 : 2}
              />
              <text
                className="fill-foreground"
                dominantBaseline="central"
                fontSize={skill.parent ? 16 : 17}
                fontWeight={skill.parent ? 400 : 700}
                paintOrder="stroke"
                stroke="var(--background)"
                strokeLinejoin="round"
                strokeWidth={6}
                textAnchor={flipped ? "end" : "start"}
                transform={`rotate(${(degrees + (flipped ? 180 : 0)).toFixed(2)})`}
                x={flipped ? -dot - 6 : dot + 6}
              >
                {skillName(skill, lang)}
              </text>
            </g>
          );
        })}
        <circle className="fill-foreground" r={34} />
        <text
          className="fill-background"
          dominantBaseline="central"
          fontSize={19}
          fontWeight={900}
          textAnchor="middle"
        >
          Ted
        </text>
        {layouts[lang].map(({ key, x, y, color, discipline }) =>
          discipline ? (
            <g
              key={key}
              transform={`translate(${x} ${y})`}
              {...nodeProps(
                { type: "discipline", id: discipline.id },
                discipline.name[lang],
              )}
            >
              <circle fill={color} r={15} stroke="var(--background)" />
              <text
                className="fill-foreground"
                fontSize={23}
                fontWeight={900}
                paintOrder="stroke"
                stroke="var(--background)"
                strokeLinejoin="round"
                strokeWidth={14}
                textAnchor="middle"
                y={39}
              >
                {discipline.name[lang]}
              </text>
            </g>
          ) : null,
        )}
      </svg>
      <div className="absolute end-3 top-3 flex flex-col gap-1.5">
        {(
          [
            ["+", labels.zoomIn, () => zoomBy(1.5)],
            ["−", labels.zoomOut, () => zoomBy(1 / 1.5)],
          ] as const
        ).map(([symbol, label, onClick]) => (
          <button
            aria-label={label}
            className="flex size-11 items-center justify-center rounded-full border border-border bg-background text-lg font-bold hover:border-accent hover:text-accent"
            key={symbol}
            onClick={onClick}
            type="button"
          >
            {symbol}
          </button>
        ))}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------- Tree view

function Tree({
  focus,
  isActive,
  labels,
  lang,
  onFocus,
}: Parameters<typeof Graph>[0]) {
  function row(skill: FlatSkill) {
    const selected = focus?.type === "skill" && focus.id === skill.name;
    const name = skillName(skill, lang);
    return (
      <button
        aria-pressed={selected}
        className={`flex min-h-14 w-full items-center gap-3 rounded-xl border bg-background p-2.5 text-start transition-[border-color,opacity] hover:border-accent ${
          selected ? "border-accent ring-1 ring-accent" : "border-border"
        } ${isActive(skill) ? "" : "opacity-35"}`}
        onClick={() => onFocus({ type: "skill", id: skill.name })}
        type="button"
      >
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-black text-white"
          style={{ background: skill.discipline.color }}
        >
          {name.replace(/[^\p{L}\p{N}+]/gu, "").slice(0, 2)}
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-bold leading-tight">{name}</span>
          <span className="mt-1.5 flex items-center gap-2 font-mono text-xs text-subtle">
            {skill.level === null
              ? labels.unrated
              : `${labels.levelShort} ${skill.level}`}
            {skill.level === null ? null : (
              <Pips color={skill.discipline.color} level={skill.level} />
            )}
          </span>
        </span>
      </button>
    );
  }

  return (
    <div className="space-y-10 p-5 sm:p-6">
      {disciplines.map((discipline) => {
        const groups = allSkills.filter(
          (skill) => skill.discipline.id === discipline.id && !skill.parent,
        );
        const childrenOf = (group: FlatSkill) =>
          allSkills.filter((skill) => skill.parent === group.name);
        const family = (group: FlatSkill) => [group, ...childrenOf(group)];
        // A selected skill keeps its whole discipline on screen for context.
        const visible = groups.filter((group) =>
          focus?.type === "skill"
            ? groups.some((other) =>
                family(other).some(({ name }) => name === focus.id),
              )
            : family(group).some(isActive),
        );
        if (visible.length === 0) {
          return null;
        }
        return (
          <section key={discipline.id}>
            <h3 className="mb-4 flex items-center gap-2.5 text-lg font-black tracking-tight">
              <Dot color={discipline.color} />
              {discipline.name[lang]}
            </h3>
            <div className="gap-5 sm:columns-2 xl:columns-3">
              {visible.map((group) => (
                <div className="mb-5 break-inside-avoid" key={group.name}>
                  {row(group)}
                  <ul className="ms-4 border-s border-border">
                    {childrenOf(group).map((child) => (
                      <li className="ps-4 pt-2" key={child.name}>
                        {row(child)}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

// ----------------------------------------------------------------- Bars view

function Bars({
  focus,
  isActive,
  labels,
  lang,
  onFocus,
}: Parameters<typeof Graph>[0]) {
  const [sort, setSort] = useState<(typeof sorts)[number]>("high");
  const rows = allSkills.filter(
    (skill) => focus?.type === "skill" || isActive(skill),
  );

  // "discipline" keeps the order of the data file, which is already grouped.
  if (sort === "high") {
    rows.sort(byLevel);
  } else if (sort === "low") {
    rows.sort((first, second) => byLevel(second, first));
  } else if (sort === "name") {
    rows.sort((first, second) =>
      skillName(first, lang).localeCompare(skillName(second, lang), lang),
    );
  }

  return (
    <div className="p-5 sm:p-6">
      <div className="flex flex-wrap gap-2">
        {sorts.map((option) => (
          <Chip
            active={sort === option}
            key={option}
            onClick={() => setSort(option)}
          >
            {labels.sorts[option]}
          </Chip>
        ))}
      </div>
      <ul className="mt-5 max-h-[44rem] overflow-y-auto pe-2">
        {rows.map((skill) => {
          const selected = focus?.type === "skill" && focus.id === skill.name;
          return (
            <li key={skill.name}>
              <button
                aria-pressed={selected}
                className={`grid min-h-9 w-full grid-cols-[8.5rem_1fr_2rem] items-center gap-3 rounded-md px-2 text-start text-sm hover:bg-surface sm:grid-cols-[13rem_1fr_2rem] ${
                  selected ? "bg-surface font-bold" : ""
                }`}
                onClick={() => onFocus({ type: "skill", id: skill.name })}
                type="button"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Dot color={skill.discipline.color} />
                  <span className="truncate">{skillName(skill, lang)}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="h-3 rounded-sm bg-[repeating-linear-gradient(to_right,var(--border)_0_1px,transparent_1px_20%)]"
                >
                  <span
                    className="block h-full rounded-sm"
                    style={{
                      background: skill.discipline.color,
                      width: `${(skill.level ?? 0) * 20}%`,
                    }}
                  />
                </span>
                <span className="text-end font-mono text-xs text-subtle">
                  {skill.level ?? "–"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// -------------------------------------------------------------- Detail panel

function SkillButtons({
  skills,
  lang,
  onFocus,
  showLevel = true,
}: {
  skills: FlatSkill[];
  lang: Locale;
  onFocus: (focus: Focus) => void;
  showLevel?: boolean;
}) {
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {skills.map((skill) => (
        <li key={skill.name}>
          <button
            className="inline-flex min-h-8 items-center gap-2 rounded-full border border-border bg-background px-3 text-xs font-bold hover:border-accent hover:text-accent"
            onClick={() => onFocus({ type: "skill", id: skill.name })}
            type="button"
          >
            <Dot color={skill.discipline.color} />
            {skillName(skill, lang)}
            {showLevel && (
              <span className="font-mono text-subtle">
                {skill.level ?? "–"}
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Details({
  focus,
  isActive,
  labels,
  lang,
  onFocus,
}: Parameters<typeof Graph>[0]) {
  const heading = "mt-7 text-sm font-bold text-subtle";

  if (focus?.type === "skill") {
    const skill = allSkills.find(({ name }) => name === focus.id);
    if (!skill) {
      return null;
    }
    const related = allSkills.filter(
      ({ name, parent }) => parent === skill.name || name === skill.parent,
    );
    const { color } = skill.discipline;
    return (
      <>
        <p className="flex items-center gap-2 text-sm text-subtle">
          <Dot color={color} />
          {skill.discipline.name[lang]}
        </p>
        <h3 className="mt-2 text-2xl font-black tracking-tight">
          {skillName(skill, lang)}
        </h3>
        <div className="mt-4 flex items-center gap-3 font-mono text-sm">
          <Pips color={color} level={skill.level} />
          {skill.level === null ? labels.unrated : `${skill.level} / 5`}
        </div>
        <p className="mt-3 text-sm leading-6 text-muted">
          {skill.level === null
            ? labels.unratedMeaning
            : `${labels.levels[levelBucket(skill.level) - 1].name}: ${labels.levels[levelBucket(skill.level) - 1].meaning}`}
        </p>
        {related.length > 0 ? (
          <>
            <h4 className={heading}>{labels.related}</h4>
            <SkillButtons lang={lang} onFocus={onFocus} skills={related} />
          </>
        ) : null}
        <h4 className={heading}>{labels.usedIn}</h4>
        {skill.used.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {skill.used.map((id) => (
              <li key={id}>
                <Chip
                  active={false}
                  onClick={() => onFocus({ type: "source", id })}
                >
                  {sources[id].name[lang]}
                </Chip>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">{labels.notUsed}</p>
        )}
      </>
    );
  }

  if (focus) {
    const found = allSkills.filter(isActive).sort(byLevel);
    const source =
      focus.type === "source"
        ? (sources[focus.id] as {
            name: Record<Locale, string>;
            slug?: string;
            href?: string;
          })
        : null;
    const title = source
      ? source.name[lang]
      : focus.type === "discipline"
        ? disciplines.find(({ id }) => id === focus.id)?.name[lang]
        : focus.type === "level" && focus.id > 0
          ? `${labels.levelShort} ${focus.id}: ${labels.levels[focus.id - 1].name}`
          : labels.unrated;
    return (
      <>
        <h3 className="text-2xl font-black tracking-tight">{title}</h3>
        <p className="mt-2 text-sm text-muted">
          {found.length} {labels.skillCount}
        </p>
        {source?.slug || source?.href ? (
          <Link
            className="mt-4 inline-flex min-h-11 items-center rounded-full bg-accent-solid px-5 text-sm font-bold text-accent-foreground hover:bg-accent-solid-hover"
            href={
              source.slug
                ? localePath(lang, `/projects/${source.slug}`)
                : (source.href ?? "")
            }
          >
            {labels.openProject}
          </Link>
        ) : null}
        <SkillButtons lang={lang} onFocus={onFocus} skills={found} />
      </>
    );
  }

  return (
    <>
      <h3 className="text-2xl font-black tracking-tight">
        {labels.overviewTitle}
      </h3>
      <p className="mt-2 text-sm leading-6 text-muted">{labels.overviewBody}</p>
      <h4 className={heading}>{labels.byDiscipline}</h4>
      <ul className="mt-3 space-y-2.5">
        {disciplines.map((discipline) => {
          const skills = allSkills.filter(
            (skill) => skill.discipline.id === discipline.id,
          );
          const rated = skills.filter(({ level }) => level !== null);
          const average =
            rated.reduce((sum, { level }) => sum + (level ?? 0), 0) /
            rated.length;
          return (
            <li
              className="grid grid-cols-[1fr_auto_1.5rem] items-center gap-3 text-sm"
              key={discipline.id}
            >
              <span className="flex items-center gap-2">
                <Dot color={discipline.color} />
                {discipline.name[lang]}
              </span>
              <span className="flex items-center gap-2 font-mono text-xs text-subtle">
                <Pips color={discipline.color} level={average as Level} />
                {average.toFixed(1)}
              </span>
              <span className="text-end font-mono text-xs text-subtle">
                {skills.length}
              </span>
            </li>
          );
        })}
      </ul>
      <h4 className={heading}>{labels.strongest}</h4>
      <SkillButtons
        lang={lang}
        onFocus={onFocus}
        showLevel={false}
        skills={[...allSkills].sort(byLevel).slice(0, 6)}
      />
      <h4 className={heading}>{labels.learningNext}</h4>
      <SkillButtons
        lang={lang}
        onFocus={onFocus}
        skills={allSkills.filter(({ level, children }) =>
          children ? false : (level ?? 0) < 2,
        )}
      />
    </>
  );
}

// ------------------------------------------------------------------- Summary

const strongest = allSkills
  .filter(({ level }) => level !== null)
  .sort(
    (first, second) =>
      byLevel(first, second) || second.used.length - first.used.length,
  )
  .slice(0, 12);

/** Bar segments, strongest first. The lighter the shade, the lower the level. */
const bands = [
  { min: 4, label: "4–5", shade: 1 },
  { min: 3, label: "3", shade: 0.75 },
  { min: 2, label: "2", shade: 0.45 },
  { min: 1, label: "1", shade: 0.2 },
  { min: 0, label: "", shade: 0 },
].map((band, index, all) => ({
  ...band,
  skills: allSkills.filter(({ level }) => {
    const bucket = levelBucket(level);
    return bucket >= band.min && bucket < (all[index - 1]?.min ?? 6);
  }),
}));

const summaryRows = disciplines.map((discipline) => {
  const mine = (skill: FlatSkill) => skill.discipline.id === discipline.id;
  return {
    discipline,
    count: allSkills.filter(mine).length,
    segments: bands.map((band) => ({
      ...band,
      count: band.skills.filter(mine).length,
    })),
  };
});
const largest = Math.max(...summaryRows.map(({ count }) => count));

function bandStyle(shade: number, color: string) {
  return shade === 0
    ? { border: `1px dashed ${color}` }
    : { background: color, opacity: shade };
}

function Summary({
  labels,
  lang,
  onOpen,
}: {
  labels: Labels;
  lang: Locale;
  onOpen: (focus?: Focus) => void;
}) {
  const [hovered, setHovered] = useState<DisciplineId | null>(null);
  const card = "rounded-2xl border border-border bg-background p-6 sm:p-8";
  const heading = "text-sm font-bold text-subtle";
  const bandName = (label: string) =>
    label ? `${labels.levelShort} ${label}` : labels.unrated;
  const totals = [
    [allSkills.length, labels.skillCount],
    [disciplines.length, labels.disciplineCount],
    [
      sourceEntries.filter(([, { kind }]) => kind === "job").length,
      labels.jobCount,
    ],
    [
      sourceEntries.filter(([, { kind }]) => kind === "project").length,
      labels.projectCount,
    ],
  ] as const;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className={`${card} flex flex-col`}>
        <h3 className={heading}>{labels.views.graph}</h3>
        <div className="mt-4 grid flex-1 items-center gap-6 sm:grid-cols-2">
          <button
            aria-label={labels.explore}
            className="mx-auto block w-full max-w-72 rounded-full transition-transform hover:scale-[1.03]"
            onClick={() => onOpen()}
            type="button"
          >
            <svg aria-hidden="true" viewBox="-525 -525 1050 1050">
              {nodes.map(({ key, x, y, color, path, discipline, skill }) => {
                const id = discipline?.id ?? skill?.discipline.id;
                return (
                  <g
                    className="transition-opacity"
                    key={key}
                    opacity={hovered && hovered !== id ? 0.2 : 1}
                  >
                    <path
                      d={path}
                      fill="none"
                      opacity={0.35}
                      stroke={color}
                      strokeWidth={3}
                    />
                    <circle
                      cx={x}
                      cy={y}
                      fill={skill?.level === null ? "var(--background)" : color}
                      r={discipline ? 26 : skill?.parent ? 11 : 17}
                      stroke={color}
                      strokeWidth={3}
                    />
                  </g>
                );
              })}
              <circle className="fill-foreground" r={16} />
            </svg>
          </button>
          <ul>
            {summaryRows.map(({ discipline: { id, name, color }, count }) => (
              <li key={id}>
                <button
                  className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-start text-sm font-bold hover:bg-surface"
                  onBlur={() => setHovered(null)}
                  onClick={() => onOpen({ type: "discipline", id })}
                  onFocus={() => setHovered(id)}
                  onPointerEnter={() => setHovered(id)}
                  onPointerLeave={() => setHovered(null)}
                  type="button"
                >
                  <Dot color={color} />
                  {name[lang]}
                  <span className="ms-auto text-subtle">{count}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <button
          className="mt-6 inline-flex min-h-12 items-center justify-center self-start rounded-full bg-accent-solid px-6 text-sm font-bold text-accent-foreground transition-[background-color,transform] hover:bg-accent-solid-hover active:scale-[0.96]"
          onClick={() => onOpen()}
          type="button"
        >
          {labels.explore}
        </button>
      </div>

      <div className={card}>
        <dl className="flex justify-between gap-3 sm:justify-start sm:gap-9">
          {totals.map(([value, label]) => (
            <div className="flex flex-col-reverse" key={label}>
              <dt className="text-sm text-subtle">{label}</dt>
              <dd className="text-3xl font-black tracking-tight">{value}</dd>
            </div>
          ))}
        </dl>
        <h3 className={`${heading} mt-8`}>{labels.byLevel}</h3>
        <ul className="mt-3">
          {summaryRows.map(({ discipline, count, segments }) => {
            const present = segments.filter((segment) => segment.count > 0);
            return (
              <li
                className="grid min-h-10 grid-cols-[7.5rem_1fr_1.5rem] items-center gap-3 text-sm"
                key={discipline.id}
              >
                <span className="flex items-center gap-2.5">
                  <Dot color={discipline.color} />
                  {discipline.name[lang]}
                </span>
                <span
                  aria-label={present
                    .map(
                      ({ label, count: size }) => `${bandName(label)}: ${size}`,
                    )
                    .join(", ")}
                  className="flex h-3 gap-0.5"
                  role="img"
                  style={{ width: `${(count / largest) * 100}%` }}
                >
                  {present.map(({ label, shade, count: size }) => (
                    <span
                      className="rounded-sm"
                      key={shade}
                      style={{
                        ...bandStyle(shade, discipline.color),
                        flex: `${size} 0 0`,
                      }}
                      title={`${bandName(label)}: ${size}`}
                    />
                  ))}
                </span>
                <span className="text-end font-bold">{count}</span>
              </li>
            );
          })}
        </ul>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-subtle">
          {bands
            .filter(({ skills }) => skills.length > 0)
            .map(({ label, shade }) => (
              <li className="flex items-center gap-2" key={shade}>
                <span
                  aria-hidden="true"
                  className="h-2.5 w-4 rounded-sm"
                  style={bandStyle(shade, "var(--foreground)")}
                />
                {bandName(label)}
              </li>
            ))}
        </ul>
      </div>

      <div className={`${card} lg:col-span-2`}>
        <h3 className={heading}>{labels.strongest}</h3>
        <SkillButtons
          lang={lang}
          onFocus={onOpen}
          showLevel={false}
          skills={strongest}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------- Main

export function SkillGraph({ labels, lang }: { labels: Labels; lang: Locale }) {
  const [view, setView] = useState<(typeof views)[number]>("graph");
  const [focus, setFocus] = useState<Focus>(null);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLElement>(null);

  useEffect(() => {
    // Radial labels are unreadable at phone width, so phones start on the tree,
    // one discipline at a time.
    if (window.matchMedia("(max-width: 639px)").matches) {
      setView("tree");
      setFocus({ type: "discipline", id: disciplines[0].id });
    }

    const open = (event: Event) => {
      setExpanded(true);
      setQuery("");
      setFocus({
        type: "source",
        id: (event as CustomEvent<SourceId>).detail,
      });
    };
    window.addEventListener(focusEvent, open);
    return () => window.removeEventListener(focusEvent, open);
  }, []);

  /** Swaps the summary and the full graph in place, keeping the top in view. */
  function toggle(next: boolean) {
    setExpanded(next);
    requestAnimationFrame(() => {
      root.current?.focus({ preventScroll: true });
      root.current?.scrollIntoView();
    });
  }

  function choose(next: Focus) {
    setQuery("");
    setFocus((current) =>
      current?.type === next?.type && current?.id === next?.id ? null : next,
    );
    // Below lg the details sit under the view, so bring them on screen.
    if (
      next?.type === "skill" &&
      window.matchMedia("(max-width: 1023px)").matches
    ) {
      requestAnimationFrame(() => details.current?.scrollIntoView());
    }
  }

  const selected =
    focus?.type === "skill" && !query
      ? allSkills.find(({ name }) => name === focus.id)
      : undefined;

  function isActive(skill: FlatSkill) {
    if (selected) {
      return (
        skill.name === selected.name ||
        skill.name === selected.parent ||
        skill.parent === selected.name
      );
    }
    return matches(skill, focus, query.trim());
  }

  const viewProps = { focus, isActive, labels, lang, onFocus: choose };
  const filterLabel = "w-24 shrink-0 text-sm font-bold text-subtle";

  const rootProps = {
    className: "scroll-mt-24 outline-none",
    ref: root,
    tabIndex: -1,
  };

  if (!expanded) {
    return (
      <div {...rootProps}>
        <Summary
          labels={labels}
          lang={lang}
          onOpen={(next) => {
            if (next) {
              setQuery("");
              setFocus(next);
            }
            toggle(true);
          }}
        />
      </div>
    );
  }

  return (
    <div {...rootProps}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-3xl leading-7 text-muted">{labels.guide}</p>
        <button
          className="min-h-11 rounded-full border border-border px-5 text-sm font-bold hover:border-accent hover:text-accent"
          onClick={() => {
            setQuery("");
            setFocus(null);
            toggle(false);
          }}
          type="button"
        >
          {labels.collapse}
        </button>
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={filterLabel}>{labels.view}</span>
          {views.map((option) => (
            <Chip
              active={view === option}
              key={option}
              onClick={() => setView(option)}
            >
              {labels.views[option]}
            </Chip>
          ))}
          <input
            aria-label={labels.search}
            className="min-h-11 w-full rounded-full border border-border bg-background px-4 text-base placeholder:text-subtle sm:ms-auto sm:w-72 sm:text-sm"
            onChange={(event) => {
              setFocus(null);
              setQuery(event.target.value);
            }}
            placeholder={labels.search}
            type="search"
            value={query}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={filterLabel}>{labels.discipline}</span>
          {disciplines.map(({ id, name, color }) => (
            <Chip
              active={focus?.type === "discipline" && focus.id === id}
              color={color}
              key={id}
              onClick={() => choose({ type: "discipline", id })}
            >
              {name[lang]}
            </Chip>
          ))}
        </div>
        {(["project", "job"] as const).map((kind) => (
          <div className="flex flex-wrap items-center gap-2" key={kind}>
            <span className={filterLabel}>{labels.sourceKinds[kind]}</span>
            {sourceEntries
              .filter(([, source]) => source.kind === kind)
              .map(([id, source]) => (
                <Chip
                  active={focus?.type === "source" && focus.id === id}
                  key={id}
                  onClick={() => choose({ type: "source", id })}
                >
                  {source.name[lang]}
                </Chip>
              ))}
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <span className={filterLabel}>{labels.level}</span>
          {levels.map((level) => (
            <Chip
              active={focus?.type === "level" && focus.id === level}
              key={level}
              onClick={() => choose({ type: "level", id: level })}
            >
              {level === 0 ? labels.unrated : `${labels.levelShort} ${level}`}
            </Chip>
          ))}
        </div>
      </div>

      <dl className="mt-6 grid gap-x-6 gap-y-4 rounded-2xl border border-border bg-background p-5 text-sm sm:grid-cols-2 lg:grid-cols-5">
        {labels.levels.map(({ name, meaning }, index) => (
          <div key={name}>
            <dt className="font-black">
              {labels.levelShort} {index + 1}: {name}
            </dt>
            <dd className="mt-1 leading-5 text-muted">{meaning}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="overflow-hidden rounded-2xl border border-border bg-background">
          {view === "graph" ? (
            <Graph {...viewProps} />
          ) : view === "tree" ? (
            <Tree {...viewProps} />
          ) : (
            <Bars {...viewProps} />
          )}
        </div>
        <aside
          aria-live="polite"
          className="scroll-mt-20 rounded-2xl bg-surface p-6 lg:sticky lg:top-24"
          ref={details}
        >
          {focus ? (
            <button
              className="mb-4 min-h-9 text-sm font-bold text-accent underline-offset-4 hover:underline"
              onClick={() => setFocus(null)}
              type="button"
            >
              {labels.clear}
            </button>
          ) : null}
          <Details {...viewProps} />
        </aside>
      </div>
    </div>
  );
}
