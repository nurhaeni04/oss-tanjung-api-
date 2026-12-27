"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import {
  RecordSelectionCheckbox,
  SelectionModeButton,
  useSelectionMode,
} from "@/components/pages/avsec/SelectionControls";

type ActionStatus = "Sudah Diambil Tindakan" | "Belum Diambil Tindakan";

type IncidentItem = {
  id: number;
  date: string;
  day: string;
  time: string;
  reporter: string;
  place: string;
  description: string;
  consequence: string;
  documentation: string | null;
  documentation2: string | null;
  status: ActionStatus;
  actionTaken: string;
};

type IncidentForm = Omit<IncidentItem, "id" | "actionTaken">;

const demoDocumentation =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%23cbd5e1'/%3E%3Crect y='230' width='640' height='130' fill='%2394a3b8'/%3E%3Cpath d='M0 235 120 160l100 56 105-86 315 120v110H0Z' fill='%2364758b'/%3E%3Crect x='90' y='100' width='16' height='180' fill='%23334155'/%3E%3Crect x='270' y='100' width='16' height='180' fill='%23334155'/%3E%3Cpath d='M98 112h180M98 152h180M98 192h180' stroke='%23334155' stroke-width='8'/%3E%3C/svg%3E";

const demoItems: IncidentItem[] = [
  {
    id: 7101,
    date: "2026-09-30",
    day: "Rabu",
    time: "17:43",
    reporter: "Iqbal Rifani",
    place: "Pagar Batas Lahan Ujung Perumahan (Batas Aspal)",
    description:
      "Ditemukan kerusakan pada pagar batas lahan di ujung perumahan pada saat dilakukan pemeriksaan area.",
    consequence:
      "Kerusakan pada pondasi tiang pagar dan 3 daun pagar dalam kondisi bengkok atau rusak.",
    documentation: demoDocumentation,
    documentation2: null,
    status: "Sudah Diambil Tindakan",
    actionTaken: "Dilaporkan Kepada Unit Bangland",
  },
  {
    id: 7102,
    date: "2026-09-28",
    day: "Senin",
    time: "09:15",
    reporter: "Iqbal Rifani",
    place: "Area pagar sisi timur",
    description: "Pemeriksaan area menemukan bagian pagar yang perlu ditindaklanjuti.",
    consequence: "",
    documentation: demoDocumentation,
    documentation2: null,
    status: "Sudah Diambil Tindakan",
    actionTaken: "Dilaporkan kepada unit terkait",
  },
];

const emptyForm: IncidentForm = {
  date: "",
  day: "",
  time: "",
  reporter: "",
  place: "",
  description: "",
  consequence: "",
  documentation: null,
  documentation2: null,
  status: "Belum Diambil Tindakan",
};

const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jum’at", "Sabtu", "Minggu"];
const statuses: ActionStatus[] = ["Sudah Diambil Tindakan", "Belum Diambil Tindakan"];

