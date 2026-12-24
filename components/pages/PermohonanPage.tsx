"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

type Tab = "mine" | "employees";

type MyRequest = {
  id: string;
  date: string;
  reason: string;
  status: string;
  fullName: string;
  nip: string;
  unit: string;
  exitTime: string;
  returnTime: string;
  duration: string;
  validator: string;
  validatedAt: string;
  note: string;
};

type EmployeeRequest = {
  id: string;
  date: string;
  fullName: string;
  nip: string;
  unit: string;
  exitTime: string;
  returnTime: string;
  duration: string;
  reason: string;
  validator: string;
  validatedAt: string;
  note: string;
  returnTimeFiller: string;
  returnTimeTimestamp: string;
  returnTimeLocation: string;
  status: string;
};

type EmployeeForm = {
  date: string;
  fullName: string;
  nip: string;
  unit: string;
  exitTime: string;
  reason: string;
};

type EmployeeFilterField =
  | "fullName"
  | "nip"
  | "unit"
  | "date"
  | "exitTime"
  | "returnTime"
  | "duration"
  | "reason"
  | "validator"
  | "validatedAt"
  | "note"
  | "returnTimeFiller"
  | "returnTimeTimestamp"
  | "returnTimeLocation";

type EmployeeFilters = Record<EmployeeFilterField, string>;

const filterFields: Array<{ key: EmployeeFilterField; label: string }> = [
  { key: "fullName", label: "Nama Lengkap" },
  { key: "nip", label: "NIP/NIK" },
  { key: "unit", label: "Nama Unit" },
  { key: "date", label: "Tanggal Izin" },
  { key: "exitTime", label: "Jam Keluar" },
  { key: "returnTime", label: "Jam Kembali" },
  { key: "duration", label: "Durasi Izin" },
  { key: "reason", label: "Alasan Izin" },
  { key: "validator", label: "Validator Izin" },
  { key: "validatedAt", label: "Waktu Validasi" },
  { key: "note", label: "Keterangan" },
  { key: "returnTimeFiller", label: "Nama Pengisi Jam Kembali" },
  { key: "returnTimeTimestamp", label: "Timestamp Pengisian Jam Kembali" },
  { key: "returnTimeLocation", label: "Lokasi Pengisi Jam Kembali" },
];

const emptyEmployeeFilters = (): EmployeeFilters => ({
  fullName: "",
  nip: "",
  unit: "",
  date: "",
  exitTime: "",
  returnTime: "",
  duration: "",
  reason: "",
  validator: "",
  validatedAt: "",
  note: "",
  returnTimeFiller: "",
  returnTimeTimestamp: "",
  returnTimeLocation: "",
});

const initialMyRequests: MyRequest[] = [
  createMyRequest("14 Oktober 2026", "Ke pertokoan"),
  createMyRequest("30 September 2026", "Izin ke toko"),
  createMyRequest("29 September 2026", "Ke PDAM"),
  createMyRequest("28 September 2026", "Ke toko"),
  createMyRequest("15 September 2026", "Beli barang"),
];

const initialEmployeeForm: EmployeeForm = {
  date: "",
  fullName: "",
  nip: "",
  unit: "",
  exitTime: "",
  reason: "",
};

const initialEmployeeRequests: EmployeeRequest[] = [
  createEmployeeRequest("reference-employee-1", "Andi Nahla A Ansar"),
  createEmployeeRequest("reference-employee-2", "Aritonang Massulekka"),
  createEmployeeRequest("reference-employee-3", "sulastri muhtar s"),
  createEmployeeRequest("reference-employee-4", "Muhlis", {
    date: "10 November 2026",
    nip: "6403102512830001",
    unit: "Administrasi",
    exitTime: "13.56.51",
    reason: "pergi beli konsumsi",
    validator: "Automatic System Validation",
    validatedAt: "14.27.18",
    note: "Permohonan Disetujui",
  }),
  createEmployeeRequest("reference-employee-5", "Makmunsyah"),
  createEmployeeRequest("reference-employee-6", "Nurul Fahria"),
  createEmployeeRequest("reference-employee-7", "Taufik Djuru"),
];
const employeeRequestsStorageKey = "oss-permohonan-employee-requests";

