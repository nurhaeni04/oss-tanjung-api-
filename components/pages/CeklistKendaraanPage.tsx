"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import {
  RecordSelectionCheckbox,
  SelectionModeButton,
  useSelectionMode,
} from "@/components/pages/avsec/SelectionControls";

const conditionOptions = ["B", "TB", "BK", "R"] as const;
type ConditionValue = (typeof conditionOptions)[number];

type ChecklistItem = {
  id: number;
  timestamp: string;
  email: string;
  date: string;
  day: string;
  time: string;
  oldOfficer: string;
  newOfficer: string;
  vehicle: "Roda Dua" | "Roda Empat";
  policeNumber: string;
  fuelBefore: string;
  fuelAfter: string;
  exteriorCleanliness: ConditionValue;
  interiorCleanliness: string;
  rotaryLamp: ConditionValue;
  siren: ConditionValue;
  loudspeaker: ConditionValue;
  engineCleanliness: ConditionValue;
  wiperWater: ConditionValue;
  battery: ConditionValue;
  oil: ConditionValue;
  radiatorWater: ConditionValue;
  vest: ConditionValue;
  flashlight: ConditionValue;
  tools: ConditionValue;
  notes: string;
};

type ChecklistForm = Omit<ChecklistItem, "id" | "policeNumber">;

const dayOptions = ["Senin", "Selasa", "Rabu", "Kamis", "Jum’at", "Sabtu", "Minggu"];
const emptyForm: ChecklistForm = {
  timestamp: "",
  email: "",
  date: "",
  day: "",
  time: "",
  oldOfficer: "",
  newOfficer: "",
  vehicle: "Roda Dua",
  fuelBefore: "",
  fuelAfter: "",
  exteriorCleanliness: "B",
  interiorCleanliness: "",
  rotaryLamp: "B",
  siren: "B",
  loudspeaker: "B",
  engineCleanliness: "B",
  wiperWater: "B",
  battery: "B",
  oil: "B",
  radiatorWater: "B",
  vest: "B",
  flashlight: "B",
  tools: "B",
  notes: "",
};

const demoItems: ChecklistItem[] = [
  {
    id: 1,
    timestamp: "06:33",
    email: "demo.checklist@example.com",
    date: "2026-10-31",
    day: "Jum’at",
    time: "06:33",
    oldOfficer: "Petugas Demo Lama",
    newOfficer: "Petugas Demo Baru",
    vehicle: "Roda Dua",
    policeNumber: "—",
    fuelBefore: "4 kotak",
    fuelAfter: "4 kotak",
    exteriorCleanliness: "TB",
    interiorCleanliness: "Baik",
    rotaryLamp: "B",
    siren: "B",
    loudspeaker: "B",
    engineCleanliness: "B",
    wiperWater: "B",
    battery: "B",
    oil: "B",
    radiatorWater: "B",
    vest: "B",
    flashlight: "B",
    tools: "B",
    notes: "Data demo untuk pengujian tampilan.",
  },
  {
    id: 2,
    timestamp: "17:47",
    email: "demo.checklist@example.com",
    date: "2026-10-31",
    day: "Jum’at",
    time: "17:47",
    oldOfficer: "Petugas Demo Lama",
    newOfficer: "Petugas Demo Baru",
    vehicle: "Roda Empat",
    policeNumber: "—",
    fuelBefore: "3 kotak",
    fuelAfter: "3 kotak",
    exteriorCleanliness: "B",
    interiorCleanliness: "Baik",
    rotaryLamp: "B",
    siren: "B",
    loudspeaker: "B",
    engineCleanliness: "B",
    wiperWater: "B",
    battery: "B",
    oil: "B",
    radiatorWater: "B",
    vest: "B",
    flashlight: "B",
    tools: "B",
    notes: "Data demo untuk pengujian tampilan.",
  },
  {
    id: 3,
    timestamp: "08:22",
    email: "demo.checklist@example.com",
    date: "2026-10-30",
    day: "Kamis",
    time: "08:22",
    oldOfficer: "Petugas Demo Lama",
    newOfficer: "Petugas Demo Baru",
    vehicle: "Roda Dua",
    policeNumber: "—",
    fuelBefore: "4 kotak",
    fuelAfter: "4 kotak",
    exteriorCleanliness: "B",
    interiorCleanliness: "Baik",
    rotaryLamp: "B",
    siren: "B",
    loudspeaker: "B",
    engineCleanliness: "B",
    wiperWater: "B",
    battery: "B",
    oil: "B",
    radiatorWater: "B",
    vest: "B",
    flashlight: "B",
    tools: "B",
    notes: "Data demo untuk pengujian tampilan.",
  },
];

