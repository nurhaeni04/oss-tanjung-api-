import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import BarangPosDepanPage from "@/components/pages/BarangPosDepanPage";
import BukuTamuPage from "@/components/pages/BukuTamuPage";
import CeklistKendaraanPage from "@/components/pages/CeklistKendaraanPage";
import CekValiditasPasBandaraPage from "@/components/pages/CekValiditasPasBandaraPage";
import CctvPage from "@/components/pages/CctvPage";
import ELearningPage from "@/components/pages/ELearningPage";
import ELearningBanglandPage from "@/components/pages/ELearningBanglandPage";
import InspeksiSisiDaratPage from "@/components/pages/InspeksiSisiDaratPage";
import InspeksiSisiUdaraPage from "@/components/pages/InspeksiSisiUdaraPage";
import KondisiKonstruksiPerkerasanPage from "@/components/pages/KondisiKonstruksiPerkerasanPage";
import LogDKTPage from "@/components/pages/LogDKTPage";
import LogbookA2BPage from "@/components/pages/LogbookA2BPage";
import LogbookBanglandPage from "@/components/pages/LogbookBanglandPage";
import LogbookSolarPage from "@/components/pages/LogbookSolarPage";
import LogKegiatanPage from "@/components/pages/LogKegiatanPage";
import LaporanDinasPage from "@/components/pages/LaporanDinasPage";
import LaporanKejadianPage from "@/components/pages/LaporanKejadianPage";
import LaporanTemuanPage from "@/components/pages/LaporanTemuanPage";
import MaintenanceMowerTractorPage from "@/components/pages/MaintenanceMowerTractorPage";
import PengendalianHewanLiarPage from "@/components/pages/PengendalianHewanLiarPage";
import PerizinanPasVisitorPage from "@/components/pages/PerizinanPasVisitorPage";
import PeminjamanKunciPage from "@/components/pages/PeminjamanKunciPage";
import PinjamanPeralatanPage from "@/components/pages/PinjamanPeralatanPage";
import PenyisiranPage from "@/components/pages/PenyisiranPage";
import SCPPage from "@/components/pages/SCPPage";
import MenuMainPage from "@/components/pages/MenuMainPage";
import NavigationGroupIndexPage from "@/components/pages/NavigationGroupIndexPage";
import AdminPerizinanPage from "@/components/pages/AdminPerizinanPage";
import AboutPage from "@/components/pages/AboutPage";
import BanglandAabMenuPage from "@/components/pages/BanglandAabMenuPage";
import BmnActiveItemsPage from "@/components/pages/BmnActiveItemsPage";
import BmnInactiveItemsPage from "@/components/pages/BmnInactiveItemsPage";
import BmnMenuPage from "@/components/pages/BmnMenuPage";
import BmnRegistrationPage from "@/components/pages/BmnRegistrationPage";
import BmnRepairHistoryPage from "@/components/pages/BmnRepairHistoryPage";
import BmnUnitRequestStatusPage from "@/components/pages/BmnUnitRequestStatusPage";
import InventarisBarangMilikNegaraPage from "@/components/pages/InventarisBarangMilikNegaraPage";
import { NearbyDestinationDetail } from "@/components/pages/NearbyDestinationPage";
import PpidInformasiPublikPage from "@/components/pages/PpidInformasiPublikPage";
import PpidLayananInformasiPage from "@/components/pages/PpidLayananInformasiPage";
import PpidProfilePage from "@/components/pages/PpidProfilePage";
import PlaceholderPage from "@/components/pages/PlaceholderPage";
import { navigationEntries } from "@/components/layout/navigation";
import { requireInternalAccess } from "@/lib/supabase/require-internal-access";

const avsecPages: Record<string, ComponentType> = {
  "Log Kegiatan": LogKegiatanPage,
  "E-Learning": ELearningPage,
  "Ceklist Kendaraan": CeklistKendaraanPage,
  Penyisiran: PenyisiranPage,
  CCTV: CctvPage,
  "Pengendalian Hewan Liar": PengendalianHewanLiarPage,
  "Log DKT": LogDKTPage,
  SCP: SCPPage,
  "Barang Pos Depan": BarangPosDepanPage,
  "Buku Tamu": BukuTamuPage,
  "Peminjaman Kunci": PeminjamanKunciPage,
  "Laporan Kejadian": LaporanKejadianPage,
  "Laporan Temuan": LaporanTemuanPage,
  "Laporan Dinas": LaporanDinasPage,
  "Cek Validitas PAS Bandara": CekValiditasPasBandaraPage,
  "Perizinan PAS Visitor": PerizinanPasVisitorPage,
};

const banglandAabPages: Record<string, ComponentType> = {
  "Inspeksi Sisi Udara": InspeksiSisiUdaraPage,
  "Logbook BANGLAND": LogbookBanglandPage,
  "Kondisi Konstruksi Perkerasan": KondisiKonstruksiPerkerasanPage,
  "Maintenance Mower Tractor": MaintenanceMowerTractorPage,
  "Inspeksi Sisi Darat": InspeksiSisiDaratPage,
  "Logbook A2B": LogbookA2BPage,
  "Logbook Solar": LogbookSolarPage,
  "Pinjaman Peralatan": PinjamanPeralatanPage,
  "E-Learning BANGLAND": ELearningBanglandPage,
};

const bmnPages: Record<string, ComponentType> = {
  "Menu BMN": BmnMenuPage,
  "Registrasi Barang Baru": BmnRegistrationPage,
  "Daftar Barang Aktif": BmnActiveItemsPage,
  "Daftar Barang Tidak Aktif": BmnInactiveItemsPage,
  "Status Permintaan Unit": BmnUnitRequestStatusPage,
  "History Perbaikan": BmnRepairHistoryPage,
};