function createEmployeeRequest(id: string, fullName: string, values: Partial<EmployeeRequest> = {}): EmployeeRequest {
  return {
    id,
    date: "",
    fullName,
    nip: "",
    unit: "",
    exitTime: "",
    returnTime: "",
    duration: "",
    reason: "",
    validator: "",
    validatedAt: "",
    note: "",
    returnTimeFiller: "",
    returnTimeTimestamp: "",
    returnTimeLocation: "",
    status: "Permohonan Disetujui",
    ...values,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEmployeeRequestArray(value: unknown): value is EmployeeRequest[] {
  const fields: Array<keyof EmployeeRequest> = [
    "id",
    "date",
    "fullName",
    "nip",
    "unit",
    "exitTime",
    "returnTime",
    "duration",
    "reason",
    "validator",
    "validatedAt",
    "note",
    "returnTimeFiller",
    "returnTimeTimestamp",
    "returnTimeLocation",
    "status",
  ];

  return Array.isArray(value) && value.every((item) =>
    isRecord(item) && fields.every((field) => typeof item[field] === "string"),
  );
}

function mergeEmployeeRequests(
  initial: EmployeeRequest[],
  stored: EmployeeRequest[],
): EmployeeRequest[] {
  const storedById = new Map(stored.map((request) => [request.id, request]));
  const initialIds = new Set(initial.map((request) => request.id));

  return [
    ...initial.map((request) => ({ ...request, ...storedById.get(request.id) })),
    ...Array.from(storedById.values()).filter((request) => !initialIds.has(request.id)),
  ];
}

function createMyRequest(date: string, reason: string): MyRequest {
  return {
    id: `${date}-${reason}`,
    date,
    reason,
    status: "Permohonan Disetujui",
    fullName: "",
    nip: "",
    unit: "",
    exitTime: "",
    returnTime: "",
    duration: "",
    validator: "",
    validatedAt: "",
    note: "",
  };
}

export default function PermohonanPage() {
  const [tab, setTab] = useState<Tab>("mine");
  const [myRequests] = useState(initialMyRequests);
  const [employeeRequests, setEmployeeRequests] = useState<EmployeeRequest[]>(initialEmployeeRequests);
  const [employeeRequestsLoaded, setEmployeeRequestsLoaded] = useState(false);
  const [employeeStorageError, setEmployeeStorageError] = useState("");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(initialMyRequests[0]?.id ?? null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(initialEmployeeRequests[0]?.id ?? null);
  const [selectedEmployeeDetailId, setSelectedEmployeeDetailId] = useState<string | null>(null);
  const [isEmployeeSelectionMode, setIsEmployeeSelectionMode] = useState(false);
  const [checkedEmployeeIds, setCheckedEmployeeIds] = useState<string[]>([]);
  const [activeEmployeeFilters, setActiveEmployeeFilters] = useState<EmployeeFilters>(emptyEmployeeFilters());
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<EmployeeForm>({ ...initialEmployeeForm });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(employeeRequestsStorageKey);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!isEmployeeRequestArray(parsed)) {
            throw new Error("Stored employee requests have an invalid format.");
          }
          setEmployeeRequests(mergeEmployeeRequests(initialEmployeeRequests, parsed));
        }
        setEmployeeRequestsLoaded(true);
      } catch {
        setEmployeeStorageError("Data permohonan pegawai lokal tidak dapat dimuat. Perubahan dinonaktifkan agar data tersimpan tidak tertimpa.");
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return myRequests;
    return myRequests.filter((request) => `${request.date} ${request.reason}`.toLowerCase().includes(query));
  }, [myRequests, search]);

  const selectedRequest = selectedRequestId ? filteredRequests.find((request) => request.id === selectedRequestId) ?? null : null;
  const filteredEmployeeRequests = useMemo(() => employeeRequests.filter((request) =>
    filterFields.every(({ key }) => {
      const filterValue = activeEmployeeFilters[key].trim().toLowerCase();
      return !filterValue || request[key].toLowerCase().includes(filterValue);
    }),
  ), [activeEmployeeFilters, employeeRequests]);

  function changeTab(nextTab: Tab) {
    setTab(nextTab);
    setSearch("");
    setIsFormOpen(false);
    setSelectedEmployeeDetailId(null);
    setIsFilterOpen(false);
    setIsEmployeeSelectionMode(false);
    setCheckedEmployeeIds([]);
  }

  function toggleEmployeeSelectionMode() {
    if (!employeeRequestsLoaded) return;
    if (isEmployeeSelectionMode) setCheckedEmployeeIds([]);
    setIsEmployeeSelectionMode((current) => !current);
  }

  function persistEmployeeRequests(nextRequests: EmployeeRequest[]) {
    if (!employeeRequestsLoaded) return false;
    try {
      window.localStorage.setItem(employeeRequestsStorageKey, JSON.stringify(nextRequests));
      setEmployeeRequests(nextRequests);
      setEmployeeStorageError("");
      return true;
    } catch {
      setEmployeeStorageError("Perubahan permohonan pegawai tidak dapat disimpan di penyimpanan lokal.");
      return false;
    }
  }

  function markSelectedEmployeesReturned() {
    if (!employeeRequestsLoaded || checkedEmployeeIds.length === 0) return;

    const confirmed = window.confirm(
      `Tandai ${checkedEmployeeIds.length} permohonan pegawai sebagai Telah Kembali?`,
    );
    if (!confirmed) return;

    const selectedIds = new Set(checkedEmployeeIds);
    const updatedRequests = employeeRequests.map((request) =>
      selectedIds.has(request.id) ? { ...request, status: "Telah Kembali" } : request,
    );
    if (persistEmployeeRequests(updatedRequests)) setCheckedEmployeeIds([]);
  }

  function openEmployeeForm() {
    setForm({ ...initialEmployeeForm });
    setFormError("");
    setIsFormOpen(true);
  }

  function closeEmployeeForm() {
    setFormError("");
    setIsFormOpen(false);
  }

  function updateForm(field: keyof EmployeeForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
  }

  function saveEmployeeRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!employeeRequestsLoaded) {
      setFormError("Penyimpanan data permohonan belum tersedia.");
      return;
    }
    if (!form.reason.trim()) {
      setFormError("Alasan Izin wajib diisi.");
      return;
    }

    const request = createEmployeeRequest(`employee-${globalThis.crypto.randomUUID()}`, form.fullName, {
      date: form.date,
      nip: form.nip,
      unit: form.unit,
      exitTime: form.exitTime,
      reason: form.reason,
    });
    if (!persistEmployeeRequests([...employeeRequests, request])) {
      setFormError("Permohonan tidak dapat disimpan di penyimpanan lokal.");
      return;
    }
    setSelectedEmployeeId(request.id);
    setSelectedEmployeeDetailId(request.id);
    closeEmployeeForm();
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
              <span>Other Menus</span>
              <span aria-hidden="true">›</span>
              <span className="truncate font-medium text-slate-700">Permohonan</span>
            </div>
            {tab === "employees" && <button type="button" onClick={openEmployeeForm} disabled={!employeeRequestsLoaded} className={addButton}>+ Add</button>}
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto">
            <TabButton active={tab === "mine"} onClick={() => changeTab("mine")}>Permohonan Izin Saya</TabButton>
            <TabButton active={tab === "employees"} onClick={() => changeTab("employees")}>Permohonan Izin Pegawai</TabButton>
          </div>
          {tab === "employees" && employeeStorageError && <p role="alert" className="mt-3 text-sm text-red-600">{employeeStorageError}</p>}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {tab === "mine" ? (
            <MyRequestsPanel
              requests={filteredRequests}
              search={search}
              selected={selectedRequest}
              onSearch={setSearch}
              onSelect={setSelectedRequestId}
              onClose={() => setSelectedRequestId(null)}
            />
          ) : (
            <EmployeeRequestsPanel
              requests={filteredEmployeeRequests}
              selectedId={selectedEmployeeId}
              detailId={selectedEmployeeDetailId}
              isSelectionMode={isEmployeeSelectionMode}
              checkedIds={checkedEmployeeIds}
              onSelect={setSelectedEmployeeId}
              onToggleSelectionMode={toggleEmployeeSelectionMode}
              onToggleChecked={(id) => setCheckedEmployeeIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])}
              onToggleAll={(ids) => setCheckedEmployeeIds((current) => ids.every((id) => current.includes(id)) ? current.filter((id) => !ids.includes(id)) : Array.from(new Set([...current, ...ids])))}
              onMarkReturned={markSelectedEmployeesReturned}
              actionsDisabled={!employeeRequestsLoaded}
              onOpenDetail={setSelectedEmployeeDetailId}
              onBack={() => setSelectedEmployeeDetailId(null)}
              onOpenFilter={() => setIsFilterOpen(true)}
            />
          )}
        </div>
      </div>

      {isFormOpen && (
        <EmployeeDrawer
          form={form}
          error={formError}
          onChange={updateForm}
          onClose={closeEmployeeForm}
          onSubmit={saveEmployeeRequest}
        />
      )}
      {isFilterOpen && (
        <EmployeeFilterPanel
          filters={activeEmployeeFilters}
          onClose={() => setIsFilterOpen(false)}
          onApply={(filters) => {
            setActiveEmployeeFilters(filters);
            setSelectedEmployeeDetailId(null);
            setIsFilterOpen(false);
          }}
        />
      )}
    </section>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" onClick={onClick} className={`whitespace-nowrap rounded-md border px-3 py-2 text-xs font-medium ${active ? "border-red-500 bg-red-500 text-white" : "border-slate-300 bg-white text-slate-600 hover:border-red-300"}`}>{children}</button>;
}

