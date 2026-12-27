"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import {
  RecordSelectionCheckbox,
  SelectionModeButton,
  useSelectionMode,
} from "@/components/pages/avsec/SelectionControls";

type CctvItem = {
  id: number;
  date: string;
  officer: string;
  description: string;
  action: string;
  documentation: string | null;
  documentation2: string | null;
  note: string;
  deviceId: string;
};

type CctvForm = Omit<CctvItem, "id">;

const demoDocumentation =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%231f2937'/%3E%3Crect x='24' y='24' width='592' height='312' rx='8' fill='%23334155'/%3E%3Cg fill='%2360a5fa'%3E%3Crect x='48' y='48' width='170' height='100'/%3E%3Crect x='235' y='48' width='170' height='100'/%3E%3Crect x='422' y='48' width='170' height='100%'/%3E%3Crect x='48' y='170' width='170' height='100'/%3E%3Crect x='235' y='170' width='170' height='100%'/%3E%3Crect x='422' y='170' width='170' height='100%'/%3E%3C/g%3E%3C/svg%3E";

const demoItems: CctvItem[] = [
  {
    id: 46266,
    date: "2026-08-20",
    officer: "Iqbal Rifani",
    description:
      "Melaksanakan Pengecekan Titik CCTV IP Sebanyak 13 (Tiga Belas) Titik, Semua Titik Dalam Kondisi Normal dan Online Serta Mengarah Pada Area Pengawasan.",
    action: "",
    documentation: demoDocumentation,
    documentation2: null,
    note: "Normal",
    deviceId: "Kepala Unit",
  },
  {
    id: 46268,
    date: "2026-08-20",
    officer: "Iqbal Rifani",
    description:
      "Melaksanakan Pengecekan Titik CCTV IP Sebanyak 13 (Tiga Belas) Titik.",
    action: "",
    documentation: demoDocumentation,
    documentation2: null,
    note: "Normal",
    deviceId: "Kepala Unit",
  },
  {
    id: 46272,
    date: "2026-08-19",
    officer: "Iqbal Rifani",
    description:
      "Pengecekan rutin perangkat CCTV dan memastikan seluruh titik dapat dipantau.",
    action: "",
    documentation: demoDocumentation,
    documentation2: null,
    note: "Normal",
    deviceId: "Kepala Unit",
  },
  {
    id: 46277,
    date: "2026-08-19",
    officer: "Iqbal Rifani",
    description:
      "Pada CCTV IP terdapat 13 titik dalam kondisi baik dan online.",
    action: "",
    documentation: demoDocumentation,
    documentation2: null,
    note: "Normal",
    deviceId: "Kepala Unit",
  },
];

const emptyForm: CctvForm = {
  date: "",
  officer: "",
  description: "",
  action: "",
  documentation: null,
  documentation2: null,
  note: "",
  deviceId: "",
};

