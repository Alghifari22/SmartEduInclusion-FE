import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Lightbulb,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

import AppPageLayout from "../../components/AppPageLayout";
import { useAuth } from "../../context/AuthContext";
import { parentDashboardAPI } from "../../services/api";

const emptyDashboard = {
  orang_tua: null,
  anak: null,
  ringkasan: {
    total_materi: 0,
    materi_selesai: 0,
    persentase_progress: 0,
  },
  progress_mingguan: [],
  fokus_minggu_ini: null,
  tugas_belum_selesai: [],
  perkembangan_terbaru: [],
};

function getDashboardData(response) {
  const data = response.data?.data ?? {};

  return {
    orang_tua: data.orang_tua ?? null,
    anak: data.anak ?? null,
    ringkasan: {
      total_materi: Number(data.ringkasan?.total_materi ?? 0),
      materi_selesai: Number(data.ringkasan?.materi_selesai ?? 0),
      persentase_progress: Number(data.ringkasan?.persentase_progress ?? 0),
    },
    progress_mingguan: Array.isArray(data.progress_mingguan)
      ? data.progress_mingguan
      : [],
    fokus_minggu_ini: data.fokus_minggu_ini ?? null,
    tugas_belum_selesai: Array.isArray(data.tugas_belum_selesai)
      ? data.tugas_belum_selesai
      : [],
    perkembangan_terbaru: Array.isArray(data.perkembangan_terbaru)
      ? data.perkembangan_terbaru
      : [],
  };
}

function formatDate(value) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ParentDashboard() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const idPengguna =
    user?.id_pengguna ||
    user?.id ||
    user?.data?.id_pengguna ||
    user?.user?.id_pengguna;

  const parentName =
    dashboard.orang_tua?.nama || user?.nama || user?.name || "Orang Tua";

  const childName = dashboard.anak?.nama || "Anak";
  const progress = dashboard.ringkasan.persentase_progress;

  const totalAktivitas = useMemo(() => {
    return dashboard.progress_mingguan.reduce(
      (total, item) => total + Number(item.total_aktivitas || 0),
      0
    );
  }, [dashboard.progress_mingguan]);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    if (!idPengguna) {
      setError("ID pengguna tidak ditemukan.");
      setLoading(false);
      return;
    }

    try {
      const response = await parentDashboardAPI.get(idPengguna);
      setDashboard(getDashboardData(response));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Dashboard orang tua belum dapat dimuat."
      );
      setDashboard(emptyDashboard);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [idPengguna]);

  return (
    <AppPageLayout role="Orang Tua" className="pb-12">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Aktivitas Belajar {childName}
        </h1>
        <p className="mt-2 text-lg text-slate-600">
          Pantau perkembangan dan fokus belajar {childName} minggu ini.
        </p>
      </section>

      {error && (
        <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-800 sm:flex-row sm:items-center sm:justify-between">
          <p>{error}</p>
          <button
            type="button"
            onClick={loadDashboard}
            className="flex items-center gap-2 font-semibold"
          >
            <RefreshCw size={18} />
            Coba lagi
          </button>
        </div>
      )}

      <div className="mt-10 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <TrendingUp size={22} className="text-blue-600" />
              Progres Mingguan
            </h2>

            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              {loading ? "..." : "Bagus!"}
            </span>
          </div>

          <div className="mt-8 h-36 rounded-xl border border-slate-100 bg-slate-50 px-5 py-4">
            <div className="flex h-full items-end justify-between gap-3">
              {["Sen", "Sel", "Rab", "Kam", "Jum"].map((day, index) => {
                const aktivitas = Number(
                  dashboard.progress_mingguan[index]?.total_aktivitas ?? 0
                );

                const height = aktivitas ? Math.min(aktivitas * 18, 100) : 8;

                return (
                  <div key={day} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex h-24 w-full items-end justify-center">
                      <div
                        className="w-8 rounded-t-lg bg-blue-600"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        index === 2 ? "text-blue-600" : "text-slate-500"
                      }`}
                    >
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-600">
            {loading
              ? "Memuat aktivitas belajar..."
              : `${childName} memiliki ${totalAktivitas} aktivitas belajar minggu ini.`}
          </p>
        </section>

        <section className="rounded-2xl bg-emerald-700 p-6 text-white shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Lightbulb size={22} />
            Fokus Minggu Ini
          </h2>

          <h3 className="mt-6 font-semibold">
            {dashboard.fokus_minggu_ini?.judul || "Pertahankan progres belajar"}
          </h3>

          <p className="mt-3 text-sm leading-6 text-emerald-50">
            {dashboard.fokus_minggu_ini?.deskripsi ||
              "Dampingi anak agar tetap konsisten menyelesaikan materi pembelajaran."}
          </p>

          <button
            type="button"
            className="mt-6 w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-emerald-700"
          >
            Lihat Tips Pendampingan
          </button>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <ClipboardList size={22} className="text-blue-600" />
            Tugas Belum Selesai
          </h2>

          <div className="mt-6 space-y-4">
            {loading && [1, 2].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-xl bg-slate-100"
              />
            ))}

            {!loading && dashboard.tugas_belum_selesai.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                <CheckCircle2 size={32} className="mx-auto text-emerald-600" />
                <p className="mt-3 font-semibold">Tidak ada tugas tertunda</p>
                <p className="mt-1 text-sm text-slate-500">
                  Semua tugas anak sudah selesai.
                </p>
              </div>
            )}

            {!loading &&
              dashboard.tugas_belum_selesai.map((item, index) => (
                <article
                  key={`${item.judul}-${index}`}
                  className="flex items-center gap-4 rounded-xl bg-blue-50 p-4"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                    <BookOpen size={22} />
                  </span>

                  <div>
                    <p className="font-bold">
                      {item.judul || item.judul_materi || "Tugas"}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {item.deskripsi || "Belum selesai dikerjakan"}
                    </p>
                  </div>
                </article>
              ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <TrendingUp size={22} className="text-emerald-600" />
            Perkembangan Terbaru
          </h2>

          <div className="mt-6 space-y-5">
            {loading && [1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
            ))}

            {!loading && dashboard.perkembangan_terbaru.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                <p className="font-semibold">Belum ada perkembangan terbaru</p>
                <p className="mt-1 text-sm text-slate-500">
                  Data akan muncul setelah anak mulai belajar.
                </p>
              </div>
            )}

            {!loading &&
              dashboard.perkembangan_terbaru.slice(0, 5).map((item, index) => (
                <article
                  key={`${item.kode_materi}-${index}`}
                  className="relative border-l-2 border-blue-100 pl-5"
                >
                  <span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-emerald-500" />

                  <p className="font-bold">
                    {item.status === "Selesai"
                      ? `Selesai ${item.judul_materi}`
                      : `Mulai ${item.judul_materi}`}
                  </p>

                  <p className="mt-1 text-sm text-slate-600">
                    {item.status === "Selesai"
                      ? `${childName} sudah menyelesaikan materi ini.`
                      : `${childName} sedang mengerjakan materi ini.`}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(item.tanggal_selesai || item.tanggal_mulai)}
                  </p>
                </article>
              ))}
          </div>
        </section>
      </div>
    </AppPageLayout>
  );
}