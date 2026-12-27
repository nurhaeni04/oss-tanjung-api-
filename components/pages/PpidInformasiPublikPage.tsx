"use client";

import Image from "next/image";
import Link from "next/link";
import {
  getNavigationGroupHref,
  getNavigationHref,
} from "@/components/layout/navigation";

type PpidInfoProps = {
  title: string;
  href: string;
};

const linkClass =
  "inline-flex items-center rounded-md px-4 py-2 text-sm font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900";

export default function PpidInformasiPublikPage({ title, href }: PpidInfoProps) {
  if (title === "Informasi Publik") return <InformationPublicIndex title={title} href={href} />;
  if (title === "Informasi Berkala") return <PeriodicIndex title={title} href={href} />;
  if (title === "Profil Unit Kerja") return <UnitProfile title={title} href={href} />;
  if (title === "Profil Kepala Kantor") return <HeadProfile title={title} href={href} />;
  if (title === "Penghargaan") return <ExternalInfo title={title} href={href} label="Penghargaan" url="https://drive.google.com/file/d/1IznHoMUZEQ1Am3f7emVja1QFKP83zhPw/view" />;
  if (title === "Layanan Pengaduan PPID") return <ComplaintPpid title={title} href={href} />;
  if (title === "Laporan Tahunan") return <DocumentUnavailable title={title} href={href} />;
  if (title === "Statistik Kepegawaian") return <StaffStatistic title={title} href={href} />;
  if (title === "Statistik Keuangan") return <FinanceStatistic title={title} href={href} />;
  if (title === "Rencana Kerja") return <DocumentUnavailable title={title} href={href} />;
  if (title === "Informasi Setiap Saat") return <InformationWhenever title={title} href={href} />;
  if (title === "Informasi Serta Merta") return <InformationImmediately title={title} href={href} />;
  return <DocumentUnavailable title={title} href={href} />;
}

function Breadcrumb({ title, parent }: { title: string; parent?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-500">
      <Link href={getNavigationGroupHref("PPID")} className="hover:text-blue-600">PPID</Link>
      <span className="mx-2" aria-hidden="true">&gt;</span>
      {title === "Informasi Publik" ? (
        <span className="text-slate-800">Informasi Publik</span>
      ) : (
        <Link href={getNavigationHref("PPID", "Informasi Publik")} className="hover:text-blue-600">Informasi Publik</Link>
      )}
      {parent && parent !== title && (
        <>
          <span className="mx-2" aria-hidden="true">&gt;</span>
          <Link
            href={getNavigationHref("PPID", parent, "Informasi Publik")}
            className="hover:text-blue-600"
          >
            {parent}
          </Link>
        </>
      )}
      {title !== "Informasi Publik" && (
        <>
          <span className="mx-2" aria-hidden="true">&gt;</span>
          <span className="text-slate-800">{title}</span>
        </>
      )}
    </nav>
  );
}

function PageShell({ title, href, parent, children }: { title: string; href: string; parent?: string; children: React.ReactNode }) {
  return (
    <section className="flex-1 bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <Breadcrumb title={title} parent={parent} />
        <h1 className="mb-5 text-2xl font-bold text-slate-900">{title}</h1>
        {children}
        <p className="mt-5 text-xs text-slate-400">Route: <span className="font-mono">{href}</span></p>
      </div>
    </section>
  );
}

function ImageFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
      <Image src={src} alt={alt} fill sizes="(max-width: 768px) 100vw, 550px" className="object-contain" />
    </div>
  );
}

