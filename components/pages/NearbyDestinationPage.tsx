"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

export type NearbyDestination = {
  name: string;
  slug: string;
  description: string;
  fullDescription: string;
  coordinates?: [latitude: number, longitude: number];
  image?: string;
  youtubeId?: string;
};

export const nearbyDestinations: NearbyDestination[] = [
  {
    name: "Kepulauan Togean",
    slug: "kepulauan-togean",
    description: "Lokasi secara geografis kepulauan Togean terletak di teluk Tomini, terbentang sepanjang kurang lebih 90 kilometer dari secara administratif termasuk kabupaten Tojo Una-Una.",
    fullDescription: "Lokasi secara geografis kepulauan Togean terletak di teluk Tomini, terbentang sepanjang kurang lebih 90 kilometer dari secara administratif termasuk kabupaten Tojo Una-Una, Sulawesi Tengah.\n\nKepulauan Togean memiliki keindahan bawah laut yang sangat menggugah. Kepulauan Togean merupakan bagian dari ekosistem terumbu karang penting dari segitiga tumbu karang (coral triangle) yang merupakan area-area yang memiliki keragaman karang tertinggi didunia.",
    coordinates: [-0.3333, 122],
    image: "/nearby-destination/kepulauan%20togean.jpg",
  },
  {
    name: "Pulau Papan",
    slug: "pulau-papan",
    description: "Bagi anda yang ingin mengunjungi pulau yang memiliki air laut yang jernih dan berwarna biru terang.",
    fullDescription: "Bagi anda yang ingin mengunjungi pulau yang memiliki air laut yang jernih dan berwarna biru terang, maka Pulau Papan adalah salah satu destinasi yang tepat. Bagi anda yang mungkin memiliki pemandangan laut yang tidak pernah mendugakan. Sehingga ketika anda mengunjungi satu ini, anda pun juga akan bisa untuk melihat indahnya terumbu karang yang berada di bawah laut tersebut.\n\nUniknya lagi, anda pun juga akan bisa menemukan jembatan kayu yang memiliki panjang sekitar 1.800 m. Jembatan ini pun dibangun untuk menghubungkan kedua pulau yang berdekatan.\n\nSehingga anda bisa memanfaatkan jembatan kayu yang memanjang di atas laut tersebut. Sehingga anda bisa mengambil spot foto di jembatan kayu yang berada di bawah laut tersebut.",
    coordinates: [-0.2593454, 122.0940072],
    image: "/nearby-destination/pulau%20papan.jpg",
    youtubeId: "6Nl5J3p2bI0",
  },
  {
    name: "Pulau Kadidiri",
    slug: "pulau-kadidiri",
    description: "Di kalangan wisatawan, Pulau Kadidiri sering disebut sebagai pulau perawan dengan keindahan yang tersembunyi.",
    fullDescription: "Di kalangan wisatawan, Pulau Kadidiri sering disebut sebagai pulau perawan dengan keindahan yang tersembunyi. Pulau ini justru lebih banyak dikunjungi oleh wisatawan mancanegara dibandingkan wisatawan domestik. Bahkan sampai ada wisatawan asing yang menetap di pulau ini hingga berbulan-bulan lama.\n\nSaat ini memiliki beberapa dive master.",
    coordinates: [-0.3591, 121.8468],
    image: "/nearby-destination/pulau%20kediri.jpg",
    youtubeId: "17ChhMw8aPQ",
  },
  {
    name: "Danau Ubur-Ubur Mariona Lake (Stingless Jellyfish)",
    slug: "danau-ubur-ubur-mariona-lake-stingless-jellyfish",
    description: "Mariona Lake atau Danau Ubur-Ubur terletak di Kecamatan Togean.",
    fullDescription: "Mariona Lake atau Danau Ubur-Ubur terletak di Kecamatan Togean. Danau ini telah ditetapkan sebagai salah satu destinasi Kepulauan Togean dan luasnya sekitar 6,07 hektare.\n\nJenis ubur-ubur yang ada dan berkembang biak ada 2 jenis dan tanpa sengatan serta hidup berdampingan dengan 2 ekor ikan Barakuda yang ukurannya masing-masing 1 meter.",
    coordinates: [-0.3345889, 121.9014356],
    image: "/nearby-destination/Danau%20Ubur-Ubur%20Mariona%20Lake%20%28Stingless%20Jellyfish%29.jpg",
    youtubeId: "GNpFt1hig80",
  },
  {
    name: "Pulau Buka-Buka",
    slug: "pulau-buka-buka",
    description: "Objek wisata ini memiliki pasir putih yang indah dan bersih dan berada di wilayah Kecamatan Ampana Tete.",
    fullDescription: "Objek wisata ini memiliki pasir putih yang indah dan bersih dan berada di wilayah Kecamatan Ampana Tete. Wisatawan yang berkunjung ke Pulau Buka-Buka ini dapat menginap di Reconnect Resort yang ada di Pulau Buka-Buka.\n\nAlat transportasi yang digunakan untuk menjangkau wisata ini adalah motor boat dengan waktu tempuh 45 menit dari Desa Tete B dan sekitar satu jam dari pelabuhan Ampana.",
    coordinates: [-0.74323, 121.7627],
    image: "/nearby-destination/pulau%20buka-buka.jpg",
    youtubeId: "Gb6nTL4MqzU",
  },
  {
    name: "Permandian Alam Malotong",
    slug: "permandian-alam-malotong",
    description: "Permandian Alam Malotong memiliki mata air yang jernih sebagai potensi daya tarik alam.",
    fullDescription: "Permandian Alam Malotong memiliki mata air yang jernih sebagai potensi daya tarik alam, yang menjadi destinasi wisata favorit/unggulan masyarakat Tojo Una Una. Destinasi permandian Alam Malotong ramai dikunjungi wisatawan baik Wisatawan lokal maupun mancanegara, karena mudah dijangkau dan letaknya yang sangat strategis berada di dekat pintu gerbang masuk kabupaten tojo una unatepatnya berada di Kelurahan Malotong Kecamatan Ampana Kota, dengan jarak tempuh ± 6 km dari ibukota kabupaten.\n\nAkses ke lokasi destinasi menggunakan transportasi darat angkutan umum, kendaraan pribadi roda empat maupun roda dua.",
    coordinates: [-0.8855095, 121.5228291],
    image: "/nearby-destination/permandian%20alam%20malotong.jpg",
  },
  {
    name: "Tebing Purba",
    slug: "tebing-purba",
    description: "Destinasi Tebing Purba biasa disebut dengan Green Canyon Bongka dan memiliki panorama alam yang indah.",
    fullDescription: "Destinasi Tebing Purba yang biasa disebut dengan Green Canyon Bongka dikarenakan memiliki keindahan panorama alam yang dapat memanjakan mata wisatawan yang berdatangan. Aliran Sungai Bongka yang panjang serta terdapat tebing purba yang sangat tinggi, dengan keindahan hijau di kedua sisi sungai menjadikan daya tarik tersendiri.\n\nAkses yang dapat ditempuh dari Ibukota Kabupaten menuju Desa Bone Bae 2 menempuh jarak 40 km, jarak dari desa menuju destinasi Tebing Purba kurang lebih 200 meter. Pengunjung dapat menggunakan transportasi darat roda 2 roda 4 menuju Desa Bone Bae. Ada tarif khusus yang harus dikeluarkan oleh pengunjung karena saat ini ingin mengunjungi Tebing Purba.\n\nAdapun tarif khusus yang dikenakan oleh pengunjung adalah Rp50.000 per orang. Pengunjung dapat melakukan swafoto, camping ground dan arung jeram.",
    coordinates: [-1.1977236, 121.590584],
    youtubeId: "yPlkj07ceDg",
  },
  {
    name: "Pantai Karang Lestari",
    slug: "pantai-karang-lestari",
    description: "Pantai Karang Lestari merupakan salah satu objek wisata di Desa Malei Kecamatan Tojo Barat.",
    fullDescription: "Pantai Karang Lestari merupakan salah satu objek wisata yang ada di Desa Malei Kecamatan Tojo Barat. Destinasi Wisata Pantai Karang Lestari memiliki Potensi Daya Tarik Pasir Putih, yang sangat indah dipandang. Destinasi wisata ini juga memiliki keunikan dan daya tarik tersendiri, Sunset menjadi wisata favorit.\n\nJarak tempuh dari ibu kota kabupaten ke lokasi destinasi sekitar 3 jam dengan menggunakan transportasi angkutan umum, kendaraan pribadi roda dua atau roda empat.\n\nAdapun fasilitas yang ada di lokasi destinasi: Ruang ganti/WC, warung makan, Gazebo dan jaringan telepon seluler (4G), Puskemas, Pustu, rumah ibadah, jaringan listrik, Obyek wisata Pantai Karang Lestari juga dikelola oleh Bumdes.",
    coordinates: [-1.4141532, 120.8993456],
    youtubeId: "p22pYAue-74",
  },
  {
    name: "Pantai Taman Impian Matako Indah (TIMI)",
    slug: "pantai-taman-impian-matako-indah-timi",
    description: "Pantai Taman Impian Matako Indah memiliki daya tarik pantai pasir putih.",
    fullDescription: "Pantai Taman Impian Matako Indah (TIMI) terkenal dengan daya tariknya pantai pasir putih, serta aktivitas empang ikan Air tawar. Aktivitas yang bisa dilakukan oleh pengunjung ke pantai ini antara lain: yatch, swafoto, camping ground, snorkeling, rekreasi pantai dan lainnya.\n\nDestinasi ini terletak di Desa Matako Kecamatan Tojo Barat. Akses menuju destinasi dari ibu kota Kabupaten melalui waktu tempuh kurang lebih 3 jam, menggunakan transportasi darat.\n\nTarif masuk destinasi Rp5.000. Parkir motor Rp5.000 dan parkir mobil Rp20.000. Destinasi ini dikelola oleh Swasta.",
    coordinates: [-1.4165931, 120.9064504],
    image: "/nearby-destination/pantai%20taman%20impian.jpg",
  },
  {
    name: "Air Terjun Kalemba",
    slug: "air-terjun-kalemba",
    description: "Destinasi Air Terjun Kalemba terletak di Desa Kalemba Kecamatan Tojo Barat.",
    fullDescription: "Destinasi ini berada di Desa Kalemba Kecamatan Tojo Barat dan memiliki daya tarik air terjun dan bebatuan besar di sekitar lokasi. Perjalanan dari ibukota Kabupaten ± 2 jam dengan transportasi darat.\n\nPengunjung dapat menikmati keindahan Air Terjun sambil berswafoto, camping ground, tracking dan mandi-mandi.\n\nFasilitas tambahan yang ada di desa Kalemba yaitu rumah makan, Puskesmas dan jadwal telpon seluler 4G untuk jarak akomodasi dari jarak ±1 km.",
    coordinates: [-1.4893943, 121.1986694],
    image: "/nearby-destination/air%20terjun%20kalemba.jpg",
  },
  {
    name: "Air Terjun Toerama Toliba",
    slug: "air-terjun-toerama-toliba",
    description: "Desa Toliba Kecamatan Tojo Barat memiliki daya tarik wisata Air Terjun dan Goa.",
    fullDescription: "Desa Toliba Kecamatan Tojo Barat memiliki daya tarik wisata Air Terjun dan Goa yang diberi nama Wera Toe Ramayang artinya Air Terjun Kasih Sayang atau menghargai. Destinasi ini ramai dikunjungi wisatawan.\n\nLokasi mudah dijangkau dan dekat dengan jalan raya. Pengunjung dapat melewati perkebunan durian dan langsat sebelum sampai ke Air Terjun.\n\nLokasi Air Terjun mudah dijangkau karena ada gerbang wisata dan dekat dengan jalan raya. Pengunjung akan melewati perkebunan durian dan langsat sebelum sampai ke Air Terjun. Destinasi ini dikelola oleh Desa. Tarif masuk Rp5.000.",
    coordinates: [-1.4186631, 120.9579854],
    image: "/nearby-destination/air%20terjun%20toerama.jpg",
  },
  {
    name: "Vulcano Gunung Colo",
    slug: "vulcano-gunung-colo",
    description: "Gunung Colo tepat berada di Pulau Una-Una, Kabupaten Tojo Una-Una.",
    fullDescription: "Gunung Colo tepat berada di Pulau Una-Una, Kabupaten Tojo Una-Una, Provinsi Sulawesi Tengah. Aktivitas vulkanik Gunung Colo ditandai oleh gempa vulkanik yang terjadi dari dalam gunung. Jika statusnya tidak membahayakan, para pengunjung dapat menjadikan gunung ini sebagai destinasi wisata alam alternatif kunjungan.\n\nJika status Gunung Colo tingkat waspada atau sedang berstatus aktif, kunjungan wisata tidak disarankan. Kawasan ini tercatat sebagai bagian dari kawasan nasional Kepulauan Togean.",
    coordinates: [-0.162, 121.601],
    image: "/nearby-destination/vulcano-gunung-colo.jpg",
  },
  {
    name: "Bangkai Pesawat Pembom (B24 Bomber)",
    slug: "bangkai-pesawat-pembom-b24-bomber",
    description: "Bangkai pesawat B24-Liberator Woody Woodpecker terletak di Teluk Desa Lebiti Kecamatan Togean.",
    fullDescription: "Bangkai pesawat B24-L Liberator Woody Woodpecker terletak di Teluk Desa Lebiti Kecamatan Togean. Pesawat ini adalah pesawat milik sekutu yang jatuh pada tanggal 3 Mei 1945 akibat kerusakan mesin.\n\nPesawat tersebut saat itu tidak bisa melakukan kepadaran di Morotai. Keadaan pesawat boleh dilihat utuh hanya bagian moncong pesawat, propeler dan kokpit. Kondisi pesawat sudah membahayakan bagi para penjelajah ikan dan penyelamat diri. Saat ini bangkai pesawat berada di Kepulauan Togean.",
    coordinates: [-0.4, 121.9],
    image: "/nearby-destination/bangkai%20pesawat.jpg",
  },
];

