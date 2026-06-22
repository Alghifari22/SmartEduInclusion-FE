import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, Menu, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import { studentDashboardAPI } from "../../services/api";

const emptyDashboard = {
  progress_hari_ini: { total_materi: 0, materi_selesai: 0, persentase: 0 },
  materi_hari_ini: [],
  kuis_harian: null,
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const name = user?.nama ?? user?.name ?? "Siswa";

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await studentDashboardAPI.get();
      setDashboard(response.data?.data ?? emptyDashboard);
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Dashboard belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    studentDashboardAPI
      .get()
      .then((response) => active && setDashboard(response.data?.data ?? emptyDashboard))
      .catch((requestError) => active && setError(requestError.response?.data?.message ?? "Dashboard belum dapat dimuat."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const progress = Number(dashboard.progress_hari_ini?.persentase ?? 0);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-slate-900">
      <Sidebar role="Siswa" open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-72">
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:px-10">
          <button type="button" aria-label="Buka menu" onClick={() => setSidebarOpen(true)} className="mb-5 rounded-xl border bg-white p-2.5 lg:hidden">
            <Menu size={21} />
          </button>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Halo, {name}! Semangat belajar ya!</h1>
          <p className="mt-2 max-w-2xl text-slate-600">Mari selesaikan petualangan belajarmu hari ini satu per satu.</p>

          {error && (
            <div className="mt-6 flex max-w-3xl items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
              <span>{error}</span>
              <button type="button" onClick={loadDashboard} className="flex items-center gap-2 font-semibold"><RefreshCw size={17} /> Coba lagi</button>
            </div>
          )}

          <section className="mt-7 max-w-3xl rounded-2xl border border-slate-300 bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-bold">Progress Hari Ini</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {loading ? "Memuat progress..." : `${dashboard.progress_hari_ini?.materi_selesai ?? 0} dari ${dashboard.progress_hari_ini?.total_materi ?? 0} materi selesai`}
                </p>
              </div>
              <strong className="text-3xl text-emerald-700">{loading ? "..." : `${progress}%`}</strong>
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-blue-100">
              <div className="h-full rounded-full bg-emerald-700 transition-all" style={{ width: `${Math.min(progress, 100)}%` }} />
            </div>
          </section>

          <section className="mt-12">
            <h2 className="flex items-center gap-2 text-xl font-bold"><BookOpen size={22} className="text-blue-600" /> Materi Hari Ini</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {loading && [1, 2, 3].map((item) => <div key={item} className="h-56 animate-pulse rounded-2xl bg-slate-200" />)}
              {!loading && dashboard.materi_hari_ini?.length === 0 && (
                <p className="col-span-full rounded-2xl border border-dashed p-8 text-center text-slate-500">Belum ada materi untuk hari ini.</p>
              )}
              {!loading && dashboard.materi_hari_ini?.map((material) => {
                const done = material.status === "Selesai";
                return (
                  <article key={material.kode_materi} className="rounded-2xl border border-slate-300 bg-white p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-blue-700"><BookOpen size={20} /></div>
                    <p className="mt-5 text-xs font-semibold uppercase text-blue-600">{material.nama_mapel}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <h3 className="font-bold">{material.judul}</h3>
                      {done && <span className="rounded bg-slate-200 px-2 py-0.5 text-xs">Selesai</span>}
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{material.deskripsi || "Tidak ada deskripsi"}</p>
                    <div className="mt-6 text-sm">
                      {done ? (
                        <span className="flex items-center gap-1.5 text-slate-500"><CheckCircle2 size={14} /> Sudah dibaca</span>
                      ) : (
                        <button type="button" onClick={() => navigate(`/siswa/materi/${material.kode_materi}`)} className="flex items-center gap-1 font-semibold text-blue-600">Mulai Belajar <ArrowRight size={14} /></button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