function InformationPublicIndex({ title, href }: PpidInfoProps) {
  const cards = [
    {
      title: "Informasi Berkala",
      href: "/ppid/informasi-publik/informasi-berkala",
      description: "Profil unit kerja, layanan pengaduan, laporan, statistik, dan rencana kerja.",
    },
    {
      title: "Informasi Setiap Saat",
      href: "/ppid/informasi-publik/informasi-setiap-saat",
      description: "Informasi mengenai ringkasan syarat dan SOP perizinan di lingkungan kantor.",
    },
    {
      title: "Informasi Serta Merta",
      href: "/ppid/informasi-publik/informasi-serta-merta",
      description: "Informasi terkait kegiatan yang membahayakan penerbangan.",
    },
  ];
  return (
    <PageShell title={title} href={href}>
      <div className="grid gap-5 md:grid-cols-3">
        {cards.map((card) => (
          <article key={card.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{card.title}</h2>
            <p className="mt-3 min-h-20 text-sm leading-6 text-slate-600">{card.description}</p>
            <Link href={card.href} className="mt-4 inline-block text-sm font-semibold text-blue-700">Buka</Link>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

function PeriodicIndex({ title, href }: PpidInfoProps) {
  const items = [
    ["Profil Unit Kerja", "/ppid/informasi-publik/profil-unit-kerja"],
    ["Profil Kepala Kantor", "/ppid/informasi-publik/profil-kepala-kantor"],
    ["Penghargaan", "/ppid/informasi-publik/penghargaan"],
    ["Layanan Pengaduan PPID", "/ppid/informasi-publik/layanan-pengaduan-ppid"],
    ["Laporan Tahunan", "/ppid/informasi-publik/laporan-tahunan"],
    ["Statistik Kepegawaian", "/ppid/informasi-publik/statistik-kepegawaian"],
    ["Statistik Keuangan", "/ppid/informasi-publik/statistik-keuangan"],
    ["Rencana Kerja", "/ppid/informasi-publik/rencana-kerja"],
  ];
  return (
    <PageShell title={title} href={href} parent="Informasi Berkala">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {items.map(([label, route]) => (
          <Link key={label} href={route} className="block border-b border-slate-100 px-5 py-4 text-sm font-semibold text-slate-700 last:border-b-0 hover:bg-blue-50 hover:text-blue-700">
            {label}
          </Link>
        ))}
      </div>
    </PageShell>
  );
}

function UnitProfile({ title, href }: PpidInfoProps) {
  return (
    <PageShell title={title} href={href} parent="Informasi Berkala">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-bold text-slate-900">Profil Kantor UPPU Kelas III Tanjung Api</h2>
        </div>
        <div className="grid gap-5 p-5 md:grid-cols-2">
          <ImageFrame src="/ppid/tugas-fungsi-instansi.jpg" alt="Tugas dan fungsi instansi" />
          <ImageFrame src="/ppid/struktur-organisasi-kantor.jpg" alt="Struktur organisasi kantor" />
        </div>
        <div className="grid gap-6 border-t border-slate-200 p-5 md:grid-cols-2">
          <div className="space-y-3 text-sm leading-6 text-slate-700">
            <p><strong>Alamat Kantor</strong><br />Jl. Sinar No. 36 - Ampana<br />Kabupaten Tojo Una-Una, Sulawesi Tengah</p>
            <p><strong>Telepon:</strong> (0464) 22215</p>
            <p><strong>SMS Center:</strong> 085398885474</p>
            <p><strong>Email:</strong> bandaraosuna@yahoo.com</p>
          </div>
          <div className="space-y-3 text-sm leading-6 text-slate-700">
            <p><strong>Pelaksanaan Pelayanan Jasa Kebandarudaraan</strong></p>
            <p>UPPU Kelas III Tanjung Api melaksanakan pelayanan jasa kebandarudaraan sesuai kebutuhan operasional bandar udara.</p>
          </div>
        </div>
        <div className="border-t border-slate-200 px-5 py-4">
          <a
            href="https://www.youtube.com/channel/UC_yME7SuI7DwIftC7LwKwiA?source_ve_path=MzY5MjU&embeds_referring_euri=https%3A%2F%2Fwww.appsheet.com%2F"
            target="_blank"
            rel="noreferrer"
            className="text-sm font-semibold text-blue-700 underline"
          >
            Tonton Kanal YouTube Tanjung Api Airport
          </a>
        </div>
      </article>
    </PageShell>
  );
}

function HeadProfile({ title, href }: PpidInfoProps) {
  return (
    <PageShell title={title} href={href} parent="Informasi Berkala">
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Profil Kepala Kantor UPPU Kelas III Tanjung Api</h2>
        <p className="mt-4 text-sm text-slate-700"><strong>Deskripsi:</strong></p>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Informasi mengenai Profil Pejabat Kementerian Perhubungan berupa Nama, Jabatan, Sejarah Karir, Sejarah Pendidikan, Kesesuaian dan Laporan Keterbukaan Informasi Publik.
        </p>
        <div className="mt-5 flex flex-col gap-5 sm:flex-row">
          <div className="relative h-64 w-full max-w-xs overflow-hidden rounded-lg bg-slate-100">
            <Image src="/ppid/kepala.JPG" alt="Kepala Kantor UPPU Kelas III Tanjung Api" fill sizes="320px" className="object-cover" />
          </div>
          <div className="space-y-3 text-sm leading-6 text-slate-700">
            <p><strong>Kepala Kantor UPPU Kelas III Tanjung Api:</strong><br />Andi Ruslan, S.T.</p>
            <p><strong>Riwayat Pendidikan:</strong><br />Kepala Kantor UPPU Tanjung Api 2024-Sekarang</p>
            <p><strong>Penghargaan:</strong></p>
            <a
              href="https://drive.google.com/file/d/1IznHoMUZEQ1Am3f7emVja1QFKP83zhPw/view"
              target="_blank"
              rel="noreferrer"
              className="text-blue-700 underline"
            >
              LHKPN Kepala Kantor
            </a>
          </div>
        </div>
      </article>
    </PageShell>
  );
}

function ComplaintPpid({ title, href }: PpidInfoProps) {
  return (
    <PageShell title={title} href={href} parent="Informasi Berkala">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="relative aspect-[2/1] w-full">
          <Image src="/ppid/layanan-pengaduan.jpg" alt="Layanan Pengaduan PPID" fill sizes="(max-width: 768px) 100vw, 1100px" className="object-cover" />
        </div>
        <div className="p-5">
          <p className="text-sm leading-7 text-slate-700">
            Apabila Anda mendapati adanya indikasi penyimpangan dan penyalahgunaan wewenang, serta praktik pungutan liar yang dilakukan di lingkungan Kantor UPPU Kelas III Tanjung Api.
          </p>
          <p className="mt-3 text-sm text-slate-700">Laporkan melalui portal SPAN-LAPOR pada link berikut.</p>
          <a href="https://lapor.go.id/" target="_blank" rel="noreferrer" className="mt-4 inline-flex rounded-md bg-red-600 px-5 py-2.5 text-sm font-bold text-white">
            SPAN-LAPOR
          </a>
        </div>
      </article>
    </PageShell>
  );
}

function StaffStatistic({ title, href }: PpidInfoProps) {
  return (
    <PageShell title={title} href={href} parent="Informasi Berkala">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative aspect-[16/10] max-h-[600px] w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
          <Image src="/ppid/statistik-kepegawaian.jpg" alt="Statistik Kepegawaian" fill sizes="(max-width: 768px) 100vw, 1100px" className="object-contain" />
        </div>
        <p className="mt-5 text-sm leading-6 text-slate-700">
          Statistik Kepegawaian dapat dilihat pada gambar di atas atau unduh melalui link di bawah ini.
        </p>
        <a
          href="https://drive.google.com/file/d/1Z94MAO1zQyIJb2Nywf1yoqkj7mT6nlgE/view"
          target="_blank"
          rel="noreferrer"
          className={linkClass}
        >
          Unduh Statistik Kepegawaian
        </a>
        <p className="mt-2 text-xs text-amber-700">Catatan: tautan statistik kepegawaian perlu pemeriksaan ulang apabila Google Drive tidak dapat membukanya.</p>
      </article>
    </PageShell>
  );
}

function FinanceStatistic({ title, href }: PpidInfoProps) {
  return (
    <PageShell title={title} href={href} parent="Informasi Berkala">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative aspect-[16/7] w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
          <Image src="/ppid/statistik-keuangan.jpg" alt="Statistik Keuangan" fill sizes="(max-width: 768px) 100vw, 1100px" className="object-cover" />
        </div>
        <p className="mt-5 text-sm leading-6 text-slate-700">
          Statistik Keuangan Tahun 2023 pada Kantor UPPU Kelas III Tanjung Api dapat dilihat pada banner dan unduh melalui link di bawah ini.
        </p>
        <a
          href="https://drive.google.com/file/d/1sNdG8kefjYdjVge9zcC2uiN-vy_WrhPX/view"
          target="_blank"
          rel="noreferrer"
          className={linkClass}
        >
          Unduh Statistik Keuangan Tahun 2023
        </a>
      </article>
    </PageShell>
  );
}

function DocumentUnavailable({ title, href }: PpidInfoProps) {
  return (
    <PageShell title={title} href={href} parent="Informasi Berkala">
      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm leading-6 text-slate-600">
          Dokumen atau screenshot khusus untuk halaman ini tidak tersedia pada hasil ekstraksi <span className="font-medium">PPID.docx</span>.
        </p>
      </article>
    </PageShell>
  );
}

function ExternalInfo({ title, href, label, url }: PpidInfoProps & { label: string; url: string }) {
  return (
    <PageShell title={title} href={href} parent="Informasi Berkala">
      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <a href={url} target="_blank" rel="noreferrer" className={linkClass}>
          {label}
        </a>
      </article>
    </PageShell>
  );
}

function InformationWhenever({ title, href }: PpidInfoProps) {
  const links = [
    ["SOP Penerbitan Pas Orang", "https://drive.google.com/file/d/1zBqAPW9_Pjgg_E7naoFkglihThsxQJfy/view"],
    ["SOP Pembuatan Pas Orang", "https://drive.google.com/file/d/1oYA6651nkZ5SWRbg1d0Kplq6TqazbKnJ/view"],
    ["SOP Penerbitan Pas Kendaraan", "https://drive.google.com/file/d/1ApA11LeO03N42J__e-2ol48Q4Xcyc8sl/view"],
    ["SOP Penggunaan Pas Visitor", "https://drive.google.com/file/u/1/d/1Mlx8TgEUk-CYmxOLsQIE66KcfX2hbpzF/view?usp=drive_link"],
  ];
  return (
    <PageShell title={title} href={href} parent="Informasi Setiap Saat">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="relative aspect-[16/5] w-full">
          <Image src="/ppid/informasi-setiap-saat.jpg" alt="Informasi Setiap Saat" fill sizes="(max-width: 768px) 100vw, 1100px" className="object-cover" />
        </div>
        <div className="p-5">
          <h2 className="text-lg font-bold text-slate-900">Perizinan</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Informasi mengenai ringkasan berupa syarat dan SOP perizinan di lingkungan Kantor UPPU Kelas III Tanjung Api.
          </p>
          <div className="mt-4 grid gap-2">
            {links.map(([label, url]) => (
              <a key={label} href={url} target="_blank" rel="noreferrer" className="rounded-md border border-slate-200 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50">
                {label}
              </a>
            ))}
          </div>
        </div>
      </article>
    </PageShell>
  );
}

function InformationImmediately({ title, href }: PpidInfoProps) {
  const links = [
    ["Buka Unggahan di Instagram", "https://www.instagram.com/p/CyP5hjJPhJH/?igsh=aXYxcXQ4N2U4MzVv"],
    ["Reel: Bahaya Berenda Bom", "https://www.instagram.com/reel/C01IJ9av3qO/?igsh=ZW9ldzlzM2VpaHNi"],
    ["Reel: Bahaya Bermain Layang-Layang", "https://www.instagram.com/reel/C9uQLYNPb7W/?igsh=MTUyeWxsMjZmYW9oeg%3D%3D"],
  ];
  return (
    <PageShell title={title} href={href} parent="Informasi Serta Merta">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="relative aspect-[16/9] w-full">
          <Image src="/ppid/kegiatan-yang-dilarang.jpg" alt="Kegiatan yang Dilarang di Wilayah Bandar Udara" fill sizes="(max-width: 768px) 100vw, 1100px" className="object-contain" />
        </div>
        <div className="p-5">
          <h2 className="text-lg font-bold text-slate-900">Informasi terkait kegiatan yang membahayakan penerbangan</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Informasi yang dapat mengancam keselamatan orang banyak, atau kegiatan yang membahayakan penerbangan di bandar udara dan wilayah sekitarnya.
          </p>
          <div className="mt-4 grid gap-2">
            {links.map(([label, url]) => (
              <a key={label} href={url} target="_blank" rel="noreferrer" className="rounded-md border border-slate-200 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50">
                {label}
              </a>
            ))}
          </div>
        </div>
      </article>
    </PageShell>
  );
}