export function generateStaticParams() {
  const nearbySlugs = [
    "kepulauan-togean",
    "pulau-papan",
    "pulau-kadidiri",
    "danau-ubur-ubur-mariona-lake-stingless-jellyfish",
    "pulau-buka-buka",
    "permandian-alam-malotong",
    "tebing-purba",
    "pantai-karang-lestari",
    "pantai-taman-impian-matako-indah-timi",
    "air-terjun-kalemba",
    "air-terjun-toerama-toliba",
    "vulcano-gunung-colo",
    "bangkai-pesawat-pembom-b24-bomber",
  ];
  return [
    ...navigationEntries.map((entry) => ({
      slug: entry.href.slice(1).split("/"),
    })),
    ...nearbySlugs.map((slug) => ({
      slug: ["nearby-destination", slug],
    })),
  ];
}

export default async function RoutedPlaceholder({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  await requireInternalAccess();

  const { slug } = await params;
  const href = `/${slug.join("/")}`;
  if (slug[0] === "nearby-destination" && slug.length === 2) {
    const nearbySlugs = new Set([
      "kepulauan-togean",
      "pulau-papan",
      "pulau-kadidiri",
      "danau-ubur-ubur-mariona-lake-stingless-jellyfish",
      "pulau-buka-buka",
      "permandian-alam-malotong",
      "tebing-purba",
      "pantai-karang-lestari",
      "pantai-taman-impian-matako-indah-timi",
      "air-terjun-kalemba",
      "air-terjun-toerama-toliba",
      "vulcano-gunung-colo",
      "bangkai-pesawat-pembom-b24-bomber",
    ]);
    if (!nearbySlugs.has(slug[1])) notFound();
    return (
      <DashboardShell>
        <NearbyDestinationDetail slug={slug[1]} />
      </DashboardShell>
    );
  }
  const entry = navigationEntries.find((item) => item.href === href);

  if (!entry) {
    notFound();
  }

  if (entry.section === "Other Menus" && entry.label === "About") {
    return (
      <DashboardShell>
        <AboutPage />
      </DashboardShell>
    );
  }

  if (entry.section === "Menu BMN") {
    const BmnPage = bmnPages[entry.label];
    if (BmnPage) {
      return (
        <DashboardShell>
          <BmnPage />
        </DashboardShell>
      );
    }
  }

  if (entry.section === "BANGLAND AAB" && entry.label === "BANGLAND AAB") {
    return (
      <DashboardShell>
        <BanglandAabMenuPage />
      </DashboardShell>
    );
  }

  if (
    entry.label === entry.section &&
    entry.section !== "Menu BMN" &&
    entry.section !== "BANGLAND AAB"
  ) {
    return (
      <DashboardShell>
        <NavigationGroupIndexPage title={entry.section} />
      </DashboardShell>
    );
  }

  if (
    entry.section === "Other Menus" &&
    entry.label === "Inventaris Barang Milik Negara"
  ) {
    return (
      <DashboardShell>
        <InventarisBarangMilikNegaraPage />
      </DashboardShell>
    );
  }

  const AvsecPage = entry.section === "AVSEC" ? avsecPages[entry.label] : undefined;
  if (AvsecPage) {
    return (
      <DashboardShell>
        <AvsecPage />
      </DashboardShell>
    );
  }

  const BanglandAabPage =
    entry.section === "BANGLAND AAB"
      ? banglandAabPages[entry.label]
      : undefined;
  if (BanglandAabPage) {
    return (
      <DashboardShell>
        <BanglandAabPage />
      </DashboardShell>
    );
  }

  const menuLabels = new Set([
    "Flight Status Information",
    "Ticketing",
    "Nearby Destination",
    "E-Information",
    "Unduh Aplikasi OSS Tanjung Api",
    "Alur Pelayanan via OSS Tanjung Api",
    "Informasi Penerbangan 2024",
    "Hari Penerbangan Sipil Internasional",
    "Layanan Perizinan",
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
    "Buat Akun OSS",
    "Survey Kepuasan Masyarakat",
    "Layanan Pengaduan",
    "Kontak Kami",
  ]);

  if (entry.section === "Menu" && menuLabels.has(entry.label)) {
    return (
      <DashboardShell>
        <MenuMainPage title={entry.label} href={entry.href} />
      </DashboardShell>
    );
  }

  if (entry.section === "Admin Perizinan") {
    return (
      <DashboardShell>
        <AdminPerizinanPage title={entry.label} href={entry.href} />
      </DashboardShell>
    );
  }

  if (entry.section === "PPID" && entry.label === "Profil PPID") {
    return (
      <DashboardShell>
        <PpidProfilePage />
      </DashboardShell>
    );
  }

  if (
    entry.section === "PPID" &&
    [
      "Informasi Publik",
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
    ].includes(entry.label)
  ) {
    return (
      <DashboardShell>
        <PpidInformasiPublikPage title={entry.label} href={entry.href} />
      </DashboardShell>
    );
  }

  if (
    entry.section === "PPID" &&
    [
      "Layanan Informasi",
      "Maklumat Pelayanan",
      "Standar Biaya",
      "Prosedur Permohonan Informasi",
      "Prosedur Keberatan Informasi",
      "Prosedur Pengajuan Sengketa Informasi",
      "Jadwal Pelayanan",
      "Laporan Layanan",
    ].includes(entry.label)
  ) {
    return (
      <DashboardShell>
        <PpidLayananInformasiPage title={entry.label} href={entry.href} />
      </DashboardShell>
    );
  }

  return (
    <PlaceholderPage
      title={entry.label}
      section={entry.section}
      href={entry.href}
      note={
        entry.label === "Logout"
          ? "Fungsi Logout belum aktif karena autentikasi belum diimplementasikan."
          : undefined
      }
    />
  );
}
