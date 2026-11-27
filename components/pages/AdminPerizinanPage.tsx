"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";

type AdminPerizinanPageProps = {
  title: string;
  href: string;
};

export default function AdminPerizinanPage({ title, href }: AdminPerizinanPageProps) {
  if (title === "Database PAS Orang") return <PasDatabase title={title} href={href} />;
  if (title === "Database Tim") return <TeamDatabase title={title} href={href} />;
  if (title === "Verifikasi PAS Orang") return <PasVerification title={title} href={href} />;
  if (title === "Verifikasi PAS Kendaraan") return <VehicleVerification title={title} href={href} />;
  if (title === "Verifikasi Tim") return <TeamVerification title={title} href={href} />;
  if (title === "Nilai CBT PAS Orang (All)") return <CbtResults title={title} href={href} />;
  if (title === "Permohonan Belum Diajukan") return <PendingRequests title={title} href={href} />;
  return null;
}

function AdminShell({
  title,
  href,
  searchPlaceholder,
  search,
  onSearch,
  actions,
  children,
}: {
  title: string;
  href: string;
  searchPlaceholder?: string;
  search?: string;
  onSearch?: (value: string) => void;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex-1 bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
            <Link className="hover:text-blue-600" href="/">Admin Perizinan</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="text-slate-800">{title}</span>
          </nav>
          {onSearch && (
            <input
              aria-label={searchPlaceholder}
              className="w-full max-w-sm rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 sm:w-72"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(event) => onSearch(event.target.value)}
            />
          )}
        </div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
        {children}
        <p className="mt-4 text-xs text-slate-400">Route: <span className="font-mono">{href}</span></p>
      </div>
    </section>
  );
}

const pasRows = [
  ["MARJUN MALONGI", "PENGELOLA LAHAN", "KOPERASI AVIA SEJAHTERA", "RPL H.0.UU.00114", "(A) Kedatangan (Arrival)", "2 Desember 2025"],
  ["BAMBANG J. LASAHI", "PENGELOLA LAHAN", "KOPERASI AVIA SEJAHTERA", "RPLH.0.UU.00115", "(A) Kedatangan (Arrival)", "2 Desember 2025"],
  ["HASIBULLAH DARISE", "PENGELOLA LAHAN", "KOPERASI AVIA SEJAHTERA", "RPLH.0.UU.00116", "(A) Kedatangan (Arrival)", "2 Desember 2025"],
  ["KAHARUDIN", "PENGELOLA LAHAN", "KOPERASI AVIA SEJAHTERA", "RPLH.0.UU.00117", "(A) Kedatangan (Arrival)", "2 Desember 2025"],
  ["RASTAM DJ. LASAHI", "PENGELOLA LAHAN", "KOPERASI AVIA SEJAHTERA", "RPLH.0.UU.00119", "(A) Kedatangan (Arrival)", "2 Desember 2025"],
  ["ABDUL HARIS DARISE", "PENGELOLA LAHAN", "KOPERASI AVIA SEJAHTERA", "RPLH.0.UU.00120", "(A) Kedatangan (Arrival)", "2 Desember 2025"],
  ["ALI ALMUBAWA", "PENGELOLA LAHAN", "KOPERASI AVIA SEJAHTERA", "RPLH.0.UU.00121", "(A) Kedatangan (Arrival)", "2 Desember 2025"],
];

