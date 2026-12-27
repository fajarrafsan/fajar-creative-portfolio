// Site content. Kept apart from the view layer so the copy, links, and stack
// lists can be edited without touching any animation code.

import { dual, type Dual } from "@/app/lib/dual";

export const linkedInUrl = "https://www.linkedin.com/in/fajar-rafsan-80822b394/";
export const githubUrl = "https://github.com/fajarrafsan";
export const email = "fajar.rafsan02@gmail.com";

export const profileName = "Fajar Rafsan";
export const profilePhotoSrc = "/profile.jpeg";

/** Strings used in more than one section. The rest sits next to its markup. */
export const copy = {
  skipToContent: dual("Lompat ke konten utama", "Skip to main content"),
  mobileNav: dual("Navigasi", "Navigation"),
  viewCv: dual("Lihat CV", "View CV"),
  photoAlt: dual(`Foto ${profileName}`, `Photo of ${profileName}`),
  mailSubject: dual("Peluang full-stack", "Full-stack opportunity"),
  copiedStatus: dual("Alamat email tersalin ke papan klip", "Email address copied to the clipboard"),
  liveDemo: dual("Demo", "Demo"),
  opensNewTab: dual("dibuka di tab baru", "opens in a new tab"),
};

// Permalinks to the exact commit, so the lines keep pointing at the code described.
const tiketKilatCode = "https://github.com/fajarrafsan/TiketKilatBE/blob/4eef3d1bca86d485c6089782bafc606f8974039f/src/main/java/com/projekan/tiket_pesawat";
const wartaCode = "https://github.com/fajarrafsan/warta-backend/blob/9761e5084edc049569a8089059c0e82ba2ee40b3";
const roomlyCode = "https://github.com/fajarrafsan/REST-API-Hotel-Booking/blob/ad871c727dd55dee2c187e71717b13ceec26b8e4";

export type Project = {
  title: string;
  type: Dual;
  note: Dual;
  /** Large, with its screenshot. Everything else goes to the list under it. */
  featured?: boolean;
  /** One engineering decision, in a sentence or two. The code behind it is on the project page. */
  decision?: { text: Dual };
  stack: string[];
  /** Tools the code uses but the page does not print there. Feeds the stack section only. */
  uses?: string[];
  variant: string;
  /**
   * The app's own colour, copied from its stylesheet, for the large projects.
   * `text` is whichever of the two is readable on it (4.5:1 or better).
   */
  colour?: { field: string; text: "paper" | "ink" };
  /** Key in `lib/covers`, for the large projects. */
  screen?: string;
  coverAlt?: Dual;
  demo: string | null;
  demoLabel?: Dual;
  sourceNotice?: Dual;
  links: [Dual | string, string][];
};

export type BackendRuntime = "go" | "spring";

export type RequestStep = { node: string; text: Dual };

export type RequestCase = {
  label: Dual;
  steps: RequestStep[];
  status: string;
  /** Copied from the server's own response, so it stays in the language the code uses. */
  message: string;
  outcome: Dual;
};

export type RequestScenario = {
  id: string;
  project: string;
  runtime: BackendRuntime;
  title: Dual;
  request: string;
  /** What each node on the map means for this one request. */
  nodes: Record<string, Dual | string>;
  good: RequestCase;
  bad: RequestCase;
  href?: string;
};

/**
 * Four requests a visitor can send through the map.
 *
 * Statuses and messages are the ones the code returns (read from the public
 * repositories on 2026-12-26). Nothing here calls a real server.
 */
