export type NavigationItem = {
  title: string;
  children?: string[];
};

export type NavigationGroup = {
  title: string;
  items: NavigationItem[];
  icon: NavigationIconName;
};

const groupPrefixes: Record<string, string> = {
  Menu: "",
  "Admin Perizinan": "admin-perizinan",
  AVSEC: "avsec",
  "BANGLAND AAB": "bangland-aab",
  "Menu BMN": "menu-bmn",
  PPID: "ppid",
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function getNavigationHref(
  groupTitle: string,
  itemTitle: string,
  parentTitle?: string,
) {
  const prefix = groupPrefixes[groupTitle] ?? "";
  const parentPath = parentTitle ? slugify(parentTitle) : "";
  const itemPath = slugify(itemTitle);
  const segments = [prefix, parentPath, itemPath].filter(Boolean);

  return `/${segments.join("/")}`;
}

export function getStandaloneHref(label: string) {
  return `/${slugify(label)}`;
}

export function getNavigationGroupHref(groupTitle: string) {
  const prefix = groupPrefixes[groupTitle];
  return prefix ? `/${prefix}` : getStandaloneHref(groupTitle);
}

export type NavigationEntry = {
  label: string;
  href: string;
  section: string;
  parent?: string;
};

export type NavigationIconName =
  | "grid"
  | "shield"
  | "security"
  | "building"
  | "archive"
  | "info";

export const menuGroups: NavigationGroup[] = [
  {
    title: "Menu",
    icon: "grid",
    items: [
      { title: "Flight Status Information" },
      { title: "Ticketing" },
      { title: "Nearby Destination" },
      {
        title: "E-Information",
        children: [
          "Unduh Aplikasi OSS Tanjung Api",
          "Alur Pelayanan via OSS Tanjung Api",
          "Informasi Penerbangan 2024",
          "Hari Penerbangan Sipil Internasional",
        ],
      },
      {
        title: "Layanan Perizinan",
        children: [
          "Ajukan Permohonan",
          "PAS Orang",
          "Tanda Izin Mengemudi",
          "PAS Kendaraan",
          "Informasi Pelayanan PAS",
          "Track Permohonan",
          "Draft Permohonan",
          "Permohonan Anda",
          "Permohonan Tim Anda",
          "Permohonan PAS Kendaraan",
          "CBT PAS Orang",
          "Nilai CBT Saya",
        ],
      },
      { title: "Buat Akun OSS" },
      { title: "Survey Kepuasan Masyarakat" },
      { title: "Kontak Kami" },
      { title: "Layanan Pengaduan" },
    ],
  },
  {
    title: "Admin Perizinan",
    icon: "shield",
    items: [
      { title: "Database PAS Orang" },
      { title: "Database Tim" },
      { title: "Verifikasi PAS Orang" },
      { title: "Verifikasi PAS Kendaraan" },
      { title: "Verifikasi Tim" },
      { title: "Nilai CBT PAS Orang (All)" },
      { title: "Permohonan Belum Diajukan" },
    ],
  },
  {
    title: "AVSEC",
    icon: "security",
    items: [
      { title: "Log Kegiatan" },
      { title: "E-Learning" },
      { title: "Ceklist Kendaraan" },
      { title: "Penyisiran" },
      { title: "CCTV" },
      { title: "Pengendalian Hewan Liar" },
      { title: "Log DKT" },
      { title: "SCP" },
      { title: "Barang Pos Depan" },
      { title: "Buku Tamu" },
      { title: "Peminjaman Kunci" },
      { title: "Laporan Kejadian" },
      { title: "Data Pekebun" },
      { title: "Laporan Temuan" },
      { title: "Kinerja Petugas" },
      { title: "Master Data Laporan" },
      { title: "Laporan Dinas" },
      { title: "Cek Validitas PAS Bandara" },
      { title: "Perizinan PAS Visitor" },
    ],
  },
  {
    title: "BANGLAND AAB",
    icon: "building",
    items: [
      { title: "Inspeksi Sisi Udara" },
      { title: "Logbook BANGLAND" },
      { title: "Kondisi Konstruksi Perkerasan" },
      { title: "Maintenance Mower Tractor" },
      { title: "Inspeksi Sisi Darat" },
      { title: "Logbook A2B" },
      { title: "Logbook Solar" },
      { title: "Pinjaman Peralatan" },
      { title: "Weekly Assessment" },
      { title: "Check Serviceability" },
      { title: "E-Learning BANGLAND" },
    ],
  },
  {
    title: "Menu BMN",
    icon: "archive",
    items: [
      { title: "Registrasi Barang Baru" },
      { title: "Daftar Barang Aktif" },
      { title: "Daftar Barang Tidak Aktif" },
      { title: "Status Permintaan Unit" },
      { title: "History Perbaikan" },
    ],
  },
  {
    title: "PPID",
    icon: "info",
    items: [
      { title: "Profil PPID" },
      {
        title: "Informasi Publik",
        children: [
          "Informasi Berkala",
          "Profil Unit Kerja",
          "Profil Kepala Kantor",
          "Penghargaan",
          "Layanan Pengaduan PPID",
          "Laporan Tahunan",
          "Statistik Kepegawaian",
          "Statistik Keuangan",
          "Rencana Kerja",
          "Informasi Setiap Saat",
          "Informasi Serta Merta",
        ],
      },
      {
        title: "Layanan Informasi",
        children: [
          "Maklumat Pelayanan",
          "Standar Biaya",
          "Prosedur Permohonan Informasi",
          "Prosedur Keberatan Informasi",
          "Prosedur Pengajuan Sengketa Informasi",
          "Jadwal Pelayanan",
          "Laporan Layanan",
        ],
      },
    ],
  },
];

export const standaloneMenus = [
  "Permohonan",
  "Laporan WFA",
  "Inventaris Barang Milik Negara",
  "Profil",
  "Logout",
  "About",
];

export const navigationEntries: NavigationEntry[] = [
  ...menuGroups.map((group) => ({
    label: group.title,
    href: getNavigationGroupHref(group.title),
    section: group.title,
  })),
  ...menuGroups.flatMap((group) =>
    group.items.flatMap((item) => {
      const parentEntry = {
        label: item.title,
        href: getNavigationHref(group.title, item.title),
        section: group.title,
      };

      if (!item.children) {
        return [parentEntry];
      }

      return [
        parentEntry,
        ...item.children.map((child) => ({
          label: child,
          href: getNavigationHref(group.title, child, item.title),
          section: group.title,
          parent: item.title,
        })),
      ];
    }),
  ),
].concat(
  standaloneMenus.map((label) => ({
    label,
    href: getStandaloneHref(label),
    section: "Other Menus",
  })),
);