export default function CctvPage() {
  const [items, setItems] = useState<CctvItem[]>(demoItems);
  const selection = useSelectionMode<number>();
  const [selectedId, setSelectedId] = useState<number | null>(demoItems[0]?.id ?? null);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<CctvForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedItem = items.find((item) => item.id === selectedId) ?? null;
  const selectedIndex = selectedId === null ? -1 : items.findIndex((item) => item.id === selectedId);

  function openAddForm() {
    setForm({ ...emptyForm });
    setFormError(null);
    setFormMode("add");
  }

  function openEditForm() {
    if (!selectedItem) return;
    setForm(toForm(selectedItem));
    setFormError(null);
    setFormMode("edit");
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.date || !form.officer || !form.description) {
      setFormError("Lengkapi field Tanggal, Nama Petugas, dan Uraian.");
      return;
    }

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) =>
        current.map((item) => (item.id === selectedId ? { ...item, ...form } : item)),
      );
    } else {
      const newItem: CctvItem = { id: Date.now(), ...form };
      setItems((current) => [newItem, ...current]);
      setSelectedId(newItem.id);
    }

    closeForm();
  }

  function deleteItem(id: number) {
    if (!window.confirm("Hapus data CCTV yang dipilih?")) return;
    const remaining = items.filter((item) => item.id !== id);
    setItems(remaining);
    setSelectedId((current) => (current === id ? remaining[0]?.id ?? null : current));
  }

  function updateField<K extends keyof CctvForm>(field: K, value: CctvForm[K]) {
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
            <Link href="/avsec" className="transition-colors hover:text-blue-600">AVSEC</Link>
            <span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">CCTV</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Filter" disabled className={`${iconButton} cursor-not-allowed opacity-60`}>
              <FilterIcon />
            </button>
            <SelectionModeButton active={selection.selectionMode} onClick={selection.toggleSelectionMode} className={iconButton}>
              <CheckSquareIcon />
            </SelectionModeButton>
            <button type="button" aria-label="Expand" disabled className={`${iconButton} cursor-not-allowed opacity-60`}>
              <ExpandIcon />
            </button>
            <button type="button" onClick={openAddForm} className="rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600">
              <span aria-hidden="true">+</span> Add
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(320px,380px)_minmax(0,1fr)]">
          <section className="min-h-72 overflow-y-auto border-b border-slate-200 bg-white lg:border-b-0 lg:border-r">
            <div className="border-b border-slate-200 px-5 py-3">
              <p className="text-xs font-semibold text-slate-800">{formatDate("2026-08-20")}</p>
              <p className="mt-1 text-xs text-slate-600">CCTV ada beberapa tidak menyala</p>
            </div>
            {items.length === 0 ? (
              <div className="flex min-h-72 items-center justify-center px-6 text-center text-sm text-slate-500">
                Belum ada data CCTV.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {items.map((item) => (
                  <CctvRow
                    key={item.id}
                    item={item}
                    isSelected={item.id === selectedId}
                    selectionMode={selection.selectionMode}
                    checked={selection.selectedIds.has(item.id)}
                    onSelect={() => setSelectedId(item.id)}
                    onToggle={() => selection.toggleSelected(item.id)}
                    onEdit={() => {
                      setSelectedId(item.id);
                      setForm(toForm(item));
                      setFormError(null);
                      setFormMode("edit");
                    }}
                    onDelete={() => deleteItem(item.id)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="min-h-0 overflow-y-auto bg-white">
            {selectedItem ? (
              <CctvDetail
                item={selectedItem}
                onEdit={openEditForm}
                onDelete={() => deleteItem(selectedItem.id)}
                onClose={() => setSelectedId(null)}
                onPrevious={selectPrevious}
                onNext={selectNext}
                hasPrevious={selectedIndex > 0}
                hasNext={selectedIndex >= 0 && selectedIndex < items.length - 1}
              />
            ) : (
              <div className="flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-slate-500">
                Pilih data CCTV untuk melihat detail.
              </div>
            )}
          </section>
        </div>
      </div>

      {formMode && (
        <CctvDrawer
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

function CctvRow({
  item,
  isSelected,
  selectionMode,
  checked,
  onSelect,
  onToggle,
  onEdit,
  onDelete,
}: {
  item: CctvItem;
  isSelected: boolean;
  selectionMode: boolean;
  checked: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={`flex gap-3 p-3 ${isSelected ? "bg-red-100" : "bg-white"}`}>
      {selectionMode && <RecordSelectionCheckbox id={item.id} checked={checked} onChange={onToggle} />}
      <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 gap-3 text-left">
        <img src={item.documentation ?? demoDocumentation} alt="" className="h-14 w-16 shrink-0 rounded object-cover" />
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-slate-900">{item.id}</span>
          <span className="mt-1 block truncate text-xs text-slate-600">{item.description}</span>
        </span>
      </button>
      <div className="flex items-end gap-3 pb-1 text-slate-500">
        <button type="button" aria-label="Hapus CCTV" onClick={onDelete} className="hover:text-red-500"><TrashIcon /></button>
        <button type="button" aria-label="Edit CCTV" onClick={onEdit} className="hover:text-blue-600"><EditIcon /></button>
        <button type="button" aria-label="Kirim email belum tersedia" disabled className="cursor-not-allowed opacity-70"><MailIcon /></button>
        <button type="button" aria-label="Aksi referensi belum tersedia" disabled className="cursor-not-allowed opacity-70"><CircleArrowIcon /></button>
      </div>
    </div>
  );
}

function CctvDetail({
  item,
  onEdit,
  onDelete,
  onClose,
  onPrevious,
  onNext,
  hasPrevious,
  hasNext,
}: {
  item: CctvItem;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  hasPrevious: boolean;
  hasNext: boolean;
}) {
  return (
    <article className="min-h-full">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h1 className="text-base font-medium text-slate-800">{item.id}</h1>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Hapus CCTV" onClick={onDelete} className={`${iconButton} text-red-500`}><TrashIcon /></button>
          <button type="button" aria-label="Kirim email belum tersedia" disabled className={`${iconButton} cursor-not-allowed opacity-60`}><MailIcon /></button>
          <button type="button" onClick={onEdit} className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600"><EditIcon /><span className="ml-1">Edit</span></button>
          <button type="button" aria-label="Data sebelumnya" disabled={!hasPrevious} onClick={onPrevious} className={`${iconButton} ${hasPrevious ? "" : "cursor-not-allowed opacity-50"}`}><ChevronLeftIcon /></button>
          <button type="button" aria-label="Data berikutnya" disabled={!hasNext} onClick={onNext} className={`${iconButton} ${hasNext ? "" : "cursor-not-allowed opacity-50"}`}><ChevronRightIcon /></button>
          <button type="button" aria-label="Expand belum tersedia" disabled className={`${iconButton} cursor-not-allowed opacity-60`}><ExpandIcon /></button>
          <button type="button" aria-label="Tutup detail" onClick={onClose} className={iconButton}>×</button>
        </div>
      </div>

      <div className="space-y-5 p-5 sm:p-8">
        <div>
          {item.documentation ? <img src={item.documentation} alt="Dokumentasi CCTV" className="max-h-80 w-full object-contain" /> : <p className="text-sm text-slate-500">—</p>}
        </div>
        <DetailField label="Tanggal" value={formatDate(item.date)} />
        <DetailField label="Nama Petugas" value={item.officer} withAction />
        <DetailField label="Uraian" value={item.description} />
        <div>
          <dt className="text-xs text-slate-500">Dokumentasi 2</dt>
          {item.documentation2 ? <img src={item.documentation2} alt="Dokumentasi CCTV 2" className="mt-2 max-h-64 w-full object-contain" /> : <dd className="mt-1 text-sm text-slate-800">—</dd>}
        </div>
        <DetailField label="Keterangan" value={item.note} />
        <DetailField label="Device Id" value={item.deviceId} />
      </div>
    </article>
  );
}

function CctvDrawer({
  form,
  formError,
  onChange,
  onDocumentationChange,
  onCancel,
  onSubmit,
}: {
  form: CctvForm;
  formError: string | null;
  onChange: <K extends keyof CctvForm>(field: K, value: CctvForm[K]) => void;
  onDocumentationChange: (field: "documentation" | "documentation2", event: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45">
      <section className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Tutup form" onClick={onCancel} className="text-2xl leading-none text-slate-500 hover:text-slate-800">×</button>
            <h2 className="text-base font-semibold text-slate-900">A Log CCTV Form</h2>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className="rounded-md border border-red-400 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-50">Cancel</button>
            <button type="submit" form="cctv-form" className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600">Save</button>
          </div>
        </div>

        <form id="cctv-form" onSubmit={onSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-10">
          {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}
          <InputField label="Tanggal" required type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} />
          <label className="block text-sm text-slate-600">
            Nama Petugas<span className="ml-1 text-red-500">*</span>
            <select required value={form.officer} onChange={(event) => onChange("officer", event.target.value)} className={fieldClassName}>
              <option value="" disabled>Pilihan nama petugas belum tersedia</option>
              {form.officer && <option value={form.officer}>{form.officer}</option>}
            </select>
          </label>
          <InputField label="Uraian" required value={form.description} onChange={(event) => onChange("description", event.target.value)} />
          <InputField label="Tindakan" value={form.action} onChange={(event) => onChange("action", event.target.value)} />
          <UploadField label="Dokumentasi" value={form.documentation} onChange={(event) => onDocumentationChange("documentation", event)} />
          <UploadField label="Dokumentasi 2" value={form.documentation2} onChange={(event) => onDocumentationChange("documentation2", event)} />
          <InputField label="Keterangan" value={form.note} onChange={(event) => onChange("note", event.target.value)} />
          <InputField label="Device Id" value={form.deviceId} onChange={(event) => onChange("deviceId", event.target.value)} />
        </form>
      </section>
    </div>
  );
}

function InputField({ label, required = false, type = "text", value, onChange }: { label: string; required?: boolean; type?: string; value: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className="block text-sm text-slate-600">{label}{required && <span className="ml-1 text-red-500">*</span>}<input required={required} type={type} value={value} onChange={onChange} className={fieldClassName} /></label>;
}

function UploadField({ label, value, onChange }: { label: string; value: string | null; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <label className="block text-sm text-slate-600">
      {label}
      <span className="mt-2 flex h-12 cursor-pointer items-center justify-center rounded-md border border-slate-300 text-slate-500 hover:bg-slate-50">
        <input type="file" accept="image/*" onChange={onChange} className="sr-only" />
        <CameraIcon />
        {value && <span className="ml-2 text-xs">File dipilih</span>}
      </span>
    </label>
  );
}

function DetailField({ label, value, withAction = false }: { label: string; value: string; withAction?: boolean }) {
  return <div><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 flex items-center justify-between text-sm text-slate-800">{value || "—"}{withAction && <CircleArrowIcon />}</dd></div>;
}

function toForm(item: CctvItem): CctvForm {
  return {
    date: item.date,
    officer: item.officer,
    description: item.description,
    action: item.action,
    documentation: item.documentation,
    documentation2: item.documentation2,
    note: item.note,
    deviceId: item.deviceId,
  };
}

function formatDate(value: string) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

const fieldClassName = "mt-2 block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";
const iconButton = "rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800";

function TrashIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function EditIcon() { return <svg aria-hidden="true" className="inline-block h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m14 5 5 5M5 19l3.5-.8L18 8.7a2.1 2.1 0 0 0-3-3L5.5 15.2 5 19Z" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function MailIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3.5" y="5" width="17" height="14" rx="1.5" /><path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function CameraIcon() { return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M9 5.5 10.2 4h3.6L15 5.5h2.5A2.5 2.5 0 0 1 20 8v8.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5V8a2.5 2.5 0 0 1 2.5-2.5H9Zm3 3A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5Z" /></svg>; }
function CircleArrowIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="8.5" /><path d="m10 8 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function ChevronLeftIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m14 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function ChevronRightIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m10 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function ExpandIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M8 4H4v4m12-4h4v4M8 20H4v-4m16 0v4h-4" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function FilterIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 6h16M7 12h10m-7 6h4" strokeLinecap="round" /></svg>; }
function CheckSquareIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