export const requestScenarios: RequestScenario[] = [
  {
    id: "webhook",
    project: "TiketKilat",
    runtime: "spring",
    title: dual("Notifikasi pembayaran masuk", "A payment notification arrives"),
    request: "POST /payment/notification",
    nodes: { payments: "Midtrans", auth: "SHA-512", service: "PaymentService", data: "PostgreSQL" },
    good: {
      label: dual("Kirim dari Midtrans", "Send it from Midtrans"),
      steps: [
        { node: "payments", text: dual("Midtrans mengabari bahwa pesanan sudah dibayar", "Midtrans reports that an order has been paid") },
        { node: "auth", text: dual("Tanda tangan dihitung ulang, hasilnya cocok", "The signature is recomputed and it matches") },
        { node: "service", text: dual("Statusnya ditanyakan sekali lagi ke Midtrans", "The status is checked with Midtrans once more") },
        { node: "data", text: dual("Status booking diperbarui di database", "The booking status is updated in the database") },
      ],
      status: "200 OK",
      message: "Notifikasi diproses",
      outcome: dual("Tiket dianggap lunas setelah dua kali dicek.", "The ticket counts as paid only after two checks."),
    },
    bad: {
      label: dual("Palsukan tanda tangannya", "Fake the signature"),
      steps: [
        { node: "payments", text: dual("Seseorang mengirim notifikasi lunas palsu", "Someone sends a fake paid notification") },
        { node: "auth", text: dual("Tanda tangan dihitung ulang, hasilnya beda", "The signature is recomputed and it differs") },
      ],
      status: "400 Bad Request",
      message: "Signature Midtrans tidak valid",
      outcome: dual("Berhenti di sini. Database tidak tersentuh.", "It stops here. The database is never touched."),
    },
    href: `${tiketKilatCode}/services/PaymentService.java#L150-L171`,
  },
  {
    id: "publish",
    project: "Warta",
    runtime: "go",
    title: dual("Menerbitkan artikel", "Publishing an article"),
    request: "POST /api/v1/articles",
    nodes: { client: "React", router: "net/http", middleware: "CORS / log", auth: dual("JWT + peran", "JWT + role"), service: "ArticleService", data: "PostgreSQL" },
    good: {
      label: dual("Masuk sebagai penulis", "Sign in as an author"),
      steps: [
        { node: "client", text: dual("Penulis menekan terbitkan di editor", "The author presses publish in the editor") },
        { node: "middleware", text: dual("Request dicatat dan asalnya diperiksa", "The request is logged and its origin checked") },
        { node: "router", text: dual("Router mencocokkan method dan alamatnya", "The router matches the method and path") },
        { node: "auth", text: dual("Token sah, perannya penulis", "The token is valid, the role is author") },
        { node: "service", text: dual("Isi artikel divalidasi", "The article content is validated") },
        { node: "data", text: dual("Artikel tersimpan", "The article is saved") },
      ],
      status: "201 Created",
      message: "Location: /api/v1/articles/{id}",
      outcome: dual("Alamat artikel baru dikirim balik lewat header Location.", "The new article's address comes back in the Location header."),
    },
    bad: {
      label: dual("Masuk sebagai pembaca", "Sign in as a reader"),
      steps: [
        { node: "client", text: dual("Pembaca memanggil API-nya langsung, melewati tampilan", "A reader calls the API directly, bypassing the interface") },
        { node: "middleware", text: dual("Request dicatat dan asalnya diperiksa", "The request is logged and its origin checked") },
        { node: "router", text: dual("Router mencocokkan method dan alamatnya", "The router matches the method and path") },
        { node: "auth", text: dual("Token sah, tapi perannya cuma pembaca", "The token is valid, but the role is only reader") },
      ],
      status: "403 Forbidden",
      message: "role kamu tidak punya akses ke endpoint ini",
      outcome: dual("Menyembunyikan tombol saja tidak cukup, jadi server ikut menolak.", "Hiding the button is not enough, so the server refuses too."),
    },
    href: `${wartaCode}/internal/middleware/auth.go#L67-L77`,
  },
  {
    id: "autosave",
    project: "Kuis Akademik",
    runtime: "go",
    title: dual("Menyimpan jawaban kuis", "Saving a quiz answer"),
    request: "PUT /attempts/{id}/answers/{id}",
    nodes: { client: "React + TS", auth: dual("Sesi", "Session"), router: "net/http", service: dual("Cek revisi", "Revision check"), data: "SQL" },
    good: {
      label: dual("Jawab seperti biasa", "Answer as usual"),
      steps: [
        { node: "client", text: dual("Jawaban dikirim bersama nomor revisinya", "The answer is sent with its revision number") },
        { node: "auth", text: dual("Sesi peserta masih aktif", "The student's session is still active") },
        { node: "router", text: dual("Request diarahkan ke layanan ujian", "The request is routed to the exam service") },
        { node: "service", text: dual("Waktu belum habis, revisinya cocok", "Time is not up and the revision matches") },
        { node: "data", text: dual("Jawaban tersimpan, revisi naik satu", "The answer is saved and the revision goes up") },
      ],
      status: "200 OK",
      message: '{ "revision": 4, "saved_at": "..." }',
      outcome: dual("Nomor revisi baru dipakai untuk simpanan berikutnya.", "The new revision number is used for the next save."),
    },
    bad: {
      label: dual("Jawab dari dua tab", "Answer from two tabs"),
      steps: [
        { node: "client", text: dual("Tab lama mengirim jawaban dengan revisi lama", "An old tab sends an answer with an old revision") },
        { node: "auth", text: dual("Sesi peserta masih aktif", "The student's session is still active") },
        { node: "router", text: dual("Request diarahkan ke layanan ujian", "The request is routed to the exam service") },
        { node: "service", text: dual("Revisi di server sudah lebih baru", "The server already has a newer revision") },
      ],
      status: "409 Conflict",
      message: "Jawaban berubah di sesi lain. Muat ulang percobaan sebelum menyimpan",
      outcome: dual("Jawaban yang sudah tersimpan aman. Tidak ada yang tertimpa diam-diam.", "The saved answer is safe. Nothing is silently overwritten."),
    },
  },
  {
    id: "booking",
    project: "Roomly",
    runtime: "spring",
    title: dual("Memesan kamar hotel", "Booking a hotel room"),
    request: "POST /api/bookings",
    nodes: { client: "React + TS", gateway: dual("Batas request", "Rate limit"), auth: "JWT", service: "booking-service", data: "PostgreSQL", events: "RabbitMQ" },
    good: {
      label: dual("Pesan setelah login", "Book after signing in"),
      steps: [
        { node: "client", text: dual("Tamu memilih tanggal dan kamar", "A guest picks dates and a room") },
        { node: "gateway", text: dual("Gateway melihat ada token, lalu meneruskan request", "The gateway sees a token and forwards the request") },
        { node: "auth", text: dual("Token tamu diperiksa", "The guest's token is checked") },
        { node: "service", text: dual("Kamar ditahan untuk tanggal itu", "The room is held for those dates") },
        { node: "data", text: dual("Booking tersimpan", "The booking is saved") },
        { node: "events", text: dual("Event BOOKING_CREATED dikirim ke service notifikasi", "A BOOKING_CREATED event goes to the notification service") },
      ],
      status: "201 Created",
      message: "Booking created successfully",
      outcome: dual("Notifikasi dibuat dari event, jadi tamu tidak ikut menunggu.", "The notification is made from the event, so the guest does not wait for it."),
    },
    bad: {
      label: dual("Pesan tanpa login", "Book without signing in"),
      steps: [
        { node: "client", text: dual("Request dikirim tanpa token", "The request is sent without a token") },
        { node: "gateway", text: dual("Gateway membatasi request lalu meneruskannya", "The gateway applies the rate limit, then forwards it") },
        { node: "auth", text: dual("Tidak ada token yang bisa diperiksa", "There is no token to check") },
      ],
      status: "401 Unauthorized",
      message: "Authentication required. Please login first.",
      outcome: dual("Orang yang tidak dikenal tidak sempat menahan kamar.", "A stranger never gets to hold the room."),
    },
    href: `${roomlyCode}/booking-service/src/main/java/com/booking_service/booking/controller/BookingController.java#L30-L40`,
  },
];

