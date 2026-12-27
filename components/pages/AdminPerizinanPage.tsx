"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";

type AdminPerizinanPageProps = {
  title: string;
  href: string;
};

type IdentifiedRecord = { id: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStoredRecordArray<T extends IdentifiedRecord>(
  value: unknown,
  initialRecords: T[],
): value is T[] {
  if (!Array.isArray(value)) return false;
  const requiredFields = Object.keys(initialRecords[0] ?? {});

  return value.every((record) =>
    isRecord(record) &&
    typeof record.id === "string" &&
    requiredFields.every((field) => typeof record[field] === "string") &&
    Object.values(record).every((field) => typeof field === "string"),
  );
}

function isStoredRecordsEnvelope<T extends IdentifiedRecord>(
  value: unknown,
  initialRecords: T[],
): value is { version: 1; records: T[]; deletedIds: string[] } {
  return (
    isRecord(value) &&
    value.version === 1 &&
    isStoredRecordArray(value.records, initialRecords) &&
    Array.isArray(value.deletedIds) &&
    value.deletedIds.every((id) => typeof id === "string")
  );
}

function mergeStoredRecords<T extends IdentifiedRecord>(
  initialRecords: T[],
  storedRecords: T[],
  deletedIds: string[] = [],
): T[] {
  const storedById = new Map(storedRecords.map((record) => [record.id, record]));
  const removedIds = new Set(deletedIds);
  const initialIds = new Set(initialRecords.map((record) => record.id));

  return [
    ...initialRecords
      .filter((record) => !removedIds.has(record.id))
      .map((record) => ({ ...record, ...storedById.get(record.id) })),
    ...Array.from(storedById.values()).filter((record) =>
      !initialIds.has(record.id) && !removedIds.has(record.id),
    ),
  ];
}

function usePersistentRecords<T extends IdentifiedRecord>(
  storageKey: string,
  initialRecords: T[],
) {
  const [records, setRecords] = useState(initialRecords);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (isStoredRecordsEnvelope(parsed, initialRecords)) {
            setDeletedIds(parsed.deletedIds);
            setRecords(mergeStoredRecords(initialRecords, parsed.records, parsed.deletedIds));
          } else if (isStoredRecordArray(parsed, initialRecords)) {
            setRecords(mergeStoredRecords(initialRecords, parsed));
          } else {
            throw new Error("Stored records have an invalid format.");
          }
        }
        setIsLoaded(true);
      } catch {
        setStorageError("Data lokal tidak dapat dimuat. Perubahan dinonaktifkan agar data tersimpan tidak tertimpa.");
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [initialRecords, storageKey]);

  function saveRecords(nextRecords: T[]) {
    if (!isLoaded) return false;
    const nextIds = new Set(nextRecords.map((record) => record.id));
    const nextDeletedIds = Array.from(new Set([
      ...deletedIds,
      ...initialRecords.filter((record) => !nextIds.has(record.id)).map((record) => record.id),
    ]));
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({
        version: 1,
        records: nextRecords,
        deletedIds: nextDeletedIds,
      }));
      setRecords(nextRecords);
      setDeletedIds(nextDeletedIds);
      setStorageError("");
      return true;
    } catch {
      setStorageError("Perubahan tidak dapat disimpan di penyimpanan lokal.");
      return false;
    }
  }

  return { records, saveRecords, isLoaded, storageError };
}

function createRecordId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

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
            <Link className="hover:text-blue-600" href="/admin-perizinan">Admin Perizinan</Link>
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

function RecordField({
  label,
  value,
  onChange,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="block text-sm text-slate-600">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800"
      />
    </label>
  );
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function openPrintWindow(title: string, headers: string[], rows: string[][]) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return false;

  printWindow.opener = null;
  const headerCells = headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("");
  const bodyRows = rows.map((row) =>
    `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`,
  ).join("");

  try {
    printWindow.document.write(`<!doctype html>
      <html lang="id">
        <head>
          <meta charset="utf-8">
          <title>${escapeHtml(title)}</title>
          <style>
            body { font: 14px Arial, sans-serif; margin: 24px; }
            h1 { font-size: 20px; margin-bottom: 16px; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
            th { background: #f1f5f9; }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(title)}</h1>
          <table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table>
        </body>
      </html>`);
    printWindow.document.close();
    window.setTimeout(() => {
      if (!printWindow.closed) {
        printWindow.focus();
        printWindow.print();
      }
    }, 250);
    return true;
  } catch {
    printWindow.close();
    return false;
  }
}

type PasDatabaseRecord = IdentifiedRecord & {
  pasId: string;
  name: string;
  position: string;
  organization: string;
  pasNumber: string;
  color: string;
  area: string;
  validFrom: string;
  validUntil: string;
  status: string;
  notes: string;
};