function MyRequestsPanel({
  requests,
  search,
  selected,
  onSearch,
  onSelect,
  onClose,
}: {
  requests: MyRequest[];
  search: string;
  selected: MyRequest | null;
  onSearch: (value: string) => void;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="grid min-h-[32rem] gap-4 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.4fr)]">
      <section className="flex min-h-0 flex-col overflow-hidden rounded-sm border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-4">
          <h1 className="text-base font-medium text-slate-800">Permohonan Izin Saya</h1>
          <label className="mt-3 block">
            <span className="sr-only">Search Permohonan Izin Saya</span>
            <input type="search" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search Permohonan Izin Saya" className={inputStyle} />
          </label>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {requests.length > 0 ? requests.map((request) => (
            <button type="button" key={request.id} onClick={() => onSelect(request.id)} className={`block w-full border-b border-slate-100 px-4 py-3 text-left ${selected?.id === request.id ? "bg-red-50" : "hover:bg-slate-50"}`}>
              <p className="text-xs text-slate-500">{request.date}</p>
              <p className="mt-1 truncate text-sm text-slate-800">{request.reason}</p>
              <p className="mt-2 text-xs font-medium text-emerald-600">{request.status}</p>
            </button>
          )) : <p className="p-4 text-sm text-slate-500">Permohonan tidak ditemukan.</p>}
        </div>
      </section>
      <MyRequestDetail request={selected} onClose={onClose} />
    </div>
  );
}