/**
 * One list, in reading order. `featured` projects are shown large and need a
 * real screenshot in `lib/covers`; everything else goes to the text list below
 * them. Both work for any count.
 */
export const projects: Project[] = [
  {
    title: "Warta",
    type: dual("Platform publikasi, Go & React", "Publishing platform, Go & React"),
    featured: true,
    note: dual(
      "Situs artikel bergaya majalah, dengan ruang redaksi untuk penulis dan admin. Penulis menyusun artikel di editor Markdown, admin memoderasi komentar dan melihat statistik pembaca.",
      "A magazine-style article site with a newsroom for authors and admins. Authors write in a Markdown editor, admins moderate comments and see reader statistics.",
    ),
    decision: {
      text: dual(
        "Draft orang lain dijawab 404, bukan 403. Dengan begitu tidak ada yang tahu ada tulisan yang belum terbit.",
        "Someone else's draft is answered with a 404, not a 403, so nobody learns that an unpublished article exists.",
      ),
    },
    stack: ["Go", "React 19", "PostgreSQL", "JWT", "Markdown", "Tailwind 4", "Vitest"],
    uses: ["JavaScript", "Redis", "Docker"],
    variant: "warta",
    colour: { field: "#be185d", text: "paper" },
    screen: "warta-artikel",
    coverAlt: dual("Halaman artikel Warta dengan judul besar dan isi tulisan contoh", "A Warta article page with a large headline and sample text"),
    demo: "https://sharing-vision-frontend-ivory.vercel.app",
    demoLabel: dual("Demo tampilan, tanpa artikel", "Interface demo, no articles"),
    links: [
      ["Front-end", "https://github.com/fajarrafsan/warta-frontend"],
      ["Go API", "https://github.com/fajarrafsan/warta-backend"],
    ],
  },
  {
    title: "Kuis Akademik",
    type: dual("Platform kuis, Go & TypeScript", "Quiz platform, Go & TypeScript"),
    featured: true,
    note: dual(
      "Kelas, bank soal, penugasan, dan buku nilai untuk sekolah atau kursus. Jawaban tersimpan otomatis, nilainya dihitung server, lalu bisa diekspor ke CSV.",
      "Classes, a question bank, assignments, and a gradebook for schools or courses. Answers save themselves, the server does the grading, and results export to CSV.",
    ),
    decision: {
      text: dual(
        "Kalau waktu habis dan browser siswa sudah tertutup, server yang mengakhiri kuisnya lalu menilai jawaban terakhir yang tersimpan.",
        "If time runs out while a student's browser is closed, the server ends the quiz and grades the last answers that were saved.",
      ),
    },
    stack: ["Go", "React 19", "TypeScript", "PostgreSQL", "SQLite", "Vite", "Docker"],
    variant: "kuis",
    colour: { field: "#06675f", text: "paper" },
    screen: "kuis",
    coverAlt: dual("Siswa mengerjakan soal fisika di Kuis Akademik, dengan daftar soal dan sisa waktu", "A student answering a physics question in Kuis Akademik, with the question list and time left"),
    demo: null,
    sourceNotice: dual("Repositori privat. Demo publik belum tersedia.", "Private repository. No public demo yet."),
    links: [],
  },
  {
    title: "TiketKilat",
    type: dual("Reservasi penerbangan, Java & React", "Flight reservation, Java & React"),
    featured: true,
    note: dual(
      "Pesan tiket pesawat dari awal sampai akhir: cari penerbangan, unggah KTP, bayar lewat Midtrans Snap, pilih kursi, lalu unduh e-ticket PDF ber-QR.",
      "Book a flight from start to finish: search, upload an ID, pay through Midtrans Snap, pick a seat, then download a PDF e-ticket with a QR code.",
    ),
    decision: {
      text: dual(
        "Batas waktu tidak bisa membatalkan tiket yang sudah lunas. Database mengecek statusnya sekali lagi tepat sebelum membatalkan.",
        "The timer cannot cancel a ticket that has been paid. The database checks the status once more right before it cancels.",
      ),
    },
    stack: ["Java 21", "Spring Boot 3", "PostgreSQL", "Spring Security", "Midtrans", "React 19", "TypeScript", "Tailwind 4"],
    uses: ["JWT"],
    variant: "tiketkilat",
    colour: { field: "#dfbd76", text: "ink" },
    screen: "tiketkilat-bayar",
    coverAlt: dual("Halaman pembayaran TiketKilat dengan sisa waktu dan ringkasan pesanan", "The TiketKilat payment page with the time left and the order summary"),
    demo: null,
    links: [
      ["Front-end", "https://github.com/fajarrafsan/TiketKilatFE"],
      ["REST API", "https://github.com/fajarrafsan/TiketKilatBE"],
    ],
  },
  {
    title: "Roomly",
    type: dual("Reservasi hotel, microservices", "Hotel reservation, microservices"),
    featured: true,
    note: dual(
      "Reservasi hotel yang dipecah menjadi sembilan service di balik satu API gateway, dari kamar, booking, sampai pembayaran Midtrans dan invoice PDF. Dashboard-nya dwibahasa ID/EN.",
      "Hotel reservations split into nine services behind one API gateway, from rooms and bookings to Midtrans payments and PDF invoices. The dashboard is bilingual, ID/EN.",
    ),
    decision: {
      text: dual(
        "Kamar terakhir tidak bisa dipesan dua orang. Stok tanggal itu dikunci dulu di database, jadi pemesan kedua menunggu giliran, lalu ditolak kalau kamarnya habis.",
        "Two people cannot book the last room. The stock for that date is locked in the database first, so a second guest waits their turn and is refused if no room is left.",
      ),
    },
    stack: ["Spring Boot", "Eureka", "RabbitMQ", "Hibernate", "PostgreSQL", "Docker", "React 19", "TypeScript"],
    uses: ["Java", "Spring Security", "JWT", "Redis", "Flyway", "Tailwind"],
    variant: "roomly",
    colour: { field: "#1e3a8a", text: "paper" },
    screen: "roomly-pesan",
    coverAlt: dual("Langkah terakhir memesan kamar di Roomly, dengan tanggal, tamu, dan total harga", "The last step of booking a room in Roomly, with the dates, guests, and total price"),
    demo: null,
    links: [
      ["Front-end", "https://github.com/fajarrafsan/RoomlyHotel"],
      ["Microservices API", "https://github.com/fajarrafsan/REST-API-Hotel-Booking"],
    ],
  },
  {
    title: "GlowMarket",
    type: dual("Toko emas & pembukuan, Java & React", "Gold store & bookkeeping, Java & React"),
    featured: true,
    note: dual(
      "Toko perhiasan emas dengan pembayaran Xendit, ongkir RajaOngkir, chat real-time, dan poin loyalitas. Setiap penjualan langsung tercatat di pembukuan, debit dan kreditnya selalu sama.",
      "A gold jewellery store with Xendit payments, RajaOngkir shipping, real-time chat, and loyalty points. Every sale goes straight into the books, with debits and credits always equal.",
    ),
    decision: {
      text: dual(
        "Laba dihitung dari harga modal yang tercatat saat barang terjual. Kalau pemasok menaikkan harga, laporan lama tidak ikut berubah.",
        "Profit uses the cost price recorded at the moment of sale. When a supplier raises prices, old reports do not change.",
      ),
    },
    stack: ["Spring Boot 4", "PostgreSQL", "Hibernate", "Flyway", "WebSocket", "Xendit", "Swagger", "React 19"],
    uses: ["Java", "Spring Security", "JWT", "Docker", "Tailwind", "JavaScript"],
    variant: "glowmarket",
    colour: { field: "#805c27", text: "paper" },
    screen: "glowmarket-jurnal",
    coverAlt: dual("Daftar jurnal di panel admin GlowMarket, total debit dan kreditnya sama", "The journal list in GlowMarket’s admin panel, with equal debit and credit totals"),
    demo: "https://projek-react.vercel.app",
    demoLabel: dual("Demo tampilan", "Interface demo"),
    links: [
      ["Front-end", "https://github.com/fajarrafsan/GLOWMARKET"],
      ["REST API", "https://github.com/fajarrafsan/REST-API-GLOWMARKET"],
    ],
  },
  {
    title: "AniStream",
    type: dual("Platform streaming, Node & Redis", "Streaming platform, Node & Redis"),
    note: dual(
      "Katalog anime dengan pemutar multi-server, jadwal rilis mingguan, wishlist, dan riwayat tontonan. Katalognya disimpan di cache Redis.",
      "An anime catalogue with a multi-server player, weekly release schedule, wishlist, and watch history. The catalogue is cached in Redis.",
    ),
    stack: ["Node.js", "Express", "Redis", "React 19", "Google OAuth"],
    uses: ["JavaScript", "Tailwind", "PostgreSQL", "JWT"],
    variant: "anistream",
    demo: "https://rafsanime.fajarrafsan.my.id/",
    demoLabel: dual("Demo tampilan", "Interface demo"),
    links: [
      ["Front-end", "https://github.com/fajarrafsan/ANISTREAM-FE"],
      ["Back-end", "https://github.com/fajarrafsan/REST-API-ANISTREASM-BE"],
    ],
  },
  {
    title: "Arunika",
    type: dual("Landing page kopi, tanpa framework", "Coffee landing page, no framework"),
    note: dual(
      "Landing page brand kopi dengan katalog, filter produk, dan kartu produk dengan efek miring 3D. HTML, CSS, dan JavaScript tanpa framework, responsif sampai 320px.",
      "A coffee brand landing page with a catalogue, product filters, and product cards that tilt in 3D. HTML, CSS, and JavaScript without a framework, responsive down to 320px.",
    ),
    stack: ["HTML5", "CSS3", "JavaScript", "Motion"],
    variant: "arunika",
    coverAlt: dual("Beranda landing page kopi Arunika", "Arunika coffee landing page"),
    demo: "https://arunika-livid.vercel.app",
    links: [
      [dual("Repositori", "Repository"), "https://github.com/fajarrafsan/ARUNIKA"],
    ],
  },
  {
    title: "Aurumkala",
    type: dual("Pemantau harga emas, Spring Boot", "Gold-price monitor, Spring Boot"),
    note: dual(
      "API dan dashboard untuk harga resmi Antam dan UBS per pecahan. Kalau sumbernya terganggu, data terakhir yang terverifikasi tetap tersaji.",
      "An API and dashboard for official Antam and UBS prices by denomination. When a source goes down, the last verified data is still served.",
    ),
    stack: ["Java 21", "Spring Boot 3.5", "Spring Security", "JPA", "PostgreSQL", "Thymeleaf", "Jsoup", "OpenAPI"],
    variant: "aurumkala",
    demo: null,
    links: [
      [dual("Repositori", "Repository"), "https://github.com/fajarrafsan/AURUMKALA"],
    ],
  },
  {
    title: "SIA",
    type: dual("Sistem informasi akuntansi, Java", "Accounting information system, Java"),
    note: dual(
      "Jurnal, buku besar, dan laporan keuangan dalam satu aplikasi web. Aturan pencatatannya dari mata kuliah akuntansi saya.",
      "Journals, ledgers, and financial reports in one web app. The bookkeeping rules come from my accounting courses.",
    ),
    stack: ["Java", "Spring Boot", "Hibernate", "Spring Security", "Thymeleaf", "MySQL"],
    variant: "sia",
    // The Render demo answers 503 "service suspended" (checked 2026-12-26).
    // Put the URL back here once the service runs again.
    demo: null,
    links: [
      [dual("Repositori", "Repository"), "https://github.com/fajarrafsan/SIA-SISTEM_INFORMASI_AKUNTANSI"],
    ],
  },
  {
    title: "Toko Konsol",
    type: dual("Toko berbasis konsol, C", "Console storefront, C"),
    note: dual(
      "Toko yang jalan di terminal, ditulis dari nol dengan C: login, peran admin dan pengguna, tambah, ubah, dan hapus barang, sampai isi saldo. Tampilannya digambar sendiri tanpa pustaka UI. Di GitHub namanya Shopify-Console-C.",
      "A shop that runs in the terminal, written from scratch in C: login, admin and user roles, adding, editing, and deleting products, and balance top-ups. The interface is drawn by hand with no UI library. On GitHub it is called Shopify-Console-C.",
    ),
    stack: ["C", "Win32 Console", "ANSI Escape", "File I/O"],
    variant: "shopifyc",
    demo: null,
    links: [
      [dual("Repositori", "Repository"), "https://github.com/fajarrafsan/Shopify-Console-C"],
    ],
  },
];