const pasRows: PasDatabaseRecord[] = [
  { id: "DEMO-PAS-001", pasId: "DEMO-ID-001", name: "PEMOHON DEMO 01", position: "PETUGAS DEMO", organization: "ORGANISASI DEMO", pasNumber: "DEMO-PAS-001", color: "Kuning", area: "(A) Kedatangan (Arrival)", validFrom: "2 Desember 2025", validUntil: "2 Desember 2026", status: "Berlaku", notes: "Penerbitan Disetujui" },
  { id: "DEMO-PAS-002", pasId: "DEMO-ID-002", name: "PEMOHON DEMO 02", position: "PETUGAS DEMO", organization: "ORGANISASI DEMO", pasNumber: "DEMO-PAS-002", color: "Kuning", area: "(A) Kedatangan (Arrival)", validFrom: "2 Desember 2025", validUntil: "2 Desember 2026", status: "Berlaku", notes: "Penerbitan Disetujui" },
  { id: "DEMO-PAS-003", pasId: "DEMO-ID-003", name: "PEMOHON DEMO 03", position: "PETUGAS DEMO", organization: "ORGANISASI DEMO", pasNumber: "DEMO-PAS-003", color: "Kuning", area: "(A) Kedatangan (Arrival)", validFrom: "2 Desember 2025", validUntil: "2 Desember 2026", status: "Berlaku", notes: "Penerbitan Disetujui" },
  { id: "DEMO-PAS-004", pasId: "DEMO-ID-004", name: "PEMOHON DEMO 04", position: "PETUGAS DEMO", organization: "ORGANISASI DEMO", pasNumber: "DEMO-PAS-004", color: "Kuning", area: "(A) Kedatangan (Arrival)", validFrom: "2 Desember 2025", validUntil: "2 Desember 2026", status: "Berlaku", notes: "Penerbitan Disetujui" },
  { id: "DEMO-PAS-005", pasId: "DEMO-ID-005", name: "PEMOHON DEMO 05", position: "PETUGAS DEMO", organization: "ORGANISASI DEMO", pasNumber: "DEMO-PAS-005", color: "Kuning", area: "(A) Kedatangan (Arrival)", validFrom: "2 Desember 2025", validUntil: "2 Desember 2026", status: "Berlaku", notes: "Penerbitan Disetujui" },
  { id: "DEMO-PAS-006", pasId: "DEMO-ID-006", name: "PEMOHON DEMO 06", position: "PETUGAS DEMO", organization: "ORGANISASI DEMO", pasNumber: "DEMO-PAS-006", color: "Kuning", area: "(A) Kedatangan (Arrival)", validFrom: "2 Desember 2025", validUntil: "2 Desember 2026", status: "Berlaku", notes: "Penerbitan Disetujui" },
  { id: "DEMO-PAS-007", pasId: "DEMO-ID-007", name: "PEMOHON DEMO 07", position: "PETUGAS DEMO", organization: "ORGANISASI DEMO", pasNumber: "DEMO-PAS-007", color: "Kuning", area: "(A) Kedatangan (Arrival)", validFrom: "2 Desember 2025", validUntil: "2 Desember 2026", status: "Berlaku", notes: "Penerbitan Disetujui" },
];

