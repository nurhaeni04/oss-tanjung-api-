"use client";

import Image from "next/image";
import Link from "next/link";
import {
  getNavigationGroupHref,
  getNavigationHref,
} from "@/components/layout/navigation";
import { FormEvent, useState } from "react";

type PageProps = { title: string; href: string };

const sectionLinks: Array<{ title: string; href: string }> = [
  { title: "Maklumat Pelayanan", href: "/ppid/layanan-informasi/maklumat-pelayanan" },
  { title: "Standar Biaya", href: "/ppid/layanan-informasi/standar-biaya" },
  { title: "Prosedur Permohonan Informasi", href: "/ppid/layanan-informasi/prosedur-permohonan-informasi" },
  { title: "Prosedur Keberatan Informasi", href: "/ppid/layanan-informasi/prosedur-keberatan-informasi" },
  { title: "Prosedur Pengajuan Sengketa Informasi", href: "/ppid/layanan-informasi/prosedur-pengajuan-sengketa-informasi" },
  { title: "Jadwal Pelayanan", href: "/ppid/layanan-informasi/jadwal-pelayanan" },
  { title: "Laporan Layanan", href: "/ppid/layanan-informasi/laporan-layanan" },
];

export default function PpidLayananInformasiPage({ title, href }: PageProps) {
  if (title === "Layanan Informasi") return <LayananIndex title={title} href={href} />;
  if (title === "Maklumat Pelayanan") return <DocumentSection title={title} href={href} description="Maklumat Pelayanan PPID." url="https://drive.google.com/file/u/1/d/15-ZuKVRbvR4Ch0KdXB0x6FYchOmHiTd0/view?usp=drive_link" image="/ppid/maklumat-pelayanan.jpg" />;
  if (title === "Standar Biaya") return <DocumentSection title={title} href={href} description="Layanan informasi publik diberikan secara gratis atau tidak dipungut biaya." url="https://drive.google.com/file/u/1/d/1vSuKQGJjztgh-xwavg3hiSe5mr-qrmdg/view?usp=drive_link" image="/ppid/standar-biaya.jpg" />;
  if (title === "Prosedur Permohonan Informasi") return <DocumentSection title={title} href={href} description="Dokumen prosedur permohonan informasi." url="https://drive.google.com/file/u/1/d/1qvUhkrNVG9tqi3ZsEkguJbNt-WFCJjXr/view?usp=drive_link" image="/ppid/prosedur-permohonan-informasi.jpg" />;
  if (title === "Prosedur Keberatan Informasi") return <DocumentSection title={title} href={href} description="Dokumen prosedur keberatan informasi." url="https://drive.google.com/file/d/15u8COc_-2le-Wj7_SemdVu13jA2A1krX/view?usp=drive_link" image="/ppid/prosedur-keberatan-informasi.jpg" />;
  if (title === "Prosedur Pengajuan Sengketa Informasi") return <DocumentSection title={title} href={href} description="Dokumen prosedur pengajuan sengketa informasi." image="/ppid/prosedur-pengajuan-sengketa-informasi.jpg" />;
  if (title === "Jadwal Pelayanan") return <DocumentSection title={title} href={href} description="Jadwal pelayanan PPID." image="/ppid/jadwal-pelayanan.jpg" />;
  if (title === "Laporan Layanan") return <LaporanLayanan title={title} href={href} />;
  return <DocumentUnavailable title={title} href={href} />;
}

function Breadcrumb({ title }: { title: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-500">
      <Link href={getNavigationGroupHref("PPID")} className="hover:text-blue-600">PPID</Link>
      <span className="mx-2" aria-hidden="true">&gt;</span>
      {title === "Layanan Informasi" ? (
        <span className="text-slate-800">Layanan Informasi</span>
      ) : (
        <Link href={getNavigationHref("PPID", "Layanan Informasi")} className="hover:text-blue-600">Layanan Informasi</Link>
      )}
      {title !== "Layanan Informasi" && (
        <>
          <span className="mx-2" aria-hidden="true">&gt;</span>
          <span className="text-slate-800">{title}</span>
        </>
      )}
    </nav>
  );
}

