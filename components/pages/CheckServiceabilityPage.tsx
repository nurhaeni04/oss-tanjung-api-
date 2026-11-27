"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";

type ServiceabilityCard = {
  id: string;
  primary: string;
  secondary: string;
  person?: string;
  avatar: "person" | "landscape" | "none";
};

type ServiceabilityForm = {
  id: string;
  timestamp: string;
  email: string;
  day: string;
  date: string;
  officer1: string;
  officer2: string;
  temperature: number;
  visibility: number;
  windSpeed: string;
  pavement: string;
};

const cards: ServiceabilityCard[] = [
  { id: "f7299d2e", primary: "24 Agustus 2026", secondary: "Nurul Auliah", person: "Nur Afiah", avatar: "person" },
  { id: "eef4789", primary: "31 Agustus 2026", secondary: "auliah", avatar: "landscape" },
  { id: "a072baec", primary: "46272", secondary: "bagus", avatar: "none" },
  { id: "c4ffd290", primary: "46275", secondary: "auliah", avatar: "none" },
];

const initialForm: ServiceabilityForm = {
  id: "a2c67d20",
  timestamp: "11/09/2026 10:44:49 AM",
  email: "nrafrim@gmail.com",
  day: "",
  date: "9 November 2026",
  officer1: "",
  officer2: "",
  temperature: 0,
  visibility: 0,
  windSpeed: "",
  pavement: "",
};

export default function CheckServiceabilityPage() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<ServiceabilityForm>(initialForm);

  const visibleCards = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return cards;
    return cards.filter((card) =>
      [card.id, card.primary, card.secondary, card.person].filter(Boolean).join(" ").toLowerCase().includes(normalized),
    );
  }, [query]);

  function openForm() {
    setForm({ ...initialForm });
    setIsOpen(true);
  }

  function updateField<K extends keyof ServiceabilityForm>(field: K, value: ServiceabilityForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <span>BANGLAND AAB</span>
            <span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">Check Serviceability</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Tambah serviceability" onClick={openForm} className={addButton}>+ Add</button>
            <button type="button" aria-label="Filter" disabled className={iconButton}><FilterIcon /></button>
          </div>
        </div>

        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <label className="relative block max-w-md">
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Check Serviceability"
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
            />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {visibleCards.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-md bg-white text-sm text-slate-500">Tidak ada data yang cocok.</div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleCards.map((card) => <ServiceabilityCardView key={card.id} card={card} />)}
            </div>
          )}
        </div>
      </div>

      {isOpen && (
        <ServiceabilityDrawer
          form={form}
          onChange={updateField}
          onClose={() => setIsOpen(false)}
        />
      )}
    </section>
  );
}

function ServiceabilityCardView({ card }: { card: ServiceabilityCard }) {
  return (
    <article className="flex min-h-[324px] flex-col rounded-sm border border-slate-300 bg-white p-3">
      <div className="flex items-start gap-2">
        {card.avatar === "person" && <Avatar><UserIcon /></Avatar>}
        {card.avatar === "landscape" && <Avatar><LandscapeIcon /></Avatar>}
        <div className="min-w-0">
          {card.person && <p className="text-xs font-semibold text-slate-800">{card.person}</p>}
          <p className="text-[11px] text-slate-500">{card.id}</p>
        </div>
      </div>
      <div className="mt-auto">
        <p className="text-base text-slate-800">{card.primary}</p>
        <p className="mt-1 text-xs text-slate-500">{card.secondary}</p>
        <div className="mt-9 flex items-end justify-between gap-2">
          <div className="flex items-end gap-3 text-[10px] font-medium text-red-500">
            <button type="button" disabled className="cursor-not-allowed">ADD</button>
            <button type="button" disabled className="max-w-20 text-left leading-4 cursor-not-allowed">COMPOSE EMAIL (EMAIL)</button>
          </div>
          <div className="flex gap-3 text-slate-600">
            <button type="button" aria-label={`Edit ${card.id}`} disabled className="cursor-not-allowed"><EditIcon /></button>
            <button type="button" aria-label={`Hapus ${card.id}`} disabled className="cursor-not-allowed"><TrashIcon /></button>
          </div>
        </div>
      </div>
    </article>
  );
}