export default function LaporanKejadianPage() {
  const [items, setItems] = useState<IncidentItem[]>(demoItems);
  const selection = useSelectionMode<number>();
  const [selectedId, setSelectedId] = useState<number | null>(demoItems[0]?.id ?? null);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<IncidentForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedItem = items.find((item) => item.id === selectedId) ?? null;
  const selectedIndex = selectedId === null ? -1 : items.findIndex((item) => item.id === selectedId);

  function openAddForm() {
    setForm({ ...emptyForm });
    setFormError(null);
    setFormMode("add");
  }

  function openEditForm(item = selectedItem) {
    if (!item) return;
    setForm(toForm(item));
    setFormError(null);
    setFormMode("edit");
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !form.date ||
      !form.day ||
      !form.time ||
      !form.reporter ||
      !form.description ||
      !form.documentation ||
      !form.status
    ) {
      setFormError(
        "Lengkapi Tanggal, Hari, Waktu, Nama Pelapor, Uraian, Dokumentasi pertama, dan Keterangan.",
      );
      return;
    }

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) =>
        current.map((item) =>
          item.id === selectedId ? { ...item, ...form } : item,
        ),
      );
    } else {
      const newItem: IncidentItem = {
        id: Date.now(),
        actionTaken: form.status === "Sudah Diambil Tindakan" ? "Belum diisi" : "",
        ...form,
      };
      setItems((current) => [newItem, ...current]);
      setSelectedId(newItem.id);
    }
    closeForm();
  }

  function deleteItem(id: number) {
    if (!window.confirm("Hapus laporan kejadian yang dipilih?")) return;
    const remaining = items.filter((item) => item.id !== id);
    setItems(remaining);
    setSelectedId((current) => (current === id ? remaining[0]?.id ?? null : current));
  }

  function updateField<K extends keyof IncidentForm>(field: K, value: IncidentForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateDocumentation(
    field: "documentation" | "documentation2",
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (file) updateField(field, URL.createObjectURL(file));
  }

  function closeForm() {
    setFormMode(null);
    setFormError(null);
  }

  function selectPrevious() {
    if (selectedIndex > 0) setSelectedId(items[selectedIndex - 1].id);
  }

  function selectNext() {
    if (selectedIndex >= 0 && selectedIndex < items.length - 1) {
      setSelectedId(items[selectedIndex + 1].id);
    }
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link href="/avsec" className="transition-colors hover:text-blue-600">AVSEC</Link><span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">Laporan Kejadian</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Filter" disabled className={disabledIconButton}><FilterIcon /></button>
            <SelectionModeButton active={selection.selectionMode} onClick={selection.toggleSelectionMode} className={smallIconButton}><CheckSquareIcon /></SelectionModeButton>
            <button type="button" aria-label="Expand" disabled className={disabledIconButton}><ExpandIcon /></button>
            <button type="button" onClick={openAddForm} className={addButton}>+ Add</button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(320px,380px)_minmax(0,1fr)]">
          <section className="min-h-72 overflow-y-auto border-b border-slate-200 bg-white lg:border-b-0 lg:border-r">
            {items.length === 0 ? (
              <div className="flex min-h-72 items-center justify-center px-6 text-center text-sm text-slate-500">
                Belum ada data laporan kejadian.
              </div>
            ) : (
              statuses.map((status) => {
                const grouped = items.filter((item) => item.status === status);
                if (grouped.length === 0) return null;
                return (
                  <div key={status}>
                    <div className="border-b border-slate-200 px-5 py-3 text-xs font-semibold text-slate-800">{status}</div>
                    <div className="divide-y divide-slate-200">
                      {grouped.map((item) => (
                        <IncidentRow
                          key={item.id}
                          item={item}
                          isSelected={item.id === selectedId}
                          selectionMode={selection.selectionMode}
                          checked={selection.selectedIds.has(item.id)}
                          onSelect={() => setSelectedId(item.id)}
                          onToggle={() => selection.toggleSelected(item.id)}
                          onEdit={() => { setSelectedId(item.id); openEditForm(item); }}
                          onDelete={() => deleteItem(item.id)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </section>

          <section className="min-h-0 overflow-y-auto bg-white">
            {selectedItem ? (
              <IncidentDetail
                item={selectedItem}
                onEdit={() => openEditForm()}
                onDelete={() => deleteItem(selectedItem.id)}
                onClose={() => setSelectedId(null)}
                onPrevious={selectPrevious}
                onNext={selectNext}
                hasPrevious={selectedIndex > 0}
                hasNext={selectedIndex >= 0 && selectedIndex < items.length - 1}
              />
            ) : (
              <div className="flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-slate-500">
                Pilih laporan untuk melihat detail.
              </div>
            )}
          </section>
        </div>
      </div>

      {formMode && (
        <IncidentDrawer
          form={form}
          formError={formError}
          onChange={updateField}
          onDocumentationChange={updateDocumentation}
          onCancel={closeForm}
          onSubmit={saveItem}
        />
      )}
    </section>
  );
}

function IncidentRow({
  item,
  isSelected,
  selectionMode,
  checked,
  onSelect,
  onToggle,
  onEdit,
  onDelete,
}: {
  item: IncidentItem;
  isSelected: boolean;
  selectionMode: boolean;
  checked: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={`group flex gap-3 px-4 py-3 ${isSelected ? "bg-rose-50" : "hover:bg-slate-50"}`}>
      {selectionMode && <RecordSelectionCheckbox id={item.id} checked={checked} onChange={onToggle} />}
      <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 gap-3 text-left">
        <div className="h-14 w-16 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100">
          {item.documentation ? <img src={item.documentation} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-xs text-slate-400">No img</span>}
        </div>
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-slate-700">{formatDate(item.date)}</span>
          <span className="mt-1 block truncate text-sm text-slate-800">{item.place || "Lokasi belum diisi"}</span>
          <span className="mt-1 block truncate text-xs text-slate-500">{item.reporter || "Pelapor belum diisi"}</span>
        </span>
      </button>
      <div className="flex shrink-0 items-start gap-1">
        <button type="button" onClick={onEdit} aria-label="Edit" className={smallIconButton}><EditIcon /></button>
        <button type="button" onClick={onDelete} aria-label="Hapus" className={smallIconButton}><TrashIcon /></button>
      </div>
    </div>
  );
}

function IncidentDetail({
  item,
  onEdit,
  onDelete,
  onClose,
  onPrevious,
  onNext,
  hasPrevious,
  hasNext,
}: {
  item: IncidentItem;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  hasPrevious: boolean;
  hasNext: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-8">
        <h2 className="text-sm font-semibold text-slate-700">{formatDate(item.date)}</h2>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Hapus" onClick={onDelete} className={smallIconButton}><TrashIcon /></button>
          <button type="button" aria-label="Edit" onClick={onEdit} className={smallIconButton}><EditIcon /></button>
          <button type="button" aria-label="Expand" disabled className={disabledIconButton}><ExpandIcon /></button>
          <button type="button" aria-label="Previous" onClick={onPrevious} disabled={!hasPrevious} className={disabledIconButton}><ChevronLeftIcon /></button>
          <button type="button" aria-label="Next" onClick={onNext} disabled={!hasNext} className={disabledIconButton}><ChevronRightIcon /></button>
          <button type="button" aria-label="Tutup detail" onClick={onClose} className={smallIconButton}><CloseIcon /></button>
        </div>
      </div>
      <div className="space-y-5 px-5 py-6 sm:px-8">
        <DetailField label="Tanggal" value={formatDate(item.date)} />
        <DetailField label="Hari" value={item.day} />
        <DetailField label="Waktu" value={item.time} />
        <DetailField label="Nama Pelapor" value={item.reporter} />
        <DetailField label="Tempat Kejadian" value={item.place} />
        <DetailField label="Uraian" value={item.description} />
        <DetailField label="Akibat Yang Timbul" value={item.consequence} />
        <ImageDetail label="Dokumentasi" source={item.documentation} />
        <ImageDetail label="Dokumentasi" source={item.documentation2} />
        <DetailField label="Keterangan" value={item.status} />
        <DetailField label="Tindakan Yang Dilakukan" value={item.actionTaken} />
      </div>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">{value || "Belum tersedia"}</p></div>;
}

function ImageDetail({ label, source }: { label: string; source: string | null }) {
  return <div><p className="text-xs font-semibold text-slate-500">{label}</p>{source ? <img src={source} alt={label} className="mt-2 max-h-64 w-full rounded-lg border border-slate-200 object-contain" /> : <div className="mt-2 flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-300 text-sm text-slate-400">Belum tersedia</div>}</div>;
}

function IncidentDrawer({
  form,
  formError,
  onChange,
  onDocumentationChange,
  onCancel,
  onSubmit,
}: {
  form: IncidentForm;
  formError: string | null;
  onChange: <K extends keyof IncidentForm>(field: K, value: IncidentForm[K]) => void;
  onDocumentationChange: (field: "documentation" | "documentation2", event: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40">
      <aside className="ml-auto flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-800">A Laporan Kejadian Form</h2>
          <button type="button" aria-label="Tutup form" onClick={onCancel} className={smallIconButton}><CloseIcon /></button>
        </div>
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <label className={fieldLabel}>Tanggal*<input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
            <div><p className={fieldTitle}>Hari*</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{days.map((day) => <button key={day} type="button" onClick={() => onChange("day", day)} className={segmentedButton(form.day === day)}>{day}</button>)}</div></div>
            <label className={fieldLabel}>Waktu*<input type="time" value={form.time} onChange={(event) => onChange("time", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Nama Pelapor*
              <select value={form.reporter} onChange={(event) => onChange("reporter", event.target.value)} className={inputStyle}>
                <option value="">Pilih nama pelapor</option>
                {Array.from(new Set(demoItems.map((item) => item.reporter))).map((reporter) => <option key={reporter} value={reporter}>{reporter}</option>)}
              </select>
            </label>
            <label className={fieldLabel}>Tempat Kejadian<input type="text" value={form.place} onChange={(event) => onChange("place", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Uraian*<input type="text" value={form.description} onChange={(event) => onChange("description", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Akibat Yang Timbul<input type="text" value={form.consequence} onChange={(event) => onChange("consequence", event.target.value)} className={inputStyle} /></label>
            <UploadField label="Dokumentasi*" source={form.documentation} onChange={(event) => onDocumentationChange("documentation", event)} />
            <UploadField label="Dokumentasi" source={form.documentation2} onChange={(event) => onDocumentationChange("documentation2", event)} />
            <div><p className={fieldTitle}>Keterangan*</p><div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{statuses.map((status) => <button key={status} type="button" onClick={() => onChange("status", status)} className={segmentedButton(form.status === status)}>{status}</button>)}</div></div>
            {formError && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 px-5 py-4"><button type="button" onClick={onCancel} className={cancelButton}>Cancel</button><button type="submit" className={saveButton}>Save</button></div>
        </form>
      </aside>
    </div>
  );
}

function UploadField({ label, source, onChange }: { label: string; source: string | null; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className={fieldLabel}>{label}<span className="flex cursor-pointer items-center justify-between rounded-md border border-dashed border-slate-300 px-3 py-3 text-sm text-slate-500 hover:bg-slate-50"><span>{source ? "Dokumentasi dipilih" : "Upload gambar/kamera"}</span><input type="file" accept="image/*" onChange={onChange} className="sr-only" /></span>{source && <img src={source} alt="" className="mt-2 h-24 w-full rounded object-cover" />}</label>;
}

function toForm(item: IncidentItem): IncidentForm {
  return {
    date: item.date,
    day: item.day,
    time: item.time,
    reporter: item.reporter,
    place: item.place,
    description: item.description,
    consequence: item.consequence,
    documentation: item.documentation,
    documentation2: item.documentation2,
    status: item.status,
  };
}

function formatDate(value: string) {
  if (!value) return "Tanggal belum diisi";
  const [year, month, day] = value.split("-");
  return `${Number(day)}/${Number(month)}/${year}`;
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-sm font-medium text-slate-700";
const fieldTitle = "text-sm font-medium text-slate-700";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const saveButton = "rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600";
const cancelButton = "rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50";
const smallIconButton = "rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40";
const disabledIconButton = "rounded-md p-2 text-slate-500 opacity-50";
const segmentedButton = (active: boolean) => `rounded-md border px-3 py-2 text-sm ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function Icon({ children }: { children: React.ReactNode }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CheckSquareIcon() { return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></Icon>; }
function ExpandIcon() { return <Icon><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M21 16v5h-5" /></Icon>; }
function EditIcon() { return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function CloseIcon() { return <Icon><path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" /></Icon>; }
function ChevronLeftIcon() { return <Icon><path d="m14 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function ChevronRightIcon() { return <Icon><path d="m10 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