function PasDatabase({ title, href }: AdminPerizinanPageProps) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(pasRows[0]?.id ?? null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [editDraft, setEditDraft] = useState<PasDatabaseRecord | null>(null);
  const [notice, setNotice] = useState("");
  const { records, saveRecords, isLoaded, storageError } = usePersistentRecords(
    "oss-admin-perizinan-pas-database",
    pasRows,
  );

  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    return records.filter((row) => Object.values(row).join(" ").toLowerCase().includes(query));
  }, [records, search]);
  const selectedRecord = filtered.find((record) => record.id === selectedId) ?? null;

  function toggleSelectionMode() {
    setSelectionMode((current) => !current);
    if (selectionMode) setChecked([]);
  }

  function revokeSelectedPasses() {
    if (!isLoaded || checked.length === 0) return;
    if (!window.confirm(`Cabut PAS untuk ${checked.length} data yang dipilih? Data tidak akan dihapus.`)) return;

    const selectedIds = new Set(checked);
    const updatedRecords = records.map((record) =>
      selectedIds.has(record.id) ? { ...record, status: "Pas Dicabut" } : record,
    );
    if (saveRecords(updatedRecords)) {
      setChecked([]);
      setNotice(`Status PAS ${selectedIds.size} data terpilih telah diubah menjadi Pas Dicabut.`);
    }
  }

  function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editDraft) return;
    const updatedRecords = records.map((record) =>
      record.id === editDraft.id ? editDraft : record,
    );
    if (saveRecords(updatedRecords)) {
      setEditDraft(null);
      setNotice("Perubahan data PAS berhasil disimpan secara lokal.");
    }
  }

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
            onClick={toggleSelectionMode}
            disabled={!isLoaded}
            aria-pressed={selectionMode}
            className={`rounded-md border px-3 py-2 text-sm ${selectionMode ? "border-red-300 bg-red-50 text-red-600" : "border-slate-300 bg-white text-slate-700"}`}
          >
            Select
          </button>
          <button
            type="button"
            onClick={() => selectedRecord && setEditDraft({ ...selectedRecord })}
            disabled={!isLoaded || !selectedRecord}
            aria-label="Edit data terpilih"
            className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Edit
          </button>
        </>
      }
    >
      {storageError && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{storageError}</p>}
      {selectionMode && checked.length > 0 && (
        <div className="mb-3 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm">
          <span>{checked.length} Selected</span>
          <button type="button" onClick={revokeSelectedPasses} className="font-semibold text-red-600">Pas Dicabut</button>
        </div>
      )}
      {notice && <div role="status" className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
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
              {filtered.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => setSelectedId(row.id)}
                  className={`cursor-pointer ${selectedId === row.id ? "bg-red-50" : "hover:bg-slate-50"}`}
                >
                  {selectionMode && (
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Pilih ${row.name}`}
                        checked={checked.includes(row.id)}
                        onClick={(event) => event.stopPropagation()}
                        onChange={() => setChecked((values) =>
                          values.includes(row.id) ? values.filter((value) => value !== row.id) : [...values, row.id],
                        )}
                      />
                    </td>
                  )}
                  <td className="px-3 py-3">
                    <span className="block font-medium text-slate-700">{row.name}</span>
                    <span className={`mt-1 block text-[11px] font-medium ${row.status === "Berlaku" ? "text-emerald-600" : "text-red-600"}`}>{row.status}</span>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{row.position}</td>
                  <td className="px-3 py-3 text-slate-600">{row.organization}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={selectionMode ? 4 : 3} className="px-3 py-6 text-center text-sm text-slate-500">Data tidak ditemukan.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="p-5">
          <h2 className="mb-5 text-lg font-bold text-slate-900">{selectedRecord?.name ?? "Tidak ada data"}</h2>
          {selectedRecord && (
            <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-[150px_1fr]">
              <Detail label="ID PAS" value={selectedRecord.pasId} />
              <Detail label="Pas Foto" value="-" />
              <Detail label="Nama Pemohon" value={selectedRecord.name} />
              <Detail label="Jabatan" value={selectedRecord.position} />
              <Detail label="Instansi" value={selectedRecord.organization} />
              <Detail label="No PAS" value={selectedRecord.pasNumber} />
              <Detail label="Warna PAS" value={selectedRecord.color} />
              <Detail label="Area" value={selectedRecord.area} />
              <Detail label="Awal Berlaku" value={selectedRecord.validFrom} />
              <Detail label="Akhir Berlaku" value={selectedRecord.validUntil} />
              <Detail label="Status" value={selectedRecord.status} green={selectedRecord.status === "Berlaku"} />
              <Detail label="Keterangan" value={selectedRecord.notes} />
            </dl>
          )}
        </div>
      </div>
      {editDraft && (
        <Dialog title={`Edit ${editDraft.name}`} onClose={() => setEditDraft(null)}>
          <form onSubmit={saveEdit} className="space-y-3">
            <RecordField label="Nama Pemohon" value={editDraft.name} onChange={(value) => setEditDraft({ ...editDraft, name: value })} required />
            <RecordField label="Jabatan" value={editDraft.position} onChange={(value) => setEditDraft({ ...editDraft, position: value })} required />
            <RecordField label="Instansi" value={editDraft.organization} onChange={(value) => setEditDraft({ ...editDraft, organization: value })} required />
            <RecordField label="Warna PAS" value={editDraft.color} onChange={(value) => setEditDraft({ ...editDraft, color: value })} />
            <RecordField label="Area" value={editDraft.area} onChange={(value) => setEditDraft({ ...editDraft, area: value })} />
            <RecordField label="Awal Berlaku" value={editDraft.validFrom} onChange={(value) => setEditDraft({ ...editDraft, validFrom: value })} />
            <RecordField label="Akhir Berlaku" value={editDraft.validUntil} onChange={(value) => setEditDraft({ ...editDraft, validUntil: value })} />
            <RecordField label="Keterangan" value={editDraft.notes} onChange={(value) => setEditDraft({ ...editDraft, notes: value })} />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditDraft(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700">Cancel</button>
              <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
            </div>
          </form>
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
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button type="button" aria-label="Tutup" onClick={onClose} className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

type TeamDatabaseRecord = IdentifiedRecord & {
  publicationDate: string;
  name: string;
  grade: string;
  birthDetails: string;
  organization: string;
  expiresAt: string;
  timId: string;
  status: string;
};

const teamRows: TeamDatabaseRecord[] = [
  { id: "DEMO-TIM-001", publicationDate: "30/6/2027", name: "ANGGOTA DEMO 01", grade: "B", birthDetails: "Kota Contoh, 1 Januari 1990", organization: "UPBU DEMO", expiresAt: "30/6/2027", timId: "DEMO-TIM-001", status: "Berlaku" },
  { id: "DEMO-TIM-002", publicationDate: "30/6/2027", name: "ANGGOTA DEMO 02", grade: "C", birthDetails: "Kota Contoh, 2 Februari 1991", organization: "UPBU DEMO", expiresAt: "30/6/2027", timId: "DEMO-TIM-002", status: "Berlaku" },
  { id: "DEMO-TIM-003", publicationDate: "30/6/2027", name: "ANGGOTA DEMO 03", grade: "A", birthDetails: "Kota Contoh, 3 Maret 1992", organization: "UPBU DEMO", expiresAt: "30/6/2026", timId: "DEMO-TIM-003", status: "Expired" },
  { id: "DEMO-TIM-004", publicationDate: "30/6/2027", name: "ANGGOTA DEMO 04", grade: "A", birthDetails: "Kota Contoh, 4 April 1993", organization: "UPBU DEMO", expiresAt: "30/6/2026", timId: "DEMO-TIM-004", status: "Berlaku" },
  { id: "DEMO-TIM-005", publicationDate: "30/6/2027", name: "ANGGOTA DEMO 05", grade: "C", birthDetails: "Kota Contoh, 5 Mei 1994", organization: "UPBU DEMO", expiresAt: "30/6/2026", timId: "DEMO-TIM-005", status: "Berlaku" },
];

function TeamDatabase({ title, href }: AdminPerizinanPageProps) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(teamRows[0]?.id ?? null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [editDraft, setEditDraft] = useState<TeamDatabaseRecord | null>(null);
  const [notice, setNotice] = useState("");
  const { records, saveRecords, isLoaded, storageError } = usePersistentRecords(
    "oss-admin-perizinan-team-database",
    teamRows,
  );
  const filtered = records.filter((row) =>
    Object.values(row).join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const selectedRecord = filtered.find((record) => record.id === selectedId) ?? null;
  const checkedRecords = records.filter((record) => checked.includes(record.id));

  function toggleSelectionMode() {
    setSelectionMode((current) => !current);
    if (selectionMode) setChecked([]);
  }

  function deleteSelectedRecords() {
    if (checkedRecords.length === 0 || !isLoaded) return;
    if (!window.confirm(`Hapus ${checkedRecords.length} data TIM yang dipilih?`)) return;

    const selectedIds = new Set(checkedRecords.map((record) => record.id));
    const updatedRecords = records.filter((record) => !selectedIds.has(record.id));
    if (saveRecords(updatedRecords)) {
      setChecked([]);
      setSelectionMode(false);
      if (selectedId && selectedIds.has(selectedId)) {
        setSelectedId(updatedRecords[0]?.id ?? null);
      }
      setNotice(`${selectedIds.size} data TIM berhasil dihapus.`);
    }
  }

  function printSelectedRecords() {
    if (checkedRecords.length === 0) return;
    const opened = openPrintWindow(
      "Database TIM - Setujui Cetak",
      ["Nama Pemohon", "Golongan", "Tempat, Tanggal Lahir", "Instansi", "Akhir Berlaku", "ID TIM", "Status"],
      checkedRecords.map((record) => [
        record.name,
        record.grade,
        record.birthDetails,
        record.organization,
        record.expiresAt,
        record.timId,
        record.status,
      ]),
    );
    if (opened) {
      setChecked([]);
      setSelectionMode(false);
    } else {
      setNotice("Jendela cetak tidak dapat dibuka. Izinkan pop-up lalu coba lagi.");
    }
  }

  function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editDraft) return;
    const updatedRecords = records.map((record) =>
      record.id === editDraft.id ? editDraft : record,
    );
    if (saveRecords(updatedRecords)) {
      setEditDraft(null);
      setNotice("Perubahan data TIM berhasil disimpan secara lokal.");
    }
  }

  return (
    <>
      <div className="print:hidden">
        <AdminShell
          title={title}
          href={href}
          searchPlaceholder="Search Database TIM"
          search={search}
          onSearch={setSearch}
          actions={
            <>
              <button type="button" aria-pressed={selectionMode} disabled={!isLoaded} onClick={toggleSelectionMode} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 disabled:opacity-50">Select</button>
              <button type="button" disabled={!isLoaded || !selectedRecord} onClick={() => selectedRecord && setEditDraft({ ...selectedRecord })} className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">Edit</button>
            </>
          }
        >
          {storageError && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{storageError}</p>}
          {selectionMode && checked.length > 0 && (
            <div className="mb-3 flex justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm">
              <span>{checked.length} Selected</span>
              <div className="flex gap-4">
                <button type="button" onClick={deleteSelectedRecords} className="font-semibold text-red-600">Hapus</button>
                <button type="button" onClick={printSelectedRecords} className="font-semibold text-red-600">Setujui Cetak</button>
              </div>
            </div>
          )}
          {notice && <div role="status" className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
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
                  {filtered.map((record) => (
                    <tr key={record.id} onClick={() => setSelectedId(record.id)} className={`cursor-pointer ${selectedId === record.id ? "bg-red-50" : "hover:bg-slate-50"}`}>
                      {selectionMode && (
                        <td className="px-3 py-3">
                          <input type="checkbox" aria-label={`Pilih ${record.name}`} checked={checked.includes(record.id)} onClick={(event) => event.stopPropagation()} onChange={() => setChecked((values) => values.includes(record.id) ? values.filter((value) => value !== record.id) : [...values, record.id])} />
                        </td>
                      )}
                      <td className="px-3 py-3">{record.publicationDate}</td>
                      <td className="px-3 py-3 font-medium">{record.name}<span className="mt-1 block text-[11px] text-slate-500">{record.status}</span></td>
                      <td className="px-3 py-3">-</td>
                      <td className="px-3 py-3">{record.grade}</td>
                    </tr>
                  ))}
                  {filtered.length === 0 && <tr><td colSpan={selectionMode ? 5 : 4} className="px-3 py-6 text-center text-sm text-slate-500">Data tidak ditemukan.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="p-5">
              {selectedRecord && (
                <>
                  <h2 className="mb-5 text-lg font-bold text-slate-900">{selectedRecord.name}</h2>
                  <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-[160px_1fr]">
                    <Detail label="Nama Pemohon" value={selectedRecord.name} />
                    <Detail label="Golongan" value={selectedRecord.grade} />
                    <Detail label="Tempat, Tanggal Lahir" value={selectedRecord.birthDetails} />
                    <Detail label="Instansi" value={selectedRecord.organization} />
                    <Detail label="Akhir Berlaku" value={selectedRecord.expiresAt} />
                    <Detail label="ID TIM" value={selectedRecord.timId} />
                    <Detail label="Status" value={selectedRecord.status} green={selectedRecord.status === "Berlaku"} />
                  </dl>
                </>
              )}
            </div>
          </div>
          {editDraft && (
            <Dialog title={`Edit ${editDraft.name}`} onClose={() => setEditDraft(null)}>
              <form onSubmit={saveEdit} className="space-y-3">
                <RecordField label="Nama Pemohon" value={editDraft.name} onChange={(value) => setEditDraft({ ...editDraft, name: value })} required />
                <RecordField label="Tanggal Penerbitan" value={editDraft.publicationDate} onChange={(value) => setEditDraft({ ...editDraft, publicationDate: value })} />
                <RecordField label="Golongan" value={editDraft.grade} onChange={(value) => setEditDraft({ ...editDraft, grade: value })} required />
                <RecordField label="Tempat, Tanggal Lahir" value={editDraft.birthDetails} onChange={(value) => setEditDraft({ ...editDraft, birthDetails: value })} />
                <RecordField label="Instansi" value={editDraft.organization} onChange={(value) => setEditDraft({ ...editDraft, organization: value })} />
                <RecordField label="Akhir Berlaku" value={editDraft.expiresAt} onChange={(value) => setEditDraft({ ...editDraft, expiresAt: value })} />
                <RecordField label="Status" value={editDraft.status} onChange={(value) => setEditDraft({ ...editDraft, status: value })} required />
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setEditDraft(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700">Cancel</button>
                  <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
                </div>
              </form>
            </Dialog>
          )}
        </AdminShell>
      </div>
    </>
  );
}

type PasVerificationRecord = IdentifiedRecord & {
  name: string;
  requestType: string;
  status: string;
  submissionDate: string;
  validity: string;
  validFrom: string;
  validUntil: string;
  email: string;
  ktpNumber: string;
  employeeNumber: string;
  birthPlace: string;
  address: string;
};

const pasVerificationRows: PasVerificationRecord[] = [
  { id: "pas-verification-seed-1", name: "PEMOHON DEMO 01", requestType: "Penerbitan Baru", status: "Berkas Terkirim", submissionDate: "23 Juli 2026", validity: "Bulanan", validFrom: "27 Juli 2026", validUntil: "27 Agustus 2026", email: "pemohon01@example.invalid", ktpNumber: "DEMO-KTP-001", employeeNumber: "DEMO-PEG-001", birthPlace: "Kota Contoh", address: "Alamat Demo 01, Tanjung Api" },
  { id: "pas-verification-seed-2", name: "PEMOHON DEMO 02", requestType: "Penerbitan Baru", status: "Berkas Terkirim", submissionDate: "23 Juli 2026", validity: "Bulanan", validFrom: "27 Juli 2026", validUntil: "27 Agustus 2026", email: "pemohon02@example.invalid", ktpNumber: "DEMO-KTP-002", employeeNumber: "DEMO-PEG-002", birthPlace: "Kota Contoh", address: "Alamat Demo 02, Tanjung Api" },
  { id: "pas-verification-seed-3", name: "PEMOHON DEMO 03", requestType: "Perpanjangan", status: "Berkas Terkirim", submissionDate: "23 Juli 2026", validity: "Bulanan", validFrom: "27 Juli 2026", validUntil: "27 Agustus 2026", email: "pemohon03@example.invalid", ktpNumber: "DEMO-KTP-003", employeeNumber: "DEMO-PEG-003", birthPlace: "Kota Contoh", address: "Alamat Demo 03, Tanjung Api" },
  { id: "pas-verification-seed-4", name: "PEMOHON DEMO 04", requestType: "Penerbitan Baru", status: "Berkas Terkirim", submissionDate: "23 Juli 2026", validity: "Bulanan", validFrom: "27 Juli 2026", validUntil: "27 Agustus 2026", email: "pemohon04@example.invalid", ktpNumber: "DEMO-KTP-004", employeeNumber: "DEMO-PEG-004", birthPlace: "Kota Contoh", address: "Alamat Demo 04, Tanjung Api" },
  { id: "pas-verification-seed-5", name: "PEMOHON DEMO 05", requestType: "Perpanjangan", status: "Berkas Terkirim", submissionDate: "23 Juli 2026", validity: "Bulanan", validFrom: "27 Juli 2026", validUntil: "27 Agustus 2026", email: "pemohon05@example.invalid", ktpNumber: "DEMO-KTP-005", employeeNumber: "DEMO-PEG-005", birthPlace: "Kota Contoh", address: "Alamat Demo 05, Tanjung Api" },
  { id: "pas-verification-seed-6", name: "PEMOHON DEMO 06", requestType: "Perpanjangan", status: "Berkas Terkirim", submissionDate: "23 Juli 2026", validity: "Bulanan", validFrom: "27 Juli 2026", validUntil: "27 Agustus 2026", email: "pemohon06@example.invalid", ktpNumber: "DEMO-KTP-006", employeeNumber: "DEMO-PEG-006", birthPlace: "Kota Contoh", address: "Alamat Demo 06, Tanjung Api" },
];

function PasVerification({ title, href }: AdminPerizinanPageProps) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(pasVerificationRows[0]?.id ?? null);
  const [editDraft, setEditDraft] = useState<PasVerificationRecord | null>(null);
  const [notice, setNotice] = useState("");
  const { records, saveRecords, isLoaded, storageError } = usePersistentRecords(
    "oss-admin-perizinan-pas-verification",
    pasVerificationRows,
  );
  const visibleRows = records.filter((row) =>
    Object.values(row).join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const selectedRecord = visibleRows.find((record) => record.id === selectedId) ?? null;
  const sentRecords = visibleRows.filter((record) => record.status === "Berkas Terkirim");
  const verifiedRecords = visibleRows.filter((record) => record.status === "Berkas Terverifikasi");

  function verifySelectedRecord() {
    if (!selectedRecord || selectedRecord.status !== "Berkas Terkirim") return;
    const updatedRecords = records.map((record) =>
      record.id === selectedRecord.id ? { ...record, status: "Berkas Terverifikasi" } : record,
    );
    if (saveRecords(updatedRecords)) {
      setNotice(`Status berkas ${selectedRecord.name} diperbarui menjadi Berkas Terverifikasi.`);
    }
  }

  function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editDraft) return;
    const updatedRecords = records.map((record) =>
      record.id === editDraft.id ? editDraft : record,
    );
    if (saveRecords(updatedRecords)) {
      setEditDraft(null);
      setNotice("Perubahan data verifikasi PAS berhasil disimpan secara lokal.");
    }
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
          <button type="button" onClick={() => selectedRecord && setEditDraft({ ...selectedRecord })} disabled={!isLoaded || !selectedRecord} aria-label="Edit verifikasi" className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 disabled:opacity-50">Edit</button>
          <button type="button" onClick={verifySelectedRecord} disabled={!isLoaded || !selectedRecord || selectedRecord.status !== "Berkas Terkirim"} className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">Verifikasi Berkas</button>
        </>
      }
    >
      {storageError && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{storageError}</p>}
      {notice && <div role="status" className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
      <div className="grid min-h-[520px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[38%_62%]">
        <div className="overflow-y-auto border-b border-slate-200 lg:border-b-0 lg:border-r">
          <RequestGroup
            title="Berkas Terkirim"
            records={sentRecords}
            selectedId={selectedId}
            onSelect={setSelectedId}
            statusColor="text-red-600"
          />
          <RequestGroup
            title="Berkas Terverifikasi"
            records={verifiedRecords}
            selectedId={selectedId}
            onSelect={setSelectedId}
            statusColor="text-emerald-600"
          />
        </div>
        <div className="p-5">
          {selectedRecord && (
            <>
              <h2 className="mb-5 text-lg font-bold text-slate-900">{selectedRecord.name}</h2>
              <dl className="grid max-w-2xl gap-x-5 gap-y-4 text-sm sm:grid-cols-[170px_1fr]">
                <Detail label="Nama Lengkap" value={selectedRecord.name} />
                <Detail label="Tanggal Pengajuan" value={selectedRecord.submissionDate} />
                <Detail label="Jenis Permohonan" value={selectedRecord.requestType} />
                <Detail label="Masa Berlaku PAS" value={selectedRecord.validity} />
                <Detail label="Awal Berlaku" value={selectedRecord.validFrom} />
                <Detail label="Akhir Berlaku" value={selectedRecord.validUntil} />
                <Detail label="Status Berkas" value={selectedRecord.status} green={selectedRecord.status === "Berkas Terverifikasi"} />
                <Detail label="Email" value={selectedRecord.email} />
                <Detail label="Nomor KTP" value={selectedRecord.ktpNumber} />
                <Detail label="NIP/Nomor Karyawan" value={selectedRecord.employeeNumber} />
                <Detail label="Tempat Lahir" value={selectedRecord.birthPlace} />
                <Detail label="Alamat" value={selectedRecord.address} />
              </dl>
            </>
          )}
        </div>
      </div>
      {editDraft && (
        <Dialog title={`Edit ${editDraft.name}`} onClose={() => setEditDraft(null)}>
          <form onSubmit={saveEdit} className="max-h-[75vh] space-y-3 overflow-y-auto">
            <RecordField label="Nama Lengkap" value={editDraft.name} onChange={(value) => setEditDraft({ ...editDraft, name: value })} required />
            <RecordField label="Tanggal Pengajuan" value={editDraft.submissionDate} onChange={(value) => setEditDraft({ ...editDraft, submissionDate: value })} />
            <RecordField label="Jenis Permohonan" value={editDraft.requestType} onChange={(value) => setEditDraft({ ...editDraft, requestType: value })} required />
            <RecordField label="Masa Berlaku PAS" value={editDraft.validity} onChange={(value) => setEditDraft({ ...editDraft, validity: value })} />
            <RecordField label="Awal Berlaku" value={editDraft.validFrom} onChange={(value) => setEditDraft({ ...editDraft, validFrom: value })} />
            <RecordField label="Akhir Berlaku" value={editDraft.validUntil} onChange={(value) => setEditDraft({ ...editDraft, validUntil: value })} />
            <RecordField label="Email" value={editDraft.email} onChange={(value) => setEditDraft({ ...editDraft, email: value })} />
            <RecordField label="Nomor KTP" value={editDraft.ktpNumber} onChange={(value) => setEditDraft({ ...editDraft, ktpNumber: value })} />
            <RecordField label="NIP/Nomor Karyawan" value={editDraft.employeeNumber} onChange={(value) => setEditDraft({ ...editDraft, employeeNumber: value })} />
            <RecordField label="Tempat Lahir" value={editDraft.birthPlace} onChange={(value) => setEditDraft({ ...editDraft, birthPlace: value })} />
            <RecordField label="Alamat" value={editDraft.address} onChange={(value) => setEditDraft({ ...editDraft, address: value })} />
            <p className="text-sm text-slate-600">Status Berkas: <strong>{editDraft.status}</strong></p>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditDraft(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700">Cancel</button>
              <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
            </div>
          </form>
        </Dialog>
      )}
    </AdminShell>
  );
}

function RequestGroup({
  title,
  records,
  selectedId,
  onSelect,
  statusColor,
}: {
  title: string;
  records: PasVerificationRecord[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  statusColor: string;
}) {
  return (
    <>
      <div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-emerald-600">
        {title} <span className="ml-1 rounded bg-slate-100 px-2 py-1 text-slate-600">{records.length}</span>
      </div>
      {records.map((record) => (
        <button
          type="button"
          key={record.id}
          onClick={() => onSelect(record.id)}
          className={`block w-full border-b border-slate-100 px-4 py-4 text-left ${selectedId === record.id ? "bg-red-50" : "hover:bg-slate-50"}`}
        >
          <span className="block text-sm font-semibold text-slate-800">{record.name}</span>
          <span className="mt-1 block text-xs text-slate-500">{record.requestType}</span>
          <span className={`mt-1 block text-right text-xs font-semibold ${statusColor}`}>{record.status}</span>
        </button>
      ))}
    </>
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

type TeamVerificationRecord = IdentifiedRecord & {
  name: string;
  grade: string;
  submissionDate: string;
  requestType: string;
  status: string;
};

const teamVerificationRows: TeamVerificationRecord[] = [
  { id: "team-verification-seed-1", name: "ANGGOTA DEMO 01", grade: "Golongan B", submissionDate: "19 Juni 2025", requestType: "Perpanjangan", status: "Menunggu Verifikasi" },
  { id: "team-verification-seed-2", name: "ANGGOTA DEMO 02", grade: "Golongan C", submissionDate: "19 Juni 2025", requestType: "Perpanjangan", status: "Menunggu Verifikasi" },
  { id: "team-verification-seed-3", name: "ANGGOTA DEMO 03", grade: "Golongan C", submissionDate: "19 Juni 2025", requestType: "Perpanjangan", status: "Menunggu Verifikasi" },
  { id: "team-verification-seed-4", name: "ANGGOTA DEMO 04", grade: "Golongan C", submissionDate: "19 Juni 2025", requestType: "Perpanjangan", status: "Menunggu Verifikasi" },
  { id: "team-verification-seed-5", name: "ANGGOTA DEMO 05", grade: "Golongan C", submissionDate: "19 Juni 2025", requestType: "Perpanjangan", status: "Menunggu Verifikasi" },
  { id: "team-verification-seed-6", name: "ANGGOTA DEMO 06", grade: "Golongan A", submissionDate: "19 Juni 2025", requestType: "Perpanjangan", status: "Menunggu Verifikasi" },
];

function TeamVerification({ title, href }: AdminPerizinanPageProps) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(teamVerificationRows[0]?.id ?? null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newGolongan, setNewGolongan] = useState("A");
  const [notice, setNotice] = useState("");
  const { records, saveRecords, isLoaded, storageError } = usePersistentRecords(
    "oss-admin-perizinan-team-verification",
    teamVerificationRows,
  );
  const visibleRows = records.filter((row) =>
    Object.values(row).join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const selectedRecord = visibleRows.find((record) => record.id === selectedId) ?? null;
  const checkedRecords = records.filter((record) => checked.includes(record.id));

  function addRow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newName.trim() || !isLoaded) return;
    const newRecord: TeamVerificationRecord = {
      id: createRecordId("team-verification"),
      name: newName.trim(),
      grade: `Golongan ${newGolongan}`,
      submissionDate: "19 Juni 2025",
      requestType: "Perpanjangan",
      status: "Menunggu Verifikasi",
    };
    if (saveRecords([...records, newRecord])) {
      setSelectedId(newRecord.id);
      setNotice("Permohonan TIM berhasil ditambahkan dan disimpan secara lokal.");
      setNewName("");
      setIsAddOpen(false);
    }
  }

  function toggleSelectionMode() {
    setSelectionMode((current) => !current);
    if (selectionMode) setChecked([]);
  }

  function rejectSelectedRecords() {
    if (checkedRecords.length === 0 || !isLoaded) return;
    if (!window.confirm(`Tolak ${checkedRecords.length} permohonan TIM yang dipilih? Data tidak akan dihapus.`)) return;
    const selectedIds = new Set(checkedRecords.map((record) => record.id));
    const updatedRecords = records.map((record) =>
      selectedIds.has(record.id) ? { ...record, status: "Ditolak" } : record,
    );
    if (saveRecords(updatedRecords)) {
      setChecked([]);
      setSelectionMode(false);
      setNotice(`${selectedIds.size} permohonan TIM ditandai Ditolak.`);
    }
  }

  function deleteSelectedRecords() {
    if (checkedRecords.length === 0 || !isLoaded) return;
    if (!window.confirm(`Hapus ${checkedRecords.length} permohonan TIM yang dipilih?`)) return;
    const selectedIds = new Set(checkedRecords.map((record) => record.id));
    const updatedRecords = records.filter((record) => !selectedIds.has(record.id));
    if (saveRecords(updatedRecords)) {
      setChecked([]);
      setSelectionMode(false);
      if (selectedId && selectedIds.has(selectedId)) setSelectedId(updatedRecords[0]?.id ?? null);
      setNotice(`${selectedIds.size} permohonan TIM berhasil dihapus.`);
    }
  }

  function printSelectedRecords() {
    if (checkedRecords.length === 0) return;
    const opened = openPrintWindow(
      "Verifikasi TIM - Setujui Cetak",
      ["Nama", "Jenis Permohonan", "Jenis Golongan", "Tanggal Pengajuan", "Status"],
      checkedRecords.map((record) => [
        record.name,
        record.requestType,
        record.grade,
        record.submissionDate,
        record.status,
      ]),
    );
    if (opened) {
      setChecked([]);
      setSelectionMode(false);
    } else {
      setNotice("Jendela cetak tidak dapat dibuka. Izinkan pop-up lalu coba lagi.");
    }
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
        <button type="button" onClick={() => setIsAddOpen(true)} disabled={!isLoaded} className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">+ Add</button>
        <button type="button" aria-pressed={selectionMode} disabled={!isLoaded} onClick={toggleSelectionMode} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 disabled:opacity-50">Select</button>
        </>
      }
    >
    {storageError && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{storageError}</p>}
    {selectionMode && checked.length > 0 && (
      <div className="mb-3 flex flex-wrap justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm">
        <span>{checked.length} Selected</span>
        <div className="flex gap-4">
          <button type="button" onClick={deleteSelectedRecords} className="font-semibold text-red-600">Hapus</button>
          <button type="button" onClick={rejectSelectedRecords} className="font-semibold text-red-600">Tolak</button>
          <button type="button" onClick={printSelectedRecords} className="font-semibold text-red-600">Setujui Cetak</button>
        </div>
      </div>
    )}
    {notice && <div role="status" className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
      <div className="grid min-h-[560px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[38%_62%]">
        <div className="overflow-y-auto border-b border-slate-200 lg:border-b-0 lg:border-r">
        {visibleRows.map((record) => (
          <div key={record.id} className={`flex items-start gap-3 border-b border-slate-100 px-4 py-4 ${selectedId === record.id ? "bg-red-50" : "hover:bg-slate-50"}`}>
              {selectionMode && (
                <input
                  type="checkbox"
                aria-label={`Pilih ${record.name}`}
                checked={checked.includes(record.id)}
                  onClick={(event) => event.stopPropagation()}
                onChange={() => setChecked((values) => values.includes(record.id) ? values.filter((value) => value !== record.id) : [...values, record.id])}
                className="mt-1"
                />
              )}
            <button type="button" onClick={() => setSelectedId(record.id)} className="min-w-0 flex-1 text-left">
              <span className="block text-sm font-semibold text-slate-800">{record.name}</span>
              <span className="mt-1 block text-xs text-slate-500">{record.submissionDate}</span>
              <span className={`mt-1 block text-right text-xs font-semibold ${record.status === "Menunggu Verifikasi" ? "text-slate-700" : "text-red-600"}`}>{record.grade} · {record.status}</span>
            </button>
          </div>
          ))}
        {visibleRows.length === 0 && <p className="p-6 text-sm text-slate-500">Data tidak ditemukan.</p>}
        </div>
        <div className="p-5">
        {selectedRecord && (
            <>
            <h2 className="mb-5 text-lg font-bold text-slate-900">{selectedRecord.name}</h2>
              <dl className="grid max-w-2xl gap-x-5 gap-y-4 text-sm sm:grid-cols-[170px_1fr]">
              <Detail label="Tanggal Pengajuan" value={selectedRecord.submissionDate} />
              <Detail label="Nama" value={selectedRecord.name} />
              <Detail label="Jenis Permohonan" value={selectedRecord.requestType} />
              <Detail label="Jenis Golongan" value={selectedRecord.grade} />
              <Detail label="Status" value={selectedRecord.status} green={selectedRecord.status === "Menunggu Verifikasi"} />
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
  ["CBT-DEMO-001", "PESERTA DEMO 01", "27 Desember 2024", "1", "89", "22", "3", "Lulus"],
  ["CBT-DEMO-002", "PESERTA DEMO 02", "3 Januari 2025", "1", "4", "1", "24", "Tidak Lulus"],
  ["CBT-DEMO-003", "PESERTA DEMO 03", "3 Januari 2025", "1", "88", "23", "4", "Lulus"],
  ["CBT-DEMO-004", "PESERTA DEMO 04", "3 Januari 2025", "1", "96", "24", "1", "Lulus"],
  ["CBT-DEMO-005", "PESERTA DEMO 05", "3 Januari 2025", "1", "92", "23", "2", "Lulus"],
  ["CBT-DEMO-006", "PESERTA DEMO 06", "3 Januari 2025", "1", "84", "21", "4", "Tidak Lulus"],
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
  ["PEMOHON DEMO 01", "30 Desember 2024", "PEGAWAI DEMO 01"],
  ["31 Desember 2024", "31 Desember 2024", "PEGAWAI DEMO 02"],
  ["PEMOHON DEMO 03", "3 Februari 2025", "PEMOHON DEMO 03"],
  ["PEMOHON DEMO 04", "24 Juni 2025", "PEMOHON DEMO 04"],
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