/** For print: a name never breaks away from its version. */
export const stackLine = (project: Project) => project.stack.map((item) => item.replaceAll(" ", "\u00a0")).join(", ");

/** "React 19" and "React" are the same skill; the version is only for display. */
const toolName = (item: string) => item.replace(/\s+[\d.]+$/, "");

/** Every project that really uses a tool, read from its stack rather than typed twice. */
export function projectsUsing(tool: string) {
  return projects.filter((project) =>
    [...project.stack, ...(project.uses ?? [])].some((item) => toolName(item) === tool),
  );
}

/** In the order the stack section reads them out. The projects per tool are looked up. */
export const tools = [
  "Go",
  "Java",
  "Spring Boot",
  "Spring Security",
  "JWT",
  "Node.js",
  "Express",
  "RabbitMQ",
  "WebSocket",
  "PostgreSQL",
  "MySQL",
  "Redis",
  "Docker",
  "React",
  "TypeScript",
  "JavaScript",
  "Tailwind",
];

// Owned GitHub repository count verified on 2026-10-03: 23 public and 1 private.
export const profileStats = [
  { value: "24", label: dual("Repositori GitHub", "GitHub repositories") },
  { value: String(projects.length).padStart(2, "0"), label: dual("Proyek di halaman ini", "Projects on this page") },
  { value: "10", label: dual("Sertifikat pelatihan", "Training certificates") },
  { value: "3.64", label: dual("IPK", "GPA") },
];

