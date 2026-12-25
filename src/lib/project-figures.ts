// Exploded drawings for the project section. Each figure is a stack of layers,
// bottom first; `lift` is how far a layer rises when the figure comes apart.
// They are simplified illustrations, not the original CAD.
//
// World units: x to the lower right, y to the lower left, z up.

type Text = { en: string; vi: string };
type Point = [x: number, y: number, z: number];
type Flat = [x: number, y: number];

/** Face shades (styled as `.fig-*` in globals.css); `a-` is the purple part. */
type Tone =
  | "top"
  | "left"
  | "right"
  | "round"
  | "deep"
  | "a-top"
  | "a-left"
  | "a-right"
  | "a-round"
  | "line";

export type Shape = { d: string; tone: Tone; clip?: string };
export type Layer = {
  /** Layers with the same name are one part, split so it paints correctly. */
  name: Text;
  lift: number;
  /** How far the layer moves right as it comes apart. */
  slide?: number;
  /** Scrolls the shapes up by this much, seen through a clip that stays put. */
  scroll?: { by: number; clip: string };
  shapes: Shape[];
};
export type Figure = {
  layers: Layer[];
  /** Fits a small object to the board; lifts are not scaled. */
  scale?: number;
  clips?: Array<{ id: string; d: string }>;
};

const round = (value: number) => Math.round(value * 10) / 10;

function project([x, y, z]: Point): Flat {
  return [(x - y) * 0.866, (x + y) * 0.5 - z];
}

function pathOf(points: Flat[], close = true) {
  return `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}${close ? "Z" : ""}`;
}

function face(points: Point[], tone: Tone, clip?: string): Shape {
  return { d: pathOf(points.map(project)), tone, clip };
}

function line(points: Point[], tone: Tone = "line"): Shape {
  return { d: pathOf(points.map(project), false), tone };
}

/** A box from its near-bottom corner: position, then size. */
function box(
  [x, y, z]: Point,
  [w, d, h]: Point,
  accent = false,
  flatTop?: Tone,
): Shape[] {
  const a = accent ? "a-" : "";
  const [x1, y1, z1] = [x + w, y + d, z + h];
  return [
    face(
      [
        [x, y1, z],
        [x1, y1, z],
        [x1, y1, z1],
        [x, y1, z1],
      ],
      `${a}left` as Tone,
    ),
    face(
      [
        [x1, y1, z],
        [x1, y, z],
        [x1, y, z1],
        [x1, y1, z1],
      ],
      `${a}right` as Tone,
    ),
    face(
      [
        [x, y, z1],
        [x1, y, z1],
        [x1, y1, z1],
        [x, y1, z1],
      ],
      flatTop ?? (`${a}top` as Tone),
    ),
  ];
}