function MyRequestDetail({ request, onClose }: { request: MyRequest | null; onClose: () => void }) {
  return (
    <section className="min-h-0 overflow-hidden rounded-sm border border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
        <button type="button" onClick={() => request && sendWhatsApp(request)} disabled={!request} className={actionButton}>Kirim WA</button>
        <button type="button" aria-label="Aksi permohonan" disabled className={iconButton}><EditIcon /></button>
        <button type="button" aria-label="Perbesar detail" disabled className={iconButton}><ExpandIcon /></button>
        <button type="button" aria-label="Tutup detail" onClick={onClose} disabled={!request} className={iconButton}><CloseIcon /></button>
      </div>
      {request ? (
        <div className="min-h-0 overflow-y-auto p-4">
          <h2 className="mb-4 text-base font-medium text-slate-800">{request.reason}</h2>
          <p className="mb-4 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">{request.status}</p>
          <DetailValue label="Nama Lengkap" value={request.fullName} />
          <DetailValue label="NIP/NIK" value={request.nip} />
          <DetailValue label="Nama Unit" value={request.unit} />
          <DetailValue label="Tanggal Izin" value={request.date} />
          <DetailValue label="Jam Keluar" value={request.exitTime} />
          <DetailValue label="Jam Kembali" value={request.returnTime} />
          <DetailValue label="Durasi Izin" value={request.duration} />
          <DetailValue label="Alasan Izin" value={request.reason} />
          <DetailValue label="Validator Izin" value={request.validator} />
          <DetailValue label="Waktu Validasi" value={request.validatedAt} />
          <DetailValue label="Keterangan" value={request.note} />
        </div>
      ) : <p className="p-4 text-sm text-slate-500">Pilih permohonan untuk melihat detail.</p>}
    </section>
  );
}

