"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";

type UnitRequest = {
  id: number;
  applicantUnit: string;
  requestDate: string;
  requestNumber: string;
  itemName: string;
  quantity: string;
  description: string;
  status: string;
};

type RequestFilters = {
  requestDate: string;
  applicantUnit: string;
  requestNumber: string;
  itemName: string;
  quantity: string;
  status: string;
};

const storageKey = "oss-tanjung-bmn-unit-requests";

const initialRequests: UnitRequest[] = [
  {
    id: 1,
    applicantUnit: "Bandland A2B",
    requestDate: "9 Maret 2025",
    requestNumber: "010/TBL/IV/APN-2025",
    itemName: "Gagang Pintu",
    quantity: "1 set",
    description: "Penggantian gagang pintu masuk terminal.",
    status: "Sudah Direalisasikan",
  },
  createRequest(2, "Connecting Toilet"),
  createRequest(3, "Keran biasa"),
  createRequest(4, "Saluran pembuangan westafel."),
  createRequest(5, "Keran Westafel"),
  createRequest(6, "Fanbelt Mower"),
  createRequest(7, "Baut Stainless Jonder"),
  createRequest(8, "Baut Stainless Jonder 7/16"),
  createRequest(9, "Gear case BG 328"),
  createRequest(10, "Gemuk/Vet"),
  createRequest(11, "Oli 10 Mower"),
];

const emptyFilters: RequestFilters = {
  requestDate: "",
  applicantUnit: "",
  requestNumber: "",
  itemName: "",
  quantity: "",
  status: "",
};

