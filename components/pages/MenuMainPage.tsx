"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { NearbyDestinationMain } from "@/components/pages/NearbyDestinationPage";

type MenuMainPageProps = {
  title: string;
  href: string;
};

const buttonClass =
  "inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700";

const fieldClass =
  "mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function MenuMainPage({ title, href }: MenuMainPageProps) {
  if (title === "Flight Status Information") return <InfoPage title={title} href={href} />;
  if (title === "Ticketing") return <TicketingPage title={title} href={href} />;
  if (title === "Nearby Destination") return <NearbyPage title={title} href={href} />;
  if (title === "E-Information") return <EInformationIndex title={title} href={href} />;
  if (title === "Unduh Aplikasi OSS Tanjung Api") return <ExternalInfoPage title={title} href={href} kind="download" />;
  if (title === "Alur Pelayanan via OSS Tanjung Api") return <ExternalInfoPage title={title} href={href} kind="process" />;
  if (title === "Informasi Penerbangan 2024") return <Flight2024Page title={title} href={href} />;
  if (title === "Hari Penerbangan Sipil Internasional") return <CivilAviationDayPage title={title} href={href} />;
  if (title === "Layanan Perizinan") return <PermitIndex title={title} href={href} />;
  if (title === "Ajukan Permohonan") return <PermitIndex title={title} href={href} />;
  if (title === "PAS Orang") return <PASPersonForm title={title} href={href} />;
  if (title === "Tanda Izin Mengemudi") return <DrivingPermitForm title={title} href={href} />;
  if (title === "PAS Kendaraan") return <VehiclePermitForm title={title} href={href} />;
  if (title === "Informasi Pelayanan PAS") return <PASInformation title={title} href={href} />;
  if (title === "Track Permohonan") return <TrackIndex title={title} href={href} />;
  if (title === "Draft Permohonan") return <DraftRequests title={title} href={href} />;
  if (title === "Permohonan Anda") return <MyRequests title={title} href={href} />;
  if (title === "Permohonan Tim Anda") return <TeamRequests title={title} href={href} />;
  if (title === "Permohonan PAS Kendaraan") return <VehicleRequests title={title} href={href} />;
  if (title === "CBT PAS Orang") return <CBTPage title={title} href={href} />;
  if (title === "Nilai CBT Saya") return <CBTResultPage title={title} href={href} />;
  if (title === "Buat Akun OSS") return <CreateAccountPage title={title} href={href} />;
  if (title === "Survey Kepuasan Masyarakat") return <SurveyPage title={title} href={href} />;
  if (title === "Layanan Pengaduan") return <ComplaintPage title={title} href={href} />;
  if (title === "Kontak Kami") return <ContactPage title={title} href={href} />;
  return <GenericMenuPage title={title} href={href} />;
}

