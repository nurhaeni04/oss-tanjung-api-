"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import {
  RecordSelectionCheckbox,
  SelectionModeButton,
  useSelectionMode,
} from "@/components/pages/avsec/SelectionControls";

type FindingStatus = "Sudah Dilakukan Tindakan" | "Belum Dilakukan Tindakan";

type FindingItem = {
  id: number;
  date: string;
  day: string;
  time: string;
  reporter: string;
  finding: string;
  documentation: string | null;
  documentation2: string | null;
  note: string;
  status: FindingStatus;
};

type FindingForm = Omit<FindingItem, "id">;

const demoItems: FindingItem[] = [
  { id: 7301, date: "2022-12-28", day: "Rabu", time: "", reporter: "Muhtar", finding: "Terdapat huruf WTA terlepas yg di akibatkan angin & hujan", documentation: null, documentation2: null, note: "", status: "Belum Dilakukan Tindakan" },
  { id: 7302, date: "2022-12-28", day: "Rabu", time: "", reporter: "Muhtar", finding: "Terdapat lampu kent lite tidak menyala/hidup di area median & sudah ...", documentation: null, documentation2: null, note: "", status: "Belum Dilakukan Tindakan" },
  { id: 7303, date: "2022-12-28", day: "Rabu", time: "", reporter: "Muhtar", finding: "Terdapat pagar rusak", documentation: null, documentation2: null, note: "", status: "Belum Dilakukan Tindakan" },
  { id: 7304, date: "2022-12-13", day: "Selasa", time: "", reporter: "Muhtar", finding: "Terdapat PABX pos depan tidak berfungsi", documentation: null, documentation2: null, note: "", status: "Belum Dilakukan Tindakan" },
  { id: 7305, date: "2022-09-29", day: "Kamis", time: "", reporter: "Muhtar", finding: "Terdapat huruf di WTA yang sudah di lingkari terlepas. foto terlampir :", documentation: null, documentation2: null, note: "", status: "Belum Dilakukan Tindakan" },
  { id: 7306, date: "2022-08-24", day: "Rabu", time: "", reporter: "Sultan", finding: "Pagar terbuka di ujung runway 12", documentation: null, documentation2: null, note: "", status: "Sudah Dilakukan Tindakan" },
];

const emptyForm: FindingForm = {
  date: "",
  day: "",
  time: "",
  reporter: "",
  finding: "",
  documentation: null,
  documentation2: null,
  note: "",
  status: "Belum Dilakukan Tindakan",
};

const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jum’at", "Sabtu"];
const statuses: FindingStatus[] = ["Belum Dilakukan Tindakan", "Sudah Dilakukan Tindakan"];