function PasDatabase({ title, href }: AdminPerizinanPageProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(0);
  const [selectionMode, setSelectionMode] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    return pasRows.filter((row) => row.join(" ").toLowerCase().includes(query));
  }, [search]);

  return (
    <AdminShell
      title={title}
      href={href}
      searchPlaceholder="Search Database PAS Orang"
      search={search}
      onSearch={setSearch}
      actions={
        <>
          <button
            type="button"
            onClick={() => setSelectionMode((value) => !value)}
            aria-pressed={selectionMode}
            className={`rounded-md border px-3 py-2 text-sm ${selectionMode ? "border-red-300 bg-red-50 text-red-600" : "border-slate-300 bg-white text-slate-700"}`}
          >
            Select
          </button>
          <button type="button" onClick={() => setIsEditOpen(true)} aria-label="Edit data terpilih" className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white">Edit</button>
        </>
      }
    >
      {selectionMode && (
        <div className="mb-3 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm">
          <span>{checked.length} Selected</span>
          <button type="button" onClick={() => { setChecked([]); setNotice("Pilihan Pas Dicabut"); }} className="font-semibold text-red-600">Pas Dicabut</button>
        </div>
      )}
      {notice && <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
      <div className="grid min-h-[520px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[42%_58%]">
        <div className="overflow-auto border-b border-slate-200 lg:border-b-0 lg:border-r">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-700">
              <tr>
                {selectionMode && <th className="px-3 py-3">Pilih</th>}
                <th className="px-3 py-3">Nama Pemohon</th>
                <th className="px-3 py-3">Jabatan</th>
                <th className="px-3 py-3">Instansi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row, index) => (
                <tr
                  key={row[0]}
                  onClick={() => setSelected(index)}
                  className={`cursor-pointer ${selected === index ? "bg-red-50" : "hover:bg-slate-50"}`}
                >
                  {selectionMode && (
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={checked.includes(row[0])}
                        onChange={() => setChecked((values) =>
                          values.includes(row[0]) ? values.filter((value) => value !== row[0]) : [...values, row[0]],
                        )}
                      />
                    </td>
                  )}
                  <td className="px-3 py-3 font-medium text-slate-700">{row[0]}</td>
                  <td className="px-3 py-3 text-slate-600">{row[1]}</td>
                  <td className="px-3 py-3 text-slate-600">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-5">
          <h2 className="mb-5 text-lg font-bold text-slate-900">{filtered[selected]?.[0] ?? "Tidak ada data"}</h2>
          {filtered[selected] && (
            <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-[150px_1fr]">
              <Detail label="ID PAS" value="4454163805" />
              <Detail label="Pas Foto" value="-" />
              <Detail label="Nama Pemohon" value={filtered[selected][0]} />
              <Detail label="Jabatan" value={filtered[selected][1]} />
              <Detail label="Instansi" value={filtered[selected][2]} />
              <Detail label="No PAS" value={filtered[selected][3]} />
              <Detail label="Warna PAS" value="Kuning" />
              <Detail label="Area" value={filtered[selected][4]} />
              <Detail label="Awal Berlaku" value="2 Desember 2025" />
              <Detail label="Akhir Berlaku" value="2 Desember 2026" />
              <Detail label="Status" value="Berlaku" green />
              <Detail label="Keterangan" value="Penerbitan Disetujui" />
            </dl>
          )}
        </div>
      </div>
      {isEditOpen && filtered[selected] && (
        <Dialog title={`Edit ${filtered[selected][0]}`} onClose={() => setIsEditOpen(false)}>
          <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-[150px_1fr]">
            <Detail label="Nama Pemohon" value={filtered[selected][0]} />
            <Detail label="Jabatan" value={filtered[selected][1]} />
            <Detail label="Instansi" value={filtered[selected][2]} />
            <Detail label="Status" value="Berlaku" green />
          </dl>
          <div className="mt-5 flex justify-end">
            <button type="button" onClick={() => { setIsEditOpen(false); setNotice("Data berhasil diperbarui pada tampilan."); }} className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
          </div>
        </Dialog>
      )}
    </AdminShell>
  );
}

function Detail({ label, value, green = false }: { label: string; value: string; green?: boolean }) {
  return (
    <>
      <dt className="text-slate-500">{label}</dt>
      <dd className={green ? "font-semibold text-emerald-600" : "text-slate-800"}>{value}</dd>
    </>
  );
}