/**
 * Work only. The degree and the bootcamp used to sit in this list too, which
 * meant the page stated them twice once education got its own section.
 */
/** Same facts as the downloadable CVs. Change both together. */
export const experience: {
  period: Dual;
  /** Year and month, both included. They place the bar on the timeline. */
  from: [number, number];
  to: [number, number];
  role: Dual;
  place: Dual;
  detail: Dual;
}[] = [
  {
    period: dual("Sep 2025 – Des 2025", "Sep 2025 – Dec 2025"),
    from: [2025, 9],
    to: [2025, 12],
    role: dual("Instruktur Java Fundamental", "Java Fundamentals Instructor"),
    place: dual("Beasiswa PUB, Universitas Nasional Pasim", "PUB Scholarship, Universitas Nasional Pasim"),
    detail: dual(
      "Memimpin kelas berisi 5 mahasiswa selama 4 bulan: logika dasar, OOP, lalu Web MVC. Di akhir kelas, kelimanya punya aplikasi web Spring Boot dan Thymeleaf yang berjalan.",
      "Led a class of 5 students for 4 months: basic logic, OOP, then Web MVC. By the end all five had a working Spring Boot and Thymeleaf web app.",
    ),
  },
  {
    period: dual("Sep 2024 – Mar 2025", "Sep 2024 – Mar 2025"),
    from: [2024, 9],
    to: [2025, 3],
    role: dual("Mentor Pemrograman C", "C Programming Mentor"),
    place: dual("Beasiswa PUB, Universitas Nasional Pasim", "PUB Scholarship, Universitas Nasional Pasim"),
    detail: dual(
      "Membimbing peserta beasiswa selama 7 bulan: pointer, manajemen memori, array dan struct, alur kontrol, dan operasi file.",
      "Mentored scholarship students for 7 months: pointers, memory management, arrays and structs, control flow, and file operations.",
    ),
  },
  {
    period: dual("Sep 2024 – Jun 2026", "Sep 2024 – Jun 2026"),
    from: [2024, 9],
    to: [2026, 6],
    role: dual("Asisten Dosen Akuntansi", "Accounting Teaching Assistant"),
    place: dual("Universitas Nasional Pasim", "Universitas Nasional Pasim"),
    detail: dual(
      "Menjalankan kelas tutorial 3 mata kuliah untuk 30 mahasiswa: menyiapkan materi, membahas studi kasus, serta memeriksa kuis, tugas, dan ujian.",
      "Ran tutorials in 3 courses for 30 students: preparing material, working through cases, and marking quizzes, assignments, and exams.",
    ),
  },
];

