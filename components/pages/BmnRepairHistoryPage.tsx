"use client";

import Link from "next/link";
import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  readBmnInactiveItems,
  readBmnRegistrations,
} from "@/components/pages/bmnRegistrationStorage";
import {
  createEmptyRepairStages,
  readBmnRepairHistory,
  writeBmnRepairHistory,
  type BmnRepairHistory,
  type RepairStage,
} from "@/components/pages/bmnRepairHistoryStorage";

type BmnOption = {
  bmnId: string;
  itemName: string;
  brand: string;
  responsibleUnit: string;
};

const initialForm = (): RepairForm => ({
  bmnId: "",
  stages: createEmptyRepairStages(),
});

type RepairForm = {
  bmnId: string;
  stages: RepairStage[];
};

export default function BmnRepairHistoryPage() {
  const [history, setHistory] = useState<BmnRepairHistory[]>([]);
  const [bmnOptions, setBmnOptions] = useState<BmnOption[]>([]);
  const [form, setForm] = useState<RepairForm>(initialForm);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setHistory(readBmnRepairHistory());
        setBmnOptions(readAvailableBmnOptions());
      } catch {
        setHistory([]);
        setBmnOptions([]);
        setError("Data BMN atau riwayat perbaikan tidak dapat dibaca.");
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const selectedBmn = useMemo(
    () => bmnOptions.find((option) => option.bmnId === form.bmnId) ?? null,
    [bmnOptions, form.bmnId],
  );

  function openForm() {
    setForm(initialForm());
    setError("");
    setNotice("");
    setIsDrawerOpen(true);
  }

  function closeForm() {
    setIsDrawerOpen(false);
    setForm(initialForm());
    setError("");
  }

  function updateStage(
    stageIndex: number,
    field: keyof RepairStage,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      stages: current.stages.map((stage, index) =>
        index === stageIndex ? { ...stage, [field]: value } : stage,
      ),
    }));
    setError("");
  }

  function updateDocumentation(
    stageIndex: number,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("Dokumentasi tidak dapat dibaca.");
        return;
      }

      setForm((current) => ({
        ...current,
        stages: current.stages.map((stage, index) =>
          index === stageIndex
            ? {
                ...stage,
                documentationName: file.name,
                documentationData: reader.result as string,
              }
            : stage,
        ),
      }));
      setError("");
    };
    reader.onerror = () => setError("Dokumentasi tidak dapat dibaca.");
    reader.readAsDataURL(file);
  }

  function saveHistory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.bmnId) {
      setError("Id BMN wajib dipilih.");
      return;
    }

    if (!selectedBmn) {
      setError("Id BMN yang dipilih tidak tersedia pada data BMN.");
      return;
    }

    const newHistory: BmnRepairHistory = {
      id: Date.now(),
      bmnId: selectedBmn.bmnId,
      responsibleUnit: selectedBmn.responsibleUnit,
      itemName: selectedBmn.itemName,
      brand: selectedBmn.brand,
      stages: form.stages,
      savedAt: new Date().toISOString(),
    };

    try {
      const updatedHistory = [...history, newHistory];
      writeBmnRepairHistory(updatedHistory);
      setHistory(updatedHistory);
      setIsDrawerOpen(false);
      setForm(initialForm());
      setNotice("History perbaikan berhasil disimpan secara lokal.");
      setError("");
    } catch {
      setError("History valid, tetapi penyimpanan lokal tidak tersedia.");
    }
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Link href="/menu-bmn" className="transition-colors hover:text-blue-600">Menu BMN</Link>
            <span aria-hidden="true">›</span>
            <span className="font-medium text-slate-700">History Perbaikan</span>
          </div>
          <button
            type="button"
            onClick={openForm}
            className="rounded bg-red-500 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600"
          >
            Tambah Riwayat
          </button>
        </header>

        {notice && (
          <p role="status" className="border-b border-emerald-100 bg-emerald-50 px-4 py-2 text-xs text-emerald-700 sm:px-6">
            {notice}
          </p>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto bg-white">
          <div className="grid grid-cols-[1.2fr_1.5fr_1fr] border-b border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600 sm:px-6">
            <span>Unit Penanggung Jawab</span>
            <span>Nama Barang</span>
            <span>Merk</span>
          </div>
          {history.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              Belum ada history perbaikan yang tersimpan.
            </p>
          ) : (
            history.map((record) => (
              <div
                key={record.id}
                className="grid grid-cols-[1.2fr_1.5fr_1fr] border-b border-slate-200 px-4 py-3 text-xs text-slate-600 sm:px-6"
              >
                <span className="truncate">{record.responsibleUnit || "-"}</span>
                <span className="truncate">{record.itemName || "-"}</span>
                <span className="truncate">{record.brand || "-"}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {isDrawerOpen && (
        <RepairHistoryDrawer
          form={form}
          bmnOptions={bmnOptions}
          error={error}
          onChangeBmn={(bmnId) => {
            setForm((current) => ({ ...current, bmnId }));
            setError("");
          }}
          onChangeStage={updateStage}
          onDocumentationChange={updateDocumentation}
          onClose={closeForm}
          onSubmit={saveHistory}
        />
      )}
    </section>
  );
}

function RepairHistoryDrawer({
  form,
  bmnOptions,
  error,
  onChangeBmn,
  onChangeStage,
  onDocumentationChange,
  onClose,
  onSubmit,
}: {
  form: RepairForm;
  bmnOptions: BmnOption[];
  error: string;
  onChangeBmn: (value: string) => void;
  onChangeStage: (index: number, field: keyof RepairStage, value: string) => void;
  onDocumentationChange: (index: number, event: ChangeEvent<HTMLInputElement>) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup History BMN Form"
              className="rounded p-1 text-2xl leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              ×
            </button>
            <h1 className="mr-auto text-base font-medium text-slate-800">
              History BMN Form
            </h1>
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-red-400 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
            >
              Save
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-7 sm:px-12">
            {error && (
              <p role="alert" className="mb-5 rounded bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <label className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-4 text-xs text-slate-600">
              <span>
                Id BMN<span className="ml-1 text-red-500">*</span>
              </span>
              <select
                value={form.bmnId}
                onChange={(event) => onChangeBmn(event.target.value)}
                className={inputClass}
              >
                <option value="">
                  {bmnOptions.length === 0 ? "Data BMN belum tersedia" : "Pilih Id BMN"}
                </option>
                {bmnOptions.map((option) => (
                  <option key={option.bmnId} value={option.bmnId}>
                    {option.bmnId} - {option.itemName}
                  </option>
                ))}
              </select>
            </label>

            <div className="mt-8 space-y-8">
              {form.stages.map((stage, index) => (
                <RepairStageForm
                  key={index}
                  index={index}
                  stage={stage}
                  onChange={onChangeStage}
                  onDocumentationChange={onDocumentationChange}
                />
              ))}
            </div>
          </div>
        </form>
      </aside>
    </div>
  );
}

function RepairStageForm({
  index,
  stage,
  onChange,
  onDocumentationChange,
}: {
  index: number;
  stage: RepairStage;
  onChange: (index: number, field: keyof RepairStage, value: string) => void;
  onDocumentationChange: (index: number, event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <section>
      <h2 className="mb-4 text-sm font-medium text-slate-800">
        Perbaikan {repairOrdinal[index]}
      </h2>
      <div className="space-y-4">
        <RepairField label="Tanggal Perbaikan">
          <input
            type="date"
            value={stage.repairDate}
            onChange={(event) => onChange(index, "repairDate", event.target.value)}
            className={inputClass}
          />
        </RepairField>
        <RepairField label="Uraian Kerusakan">
          <input
            value={stage.damageDescription}
            onChange={(event) => onChange(index, "damageDescription", event.target.value)}
            className={inputClass}
          />
        </RepairField>
        <RepairField label="Langkah Perbaikan">
          <input
            value={stage.repairSteps}
            onChange={(event) => onChange(index, "repairSteps", event.target.value)}
            className={inputClass}
          />
        </RepairField>
        <RepairField label="Kondisi Setelah Perbaikan">
          <input
            value={stage.conditionAfter}
            onChange={(event) => onChange(index, "conditionAfter", event.target.value)}
            className={inputClass}
          />
        </RepairField>
        <RepairField label="Dokumentasi">
          <label className="relative flex min-h-16 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded border border-slate-300 bg-white px-3 text-xs text-slate-600 hover:bg-slate-50">
            {stage.documentationData.startsWith("data:image/") ? (
              <img
                src={stage.documentationData}
                alt={`Dokumentasi ${repairOrdinal[index]}`}
                className="h-16 w-full object-contain"
              />
            ) : (
              <>
                <CameraIcon />
                <span className="max-w-[16rem] truncate">
                  {stage.documentationName || "Pilih dokumentasi"}
                </span>
              </>
            )}
            <input
              type="file"
              onChange={(event) => onDocumentationChange(index, event)}
              className="sr-only"
            />
          </label>
        </RepairField>
      </div>
    </section>
  );
}

function RepairField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-4">
      <label className="text-xs text-slate-600">{label}</label>
      <div>{children}</div>
    </div>
  );
}

function readAvailableBmnOptions(): BmnOption[] {
  const activeItems = readBmnRegistrations();
  const inactiveItems = readBmnInactiveItems();
  const options = new Map<string, BmnOption>();

  activeItems.forEach((item) => {
    if (!item.bmnId) return;
    options.set(item.bmnId, {
      bmnId: item.bmnId,
      itemName: item.itemName,
      brand: item.brand,
      responsibleUnit: "-",
    });
  });

  inactiveItems.forEach((item) => {
    if (!item.itemId || options.has(item.itemId)) return;
    options.set(item.itemId, {
      bmnId: item.itemId,
      itemName: item.itemName,
      brand: item.brand,
      responsibleUnit: item.responsibleUnit || "-",
    });
  });

  return Array.from(options.values());
}

const repairOrdinal = [
  "Pertama",
  "Kedua",
  "Ketiga",
  "Keempat",
  "Kelima",
  "Keenam",
  "Ketujuh",
];

const inputClass =
  "h-9 w-full rounded border border-slate-300 bg-white px-2 text-sm text-slate-700 outline-none focus:border-red-400 focus:ring-1 focus:ring-red-200";

function CameraIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 text-slate-500"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M5 8h3l1.5-2h5L16 8h3v10H5z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}