export default function LaporanTemuanPage() {
  const [items, setItems] = useState<FindingItem[]>(demoItems);
  const selection = useSelectionMode<number>();
  const [selectedId, setSelectedId] = useState<number | null>(7303);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<FindingForm>(emptyForm);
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
    if (!form.date || !form.day || !form.time || !form.reporter || !form.finding || !form.documentation || !form.documentation2 || !form.status) {
      setFormError("Lengkapi semua field wajib. Opsi Nama Pelapor belum tersedia pada referensi.");
      return;
    }

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) => current.map((item) => item.id === selectedId ? { ...item, ...form } : item));
    } else {
      const newItem: FindingItem = { id: Date.now(), ...form };
      setItems((current) => [newItem, ...current]);
      setSelectedId(newItem.id);
    }
    closeForm();
  }

  function deleteItem(id: number) {
    if (!window.confirm("Hapus laporan temuan yang dipilih?")) return;
    const remaining = items.filter((item) => item.id !== id);
    setItems(remaining);
    setSelectedId((current) => current === id ? remaining[0]?.id ?? null : current);
  }

  function updateField<K extends keyof FindingForm>(field: K, value: FindingForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateDocumentation(field: "documentation" | "documentation2", event: ChangeEvent<HTMLInputElement>) {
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
    if (selectedIndex >= 0 && selectedIndex < items.length - 1) setSelectedId(items[selectedIndex + 1].id);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link href="/avsec" className="transition-colors hover:text-blue-600">AVSEC</Link><span aria-hidden="true">›</span><span className="truncate font-medium text-slate-700">Laporan Temuan</span>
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
              <div className="flex min-h-72 items-center justify-center px-6 text-center text-sm text-slate-500">Belum ada data laporan temuan.</div>
            ) : statuses.map((status) => {
              const grouped = items.filter((item) => item.status === status);
              return (
                <div key={status}>
                  <div className="border-b border-slate-200 px-5 py-3 text-xs font-semibold text-slate-800">{status} <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">{grouped.length}</span></div>
                  {grouped.length > 0 && <div className="divide-y divide-slate-200">{grouped.map((item) => <FindingRow key={item.id} item={item} isSelected={item.id === selectedId} selectionMode={selection.selectionMode} checked={selection.selectedIds.has(item.id)} onSelect={() => setSelectedId(item.id)} onToggle={() => selection.toggleSelected(item.id)} onEdit={() => { setSelectedId(item.id); openEditForm(item); }} onDelete={() => deleteItem(item.id)} />)}</div>}
                </div>
              );
            })}
          </section>

          <section className="min-h-0 overflow-y-auto bg-white">
            {selectedItem ? <FindingDetail item={selectedItem} onEdit={() => openEditForm()} onDelete={() => deleteItem(selectedItem.id)} onClose={() => setSelectedId(null)} onPrevious={selectPrevious} onNext={selectNext} hasPrevious={selectedIndex > 0} hasNext={selectedIndex >= 0 && selectedIndex < items.length - 1} /> : <div className="flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-slate-500">Pilih temuan untuk melihat detail.</div>}
          </section>
        </div>
      </div>

      {formMode && <FindingDrawer form={form} formError={formError} onChange={updateField} onDocumentationChange={updateDocumentation} onCancel={closeForm} onSubmit={saveItem} />}
    </section>
  );
}

function FindingRow({ item, isSelected, selectionMode, checked, onSelect, onToggle, onEdit, onDelete }: { item: FindingItem; isSelected: boolean; selectionMode: boolean; checked: boolean; onSelect: () => void; onToggle: () => void; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className={`group flex gap-3 px-4 py-3 ${isSelected ? "bg-rose-100" : "hover:bg-slate-50"}`}>
      {selectionMode && <RecordSelectionCheckbox id={item.id} checked={checked} onChange={onToggle} />}
      <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 gap-3 text-left">
        <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center text-slate-300"><WarningIcon /></span>
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-slate-800">{formatDate(item.date)}</span>
          <span className="mt-1 block truncate text-xs text-slate-700">{item.finding}</span>
        </span>
        <span className="ml-auto shrink-0 pt-1 text-[10px] text-slate-600">{item.reporter}</span>
      </button>
      <div className="flex shrink-0 items-start gap-1">
        <button type="button" onClick={onEdit} aria-label="Edit" className={smallIconButton}><EditIcon /></button>
        <button type="button" onClick={onDelete} aria-label="Hapus" className={smallIconButton}><TrashIcon /></button>
      </div>
    </div>
  );
}