export default function BmnUnitRequestStatusPage() {
  const [requests, setRequests] = useState<UnitRequest[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [draft, setDraft] = useState<UnitRequest | null>(null);
  const [filters, setFilters] = useState<RequestFilters>(emptyFilters);
  const [filterDraft, setFilterDraft] = useState<RequestFilters>(emptyFilters);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteTargetIds, setDeleteTargetIds] = useState<number[]>([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        const parsed: unknown = saved ? JSON.parse(saved) : null;
        const loaded = isUnitRequestArray(parsed) ? parsed : initialRequests;
        setRequests(loaded);
        selectLoadedRequest(loaded[0]);
      } catch {
        setRequests(initialRequests);
        selectLoadedRequest(initialRequests[0]);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const visibleRequests = useMemo(
    () => requests.filter((request) => matchesFilters(request, filters)),
    [requests, filters],
  );
  const selectedRequest = requests.find((request) => request.id === selectedId) ?? null;
  const visibleIds = visibleRequests.map((request) => request.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  function selectLoadedRequest(request: UnitRequest | undefined) {
    setSelectedId(request?.id ?? null);
    setDraft(request ? { ...request } : null);
  }

  function selectRequest(request: UnitRequest) {
    setSelectedId(request.id);
    setDraft({ ...request });
    setIsEditing(false);
    setNotice("");
    setError("");
  }

  function closeDetail() {
    setSelectedId(null);
    setDraft(null);
    setIsEditing(false);
    setNotice("");
    setError("");
  }

  function updateDraft(field: keyof UnitRequest, value: string) {
    setDraft((current) => (current ? { ...current, [field]: value } : current));
    setError("");
    setNotice("");
  }

  function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;

    const updatedRequests = requests.map((request) =>
      request.id === draft.id ? draft : request,
    );

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(updatedRequests));
      setRequests(updatedRequests);
      setIsEditing(false);
      setNotice("Perubahan permintaan berhasil disimpan secara lokal.");
    } catch {
      setError("Perubahan valid, tetapi penyimpanan lokal tidak tersedia.");
    }
  }

  function cancelEdit() {
    if (selectedRequest) setDraft({ ...selectedRequest });
    setIsEditing(false);
    setError("");
    setNotice("");
  }

  function deleteRequests(ids: Set<number>) {
    if (ids.size === 0) return;
    const updatedRequests = requests.filter((request) => !ids.has(request.id));

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(updatedRequests));
      setRequests(updatedRequests);
      setSelectedIds(new Set());
      setIsSelectMode(false);

      if (selectedId !== null && ids.has(selectedId)) {
        const currentIndex = requests.findIndex((request) => request.id === selectedId);
        const nextRequest = updatedRequests[Math.min(currentIndex, updatedRequests.length - 1)];
        selectLoadedRequest(nextRequest);
      }

      setIsDeleteConfirmOpen(false);
      setDeleteTargetIds([]);
      setNotice(`${ids.size} permintaan berhasil dihapus dari penyimpanan lokal.`);
    } catch {
      setError("Permintaan tidak dapat dihapus dari penyimpanan lokal.");
      setIsDeleteConfirmOpen(false);
      setDeleteTargetIds([]);
    }
  }

  function requestSingleDelete() {
    if (selectedId === null) return;
    setDeleteTargetIds([selectedId]);
    setIsDeleteConfirmOpen(true);
  }

  function requestBulkDelete() {
    if (selectedIds.size === 0) return;
    setDeleteTargetIds(Array.from(selectedIds));
    setIsDeleteConfirmOpen(true);
  }

  function toggleSelectMode() {
    setIsSelectMode((current) => {
      if (current) setSelectedIds(new Set());
      return !current;
    });
  }

  function cancelSelection() {
    setSelectedIds(new Set());
    setIsSelectMode(false);
  }

  function moveSelection(direction: -1 | 1) {
    if (!selectedId) return;
    const currentIndex = visibleRequests.findIndex((request) => request.id === selectedId);
    const nextRequest = visibleRequests[currentIndex + direction];
    if (nextRequest) selectRequest(nextRequest);
  }

  function toggleSelection(id: number) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) visibleIds.forEach((id) => next.delete(id));
      else visibleIds.forEach((id) => next.add(id));
      return next;
    });
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 text-sm sm:px-6">
          <div className="flex items-center gap-2 text-slate-500">
            <Link href="/menu-bmn" className="transition-colors hover:text-blue-600">Menu BMN</Link>
            <span aria-hidden="true">›</span>
            <span className="font-medium text-slate-700">Status Permintaan Unit</span>
          </div>
          {selectedIds.size > 0 ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={cancelSelection}
                aria-label="Batalkan seluruh pilihan"
                className={iconButton}
              >
                <CloseIcon />
              </button>
              <span className="text-sm font-medium text-slate-700">
                {selectedIds.size} Selected
              </span>
              <button
                type="button"
                onClick={toggleSelectMode}
                aria-label="Akhiri mode Select"
                className={iconButton}
              >
                <SelectIcon />
              </button>
              <button
                type="button"
                onClick={requestBulkDelete}
                className="flex items-center gap-1.5 rounded bg-red-500 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
              >
                <TrashIcon />
                Hapus
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setFilterDraft(filters);
                  setIsFilterOpen(true);
                }}
                aria-label="Buka filter permintaan"
                className={iconButton}
              >
                <FilterIcon />
              </button>
              <button
                type="button"
                onClick={toggleSelectMode}
                aria-label={isSelectMode ? "Akhiri mode Select" : "Aktifkan mode Select"}
                aria-pressed={isSelectMode}
                className={`${iconButton} ${isSelectMode ? "bg-slate-100 text-slate-800" : ""}`}
              >
                <SelectIcon />
              </button>
              <button
                type="button"
                aria-label="Perluas daftar permintaan"
                className={iconButton}
              >
                <ExpandIcon />
              </button>
            </div>
          )}
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(390px,42%)_minmax(0,1fr)]">
          <section className="min-h-72 overflow-y-auto border-b border-slate-200 bg-white lg:border-b-0 lg:border-r">
            <div className={`${isSelectMode ? "grid-cols-[2rem_1.15fr_1.45fr_0.75fr_1.15fr]" : "grid-cols-[1.15fr_1.45fr_0.75fr_1.15fr]"} grid items-center border-b border-slate-200 px-3 py-3 text-[11px] font-semibold text-slate-600`}>
              {isSelectMode && (
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  aria-label="Pilih semua permintaan yang tampil"
                />
              )}
              <span>Tanggal Permohonan</span>
              <span>Nama Barang</span>
              <span>Jumlah</span>
              <span>Status</span>
            </div>
            {visibleRequests.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                {requests.length === 0
                  ? "Belum ada permintaan unit."
                  : "Tidak ada permintaan yang sesuai filter."}
              </p>
            ) : (
              visibleRequests.map((request) => (
                <div
                  key={request.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (isSelectMode) toggleSelection(request.id);
                    else selectRequest(request);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      if (isSelectMode) toggleSelection(request.id);
                      else selectRequest(request);
                    }
                  }}
                  className={`${isSelectMode ? "grid-cols-[2rem_1.15fr_1.45fr_0.75fr_1.15fr]" : "grid-cols-[1.15fr_1.45fr_0.75fr_1.15fr]"} grid w-full items-center border-b border-slate-200 px-3 py-3 text-left text-[11px] ${
                    request.id === selectedId
                      ? "bg-rose-100 text-slate-700"
                      : selectedIds.has(request.id)
                        ? "bg-rose-50 text-slate-700"
                        : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {isSelectMode && (
                    <input
                      type="checkbox"
                      checked={selectedIds.has(request.id)}
                      onChange={() => toggleSelection(request.id)}
                      onClick={(event) => event.stopPropagation()}
                      aria-label={`Pilih ${request.itemName}`}
                    />
                  )}
                  <span className="truncate">{request.requestDate}</span>
                  <span className="truncate">{request.itemName}</span>
                  <span className="truncate">{request.quantity}</span>
                  <span className="truncate">{request.status}</span>
                </div>
              ))
            )}
          </section>

          <section className="min-h-0 overflow-y-auto bg-white">
            {selectedRequest && draft ? (
              <RequestDetail
                draft={draft}
                isEditing={isEditing}
                error={error}
                notice={notice}
                onChange={updateDraft}
                onEdit={() => {
                  setIsEditing(true);
                  setNotice("");
                  setError("");
                }}
                onCancel={cancelEdit}
                onClose={closeDetail}
                onDelete={requestSingleDelete}
                onPrevious={() => moveSelection(-1)}
                onNext={() => moveSelection(1)}
                onSubmit={saveEdit}
              />
            ) : (
              <div className="flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-slate-500">
                Pilih permintaan untuk melihat detail.
              </div>
            )}
          </section>
        </div>
      </div>

      {isFilterOpen && (
        <RequestFilterPanel
          filters={filterDraft}
          onChange={(field, value) =>
            setFilterDraft((current) => ({ ...current, [field]: value }))
          }
          onClose={() => setIsFilterOpen(false)}
          onApply={() => {
            setFilters(filterDraft);
            setIsFilterOpen(false);
          }}
          onReset={() => setFilterDraft(emptyFilters)}
          activeFilterCount={activeFilterCount}
        />
      )}

      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/30 px-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
            <h2 className="text-base font-semibold text-slate-800">Hapus permintaan?</h2>
            <p className="mt-2 text-sm text-slate-600">
              {deleteTargetIds.length} permintaan akan dihapus dari penyimpanan lokal.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="rounded border border-slate-300 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteRequests(new Set(deleteTargetIds))}
                className="rounded bg-red-500 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function RequestDetail({
  draft,
  isEditing,
  error,
  notice,
  onChange,
  onEdit,
  onCancel,
  onClose,
  onDelete,
  onPrevious,
  onNext,
  onSubmit,
}: {
  draft: UnitRequest;
  isEditing: boolean;
  error: string;
  notice: string;
  onChange: (field: keyof UnitRequest, value: string) => void;
  onEdit: () => void;
  onCancel: () => void;
  onClose: () => void;
  onDelete: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="min-h-full">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-slate-200 bg-white px-3 py-2">
        <h1 className="mr-auto truncate px-1 text-sm font-medium text-slate-800">{draft.applicantUnit}</h1>
        <button type="button" onClick={onDelete} aria-label="Hapus permintaan" className={`${iconButton} text-red-500 hover:bg-red-50`}>
          <TrashIcon />
        </button>
        {isEditing ? (
          <>
            <button type="button" onClick={onCancel} className="rounded border border-red-400 px-2.5 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50">
              Cancel
            </button>
            <button type="submit" className="rounded bg-red-500 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-600">
              Save
            </button>
          </>
        ) : (
          <button type="button" onClick={onEdit} className="rounded bg-red-500 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-600">
            Edit
          </button>
        )}
        <button type="button" onClick={onPrevious} aria-label="Permintaan sebelumnya" className={iconButton}>
          <ArrowIcon direction="left" />
        </button>
        <button type="button" onClick={onNext} aria-label="Permintaan berikutnya" className={iconButton}>
          <ArrowIcon direction="right" />
        </button>
        <button type="button" aria-label="Perluas detail permintaan" className={iconButton}>
          <ExpandIcon />
        </button>
        <button type="button" onClick={onClose} aria-label="Tutup detail permintaan" className={`${iconButton} text-slate-500`}>
          <CloseIcon />
        </button>
      </header>

      <div className="space-y-5 px-6 py-7 sm:px-10 lg:px-12">
        {error && <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        {notice && <p role="status" className="rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</p>}
        {isEditing ? (
          <>
            <DetailInput label="Unit Pemohon" value={draft.applicantUnit} onChange={(value) => onChange("applicantUnit", value)} />
            <DetailInput label="Tanggal Permohonan" value={draft.requestDate} onChange={(value) => onChange("requestDate", value)} />
            <DetailInput label="Nomor Permohonan" value={draft.requestNumber} onChange={(value) => onChange("requestNumber", value)} />
            <DetailInput label="Nama Barang" value={draft.itemName} onChange={(value) => onChange("itemName", value)} />
            <DetailInput label="Jumlah" value={draft.quantity} onChange={(value) => onChange("quantity", value)} />
            <DetailInput label="Keterangan" value={draft.description} onChange={(value) => onChange("description", value)} />
            <DetailInput label="Status" value={draft.status} onChange={(value) => onChange("status", value)} />
          </>
        ) : (
          <>
            <DetailRow label="Unit Pemohon" value={draft.applicantUnit} />
            <DetailRow label="Tanggal Permohonan" value={draft.requestDate} />
            <DetailRow label="Nomor Permohonan" value={draft.requestNumber} />
            <DetailRow label="Nama Barang" value={draft.itemName} />
            <DetailRow label="Jumlah" value={draft.quantity} />
            <DetailRow label="Keterangan" value={draft.description} />
            <DetailRow label="Status" value={draft.status} status />
          </>
        )}
      </div>
    </form>
  );
}

function DetailRow({ label, value, status = false }: { label: string; value: string; status?: boolean }) {
  return (
    <div className="grid grid-cols-[10rem_minmax(0,1fr)] gap-5 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className={status && value === "Sudah Direalisasikan" ? "font-semibold text-green-600" : "text-slate-700"}>
        {value || "-"}
      </span>
    </div>
  );
}

function DetailInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid grid-cols-[10rem_minmax(0,1fr)] items-center gap-5 text-sm">
      <span className="text-slate-500">{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} className={inputClass} />
    </label>
  );
}

function RequestFilterPanel({
  filters,
  onChange,
  onClose,
  onApply,
  onReset,
  activeFilterCount,
}: {
  filters: RequestFilters;
  onChange: (field: keyof RequestFilters, value: string) => void;
  onClose: () => void;
  onApply: () => void;
  onReset: () => void;
  activeFilterCount: number;
}) {
  return (
    <div className="fixed inset-0 z-20 bg-slate-900/20" onClick={onClose}>
      <aside className="absolute right-0 top-0 h-full w-full max-w-sm overflow-y-auto bg-white p-5 shadow-xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h2 className="text-base font-semibold text-slate-800">Filter Permintaan</h2>
          <button type="button" onClick={onClose} aria-label="Tutup filter" className={iconButton}><CloseIcon /></button>
        </div>
        <div className="space-y-4 py-5">
          <FilterInput label="Tanggal Permohonan" value={filters.requestDate} onChange={(value) => onChange("requestDate", value)} />
          <FilterInput label="Unit Pemohon" value={filters.applicantUnit} onChange={(value) => onChange("applicantUnit", value)} />
          <FilterInput label="Nomor Permohonan" value={filters.requestNumber} onChange={(value) => onChange("requestNumber", value)} />
          <FilterInput label="Nama Barang" value={filters.itemName} onChange={(value) => onChange("itemName", value)} />
          <FilterInput label="Jumlah" value={filters.quantity} onChange={(value) => onChange("quantity", value)} />
          <FilterInput label="Status" value={filters.status} onChange={(value) => onChange("status", value)} />
        </div>
        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <button type="button" onClick={onReset} className="text-xs text-slate-500 hover:text-slate-800">Reset</button>
          <button type="button" onClick={onApply} className="rounded bg-red-500 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600">
            Terapkan{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
        </div>
      </aside>
    </div>
  );
}

function FilterInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-xs text-slate-600">
      <span className="mb-1.5 block">{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} className={inputClass} />
    </label>
  );
}

function createRequest(id: number, itemName: string): UnitRequest {
  return {
    id,
    applicantUnit: "-",
    requestDate: "9 Maret 2025",
    requestNumber: "-",
    itemName,
    quantity: "-",
    description: "-",
    status: "-",
  };
}

function matchesFilters(request: UnitRequest, filters: RequestFilters) {
  return Object.entries(filters).every(([field, value]) => {
    if (!value) return true;
    const fieldValue = request[field as keyof UnitRequest];
    return String(fieldValue).toLowerCase().includes(value.toLowerCase());
  });
}

function isUnitRequestArray(value: unknown): value is UnitRequest[] {
  return (
    Array.isArray(value) &&
    value.every(
      (request) =>
        request &&
        typeof request === "object" &&
        typeof (request as UnitRequest).id === "number" &&
        typeof (request as UnitRequest).itemName === "string",
    )
  );
}

const inputClass = "h-9 w-full rounded border border-slate-300 bg-white px-2 text-sm text-slate-700 outline-none focus:border-red-400 focus:ring-1 focus:ring-red-200";
const iconButton = "rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800";

function FilterIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" /></svg>;
}

function SelectIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 12l2.5 2.5L16 9" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function TrashIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 7h14M10 11v6M14 11v6M8 7l1-3h6l1 3M7 7l1 14h8l1-14" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function ExpandIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M8 4H4v4M16 4h4v4M4 16v4h4M20 16v4h-4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function CloseIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /></svg>;
}