/**
 * Education.
 *
 * The scholarship is the thread worth pulling: the same PUB programme that
 * funded the accounting degree also funded the two-year programming bootcamp,
 * and every certificate below comes from it.
 */
export const education = {
  program: dual("S1 Akuntansi", "Bachelor of Accounting"),
  place: "Universitas Nasional Pasim",
  city: "Bandung",
  period: "2023 – 2026",
  from: [2023, 1] as [number, number],
  to: [2026, 12] as [number, number],
  gpa: "3.64",
  gpaScale: "4.00",
  gpaLabel: dual("IPK", "GPA"),
};

/**
 * The bootcamp, told as the path it actually was rather than a pile of
 * certificates.
 *
 * Stages follow the order in the CV. They carry no dates on purpose: some
 * certificates were issued long after the class itself (the C one was printed in
 * 2025 for a 2023 class).
 */
export const bootcamp = {
  name: dual("Bootcamp Pemrograman PUB", "PUB Programming Bootcamp"),
  place: "PUB Training Center",
  city: "Bandung",
  period: "2023 – 2026",
  from: [2023, 1] as [number, number],
  to: [2026, 12] as [number, number],
  /** Lowest and highest score across `certificates`. */
  scoreRange: "76–90",
  path: [
    dual("Logika & algoritma dengan C", "Logic & algorithms in C"),
    dual("Struktur data & basis data", "Data structures & databases"),
    dual("Web & kontrol versi", "Web & version control"),
    dual("Back-end Java", "Java back-end"),
    dual("Front-end React", "React front-end"),
  ],
};