function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button type="button" aria-label="Tutup" onClick={onClose} className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const teamRows = [
  ["Raihan Alfandy Jauhar Yasin", "B", "Kupang, 16 Juli 2000", "UPBU Klas III Tanjung Api", "30/6/2027", "8199767157", "Berlaku"],
  ["Irfan Karim", "C", "Ambon, 1 Maret 1974", "UPBU Tanjung Api", "30/6/2027", "8199767158", "Berlaku"],
  ["Hadis Furkon", "A", "Wotuawu, 9 April 1989", "UPBU Klas III Tanjung Api", "30/6/2026", "8199767159", "Expired"],
  ["Abdul Gafar", "A", "Parigimpu, 16 November 1988", "Upbu Klas III Tanjung Api", "30/6/2026", "8199767160", "Berlaku"],
  ["Fahrul Muslaini", "C", "Ampana, 28 Agustus 1986", "UPBU Klas III Tanjung Api", "30/6/2026", "8199767161", "Berlaku"],
];

function TeamDatabase({ title, href }: AdminPerizinanPageProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(0);
  const [selectionMode, setSelectionMode] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const filtered = teamRows.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminShell
      title={title}
      href={href}
      searchPlaceholder="Search Database TIM"
      search={search}
      onSearch={setSearch}
      actions={
        <>
          <button type="button" aria-pressed={selectionMode} onClick={() => setSelectionMode((value) => !value)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">Select</button>
          <button type="button" onClick={() => setIsEditOpen(true)} className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white">Edit</button>
        </>
      }
    >
      {selectionMode && (
        <div className="mb-3 flex justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm">
          <span>{checked.length} Selected</span>
          <button type="button" onClick={() => { setChecked([]); setNotice("Pilihan berhasil disetujui untuk dicetak."); }} className="font-semibold text-red-600">Setujui Cetak</button>
        </div>
      )}
      {notice && <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
      <div className="grid min-h-[540px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[42%_58%]">
        <div className="overflow-auto border-b border-slate-200 lg:border-b-0 lg:border-r">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                {selectionMode && <th className="px-3 py-3">Pilih</th>}
                <th className="px-3 py-3">Tanggal Penerbitan</th>
                <th className="px-3 py-3">Nama Pemohon</th>
                <th className="px-3 py-3">Foto</th>
                <th className="px-3 py-3">Golongan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row, index) => (
                <tr key={row[0]} onClick={() => setSelected(index)} className={`cursor-pointer ${selected === index ? "bg-red-50" : "hover:bg-slate-50"}`}>
                  {selectionMode && (
                    <td className="px-3 py-3">
                      <input type="checkbox" checked={checked.includes(row[0])} onChange={() => setChecked((values) => values.includes(row[0]) ? values.filter((value) => value !== row[0]) : [...values, row[0]])} />
                    </td>
                  )}
                  <td className="px-3 py-3">30/6/2027</td>
                  <td className="px-3 py-3 font-medium">{row[0]}</td>
                  <td className="px-3 py-3">-</td>
                  <td className="px-3 py-3">{row[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-5">
          {filtered[selected] && (
            <>
              <h2 className="mb-5 text-lg font-bold text-slate-900">{filtered[selected][0]}</h2>
              <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-[160px_1fr]">
                <Detail label="Nama Pemohon" value={filtered[selected][0]} />
                <Detail label="Golongan" value={filtered[selected][1]} />
                <Detail label="Tempat, Tanggal Lahir" value={filtered[selected][2]} />
                <Detail label="Instansi" value={filtered[selected][3]} />
                <Detail label="Akhir Berlaku" value={filtered[selected][4]} />
                <Detail label="ID TIM" value={filtered[selected][5]} />
                <Detail label="Status" value={filtered[selected][6]} green={filtered[selected][6] === "Berlaku"} />
              </dl>
            </>
          )}
        </div>
      </div>
      {isEditOpen && filtered[selected] && (
        <Dialog title={`Edit ${filtered[selected][0]}`} onClose={() => setIsEditOpen(false)}>
          <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-[160px_1fr]">
            <Detail label="Nama Pemohon" value={filtered[selected][0]} />
            <Detail label="Golongan" value={filtered[selected][1]} />
            <Detail label="Instansi" value={filtered[selected][3]} />
            <Detail label="Akhir Berlaku" value={filtered[selected][4]} />
          </dl>
          <div className="mt-5 flex justify-end">
            <button type="button" onClick={() => { setIsEditOpen(false); setNotice("Data berhasil diperbarui pada tampilan."); }} className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
          </div>
        </Dialog>
      )}
    </AdminShell>
  );
}

const pasVerificationRows = [
  ["Aditia sarip", "Penerbitan Baru", "Berkas Terakhir"],
  ["Ilham Azhar Annullah", "Penerbitan Baru", "Berkas Terakhir"],
  ["Muhammad Hendi", "Perpanjangan", "Berkas Terakhir"],
  ["Maulia hidayah umar", "Penerbitan Baru", "Berkas Terakhir"],
  ["Ahmad Junaedi", "Perpanjangan", "Berkas Terakhir"],
  ["Mahfud Saini", "Perpanjangan", "Berkas Terakhir"],
];

function PasVerification({ title, href }: AdminPerizinanPageProps) {
  const [selected, setSelected] = useState(0);
  const [search, setSearch] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const visibleRows = pasVerificationRows.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminShell
      title={title}
      href={href}
      searchPlaceholder="Search"
      search={search}
      onSearch={setSearch}
      actions={
        <>
          <button type="button" onClick={() => setIsEditOpen(true)} aria-label="Edit verifikasi" className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">Edit</button>
          <button type="button" onClick={() => setNotice("Berkas terpilih telah ditandai terverifikasi pada tampilan.")} className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white">Verifikasi Berkas</button>
        </>
      }
    >
      {notice && <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
      <div className="grid min-h-[520px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[38%_62%]">
        <div className="overflow-y-auto border-b border-slate-200 lg:border-b-0 lg:border-r">
          <div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-emerald-600">
            Berkas Terakhir <span className="ml-1 rounded bg-slate-100 px-2 py-1 text-slate-600">9</span>
          </div>
          {visibleRows.map((row, index) => (
            <button
              type="button"
              key={row[0]}
              onClick={() => setSelected(index)}
              className={`block w-full border-b border-slate-100 px-4 py-4 text-left ${selected === index ? "bg-red-50" : "hover:bg-slate-50"}`}
            >
              <span className="block text-sm font-semibold text-slate-800">{row[0]}</span>
              <span className="mt-1 block text-xs text-slate-500">{row[1]}</span>
              <span className="mt-1 block text-right text-xs font-semibold text-red-600">{row[2]}</span>
            </button>
          ))}
        </div>
        <div className="p-5">
          {visibleRows[selected] && (
            <>
              <h2 className="mb-5 text-lg font-bold text-slate-900">{visibleRows[selected][0]}</h2>
              <dl className="grid max-w-2xl gap-x-5 gap-y-4 text-sm sm:grid-cols-[170px_1fr]">
                <Detail label="Nama Lengkap" value={visibleRows[selected][0]} />
                <Detail label="Tanggal Pengajuan" value="23 Juli 2026" />
                <Detail label="Jenis Permohonan" value={visibleRows[selected][1]} />
                <Detail label="Masa Berlaku PAS" value="Bulanan" />
                <Detail label="Awal Berlaku" value="27 Juli 2026" />
                <Detail label="Akhir Berlaku" value="27 Agustus 2026" />
                <Detail label="Email" value="adiftasapurta90@gmail.com" />
                <Detail label="Nomor KTP" value="7209042704080001" />
                <Detail label="NIP/Nomor Karyawan" value="0" />
                <Detail label="Tempat Lahir" value="Desa mantagisi" />
                <Detail label="Alamat" value="Desa mantagisi" />
              </dl>
            </>
          )}
        </div>
      </div>
      {isEditOpen && visibleRows[selected] && (
        <Dialog title={`Edit ${visibleRows[selected][0]}`} onClose={() => setIsEditOpen(false)}>
          <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-[170px_1fr]">
            <Detail label="Nama Lengkap" value={visibleRows[selected][0]} />
            <Detail label="Jenis Permohonan" value={visibleRows[selected][1]} />
            <Detail label="Status Berkas" value="Berkas Terakhir" />
          </dl>
          <div className="mt-5 flex justify-end">
            <button type="button" onClick={() => { setIsEditOpen(false); setNotice("Data verifikasi berhasil diperbarui pada tampilan."); }} className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
          </div>
        </Dialog>
      )}
    </AdminShell>
  );
}

function VehicleVerification({ title, href }: AdminPerizinanPageProps) {
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [vehicleName, setVehicleName] = useState("");
  const [selectionMode, setSelectionMode] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [vehicles, setVehicles] = useState([
    ["TOYOTA", "UPBU KLAS III TANJUNG API", "Berkas Terverifikasi"],
    ["WARIOR", "UPBU KLAS III TANJUNG API", "Menunggu Verifikasi"],
    ["IVECO", "UPBU KLAS III TANJUNG API", "Menunggu Verifikasi"],
    ["HYNO", "UPBU KLAS III TANJUNG API", "Berkas Terverifikasi"],
    ["NISSAN", "UPBU KLAS III TANJUNG API", "Berkas Terverifikasi"],
  ]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!vehicleName.trim()) return;
    setVehicles((current) => [...current, [vehicleName.trim(), "UPBU KLAS III TANJUNG API", "Menunggu Verifikasi"]]);
    setVehicleName("");
    setIsAddOpen(false);
  }

  const visible = vehicles.filter((row) =>
    row.join(" ").toLowerCase().includes(search.toLowerCase()) &&
    (!statusFilter || row[2] === statusFilter),
  );

  return (
    <AdminShell
      title={title}
      href={href}
      searchPlaceholder="Search Verifikasi PAS Kendaraan"
      search={search}
      onSearch={setSearch}
      actions={
        <>
          <button type="button" onClick={() => setIsAddOpen(true)} className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white">+ Add</button>
          <button type="button" aria-pressed={selectionMode} onClick={() => setSelectionMode((value) => !value)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">Select</button>
          <button type="button" aria-pressed={filterOpen} onClick={() => setFilterOpen((value) => !value)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">Filter</button>
        </>
      }
    >
      {selectionMode && (
        <div className="mb-3 flex justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm">
          <span>{checked.length} Selected</span>
          <button type="button" onClick={() => setChecked([])} className="font-semibold text-red-600">Selesai</button>
        </div>
      )}
      {filterOpen && (
        <div className="mb-3 flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
          <label className="text-sm text-slate-600">
            Status
            <select className="ml-2 rounded-md border border-slate-300 px-3 py-2" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">Semua</option>
              <option value="Berkas Terverifikasi">Berkas Terverifikasi</option>
              <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
            </select>
          </label>
        </div>
      )}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        {visible.map((row) => (
          <article key={row[0]} className="border-b border-slate-100 px-5 py-4 last:border-b-0">
            {selectionMode && (
              <input
                type="checkbox"
                checked={checked.includes(row[0])}
                onChange={() => setChecked((values) => values.includes(row[0]) ? values.filter((value) => value !== row[0]) : [...values, row[0]])}
                className="mb-2"
                aria-label={`Pilih ${row[0]}`}
              />
            )}
            <h2 className="font-bold text-blue-700">{row[0]}</h2>
            <p className="mt-1 text-xs text-slate-500">{row[1]}</p>
            <p className={`mt-2 text-right text-xs font-semibold ${row[2] === "Berkas Terverifikasi" ? "text-emerald-600" : "text-blue-600"}`}>{row[2]}</p>
          </article>
        ))}
      </div>
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true">
          <form onSubmit={submit} className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Tambah Verifikasi PAS Kendaraan</h2>
            <label className="mt-4 block text-sm text-slate-600">
              Nama Kendaraan
              <input className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" value={vehicleName} onChange={(event) => setVehicleName(event.target.value)} required />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setIsAddOpen(false)} className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-600">Cancel</button>
              <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}

const teamVerificationRows = [
  ["Jamshet Putra Pairunan", "Golongan B", "19 Juni 2025"],
  ["Djomal Yasir D. Batemo", "Golongan C", "19 Juni 2025"],
  ["Sultan", "Golongan C", "19 Juni 2025"],
  ["M. Zulkifli Rauf", "Golongan C", "19 Juni 2025"],
  ["Moh Faisal Ishak", "Golongan C", "19 Juni 2025"],
  ["Muhtar", "Golongan A", "19 Juni 2025"],
];

function TeamVerification({ title, href }: AdminPerizinanPageProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [rows, setRows] = useState(teamVerificationRows);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newGolongan, setNewGolongan] = useState("A");
  const visibleRows = rows.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));

  function addRow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newName.trim()) return;
    setRows((current) => [...current, [newName.trim(), `Golongan ${newGolongan}`, "19 Juni 2025"]]);
    setNewName("");
    setIsAddOpen(false);
  }

  return (
    <AdminShell
      title={title}
      href={href}
      searchPlaceholder="Search"
      search={search}
      onSearch={setSearch}
      actions={
        <>
          <button type="button" onClick={() => setIsAddOpen(true)} className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white">+ Add</button>
          <button type="button" aria-pressed={selectionMode} onClick={() => setSelectionMode((value) => !value)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">Select</button>
        </>
      }
    >
      {selectionMode && (
        <div className="mb-3 flex justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm">
          <span>{checked.length} Selected</span>
          <button type="button" onClick={() => setChecked([])} className="font-semibold text-red-600">Setujui Cetak</button>
        </div>
      )}
      <div className="grid min-h-[560px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[38%_62%]">
        <div className="overflow-y-auto border-b border-slate-200 lg:border-b-0 lg:border-r">
          {visibleRows.map((row, index) => (
            <button
              type="button"
              key={`${row[0]}-${index}`}
              onClick={() => setSelected(index)}
              className={`block w-full border-b border-slate-100 px-4 py-4 text-left ${selected === index ? "bg-red-50" : "hover:bg-slate-50"}`}
            >
              {selectionMode && (
                <input
                  type="checkbox"
                  checked={checked.includes(row[0])}
                  onClick={(event) => event.stopPropagation()}
                  onChange={() => setChecked((values) => values.includes(row[0]) ? values.filter((value) => value !== row[0]) : [...values, row[0]])}
                  className="mr-3"
                />
              )}
              <span className="text-sm font-semibold text-slate-800">{row[0]}</span>
              <span className="mt-1 block text-xs text-slate-500">{row[2]}</span>
              <span className="mt-1 block text-right text-xs font-semibold text-slate-700">{row[1]}</span>
            </button>
          ))}
        </div>
        <div className="p-5">
          {selected !== null && visibleRows[selected] && (
            <>
              <h2 className="mb-5 text-lg font-bold text-slate-900">{visibleRows[selected][0]}</h2>
              <dl className="grid max-w-2xl gap-x-5 gap-y-4 text-sm sm:grid-cols-[170px_1fr]">
                <Detail label="Tanggal Pengajuan" value="19 Juni 2025" />
                <Detail label="Nama" value={visibleRows[selected][0]} />
                <Detail label="Jenis Permohonan" value="Perpanjangan" />
                <Detail label="Jenis Golongan" value={visibleRows[selected][1]} />
                <Detail label="Status" value="Menunggu Verifikasi" />
              </dl>
            </>
          )}
        </div>
      </div>
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true">
          <form onSubmit={addRow} className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Tambah Verifikasi Tim</h2>
            <label className="mt-4 block text-sm text-slate-600">
              Nama
              <input className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" value={newName} onChange={(event) => setNewName(event.target.value)} required />
            </label>
            <label className="mt-3 block text-sm text-slate-600">
              Jenis Golongan
              <select className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" value={newGolongan} onChange={(event) => setNewGolongan(event.target.value)}>
                <option value="A">Golongan A</option>
                <option value="B">Golongan B</option>
                <option value="C">Golongan C</option>
              </select>
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setIsAddOpen(false)} className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-600">Cancel</button>
              <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}

const cbtRows = [
  ["20d6e521", "Abdul Suatb Togyakarta", "27 Desember 2024", "1", "89", "22", "3", "Lulus"],
  ["5118990c", "Mahfud Saini", "3 Januari 2025", "1", "4", "1", "24", "Tidak Lulus"],
  ["37cdbcd9", "Muhammad Hendi", "3 Januari 2025", "1", "88", "23", "4", "Lulus"],
  ["d7c92bcc", "Nur Afiah Ismiana Rustam", "3 Januari 2025", "1", "96", "24", "1", "Lulus"],
  ["da3288eb", "Muhammad Rafly Afandi", "3 Januari 2025", "1", "92", "23", "2", "Lulus"],
  ["f816c8e6", "Muhtar", "3 Januari 2025", "1", "84", "21", "4", "Tidak Lulus"],
];

function CbtResults({ title, href }: AdminPerizinanPageProps) {
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({ status: "", name: "" });
  const [selectedRow, setSelectedRow] = useState<string[] | null>(null);
  const visible = cbtRows.filter((row) => {
    const matchesSearch = row.join(" ").toLowerCase().includes(search.toLowerCase());
    const matchesName = !filters.name || row[1].toLowerCase().includes(filters.name.toLowerCase());
    const matchesStatus = !filters.status || row[7] === filters.status;
    return matchesSearch && matchesName && matchesStatus;
  });

  return (
    <AdminShell
      title={title}
      href={href}
      searchPlaceholder="Search Nilai CBT PAS Orang (ALL)"
      search={search}
      onSearch={setSearch}
      actions={
        <button type="button" aria-pressed={filterOpen} onClick={() => setFilterOpen((value) => !value)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">Filter</button>
      }
    >
      {filterOpen && (
        <aside className="absolute z-30 right-8 mt-[-2px] w-64 rounded-lg border border-slate-200 bg-white p-4 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Filter</h2>
            <button type="button" onClick={() => setFilterOpen(false)} className="text-slate-500" aria-label="Tutup filter">×</button>
          </div>
          <label className="block text-sm text-slate-600">
            Nama Lengkap
            <input className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" value={filters.name} onChange={(event) => setFilters((value) => ({ ...value, name: event.target.value }))} />
          </label>
          <label className="mt-3 block text-sm text-slate-600">
            Keterangan
            <select className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" value={filters.status} onChange={(event) => setFilters((value) => ({ ...value, status: event.target.value }))}>
              <option value="">Semua</option>
              <option value="Lulus">Lulus</option>
              <option value="Tidak Lulus">Tidak Lulus</option>
            </select>
          </label>
        </aside>
      )}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-3 py-3">Id</th>
              <th className="px-3 py-3">Nama Lengkap</th>
              <th className="px-3 py-3">Tanggal Pelaksanaan</th>
              <th className="px-3 py-3">Percobaan</th>
              <th className="px-3 py-3">Nilai</th>
              <th className="px-3 py-3">Jumlah Benar</th>
              <th className="px-3 py-3">Jumlah Salah</th>
              <th className="px-3 py-3">Keterangan</th>
              <th className="px-3 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((row) => (
              <tr key={row[0]} className="hover:bg-slate-50">
                <td className="px-3 py-3">{row[0]}</td>
                <td className="px-3 py-3">{row[1]}</td>
                <td className="px-3 py-3">{row[2]}</td>
                <td className="px-3 py-3">{row[3]}</td>
                <td className="px-3 py-3">{row[4]}</td>
                <td className="px-3 py-3">{row[5]}</td>
                <td className="px-3 py-3">{row[6]}</td>
                <td className={`px-3 py-3 font-semibold ${row[7] === "Lulus" ? "text-emerald-600" : "text-red-600"}`}>{row[7]}</td>
                <td className="px-3 py-3">
                  <button type="button" onClick={() => setSelectedRow(row)} className="rounded-md px-2 py-1 font-bold text-blue-600 hover:bg-blue-50" aria-label={`Lihat detail CBT ${row[1]}`}>›</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedRow && (
        <Dialog title={`Detail CBT ${selectedRow[1]}`} onClose={() => setSelectedRow(null)}>
          <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-[170px_1fr]">
            <Detail label="Id" value={selectedRow[0]} />
            <Detail label="Tanggal Pelaksanaan" value={selectedRow[2]} />
            <Detail label="Percobaan" value={selectedRow[3]} />
            <Detail label="Nilai" value={selectedRow[4]} />
            <Detail label="Jumlah Benar" value={selectedRow[5]} />
            <Detail label="Jumlah Salah" value={selectedRow[6]} />
            <Detail label="Keterangan" value={selectedRow[7]} green={selectedRow[7] === "Lulus"} />
          </dl>
        </Dialog>
      )}
    </AdminShell>
  );
}

const pendingRows = [
  ["Faisal B. H. Yunus", "30 Desember 2024", "sofyan habitibi"],
  ["31 Desember 2024", "31 Desember 2024", "sofyan habibit"],
  ["Rusli Awik Lawela", "3 Februari 2025", "Rusli Awik Lawela"],
  ["argito ahmad", "24 Juni 2025", "argito ahmad"],
  ["15 Desember 2025", "15 Desember 2025", ""],
];

function PendingRequests({ title, href }: AdminPerizinanPageProps) {
  const [search, setSearch] = useState("");
  const [selectionMode, setSelectionMode] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [rows, setRows] = useState(pendingRows);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const visible = rows.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));

  function addRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    setRows((current) => [...current, [name.trim(), "Tanggal Belum Diisi", name.trim()]]);
    setName("");
    setIsAddOpen(false);
  }

  return (
    <AdminShell
      title={title}
      href={href}
      searchPlaceholder="Search Permohonan Belum Diajukan"
      search={search}
      onSearch={setSearch}
      actions={
        <>
          <button type="button" onClick={() => setIsAddOpen(true)} className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white">+ Add</button>
          <button type="button" aria-pressed={selectionMode} onClick={() => setSelectionMode((value) => !value)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">Select</button>
        </>
      }
    >
      {selectionMode && (
        <div className="mb-3 flex justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm">
          <span>{checked.length} Selected</span>
          <button
            type="button"
            onClick={() => {
              setRows((current) => current.filter((row) => !checked.includes(row[0])));
              setChecked([]);
            }}
            className="font-semibold text-red-600"
          >
            Hapus Pilihan
          </button>
        </div>
      )}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        {visible.map((row, index) => (
          <article key={`${row[0]}-${index}`} className="grid grid-cols-[1fr_auto] border-b border-slate-100 px-5 py-4 last:border-b-0">
            <div>
              {selectionMode && (
                <input type="checkbox" checked={checked.includes(row[0])} onChange={() => setChecked((values) => values.includes(row[0]) ? values.filter((value) => value !== row[0]) : [...values, row[0]])} className="mr-3" />
              )}
              <span className="text-sm font-semibold text-slate-800">{row[0]}</span>
              <p className="mt-1 text-xs text-slate-500">{row[1]}</p>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => { setEditIndex(index); setEditName(row[0]); }} aria-label={`Ubah ${row[0]}`} className="h-8 w-8 rounded-md text-slate-500 hover:bg-slate-100">✎</button>
              <button type="button" onClick={() => setRows((current) => current.filter((item) => item !== row))} aria-label={`Hapus ${row[0]}`} className="h-8 w-8 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600">×</button>
            </div>
          </article>
        ))}
      </div>
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true">
          <form onSubmit={addRequest} className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Tambah Permohonan</h2>
            <label className="mt-4 block text-sm text-slate-600">
              Nama Pemohon
              <input className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setIsAddOpen(false)} className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-600">Cancel</button>
              <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
      {editIndex !== null && (
        <Dialog title="Edit Permohonan" onClose={() => setEditIndex(null)}>
          <label className="block text-sm text-slate-600">
            Nama Pemohon
            <input className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" value={editName} onChange={(event) => setEditName(event.target.value)} />
          </label>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setEditIndex(null)} className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-600">Cancel</button>
            <button
              type="button"
              onClick={() => {
                if (editIndex === null || !editName.trim()) return;
                setRows((current) => current.map((row, index) => index === editIndex ? [editName.trim(), row[1], row[2]] : row));
                setEditIndex(null);
              }}
              className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Save
            </button>
          </div>
        </Dialog>
      )}
    </AdminShell>
  );
}
