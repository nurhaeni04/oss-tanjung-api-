"use client";

import {
  getNavigationHref,
  getStandaloneHref,
  menuGroups,
  standaloneMenus,
  type NavigationIconName,
} from "@/components/layout/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: string) => void;
};

export default function Sidebar({
  isOpen,
  onClose,
  onSelect,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      <button
        type="button"
        aria-label="Tutup navigasi"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-slate-950/50 transition-opacity lg:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 -translate-x-full flex-col bg-slate-950 text-slate-200 shadow-xl transition-transform duration-200 lg:static lg:translate-x-0 lg:shadow-none ${
          isOpen ? "translate-x-0" : ""
        }`}
      >
        <div className="flex items-start justify-between border-b border-slate-800 px-6 py-5">
          <div>
            <h1 className="text-xl font-bold tracking-wide text-white">
              OSS TANJUNG API
            </h1>
            <p className="mt-1 text-xs text-slate-400">Online Service System</p>
          </div>
          <button
            type="button"
            aria-label="Tutup navigasi"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            ×
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Main Navigation
          </p>
          {menuGroups.map((group) => (
            <details
              key={group.title}
              className="group mb-1"
              open={group.title === "Menu"}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800">
                <span className="flex items-center gap-3">
                  <MenuIcon name={group.icon} />
                  {group.title}
                </span>
                <ChevronIcon />
              </summary>
              <div className="ml-3 border-l border-slate-700 py-1 pl-3">
                {group.items.map((item) =>
                  item.children ? (
                    <details key={item.title} className="group/sub">
                      <summary className="flex cursor-pointer list-none items-center justify-between rounded-md text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
                        <Link
                          href={getNavigationHref(group.title, item.title)}
                          onClick={(event) => event.stopPropagation()}
                          className="flex-1 px-3 py-2"
                        >
                          {item.title}
                        </Link>
                        <span className="px-3 text-xs text-slate-500">▼</span>
                      </summary>
                      <div className="ml-3 border-l border-slate-700 pl-2">
                        {item.children.map((child) => (
                          <NavigationButton
                            key={child}
                            label={child}
                            href={getNavigationHref(group.title, child, item.title)}
                            isActive={pathname === getNavigationHref(group.title, child, item.title)}
                            onSelect={onSelect}
                            onClose={onClose}
                            size="small"
                          />
                        ))}
                      </div>
                    </details>
                  ) : (
                    <NavigationButton
                      key={item.title}
                      label={item.title}
                      href={getNavigationHref(group.title, item.title)}
                      isActive={pathname === getNavigationHref(group.title, item.title)}
                      onSelect={onSelect}
                      onClose={onClose}
                    />
                  ),
                )}
              </div>
            </details>
          ))}
          <div className="my-4 border-t border-slate-800" />
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Other Menus
          </p>
          {standaloneMenus.map((menu) => (
            <NavigationButton
              key={menu}
              label={menu}
              href={getStandaloneHref(menu)}
              isActive={pathname === getStandaloneHref(menu)}
              onSelect={onSelect}
              onClose={onClose}
            />
          ))}
        </nav>

        <div className="border-t border-slate-800 px-5 py-4">
          <p className="text-xs text-slate-500">OSS Tanjung Api</p>
          <p className="mt-1 text-xs text-slate-400">Sistem Informasi Internal</p>
        </div>
      </aside>
    </>
  );
}

function NavigationButton({
  label,
  href,
  isActive,
  onSelect,
  onClose,
  size = "regular",
}: {
  label: string;
  href: string;
  isActive: boolean;
  onSelect: (item: string) => void;
  onClose: () => void;
  size?: "regular" | "small";
}) {
  return (
    <Link
      href={href}
      onClick={() => {
        onSelect(label);
        onClose();
      }}
      className={`relative block w-full rounded-lg text-left transition-colors ${
        size === "small" ? "px-3 py-2 text-xs" : "px-3 py-2 text-sm"
      } ${
        isActive
          ? "bg-blue-600 font-medium text-white shadow-sm shadow-blue-950/20 before:absolute before:left-0 before:top-1/2 before:h-6 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-white"
          : "text-slate-400 hover:bg-slate-800 hover:text-white"
      }`}
    >
      {label}
    </Link>
  );
}

function ChevronIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51a.75.75 0 01-1.08 0l-4.25-4.51a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function MenuIcon({ name }: { name: NavigationIconName }) {
  const paths: Record<NavigationIconName, React.ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="5" height="5" rx="1" />
        <rect x="12" y="3" width="5" height="5" rx="1" />
        <rect x="3" y="12" width="5" height="5" rx="1" />
        <rect x="12" y="12" width="5" height="5" rx="1" />
      </>
    ),
    shield: (
      <path d="M10 2.5 16 5v4.4c0 3.8-2.5 6.7-6 8.1-3.5-1.4-6-4.3-6-8.1V5l6-2.5Z" />
    ),
    security: (
      <>
        <path d="M10 2.5 16 5v4.4c0 3.8-2.5 6.7-6 8.1-3.5-1.4-6-4.3-6-8.1V5l6-2.5Z" />
        <path d="m7.5 10 1.7 1.7 3.4-3.4" />
      </>
    ),
    building: (
      <>
        <path d="M4 17.5V5.5L10 3l6 2.5v12" />
        <path d="M2.5 17.5h15M7 7.5h1M12 7.5h1M7 11h1M12 11h1M7 14.5h1M12 14.5h1" />
      </>
    ),
    archive: (
      <>
        <path d="M3 6h14v11H3zM2 3h16v3H2zM7 10h6" />
      </>
    ),
    info: (
      <>
        <circle cx="10" cy="10" r="7" />
        <path d="M10 9v4M10 6.5h.01" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0 text-blue-300"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
