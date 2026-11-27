"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";

type LearningCard = {
  id: string;
  title: string;
  image: string;
};

type LearningForm = {
  publishedAt: string;
  title: string;
  texts: string[];
  images: string[];
};

const initialCards: LearningCard[] = [
  { id: "facilities-ground", title: "FASILITAS SISI DARAT", image: "/e-learning-bangland/fasilitas-sisi-darat.png" },
  { id: "facilities-air", title: "FASILITAS SISI UDARA", image: "/e-learning-bangland/fasilitas-sisi-udara.png" },
  { id: "sop", title: "SOP", image: "/e-learning-bangland/sop.png" },
  { id: "regulasi", title: "Regulasi", image: "/e-learning-bangland/regulasi.png" },
  { id: "kampanye", title: "KAMPANYE KESELAMATAN PENERBANGAN", image: "/e-learning-bangland/kampanye-keselamatan-penerbangan.png" },
];

const emptyForm: LearningForm = {
  publishedAt: "",
  title: "",
  texts: Array.from({ length: 10 }, () => ""),
  images: Array.from({ length: 5 }, () => ""),
};

export default function ELearningBanglandPage() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<LearningForm>(emptyForm);
  const [savedForm, setSavedForm] = useState<LearningForm | null>(null);

  const visibleCards = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return initialCards;
    return initialCards.filter((card) => card.title.toLowerCase().includes(normalized));
  }, [query]);

  function openForm() {
    setForm(savedForm ? cloneForm(savedForm) : cloneForm(emptyForm));
    setIsOpen(true);
  }

  function closeForm() {
    setIsOpen(false);
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedForm(cloneForm(form));
    closeForm();
  }

  function updateText(index: number, value: string) {
    setForm((current) => {
      const texts = [...current.texts];
      texts[index] = value;
      return { ...current, texts };
    });
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <span>BANGLAND AAB</span>
            <span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">E-Learning Bangland</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Tambah materi" onClick={openForm} className={addButton}>+ Add</button>
            <button type="button" aria-label="Filter" disabled className={iconButton}><FilterIcon /></button>
            <button type="button" aria-label="Checklist" disabled className={iconButton}><CheckSquareIcon /></button>
          </div>
        </div>

        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <label className="relative block max-w-md">
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search E-Learning Bangland"
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
            />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {visibleCards.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-md bg-white text-sm text-slate-500">Tidak ada materi yang cocok.</div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleCards.map((card) => (
                <article key={card.id} className="overflow-hidden rounded-sm border border-slate-300 bg-white">
                  <img src={card.image} alt="" className="aspect-[1.25] w-full object-cover" />
                  <p className="px-2 py-2 text-xs text-slate-700">{card.title}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {isOpen && <LearningDrawer form={form} onChange={setForm} onTextChange={updateText} onClose={closeForm} onSubmit={saveForm} />}
    </section>
  );
}

function LearningDrawer({
  form,
  onChange,
  onTextChange,
  onClose,
  onSubmit,
}: {
  form: LearningForm;
  onChange: (value: LearningForm) => void;
  onTextChange: (index: number, value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
          <button type="button" aria-label="Tutup form" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B E-LEARNING Form</h1>
          <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
          <button type="submit" form="e-learning-bangland-form" className={saveButton}>Save</button>
        </div>

        <form id="e-learning-bangland-form" onSubmit={onSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
          <label className={fieldLabel}>
            Tanggal Terbit*
            <input required type="text" value={form.publishedAt} onChange={(event) => onChange({ ...form, publishedAt: event.target.value })} placeholder="Published on" className={inputStyle} />
          </label>
          <label className={fieldLabel}>
            Judul
            <input type="text" value={form.title} onChange={(event) => onChange({ ...form, title: event.target.value })} className={inputStyle} />
          </label>
          {form.texts.map((text, index) => (
            <label key={`text-${index}`} className={fieldLabel}>
              {`Text_${index + 1}`}
              <input type="text" value={text} onChange={(event) => onTextChange(index, event.target.value)} className={inputStyle} />
            </label>
          ))}
          {form.images.map((_, index) => (
            <div key={`image-${index}`}>
              <p className={fieldLabel}>{`Images_${index + 1}`}</p>
              <div className="mt-1 flex h-12 items-center justify-center rounded-md border border-slate-300 text-slate-500"><CameraIcon /></div>
            </div>
          ))}
        </form>
      </aside>
    </div>
  );
}

function cloneForm(form: LearningForm): LearningForm {
  return { ...form, texts: [...form.texts], images: [...form.images] };
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const iconButton = "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}
function SearchIcon() { return <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></Icon></span>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CheckSquareIcon() { return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></Icon>; }
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
function CameraIcon() { return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>; }