/** A flat circle on the floor plane, as the ellipse the camera sees. */
function ellipse([x, y, z]: Point, r: number) {
  const [cx, cy] = project([x, y, z]);
  const [rx, ry] = [round(r * 1.2247), round(r * Math.SQRT1_2)];
  return `M${round(cx - rx)} ${round(cy)}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
}

function side([x, y, z]: Point, r: number, h: number, tone: Tone): Shape {
  const [cx, cy] = project([x, y, z]);
  const [rx, ry] = [round(r * 1.2247), round(r * Math.SQRT1_2)];
  return {
    d: `M${round(cx - rx)} ${round(cy - h)}v${h}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-h}Z`,
    tone,
  };
}

function cylinder(at: Point, r: number, h: number, accent = false): Shape[] {
  return [
    side(at, r, h, accent ? "a-round" : "round"),
    {
      d: ellipse([at[0], at[1], at[2] + h], r),
      tone: accent ? "a-top" : "top",
    },
  ];
}

function hull(points: Flat[]): Flat[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Flat[]) => {
    const out: Flat[] = [];
    for (const point of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        const turn =
          (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]);
        if (turn > 0) {
          break;
        }
        out.pop();
      }
      out.push(point);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

const turns = Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2);

/** A turned part, such as a chess piece, from [radius, height] steps. */
function turned(
  [x, y, z]: Point,
  profile: Array<[r: number, h: number]>,
  accent = false,
): Shape[] {
  const ring = (r: number, h: number) =>
    turns.map((t) =>
      project([x + Math.cos(t) * r, y + Math.sin(t) * r, z + h]),
    );
  const [topR, topH] = profile[profile.length - 1];
  return [
    ...profile.slice(1).map(
      ([r, h], index): Shape => ({
        d: pathOf(hull([...ring(...profile[index]), ...ring(r, h)])),
        tone: accent ? "a-round" : "round",
      }),
    ),
    {
      d: ellipse([x, y, z + topH], topR),
      tone: accent ? "a-top" : "top",
    },
  ];
}

// ------------------------------------------------------ Smart Pill Dispenser

const wedges = Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2 + 0.5);

/** An open round tub; `inside` is only visible through its mouth. */
function tub(z: number, h: number, clip: string, inside: Shape[]): Shape[] {
  return [
    side([0, 0, z], 100, h, "round"),
    { d: ellipse([0, 0, z + h], 100), tone: "top" },
    { d: ellipse([0, 0, z + h], 93), tone: "deep" },
    { d: ellipse([0, 0, z + 5], 93), tone: "right", clip },
    ...inside.map((shape) => ({ ...shape, clip })),
    { d: ellipse([0, 0, z + h], 93), tone: "line" },
  ];
}

const dispenser: Figure = {
  clips: [
    { id: "fig-tub", d: ellipse([0, 0, 48], 93) },
    { id: "fig-tray", d: ellipse([0, 0, 106], 93) },
  ],
  layers: [
    {
      name: { en: "Lower housing", vi: "Vỏ dưới" },
      lift: 0,
      shapes: tub(0, 48, "fig-tub", [
        ...cylinder([-55, -20, 5], 6, 32),
        ...cylinder([20, -55, 5], 6, 32),
        ...cylinder([-10, 45, 5], 6, 32),
      ]),
    },
    {
      name: {
        en: "ESP32, clock, LCD and buzzer",
        vi: "ESP32, đồng hồ, LCD và còi",
      },
      lift: 60,
      shapes: [
        ...box([-62, -48, 38], [124, 96, 4]),
        ...box([-54, -40, 42], [60, 28, 5]),
        ...box([-48, -36, 47], [26, 20, 5], true),
        ...Array.from({ length: 9 }, (_, i) =>
          line([
            [-50 + i * 6.4, -12, 47],
            [-50 + i * 6.4, -7, 42],
          ]),
        ),
        ...box([22, -40, 42], [30, 24, 5]),
        ...cylinder([37, -28, 47], 7, 3),
        ...box([-54, 4, 42], [74, 34, 8]),
        ...box([-48, 10, 50], [62, 22, 1], true),
        line([
          [-42, 17, 51],
          [0, 17, 51],
        ]),
        line([
          [-42, 25, 51],
          [-14, 25, 51],
        ]),
        ...cylinder([40, 20, 42], 13, 12),
        { d: ellipse([40, 20, 54], 3), tone: "deep" },
        ...[
          [-58, -44],
          [58, -44],
          [58, 44],
          [-58, 44],
        ].map(([x, y]): Shape => ({ d: ellipse([x, y, 42], 2), tone: "deep" })),
      ],
    },
    {
      name: { en: "Seven-day tray", vi: "Khay chia bảy ngày" },
      lift: 150,
      shapes: tub(48, 58, "fig-tray", [
        ...[...wedges]
          .sort(
            (a, b) => Math.cos(a) + Math.sin(a) - (Math.cos(b) + Math.sin(b)),
          )
          .map((angle): Shape => {
            const [x, y] = [Math.cos(angle) * 94, Math.sin(angle) * 94];
            return face(
              [
                [0, 0, 53],
                [x, y, 53],
                [x, y, 106],
                [0, 0, 106],
              ],
              x > y ? "left" : "round",
            );
          }),
        ...cylinder([0, 0, 53], 6, 53),
      ]),
    },
    {
      name: { en: "Seven day LEDs", vi: "Bảy đèn LED báo ngày" },
      lift: 206,
      shapes: [...wedges]
        .map((angle) => angle + Math.PI / 7)
        .sort((a, b) => Math.cos(a) + Math.sin(a) - (Math.cos(b) + Math.sin(b)))
        .flatMap((angle) =>
          turned(
            [Math.cos(angle) * 82, Math.sin(angle) * 82, 106],
            [
              [6.5, 0],
              [6.5, 3],
              [5, 3],
              [5, 9],
              [3, 13],
            ],
            true,
          ),
        ),
    },
  ],
};

// ------------------------------------------------------------------ Chess set

const pawn: Array<[number, number]> = [
  [10, 0],
  [10, 4],
  [7, 6],
  [4, 20],
  [6.5, 22],
  [4, 24],
  [6.5, 28],
  [6.5, 33],
  [3, 38],
];
const rook: Array<[number, number]> = [
  [11, 0],
  [11, 5],
  [8, 8],
  [6.5, 32],
  [10, 36],
  [10, 46],
];
const king: Array<[number, number]> = [
  [12, 0],
  [12, 5],
  [8, 9],
  [5, 44],
  [9, 47],
  [5, 50],
  [9, 66],
  [3, 71],
  [3, 80],
];
const queen: Array<[number, number]> = [
  [12, 0],
  [12, 5],
  [8, 9],
  [5, 40],
  [9, 43],
  [5, 46],
  [10, 62],
  [4, 66],
  [2, 71],
];

const square = 26;
const squareAt = (index: number) => (index - 3.5) * square;
const pieces: Array<[number, number, Array<[number, number]>, boolean?]> = [
  [0, 0, rook],
  [3, 0, queen],
  [4, 0, king],
  [7, 0, rook],
  [1, 1, pawn],
  [3, 2, pawn],
  [5, 1, pawn],
  [4, 4, pawn],
  [2, 6, pawn],
  [6, 6, pawn],
  [4, 7, king, true],
  [0, 7, rook],
  [7, 7, rook],
];

const chess: Figure = {
  layers: [
    {
      name: {
        en: "Laser-cut board with squares",
        vi: "Bàn cờ cắt laser liền ô",
      },
      lift: 0,
      shapes: [
        ...box([-116, -116, 0], [232, 232, 16]),
        flat(16, [-104, -104, 208, 208], "top"),
        {
          tone: "deep",
          d: Array.from({ length: 64 }, (_, i) => [i % 8, Math.floor(i / 8)])
            .filter(([x, y]) => (x + y) % 2)
            .map(([x, y]) => {
              const [x0, y0] = [-104 + x * square, -104 + y * square];
              return face(
                [
                  [x0, y0, 16],
                  [x0 + square, y0, 16],
                  [x0 + square, y0 + square, 16],
                  [x0, y0 + square, 16],
                ],
                "deep",
              ).d;
            })
            .join(""),
        },
      ],
    },
    {
      name: { en: "3D-printed pieces", vi: "Quân cờ in 3D" },
      lift: 110,
      shapes: [...pieces]
        .sort((a, b) => a[0] + a[1] - (b[0] + b[1]))
        .flatMap(([x, y, profile, accent]) =>
          turned([squareAt(x), squareAt(y), 16], profile, accent),
        ),
    },
  ],
};

function flat(
  z: number,
  [x, y, w, d]: [number, number, number, number],
  tone: Tone,
): Shape {
  return face(
    [
      [x, y, z],
      [x + w, y, z],
      [x + w, y + d, z],
      [x, y + d, z],
    ],
    tone,
  );
}

// ------------------------------------------------- Helpers for flat-cut parts

type Axis = "x" | "y" | "z";

/** Places a drawing-plane point; `w` runs along the axis. */
const place: Record<Axis, (u: number, v: number, w: number) => Point> = {
  x: (u, v, w) => [w, u, v],
  y: (u, v, w) => [u, w, v],
  z: (u, v, w) => [u, v, w],
};
const capTone = { x: "right", y: "left", z: "top" } as const;
const wallTones = {
  x: ["left", "top"],
  y: ["right", "top"],
  z: ["right", "left"],
} as const;

/** Extrudes an outline along an axis, drawing only the faces the camera sees. */
function prism(
  [ox, oy, oz]: Point,
  axis: Axis,
  outline: Flat[],
  [from, to]: [number, number],
  accent = false,
  cap?: Tone,
): Shape[] {
  const at = ([u, v]: Flat, w: number): Point => {
    const [x, y, z] = place[axis](u, v, w);
    return [x + ox, y + oy, z + oz];
  };
  const a = accent ? "a-" : "";
  const next = (i: number) => outline[(i + 1) % outline.length];
  const area = outline.reduce(
    (sum, [u, v], i) => sum + u * next(i)[1] - next(i)[0] * v,
    0,
  );
  const points = area > 0 ? outline : [...outline].reverse();
  // Neighbouring edges with the same shade become one wall, so curves stay clean.
  const walls: Array<{ tone: Tone; points: Flat[] }> = [];
  const wallAt = (i: number): Tone | null => {
    const [u0, v0] = points[i % points.length];
    const [u1, v1] = points[(i + 1) % points.length];
    const [nu, nv] = [v1 - v0, u0 - u1];
    return nu + nv > 0.01
      ? (`${a}${wallTones[axis][nu > nv ? 0 : 1]}` as Tone)
      : null;
  };
  const start = points.findIndex((_, i) => wallAt(i) === null) + 1;
  let previous: Tone | null = null;
  for (let i = start; i < start + points.length; i++) {
    const tone = wallAt(i);
    if (tone) {
      if (tone !== previous) {
        walls.push({ tone, points: [points[i % points.length]] });
      }
      walls[walls.length - 1].points.push(points[(i + 1) % points.length]);
    }
    previous = tone;
  }
  return [
    ...walls.map((wall) =>
      face(
        [
          ...wall.points.map((point) => at(point, to)),
          ...[...wall.points].reverse().map((point) => at(point, from)),
        ],
        wall.tone,
      ),
    ),
    face(
      points.map((point) => at(point, to)),
      cap ?? (`${a}${capTone[axis]}` as Tone),
    ),
  ];
}

const circle = ([u, v]: Flat, r: number) =>
  turns.map((t): Flat => [u + Math.cos(t) * r, v + Math.sin(t) * r]);

/** A bar with round ends. */
const link = (a: Flat, b: Flat, r: number, r2 = r) =>
  hull([...circle(a, r), ...circle(b, r2)]);

/** Turns an outline about the origin, then moves it to `to`. */
const turnedTo = (outline: Flat[], degrees: number, [u, v]: Flat) => {
  const [c, s] = [
    Math.cos((degrees * Math.PI) / 180),
    Math.sin((degrees * Math.PI) / 180),
  ];
  return outline.map(([x, y]): Flat => [x * c - y * s + u, x * s + y * c + v]);
};

const rect = (w: number, h: number): Flat[] => [
  [-w / 2, -h / 2],
  [w / 2, -h / 2],
  [w / 2, h / 2],
  [-w / 2, h / 2],
];

/** A marking on the face of a `y` prism. */
const mark = (o: Point, outline: Flat[], y: number, tone: Tone) =>
  face(
    outline.map(([u, v]): Point => [o[0] + u, o[1] + y, o[2] + v]),
    tone,
  );

const angleOf = (a: Flat, b: Flat) =>
  (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

const shifted = ([x, y, z]: Point, [dx, dy, dz]: Point): Point => [
  x + dx,
  y + dy,
  z + dz,
];

// ------------------------------------------------- Travel guide in a browser

const webAt: Point = [0, 0, -62];
const onWeb = (outline: Flat[], y: number, tone: Tone) =>
  mark(webAt, outline, y, tone);
const pane = (u: number, v: number, w: number, h: number): Flat[] => [
  [u, v],
  [u + w, v],
  [u + w, v + h],
  [u, v + h],
];
const slab = (y: number) =>
  prism(webAt, "y", pane(-110, 0, 220, 170), [y - 5, y]);
const stroke = (points: Flat[], y: number) =>
  line(points.map(([u, v]): Point => shifted(webAt, [u, y, v])));

/** The page, measured down from its top edge at `pageTop`. */
const pageTop = 138;
const onPage = (points: Flat[], tone: Tone) =>
  onWeb(
    points.map(([u, t]): Flat => [u, pageTop - t]),
    2,
    tone,
  );
const block = (u: number, t: number, w: number, h: number, tone: Tone) =>
  onPage(pane(u, t, w, h), tone);
const disc = (u: number, t: number, r: number, tone: Tone) =>
  onPage(circle([u, t], r), tone);
const pageLine = (points: Flat[]) =>
  stroke(
    points.map(([u, t]): Flat => [u, pageTop - t]),
    2,
  );
/** Lines of text; the last one is shorter. */
const paragraph = (u: number, t: number, w: number, lines: number) =>
  Array.from({ length: lines }, (_, i) =>
    pageLine([
      [u, t + i * 8],
      [u + (i === lines - 1 ? w * 0.6 : w), t + i * 8],
    ]),
  );
const mountains = (u: number, t: number, w: number, h: number) => [
  block(u, t, w, h, "a-top"),
  disc(u + w * 0.76, t + h * 0.26, h * 0.12, "top"),
  onPage(
    [
      [u, t + h],
      [u, t + h * 0.7],
      [u + w * 0.3, t + h * 0.25],
      [u + w * 0.48, t + h * 0.62],
      [u + w * 0.66, t + h * 0.42],
      [u + w, t + h * 0.8],
      [u + w, t + h],
    ],
    "a-right",
  ),
];
const beach = (u: number, t: number, w: number, h: number) => [
  block(u, t, w, h, "a-left"),
  disc(u + w * 0.3, t + h * 0.52, h * 0.2, "a-top"),
  block(u, t + h * 0.55, w, h * 0.45, "a-right"),
  pageLine([
    [u + w * 0.12, t + h * 0.68],
    [u + w * 0.46, t + h * 0.68],
  ]),
  onPage(
    [
      [u + w * 0.5, t + h],
      [u + w * 0.72, t + h * 0.8],
      [u + w, t + h * 0.76],
      [u + w, t + h],
    ],
    "top",
  ),
];
const city = (u: number, t: number, w: number, h: number) => [
  block(u, t, w, h, "deep"),
  ...[0.55, 0.8, 0.4, 0.68, 0.5].flatMap((tall, i) => {
    const [x, top] = [u + w * (0.06 + i * 0.18), t + h * (1 - tall)];
    return [
      block(x, top, w * 0.15, h * tall, i % 2 ? "a-top" : "a-left"),
      pageLine([
        [x + w * 0.075, top + 6],
        [x + w * 0.075, t + h - 6],
      ]),
    ];
  }),
];

const website: Figure = {
  scale: 1.2,
  clips: [
    {
      id: "fig-page",
      d: pathOf(
        pane(-104, 6, 200, pageTop - 6).map(([u, v]) =>
          project(shifted(webAt, [u, 2, v])),
        ),
      ),
    },
  ],
  layers: [
    {
      name: { en: "GitHub hosting", vi: "Lưu trữ trên GitHub" },
      lift: 114,
      slide: 90,
      shapes: [
        ...prism(webAt, "y", pane(-110, 0, 220, 170), [-26, -10]),
        ...[0, 1, 2, 3].flatMap((row) => [
          onWeb(pane(-102, 8 + row * 40, 204, 34), -10, "right"),
          ...Array.from({ length: 12 }, (_, i) =>
            stroke(
              [
                [-92 + i * 10, 16 + row * 40],
                [-92 + i * 10, 34 + row * 40],
              ],
              -10,
            ),
          ),
          ...[0, 1, 2].map((i) =>
            onWeb(
              circle([66 + i * 12, 25 + row * 40], 3),
              -10,
              i === row % 3 ? "a-top" : "deep",
            ),
          ),
        ]),
      ],
    },
    {
      name: { en: "HTML structure", vi: "Cấu trúc HTML" },
      lift: 76,
      slide: 30,
      shapes: [
        ...slab(-5),
        ...(
          [
            [-102, 148, 204, 14],
            [-102, 84, 204, 56],
            [-102, 34, 96, 42],
            [6, 34, 96, 42],
            [-102, 8, 204, 18],
          ] as Array<[number, number, number, number]>
        ).flatMap(([u, v, w, h]) => [
          onWeb(pane(u, v, w, h), -5, "deep"),
          stroke(
            [
              [u, v],
              [u + w, v + h],
            ],
            -5,
          ),
          stroke(
            [
              [u, v + h],
              [u + w, v],
            ],
            -5,
          ),
        ]),
      ],
    },
    {
      name: { en: "Browser window", vi: "Cửa sổ trình duyệt" },
      lift: 38,
      slide: -30,
      shapes: [
        ...slab(0),
        onWeb(pane(-110, 156, 220, 14), 0, "right"),
        onWeb(
          [
            [-72, 156],
            [-68, 167],
            [-14, 167],
            [-10, 156],
          ],
          0,
          "left",
        ),
        ...[0, 1, 2].map((i) =>
          onWeb(circle([-102 + i * 9, 163], 2.6), 0, i ? "top" : "a-top"),
        ),
        stroke(
          [
            [-94, 144],
            [-99, 147.5],
            [-94, 151],
          ],
          0,
        ),
        stroke(
          [
            [-86, 144],
            [-81, 147.5],
            [-86, 151],
          ],
          0,
        ),
        onWeb(link([-66, 147.5], [84, 147.5], 4.5), 0, "deep"),
        stroke(
          [
            [-58, 147.5],
            [4, 147.5],
          ],
          0,
        ),
        onWeb(circle([99, 147.5], 3.5), 0, "a-top"),
        onWeb(pane(-104, 6, 200, pageTop - 6), 0, "deep"),
        onWeb(pane(98, 6, 7, pageTop - 6), 0, "deep"),
      ],
    },
    {
      name: { en: "Browser window", vi: "Cửa sổ trình duyệt" },
      lift: 38,
      slide: -30,
      scroll: { by: -88, clip: "" },
      shapes: [onWeb(pane(99, 95, 5, 42), 0, "a-top")],
    },
    {
      name: { en: "Photos and travel info", vi: "Ảnh và thông tin du lịch" },
      lift: 0,
      slide: -90,
      shapes: [onWeb(pane(-104, 6, 200, pageTop - 6), 2, "right")],
    },
    {
      name: { en: "Photos and travel info", vi: "Ảnh và thông tin du lịch" },
      lift: 0,
      slide: -90,
      scroll: { by: 268, clip: "fig-page" },
      shapes: [
        ...mountains(-104, 0, 200, 82),
        block(-94, 94, 86, 9, "top"),
        ...paragraph(-94, 114, 180, 3),
        ...beach(-94, 142, 92, 58),
        block(10, 144, 56, 7, "top"),
        ...paragraph(10, 160, 76, 5),
        block(-94, 214, 60, 7, "top"),
        ...paragraph(-94, 230, 76, 5),
        ...city(-6, 212, 92, 58),
        ...[mountains, city, beach].flatMap((picture, i) => [
          ...picture(-94 + i * 62, 284, 56, 36),
          ...paragraph(-94 + i * 62, 329, 56, 2),
        ]),
        block(-94, 348, 180, 44, "deep"),
        pageLine([
          [-78, 380],
          [-40, 362],
          [2, 376],
          [34, 358],
          [70, 368],
        ]),
        ...(
          [
            [-78, 380],
            [2, 376],
            [70, 368],
          ] as Flat[]
        ).map(([u, t]) => disc(u, t, 4, "a-top")),
      ],
    },
  ],
};

// ------------------------------------------------------------ SO-101 arm pair

/** One arm, in the five groups both arms come apart into. */
function soArm(
  o: Point,
  elbow: Flat,
  wrist: Flat,
  accent: boolean,
  end: Shape[],
): Shape[][] {
  const shoulder: Flat = [0, 66];
  const bar = (a: Flat, b: Flat, r: number, y: number) => {
    const between = (t: number): Flat => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
    ];
    return [
      ...prism(o, "y", link(a, b, r, r - 2), [-y, y], accent),
      mark(o, link(between(0.34), between(0.66), r * 0.45), y, "deep"),
      ...[a, b].flatMap((joint) => [
        mark(o, circle(joint, r * 0.62), y, "right"),
        mark(o, circle(joint, 1.6), y, "top"),
      ]),
    ];
  };
  return [
    [
      ...box(shifted(o, [-36, -28, 0]), [72, 56, 8], accent),
      ...[-28, -16, 16, 28].flatMap((x) =>
        [-18, -6, 6, 18].map((y) =>
          face(
            [
              [o[0] + x - 4, o[1] + y, o[2] + 8],
              [o[0] + x, o[1] + y - 4, o[2] + 8],
              [o[0] + x + 4, o[1] + y, o[2] + 8],
              [o[0] + x, o[1] + y + 4, o[2] + 8],
            ],
            "deep",
          ),
        ),
      ),
      ...box(shifted(o, [-20, -18, 8]), [40, 36, 24], accent),
      mark(o, turnedTo(rect(18, 8), 0, [0, 18]), 18, "deep"),
    ],
    [
      ...cylinder(shifted(o, [0, 0, 32]), 14, 5),
      ...box(shifted(o, [-15, -13, 37]), [30, 26, 34]),
      mark(o, circle([0, 54], 9), 13, "deep"),
      mark(o, circle([0, 54], 3), 13, "top"),
    ],
    [
      ...bar(shoulder, elbow, 13, 15),
      ...prism(
        o,
        "y",
        turnedTo(rect(18, 13), angleOf(shoulder, elbow), elbow),
        [15, 20],
        false,
        "deep",
      ),
    ],
    bar(elbow, wrist, 11, 10),
    end,
  ];
}

const jaw: Flat[] = [
  [0, -7],
  [22, -10],
  [70, 1],
  [70, 4],
  [30, 6],
  [0, 7],
];

const followerAt: Point = [48, -52, -40];
const followerWrist: Flat = [44, 152];
const leaderAt: Point = [-62, 84, -40];
const leaderWrist: Flat = [38, 146];

const follower = soArm(followerAt, [-28, 130], followerWrist, true, [
  ...prism(
    followerAt,
    "y",
    turnedTo(jaw, 8, [followerWrist[0] + 16, followerWrist[1] + 4]),
    [-12, -2],
    true,
  ),
  ...prism(
    followerAt,
    "y",
    turnedTo(rect(30, 24), -18, [followerWrist[0] + 8, followerWrist[1] - 2]),
    [-10, 12],
  ),
  ...prism(
    followerAt,
    "y",
    turnedTo(
      jaw.map(([u, v]): Flat => [u, -v]),
      -44,
      [followerWrist[0] + 14, followerWrist[1] - 8],
    ),
    [2, 14],
    true,
  ),
  ...[-4, 4].map((d) =>
    mark(
      followerAt,
      circle([followerWrist[0] + 18 + d, followerWrist[1] - 11 - d], 1.6),
      14,
      "top",
    ),
  ),
]);

const leader = soArm(leaderAt, [-24, 126], leaderWrist, false, [
  ...prism(
    leaderAt,
    "y",
    turnedTo(rect(30, 24), -8, [leaderWrist[0] + 6, leaderWrist[1]]),
    [-10, 12],
  ),
  // The trigger ring, then the hand grip.
  ...prism(
    leaderAt,
    "y",
    circle([leaderWrist[0] + 46, leaderWrist[1] - 14], 15),
    [-4, 6],
    true,
  ),
  mark(
    leaderAt,
    circle([leaderWrist[0] + 46, leaderWrist[1] - 14], 9),
    6,
    "deep",
  ),
  ...prism(
    leaderAt,
    "y",
    link(
      [leaderWrist[0] + 24, leaderWrist[1] - 4],
      [leaderWrist[0] + 16, leaderWrist[1] - 62],
      12,
      9,
    ),
    [-8, 12],
    true,
  ),
]);

const so101: Figure = {
  scale: 1.08,
  layers: [
    { name: { en: "Bases", vi: "Đế" }, lift: 0 },
    { name: { en: "Shoulder motors", vi: "Động cơ vai" }, lift: 34 },
    { name: { en: "Upper arms", vi: "Bắp tay" }, lift: 74 },
    { name: { en: "Forearms", vi: "Cẳng tay" }, lift: 116 },
    {
      name: {
        en: "Follower gripper and control handle",
        vi: "Đầu kẹp và tay cầm điều khiển",
      },
      lift: 160,
    },
  ].map((layer, i) => ({ ...layer, shapes: [...follower[i], ...leader[i]] })),
};

// ------------------------------------------------------- Exo glove robotic arm

const armAt: Point = [44, -56, -48];
const armShoulder: Flat = [0, 74];
const armElbow: Flat = [-40, 142];
const armWrist: Flat = [18, 166];
const wristTilt = 16;
/** Points measured from the wrist joint, along the gripper. */
const fromWrist = (outline: Flat[]) => turnedTo(outline, wristTilt, armWrist);
const jawOutline: Flat[] = [
  [76, 5],
  [76, 15],
  [90, 21],
  [104, 18],
  [116, 8],
  [118, 2],
  [114, 1],
  [111, 5],
  [108, 3],
  [105, 7],
  [102, 5],
  [99, 9],
  [96, 6],
  [93, 9],
  [88, 6],
];
const gloveAt: Point = [-72, 84, -30];

const servo = (o: Point, at: Flat, degrees: number, y: number) => [
  ...prism(
    o,
    "y",
    turnedTo(rect(26, 13), degrees, at),
    [y, y + 6],
    false,
    "deep",
  ),
  ...[-10, 10].map((d) =>
    mark(o, circle(turnedTo([[d, 0]], degrees, at)[0], 1.2), y + 6, "top"),
  ),
];

const fingers = [-27, -9, 9, 27];

const gloveArm: Figure = {
  scale: 1.08,
  layers: [
    {
      name: { en: "Turning base", vi: "Đế xoay" },
      lift: 0,
      shapes: [
        ...cylinder(armAt, 46, 36),
        ...[0.12, 0.3, 0.48, 0.66, 0.84, 1.02, 1.2, 1.38].map((t) => {
          const angle = t * Math.PI - Math.PI / 4 + 0.4;
          const [x, y] = [Math.cos(angle) * 46, Math.sin(angle) * 46];
          return line([shifted(armAt, [x, y, 9]), shifted(armAt, [x, y, 27])]);
        }),
      ],
    },
    {
      name: { en: "Turntable and shoulder", vi: "Bàn xoay và khớp vai" },
      lift: 36,
      shapes: [
        ...cylinder(shifted(armAt, [0, 0, 36]), 43, 9),
        ...prism(
          armAt,
          "y",
          hull([...circle(armShoulder, 20), [-20, 45], [20, 45]]),
          [-18, -4],
          true,
        ),
      ],
    },
    {
      name: { en: "Upper arm", vi: "Bắp tay" },
      lift: 72,
      shapes: [
        ...prism(armAt, "y", link(armShoulder, armElbow, 16, 14), [-4, 8]),
        ...[0.45, 0.65].map((t) =>
          mark(
            armAt,
            circle([armElbow[0] * t, 74 + (armElbow[1] - 74) * t], 2),
            8,
            "deep",
          ),
        ),
        ...servo(armAt, armShoulder, angleOf(armShoulder, armElbow), 8),
      ],
    },
    {
      name: { en: "Forearm", vi: "Cẳng tay" },
      lift: 104,
      shapes: [
        ...prism(armAt, "y", link(armElbow, armWrist, 13, 12), [8, 18]),
        ...servo(armAt, armElbow, angleOf(armElbow, armWrist), 18),
      ],
    },
    {
      name: { en: "Wrist joint", vi: "Khớp cổ tay" },
      lift: 136,
      shapes: [
        ...prism(
          armAt,
          "y",
          fromWrist(hull([...circle([0, 0], 13), [34, -13], [34, 13]])),
          [18, 30],
        ),
        ...servo(armAt, fromWrist([[4, 0]])[0], wristTilt, 30),
        ...[-8, 0, 8].map((v) =>
          mark(armAt, fromWrist(circle([29, v], 1.5)), 30, "deep"),
        ),
      ],
    },
    {
      // Slides off along the wrist, so it still points where it belongs.
      name: { en: "Turning geared gripper", vi: "Đầu kẹp bánh răng xoay" },
      lift: 130,
      slide: 28,
      shapes: [
        ...prism(armAt, "y", fromWrist(pane(34, -9, 8, 18)), [19, 29]),
        ...prism(armAt, "y", fromWrist(pane(50, -25, 20, 10)), [18, 30]),
        ...prism(
          armAt,
          "y",
          fromWrist([
            [42, -13],
            [48, -16],
            [76, -16],
            [76, 16],
            [48, 16],
            [42, 13],
          ]),
          [16, 32],
          true,
        ),
        mark(armAt, fromWrist(pane(47, -13, 21, 26)), 32, "deep"),
        ...[-6, 6].flatMap((v) => [
          ...prism(armAt, "y", fromWrist(circle([57, v], 6)), [32, 34]),
          ...Array.from({ length: 8 }, (_, i) => {
            const angle = ((i + (v > 0 ? 0.5 : 0)) * Math.PI) / 4;
            const spoke = fromWrist(
              [3.5, 6].map(
                (r): Flat => [
                  57 + Math.cos(angle) * r,
                  v + Math.sin(angle) * r,
                ],
              ),
            );
            return line(
              spoke.map(([u, w]): Point => shifted(armAt, [u, 34, w])),
            );
          }),
          mark(armAt, fromWrist(circle([72, v * 1.7], 1.8)), 32, "top"),
        ]),
        ...[-1, 1].flatMap((s) =>
          prism(
            armAt,
            "y",
            fromWrist(
              turnedTo(
                jawOutline.map(([u, v]): Flat => [u - 76, v * s]),
                s * 9,
                [76, 0],
              ),
            ),
            [18, 30],
            true,
          ),
        ),
      ],
    },
    {
      name: { en: "Exo glove", vi: "Găng tay điều khiển" },
      lift: 70,
      shapes: [
        side(gloveAt, 25, 20, "a-round"),
        { d: ellipse(shifted(gloveAt, [0, 0, 20]), 25), tone: "a-top" },
        { d: ellipse(shifted(gloveAt, [0, 0, 20]), 21), tone: "deep" },
        ...prism(
          gloveAt,
          "y",
          [
            [-20, 22],
            [20, 22],
            [35, 48],
            [35, 82],
            [-35, 82],
            [-35, 48],
          ],
          [-5, 5],
          true,
        ),
        ...prism(gloveAt, "y", link([34, 48], [56, 72], 7, 6), [-4, 6], true),
        ...prism(gloveAt, "y", link([57, 74], [64, 92], 6, 5), [-4, 6]),
        ...fingers.flatMap((x, i) => {
          const tip = [118, 126, 130, 122][i];
          return [
            ...prism(gloveAt, "y", link([x, 86], [x, 104], 7), [-5, 5], true),
            ...prism(
              gloveAt,
              "y",
              link([x, 114], [x, tip], 6, 5),
              [-5, 5],
              true,
            ),
            line([shifted(gloveAt, [x, 5, 60]), shifted(gloveAt, [x, 5, tip])]),
          ];
        }),
        ...prism(
          gloveAt,
          "y",
          turnedTo(rect(44, 18), 0, [0, 56]),
          [5, 9],
          false,
          "deep",
        ),
        ...prism(gloveAt, "y", turnedTo(rect(14, 9), 0, [-8, 56]), [9, 12]),
      ],
    },
  ],
};

// --------------------------------------------------------------- Sesame robot

const floor: Point = [0, 0, -13];
const onFace = (x: number, t: number): Point =>
  shifted(floor, [x, 34 - 9 * t, 60 + 27 * t]);
const flip = (outline: Flat[], s: number) =>
  outline.map(([u, v]): Flat => [u * s, v]);

const footName = { en: "Feet and leg servos", vi: "Bàn chân và servo chân" };
const hipName = { en: "Hip joints", vi: "Khớp hông" };

/** A bent hip bracket on its servo; `s` is the side, `q` front or back. */
function hip(s: number, q: number): Layer {
  const back = q > 0 ? 13 : -35;
  const plate: Flat[] = [
    [23, 24 * q - 11],
    [27, 24 * q - 12],
    [68, 24 * q - 12],
    [72, 24 * q - 8],
    [72, 24 * q + 8],
    [68, 24 * q + 12],
    [27, 24 * q + 12],
    [23, 24 * q + 8],
  ];
  return {
    name: hipName,
    lift: 96,
    shapes: [
      ...box(shifted(floor, [s > 0 ? 26 : -44, back + 2, 46]), [18, 18, 8]),
      ...cylinder(shifted(floor, [s * 35, q * 24, 54]), 5, 4),
      ...prism(
        floor,
        "y",
        flip(
          [
            [64, 58],
            [64, 42],
            [66, 32],
            [73, 28],
            [81, 31],
            [83, 38],
            [79, 44],
            [72, 47],
            [72, 58],
          ],
          s,
        ),
        [back, back + 22],
        true,
      ),
      mark(floor, circle([s * 74, 36], 3), back + 22, "deep"),
      ...prism(floor, "z", flip(plate, s), [58, 64], true),
      { d: ellipse(shifted(floor, [s * 35, q * 24, 64]), 3.2), tone: "deep" },
      { d: ellipse(shifted(floor, [s * 52, q * 24, 64]), 2), tone: "deep" },
    ],
  };
}

/** The leg servo with its curved foot, on the outside of the hip bracket. */
function foot(s: number, q: number): Layer {
  const [from, to] = q > 0 ? [36, 50] : [-50, -36];
  const parts = [
    ...prism(floor, "y", flip(pane(54, 20, 18, 25), s), [from, to + 1]),
    ...prism(
      floor,
      "y",
      flip(
        [
          [68, 48],
          [86, 48],
          [91, 42],
          [92, 24],
          [84, 2],
          [81, 0],
          [74, 0],
          [72, 4],
          [75, 18],
          [72, 24],
          [72, 42],
          [68, 44],
        ],
        s,
      ),
      [from, to],
      true,
    ),
    mark(
      floor,
      flip(
        [
          [77, 6],
          [80, 6],
          [86, 23],
          [79, 23],
        ],
        s,
      ),
      to,
      "deep",
    ),
    line(
      flip(
        [
          [77, 30],
          [77, 42],
          [86, 42],
          [86, 30],
        ],
        s,
      ).map(([u, v]): Point => shifted(floor, [u, to, v])),
    ),
  ];
  return { name: footName, lift: 0, shapes: parts };
}

const sesame: Figure = {
  scale: 1.6,
  layers: [
    foot(-1, -1),
    {
      name: { en: "Body frame", vi: "Khung thân" },
      lift: 40,
      shapes: [
        ...prism(
          floor,
          "y",
          [
            [-40, 15],
            [40, 15],
            [48, 21],
            [48, 24],
            [-48, 24],
            [-48, 21],
          ],
          [-38, 38],
          true,
        ),
        ...box(shifted(floor, [-48, -38, 24]), [96, 76, 22]),
        mark(floor, pane(-13, 24, 26, 18), 38, "deep"),
        ...[-1, 1].flatMap((s) => [
          mark(floor, flip(pane(20, 26, 4, 8), s), 38, "deep"),
          line([
            shifted(floor, [s * 13, 38, 38]),
            shifted(floor, [s * 48, 38, 38]),
          ]),
        ]),
        line([shifted(floor, [48, 38, 38]), shifted(floor, [48, -38, 38])]),
      ],
    },
    {
      name: { en: "ESP32 and battery", vi: "ESP32 và pin" },
      lift: 70,
      shapes: [
        ...box(shifted(floor, [-18, -28, 46]), [36, 20, 11]),
        ...box(shifted(floor, [-18, -2, 46]), [36, 26, 3]),
        ...box(shifted(floor, [-7, 4, 49]), [14, 12, 3], true),
      ],
    },
    hip(-1, -1),
    hip(-1, 1),
    foot(-1, 1),
    {
      name: { en: "Head and screen", vi: "Đầu và màn hình" },
      lift: 128,
      shapes: [
        ...prism(
          floor,
          "x",
          [
            [-34, 46],
            [30, 46],
            [34, 50],
            [34, 60],
            [25, 87],
            [-34, 87],
          ],
          [-23, 23],
          true,
        ),
        ...[-23, 12].flatMap((x) =>
          prism(
            floor,
            "x",
            [
              [25, 87],
              [25, 97],
              [15, 97],
              [11, 87],
            ],
            [x, x + 11],
            true,
          ),
        ),
        face(
          (
            [
              [-17, 0.2],
              [-14, 0.12],
              [14, 0.12],
              [17, 0.2],
              [17, 0.76],
              [14, 0.84],
              [-14, 0.84],
              [-17, 0.76],
            ] as Flat[]
          ).map(([x, t]) => onFace(x, t)),
          "deep",
        ),
        ...[-1, 1].flatMap((s) => [
          face(
            circle([s * 7, 0.55], 1).map(([x, t]) =>
              onFace(s * 7 + (x - s * 7) * 2, 0.55 + (t - 0.55) * 0.08),
            ),
            "a-top",
          ),
          line([
            onFace(s * 11.5, 0.74),
            onFace(s * 13.5, 0.62),
            onFace(s * 13.5, 0.4),
            onFace(s * 11.5, 0.28),
          ]),
        ]),
        line([
          onFace(-4, 0.48),
          onFace(-3, 0.36),
          onFace(-1, 0.36),
          onFace(0, 0.46),
          onFace(1, 0.36),
          onFace(3, 0.36),
          onFace(4, 0.48),
        ]),
      ],
    },
    foot(1, -1),
    hip(1, -1),
    hip(1, 1),
    foot(1, 1),
  ],
};

// -------------------------------------------------------------- RGB desk lamp

const lampAt: Point = [0, 0, -32];
const hub: Flat = [0, 104];
const lampFoot: Flat = [0, -6];
const lampKnee: [Flat, Flat] = [
  [-17, 32],
  [-15, 46],
];
/** Back to front along the drawing, so nearer arms cover the ones behind. */
const lampArms = [162, 90, 234, 18, 306];

const lamp: Figure = {
  scale: 1.1,
  layers: [
    {
      name: { en: "Desk clamp", vi: "Kẹp bàn" },
      lift: 0,
      shapes: [
        // The lower jaw and its screw, then the desk edge, then the rest of the
        // clamp closing over it.
        ...cylinder(shifted(lampAt, [-14, 0, -90]), 10, 6),
        ...cylinder(shifted(lampAt, [-14, 0, -84]), 4, 14),
        ...prism(lampAt, "y", pane(-28, -72, 34, 10), [-13, 13], true),
        ...cylinder(shifted(lampAt, [-14, 0, -62]), 4, 18),
        ...cylinder(shifted(lampAt, [-14, 0, -46]), 9, 4),
        ...box(shifted(lampAt, [-78, -58, -42]), [84, 68, 14]),
        ...prism(
          lampAt,
          "y",
          [
            [6, -72],
            [16, -72],
            [16, -18],
            [-28, -18],
            [-28, -28],
            [6, -28],
          ],
          [-13, 13],
          true,
        ),
        ...prism(
          lampAt,
          "y",
          hull([...circle(lampFoot, 7), [-9, -18], [9, -18]]),
          [-11, -2],
          true,
        ),
      ],
    },
    {
      name: { en: "Folding stand", vi: "Chân đèn gập" },
      lift: 40,
      shapes: [
        ...prism(lampAt, "y", link(lampFoot, lampKnee[0], 8), [-2, 11]),
        ...prism(lampAt, "y", link(lampKnee[1], [0, 86], 8), [-2, 11]),
        ...prism(lampAt, "y", link(...lampKnee, 5.5), [11, 15], true),
        ...lampKnee.map((at) => mark(lampAt, circle(at, 2.4), 15, "deep")),
        mark(lampAt, circle(lampFoot, 3), 11, "deep"),
      ],
    },
    {
      name: { en: "Lamp body", vi: "Thân đèn" },
      lift: 76,
      shapes: [
        ...prism(
          lampAt,
          "y",
          hull([...circle(hub, 19), [-12, 80], [12, 80]]),
          [-24, -4],
        ),
      ],
    },
    {
      name: { en: "Five RGB light arms", vi: "Năm cánh đèn RGB" },
      lift: 112,
      shapes: lampArms.flatMap((degrees) => {
        const at = (outline: Flat[]) => turnedTo(outline, degrees, hub);
        return [
          ...prism(lampAt, "y", at(link([12, 0], [36, 0], 4)), [-4, 2], true),
          ...prism(
            lampAt,
            "y",
            at([
              [32, -5],
              [40, -13],
              [56, -14],
              [62, -9],
              [114, -7],
              [114, 7],
              [36, 7],
            ]),
            [-4, 5],
          ),
          mark(
            lampAt,
            at([
              [62, -4],
              [110, -3],
              [110, 3],
              [62, 3],
            ]),
            5,
            "a-top",
          ),
          ...[74, 86, 98].map((u) => {
            const [a, b] = at([
              [u, -3.5],
              [u, 3],
            ]);
            return line([
              shifted(lampAt, [a[0], 5, a[1]]),
              shifted(lampAt, [b[0], 5, b[1]]),
            ]);
          }),
          mark(lampAt, at(circle([46, -5], 3)), 5, "deep"),
          mark(lampAt, at(circle([54, -7], 1.8)), 5, "deep"),
        ];
      }),
    },
    {
      name: { en: "LED eye", vi: "Mắt đèn LED" },
      lift: 152,
      shapes: [
        ...prism(lampAt, "y", circle(hub, 16), [2, 12]),
        mark(lampAt, circle(hub, 11), 12, "deep"),
        ...prism(lampAt, "y", circle(hub, 5), [12, 15], true, "a-top"),
      ],
    },
  ],
};

/** Keyed by project folder. A project without one shows its cover photo. */
// ------------------------------------------ Surgical robot (page decoration)
// Drawn flat, from the front: x to the right, y down from the menu bar. It
// follows public/assets/robot.png: a screen arm and two instrument arms.

const plate = (points: Flat[], tone: Tone): Shape => ({
  d: pathOf(points),
  tone,
});
const dot = (at: Flat, r: number, tone: Tone) => plate(circle(at, r), tone);
const between = (a: Flat, b: Flat, t: number): Flat => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** A box with round corners. */
const softBox = (x: number, y: number, w: number, h: number, r: number) =>
  hull(
    [
      [x + r, y + r],
      [x + w - r, y + r],
      [x + w - r, y + h - r],
      [x + r, y + h - r],
    ].flatMap((corner) => circle(corner as Flat, r)),
  );

const joint = (at: Flat, r: number) => [
  dot(at, r, "right"),
  dot(at, r * 0.72, "a-left"),
  dot(at, r * 0.5, "deep"),
  dot(at, r * 0.2, "a-top"),
];

/** An arm segment: shell, raised cover, slot and two screws. */
function limb(a: Flat, b: Flat, r: number, r2: number): Shape[] {
  const cover = [between(a, b, 0.24), between(a, b, 0.76)] as const;
  return [
    plate(link(a, b, r, r2), "left"),
    plate(link(cover[0], cover[1], r * 0.66, r2 * 0.66), "top"),
    plate(
      link(between(a, b, 0.42), between(a, b, 0.64), r * 0.24, r2 * 0.24),
      "deep",
    ),
    dot(between(a, b, 0.29), 1.7, "deep"),
    dot(between(a, b, 0.75), 1.7, "deep"),
  ];
}

/** A cable through four control points, as a thin filled ribbon. */
function cable([a, b, c, d]: [Flat, Flat, Flat, Flat], width = 2): Shape {
  const middle = Array.from({ length: 21 }, (_, i): Flat => {
    const t = i / 20;
    const s = 1 - t;
    const mix = (k: 0 | 1) =>
      s ** 3 * a[k] +
      3 * s * s * t * b[k] +
      3 * s * t * t * c[k] +
      t ** 3 * d[k];
    return [mix(0), mix(1)];
  });
  const edge = (side: number) =>
    middle.map(([x, y], i): Flat => {
      const [x0, y0] = middle[Math.max(i - 1, 0)];
      const [x1, y1] = middle[Math.min(i + 1, middle.length - 1)];
      const length = Math.hypot(x1 - x0, y1 - y0) || 1;
      return [
        x + (side * width * (y0 - y1)) / length,
        y + (side * width * (x1 - x0)) / length,
      ];
    });
  return plate([...edge(1), ...edge(-1).reverse()], "deep");
}

/** The tool on a wrist, pointing at `tip`, with a small helper finger. */
function instrument(wrist: Flat, tip: Flat, side: 1 | -1, needle: boolean) {
  const length = Math.hypot(tip[0] - wrist[0], tip[1] - wrist[1]);
  const angle = angleOf(wrist, tip);
  const at = (points: Flat[]) => turnedTo(points, angle, wrist);
  const spot = (u: number, v: number) => at([[u, v * side]])[0];
  const jaw = (way: number): Flat[] => [
    [length - 15, 0],
    [length - 8, way * 6.5],
    [length, way * 2],
    [length - 7, way * 2.6],
  ];
  return [
    // Helper finger: two short links and a probe.
    plate(link(spot(12, 12), spot(14, 34), 4.5), "left"),
    plate(link(spot(14, 34), spot(48, 38), 4.5, 3.6), "top"),
    plate(link(spot(48, 38), spot(74, 26), 2.6, 1.2), "a-left"),
    dot(spot(14, 34), 2.6, "a-top"),
    dot(spot(48, 38), 2.2, "a-top"),
    // Instrument.
    plate(at(pane(58, -1.5, length - 58 - (needle ? 12 : 13), 3)), "top"),
    ...(needle
      ? [
          plate(
            at([
              [length - 12, -1.5],
              [length, 0],
              [length - 12, 1.5],
            ]),
            "a-top",
          ),
        ]
      : [1, -1].map((way) => plate(at(jaw(way)), "a-top"))),
    plate(at(softBox(26, -6, 22, 12, 2.5)), "right"),
    plate(at(softBox(46, -4.5, 17, 9, 2)), "a-left"),
    plate(at(softBox(-15, -17, 36, 34, 7)), "left"),
    plate(at(softBox(19, -19, 8, 38, 3)), "a-left"),
    ...joint(wrist, 11),
  ];
}

const screenAt: Flat = [58, 246];
const onScreen = (outline: Flat[]) => turnedTo(outline, 8, screenAt);

/** A heartbeat across the screen. */
const trace: Flat[] = [
  [-50, 0],
  [-24, 0],
  [-17, -9],
  [-10, 0],
  [-4, 0],
  [3, -25],
  [11, 19],
  [17, 0],
  [30, 0],
  [36, -7],
  [42, 0],
  [50, 0],
];

const leftYoke: Flat = [236, 134];
const rightYoke: Flat = [398, 134];
const yoke = ([x, y]: Flat) => [
  plate(link([x, 80], [x, y], 24), "left"),
  plate(link([x, 88], [x, y - 24], 13), "top"),
  dot([x, 92], 3.4, "a-top"),
  ...joint([x, y], 15),
];

export const surgicalRobot: Shape[] = [
  // Screen arm.
  cable([
    [118, 74],
    [176, 130],
    [150, 230],
    [104, 258],
  ]),
  ...limb(leftYoke, [112, 58], 19, 16),
  ...limb([112, 58], [70, 170], 16, 12),
  plate(onScreen(softBox(-14, -66, 28, 30, 5)), "right"),
  ...joint([112, 58], 13),
  ...joint([70, 170], 11),
  plate(onScreen(softBox(-66, -46, 132, 92, 8)), "left"),
  plate(onScreen(softBox(-58, -39, 116, 68, 4)), "deep"),
  { d: pathOf(onScreen(trace), false), tone: "line" },
  ...[-50, -34, -18].map((u, i) =>
    plate(onScreen(softBox(u, 34, 12, 6, 2)), i === 1 ? "a-top" : "top"),
  ),
  plate(onScreen(circle([50, 37], 4)), "a-left"),

  // Right instrument arm, then the middle one in front of it.
  ...limb(rightYoke, [496, 206], 18, 16),
  ...limb([496, 206], [416, 276], 16, 12),
  ...instrument([416, 276], [308, 352], 1, false),
  ...joint([496, 206], 13),
  cable([
    [262, 196],
    [250, 140],
    [310, 150],
    [318, 226],
  ]),
  ...limb(rightYoke, [340, 256], 18, 16),
  ...limb([340, 256], [262, 186], 16, 12),
  ...instrument([262, 186], [204, 326], 1, true),
  ...joint([340, 256], 13),
  ...yoke(leftYoke),
  ...yoke(rightYoke),

  // Body, straight under the menu bar.
  plate(softBox(186, -30, 262, 126, 24), "left"),
  plate(pane(192, -30, 250, 42), "top"),
  plate(softBox(254, 24, 132, 44, 9), "deep"),
  plate(softBox(294, 32, 82, 28, 14), "a-left"),
  plate(softBox(298, 36, 74, 20, 10), "right"),
  ...[0, 1, 2, 3, 4].flatMap((column) =>
    [42, 50].map((y) => dot([334 + column * 7, y], 1.4, "a-top")),
  ),
  plate(softBox(262, 32, 16, 8, 2), "a-top"),
  dot([270, 52], 4.5, "top"),
  dot([222, 46], 20, "right"),
  dot([222, 46], 14, "a-left"),
  dot([222, 46], 9, "deep"),
  dot([218, 42], 2.6, "a-top"),
  plate(softBox(422, 20, 7, 52, 3.5), "a-top"),
  ...[28, 44, 60].map((y) => plate(softBox(398, y, 15, 4, 2), "deep")),
  {
    d: pathOf(
      [
        [204, 82],
        [430, 82],
      ],
      false,
    ),
    tone: "line",
  },
];

export const projectFigures: Record<string, Figure> = {
  "smart-pill-dispenser": dispenser,
  "chess-set": chess,
  "travel-guide": website,
  "so-101-robotic-arm": so101,
  "exo-glove-robotic-arm": gloveArm,
  "sesame-robot": sesame,
  "rgb-desk-lamp": lamp,
};
