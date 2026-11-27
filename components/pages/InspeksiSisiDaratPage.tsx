"use client";

import { FormEvent, useState } from "react";
import type { ReactNode } from "react";

type Condition = "" | "Baik" | "Sedang" | "Rusak";

type InspectionForm = {
  day: string;
  date: string;
  time: string;
  weather: string;
  location: string;
  building: string;
  conditions: Record<string, Condition>;
  followUps: Record<string, string>;
  notes: Record<string, string>;
};

const facilitySections = ["Dinding", "ACP", "Gypsum", "Kaca", "Pintu", "Kursi", "Toilet", "Konstruksi"];
const sectionsWithNotes = facilitySections.slice(0, 7);
const emptyForm: InspectionForm = {
  day: "",
  date: "",
  time: "",
  weather: "",
  location: "",
  building: "",
  conditions: Object.fromEntries(facilitySections.map((section) => [section, ""])) as Record<string, Condition>,
  followUps: Object.fromEntries(facilitySections.map((section) => [section, ""])),
  notes: Object.fromEntries(sectionsWithNotes.map((section) => [section, ""])),
};

const weatherOptions = ["Cerah", "Mendung", "Hujan"];
const conditionOptions: Exclude<Condition, "">[] = ["Baik", "Sedang", "Rusak"];

export default function InspeksiSisiDaratPage() {
  const [form, setForm] = useState<InspectionForm>(emptyForm);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedForm, setSavedForm] = useState<InspectionForm | null>(null);

  function openForm() {
    setForm({ ...emptyForm, conditions: { ...emptyForm.conditions }, followUps: { ...emptyForm.followUps }, notes: { ...emptyForm.notes } });
    setError("This entry is invalid");
    setIsOpen(true);
  }

  function updateText(field: "day" | "date" | "time" | "weather" | "location" | "building", value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (field === "date") setError(null);
  }

  function updateCondition(section: string, value: Condition) {
    setForm((current) => ({
      ...current,
      conditions: { ...current.conditions, [section]: value },
    }));
  }

  function updateFollowUp(section: string, value: string) {
    setForm((current) => ({
      ...current,
      followUps: { ...current.followUps, [section]: value },
    }));
  }

  function updateNote(section: string, value: string) {
    setForm((current) => ({
      ...current,
      notes: { ...current.notes, [section]: value },
    }));
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.date) {
      setError("This entry is invalid");
      return;
    }
    setSavedForm({
      ...form,
      conditions: { ...form.conditions },
      followUps: { ...form.followUps },
      notes: { ...form.notes },
    });
    setIsOpen(false);
  }

  function closeForm() {
    setForm(savedForm ? cloneForm(savedForm) : { ...emptyForm, conditions: { ...emptyForm.conditions }, followUps: { ...emptyForm.followUps }, notes: { ...emptyForm.notes } });
    setError(null);
    setIsOpen(false);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>BANGLAND AAB</span>
            <span aria-hidden="true">›</span>
            <span className="font-medium text-slate-700">Inspeksi Sisi Darat</span>
          </div>
            <button type="button" onClick={openForm} className={addButton}>+ Add</button>
        </div>
      </div>

      {isOpen && (
        <InspectionDrawer
          form={form}
          error={error}
          onBack={closeForm}
          onSubmit={saveForm}
          onTextChange={updateText}
          onConditionChange={updateCondition}
          onFollowUpChange={updateFollowUp}
          onNoteChange={updateNote}
        />
      )}
    </section>
  );
}