const destinationsWithCoordinates = nearbyDestinations.filter(
  (destination): destination is NearbyDestination & { coordinates: [number, number] } =>
    destination.coordinates !== undefined,
);

export function NearbyDestinationMain() {
  const [mapMode, setMapMode] = useState<"Peta" | "Satelit">("Peta");
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    let disposed = false;
    let map: import("leaflet").Map | undefined;

    async function initializeMap() {
      try {
        const leaflet = await import("leaflet");
        const container = mapContainerRef.current;
        if (disposed || !container) return;

        map = leaflet.map(container, { scrollWheelZoom: false });
        const coordinates = destinationsWithCoordinates.map(
          (destination) => destination.coordinates,
        );
        map.fitBounds(leaflet.latLngBounds(coordinates), { padding: [24, 24] });

        const tileLayer =
          mapMode === "Satelit"
            ? leaflet.tileLayer(
                "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
                {
                  attribution:
                    "Tiles &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community",
                  maxZoom: 19,
                },
              )
            : leaflet.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution:
                  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
                maxZoom: 19,
              });
        tileLayer.addTo(map);

        for (const destination of destinationsWithCoordinates) {
          leaflet
            .circleMarker(destination.coordinates, {
              color: "#ffffff",
              fillColor: "#dc2626",
              fillOpacity: 1,
              radius: 7,
              weight: 2,
            })
            .addTo(map)
            .bindPopup(destination.name);
        }
        setMapError(null);
      } catch (error) {
        console.error("Failed to load the Nearby Destination map.", error);
        if (!disposed) setMapError("Peta gagal dimuat. Silakan muat ulang halaman.");
      }
    }

    void initializeMap();

    return () => {
      disposed = true;
      map?.remove();
    };
  }, [mapMode]);

  return (
    <section className="flex-1 bg-white p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px]">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-600">
          <Link href="/" className="hover:text-blue-600">Menu</Link>
          <span className="mx-2" aria-hidden="true">&gt;</span>
          <span className="text-slate-900">Nearby Destination</span>
        </nav>

        <div className="grid gap-4 xl:h-[720px] xl:grid-cols-[67%_33%]">
          <article className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5">
              <h1 className="text-lg font-semibold text-slate-900">Maps Wisata</h1>
              <div className="flex rounded-md border border-slate-300 p-1">
                {(["Peta", "Satelit"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={mapMode === mode}
                    onClick={() => setMapMode(mode)}
                    className={`rounded px-3 py-1.5 text-sm ${mapMode === mode ? "bg-slate-800 font-semibold text-white" : "text-slate-700 hover:bg-slate-100"}`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative h-[500px] bg-slate-100 xl:h-[664px]">
              <div
                ref={mapContainerRef}
                className="h-full w-full"
                role="region"
                aria-label={`Peta wisata - ${mapMode}`}
              />
              {mapError && (
                <p role="alert" className="absolute inset-x-4 top-16 rounded bg-white p-3 text-sm text-red-700 shadow">
                  {mapError}
                </p>
              )}
            </div>
          </article>

          <aside className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="flex h-14 items-center border-b border-slate-200 px-5">
              <h2 className="text-lg font-semibold text-slate-900">List Wisata</h2>
            </div>
            <div className="h-[650px] overflow-y-auto p-4 xl:h-[664px]">
              <div className="grid grid-cols-1 gap-4">
                {nearbyDestinations.map((destination) => (
                  <DestinationCard key={destination.slug} destination={destination} />
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function DestinationCard({ destination }: { destination: NearbyDestination }) {
  return (
    <article className="flex min-h-[330px] flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="relative aspect-[16/9] w-full bg-slate-100">
        <DestinationPhoto
          destination={destination}
          sizes="(max-width: 768px) 100vw, (max-width: 1536px) 33vw, 250px"
          placeholder={`Foto ${destination.name} belum tersedia`}
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base font-bold uppercase leading-5 text-slate-900">{destination.name}</h3>
        <p className="mt-3 line-clamp-3 text-xs leading-5 text-slate-600">{destination.description}</p>
        <Link
          href={`/nearby-destination/${destination.slug}`}
          className="mt-auto pt-4 text-xs font-bold text-red-600 hover:text-red-700"
        >
          LIHAT DETAIL
        </Link>
      </div>
    </article>
  );
}

export function NearbyDestinationDetail({ slug }: { slug: string }) {
  const destination = nearbyDestinations.find((item) => item.slug === slug);

  if (!destination) return null;

  return (
    <section className="flex-1 bg-[linear-gradient(135deg,#f5ede4,#dce8ef)] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-700">
          <Link href="/" className="hover:text-blue-600">Menu</Link>
          <span className="mx-2" aria-hidden="true">&gt;</span>
          <Link href="/nearby-destination" className="hover:text-blue-600">Nearby Destination</Link>
          <span className="mx-2" aria-hidden="true">&gt;</span>
          <span className="text-slate-900">{destination.name}</span>
        </nav>

        <div>
          <h1 className="mb-5 rounded-lg border border-slate-200 bg-white px-5 py-5 text-2xl font-bold uppercase text-slate-900 shadow-sm sm:text-3xl">
            {destination.name}
          </h1>
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            {destination.youtubeId && (
              <div className="aspect-video w-full overflow-hidden rounded-lg bg-slate-950">
                <iframe
                  title={destination.name}
                  src={`https://www.youtube.com/embed/${destination.youtubeId}`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
            <div className="relative mt-5 aspect-video w-full overflow-hidden rounded-lg bg-slate-100">
              <DestinationPhoto
                destination={destination}
                sizes="(max-width: 768px) 100vw, 1100px"
                placeholder={`Foto ${destination.name} belum tersedia`}
              />
            </div>

            <div className="mt-5 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
              {destination.fullDescription.split("\n\n").map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DestinationPhoto({
  destination,
  sizes,
  placeholder,
}: {
  destination: NearbyDestination;
  sizes: string;
  placeholder: string;
}) {
  const [hasLoadError, setHasLoadError] = useState(false);

  if (!destination.image || hasLoadError) {
    return (
      <div className="absolute inset-0 flex items-center justify-center px-3 text-center text-xs text-slate-400">
        {placeholder}
      </div>
    );
  }

  return (
    <Image
      src={destination.image}
      alt={destination.name}
      fill
      sizes={sizes}
      className="object-contain"
      onError={() => setHasLoadError(true)}
    />
  );
}
