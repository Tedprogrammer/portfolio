// The skill graph's data. To change a rating, edit the number here: both
// languages, all three views, and the experience tags read from this file.
//
// 1 Aware: courses or tutorials only
// 2 Beginner: used it with guidance or in one project
// 3 Proficient: use it on my own; shipped it in a project or job
// 4 Advanced: designed with it across several projects or jobs; can teach it
// 5 Expert: the person others come to
// null: not rated yet (drawn as a hollow dot)

type Text = { en: string; vi: string };

export type Level = 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5;

export const sources = {
  haemograph: {
    kind: "job",
    name: { en: "Haemograph", vi: "Haemograph" },
  },
  electra: {
    kind: "job",
    name: { en: "ElectraWireless", vi: "ElectraWireless" },
  },
  voteguard: { kind: "job", name: { en: "VoteGuard", vi: "VoteGuard" } },
  pointprecision: {
    kind: "job",
    name: { en: "Point Precision", vi: "Point Precision" },
  },
  cas: {
    kind: "job",
    name: { en: "IB CAS tournaments", vi: "Giải đấu IB CAS" },
  },
  pill: {
    kind: "project",
    name: { en: "Smart Pill Dispenser", vi: "Hộp chia thuốc thông minh" },
    slug: "smart-pill-dispenser",
  },
  chess: {
    kind: "project",
    name: { en: "Chess set", vi: "Bộ cờ vua" },
    slug: "chess-set",
  },
  travel: {
    kind: "project",
    name: { en: "Travel guide", vi: "Cẩm nang du lịch" },
    slug: "travel-guide",
  },
  so101: {
    kind: "project",
    name: { en: "SO-101 robotic arm", vi: "Tay máy SO-101" },
    slug: "so-101-robotic-arm",
  },
  glove: {
    kind: "project",
    name: { en: "Exo glove robotic arm", vi: "Tay máy điều khiển bằng găng" },
    slug: "exo-glove-robotic-arm",
  },
  sesame: {
    kind: "project",
    name: { en: "Sesame robot", vi: "Robot bốn chân Sesame" },
    slug: "sesame-robot",
  },
  cadet: {
    kind: "project",
    name: { en: "madebycadet.com", vi: "madebycadet.com" },
    href: "https://madebycadet.com",
  },
} satisfies Record<
  string,
  { kind: "job" | "project"; name: Text; slug?: string; href?: string }
>;

export type SourceId = keyof typeof sources;

export type Skill = {
  /** English name; also the unique id. */
  name: string;
  /** Only when Vietnamese differs. */
  vi?: string;
  level: Level | null;
  used: SourceId[];
  children?: Skill[];
};

function skill(
  name: string,
  level: Level | null,
  used: SourceId[] = [],
  vi?: string,
  children?: Skill[],
): Skill {
  return { name, level, used, vi, children };
}