export type CvRole = "fullstack" | "backend" | "frontend";
export type CvLanguage = "id" | "en";

export type CvFileDescriptor = {
  href: string;
  download: string;
  preview: string;
  pages: number;
  size: string;
};

export type CvProfile = {
  id: CvRole;
  label: Dual<string>;
  summary: Dual<string>;
  files: Record<CvLanguage, CvFileDescriptor>;
};

export const cvProfiles: CvProfile[] = [
  {
    id: "fullstack",
    label: dual("Full-Stack", "Full-Stack"),
    summary: dual(
      "Versi paling lengkap, untuk posisi yang mengerjakan API sekaligus tampilannya.",
      "The fullest version, for roles that cover both the API and the interface.",
    ),
    files: {
      id: {
        href: "/cv/CV_Fajar_Rafsan_Tanjung_FullStack_Developer_ID_UMUM.pdf",
        download: "CV_Fajar_Rafsan_Tanjung_FullStack_Developer_ID_UMUM.pdf",
        preview: "/cv/previews/fullstack-id.jpg?v=20260928",
        pages: 2,
        size: "183 KB",
      },
      en: {
        href: "/cv/CV_Fajar_Rafsan_Tanjung_FullStack_Developer.pdf",
        download: "CV_Fajar_Rafsan_Tanjung_FullStack_Developer.pdf",
        preview: "/cv/previews/fullstack-en.jpg?v=20260928",
        pages: 2,
        size: "184 KB",
      },
    },
  },
  {
    id: "backend",
    label: dual("Backend", "Backend"),
    summary: dual(
      "Isinya lebih banyak soal REST API, autentikasi, microservices, antrean pesan, cache, dan data.",
      "More about REST APIs, authentication, microservices, message queues, caching, and data.",
    ),
    files: {
      id: {
        href: "/cv/CV_Fajar_Rafsan_Tanjung_Backend_Developer_ID_UMUM.pdf",
        download: "CV_Fajar_Rafsan_Tanjung_Backend_Developer_ID_UMUM.pdf",
        preview: "/cv/previews/backend-id.jpg?v=20260928",
        pages: 2,
        size: "186 KB",
      },
      en: {
        href: "/cv/CV_Fajar_Rafsan_Tanjung_Backend_Developer.pdf",
        download: "CV_Fajar_Rafsan_Tanjung_Backend_Developer.pdf",
        preview: "/cv/previews/backend-en.jpg?v=20260928",
        pages: 2,
        size: "188 KB",
      },
    },
  },
  {
    id: "frontend",
    label: dual("Frontend", "Frontend"),
    summary: dual(
      "Isinya lebih banyak soal tampilan responsif, komponen React, login, dan integrasi REST API.",
      "More about responsive interfaces, React components, sign-in, and REST API integration.",
    ),
    files: {
      id: {
        href: "/cv/CV_Fajar_Rafsan_Tanjung_Frontend_Developer_ID_UMUM.pdf",
        download: "CV_Fajar_Rafsan_Tanjung_Frontend_Developer_ID_UMUM.pdf",
        preview: "/cv/previews/frontend-id.jpg?v=20260928",
        pages: 2,
        size: "182 KB",
      },
      en: {
        href: "/cv/CV_Fajar_Rafsan_Tanjung_Frontend_Developer.pdf",
        download: "CV_Fajar_Rafsan_Tanjung_Frontend_Developer.pdf",
        preview: "/cv/previews/frontend-en.jpg?v=20260928",
        pages: 2,
        size: "184 KB",
      },
    },
  },
];

