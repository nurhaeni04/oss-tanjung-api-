"use client";

import { useState } from "react";
import type { ReactNode } from "react";

type DamageLevel = "" | "RINGAN" | "SEDANG" | "BERAT";

type InspectionForm = {
  id: string;
  sheetNumber: number;
  date: string;
  examiner: string;
  damageTypes: Record<string, string>;
  damageLevels: Record<string, DamageLevel>;
};

const sections = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9", "A10", "APN", "B1", "B2"];
const damageLevels: Exclude<DamageLevel, "">[] = ["RINGAN", "SEDANG", "BERAT"];

const initialForm: InspectionForm = {
  id: "e2ad6dbb",
  sheetNumber: 10,
  date: "",
  examiner: "",
  damageTypes: Object.fromEntries(sections.map((section) => [section, ""])),
  damageLevels: Object.fromEntries(sections.map((section) => [section, ""])) as Record<string, DamageLevel>,
};

export default function KondisiKonstruksiPerkerasanPage() {
  const [form, setForm] = useState<InspectionForm>(initialForm);
  const [isOpen, setIsOpen] = useState(false);
  const [nextMessage, setNextMessage] = useState(false);

  function openForm() {
    setNextMessage(false);
    setIsOpen(true);
  }

  function updateDamageLevel(section: string, value: DamageLevel) {
    setForm((current) => ({
      ...current,
      damageLevels: { ...current.damageLevels, [section]: value },
    }));
  }

  function changeSheetNumber(amount: number) {
    setForm((current) => ({
      ...current,
      sheetNumber: Math.max(0, current.sheetNumber + amount),
    }));
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>BANGLAND AAB</span>
            <span aria-hidden="true">›</span>
            <span className="font-medium text-slate-700">Kondisi Konstruksi Perkerasan</span>
          </div>
          <button type="button" onClick={openForm} className={addButton}>+ Add</button>
        </div>
      </div>

      {isOpen && (
        <ConstructionDrawer
          form={form}
          nextMessage={nextMessage}
          onBack={() => setIsOpen(false)}
          onNext={() => setNextMessage(true)}
          onSheetNumberChange={changeSheetNumber}
          onIdChange={(id) => setForm((current) => ({ ...current, id }))}
          onDateChange={(date) => setForm((current) => ({ ...current, date }))}
          onExaminerChange={(examiner) => setForm((current) => ({ ...current, examiner }))}
          onDamageLevelChange={updateDamageLevel}
        />
      )}
    </section>
  );
}

function ConstructionDrawer({
  form,
  nextMessage,
  onBack,
  onNext,
  onSheetNumberChange,
  onIdChange,
  onDateChange,
  onExaminerChange,
  onDamageLevelChange,
}: {
  form: InspectionForm;
  nextMessage: boolean;
  onBack: () => void;
  onNext: () => void;
  onSheetNumberChange: (amount: number) => void;
  onIdChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onExaminerChange: (value: string) => void;
  onDamageLevelChange: (section: string, value: DamageLevel) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          <button type="button" aria-label="Kembali" onClick={onBack} className={iconButton}>
            <BackIcon />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">
            B FORM KONDISI KONSTRUKSI PERKERA Form
          </h1>
          <button type="button" onClick={onBack} className={cancelButton}>Cancel</button>
          <button type="button" onClick={onNext} className={nextButton}>Next <span aria-hidden="true">›</span></button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-10">
          <div className="space-y-6">
            <label className={fieldLabel}>
              ID*
              <input
                type="text"
                value={form.id}
                onChange={(event) => onIdChange(event.target.value)}
                className={inputStyle}
              />
            </label>

            <div>
              <p className={fieldLabel}>NO. LEMBAR</p>
              <div className="mt-1 flex items-center rounded-md border border-slate-300">
                <input type="number" value={form.sheetNumber} readOnly className="min-w-0 flex-1 px-3 py-2 text-sm text-slate-800 outline-none" />
                <button type="button" aria-label="Kurangi nomor lembar" onClick={() => onSheetNumberChange(-1)} className={stepperButton}>−</button>
                <button type="button" aria-label="Tambah nomor lembar" onClick={() => onSheetNumberChange(1)} className={stepperButton}>+</button>
              </div>
            </div>

            <label className={fieldLabel}>
              TANGGAL
              <input type="date" value={form.date} onChange={(event) => onDateChange(event.target.value)} placeholder="mm/dd/yyyy" className={inputStyle} />
            </label>

            <h2 className="text-sm font-medium text-slate-800">AREA PENGAMATAN: RUNWAY 12-30, TAXIWAY dan APRON</h2>

            <label className={fieldLabel}>
              PERSONIL PEMERIKSA
              <select value={form.examiner} onChange={(event) => onExaminerChange(event.target.value)} disabled className={`${inputStyle} cursor-not-allowed text-slate-400`}>
                <option value="">Opsi belum dikonfigurasi</option>
              </select>
            </label>

            {sections.map((section) => (
              <DamageSection
                key={section}
                section={section}
                level={form.damageLevels[section]}
                onLevelChange={onDamageLevelChange}
              />
            ))}

            {nextMessage && (
              <p className="rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-600">
                Tahap berikutnya belum tersedia pada referensi yang dianalisis.
              </p>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

function DamageSection({
  section,
  level,
  onLevelChange,
}: {
  section: string;
  level: DamageLevel;
  onLevelChange: (section: string, value: DamageLevel) => void;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-medium text-slate-800">{section}</h2>
      <div>
        <p className={fieldTitle}>JENIS KERUSAKAN</p>
        <button type="button" disabled aria-label={`Jenis kerusakan ${section}`} className={damageTypeButton}>
          <span />
          <PlusIcon />
        </button>
      </div>
      <div>
        <p className={fieldTitle}>TINGKAT KERUSAKAN</p>
        <div className="mt-1 grid grid-cols-3 gap-2">
          {damageLevels.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onLevelChange(section, option)}
              className={segmentedButton(level === option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const fieldTitle = "text-[10px] font-medium text-slate-600";
const iconButton = "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const nextButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";
const stepperButton = "px-2 text-xl leading-none text-slate-600 hover:text-slate-900";
const damageTypeButton = "mt-1 flex w-full items-center justify-between rounded-md border border-slate-300 px-3 py-2 text-slate-400";
const segmentedButton = (active: boolean) => `rounded-sm border px-3 py-2 text-xs ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}

function BackIcon() {
  return <Icon><path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>;
}

function PlusIcon() {
  return <Icon><path d="M12 5v14M5 12h14" strokeLinecap="round" /></Icon>;
}
