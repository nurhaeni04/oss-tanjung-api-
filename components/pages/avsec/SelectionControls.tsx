"use client";

import { useState } from "react";

export function useSelectionMode<T extends number | string>() {
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<T>>(() => new Set());

  function toggleSelectionMode() {
    setSelectionMode((current) => !current);
    setSelectedIds(new Set());
  }

  function toggleSelected(id: T) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return {
    selectionMode,
    selectedIds,
    toggleSelectionMode,
    toggleSelected,
  };
}

export function SelectionModeButton({
  active,
  onClick,
  className,
  children,
}: {
  active: boolean;
  onClick: () => void;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={active ? "Keluar dari mode pilih" : "Pilih data"}
      aria-pressed={active}
      onClick={onClick}
      className={className}
    >
      {children}
    </button>
  );
}

export function RecordSelectionCheckbox({
  id,
  checked,
  onChange,
}: {
  id: number | string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <input
      type="checkbox"
      aria-label={`Pilih data ${id}`}
      checked={checked}
      onChange={onChange}
      className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-red-500 focus:ring-red-500"
    />
  );
}