export default function CeklistKendaraanPage() {
  const [items, setItems] = useState<ChecklistItem[]>(demoItems);
  const selection = useSelectionMode<number>();
  const [selectedId, setSelectedId] = useState<number | null>(demoItems[0]?.id ?? null);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<ChecklistForm>(emptyForm);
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
    if (!form.timestamp || !form.date || !form.oldOfficer || !form.vehicle) {
      setFormError("Lengkapi seluruh field wajib sebelum menyimpan.");
      return;
    }

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) =>
        current.map((item) =>
          item.id === selectedId ? { ...item, ...form } : item,
        ),
      );
    } else {
      const newItem: ChecklistItem = {
        id: Date.now(),
        ...form,
        policeNumber: "—",
      };
      setItems((current) => [newItem, ...current]);
      setSelectedId(newItem.id);
    }
    setFormMode(null);
    setFormError(null);
  }

  function deleteItem(id: number) {
    if (!window.confirm("Hapus checklist kendaraan yang dipilih?")) return;
    const remaining = items.filter((item) => item.id !== id);
    setItems(remaining);
    setSelectedId((current) => (current === id ? remaining[0]?.id ?? null : current));
  }

  function updateField<K extends keyof ChecklistForm>(field: K, value: ChecklistForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateDate(event: ChangeEvent<HTMLInputElement>) {
    const date = event.target.value;
    const day = date
      ? new Intl.DateTimeFormat("id-ID", { weekday: "long" }).format(
          new Date(`${date}T00:00:00`),
        )
      : "";
    updateField("date", date);
    updateField("day", capitalize(day));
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
            <span className="truncate font-medium text-slate-700">Ceklist Kendaraan</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Filter belum tersedia" disabled className={`${iconButton} cursor-not-allowed opacity-60`}>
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
                Belum ada checklist kendaraan.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {items.map((item) => (
                  <ChecklistRow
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
                Pilih checklist kendaraan untuk melihat detail.
              </div>
            )}
          </section>
        </div>
      </div>

      {formMode && (
        <ChecklistDrawer
          mode={formMode}
          form={form}
          formError={formError}
          onChange={updateField}
          onDateChange={updateDate}
          onCancel={closeForm}
          onSubmit={saveItem}
        />
      )}
    </section>
  );
}

function ChecklistRow({
  item,
  isSelected,
  selectionMode,
  checked,
  onSelect,
  onToggle,
  onEdit,
  onDelete,
}: {
  item: ChecklistItem;
  isSelected: boolean;
  selectionMode: boolean;
  checked: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={`p-3 ${isSelected ? "bg-red-100" : "bg-white"}`}>
      <div className="flex items-start gap-2">
        {selectionMode && <RecordSelectionCheckbox id={item.id} checked={checked} onChange={onToggle} />}
      <button type="button" onClick={onSelect} className="w-full text-left">
        <span className="block text-xs font-semibold text-slate-900">{item.timestamp}</span>
        <span className="mt-1 block text-xs text-slate-600">{formatDate(item.date)}</span>
      </button>
      </div>
      <div className="mt-3 flex justify-end gap-3 text-slate-500">
        <button type="button" aria-label="Hapus checklist" onClick={onDelete} className="hover:text-red-500">
          <TrashIcon />
        </button>
        <button type="button" aria-label="Edit checklist" onClick={onEdit} className="hover:text-blue-600">
          <EditIcon />
        </button>
        <button type="button" aria-label="Kirim email" onClick={() => { if (item.email) window.location.href = `mailto:${item.email}`; else window.alert("Alamat email belum tersedia."); }} className="hover:text-blue-600">
          <MailIcon />
        </button>
        <button type="button" aria-label="Aksi referensi belum tersedia" disabled className="cursor-not-allowed opacity-70">
          <CircleArrowIcon />
        </button>
        <button type="button" aria-label="Aksi referensi belum tersedia" disabled className="cursor-not-allowed opacity-70">
          <CircleArrowIcon />
        </button>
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
  item: ChecklistItem;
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
        <h1 className="text-base font-medium text-slate-800">{item.timestamp}</h1>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Hapus checklist" onClick={onDelete} className={`${iconButton} text-red-500`}>
            <TrashIcon />
          </button>
          <button type="button" onClick={onEdit} className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600">
            <EditIcon /> <span className="ml-1">Edit</span>
          </button>
          <button type="button" aria-label="Data sebelumnya" disabled={!hasPrevious} onClick={onPrevious} className={`${iconButton} ${hasPrevious ? "" : "cursor-not-allowed opacity-50"}`}>
            <ChevronLeftIcon />
          </button>
          <button type="button" aria-label="Data berikutnya" disabled={!hasNext} onClick={onNext} className={`${iconButton} ${hasNext ? "" : "cursor-not-allowed opacity-50"}`}>
            <ChevronRightIcon />
          </button>
          <button type="button" aria-label="Aksi referensi belum tersedia" disabled className={`${iconButton} cursor-not-allowed opacity-50`}>
            <ExpandIcon />
          </button>
          <button type="button" aria-label="Tutup detail" onClick={onClose} className={iconButton}>
            ×
          </button>
        </div>
      </div>

      <div className="space-y-4 p-5 sm:p-8">
        <DetailField label="TimeStamp" value={item.timestamp} />
        <DetailField label="Email" value={item.email} />
        <DetailField label="Tanggal" value={formatDate(item.date)} />
        <DetailField label="Hari" value={item.day} />
        <DetailField label="Waktu" value={item.time} />
        <DetailField label="Petugas Lama" value={item.oldOfficer} withAction />
        <DetailField label="Petugas Baru" value={item.newOfficer} withAction />
        <DetailField label="Kendaraan" value={item.vehicle} />
        <DetailField label="No. Polisi" value={item.policeNumber} />
        <DetailField label="Sebelum Digunakan" value={item.fuelBefore} />
        <DetailField label="Sesudah Digunakan" value={item.fuelAfter} />
        <DetailField label="Kebersihan Bagian Luar" value={item.exteriorCleanliness} />
        <DetailField label="Kebersihan Bagian Dalam" value={item.interiorCleanliness} />
        <DetailField label="Lampu Rotary" value={item.rotaryLamp} />
        <DetailField label="Sirine" value={item.siren} />
        <DetailField label="Pengeras Suara" value={item.loudspeaker} />
        <DetailField label="Kondisi Mesin - Kebersihan" value={item.engineCleanliness} />
        <DetailField label="Air Wiper" value={item.wiperWater} />
        <DetailField label="Aki" value={item.battery} />
        <DetailField label="Oli" value={item.oil} />
        <DetailField label="Air Radiator" value={item.radiatorWater} />
        <DetailField label="Rompi" value={item.vest} />
        <DetailField label="Senter" value={item.flashlight} />
        <DetailField label="Kunci/Tools/Tang/Kawat" value={item.tools} />
        <DetailField label="Catatan" value={item.notes || "—"} />
      </div>
    </article>
  );
}

function ChecklistDrawer({
  mode,
  form,
  formError,
  onChange,
  onDateChange,
  onCancel,
  onSubmit,
}: {
  mode: "add" | "edit";
  form: ChecklistForm;
  formError: string | null;
  onChange: <K extends keyof ChecklistForm>(field: K, value: ChecklistForm[K]) => void;
  onDateChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45">
      <section className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Tutup form" onClick={onCancel} className="text-2xl leading-none text-slate-500 hover:text-slate-800">
              ×
            </button>
            <h2 className="text-base font-semibold text-slate-900">
              {mode === "add" ? "A Checklist Kendaraan Form" : "Edit Checklist Kendaraan Form"}
            </h2>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className="rounded-md border border-red-400 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-50">
              Cancel
            </button>
            <button type="submit" form="checklist-form" className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600">
              Save
            </button>
          </div>
        </div>

        <form id="checklist-form" onSubmit={onSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-10">
          {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}
          <InputField label="TimeStamp" required type="time" value={form.timestamp} onChange={(event) => onChange("timestamp", event.target.value)} />
          <InputField label="Email" type="email" placeholder="nama@email.com" value={form.email} onChange={(event) => onChange("email", event.target.value)} />
          <InputField label="Tanggal" required type="date" value={form.date} onChange={onDateChange} />
          <SegmentField label="Hari" value={form.day} options={dayOptions} onChange={(value) => onChange("day", value)} />
          <InputField label="Waktu" type="time" value={form.time} onChange={(event) => onChange("time", event.target.value)} />
          <SelectField label="Petugas Lama" required value={form.oldOfficer} options={["Petugas Demo Lama", "Petugas Shift Pagi", "Petugas Shift Sore"]} onChange={(value) => onChange("oldOfficer", value)} />
          <SelectField label="Petugas Baru" value={form.newOfficer} options={["Petugas Demo Baru", "Petugas Shift Pagi", "Petugas Shift Sore"]} onChange={(value) => onChange("newOfficer", value)} />
          <SegmentField label="Kendaraan" required value={form.vehicle} options={["Roda Dua", "Roda Empat"]} onChange={(value) => onChange("vehicle", value as ChecklistForm["vehicle"])} />

          <FormSection title="Status BBM">
            <InputField label="Sebelum Digunakan" value={form.fuelBefore} onChange={(event) => onChange("fuelBefore", event.target.value)} />
            <InputField label="Sesudah Digunakan" value={form.fuelAfter} onChange={(event) => onChange("fuelAfter", event.target.value)} />
          </FormSection>

          <FormSection title="Kondisi Fisik">
            <ConditionField label="Kebersihan Bagian Luar" value={form.exteriorCleanliness} onChange={(value) => onChange("exteriorCleanliness", value)} />
            <InputField label="Kebersihan Bagian Dalam" value={form.interiorCleanliness} onChange={(event) => onChange("interiorCleanliness", event.target.value)} />
            <ConditionField label="Lampu Rotary" value={form.rotaryLamp} onChange={(value) => onChange("rotaryLamp", value)} />
            <ConditionField label="Sirine" value={form.siren} onChange={(value) => onChange("siren", value)} />
            <ConditionField label="Pengeras Suara" value={form.loudspeaker} onChange={(value) => onChange("loudspeaker", value)} />
          </FormSection>

          <FormSection title="Kondisi Mesin">
            <ConditionField label="Kebersihan" value={form.engineCleanliness} onChange={(value) => onChange("engineCleanliness", value)} />
            <ConditionField label="Air Wiper" value={form.wiperWater} onChange={(value) => onChange("wiperWater", value)} />
            <ConditionField label="Aki" value={form.battery} onChange={(value) => onChange("battery", value)} />
            <ConditionField label="Oli" value={form.oil} onChange={(value) => onChange("oil", value)} />
            <ConditionField label="Air Radiator" value={form.radiatorWater} onChange={(value) => onChange("radiatorWater", value)} />
          </FormSection>

          <FormSection title="Kelengkapan Lain">
            <ConditionField label="Rompi" value={form.vest} onChange={(value) => onChange("vest", value)} />
            <ConditionField label="Senter" value={form.flashlight} onChange={(value) => onChange("flashlight", value)} />
            <ConditionField label="Kunci/Tools/Tang/Kawat" value={form.tools} onChange={(value) => onChange("tools", value)} />
            <InputField label="Catatan" value={form.notes} onChange={(event) => onChange("notes", event.target.value)} />
          </FormSection>
        </form>
      </section>
    </div>
  );
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-1 text-base font-medium text-slate-800">{title}</legend>
      {children}
    </fieldset>
  );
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
  return (
    <label className="block text-sm text-slate-600">
      {label}{required && <span className="ml-1 text-red-500">*</span>}
      <input required={required} type={type} placeholder={placeholder} value={value} onChange={onChange} className={fieldClassName} />
    </label>
  );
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
  return (
    <label className="block text-sm text-slate-600">
      {label}{required && <span className="ml-1 text-red-500">*</span>}
      <select required={required} value={value} onChange={(event) => onChange(event.target.value)} className={fieldClassName}>
        <option value="" disabled>Pilih {label.toLowerCase()}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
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
  return (
    <fieldset>
      <legend className="text-sm text-slate-600">
        {label}{required && <span className="ml-1 text-red-500">*</span>}
      </legend>
      <div className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-4">
        {options.map((option) => (
          <button
            type="button"
            key={option}
            onClick={() => onChange(option)}
            className={`border px-2 py-2.5 text-sm transition ${value === option ? "border-red-400 bg-red-50 text-red-600" : "border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ConditionField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: ConditionValue;
  onChange: (value: ConditionValue) => void;
}) {
  return <SegmentField label={label} value={value} options={[...conditionOptions]} onChange={(option) => onChange(option as ConditionValue)} />;
}

function DetailField({ label, value, withAction = false }: { label: string; value: string; withAction?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-1 flex items-center justify-between text-sm text-slate-800">
        {value || "—"}
        {withAction && <CircleArrowIcon />}
      </dd>
    </div>
  );
}

const fieldClassName = "mt-2 block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";
const iconButton = "rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800";

function toForm(item: ChecklistItem): ChecklistForm {
  return {
    timestamp: item.timestamp,
    email: item.email,
    date: item.date,
    day: item.day,
    time: item.time,
    oldOfficer: item.oldOfficer,
    newOfficer: item.newOfficer,
    vehicle: item.vehicle,
    fuelBefore: item.fuelBefore,
    fuelAfter: item.fuelAfter,
    exteriorCleanliness: item.exteriorCleanliness,
    interiorCleanliness: item.interiorCleanliness,
    rotaryLamp: item.rotaryLamp,
    siren: item.siren,
    loudspeaker: item.loudspeaker,
    engineCleanliness: item.engineCleanliness,
    wiperWater: item.wiperWater,
    battery: item.battery,
    oil: item.oil,
    radiatorWater: item.radiatorWater,
    vest: item.vest,
    flashlight: item.flashlight,
    tools: item.tools,
    notes: item.notes,
  };
}

function formatDate(value: string) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

function capitalize(value: string) {
  return value ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : value;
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