export const disciplines = [
  {
    id: "mechanical",
    name: { en: "Mechanical", vi: "Cơ khí" },
    color: "oklch(0.38 0.2 293)",
    skills: [
      skill(
        "CAD",
        3,
        ["electra", "pointprecision", "pill", "chess"],
        "Thiết kế CAD",
        [
          skill("SolidWorks", 3, ["electra", "pointprecision", "pill"]),
          skill("Onshape", 2),
          skill("Shapr3D", 2, ["chess"]),
          skill("Blender", 2, ["chess"]),
          skill("AutoCAD", null),
        ],
      ),
      skill("Product design", 2.5, ["electra", "pill"], "Thiết kế sản phẩm", [
        skill("Enclosures", 2.5, ["electra", "pill"], "Vỏ thiết bị"),
        skill("Assemblies", 3, ["electra", "pill"], "Cụm lắp ráp"),
        skill("Drawings", 2, ["electra"], "Bản vẽ kỹ thuật"),
        skill("DFM", 2, ["electra"], "Thiết kế để sản xuất"),
        skill("FEA", null, [], "Phân tích FEA"),
      ]),
      skill("CNC machining", 2, ["pointprecision"], "Gia công CNC", [
        skill("Mastercam", 2, ["pointprecision"]),
        skill("Precision parts", 2, ["pointprecision"], "Chi tiết chính xác"),
      ]),
      skill(
        "Prototyping",
        3,
        ["haemograph", "pill", "chess", "so101", "glove", "sesame"],
        "Làm mẫu thử",
        [
          skill(
            "3D printing",
            3,
            ["pill", "chess", "so101", "glove", "sesame"],
            "In 3D",
          ),
          skill("Laser cutting", 2, ["chess"], "Cắt laser"),
          skill("Inkscape", 2, ["chess"]),
        ],
      ),
      skill("Mechanical assembly", 2.5, ["so101", "glove"], "Lắp ráp cơ khí", [
        skill("Robot chassis", 2, [], "Khung robot"),
        skill("Tolerances and fits", 2, ["so101"], "Dung sai lắp ghép"),
      ]),
    ],
  },
  {
    id: "electronics",
    name: { en: "Electronics", vi: "Điện tử" },
    color: "oklch(0.55 0.27 293)",
    skills: [
      skill(
        "Microcontrollers",
        3,
        ["pill", "glove", "sesame"],
        "Vi điều khiển",
        [
          skill("ESP32", 3, ["pill", "glove", "sesame"]),
          skill("Arduino", 3, ["pill", "glove"]),
        ],
      ),
      skill("Motors", 2.5, ["glove", "so101", "sesame"], "Động cơ", [
        skill("Servos", 3, ["glove", "so101", "sesame"], "Servo"),
        skill("Steppers", 2, ["glove"], "Động cơ bước"),
      ]),
      skill("Sensors and I/O", 2, ["pill", "glove"], "Cảm biến và I/O", [
        skill("Real-time clock", 2, ["pill"], "Đồng hồ thời gian thực"),
        skill("Displays", 2.5, ["pill", "sesame"], "Màn hình"),
        skill("Potentiometers", 2, ["glove"], "Biến trở"),
      ]),
      skill("Protocols", 2, ["pill", "glove", "sesame", "so101"], "Giao tiếp", [
        skill("I2C", 2.5, ["pill", "glove", "sesame"]),
        skill("Serial bus servos", 2, ["so101"], "Servo bus nối tiếp"),
      ]),
      skill("Wiring", 2.5, ["pill", "so101", "sesame"], "Đi dây", [
        skill("Breadboarding", 3, ["pill", "glove"], "Lắp mạch breadboard"),
        skill("Soldering", 2, ["sesame"], "Hàn mạch"),
        skill("Continuity testing", 2.5, ["sesame"], "Đo thông mạch"),
      ]),
      skill("PCB design", 2, ["haemograph"], "Thiết kế mạch in", [
        skill("KiCad", 2, ["haemograph"]),
      ]),
      skill("Power", 2, ["electra", "sesame", "glove"], "Nguồn điện", [
        skill("Wireless power", 2, ["electra"], "Truyền điện không dây"),
        skill("Buck converters", 2, ["sesame"], "Mạch hạ áp"),
        skill(
          "Bench supplies",
          2.5,
          ["glove", "so101", "sesame"],
          "Nguồn để bàn",
        ),
      ]),
    ],
  },
  {
    id: "software",
    name: { en: "Software", vi: "Phần mềm" },
    color: "oklch(0.13 0 0)",
    skills: [
      skill(
        "Embedded firmware",
        3,
        ["pill", "glove", "sesame"],
        "Firmware nhúng",
        [
          skill("C++", 2.5, ["pill", "glove", "sesame"]),
          skill("C", null),
          skill("Non-blocking code", 3, ["pill"], "Code không chặn"),
          skill("PlatformIO", 2, ["glove", "sesame"]),
        ],
      ),
      skill("Python", 2, ["haemograph", "so101"], undefined, [
        skill("NumPy", 2, ["so101"]),
      ]),
      skill("Analysis", null, [], "Tính toán", [skill("MATLAB", null)]),
      skill(
        "Web development",
        2.5,
        ["travel", "voteguard", "cadet"],
        "Lập trình web",
        [
          skill("HTML and CSS", 2.5, ["travel", "cadet"], "HTML và CSS"),
          skill("WordPress", 2.5, ["voteguard"]),
          skill("TypeScript", 2, ["cadet"]),
          skill("Next.js", 2, ["cadet"]),
        ],
      ),
      skill("IT support", 2.5, ["voteguard"], "Hỗ trợ IT", [
        skill("Email, hosting, DNS", 2.5, ["voteguard"]),
        skill("Cloud storage", 2.5, ["voteguard"], "Lưu trữ đám mây"),
        skill("Cybersecurity", 1.5, ["voteguard"], "An ninh mạng"),
      ]),
      skill(
        "Dev tools",
        2.5,
        ["pill", "so101", "travel", "cadet"],
        "Công cụ lập trình",
        [
          skill(
            "Git and GitHub",
            2.5,
            ["pill", "so101", "travel", "cadet"],
            "Git và GitHub",
          ),
          skill("Linux", 1),
        ],
      ),
    ],
  },
  {
    id: "robotics",
    name: { en: "Robotics", vi: "Robot" },
    color: "oklch(0.67 0.19 300)",
    skills: [
      skill("Robot arms", 2.5, ["so101", "glove"], "Tay máy", [
        skill("Forward kinematics", 2, ["so101"], "Động học thuận"),
        skill("Inverse kinematics", 2, ["so101"], "Động học nghịch"),
        skill("Teleoperation", 2, ["so101"], "Điều khiển từ xa"),
        skill("LeRobot", 2, ["so101"]),
      ]),
      skill("Motion control", 2, ["glove", "so101"], "Điều khiển chuyển động", [
        skill(
          "Servo calibration",
          2.5,
          ["glove", "so101", "sesame"],
          "Hiệu chỉnh servo",
        ),
        skill("PID", null),
      ]),
      skill(
        "System integration",
        2.5,
        ["pill", "sesame"],
        "Tích hợp hệ thống",
        [
          skill("Bring-up", 2.5, ["pill", "sesame"], "Chạy thử từng phần"),
          skill(
            "Component testing",
            3,
            ["pill", "glove", "sesame"],
            "Kiểm tra linh kiện",
          ),
          skill("Repeatability tests", 2, ["so101"], "Đo độ lặp lại"),
          skill("Wokwi simulation", 2, ["pill"], "Mô phỏng Wokwi"),
        ],
      ),
      skill("Autonomy", 1, [], "Tự hành", [
        skill("ROS 2", 1),
        skill("Computer vision", null, ["haemograph"], "Thị giác máy tính"),
      ]),
    ],
  },
  {
    id: "people",
    name: { en: "Teamwork", vi: "Làm việc nhóm" },
    color: "oklch(0.56 0 0)",
    skills: [
      skill("Events", 3, ["cas"], "Tổ chức sự kiện", [
        skill("Logistics planning", 3, ["cas"], "Lên kế hoạch hậu cần"),
        skill("Volunteers", 3, ["cas"], "Điều phối tình nguyện"),
        skill("Fundraising", 3, ["cas"], "Gây quỹ"),
      ]),
      skill("Collaboration", 2.5, ["electra"], "Phối hợp nhóm"),
      skill("Documentation", 2.5, ["pill", "so101", "glove"], "Viết tài liệu"),
    ],
  },
] satisfies Array<{ id: string; name: Text; color: string; skills: Skill[] }>;

export type DisciplineId = (typeof disciplines)[number]["id"];

export type FlatSkill = Skill & {
  discipline: (typeof disciplines)[number];
  parent?: string;
};

export const allSkills: FlatSkill[] = disciplines.flatMap((discipline) =>
  (discipline.skills as Skill[]).flatMap((group) => [
    {
      ...group,
      discipline,
      // A parent was used wherever any of its children were.
      used: [
        ...new Set([
          ...group.used,
          ...(group.children ?? []).flatMap((child) => child.used),
        ]),
      ],
    },
    ...(group.children ?? []).map((child) => ({
      ...child,
      discipline,
      parent: group.name,
    })),
  ]),
);

/** Strongest first; unrated skills last. */
export function byLevel(first: FlatSkill, second: FlatSkill) {
  return (second.level ?? 0) - (first.level ?? 0);
}

export function skillsUsedIn(source: SourceId) {
  return allSkills.filter((item) => item.used.includes(source)).sort(byLevel);
}
