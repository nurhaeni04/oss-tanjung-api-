import Link from "next/link";
import { navigationEntries } from "@/components/layout/navigation";

type PlaceholderPageProps = {
  title: string;
  section: string;
  href: string;
  note?: string;
};

export default function PlaceholderPage({
  title,
  section,
  href,
  note = "Halaman atau modul ini sedang dalam tahap pengembangan.",
}: PlaceholderPageProps) {
  const sectionEntry = navigationEntries.find(
    (entry) => entry.label === section && entry.section === section,
  );

  return (
    <section className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400">
          <Link href="/" className="transition-colors hover:text-blue-600">
            Dashboard
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          {sectionEntry ? (
            <Link href={sectionEntry.href} className="transition-colors hover:text-blue-600">
              {section}
            </Link>
          ) : (
            <span>{section}</span>
          )}
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span className="text-slate-600">{title}</span>
        </nav>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 6v6l4 2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>
          <p className="text-sm font-medium text-blue-600">{section}</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-500">
            {note}
          </p>
          <p className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
            Route: <span className="font-mono text-slate-700">{href}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