function InspectionDrawer({
  form,
  error,
  onBack,
  onSubmit,
  onTextChange,
  onConditionChange,
  onFollowUpChange,
  onNoteChange,
}: {
  form: InspectionForm;
  error: string | null;
  onBack: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onTextChange: (field: "day" | "date" | "time" | "weather" | "location" | "building", value: string) => void;
  onConditionChange: (section: string, value: Condition) => void;
  onFollowUpChange: (section: string, value: string) => void;
  onNoteChange: (section: string, value: string) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          <button type="button" aria-label="Kembali" onClick={onBack} className={iconButton}><BackIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B FORM 1 LEMBAR INSPEKSI SISI DARAT Form</h1>
          <button type="button" onClick={onBack} className={cancelButton}>Cancel</button>
          <button type="submit" form="inspection-form" className={saveButton}>Save</button>
        </div>

        <form id="inspection-form" onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
            <SelectField label="Hari" value={form.day} onChange={(value) => onTextChange("day", value)} />
            <label className={fieldLabel}>
              Tanggal*
              <input type="date" value={form.date} onChange={(event) => onTextChange("date", event.target.value)} placeholder="mm/dd/yyyy" className={inputStyle} />
              {error && <span className="mt-1 flex items-center gap-1 text-xs text-red-500"><ErrorIcon />{error}</span>}
            </label>
            <label className={fieldLabel}>
              Jam
              <input type="time" value={form.time} onChange={(event) => onTextChange("time", event.target.value)} className={inputStyle} />
            </label>
            <SegmentedField label="Cuaca" options={weatherOptions} value={form.weather} onChange={(value) => onTextChange("weather", value)} />
            <SelectField label="Lokasi" value={form.location} onChange={(value) => onTextChange("location", value)} />
            <SelectField label="Gedung" value={form.building} onChange={(value) => onTextChange("building", value)} />

            {facilitySections.map((section) => (
              <FacilityField
                key={section}
                section={section}
                condition={form.conditions[section]}
                followUp={form.followUps[section]}
                note={form.notes[section]}
                showNote={sectionsWithNotes.includes(section)}
                onConditionChange={onConditionChange}
                onFollowUpChange={onFollowUpChange}
                onNoteChange={onNoteChange}
              />
            ))}
          </div>
        </form>
      </aside>
    </div>
  );
}

function SelectField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className={fieldLabel}>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className={inputStyle}>
        <option value="">Opsi belum dikonfigurasi</option>
      </select>
    </label>
  );
}

function SegmentedField({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <div className="mt-1 grid grid-cols-3 gap-2">
        {options.map((option) => (
          <button key={option} type="button" onClick={() => onChange(option)} className={segmentedButton(value === option)}>{option}</button>
        ))}
      </div>
    </div>
  );
}

function FacilityField({
  section,
  condition,
  followUp,
  note,
  showNote,
  onConditionChange,
  onFollowUpChange,
  onNoteChange,
}: {
  section: string;
  condition: Condition;
  followUp: string;
  note: string;
  showNote: boolean;
  onConditionChange: (section: string, value: Condition) => void;
  onFollowUpChange: (section: string, value: string) => void;
  onNoteChange: (section: string, value: string) => void;
}) {
  return (
    <section>
      <SegmentedField label={section} options={conditionOptions} value={condition} onChange={(value) => onConditionChange(section, value as Condition)} />
      <label className={`${fieldLabel} mt-4`}>
        Tindak Lanjut
        <input type="text" value={followUp} onChange={(event) => onFollowUpChange(section, event.target.value)} className={inputStyle} />
      </label>
      {showNote && (
        <label className={`${fieldLabel} mt-4`}>
          Keterangan
          <input type="text" value={note} onChange={(event) => onNoteChange(section, event.target.value)} className={inputStyle} />
        </label>
      )}
    </section>
  );
}

function cloneForm(form: InspectionForm): InspectionForm {
  return {
    ...form,
    conditions: { ...form.conditions },
    followUps: { ...form.followUps },
    notes: { ...form.notes },
  };
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const iconButton = "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";
const segmentedButton = (active: boolean) => `rounded-sm border px-3 py-2 text-sm ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">{children}</svg>;
}

function BackIcon() {
  return <Icon><path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>;
}

function ErrorIcon() {
  return <Icon><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" strokeLinecap="round" /></Icon>;
}
