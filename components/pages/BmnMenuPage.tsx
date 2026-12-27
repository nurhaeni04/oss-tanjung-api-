import Link from "next/link";
import { getNavigationHref, menuGroups } from "@/components/layout/navigation";

const bmnCardDetails: Record<string, { description: string; icon: string }> = {
  "Registrasi Barang Baru": { description: "Tambahkan data barang milik negara baru.", icon: "plus" },
  "Daftar Barang Aktif": { description: "Lihat daftar barang BMN yang aktif.", icon: "box" },
  "Daftar Barang Tidak Aktif": { description: "Lihat daftar barang BMN yang tidak aktif.", icon: "archive" },
  "Status Permintaan Unit": { description: "Pantau status permintaan unit.", icon: "check" },
  "History Perbaikan": { description: "Lihat riwayat perbaikan barang.", icon: "wrench" },
};

const bmnGroup = menuGroups.find((group) => group.title === "Menu BMN");
if (!bmnGroup) throw new Error("Navigation group \"Menu BMN\" was not found.");
const bmnItems = bmnGroup.items;

export default function BmnMenuPage() {
  return (
    <section className="flex-1 bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-blue-600">BMN</p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-800">Menu BMN</h1>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {bmnItems.map((item) => {
            const details = bmnCardDetails[item.title];
            return (
            <Link
              key={item.title}
              href={getNavigationHref("Menu BMN", item.title)}
              className="group min-h-64 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex h-44 items-center justify-center rounded-lg bg-slate-50 text-blue-600 transition group-hover:bg-blue-50">
                <BmnCardIcon name={details?.icon ?? "box"} />
              </div>
              <h2 className="mt-4 text-sm font-medium text-slate-700">{item.title}</h2>
              {details?.description && <p className="mt-1 text-xs text-slate-500">{details.description}</p>}
            </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function BmnCardIcon({ name }: { name: string }) {
  const common = {
    className: "h-20 w-20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    "aria-hidden": true,
  } as const;

  if (name === "plus") {
    return (
      <svg {...common}>
        <path d="M7 3.5h8l3 3v14H7z" />
        <path d="M15 3.5v4h3M12 11v6M9 14h6" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "box") {
    return (
      <svg {...common}>
        <path d="m4 8 8-4 8 4-8 4-8-4Z" />
        <path d="M4 8v8l8 4 8-4V8M12 12v8" />
      </svg>
    );
  }

  if (name === "archive") {
    return (
      <svg {...common}>
        <path d="M4 7h16v13H4zM3 4h18v3H3zM9 11h6" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "check") {
    return (
      <svg {...common}>
        <rect x="6" y="3" width="12" height="18" rx="2" />
        <path d="m9 13 2 2 4-4M9 7h6" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="m14.5 5.5 4 4M13 7l-6.5 6.5L5 19l5.5-1.5L17 11z" />
      <path d="m12 4 2-2 2 2M4 20l-2 2" strokeLinecap="round" />
    </svg>
  );
}
