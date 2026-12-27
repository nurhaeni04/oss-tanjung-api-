import Link from "next/link";
import { getNavigationHref, menuGroups } from "@/components/layout/navigation";

export default function NavigationGroupIndexPage({ title }: { title: string }) {
  const group = menuGroups.find((item) => item.title === title);
  if (!group) throw new Error(`Navigation group "${title}" was not found.`);

  return (
    <section className="flex-1 bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5">
          <p className="text-sm font-medium text-blue-600">Menu</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-800">{group.title}</h1>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {group.items.map((item) => (
            <Link
              key={item.title}
              href={getNavigationHref(group.title, item.title)}
              className="flex min-h-32 items-center rounded-xl border border-slate-200 bg-white p-5 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700 hover:shadow-md"
            >
              {item.title}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