function PageShell({
  title,
  href,
  children,
}: {
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  const getBreadcrumb = () => {
    if (href.startsWith("/e-information")) {
      const items = [
        { label: "Menu Utama", href: "/" },
        { label: "E-Information", href: "/e-information" },
      ];
      if (title !== "E-Information") items.push({ label: title, href });
      return items;
    }
    if (href.startsWith("/layanan-perizinan")) {
      const items = [
        { label: "Menu Utama", href: "/" },
        { label: "Layanan Perizinan", href: "/layanan-perizinan" },
      ];
      if (title !== "Layanan Perizinan") items.push({ label: title, href });
      return items;
    }
    return [
      { label: "Menu Utama", href: "/" },
      { label: title, href },
    ];
  };

  return (
    <section className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-500">
          {getBreadcrumb().map((item, index, items) => (
            <span key={item.href}>
              {index > 0 && <span className="mx-2" aria-hidden="true">/</span>}
              {index === items.length - 1 ? (
                <span className="text-slate-800">{item.label}</span>
              ) : (
                <Link href={item.href} className="hover:text-blue-600">{item.label}</Link>
              )}
            </span>
          ))}
        </nav>
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h1>
        </div>
        {children}
        <p className="mt-5 text-xs text-slate-400">Route: <span className="font-mono">{href}</span></p>
      </div>
    </section>
  );
}

function InfoPage({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm leading-6 text-slate-600">
          Informasi jadwal penerbangan yang tersedia dalam dokumen referensi belum mencantumkan halaman detail Flight Status Information.
          Informasi penerbangan dan harga tiket tidak dibuat secara asumsi.
        </p>
      </div>
    </PageShell>
  );
}

function TicketingPage({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Ampana - Palu</h2>
          <p className="mt-2 text-sm text-slate-600">Susi Air</p>
          <p className="mt-1 text-sm text-slate-600">Setiap Senin dan Jumat</p>
          <p className="mt-4 text-sm text-slate-500">Harga tiket</p>
          <p className="text-xl font-bold text-slate-900">Rp521.270</p>
          <a
            className={`${buttonClass} mt-5 bg-emerald-600 hover:bg-emerald-700`}
            href="https://api.whatsapp.com/send?phone=6281356019217&text=%0A*Informasi%20Penerbangan%20Yang%20Tersedia*%20%3A%0A%0ANama%20Maskapai%20%20%20%20_*Susi%20Air*_%0AHari%20%20%20%20_*Setiap%20Senin%20dan%20Rabu*_%0AWaktu%20%20%20%20_*10%3A27-11%3A19%20WITA%20dan%2011%3A47-12%3A39%20WITA*_%0AHarga%20Tiket%20%20%20%20_*Rp%20348.010*_%0A%0A%0A*Mohon%20Isi%20Data%20Diri%20Anda%20dengan%20Form%20Di%20Bawah%20Ini%3A*%0A%0ANama%20%20%20%20%3A%0ANo%20HP%20%20%20%3A%0ATanggal%20Berangkat%20%3A%0ATujuan%20%20%3A%20*Ampana-Palu*%0A%0A_Terimakasih%20Atas%20Kepercayaan%20Anda%20Menggunakan%20Jasa%20Transportasi%20Pesawat%20Udara_"
            target="_blank"
            rel="noreferrer"
          >
            Hubungi Admin Ampana-Palu
          </a>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Palu - Ampana</h2>
          <p className="mt-2 text-sm text-slate-600">Susi Air</p>
          <p className="mt-1 text-sm text-slate-600">Setiap Senin dan Jumat</p>
          <p className="mt-4 text-sm text-slate-500">Harga tiket</p>
          <p className="text-xl font-bold text-slate-900">Rp573.270</p>
          <a
            className={`${buttonClass} mt-5 bg-emerald-600 hover:bg-emerald-700`}
            href="https://api.whatsapp.com/send?phone=628112127144"
            target="_blank"
            rel="noreferrer"
          >
            Hubungi Admin Palu-Ampana
          </a>
        </div>
      </div>
    </PageShell>
  );
}

function NearbyPage({ title, href }: { title: string; href: string }) {
  void title;
  void href;
  return <NearbyDestinationMain />;
}

function EInformationIndex({ title, href }: { title: string; href: string }) {
  const cards = [
    {
      title: "Unduh Aplikasi OSS Tanjung Api",
      href: "/e-information/unduh-aplikasi-oss-tanjung-api",
      description: "Dapatkan informasi terkait penerbangan pada Bandar Udara Tanjung Api.",
    },
    {
      title: "Alur Pelayanan via OSS Tanjung Api",
      href: "/e-information/alur-pelayanan-via-oss-tanjung-api",
      description: "Berikut ini adalah panduan alur pelayanan, pembelian snack, dan pemberian PAS.",
    },
    {
      title: "Informasi Penerbangan 2024",
      href: "/e-information/informasi-penerbangan-2024",
      description: "Jadwal dan tarif tiket pesawat yang melalui Bandar Udara Tanjung Api.",
    },
    {
      title: "Hari Penerbangan Sipil Internasional",
      href: "/e-information/hari-penerbangan-sipil-internasional",
      description: "Tujuan hari penerbangan sipil internasional.",
    },
  ];
  return (
    <PageShell title={title} href={href}>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{card.title}</h2>
            <p className="mt-3 min-h-20 text-sm leading-6 text-slate-600">{card.description}</p>
            <Link className="mt-4 inline-block text-sm font-semibold text-red-600 hover:text-red-700" href={card.href}>
              Selengkapnya
            </Link>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

function ExternalInfoPage({ title, href, kind }: { title: string; href: string; kind: "download" | "process" }) {
  const url =
    kind === "download"
      ? "https://drive.google.com/file/u/1/d/1WKiPSARIHwzY9EzI3unsTYgmY2V3ik6m/view?usp=drive_link"
      : "https://drive.google.com/file/d/1LiMI0wM100rCI1xPl_-1Eucv5yUWIUug/view";
  return (
    <PageShell title={title} href={href}>
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm leading-6 text-slate-600">
          {kind === "download"
            ? "Dapatkan informasi terkait penerbangan pada Bandar Udara Tanjung Api dengan mengunduh aplikasi OSS Tanjung Api."
            : "Berikut ini adalah panduan alur pelayanan melalui aplikasi OSS Tanjung Api."}
        </p>
        <a className={`${buttonClass} mt-5`} href={url} target="_blank" rel="noreferrer">
          Buka Link
        </a>
      </article>
    </PageShell>
  );
}

function Flight2024Page({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <p className="mb-3 text-xs text-slate-500">Published on 30/12/2023</p>
          <p className="text-sm leading-6 text-slate-600">
            Jadwal dan tarif tiket pesawat yang melalui Bandar Udara Tanjung Api dapat dilihat pada tabel berikut.
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Informasi Pemesanan dapat menghubungi WA 0853-9888-5474.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-5 py-3">Rute Penerbangan</th>
                <th className="px-5 py-3">Hari</th>
                <th className="px-5 py-3">Keberangkatan</th>
                <th className="px-5 py-3">Kedatangan</th>
                <th className="px-5 py-3">Harga</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="px-5 py-4">PLW-OJU</td>
                <td className="px-5 py-4">Senin/Rebu</td>
                <td className="px-5 py-4">09.25-10.17</td>
                <td className="px-5 py-4">10.45-11.37</td>
                <td className="px-5 py-4">Rp. 353.010</td>
              </tr>
              <tr>
                <td className="px-5 py-4">OJU-PLW</td>
                <td className="px-5 py-4">Senin/Rebu</td>
                <td className="px-5 py-4">10.27-11.19</td>
                <td className="px-5 py-4">11.47-12.39</td>
                <td className="px-5 py-4">Rp. 343.010</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </PageShell>
  );
}

function CivilAviationDayPage({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm leading-6 text-slate-600">
          07 Desember diperingati sebagai Hari Penerbangan Sipil Internasional (International Civil Aviation Day).
        </p>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Tujuan Hari Penerbangan Sipil Internasional adalah membantu membangkitkan kesadaran dan pentingnya penerbangan sipil internasional bagi pembangunan sosial dan ekonomi negara-negara.
        </p>
        <p className="mt-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Aset gambar <span className="font-mono">Hari peringatan.jpg</span> disebutkan dalam dokumen, tetapi tidak ditemukan di workspace.
        </p>
      </article>
    </PageShell>
  );
}

function PermitIndex({ title, href }: { title: string; href: string }) {
  const cards = [
    { title: "PAS Orang", href: "/layanan-perizinan/pas-orang", description: "Ajukan permohonan PAS Orang." },
    { title: "Tanda Izin Mengemudi", href: "/layanan-perizinan/tanda-izin-mengemudi", description: "Ajukan permohonan tanda izin mengemudi." },
    { title: "PAS Kendaraan", href: "/layanan-perizinan/pas-kendaraan", description: "Ajukan permohonan PAS Kendaraan." },
    { title: "Informasi Pelayanan PAS", href: "/layanan-perizinan/informasi-pelayanan-pas", description: "Video dan dokumen pendukung pelayanan PAS." },
    { title: "Draft Permohonan", href: "/layanan-perizinan/draft-permohonan", description: "Lihat berkas yang belum diajukan atau dikembalikan." },
    { title: "Permohonan Anda", href: "/layanan-perizinan/permohonan-anda", description: "Daftar permohonan PAS Orang Anda." },
    { title: "Permohonan Tim Anda", href: "/layanan-perizinan/permohonan-tim-anda", description: "Daftar permohonan anggota tim Anda." },
    { title: "Permohonan PAS Kendaraan", href: "/layanan-perizinan/permohonan-pas-kendaraan", description: "Daftar permohonan PAS Kendaraan." },
    { title: "Nilai CBT Saya", href: "/layanan-perizinan/nilai-cbt-saya", description: "Informasi status dan hasil CBT PAS Orang." },
  ];
  return (
    <PageShell title={title} href={href}>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{card.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{card.description}</p>
            <Link className="mt-4 inline-block text-sm font-semibold text-blue-600" href={card.href}>Buka</Link>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

function TextField({ label, required, type = "text", defaultValue = "", placeholder = "" }: {
  label: string;
  required?: boolean;
  type?: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm text-slate-600">
      {label}{required ? " *" : ""}
      <input className={fieldClass} type={type} required={required} defaultValue={defaultValue} placeholder={placeholder} />
    </label>
  );
}

function ChoiceField({ label, choices }: { label: string; choices: string[] }) {
  return (
    <fieldset className="text-sm text-slate-600">
      <legend>{label}</legend>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {choices.map((choice) => (
          <label key={choice} className="flex cursor-pointer items-center justify-center rounded-md border border-slate-300 px-3 py-2 text-slate-700">
            <input className="mr-2" type="radio" name={label} value={choice} />{choice}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function PASPersonForm({ title, href }: { title: string; href: string }) {
  const [saved, setSaved] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved("Form PAS Orang telah diisi. Penyimpanan permanen belum tersedia.");
  }
  return (
    <PermitFormShell title={title} href={href} onSubmit={submit}>
      {saved && <FormNotice>{saved}</FormNotice>}
      <TextField label="Tanggal Pengajuan" type="date" defaultValue="2026-11-19" />
      <ChoiceField label="Jenis Permohonan" choices={["Perpanjangan", "Penerbitan Baru"]} />
      <ChoiceField label="Masa Berlaku PAS" choices={["Mingguan", "Bulanan", "Tahunan"]} />
      <h2 className="pt-2 text-base font-bold text-slate-800">A. Identitas Diri</h2>
      <TextField label="Email" required type="email" defaultValue="nrafirm@gmail.com" />
      <TextField label="Nama Lengkap" defaultValue="Nur Afiah Ismiana Rustam" />
      <TextField label="Nomor KTP" defaultValue="7305075702010001" />
      <TextField label="NIP/Nomor Karyawan" required />
      <TextField label="Tempat Lahir" defaultValue="Pattallassang" />
      <TextField label="Tanggal Lahir" type="date" defaultValue="2001-02-18" />
      <label className="block text-sm text-slate-600">
        Agama
        <select className={fieldClass} defaultValue="">
          <option value="" disabled>Pilih agama</option>
        </select>
      </label>
      <TextField label="Alamat" required />
      <TextField label="No HP" defaultValue="6282349938371" />
      <TextField label="Nama Instansi" required />
      <TextField label="No Telp Instansi" required />
      <TextField label="Posisi Jabatan" required />
      <TextField label="Status Pekerjaan" required />
      <TextField label="Masa Kerja" required />
      <TextField label="Tempat Kerja Sebelumnya" />
    </PermitFormShell>
  );
}

function PermitFormShell({
  title,
  href,
  onSubmit,
  children,
  submitLabel = "Next",
}: {
  title: string;
  href: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: React.ReactNode;
  submitLabel?: "Next" | "Save";
}) {
  return (
    <PageShell title={title} href={href}>
      <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <div className="flex gap-2">
            <button type="reset" className="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-600">Cancel</button>
            <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">{submitLabel}</button>
          </div>
        </div>
        <div className="mx-auto max-w-3xl space-y-5">{children}</div>
      </form>
    </PageShell>
  );
}

function FormNotice({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{children}</div>;
}

function DrivingPermitForm({ title, href }: { title: string; href: string }) {
  const [saved, setSaved] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved("Form Tanda Izin Mengemudi telah diisi. Penyimpanan permanen belum tersedia.");
  }
  return (
    <PermitFormShell title={title} href={href} onSubmit={submit} submitLabel="Save">
      {saved && <FormNotice>{saved}</FormNotice>}
      <TextField label="Tanggal Pengajuan" type="date" defaultValue="2026-11-19" />
      <h2 className="pt-2 text-base font-bold text-slate-800">Data Diri</h2>
      <TextField label="Email" required defaultValue="nrafirm@gmail.com" type="email" />
      <TextField label="Nama" defaultValue="Nur Afiah Ismiana Rustam" />
      <TextField label="Tempat Lahir" defaultValue="Pattallassang" />
      <TextField label="Tanggal Lahir" type="date" defaultValue="2001-02-18" />
      <TextField label="Alamat" required />
      <h2 className="pt-2 text-base font-bold text-slate-800">Data Instansi</h2>
      <TextField label="Nama Instansi" required />
      <TextField label="Alamat Instansi" required />
      <TextField label="Nomor Telepon Instansi" required />
      <TextField label="Jabatan/Posisi" required />
      <h2 className="pt-2 text-base font-bold text-slate-800">Data Permohonan dan Lampirannya</h2>
      <ChoiceField label="Jenis Permohonan" choices={["Permohonan Baru", "Perpanjangan"]} />
      <ChoiceField label="Jenis Golongan" choices={["Golongan A", "Golongan B", "Golongan C"]} />
      <div className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">
        <p>Golongan A: Untuk mengemudikan mobil penumpang, mobil bus, mobil barang dan traktor yang beratnya tidak lebih dari 3.500 kg.</p>
        <p className="mt-2">Golongan B: Untuk mengemudikan mobil bus, mobil barang dan traktor atau kendaraan bermotor dengan berat kereta tempelahnya kurang atau sama dengan 3.500 kg.</p>
        <p className="mt-2">Golongan C: Untuk mengemudikan sepeda motor.</p>
      </div>
      <FileField label="Scan Surat Permohonan" />
      <FileField label="Scan Surat Tanda Kecakapan Berlakunya Operator GSE" />
      <FileField label="Scan PAS Bandara" required />
      <FileField label="Scan Surat Izin Mengemudi dari Kepolisian yang Masih Berlaku" />
      <FileField label="Scan Surat Keterangan Sehat Jasmani Rohani dan Tidak Buta Warna" />
      <FileField label="Pas Foto Berwarna Terbaru" />
      <h2 className="pt-2 text-base font-bold text-slate-800">Informasi Cetak</h2>
      <TextField label="Kode Jenis Kegiatan dan Identitas Instansi (contoh: B.UPBU)" />
      <ChoiceField label="Golongan yang disetujui" choices={["A", "B", "C"]} />
      <TextField label="Akhir Berlaku" type="date" />
    </PermitFormShell>
  );
}

function VehiclePermitForm({ title, href }: { title: string; href: string }) {
  const [saved, setSaved] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved("Form PAS Kendaraan telah diisi. Penyimpanan permanen belum tersedia.");
  }
  return (
    <PermitFormShell title={title} href={href} onSubmit={submit} submitLabel="Save">
      {saved && <FormNotice>{saved}</FormNotice>}
      <TextField label="Tanggal Pengajuan" type="date" defaultValue="2026-11-19" />
      <h2 className="pt-2 text-base font-bold text-slate-800">Data Pemohon</h2>
      <TextField label="Email" defaultValue="nrafirm@gmail.com" type="email" />
      <TextField label="Nama" defaultValue="Nur Afiah Ismiana Rustam" />
      <TextField label="Tempat Lahir" defaultValue="Pattallassang" />
      <TextField label="Tanggal Lahir" type="date" defaultValue="2001-02-18" />
      <TextField label="Alamat" />
      <h2 className="pt-2 text-base font-bold text-slate-800">Data Teknis Kendaraan</h2>
      <TextField label="Nama Pemilik" />
      <TextField label="Alamat" />
      <TextField label="Merk" />
      <TextField label="Tipe" />
      <TextField label="Jenis" />
      <TextField label="Model" />
      <TextField label="Tahun Pembuatan" />
      <TextField label="Isi Silinder" />
      <TextField label="Nomor Rangka" />
      <TextField label="Nomor Mesin" />
      <TextField label="Warna" />
      <TextField label="Tahun Registrasi" />
      <TextField label="Masa Berlaku STNK" />
      <TextField label="Masa Berlaku Pajak Kendaraan" />
      <h2 className="pt-2 text-base font-bold text-slate-800">Bukti Dukung</h2>
      <FileField label="Bukti Kepemilikan" />
      <FileField label="Bukti Lulus Uji Laik" />
      <FileField label="Surat Tanda Nomor Kendaraan" />
      <FileField label="Foto Kendaraan" />
      <TextField label="Nomor Registrasi" />
    </PermitFormShell>
  );
}

function FileField({ label, required }: { label: string; required?: boolean }) {
  return (
    <label className="block text-sm text-slate-600">
      {label}{required ? " *" : ""}
      <input className="mt-2 block w-full rounded-md border border-slate-300 px-3 py-3 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-slate-700" type="file" />
    </label>
  );
}

function PASInformation({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Pelayanan PAS Bandara</h2>
          <div className="mt-4 aspect-video overflow-hidden rounded-xl bg-slate-950">
            <iframe
              className="h-full w-full"
              src="https://www.youtube.com/embed/GdiEDn7Zcs4"
              title="Pelayanan PAS Bandara"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Tata Cara Pengajuan Permohonan PAS dapat dilihat pada video di atas.
            Pastikan setelah selesai mengisi form pengajuan, WAJIB melakukan pengiriman berkas untuk diverifikasi.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Dokumen Pendukung</h2>
          <div className="mt-4 space-y-3 text-sm">
            <DocumentLink number="1" label="Persyaratan Penerbitan PAS" href="https://drive.google.com/file/u/1/d/1-vBLPrNRhCQarrb0ZYy5WuGdFi7xcobo/view?usp=drive_link" />
            <DocumentLink number="2" label="Template Surat Permohonan dan DRH untuk PAS Orang" href="https://docs.google.com/document/u/1/d/1dBUAbssE7LOqAAiK7Yt5-6z21ggUCUYR/edit?usp=sharing&ouid=111930327706304869868&rtpof=true&sd=true" />
            <DocumentLink number="3" label="Template Surat Permohonan PAS Kendaraan" href="https://docs.google.com/document/u/1/d/16T4wu8R8UIscV_nXmIvRGWzz5wYS_30j/edit?usp=sharing&rtpof=true&sd=true" />
            <DocumentLink number="4" label="Template Surat Permohonan Tanda Izin Mengemudi" href="https://docs.google.com/document/d/15QcqmRitAS2BiDxL5qm356OVsTb9dto2/edit" />
          </div>
        </article>
      </div>
    </PageShell>
  );
}

function DocumentLink({ number, label, href }: { number: string; label: string; href: string }) {
  return (
    <a className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-blue-700 hover:bg-blue-50" href={href} target="_blank" rel="noreferrer">
      <span className="font-bold">{number}.</span>
      <span>{label}</span>
    </a>
  );
}

function TrackIndex({ title, href }: { title: string; href: string }) {
  const cards = [
    { title: "Draft Permohonan", href: "/layanan-perizinan/draft-permohonan" },
    { title: "Permohonan Anda", href: "/layanan-perizinan/permohonan-anda" },
    { title: "Permohonan Tim Anda", href: "/layanan-perizinan/permohonan-tim-anda" },
    { title: "Permohonan PAS Kendaraan", href: "/layanan-perizinan/permohonan-pas-kendaraan" },
  ];
  return (
    <PageShell title={title} href={href}>
      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((card) => (
          <article key={card.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-900">{card.title}</h2>
            <Link className="mt-3 inline-block text-sm font-semibold text-blue-600" href={card.href}>Buka</Link>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

function DraftRequests({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <div className="space-y-5">
        <RequestSection title="Berkas Belum Diajukan" />
        <RequestSection title="Berkas yang Dikembalikan" />
      </div>
    </PageShell>
  );
}

function RequestSection({ title }: { title: string }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="font-bold text-slate-900">{title}</h2>
      </div>
      <div className="px-5 py-12 text-center text-sm text-slate-400">No Items</div>
    </article>
  );
}

function MyRequests({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <div className="grid gap-5 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-900">Permohonan PAS Orang</h2>
          <div className="mt-4 space-y-3">
            <RequestRow name="Nur Afiah Ismiana Rustam" date="2 Desember 2024" status="Berkas Terverifikasi" />
            <RequestRow name="Nur Afiah Ismiana Rustam" date="27 Desember 2024" status="Berkas Terverifikasi" />
            <RequestRow name="Nur Afiah Ismiana Rustam" date="17 Desember 2025" status="Berkas Terverifikasi" />
          </div>
        </article>
        <RequestSection title="Permohonan TIM Anda" />
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-1">
          <h2 className="font-bold text-slate-900">Permohonan PAS Kendaraan</h2>
          <div className="py-12 text-center text-sm text-slate-400">No Items</div>
        </article>
      </div>
    </PageShell>
  );
}

function RequestRow({ name, date, status }: { name: string; date: string; status: string }) {
  return (
    <div className="border-b border-slate-100 pb-3 text-sm">
      <p className="font-semibold text-slate-800">{name}</p>
      <p className="mt-1 text-slate-500">{date}</p>
      <p className="mt-1 text-emerald-600">{status}</p>
    </div>
  );
}

function TeamRequests({ title, href }: { title: string; href: string }) {
  return <PageShell title={title} href={href}><RequestSection title="Permohonan TIM Anda" /></PageShell>;
}

function VehicleRequests({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-slate-900">Permohonan PAS Kendaraan</h2>
        <div className="py-12 text-center text-sm text-slate-400">No Items</div>
      </article>
    </PageShell>
  );
}

function CBTPage({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">Status Akun</p>
        <p className="mt-2 rounded-md bg-slate-100 px-4 py-3 text-sm text-slate-700">Sudah Login</p>
        <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Anda belum mengikuti permohonan atau sudah terawat dari tanggal pelaksanaan CBT.
        </p>
        <h2 className="mt-6 text-xl font-bold text-slate-900">Selamat datang di CBT PAS Orang dengan menggunakan platform OSS Tanjung Api!</h2>
        <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
          <p>Anda akan diberikan 2 kali kesempatan untuk mengikuti ujian CBT ini. Nilai minimal yang harus Anda dapatkan adalah 70, apabila nilai Anda dibawah 70 maka Anda dimenangkan kesempatan mengulang ujian lagi dengan proses pemberian izin PAS.</p>
          <p>Apabila dalam 2 kali kesempatan Anda tidak mendapatkan nilai minimal, maka Anda dinyatakan tidak lolos dan tidak dapat mengikutkan proses pemberian PAS.</p>
          <p>Anda dapat mengunjungi permohonan kembali pada bulan berikutnya.</p>
          <p>Selamat mengerjakan ujian CBT ini!</p>
        </div>
      </article>
    </PageShell>
  );
}

function CBTResultPage({ title, href }: { title: string; href: string }) {
  return (
    <CBTPage title={title} href={href} />
  );
}

function CreateAccountPage({ title, href }: { title: string; href: string }) {
  const [saved, setSaved] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved("Isi formulir telah diterima pada tampilan. Pembuatan akun permanen membutuhkan backend.");
  }
  return (
    <PageShell title={title} href={href}>
      <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Silakan Isi Semua Kolom Di Bawah Ini</h2>
          <div className="flex gap-2">
            <button type="reset" className="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-600">Cancel</button>
            <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
          </div>
        </div>
        {saved && <FormNotice>{saved}</FormNotice>}
        <div className="mx-auto mt-5 max-w-3xl space-y-5">
          <TextField label="Email" required type="email" />
          <TextField label="Nama Lengkap" required />
          <TextField label="Tempat Lahir" required />
          <TextField label="Tanggal Lahir" required type="date" />
          <label className="block text-sm text-slate-600">
            NIK *
            <input
              className={fieldClass}
              type="text"
              inputMode="numeric"
              pattern="[0-9]{16}"
              maxLength={16}
              minLength={16}
              title="NIK harus terdiri dari 16 digit angka"
              required
              placeholder="Masukkan 16 digit NIK"
            />
          </label>
          <ChoiceField label="Jenis Kelamin" choices={["Laki-Laki", "Wanita"]} />
          <TextField label="No HP/WA (Gunakan format 628...)" required defaultValue="62" />
          <TextField label="Password" required type="password" />
          <FileField label="Foto Profil" />
        </div>
      </form>
    </PageShell>
  );
}

function SurveyPage({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <article className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Kantor UPPU Kelas III Tanjung Api Ampana</h2>
        <h3 className="mt-5 text-xl font-bold text-slate-800">Suvey Kepuasan Masyarakat</h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">Survey Kepuasan Masyarakat dan Persepsi Anti Korupsi</p>
        <p className="mt-5 text-sm leading-6 text-slate-600">Untuk meningkatkan kualitas pelayanan publik, Kementerian Perhubungan melakukan survey pelayanan publik.</p>
        <a
          className={`${buttonClass} mt-5 bg-red-600 hover:bg-red-700`}
          href="https://skm.dephub.go.id/survey/enumeration/b4ea9a06-d588-11f1-ab88-303731303535/3ff48bda-4b87-11eb-a51f-323334333033/9464fc88-3f69-11eb-ad15-313334303235"
          target="_blank"
          rel="noreferrer"
        >
          Klik Disini
        </a>
      </article>
    </PageShell>
  );
}

function ComplaintPage({ title, href }: { title: string; href: string }) {
  const [saved, setSaved] = useState("");
  return (
    <PageShell title={title} href={href}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved("Pengaduan hanya ditampilkan sebagai formulir sesuai referensi. Pengiriman permanen belum tersedia.");
        }}
        className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <h2 className="text-xl font-bold text-slate-900">Silakan Tulis Keluhan Anda Pada Form Di Bawah Ini</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Kami Tidak Merekam Data Pribadi Anda Meskipun Anda Sudah Login, Anda Akan Melaporkan Keluhan Secara Anonim
        </p>
        {saved && <div className="mt-4"><FormNotice>{saved}</FormNotice></div>}
        <div className="mt-6 space-y-5">
          <label className="block text-sm text-slate-600">
            Kategori Aduan
            <select className={fieldClass} defaultValue="">
              <option value="" disabled>Pilih kategori</option>
            </select>
          </label>
          <label className="block text-sm text-slate-600">
            Uraikan Keluhan Anda
            <textarea className={`${fieldClass} min-h-28`} />
          </label>
          <FileField label="Bukti Dukung" />
          <FileField label="Bukti Dukung" />
          <div className="flex justify-end gap-2">
            <button type="reset" className="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-600">Cancel</button>
            <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
          </div>
        </div>
      </form>
    </PageShell>
  );
}

function ContactPage({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <article className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Contact Us</h2>
        <div className="mt-5 space-y-3">
          <a className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" href="tel:085398885474">
            <span className="text-blue-600">Tel.</span>
            <span>0853-9888-5474</span>
          </a>
          <a className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50" href="mailto:BAndara.osuna@yahoo.com">
            <span className="font-semibold text-blue-600">Email</span>
            <span>BAndara.osuna@yahoo.com</span>
          </a>
          <a className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50" href="https://www.facebook.com/Uptbu.Tanjung.Api.Ampana/" target="_blank" rel="noreferrer">
            <span className="font-semibold text-blue-600">Facebook</span>
            <span>Uptbu Tanjung Api Ampana</span>
          </a>
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700">
            <span className="font-semibold text-blue-600">Website</span>
            <span>Tanjungapi Airport</span>
          </div>
        </div>
      </article>
    </PageShell>
  );
}

function GenericMenuPage({ title, href }: { title: string; href: string }) {
  return (
    <PageShell title={title} href={href}>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Konten khusus halaman ini belum dicantumkan pada referensi yang tersedia.
      </div>
    </PageShell>
  );
}