function ServiceabilityDrawer({
  form,
  onChange,
  onClose,
}: {
  form: ServiceabilityForm;
  onChange: <K extends keyof ServiceabilityForm>(field: K, value: ServiceabilityForm[K]) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
          <button type="button" aria-label="Tutup" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B Form Data Serviceability Inspection Form</h1>
          <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
          <button type="button" disabled className={nextButton}>Next <span aria-hidden="true">›</span></button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
          <TextField label="id*" value={form.id} onChange={(value) => onChange("id", value)} />
          <TextField label="Timestamp" value={form.timestamp} onChange={(value) => onChange("timestamp", value)} icon={<CalendarIcon />} muted />
          <TextField label="Email" value={form.email} onChange={(value) => onChange("email", value)} />
          <label className={fieldLabel}>Hari<select value={form.day} onChange={(event) => onChange("day", event.target.value)} className={inputStyle}><option value="" /></select></label>
          <TextField label="Tanggal" value={form.date} onChange={(value) => onChange("date", value)} />
          <TextField label="Nama Petugas 1" value={form.officer1} onChange={(value) => onChange("officer1", value)} />
          <TextField label="Nama Petugas 2" value={form.officer2} onChange={(value) => onChange("officer2", value)} />
          <StepperField label="Temperatur (dalam Celcius)" value={form.temperature} onChange={(value) => onChange("temperature", value)} />
          <StepperField label="Visibilitas (dalam KM)" value={form.visibility} onChange={(value) => onChange("visibility", value)} />
          <TextField label="Kecepatan Angin (dalam Knot)" value={form.windSpeed} onChange={(value) => onChange("windSpeed", value)} />
          <TextField label="Jenis Perkerasan / PCN" value={form.pavement} onChange={(value) => onChange("pavement", value)} icon={<PlusIcon />} />
        </div>
      </aside>
    </div>
  );
}

function TextField({ label, value, onChange, icon, muted = false }: { label: string; value: string; onChange: (value: string) => void; icon?: ReactNode; muted?: boolean }) {
  return (
    <label className={fieldLabel}>
      {label}
      <span className="relative mt-1 block">
        <input type="text" value={value} onChange={(event) => onChange(event.target.value)} className={`${inputStyle} ${icon ? "pr-10" : ""} ${muted ? "text-slate-400" : ""}`} />
        {icon && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">{icon}</span>}
      </span>
    </label>
  );
}

function StepperField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <div className="mt-1 flex items-center rounded-md border border-slate-300">
        <input type="number" value={value} readOnly className="min-w-0 flex-1 px-3 py-2 text-sm text-slate-800 outline-none" />
        <button type="button" aria-label={`Kurangi ${label}`} onClick={() => onChange(value - 1)} className={stepperButton}>−</button>
        <button type="button" aria-label={`Tambah ${label}`} onClick={() => onChange(value + 1)} className={stepperButton}>+</button>
      </div>
    </div>
  );
}

function Avatar({ children }: { children: ReactNode }) {
  return <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-slate-600">{children}</span>;
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const iconButton = "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const nextButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-80";
const stepperButton = "px-2 text-xl leading-none text-slate-600 hover:text-slate-900";

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}
function SearchIcon() { return <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></Icon></span>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
function CalendarIcon() { return <Icon><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 9h16" /></Icon>; }
function PlusIcon() { return <Icon><path d="M12 5v14M5 12h14" strokeLinecap="round" /></Icon>; }
function EditIcon() { return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function UserIcon() { return <Icon><circle cx="12" cy="8" r="3" /><path d="M5 20a7 7 0 0 1 14 0" /></Icon>; }
function LandscapeIcon() { return <Icon><circle cx="17" cy="7" r="2" /><path d="m4 18 5-6 4 4 2-2 5 4M4 5h16v14H4z" /></Icon>; }
