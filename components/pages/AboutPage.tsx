export default function AboutPage() {
  return (
    <section className="flex-1 bg-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex min-h-[calc(100vh-9rem)] max-w-6xl items-center">
        <article className="relative w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-blue-700 via-sky-500 to-cyan-400"
          />
          <div className="px-6 py-12 sm:px-10 sm:py-16 lg:px-16 lg:py-20">
            <nav
              aria-label="Breadcrumb"
              className="mb-10 text-sm text-slate-400"
            >
              <span>Other Menus</span>
              <span className="mx-2" aria-hidden="true">
                /
              </span>
              <span className="text-slate-600">About</span>
            </nav>

            <div className="max-w-4xl">
              <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                OSS Tanjung Api
              </h1>
              <p className="mt-4 text-lg font-semibold text-blue-700 sm:text-xl">
                One Stop Service Tanjung Api
              </p>
              <div
                aria-hidden="true"
                className="my-8 h-1 w-16 rounded-full bg-gradient-to-r from-blue-700 to-cyan-400"
              />
              <p className="max-w-3xl text-base leading-8 text-slate-600 sm:text-lg sm:leading-9">
                Akses Informasi Penerbangan, Pesan Tiket Pesawat, E-Market, dan
                Informasi Penerbangan Lainnya Hanya Dalam Genggaman Anda dengan
                OSS Tanjung Api
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