function FindingDetail({ item, onEdit, onDelete, onClose, onPrevious, onNext, hasPrevious, hasNext }: { item: FindingItem; onEdit: () => void; onDelete: () => void; onClose: () => void; onPrevious: () => void; onNext: () => void; hasPrevious: boolean; hasNext: boolean }) {
  return (
    <div>
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-8">
        <h2 className="text-sm font-semibold text-slate-700">{formatDate(item.date)}</h2>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Hapus" onClick={onDelete} className={smallIconButton}><TrashIcon /></button>
          <button type="button" aria-label="Edit" onClick={onEdit} className={smallIconButton}><EditIcon /></button>
          <button type="button" aria-label="Previous" onClick={onPrevious} disabled={!hasPrevious} className={smallIconButton}><ChevronLeftIcon /></button>
          <button type="button" aria-label="Next" onClick={onNext} disabled={!hasNext} className={smallIconButton}><ChevronRightIcon /></button>
          <button type="button" aria-label="Expand" disabled className={disabledIconButton}><ExpandIcon /></button>
          <button type="button" aria-label="Tutup detail" onClick={onClose} className={smallIconButton}><CloseIcon /></button>
        </div>
      </div>
      <div className="space-y-5 px-5 py-6 sm:px-8">
        <DetailField label="Tanggal" value={formatDate(item.date)} />
        <DetailField label="Jam" value={item.time || "Invalid date"} />
        <DetailField label="Nama Pelapor" value={item.reporter} />
        <DetailField label="Nama Temuan" value={item.finding} />
        <div><p className="text-xs font-semibold text-slate-500">Dokumentasi</p><div className="mt-2 flex h-28 items-center justify-center rounded-lg border border-slate-100 text-slate-300"><WarningIcon /></div></div>
        <DetailField label="Keterangan" value={item.status} />
      </div>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">{value || "Belum tersedia"}</p></div>;
}

function FindingDrawer({ form, formError, onChange, onDocumentationChange, onCancel, onSubmit }: { form: FindingForm; formError: string | null; onChange: <K extends keyof FindingForm>(field: K, value: FindingForm[K]) => void; onDocumentationChange: (field: "documentation" | "documentation2", event: ChangeEvent<HTMLInputElement>) => void; onCancel: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40">
      <aside className="ml-auto flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h2 className="text-base font-semibold text-slate-800">A Laporan Temuan Form</h2><button type="button" aria-label="Tutup form" onClick={onCancel} className={smallIconButton}><CloseIcon /></button></div>
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <label className={fieldLabel}>Tanggal*<input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
            <div><p className={fieldTitle}>Hari*</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{days.map((day) => <button key={day} type="button" onClick={() => onChange("day", day)} className={segmentedButton(form.day === day)}>{day}</button>)}</div></div>
            <label className={fieldLabel}>Jam*<input type="time" value={form.time} onChange={(event) => onChange("time", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Nama Pelapor*
              <select value={form.reporter} onChange={(event) => onChange("reporter", event.target.value)} className={inputStyle}>
                <option value="">Pilih nama pelapor</option>
                {Array.from(new Set(demoItems.map((item) => item.reporter))).map((reporter) => <option key={reporter} value={reporter}>{reporter}</option>)}
              </select>
            </label>
            <label className={fieldLabel}>Nama Temuan*<input type="text" value={form.finding} onChange={(event) => onChange("finding", event.target.value)} className={inputStyle} /></label>
            <UploadField label="Dokumentasi*" source={form.documentation} onChange={(event) => onDocumentationChange("documentation", event)} />
            <UploadField label="Dokumentasi 2*" source={form.documentation2} onChange={(event) => onDocumentationChange("documentation2", event)} />
            <label className={fieldLabel}>Catatan<input type="text" value={form.note} onChange={(event) => onChange("note", event.target.value)} className={inputStyle} /></label>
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
  return <label className={fieldLabel}>{label}<span className="flex cursor-pointer items-center justify-center rounded-md border border-slate-300 px-3 py-5 text-sm text-slate-500 hover:bg-slate-50"><CameraIcon /><input type="file" accept="image/*" onChange={onChange} className="sr-only" /></span>{source && <img src={source} alt="" className="mt-2 h-24 w-full rounded object-cover" />}</label>;
}

function toForm(item: FindingItem): FindingForm {
  return { date: item.date, day: item.day, time: item.time, reporter: item.reporter, finding: item.finding, documentation: item.documentation, documentation2: item.documentation2, note: item.note, status: item.status };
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
const cancelButton = "rounded-md border border-red-400 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50";
const smallIconButton = "rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40";
const disabledIconButton = "rounded-md p-2 text-slate-500 opacity-50";
const segmentedButton = (active: boolean) => `rounded-md border px-3 py-2 text-sm ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function Icon({ children }: { children: React.ReactNode }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>; }
function WarningIcon() { return <Icon><path d="m12 4 9 16H3L12 4Z" fill="currentColor" stroke="none" /><path d="M12 9v5M12 17h.01" stroke="white" strokeWidth="1.8" strokeLinecap="round" /></Icon>; }
function CameraIcon() { return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CheckSquareIcon() { return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></Icon>; }
function ExpandIcon() { return <Icon><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M21 16v5h-5" /></Icon>; }
function EditIcon() { return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function CloseIcon() { return <Icon><path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" /></Icon>; }
function ChevronLeftIcon() { return <Icon><path d="m14 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function ChevronRightIcon() { return <Icon><path d="m10 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
