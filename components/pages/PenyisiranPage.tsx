"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import {
  RecordSelectionCheckbox,
  SelectionModeButton,
  useSelectionMode,
} from "@/components/pages/avsec/SelectionControls";

type Documentation = {
  name: string;
  url: string;
};

type SweepingItem = {
  id: number;
  timestamp: string;
  email: string;
  date: string;
  day: string;
  officer: string;
  startTime: string;
  endTime: string;
  activity: string;
  departureNote: string;
  waitingNote: string;
  bridgeNote: string;
  arrivalNote: string;
  cctvNote: string;
  additionalNote: string;
  documentation: Documentation[];
};

type SweepingForm = Omit<SweepingItem, "id" | "documentation"> & {
  documentation: Documentation[];
};

const activities = [
  "Penyisiran Gedung Terminal untuk Persiapan Pelayanan Operasional Penerbangan Susi Air Rute PLW-OJU-PLW",
  "Penyisiran Gedung Terminal untuk Persiapan Pelayanan Operasional Penerbangan Wings Air Rute PLW-OJU-PLW",
];
const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const demoImage = (label: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="#dbeafe"/><rect x="18" y="18" width="284" height="144" rx="8" fill="#bfdbfe"/><path d="M25 145 100 80l45 35 38-42 112 72H25Z" fill="#93c5fd"/><text x="160" y="34" fill="#1e3a8a" font-family="Arial" font-size="16" text-anchor="middle">${label}</text></svg>`,
  )}`;

const emptyForm: SweepingForm = {
  timestamp: "",
  email: "",
  date: "",
  day: "",
  officer: "Unit Avsec",
  startTime: "",
  endTime: "",
  activity: "",
  departureNote: "",
  waitingNote: "",
  bridgeNote: "",
  arrivalNote: "",
  cctvNote: "",
  additionalNote: "",
  documentation: [],
};

const demoItems: SweepingItem[] = [
  {
    id: 1,
    timestamp: "5/10/2026 09.38.21",
    email: "demo.penyisiran@example.com",
    date: "2026-10-05",
    day: "Senin",
    officer: "Unit Avsec",
    startTime: "08:48",
    endTime: "09:02",
    activity: activities[0],
    departureNote: "Kondisi dalam keadaan baik dan aman.",
    waitingNote: "Tidak ditemukan adanya barang berbahaya, kondisi aman.",
    bridgeNote: "Aman terpantau.",
    arrivalNote: "Situasi dan kondisi dalam keadaan aman.",
    cctvNote: "Baik.",
    additionalNote: "Situasi dan kondisi dalam gedung terpantau aman saat pemeriksaan.",
    documentation: [
      { name: "demo-penyisiran-1.svg", url: demoImage("Demo 1") },
      { name: "demo-penyisiran-2.svg", url: demoImage("Demo 2") },
      { name: "demo-penyisiran-3.svg", url: demoImage("Demo 3") },
      { name: "demo-penyisiran-4.svg", url: demoImage("Demo 4") },
    ],
  },
  {
    id: 2,
    timestamp: "26/10/2026 08.12.10",
    email: "demo.penyisiran@example.com",
    date: "2026-10-26",
    day: "Senin",
    officer: "Unit Avsec",
    startTime: "08:12",
    endTime: "08:35",
    activity: activities[1],
    departureNote: "Situasi aman.",
    waitingNote: "Tidak ditemukan barang berbahaya.",
    bridgeNote: "Aman terpantau.",
    arrivalNote: "Baik.",
    cctvNote: "Baik.",
    additionalNote: "",
    documentation: [{ name: "demo-penyisiran-5.svg", url: demoImage("Demo 5") }],
  },
];

export default function PenyisiranPage() {
  const [items, setItems] = useState<SweepingItem[]>(demoItems);
  const selection = useSelectionMode<number>();
  const [selectedId, setSelectedId] = useState<number | null>(demoItems[0]?.id ?? null);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<SweepingForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedItem = items.find((item) => item.id === selectedId) ?? null;
  const selectedIndex = selectedId === null ? -1 : items.findIndex((item) => item.id === selectedId);

  function openAddForm() {
    setForm({ ...emptyForm, documentation: [] });
    setFormError(null);
    setFormMode("add");
  }

  function openEditForm(item = selectedItem) {
    if (!item) return;
    setForm({
      timestamp: item.timestamp,
      email: item.email,
      date: item.date,
      day: item.day,
      officer: item.officer,
      startTime: item.startTime,
      endTime: item.endTime,
      activity: item.activity,
      departureNote: item.departureNote,
      waitingNote: item.waitingNote,
      bridgeNote: item.bridgeNote,
      arrivalNote: item.arrivalNote,
      cctvNote: item.cctvNote,
      additionalNote: item.additionalNote,
      documentation: [...item.documentation],
    });
    setSelectedId(item.id);
    setFormError(null);
    setFormMode("edit");
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !form.timestamp ||
      !form.day ||
      !form.officer ||
      !form.startTime ||
      !form.endTime ||
      !form.activity ||
      !form.departureNote ||
      !form.waitingNote ||
      !form.bridgeNote ||
      !form.arrivalNote ||
      !form.cctvNote
    ) {
      setFormError("Lengkapi seluruh field wajib sebelum menyimpan.");
      return;
    }

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) =>
        current.map((item) => (item.id === selectedId ? { ...item, ...form } : item)),
      );
    } else {
      const newItem = { id: Date.now(), ...form };
      setItems((current) => [newItem, ...current]);
      setSelectedId(newItem.id);
    }
    setFormMode(null);
    setFormError(null);
  }

  function deleteItem(id: number) {
    if (!window.confirm("Hapus data penyisiran yang dipilih?")) return;
    const remaining = items.filter((item) => item.id !== id);
    setItems(remaining);
    setSelectedId((current) => (current === id ? remaining[0]?.id ?? null : current));
  }

  function updateField<K extends keyof SweepingForm>(field: K, value: SweepingForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateDate(event: ChangeEvent<HTMLInputElement>) {
    const date = event.target.value;
    const day = date
      ? new Intl.DateTimeFormat("id-ID", { weekday: "long" }).format(new Date(`${date}T00:00:00`))
      : "";
    updateField("date", date);
    updateField("day", capitalize(day));
  }

  function updateDocumentation(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    updateField(
      "documentation",
      files.map((file) => ({ name: file.name, url: URL.createObjectURL(file) })),
    );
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
            <span className="truncate font-medium text-slate-700">Penyisiran</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Filter" disabled className={`${iconButton} cursor-not-allowed opacity-60`}>
              <FilterIcon />
            </button>
            <SelectionModeButton active={selection.selectionMode} onClick={selection.toggleSelectionMode} className={iconButton}>
              <CheckSquareIcon />
            </SelectionModeButton>
            <button
              type="button"
              onClick={openAddForm}
              className="rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-600"
            >
              <span aria-hidden="true">+</span> Add
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(320px,380px)_minmax(0,1fr)]">
          <section className="min-h-72 overflow-y-auto border-b border-slate-200 bg-white lg:border-b-0 lg:border-r">
            {items.length === 0 ? (
              <div className="flex min-h-72 items-center justify-center px-6 text-center text-sm text-slate-500">
                Belum ada data penyisiran.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {items.map((item) => (
                  <SweepingRow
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
              <DetailPanel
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
                Pilih data penyisiran untuk melihat detail.
              </div>
            )}
          </section>
        </div>
      </div>

      {formMode && (
        <SweepingDrawer
          mode={formMode}
          form={form}
          formError={formError}
          onChange={updateField}
          onDateChange={updateDate}
          onDocumentationChange={updateDocumentation}
          onCancel={closeForm}
          onSubmit={saveItem}
        />
      )}
    </section>
  );
}

function SweepingRow({
  item,
  selected,
  selectionMode,
  checked,
  onSelect,
  onToggle,
  onEdit,
  onDelete,
}: {
  item: SweepingItem;
  selected: boolean;
  selectionMode: boolean;
  checked: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const summary = item.departureNote || item.additionalNote;
  return (
    <div className={`p-3 ${selected ? "bg-red-100" : "bg-white"}`}>
      <div className="flex items-start gap-2">
        {selectionMode && <RecordSelectionCheckbox id={item.id} checked={checked} onChange={onToggle} />}
      <button type="button" onClick={onSelect} className="flex w-full items-center gap-3 text-left">
        <DocumentationPreview media={item.documentation[0]} className="h-14 w-14 shrink-0 rounded-full" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold text-slate-800">{formatDate(item.date)}</span>
          <span className="mt-1 block text-xs text-slate-600">{item.day}</span>
        </span>
        {summary && <span className="max-w-28 truncate text-right text-[10px] text-slate-500">{summary}</span>}
      </button>
      </div>
      <div className="mt-3 flex justify-end gap-3 text-slate-500">
        <button type="button" aria-label="Hapus penyisiran" onClick={onDelete} className="hover:text-red-500"><TrashIcon /></button>
        <button type="button" aria-label="Edit penyisiran" onClick={onEdit} className="hover:text-blue-600"><EditIcon /></button>
        <button type="button" aria-label="Kirim email" onClick={() => { if (item.email) window.location.href = `mailto:${item.email}`; else window.alert("Alamat email belum tersedia."); }} className="hover:text-blue-600"><MailIcon /></button>
        <button type="button" aria-label="Aksi referensi belum tersedia" disabled className="cursor-not-allowed opacity-60"><CircleArrowIcon /></button>
      </div>
    </div>
  );
}

function DetailPanel({
  item,
  onEdit,
  onDelete,
  onClose,
  onPrevious,
  onNext,
  hasPrevious,
  hasNext,
}: {
  item: SweepingItem;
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
        <h1 className="text-base font-medium text-slate-800">{formatDate(item.date)}</h1>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Hapus penyisiran" onClick={onDelete} className={`${iconButton} text-red-500`}><TrashIcon /></button>
          <button type="button" aria-label="Kirim email" onClick={() => { if (item.email) window.location.href = `mailto:${item.email}`; else window.alert("Alamat email belum tersedia."); }} className={iconButton}><MailIcon /></button>
          <button type="button" onClick={onEdit} className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600"><EditIcon /> <span className="ml-1">Edit</span></button>
          <button type="button" aria-label="Data sebelumnya" disabled={!hasPrevious} onClick={onPrevious} className={`${iconButton} ${hasPrevious ? "" : "cursor-not-allowed opacity-50"}`}><ChevronLeftIcon /></button>
          <button type="button" aria-label="Data berikutnya" disabled={!hasNext} onClick={onNext} className={`${iconButton} ${hasNext ? "" : "cursor-not-allowed opacity-50"}`}><ChevronRightIcon /></button>
          <button type="button" aria-label="Aksi referensi belum tersedia" disabled className={`${iconButton} cursor-not-allowed opacity-50`}><ExpandIcon /></button>
          <button type="button" aria-label="Tutup detail" onClick={onClose} className={iconButton}>×</button>
        </div>
      </div>

      <div className="space-y-4 p-5 sm:p-8">
        <DetailField label="Tanggal" value={formatDate(item.date)} />
        <DetailField label="Timestamp" value={item.timestamp} />
        <DetailField label="Email" value={item.email} />
        <DetailField label="Hari" value={item.day} withAction />
        <DetailField label="Nama Petugas" value={item.officer} />
        <DetailField label="Waktu Mulai" value={item.startTime} />
        <DetailField label="Waktu Selesai" value={item.endTime} />
        <DetailField label="Nama Kegiatan" value={item.activity} />
        <DetailField label="Catatan" value={item.departureNote} />
        <DetailField label="Catatan" value={item.waitingNote} />
        <DetailField label="Catatan" value={item.bridgeNote} />
        <DetailField label="Catatan" value={item.arrivalNote} />
        <DetailField label="Catatan" value={item.cctvNote} />
        <DetailField label="Keterangan Tambahan" value={item.additionalNote || "—"} />
        <div>
          <p className="text-xs text-slate-500">Dokumentasi</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {item.documentation.length ? item.documentation.map((media) => <DocumentationPreview key={media.url} media={media} className="aspect-square w-full rounded-md" />) : <p className="text-sm text-slate-500">—</p>}
          </div>
        </div>
      </div>
    </article>
  );
}

function SweepingDrawer({
  mode,
  form,
  formError,
  onChange,
  onDateChange,
  onDocumentationChange,
  onCancel,
  onSubmit,
}: {
  mode: "add" | "edit";
  form: SweepingForm;
  formError: string | null;
  onChange: <K extends keyof SweepingForm>(field: K, value: SweepingForm[K]) => void;
  onDateChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onDocumentationChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45">
      <section className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Tutup form" onClick={onCancel} className="text-2xl leading-none text-slate-500 hover:text-slate-800">×</button>
            <h2 className="text-base font-semibold text-slate-900">{mode === "add" ? "A Log Penyisiran Form" : "Edit Log Penyisiran Form"}</h2>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className="rounded-md border border-red-400 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-50">Cancel</button>
            <button type="submit" form="sweeping-form" className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600">Save</button>
          </div>
        </div>

        <form id="sweeping-form" onSubmit={onSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-10">
          {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}
          <InputField label="Timestamp" required type="datetime-local" value={form.timestamp} onChange={(event) => onChange("timestamp", event.target.value)} />
          <InputField label="Email" type="email" placeholder="nama@email.com" value={form.email} onChange={(event) => onChange("email", event.target.value)} />
          <InputField label="Tanggal" type="date" value={form.date} onChange={onDateChange} />
          <SegmentField label="Hari" required value={form.day} options={days} onChange={(value) => onChange("day", value)} />
          <SelectField label="Nama Petugas" required value={form.officer} options={["Unit Avsec"]} onChange={(value) => onChange("officer", value)} />
          <InputField label="Waktu Mulai" required type="time" value={form.startTime} onChange={(event) => onChange("startTime", event.target.value)} />
          <InputField label="Waktu Selesai" required type="time" value={form.endTime} onChange={(event) => onChange("endTime", event.target.value)} />
          <SegmentField label="Nama Kegiatan" required value={form.activity} options={activities} onChange={(value) => onChange("activity", value)} />

          <FormSection title="Ruang Keberangkatan">
            <TextAreaField label="Catatan" required value={form.departureNote} onChange={(event) => onChange("departureNote", event.target.value)} />
          </FormSection>
          <FormSection title="Ruang Tunggu">
            <TextAreaField label="Catatan" required value={form.waitingNote} onChange={(event) => onChange("waitingNote", event.target.value)} />
          </FormSection>
          <FormSection title="Fix Bridge">
            <TextAreaField label="Catatan" required value={form.bridgeNote} onChange={(event) => onChange("bridgeNote", event.target.value)} />
          </FormSection>
          <FormSection title="Ruang Kedatangan">
            <TextAreaField label="Catatan" required value={form.arrivalNote} onChange={(event) => onChange("arrivalNote", event.target.value)} />
          </FormSection>
          <FormSection title="Control CCTV">
            <TextAreaField label="Catatan" required value={form.cctvNote} onChange={(event) => onChange("cctvNote", event.target.value)} />
          </FormSection>
          <TextAreaField label="Keterangan Tambahan" value={form.additionalNote} onChange={(event) => onChange("additionalNote", event.target.value)} />
          <MediaUploadField media={form.documentation} onChange={onDocumentationChange} />
        </form>
      </section>
    </div>
  );
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="space-y-3"><legend className="text-base font-medium text-slate-800">{title}</legend>{children}</fieldset>;
}

function InputField({
  label,
  required = false,
  type = "text",
  placeholder,
  value,
  onChange,
}: {
  label: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return <label className="block text-sm text-slate-600">{label}{required && <span className="ml-1 text-red-500">*</span>}<input required={required} type={type} placeholder={placeholder} value={value} onChange={onChange} className={fieldClassName} /></label>;
}

function TextAreaField({
  label,
  required = false,
  value,
  onChange,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
}) {
  return <label className="block text-sm text-slate-600">{label}{required && <span className="ml-1 text-red-500">*</span>}<textarea required={required} rows={3} value={value} onChange={onChange} className={fieldClassName} /></label>;
}

function SelectField({
  label,
  required = false,
  value,
  options,
  onChange,
}: {
  label: string;
  required?: boolean;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return <label className="block text-sm text-slate-600">{label}{required && <span className="ml-1 text-red-500">*</span>}<select required={required} value={value} onChange={(event) => onChange(event.target.value)} className={fieldClassName}>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}

function SegmentField({
  label,
  required = false,
  value,
  options,
  onChange,
}: {
  label: string;
  required?: boolean;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return <fieldset><legend className="text-sm text-slate-600">{label}{required && <span className="ml-1 text-red-500">*</span>}</legend><div className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-4">{options.map((option) => <button type="button" key={option} onClick={() => onChange(option)} className={`border px-2 py-2.5 text-sm transition ${value === option ? "border-red-400 bg-red-50 text-red-600" : "border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>{option}</button>)}</div></fieldset>;
}

function MediaUploadField({
  media,
  onChange,
}: {
  media: Documentation[];
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return <label className="block text-sm text-slate-600">Dokumentasi<input type="file" accept="image/*" multiple onChange={onChange} className="mt-2 block w-full cursor-pointer rounded-md border border-slate-300 bg-white text-sm text-slate-500 file:mr-3 file:border-0 file:border-r file:border-slate-300 file:bg-slate-50 file:px-3 file:py-2.5" />{media.length > 0 && <div className="mt-3 grid grid-cols-3 gap-2">{media.map((item) => <DocumentationPreview key={item.url} media={item} className="aspect-square w-full rounded-md" />)}</div>}</label>;
}

function DocumentationPreview({ media, className }: { media?: Documentation; className: string }) {
  return media ? <div role="img" aria-label={media.name} className={`bg-cover bg-center bg-no-repeat ${className}`} style={{ backgroundImage: `url("${media.url}")` }} /> : <div className={`flex items-center justify-center bg-slate-100 text-slate-400 ${className}`}><CameraIcon /></div>;
}

function DetailField({ label, value, withAction = false }: { label: string; value: string; withAction?: boolean }) {
  return <div><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 flex items-center justify-between text-sm text-slate-800">{value || "—"}{withAction && <CircleArrowIcon />}</dd></div>;
}

const fieldClassName = "mt-2 block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";
const iconButton = "rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800";

function formatDate(value: string) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

function capitalize(value: string) {
  return value ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : value;
}

function CameraIcon() {
  return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M9 4.5 10.2 3h3.6L15 4.5h3A2.5 2.5 0 0 1 20.5 7v9A2.5 2.5 0 0 1 18 18.5H6A2.5 2.5 0 0 1 3.5 16V7A2.5 2.5 0 0 1 6 4.5h3ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0 1.8a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4Z" /></svg>;
}

function TrashIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function EditIcon() {
  return <svg aria-hidden="true" className="inline-block h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m14 5 5 5M5 19l3.5-.8L18 8.7a2.1 2.1 0 0 0-3-3L5.5 15.2 5 19Z" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function MailIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3.5" y="5" width="17" height="14" rx="1.5" /><path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function CircleArrowIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="8.5" /><path d="m10 8 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function FilterIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" /></svg>;
}

function CheckSquareIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function ChevronLeftIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m14 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function ChevronRightIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m10 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function ExpandIcon() {
  return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M8 4H4v4M16 4h4v4M8 20H4v-4M20 16v4h-4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
