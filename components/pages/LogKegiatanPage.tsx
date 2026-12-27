"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import {
  RecordSelectionCheckbox,
  SelectionModeButton,
  useSelectionMode,
} from "@/components/pages/avsec/SelectionControls";

type ActivityItem = {
  id: number;
  timestamp: string;
  date: string;
  time: string;
  activityType: string;
  startTime: string;
  endTime: string;
  documentation1: string | null;
  documentation2: string | null;
  note: string;
};

type ActivityForm = Omit<ActivityItem, "id">;

const emptyForm: ActivityForm = {
  timestamp: "",
  date: "",
  time: "",
  activityType: "",
  startTime: "",
  endTime: "",
  documentation1: null,
  documentation2: null,
  note: "",
};

export default function LogKegiatanPage() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<ActivityForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const selection = useSelectionMode<number>();

  const selectedItem = items.find((item) => item.id === selectedId) ?? null;

  function openAddForm() {
    setForm({ ...emptyForm });
    setFormError(null);
    setFormMode("add");
  }

  function openEditForm(item = selectedItem) {
    if (!item) return;
    setSelectedId(item.id);
    setForm({
      timestamp: item.timestamp,
      date: item.date,
      time: item.time,
      activityType: item.activityType,
      startTime: item.startTime,
      endTime: item.endTime,
      documentation1: item.documentation1,
      documentation2: item.documentation2,
      note: item.note,
    });
    setFormError(null);
    setFormMode("edit");
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.timestamp || !form.date || !form.time || !form.activityType) {
      setFormError("Lengkapi Timestamp, Tanggal, Waktu, dan Jenis Kegiatan.");
      return;
    }

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) =>
        current.map((item) => (item.id === selectedId ? { ...item, ...form } : item)),
      );
    } else {
      const newItem: ActivityItem = { id: Date.now(), ...form };
      setItems((current) => [newItem, ...current]);
      setSelectedId(newItem.id);
    }
    setFormMode(null);
    setFormError(null);
  }

  function deleteItem(id: number) {
    if (!window.confirm("Hapus log kegiatan yang dipilih?")) return;
    const remaining = items.filter((item) => item.id !== id);
    setItems(remaining);
    setSelectedId((current) => (current === id ? remaining[0]?.id ?? null : current));
  }

  function updateField<K extends keyof ActivityForm>(field: K, value: ActivityForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateDocumentation(
    field: "documentation1" | "documentation2",
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (file) updateField(field, URL.createObjectURL(file));
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link href="/avsec" className="transition-colors hover:text-blue-600">AVSEC</Link><span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">Log Kegiatan</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Filter belum tersedia" disabled className={iconButtonDisabled}><FilterIcon /></button>
            <SelectionModeButton active={selection.selectionMode} onClick={selection.toggleSelectionMode} className={iconButton}>
              <CheckSquareIcon />
            </SelectionModeButton>
            <button type="button" onClick={openAddForm} className={addButton}>+ Add</button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(320px,380px)_minmax(0,1fr)]">
          <section className="min-h-72 overflow-y-auto border-b border-slate-200 bg-white lg:border-b-0 lg:border-r">
            {items.length === 0 ? (
              <div className="flex min-h-72 items-center justify-center px-6 text-center text-sm text-slate-500">
                Belum ada log kegiatan.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {items.map((item) => (
                  <ActivityRow
                    key={item.id}
                    item={item}
                    selected={item.id === selectedId}
                    selectionMode={selection.selectionMode}
                    checked={selection.selectedIds.has(item.id)}
                    onSelect={() => setSelectedId(item.id)}
                    onToggle={() => selection.toggleSelected(item.id)}
                    onEdit={() => openEditForm(item)}
                    onDelete={() => deleteItem(item.id)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="min-h-0 overflow-y-auto bg-white">
            {selectedItem ? (
              <article>
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                  <h1 className="text-base font-medium text-slate-800">{selectedItem.timestamp}</h1>
                  <div className="flex items-center gap-2">
                    <button type="button" aria-label="Hapus log kegiatan" onClick={() => deleteItem(selectedItem.id)} className={iconButton}><TrashIcon /></button>
                    <button type="button" onClick={() => openEditForm()} className={addButton}>Edit</button>
                    <button type="button" aria-label="Tutup detail" onClick={() => setSelectedId(null)} className={iconButton}>×</button>
                  </div>
                </div>
                <div className="space-y-5 p-5 sm:p-8">
                  <DetailField label="Tanggal" value={selectedItem.date} />
                  <DetailField label="Waktu" value={selectedItem.time} />
                  <DetailField label="Jenis Kegiatan" value={selectedItem.activityType} />
                  <DetailField label="Waktu Mulai" value={selectedItem.startTime} />
                  <DetailField label="Waktu Selesai" value={selectedItem.endTime} />
                  <DetailField label="Keterangan" value={selectedItem.note} />
                  <ImageField label="Dokumentasi 1" source={selectedItem.documentation1} />
                  <ImageField label="Dokumentasi 2" source={selectedItem.documentation2} />
                </div>
              </article>
            ) : (
              <div className="flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-slate-500">
                Pilih log kegiatan untuk melihat detail.
              </div>
            )}
          </section>
        </div>
      </div>

      {formMode && (
        <ActivityDrawer
          form={form}
          formError={formError}
          onChange={updateField}
          onDocumentationChange={updateDocumentation}
          onCancel={() => { setFormMode(null); setFormError(null); }}
          onSubmit={saveItem}
        />
      )}
    </section>
  );
}

function ActivityRow({
  item,
  selected,
  selectionMode,
  checked,
  onSelect,
  onToggle,
  onEdit,
  onDelete,
}: {
  item: ActivityItem;
  selected: boolean;
  selectionMode: boolean;
  checked: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={`flex gap-3 p-3 ${selected ? "bg-red-100" : "bg-white"}`}>
      {selectionMode && <RecordSelectionCheckbox id={item.id} checked={checked} onChange={onToggle} />}
      <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
        <span className="block text-xs font-semibold text-slate-800">{item.timestamp}</span>
        <span className="mt-1 block truncate text-xs text-slate-600">{item.date} · {item.activityType}</span>
        {item.note && <span className="mt-1 block truncate text-xs text-slate-500">{item.note}</span>}
      </button>
      <div className="flex items-start gap-1">
        <button type="button" aria-label="Edit log kegiatan" onClick={onEdit} className={iconButton}><EditIcon /></button>
        <button type="button" aria-label="Hapus log kegiatan" onClick={onDelete} className={iconButton}><TrashIcon /></button>
      </div>
    </div>
  );
}

function ActivityDrawer({
  form,
  formError,
  onChange,
  onDocumentationChange,
  onCancel,
  onSubmit,
}: {
  form: ActivityForm;
  formError: string | null;
  onChange: <K extends keyof ActivityForm>(field: K, value: ActivityForm[K]) => void;
  onDocumentationChange: (field: "documentation1" | "documentation2", event: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45">
      <section className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">Log Kegiatan Form</h2>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className={cancelButton}>Cancel</button>
            <button type="submit" form="activity-form" className={addButton}>Save</button>
          </div>
        </div>
        <form id="activity-form" onSubmit={onSubmit} className="flex-1 space-y-4 overflow-y-auto px-6 py-6 sm:px-10">
          {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
          <InputField label="Timestamp" type="datetime-local" value={form.timestamp} onChange={(event) => onChange("timestamp", event.target.value)} />
          <InputField label="Tanggal" required type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} />
          <InputField label="Waktu" type="time" value={form.time} onChange={(event) => onChange("time", event.target.value)} />
          <label className={fieldLabel}>Jenis Kegiatan
            <select value={form.activityType} onChange={(event) => onChange("activityType", event.target.value)} className={fieldClassName}>
              <option value="">Pilih jenis kegiatan</option>
              <option value="Individu">Individu</option>
              <option value="Tim">Tim</option>
            </select>
          </label>
          <InputField label="Waktu Mulai" type="time" value={form.startTime} onChange={(event) => onChange("startTime", event.target.value)} />
          <InputField label="Waktu Selesai" type="time" value={form.endTime} onChange={(event) => onChange("endTime", event.target.value)} />
          <UploadField label="Dokumentasi 1" source={form.documentation1} onChange={(event) => onDocumentationChange("documentation1", event)} />
          <UploadField label="Dokumentasi 2" source={form.documentation2} onChange={(event) => onDocumentationChange("documentation2", event)} />
          <label className={fieldLabel}>Keterangan
            <textarea rows={4} value={form.note} onChange={(event) => onChange("note", event.target.value)} className={fieldClassName} />
          </label>
        </form>
      </section>
    </div>
  );
}

function InputField({ label, required = false, type = "text", value, onChange }: {
  label: string;
  required?: boolean;
  type?: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return <label className={fieldLabel}>{label}{required && <span className="ml-1 text-red-500">*</span>}<input required={required} type={type} value={value} onChange={onChange} className={fieldClassName} /></label>;
}

function UploadField({ label, source, onChange }: { label: string; source: string | null; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <label className={fieldLabel}>{label}
      <input type="file" accept="image/*" onChange={onChange} className="mt-2 block w-full text-sm text-slate-500" />
      {source && <img src={source} alt="" className="mt-2 h-24 w-full rounded object-cover" />}
    </label>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-slate-500">{label}</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">{value || "—"}</p></div>;
}

function ImageField({ label, source }: { label: string; source: string | null }) {
  return <div><p className="text-xs text-slate-500">{label}</p>{source ? <img src={source} alt={label} className="mt-2 max-h-80 w-full object-contain" /> : <p className="mt-1 text-sm text-slate-800">—</p>}</div>;
}

const fieldClassName = "mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-sm font-medium text-slate-700";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const cancelButton = "rounded-md border border-red-400 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50";
const iconButton = "rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const iconButtonDisabled = "rounded-md p-2 text-slate-500 opacity-50 cursor-not-allowed";

function Icon({ children }: { children: React.ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CheckSquareIcon() { return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></Icon>; }
function EditIcon() { return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