/**
 * Training certificates, transcribed from the scans in `public/certificates`.
 *
 * All ten are issued by the same body — PUB Training Center Programming &
 * Accounting, run under the Pemberdayaan Umat Berkelanjutan scholarship at
 * Universitas Nasional PASIM Bandung — so the issuer is stated once on the
 * section rather than repeated on every row.
 *
 * Ordered newest first. `score` is the mark printed on the certificate;
 * the instructor certificate carries no mark, hence `null`.
 */
export const certificates = [
  {
    id: "frontend-advanced",
    title: dual("Advanced Front-End Programming", "Advanced Front-End Programming"),
    topic: dual("React", "React"),
    score: "87",
    date: dual("2 Juli 2026", "July 2, 2026"),
    src: "/certificates/frontend-advanced.jpg",
  },
  {
    id: "frontend-fundamental",
    title: dual("Fundamental Front-End Programming", "Fundamental Front-End Programming"),
    topic: dual("React", "React"),
    score: "89",
    date: dual("1 Januari 2026", "January 1, 2026"),
    src: "/certificates/frontend-fundamental.jpg",
  },
  {
    id: "logic-algorithm-c",
    title: dual("Logic & Algorithm Training", "Logic & Algorithm Training"),
    topic: dual("C", "C"),
    score: "83.85",
    date: dual("22 September 2025", "September 22, 2025"),
    src: "/certificates/logic-algorithm-c.jpg",
  },
  {
    id: "instructor-java",
    title: dual("Instruktur Fundamental Java Backend", "Instructor, Fundamental Java Backend"),
    topic: dual("Mengajar", "Teaching"),
    score: null,
    date: dual("15 September 2025", "September 15, 2025"),
    src: "/certificates/instructor-java.jpg",
  },
  {
    id: "github",
    title: dual("Git & GitHub Training", "Git & GitHub Training"),
    topic: dual("Version control", "Version control"),
    score: "90",
    date: dual("17 Mei 2025", "May 17, 2025"),
    src: "/certificates/github.jpg",
  },
  {
    id: "web-programming",
    title: dual("Web Programming Training", "Web Programming Training"),
    topic: dual("HTML, CSS, JavaScript", "HTML, CSS, JavaScript"),
    score: "86",
    date: dual("17 Mei 2025", "May 17, 2025"),
    src: "/certificates/web-programming.jpg",
  },
  {
    id: "backend-fundamental",
    title: dual("Fundamental Back-End Programming", "Fundamental Back-End Programming"),
    topic: dual("Java", "Java"),
    score: "87.95",
    date: dual("15 Mei 2025", "May 15, 2025"),
    src: "/certificates/backend-fundamental.jpg",
  },
  {
    id: "backend-advanced",
    title: dual("Advanced Back-End Programming", "Advanced Back-End Programming"),
    topic: dual("Java", "Java"),
    score: "76",
    date: dual("15 Mei 2025", "May 15, 2025"),
    src: "/certificates/backend-advanced.jpg",
  },
  {
    id: "data-structure",
    title: dual("Data Structure Training", "Data Structure Training"),
    topic: dual("Struktur data", "Data structures"),
    score: "87",
    date: dual("29 Juni 2024", "June 29, 2024"),
    src: "/certificates/data-structure.jpg",
  },
  {
    id: "database",
    title: dual("Database Training", "Database Training"),
    topic: dual("Basis data", "Databases"),
    score: "83.6",
    date: dual("29 Juni 2024", "June 29, 2024"),
    src: "/certificates/database.jpg",
  },
];


export const certificateIssuer = {
  org: "PUB Training Center, Programming & Accounting",
  campus: dual("Universitas Nasional Pasim, Bandung", "Universitas Nasional Pasim, Bandung"),
};
