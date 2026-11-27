type NavbarProps = {
  activeItem: string;
  onOpenMenu: () => void;
};

export default function Navbar({ activeItem, onOpenMenu }: NavbarProps) {
  return (
    <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Buka navigasi"
          onClick={onOpenMenu}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
        >
          <span className="block h-0.5 w-5 bg-current" />
          <span className="mt-1 block h-0.5 w-5 bg-current" />
          <span className="mt-1 block h-0.5 w-5 bg-current" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>OSS Tanjung Api</span>
            <span aria-hidden="true">/</span>
            <span className="truncate text-slate-600">{activeItem}</span>
          </div>
          <h2 className="mt-1 truncate text-lg font-semibold text-slate-800">
            {activeItem}
          </h2>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden text-right md:block">
          <p className="text-sm font-semibold text-slate-800">Administrator</p>
          <p className="text-xs text-slate-500">Admin Sistem</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
          A
        </div>
      </div>
    </header>
  );
}