function EmployeeRequestsPanel({
  requests,
  selectedId,
  detailId,
  isSelectionMode,
  checkedIds,
  onSelect,
  onToggleSelectionMode,
  onToggleChecked,
  onToggleAll,
  onMarkReturned,
  actionsDisabled,
  onOpenDetail,
  onBack,
  onOpenFilter,
}: {
  requests: EmployeeRequest[];
  selectedId: string | null;
  detailId: string | null;
  isSelectionMode: boolean;
  checkedIds: string[];
  onSelect: (id: string) => void;
  onToggleSelectionMode: () => void;
  onToggleChecked: (id: string) => void;
  onToggleAll: (ids: string[]) => void;
  onMarkReturned: () => void;
  actionsDisabled: boolean;
  onOpenDetail: (id: string) => void;
  onBack: () => void;
  onOpenFilter: () => void;
}) {
  const detailRequest = detailId ? requests.find((request) => request.id === detailId) ?? null : null;

  return (
    <div className="grid min-h-[32rem] gap-4 lg:grid-cols-[minmax(22rem,1fr)_minmax(18rem,0.9fr)]">
      <section className="min-h-0 overflow-hidden rounded-sm border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
          <h1 className="text-base font-medium text-slate-800">Tabel Izin Keluar Pegawai</h1>
          <div className="flex items-center gap-2 text-slate-400">
            <button type="button" aria-label="Filter" onClick={onOpenFilter} className={iconButton}><FilterIcon /></button>
            <button type="button" aria-label="Mode pilih data" aria-pressed={isSelectionMode} onClick={onToggleSelectionMode} disabled={actionsDisabled} className={`${iconButton} ${isSelectionMode ? "bg-red-50 text-red-600" : ""}`}><CheckboxIcon /></button>
            {checkedIds.length > 0 && <button type="button" onClick={onMarkReturned} disabled={actionsDisabled} className={actionButton}>Telah Kembali</button>}
            <button type="button" aria-label="Toolbar" disabled className={iconButton}><MoreIcon /></button>
          </div>
        </div>
        <div className="grid grid-cols-[1.5rem_minmax(0,1.2fr)_minmax(7rem,0.8fr)_minmax(7rem,0.8fr)_minmax(7rem,0.8fr)] gap-3 border-b border-slate-200 px-4 py-3 text-xs font-medium text-slate-500">
          <span>{isSelectionMode && <input type="checkbox" aria-label="Pilih semua pegawai" disabled={actionsDisabled} checked={requests.length > 0 && requests.every((request) => checkedIds.includes(request.id))} onChange={() => onToggleAll(requests.map((request) => request.id))} />}</span>
          <span>Nama Lengkap</span><span>NIP/NIK</span><span>Nama Unit</span><span>Status</span>
        </div>
        <div className="max-h-[28rem] overflow-y-auto">
          {requests.length > 0 ? requests.map((request) => (
            <div role="button" tabIndex={0} key={request.id} onClick={() => onSelect(request.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") onSelect(request.id); }} className={`grid w-full cursor-pointer grid-cols-[1.5rem_minmax(0,1.2fr)_minmax(7rem,0.8fr)_minmax(7rem,0.8fr)_minmax(7rem,0.8fr)] gap-3 border-b border-slate-100 px-4 py-3 text-left text-sm text-slate-700 ${selectedId === request.id ? "bg-red-50 ring-inset ring-1 ring-red-200" : "hover:bg-slate-50"}`}>
              <span>{isSelectionMode && <input type="checkbox" aria-label={`Pilih ${request.fullName}`} disabled={actionsDisabled} checked={checkedIds.includes(request.id)} onClick={(event) => event.stopPropagation()} onChange={() => onToggleChecked(request.id)} />}</span>
              <span className="truncate">{request.fullName || "—"}</span><span className="truncate">{request.nip || "—"}</span><span className="truncate">{request.unit || "—"}</span><span className={`truncate text-xs font-medium ${request.status === "Telah Kembali" ? "text-emerald-700" : "text-blue-700"}`}>{request.status}</span>
            </div>
          )) : <p className="p-6 text-sm text-slate-500">Belum ada data pegawai.</p>}
        </div>
      </section>
      {detailRequest ? (
        <EmployeeRequestDetail request={detailRequest} onBack={onBack} onOpenFilter={onOpenFilter} />
      ) : (
        <section className="min-h-0 overflow-hidden rounded-sm border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
            <h2 className="text-base font-medium text-slate-800">Permohonan Izin Keluar Administrasi</h2>
            <button type="button" aria-label="Filter permohonan administrasi" onClick={onOpenFilter} className={iconButton}><FilterIcon /></button>
          </div>
          <div className="max-h-[28rem] overflow-y-auto">
            {requests.length > 0 ? requests.map((request) => (
              <button type="button" key={request.id} onClick={() => { onSelect(request.id); onOpenDetail(request.id); }} className={`flex w-full items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 text-left ${selectedId === request.id ? "bg-red-50" : "hover:bg-slate-50"}`}>
                <div className="min-w-0"><p className="truncate text-sm text-slate-800">{request.fullName || "—"}</p><p className="mt-1 text-xs text-slate-500">{request.date || "—"}</p><p className="mt-2 text-xs font-medium text-emerald-600">{request.status}</p></div>
                <span className="text-slate-400"><PinIcon /></span>
              </button>
            )) : <p className="p-6 text-sm text-slate-500">Tidak ada permohonan yang sesuai filter.</p>}
          </div>
        </section>
      )}
    </div>
  );
}

function EmployeeRequestDetail({ request, onBack, onOpenFilter }: {
  request: EmployeeRequest;
  onBack: () => void;
  onOpenFilter: () => void;
}) {
  return (
    <section className="min-h-0 overflow-hidden rounded-sm border border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
        <button type="button" onClick={onBack} className={iconButton} aria-label="Kembali ke daftar"><BackIcon /></button>
        <div className="min-w-0 flex-1 text-xs text-slate-500"><span>Permohonan Izin Pegawai</span><span aria-hidden="true"> › </span><span className="font-medium text-slate-700">{request.fullName || "—"}</span></div>
        <button type="button" onClick={() => sendWhatsApp(request)} className={actionButton}>Kirim WA</button>
        <button type="button" aria-label="Aksi permohonan" disabled className={iconButton}><EditIcon /></button>
        <button type="button" aria-label="Perbesar detail" disabled className={iconButton}><ExpandIcon /></button>
        <button type="button" onClick={onBack} aria-label="Tutup detail" className={iconButton}><CloseIcon /></button>
        <button type="button" onClick={onOpenFilter} aria-label="Filter permohonan" className={iconButton}><FilterIcon /></button>
      </div>
      <div className="min-h-0 overflow-y-auto p-4">
        <h2 className="mb-4 text-base font-medium text-slate-800">{request.fullName || "Permohonan Izin"}</h2>
        <DetailValue label="Nama Lengkap" value={request.fullName} />
        <DetailValue label="NIP/NIK" value={request.nip} />
        <DetailValue label="Nama Unit" value={request.unit} />
        <DetailValue label="Tanggal Izin" value={request.date} />
        <DetailValue label="Jam Keluar" value={request.exitTime} />
        <DetailValue label="Alasan Izin" value={request.reason} />
        <DetailValue label="Validator Izin" value={request.validator} />
        <DetailValue label="Waktu Validasi" value={request.validatedAt} />
        <DetailValue label="Status" value={request.status} />
        <DetailValue label="Keterangan" value={request.note} />
      </div>
    </section>
  );
}

function EmployeeFilterPanel({
  filters,
  onClose,
  onApply,
}: {
  filters: EmployeeFilters;
  onClose: () => void;
  onApply: (filters: EmployeeFilters) => void;
}) {
  const [draft, setDraft] = useState<EmployeeFilters>({ ...filters });
  const [selectedField, setSelectedField] = useState<EmployeeFilterField | null>(null);
  const activeField = filterFields.find((field) => field.key === selectedField);

  function updateFilter(value: string) {
    if (!selectedField) return;
    setDraft((current) => ({ ...current, [selectedField]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          {selectedField ? <button type="button" onClick={() => setSelectedField(null)} aria-label="Kembali ke daftar filter" className={iconButton}><BackIcon /></button> : <button type="button" onClick={onClose} aria-label="Tutup filter" className={iconButton}><CloseIcon /></button>}
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">{activeField?.label ?? "Filter"}</h1>
          <button type="button" onClick={() => onApply(emptyEmployeeFilters())} className={cancelButton}>Reset</button>
          <button type="button" onClick={() => onApply(draft)} className={saveButton}>Apply</button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {activeField ? (
            <label className={fieldLabel}>
              {activeField.label}
              <input autoFocus type={activeField.key === "date" ? "date" : activeField.key.includes("Time") || activeField.key === "exitTime" ? "time" : "text"} value={draft[activeField.key]} onChange={(event) => updateFilter(event.target.value)} placeholder={`Filter ${activeField.label}`} className={inputStyle} />
            </label>
          ) : (
            <div className="divide-y divide-slate-100">
              {filterFields.map((field) => (
                <button type="button" key={field.key} onClick={() => setSelectedField(field.key)} className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm text-slate-700">
                  <span>{field.label}</span>
                  <span className="flex items-center gap-2 text-xs text-slate-400">{draft[field.key] && "Aktif"}<ArrowIcon /></span>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function EmployeeDrawer({ form, error, onChange, onClose, onSubmit }: {
  form: EmployeeForm;
  error: string;
  onChange: (field: keyof EmployeeForm, value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          <button type="button" aria-label="Tutup form" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">Form Izin Pegawai</h1>
          <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
          <button type="submit" form="employee-permission-form" className={saveButton}>Save</button>
        </div>
        <form id="employee-permission-form" onSubmit={onSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10" noValidate>
          <label className={fieldLabel}>Tanggal Izin<input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
          <label className={fieldLabel}>Nama Lengkap<input type="text" value={form.fullName} onChange={(event) => onChange("fullName", event.target.value)} className={inputStyle} /></label>
          <label className={fieldLabel}>NIP/NIK<input type="text" value={form.nip} onChange={(event) => onChange("nip", event.target.value)} className={inputStyle} /></label>
          <label className={fieldLabel}>Nama Unit<input type="text" value={form.unit} onChange={(event) => onChange("unit", event.target.value)} className={inputStyle} /></label>
          <label className={fieldLabel}>Jam Keluar<input type="time" value={form.exitTime} onChange={(event) => onChange("exitTime", event.target.value)} className={inputStyle} /></label>
          <label className={fieldLabel}>Alasan Izin*<input required type="text" value={form.reason} onChange={(event) => onChange("reason", event.target.value)} className={inputStyle} aria-invalid={Boolean(error)} /></label>
          {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
        </form>
      </aside>
    </div>
  );
}

function sendWhatsApp(request: { reason: string; fullName: string }) {
  const applicant = request.fullName.trim();
  window.alert(`${applicant ? `Nomor WhatsApp untuk ${applicant}` : "Nomor WhatsApp pemohon"} tidak tersedia pada data permohonan. WhatsApp tidak dibuka.`);
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-3 border-b border-slate-100 py-2 text-xs"><span className="text-slate-500">{label}</span><span className="break-words text-slate-800">{value || "—"}</span></div>;
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const actionButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const iconButton = "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
function BackIcon() { return <Icon><path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function ArrowIcon() { return <Icon><path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function EditIcon() { return <Icon><path d="m4 16.5-.8 3.3 3.3-.8L17.7 7.8a2.1 2.1 0 0 0-3-3L3.5 16.5ZM13.5 6.5l4 4" /></Icon>; }
function ExpandIcon() { return <Icon><path d="M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4M4 4l6 6M20 4l-6 6M4 20l6-6M20 20l-6-6" /></Icon>; }
function FilterIcon() { return <Icon><path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" /></Icon>; }
function CheckboxIcon() { return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></Icon>; }
function MoreIcon() { return <Icon><circle cx="6" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="18" cy="12" r="1" fill="currentColor" /></Icon>; }
function PinIcon() { return <Icon><path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></Icon>; }
