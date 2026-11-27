export type BmnCondition = "Baik" | "Rusak Ringan" | "Rusak Berat";

export type BmnRegistration = {
  id: number;
  recordDate: string;
  bmnId: string;
  photo: string;
  itemName: string;
  brand: string;
  quantity: number;
  condition: BmnCondition | "";
  acquisitionYear: string;
  description: string;
  includedInLbp: "Ya" | "Tidak";
  savedAt: string;
};

export type BmnInactiveItem = {
  id: number;
  itemId: string;
  responsibleUnit: string;
  itemName: string;
  photo: string;
  brand: string;
  quantity: number;
  year: string;
  removalCriteria: "Rusak Berat" | "Hilang" | "";
  additionalDescription: string;
  documentName: string;
  documentData: string;
  condition: BmnCondition | "";
  acquisitionYear: string;
  description: string;
  includedInLbp: "Ya" | "Tidak";
  recordDate: string;
  savedAt: string;
};

export const bmnRegistrationsStorageKey = "oss-tanjung-bmn-registrations";
export const bmnInactiveItemsStorageKey = "oss-tanjung-bmn-inactive-items";

export const initialInactiveItems: BmnInactiveItem[] = [
  createInactiveItem(1, "Kursi Putar Hitam"),
  createInactiveItem(2, "Laptop", "HP Pavillion", "6302883930", {
    itemId: "6302883930",
    responsibleUnit: "Administrasi",
    quantity: 1,
    year: "6302883930",
    removalCriteria: "Rusak Berat",
    additionalDescription: "Lelang",
  }),
  createInactiveItem(3, "Laptop", "Lenovo Ideapad", "2019"),
  createInactiveItem(4, "Laptop", "Lenovo", "315404660"),
  createInactiveItem(5, "Laptop", "Acer", "1155236345"),
  createInactiveItem(6, "Laptop", "Lenovo Ideapad", "2019"),
  createInactiveItem(7, "Laptop", "Lenovo Ideapad", "2019"),
  createInactiveItem(8, "Air Conditioning", "Polytron"),
  createInactiveItem(9, "Laptop", "ThinkPad E14", "2020"),
  createInactiveItem(10, "Laptop", "Acer A314", "6118826796"),
  createInactiveItem(11, "Pot Besar Plastik Coklat", "", "2018"),
  createInactiveItem(12, "Pot Besar Plastik Hitam", "", "2018"),
  createInactiveItem(13, "Pot Besar Plastik Hitam", "", "2018"),
  createInactiveItem(14, "Pot Besar Plastik Hitam", "", "2018"),
  createInactiveItem(15, "Tempat Sampah"),
  createInactiveItem(16, "Kursi isi4", "", "2025"),
  createInactiveItem(17, "Tong Sampah Bulat Besar", "Claris", "2018"),
  createInactiveItem(18, "Cermin", "", "2016"),
];

export function readBmnRegistrations(): BmnRegistration[] {
  const saved = window.localStorage.getItem(bmnRegistrationsStorageKey);
  if (!saved) return [];

  const parsed: unknown = JSON.parse(saved);
  return Array.isArray(parsed) ? (parsed as BmnRegistration[]) : [];
}

export function readBmnInactiveItems(): BmnInactiveItem[] {
  const saved = window.localStorage.getItem(bmnInactiveItemsStorageKey);
  if (!saved) return initialInactiveItems.map((item) => ({ ...item }));

  const parsed: unknown = JSON.parse(saved);
  return Array.isArray(parsed) ? (parsed as BmnInactiveItem[]) : [];
}

function createInactiveItem(
  id: number,
  itemName: string,
  brand = "",
  year = "",
  overrides: Partial<BmnInactiveItem> = {},
): BmnInactiveItem {
  return {
    id,
    itemId: "",
    responsibleUnit: "",
    itemName,
    photo: "",
    brand,
    quantity: 0,
    year,
    removalCriteria: "",
    additionalDescription: "",
    documentName: "",
    documentData: "",
    condition: "",
    acquisitionYear: year,
    description: "",
    includedInLbp: "Tidak",
    recordDate: "",
    savedAt: "",
    ...overrides,
  };
}