function PageShell({ title, href, children }: PageProps & { children: React.ReactNode }) {
  return (
    <section className="flex-1 bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <Breadcrumb title={title} />
        <h1 className="mb-5 text-2xl font-bold text-slate-900">{title}</h1>
        {children}
        <p className="mt-5 text-xs text-slate-400">Route: <span className="font-mono">{href}</span></p>
      </div>
    </section>
  );
}

function LayananIndex({ title, href }: PageProps) {
  return (
    <PageShell title={title} href={href}>
      <div className="grid gap-4 md:grid-cols-2">
        {sectionLinks.map((item, index) => (
          <article key={item.title} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <Link href={item.href} className="flex min-h-20 items-center gap-4 px-5 py-4 hover:bg-blue-50">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">{index + 1}</span>
              <span className="text-sm font-semibold text-slate-800">{item.title}</span>
            </Link>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

function DocumentSection({ title, href, description, url, image: imageSrc }: PageProps & { description: string; url?: string; image: string }) {
  return (
    <PageShell title={title} href={href}>
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm leading-6 text-slate-600">{description}</p>
        <div className="relative mt-5 aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
          <Image src={imageSrc} alt={title} fill sizes="(max-width: 768px) 100vw, 1100px" className="object-contain" />
        </div>
        {url && (
          <a href={url} target="_blank" rel="noreferrer" className="mt-5 inline-flex rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100">
            Buka Dokumen
          </a>
        )}
      </article>
    </PageShell>
  );
}

function DocumentUnavailable({ title, href }: PageProps) {
  return (
    <PageShell title={title} href={href}>
      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-600">Konten khusus halaman ini tidak tersedia pada referensi yang dapat diperiksa.</p>
      </article>
    </PageShell>
  );
}

type PermitRequest = {
  no: string;
  registrationNo: string;
  name: string;
  address: string;
  job: string;
  npp: string;
  phone: string;
  email: string;
  details: string;
  purpose: string;
  method: string;
  copyMethod: string;
};

const storageKey = "ppid-permohonan-informasi";
const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function LaporanLayanan({ title, href }: PageProps) {
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [requests, setRequests] = useState<PermitRequest[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = window.localStorage.getItem(storageKey);
      return saved ? (JSON.parse(saved) as PermitRequest[]) : [];
    } catch {
      return [];
    }
  });
  const [selected, setSelected] = useState<PermitRequest | null>(null);
  const [form, setForm] = useState<PermitRequest>({
    no: "", registrationNo: "", name: "", address: "", job: "", npp: "", phone: "", email: "",
    details: "", purpose: "", method: "", copyMethod: "",
  });
  const [error, setError] = useState("");

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim() || !form.details.trim()) {
      setError("Nama dan rincian informasi yang dibutuhkan wajib diisi.");
      return;
    }
    const next = [...requests, { ...form, no: String(requests.length + 1) }];
    setRequests(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    setIsFormOpen(false);
    setForm({ no: "", registrationNo: "", name: "", address: "", job: "", npp: "", phone: "", email: "", details: "", purpose: "", method: "", copyMethod: "" });
    setError("");
  }

  const filtered = requests.filter((row) => Object.values(row).join(" ").toLowerCase().includes(search.toLowerCase()));

  return (
    <PageShell title={title} href={href}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <input
          aria-label="Cari laporan layanan"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari laporan layanan"
          className="w-full max-w-sm rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <button type="button" onClick={() => setIsFormOpen(true)} className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">
          Add
        </button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[980px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-3 py-3">Bulan</th>
              <th className="px-3 py-3">Tahun</th>
              <th className="px-3 py-3">Jumlah Pemohon</th>
              <th className="px-3 py-3">Jumlah Pelayanan / Permohonan</th>
              <th className="px-3 py-3">Alasan Penolakan Permohonan Informasi</th>
              <th className="px-3 py-3">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {months.map((month) => (
              <tr key={month}>
                <td className="px-3 py-3 font-medium text-slate-700">{month}</td>
                <td className="px-3 py-3">2024</td>
                <td className="px-3 py-3"></td>
                <td className="px-3 py-3"></td>
                <td className="px-3 py-3"></td>
                <td className="px-3 py-3"></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length > 0 && (
        <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {filtered.map((request) => (
            <button type="button" key={`${request.registrationNo}-${request.name}`} onClick={() => setSelected(request)} className="block w-full border-b border-slate-100 px-4 py-3 text-left text-sm last:border-b-0 hover:bg-slate-50">
              {request.name}
            </button>
          ))}
        </div>
      )}
      {selected && (
        <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 text-sm">
          <div className="mb-4 flex justify-between">
            <h2 className="font-bold text-slate-900">Detail Permohonan Informasi</h2>
            <button type="button" aria-label="Tutup detail" onClick={() => setSelected(null)} className="text-slate-500">×</button>
          </div>
          {Object.entries(selected).map(([key, value]) => (
            <p key={key} className="border-b border-slate-100 py-2"><strong>{key}:</strong> {value}</p>
          ))}
        </div>
      )}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40" role="dialog" aria-modal="true" aria-label="Form Permohonan Informasi">
          <form onSubmit={submitRequest} className="h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-xl">
            <div className="sticky top-0 z-10 -mx-5 -mt-5 mb-5 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <h2 className="text-lg font-bold text-slate-900">Form Permohonan Informasi</h2>
              <button type="button" onClick={() => setIsFormOpen(false)} className="text-slate-500" aria-label="Tutup form">×</button>
            </div>
            {error && <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <FormFields form={form} setForm={setForm} />
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setIsFormOpen(false)} className="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-600">Cancel</button>
              <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </PageShell>
  );
}

function FormFields({ form, setForm }: { form: PermitRequest; setForm: (value: PermitRequest) => void }) {
  const set = (key: keyof PermitRequest, value: string) => setForm({ ...form, [key]: value });
  return (
    <div className="space-y-4">
      <TextField label="No" value={form.no} onChange={(value) => set("no", value)} />
      <TextField label="No. Pendaftaran" value={form.registrationNo} onChange={(value) => set("registrationNo", value)} />
      <TextField label="Nama" value={form.name} onChange={(value) => set("name", value)} required />
      <TextField label="Alamat" value={form.address} onChange={(value) => set("address", value)} />
      <TextField label="Pekerjaan" value={form.job} onChange={(value) => set("job", value)} />
      <TextField label="NPP" value={form.npp} onChange={(value) => set("npp", value)} />
      <TextField label="Nomor Telepon" value={form.phone} onChange={(value) => set("phone", value)} />
      <TextField label="E-Mail" value={form.email} onChange={(value) => set("email", value)} type="email" />
      <TextField label="Rincian Informasi yang Dibutuhkan" value={form.details} onChange={(value) => set("details", value)} required textarea />
      <TextField label="Tujuan Penggunaan Informasi" value={form.purpose} onChange={(value) => set("purpose", value)} textarea />
      <label className="block text-sm text-slate-600">
        Cara Memperoleh Informasi
        <select className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" value={form.method} onChange={(event) => set("method", event.target.value)}>
          <option value="">Pilih</option>
          <option value="Melihat/membaca/mendengarkan/mencatat">Melihat/membaca/mendengarkan/mencatat</option>
          <option value="Mendapatkan salinan atau hard copy">Mendapatkan salinan atau hard copy</option>
        </select>
      </label>
      <label className="block text-sm text-slate-600">
        Cara Mendapatkan Salinan Informasi
        <select className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" value={form.copyMethod} onChange={(event) => set("copyMethod", event.target.value)}>
          <option value="">Pilih</option>
          <option value="Mengambil langsung">Mengambil langsung</option>
          <option value="Email">Email</option>
          <option value="Kurir">Kurir</option>
          <option value="Pos">Pos</option>
          <option value="Faximili">Faximili</option>
        </select>
      </label>
    </div>
  );
}

function TextField({ label, value, onChange, required, type = "text", textarea }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string; textarea?: boolean }) {
  return (
    <label className="block text-sm text-slate-600">
      {label}{required ? " *" : ""}
      {textarea ? (
        <textarea className="mt-2 min-h-24 w-full rounded-md border border-slate-300 px-3 py-2" value={value} onChange={(event) => onChange(event.target.value)} required={required} />
      ) : (
        <input className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" type={type} value={value} onChange={(event) => onChange(event.target.value)} required={required} />
      )}
    </label>
  );
}
