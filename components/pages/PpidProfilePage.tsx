"use client";

import Link from "next/link";
import { useState } from "react";
import Image from "next/image";
import { getNavigationGroupHref } from "@/components/layout/navigation";

const profileItems = [
  "Profil Singkat PPID",
  "Tugas dan Fungsi PPID",
  "Visi dan Misi PPID",
  "Struktur Organisasi PPID",
  "Regulasi PPID",
] as const;

type ProfileItem = (typeof profileItems)[number];

export default function PpidProfilePage() {
  const [selectedItem, setSelectedItem] =
    useState<ProfileItem>("Profil Singkat PPID");

  return (
    <section className="flex-1 bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid min-h-[calc(100vh-9rem)] grid-cols-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[48%_52%]">
          <div className="border-b border-slate-200 lg:border-b-0 lg:border-r">
            <header className="border-b border-slate-200 px-5 py-5 sm:px-7">
              <nav
                aria-label="Breadcrumb"
                className="text-sm text-slate-400"
              >
                <Link href={getNavigationGroupHref("PPID")} className="transition-colors hover:text-blue-600">PPID</Link>
                <span className="mx-2" aria-hidden="true">
                  &gt;
                </span>
                <span className="text-slate-600">Profil PPID</span>
              </nav>
            </header>

            <div>
              {profileItems.map((item) => {
                const isSelected = item === selectedItem;

                return (
                  <button
                    key={item}
                    type="button"
                    aria-current={isSelected ? "page" : undefined}
                    onClick={() => setSelectedItem(item)}
                    className={`flex w-full items-center gap-4 border-b border-slate-200 px-5 py-5 text-left transition-colors sm:px-7 ${
                      isSelected
                        ? "bg-blue-50/70"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <GovernmentBuildingIcon
                      className={
                        isSelected ? "text-blue-600" : "text-slate-400"
                      }
                    />
                    <span className="min-w-0">
                      <span
                        className={`block text-sm sm:text-base ${
                          isSelected
                            ? "font-semibold text-blue-700"
                            : "font-semibold text-slate-700"
                        }`}
                      >
                        {item}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">
                        Sub Menu Profil
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <article className="min-w-0">
            <header className="flex items-center justify-between border-b border-slate-200 px-5 py-5 sm:px-7">
              <h1 className="text-base font-semibold text-slate-700 sm:text-lg">
                {selectedItem}
              </h1>
              <button
                type="button"
                aria-label="Perbesar panel informasi"
                disabled
                className="rounded-md p-1.5 text-slate-400 opacity-70"
              >
                <ExpandIcon />
              </button>
            </header>

            <div className="p-5 sm:p-7">
              {selectedItem === "Regulasi PPID" ? (
                <RegulationContent />
              ) : (
                <UnavailableContent title={selectedItem} />
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function RegulationContent() {
  return (
    <div>
      <ReferenceBanner
        title="Regulasi PPID"
        image="/ppid/regulasi-ppid.png"
        width={2244}
        height={1122}
      />
      <h2 className="mt-7 text-lg font-semibold leading-7 text-slate-800">
        Peraturan Kementerian Perhubungan terkait dengan Keterbukaan Informasi
        Publik
      </h2>
      <div className="mt-5 space-y-4 text-sm leading-6 text-slate-600">
        <RegulationLink href="https://drive.google.com/file/d/13whaPcAcNxxEgJNRyF9ldTp06P6G7kgZ/view">
          KM 117 Tahun 2022 tentang Standard Operating Procedure Pejabat
          Pengelola Informasi dan Dokumentasi di Lingkungan Kementerian
          Perhubungan.
        </RegulationLink>
        <RegulationLink href="https://drive.google.com/file/d/14wc9gq7RhtA--uzZqOof2KUcLbwlxLEb/view">
          PM No 46 Tahun 2018 tentang Pedoman Pengelolaan Informasi dan
          Dokumentasi di Lingkungan Kementerian Perhubungan.
        </RegulationLink>
      </div>
    </div>
  );
}

function RegulationLink({
  children,
  href,
}: {
  children: React.ReactNode;
  href: string;
}) {
  return (
    <p className="border-b border-slate-200 pb-4 last:border-b-0">
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="font-medium text-blue-700 underline decoration-blue-200 underline-offset-2 hover:text-blue-900"
      >
        {children}
      </a>
    </p>
  );
}

function UnavailableContent({
  title,
}: {
  title: Exclude<ProfileItem, "Regulasi PPID">;
}) {
  const content = profileContent[title];

  return (
    <div>
      <ReferenceBanner
        title={title}
        image={content.image}
        width={content.width}
        height={content.height}
      />
      <div className="mt-5 space-y-4 text-sm leading-6 text-slate-600">
        {content.body}
      </div>
    </div>
  );
}

const profileContent: Record<
  Exclude<ProfileItem, "Regulasi PPID">,
  { image: string; width: number; height: number; body: React.ReactNode }
> = {
  "Profil Singkat PPID": {
    image: "/ppid/profil-singkat-ppid.png",
    width: 2244,
    height: 1122,
    body: (
      <>
        <p>
          Diberlakukannya Undang-Undang Nomor 14 Tahun 2008 Tentang
          Keterbukaan Informasi Publik (UU KIP) mendorong bangsa Indonesia satu
          langkah maju ke depan, menjadi bangsa yang transparan dan akuntabel
          dalam mengelola sumber daya publik. Keterbukaan informasi adalah salah
          satu pilar penting yang akan mendorong terciptanya iklim transportasi.
        </p>
        <p>
          Sejalan dengan amanah Undang-Undang Nomor 14 Tahun 2008 tentang
          Keterbukaan Informasi Publik, Kementerian Perhubungan telah membentuk
          Pejabat Pengelola Informasi dan Dokumentasi (PPID) dan Pedoman
          Pelaksanaan Layanan Informasi Publik yang ditetapkan melalui Peraturan
          Menteri Perhubungan Nomor PM 46 Tahun 2018 tentang Pedoman Pengelolaan
          Informasi dan Dokumentasi di Lingkungan Kementerian Perhubungan.
        </p>
      </>
    ),
  },
  "Tugas dan Fungsi PPID": {
    image: "/ppid/tugas-dan-fungsi-ppid.png",
    width: 2244,
    height: 1122,
    body: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>Melakukan pengelolaan informasi publik;</li>
        <li>
          Menyampaikan informasi secara baik dan efisien sehingga dapat diakses
          dengan mudah;
        </li>
        <li>
          Melakukan pemutakhiran dalam pengelolaan maupun pengembangan digital;
        </li>
        <li>
          Menyediakan sarana dan prasarana dalam pelaksanaan pelayanan
          informasi.
        </li>
      </ol>
    ),
  },
  "Visi dan Misi PPID": {
    image: "/ppid/visi-dan-misi-ppid.png",
    width: 2244,
    height: 1122,
    body: (
      <>
        <h2 className="text-base font-semibold text-slate-700">VISI</h2>
        <p>
          Terwujudnya layanan informasi publik yang Transparan, Objektif dan
          Prima untuk meningkatkan peran serta aktif masyarakat dalam
          penyelenggaraan pembangunan sektor transportasi.
        </p>
        <ol className="list-decimal space-y-3 pl-5">
          <li>
            <p>Layanan Informasi Publik</p>
            <p>
              Suatu usaha untuk memberikan informasi publik sesuai Undang-Undang
              Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik di
              Lingkungan Kementerian Perhubungan;
            </p>
          </li>
          <li>
            <p>Transparan</p>
            <p>
              Memberikan akses seluas-luasnya kepada masyarakat dalam
              memperoleh informasi publik dengan cepat dan tepat waktu, biaya
              ringan, dan cara yang sederhana;
            </p>
          </li>
          <li>
            <p>Objektif</p>
            <p>
              Memberikan akses informasi kepada setiap kalangan, baik
              Perorangan, Kelompok, maupun Badan Hukum;
            </p>
          </li>
          <li>
            <p>Prima</p>
            <p>
              Terus berupaya penuh dalam peningkatan Pelayanan, Pengelolaan dan
              Pendokumentasian Informasi Publik secara Akuntabel, Efisien, dan
              Mudah Diakses.
            </p>
          </li>
        </ol>
        <h2 className="pt-4 text-base font-semibold text-slate-700">MISI</h2>
        <ol className="list-decimal space-y-3 pl-5">
          <li>Menjamin akses informasi publik sesuai Undang-Undang Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik;</li>
          <li>Meningkatkan kualitas layanan informasi publik;</li>
          <li>Meningkatkan profesionalisme SDM layanan informasi publik;</li>
          <li>Meningkatkan sarana-prasarana dalam rangka efisiensi dan efektivitas layanan informasi publik;</li>
          <li>Meningkatkan pengelolaan informasi dan dokumentasi secara baik, efisien, mudah diakses dan bersifat desentralisasi.</li>
        </ol>
      </>
    ),
  },
  "Struktur Organisasi PPID": {
    image: "/ppid/struktur-organisasi-ppid.png",
    width: 2244,
    height: 1122,
    body: (
      <>
        <p>
          Adapun Struktur Organisasi PPID di lingkungan PPID UPT Kantor UPBU
          Kelas III Tanjung Api dapat diunduh pada link berikut.
        </p>
        <a
          href="https://drive.google.com/file/d/122gvnZ8KumvLlWRNk62AmGzsZvsZYe-j/view"
          target="_blank"
          rel="noreferrer"
          className="inline-block text-blue-600 underline decoration-blue-200 underline-offset-2 hover:text-blue-800"
        >
          Unduh Struktur Organisasi PPID Pelaksana UPT
        </a>
      </>
    ),
  },
};

function ReferenceBanner({
  title,
  image,
  width,
  height,
}: {
  title: string;
  image: string;
  width: number;
  height: number;
}) {
  return (
    <div className="overflow-hidden rounded-lg">
      <Image
        src={image}
        alt={`Banner ${title}`}
        width={width}
        height={height}
        className="h-auto w-full"
        priority
      />
    </div>
  );
}

function GovernmentBuildingIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-10 w-10 shrink-0 sm:h-12 sm:w-12 ${className}`}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <path d="M7 18 24 8l17 10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 19h28M12 19v20M20 19v20M28 19v20M36 19v20M8 40h32" />
      <path d="M5 43h38" strokeLinecap="round" />
      <path d="M24 8v-3" strokeLinecap="round" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M21 16v5h-5" />
      <path d="m3 8 5-5M16 3l5 5M3 16l5 5M16 21l5-5" />
    </svg>
  );
}
