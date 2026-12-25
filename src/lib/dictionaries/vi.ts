import type { Dictionary } from "./en";

// Written for Vietnamese readers, not translated line by line from en.ts.
const vi: Dictionary = {
  site: {
    name: "Luong Hieu Trinh",
    title: "Luong Hieu Trinh | Sinh viên kỹ thuật cơ điện tử",
    description:
      "Dự án, kinh nghiệm và kỹ năng của Luong Hieu Trinh, sinh viên cơ điện tử tại Đại học RMIT.",
  },
  header: {
    skipToContent: "Đến nội dung chính",
    primaryNavigation: "Menu chính",
    projects: "Dự án",
    experience: "Kinh nghiệm",
    skills: "Kỹ năng",
    contact: "Liên hệ",
  },
  languageSwitch: {
    label: "Ngôn ngữ",
    en: { short: "EN", name: "English" },
    vi: { short: "VI", name: "Tiếng Việt" },
  },
  hero: {
    eyebrow: "Sinh viên kỹ thuật cơ điện tử",
    intro:
      "Kết hợp thiết kế sản phẩm, gia công cơ khí, điện tử và phần mềm để chế tạo robot.",
    exploreWork: "Xem dự án",
  },
  about: {
    portraitAlt: "Ảnh chân dung Luong Hieu Trinh",
    links: "Thông tin liên hệ",
  },
  projects: {
    eyebrow: "02 / Dự án",
    heading: "Dự án cá nhân",
    empty: "Chưa có dự án nào.",
    boardHint: "Rê chuột ngang để tháo rời. Nhấn để mở.",
    takeApart: "Tháo rời",
    illustration: "Hình minh họa đơn giản, không phải bản CAD gốc.",
    fullStory: "Xem chi tiết dự án",
    previous: "Dự án trước",
    next: "Dự án tiếp",
    close: "Đóng",
  },
  experience: {
    eyebrow: "03 / Kinh nghiệm",
    heading: "Học bằng cách bắt tay vào làm",
    professional: "Kinh nghiệm làm việc",
    seeSkills: "Xem các kỹ năng này trên bản đồ",
    education: {
      school: "Đại học RMIT",
      label: "Học vấn",
      degree: "Cử nhân Kỹ thuật (Sản xuất tiên tiến và Cơ điện tử), hệ danh dự",
      period: "07/2025 – 06/2029",
      summary:
        "Các môn học gồm toán cao cấp, thiết kế cơ khí, vật liệu và cơ học, thiết kế cho lắp ráp và tự động hóa. Tôi tham gia các đội Advanced RMIT Competitive Robotics, RUASRT và RMIT Rover Payload, đồng thời là thành viên của Engineers Australia.",
    },
    roles: [
      {
        period: "08/2026 – 12/2026",
        role: "Trợ lý nghiên cứu",
        id: "haemograph",
        organization: "Haemograph",
        location: "Moonee Ponds, VIC",
        summary:
          "Tham gia nghiên cứu và phát triển mẫu thử của một thiết bị y sinh, phụ trách các phần việc về thiết kế cơ khí, điện tử và phân tích hình ảnh bằng Python.",
      },
      {
        period: "05/2026 – 11/2026",
        role: "Thực tập sinh thiết kế sản phẩm",
        id: "electra",
        organization: "ElectraWireless",
        location: "Làm việc từ xa",
        summary:
          "Phụ trách thiết kế cơ khí cho bốn thiết bị nhà bếp không dây, dựng mô hình SolidWorks và bản vẽ kỹ thuật. Phối hợp với nhóm điện để tích hợp truyền điện không dây, viết một bài nghiên cứu và soạn hồ sơ sáng chế.",
      },
      {
        period: "12/2025 – nay",
        role: "Tình nguyện viên hỗ trợ IT và hệ thống số",
        id: "voteguard",
        organization: "VoteGuard International Ltd.",
        location: "Claymore, NSW",
        summary:
          "Quản lý website WordPress của tổ chức, xử lý sự cố email, hosting và DNS, hỗ trợ quản lý dữ liệu trên đám mây và bảo mật.",
      },
      {
        period: "11/2025 – 02/2026",
        role: "Nhân viên vận hành máy CNC",
        id: "pointprecision",
        organization: "Point Precision Engineering Pty Ltd.",
        location: "Nunawading, VIC",
        summary:
          "Trực tiếp tham gia các công đoạn gia công CNC, làm ra một sản phẩm bằng SolidWorks và Mastercam, đồng thời học kỹ thuật gia công chính xác và lắp ráp.",
      },
      {
        period: "01/2024 – 08/2025",
        role: "Trưởng ban tổ chức giải đấu và sự kiện",
        id: "cas",
        organization: "Hoạt động CAS (chương trình IB): giải đấu và gây quỹ",
        location: "TP. Hồ Chí Minh",
        summary:
          "Tổ chức các giải cờ vua và cầu lông cho hơn 100 người chơi, lo khâu hậu cần, điều phối tình nguyện viên và gây quỹ được khoảng 1.000 AUD cho các tổ chức từ thiện địa phương.",
      },
    ],
  },
  skills: {
    eyebrow: "01 / Kỹ năng",
    heading: "Bản đồ kỹ năng",
    guide:
      "Chấm càng to thì kỹ năng càng vững, chấm rỗng là chưa đánh giá. Chọn một dự án hoặc công việc để xem tôi đã dùng những kỹ năng nào.",
    explore: "Xem toàn bộ bản đồ kỹ năng",
    collapse: "Thu gọn",
    disciplineCount: "lĩnh vực",
    jobCount: "công việc",
    projectCount: "dự án",
    byLevel: "Kỹ năng theo lĩnh vực và cấp độ",
    view: "Kiểu xem",
    views: { graph: "Bản đồ", tree: "Cây kỹ năng", bars: "Biểu đồ" },
    discipline: "Lĩnh vực",
    sourceKinds: { project: "Dự án", job: "Công việc" },
    level: "Cấp độ",
    levelShort: "Cấp",
    unrated: "Chưa đánh giá",
    unratedMeaning: "Có trong danh sách nhưng tôi chưa tự đánh giá.",
    levels: [
      {
        name: "Biết qua",
        meaning: "Hiểu nó dùng để làm gì, mới học qua khóa học",
      },
      {
        name: "Cơ bản",
        meaning: "Đã dùng khi có người hướng dẫn hoặc trong một dự án",
      },
      {
        name: "Thành thạo",
        meaning: "Tự dùng được, đã áp dụng vào dự án hoặc công việc",
      },
      {
        name: "Nâng cao",
        meaning: "Đã dùng trong nhiều dự án, có thể hướng dẫn người khác",
      },
      { name: "Chuyên gia", meaning: "Là người mọi người tìm đến khi cần" },
    ],
    search: "Tìm kỹ năng hoặc dự án",
    sorts: {
      high: "Cao đến thấp",
      low: "Thấp đến cao",
      name: "A đến Z",
      discipline: "Theo lĩnh vực",
    },
    zoomIn: "Phóng to",
    zoomOut: "Thu nhỏ",
    clear: "Bỏ chọn",
    related: "Kỹ năng liên quan",
    usedIn: "Đã dùng trong",
    notUsed: "Chưa dùng trong dự án nào.",
    skillCount: "kỹ năng",
    openProject: "Xem dự án",
    overviewTitle: "Chọn một kỹ năng hoặc dự án",
    overviewBody:
      "Xem cấp độ, các kỹ năng liên quan và nơi tôi đã dùng. Phóng to rồi kéo để di chuyển.",
    byDiscipline: "Cấp độ trung bình và số kỹ năng",
    strongest: "Kỹ năng vững nhất",
    learningNext: "Đang rèn thêm hoặc chưa đánh giá",
  },
  contact: {
    eyebrow: "04 / Liên hệ",
    heading: "Cùng làm điều gì đó có ích nhé.",
    intro:
      "Bạn có dự án, công việc hay ý tưởng muốn hợp tác? Cứ gửi email hoặc kết nối với tôi qua các kênh ở đây.",
    labels: {
      email: "Email",
      linkedin: "LinkedIn",
      github: "GitHub",
      phone: "Điện thoại",
    },
  },
  resume: {
    open: "Xem CV",
    title: "Luong Hieu Trinh - CV (tiếng Anh)",
    pages: "1 trang",
    close: "Đóng CV",
    openPdf: "Mở PDF",
    download: "Tải về",
    openInNewTab: "Mở CV (PDF) trong tab mới",
    previewAlt: "Hình xem trước CV của Luong Hieu Trinh",
  },
  project: {
    breadcrumb: "Đường dẫn",
    projects: "Dự án",
    back: "Về danh sách dự án",
    untranslated: "Bài viết này hiện chỉ có bản tiếng Anh.",
  },
  og: {
    homeTagline: "Kỹ thuật cơ điện tử · RMIT",
    projectTagline: (year: string) => `Dự án · ${year} · Luong Hieu Trinh`,
  },
};

export default vi;
