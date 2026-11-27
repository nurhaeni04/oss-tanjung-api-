export type RepairStage = {
  repairDate: string;
  damageDescription: string;
  repairSteps: string;
  conditionAfter: string;
  documentationName: string;
  documentationData: string;
};

export type BmnRepairHistory = {
  id: number;
  bmnId: string;
  responsibleUnit: string;
  itemName: string;
  brand: string;
  stages: RepairStage[];
  savedAt: string;
};

export const bmnRepairHistoryStorageKey = "oss-tanjung-bmn-repair-history";

export function createEmptyRepairStages(): RepairStage[] {
  return Array.from({ length: 7 }, () => ({
    repairDate: "",
    damageDescription: "",
    repairSteps: "",
    conditionAfter: "",
    documentationName: "",
    documentationData: "",
  }));
}

export function readBmnRepairHistory(): BmnRepairHistory[] {
  const saved = window.localStorage.getItem(bmnRepairHistoryStorageKey);
  if (!saved) return [];

  const parsed: unknown = JSON.parse(saved);
  return Array.isArray(parsed) ? (parsed as BmnRepairHistory[]) : [];
}

export function writeBmnRepairHistory(history: BmnRepairHistory[]) {
  window.localStorage.setItem(bmnRepairHistoryStorageKey, JSON.stringify(history));
}
