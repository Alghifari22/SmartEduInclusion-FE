import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckSquare,
  RefreshCw,
  Search,
} from "lucide-react";
import AppPageLayout from "../../components/AppPageLayout";
import { useAuth } from "../../context/AuthContext";
import { teacherDashboardAPI } from "../../services/api";

const emptyDashboard = {
  kode_mapel: "",
  progress: {
    judul_materi: "",
    persentase: 0,
    siswa_selesai: 0,
    total_siswa: 0,
  },
  siswa_tertinggal: 0,
  kuis_dinilai: 0,
  daftar_siswa: [],
  activities: [],
};

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await teacherDashboardAPI.get();
      setDashboard(response.data?.data ?? emptyDashboard);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ??
          "Dashboard guru belum dapat dimuat. Silakan coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    teacherDashboardAPI
      .get()
      .then((response) => {
        if (active) setDashboard(response.data?.data ?? emptyDashboard);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ??
              "Dashboard guru belum dapat dimuat. Silakan coba lagi.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const students = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return dashboard.daftar_siswa ?? [];

    return (dashboard.daftar_siswa ?? []).filter((student) =>
      [student.id_pengguna, student.nama].join(" ").toLowerCase().includes(keyword),
    );
  }, [dashboard.daftar_siswa, search]);

  const name = user?.nama ?? user?.name ?? "Guru";
  const progress = Math.min(Number(dashboard.progress?.persentase ?? 0), 100);

  return (
    <AppPageLayout role="Guru" className="mx-auto max-w-[1240px] pb-12">
      <header>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Dashboard Guru</h1>
        <p className="mt-1 text-slate-600">Selamat datang, {name}!</p>
      </header>

      {error && (
        <div className="mt-7 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700">
          <p>{error}</p>
          <button type="button" onClick={loadDashboard} className="flex items-center gap-2 font-semibold">
            <RefreshCw size={18} /> Coba lagi
          </button>
        </div>
      )}

      <section className="mt-10 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
        <article className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-semibold">
              <BarChart3 size={21} className="text-blue-600" /> Progres Rata-rata Kelas
            </h2>
            {dashboard.kode_mapel && (
              <span className="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-700">
                {dashboard.kode_mapel}
              </span>
            )}
          </div>

          <p className="mt-5 text-slate-600">
            {loading
              ? "Memuat progres kelas..."
              : `Berdasarkan penyelesaian materi “${dashboard.progress?.judul_materi || "Belum tersedia"}”.`}
          </p>

          <div className="mt-7 grid items-end gap-5 sm:grid-cols-[120px_minmax(0,1fr)]">
            <strong className="text-5xl text-blue-700">{loading ? "..." : `${progress}%`}</strong>
            <div>
              <p className="mb-3 text-right font-semibold">
                {loading
                  ? "Memuat data siswa..."
                  : `${dashboard.progress?.siswa_selesai ?? 0}/${dashboard.progress?.total_siswa ?? 0} siswa selesai`}
              </p>
              <div className="h-3 overflow-hidden rounded-full bg-blue-100">
                <div
                  className="h-full rounded-full bg-emerald-700 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </article>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <SummaryCard
            icon={AlertTriangle}
            value={dashboard.siswa_tertinggal}
            label="Siswa Tertinggal"
            loading={loading}
            color="red"
          />
          <SummaryCard
            icon={CheckSquare}
            value={dashboard.kuis_dinilai}
            label="Latihan Dinilai"
            loading={loading}
            color="emerald"
          />
        </div>
      </section>

      <section className="mt-10 overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
        <div className="flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <h2 className="text-lg font-semibold">Daftar Siswa & Status Penyelesaian</h2>
          <label className="flex h-11 w-full items-center gap-3 rounded-xl bg-slate-100 px-4 text-slate-500 sm:max-w-xs">
            <Search size={19} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari siswa..."
              className="min-w-0 flex-1 bg-transparent outline-none"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead className="border-y border-slate-300 bg-slate-50 text-sm uppercase tracking-wide text-slate-600">
              <tr>
                <th className="w-20 px-6 py-4 font-semibold">No</th>
                <th className="px-6 py-4 font-semibold">Nama Siswa</th>
                <th className="px-6 py-4 font-semibold">Status Penyelesaian</th>
                <th className="px-6 py-4 font-semibold">Skor Terakhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                    Memuat data siswa...
                  </td>
                </tr>
              )}
              {!loading && students.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                    {search ? "Siswa tidak ditemukan." : "Belum ada data siswa."}
                  </td>
                </tr>
              )}
              {!loading &&
                students.map((student, index) => (
                  <StudentRow key={student.id_pengguna} student={student} number={index + 1} />
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppPageLayout>
  );
}

function SummaryCard({ icon: Icon, value, label, loading, color }) {
  const colors =
    color === "red"
      ? "bg-red-50 text-red-600"
      : "bg-emerald-100 text-emerald-700";

  return (
    <article className="flex items-center gap-5 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${colors}`}>
        <Icon size={22} />
      </span>
      <div>
        <strong className="text-xl">{loading ? "..." : value ?? 0}</strong>
        <p className="mt-1 text-slate-600">{label}</p>
      </div>
    </article>
  );
}

function StudentRow({ student, number }) {
  const percentage = Math.min(Number(student.persentase ?? 0), 100);
  const progressColor = percentage >= 100 ? "bg-emerald-700" : percentage < 50 ? "bg-red-600" : "bg-blue-600";
  const textColor = percentage >= 100 ? "text-emerald-700" : percentage < 50 ? "text-red-600" : "text-blue-700";
  const scoreAvailable = student.skor_terakhir !== null && student.skor_terakhir !== undefined;

  return (
    <tr>
      <td className="px-6 py-5 text-slate-600">{number}</td>
      <td className="px-6 py-5 font-medium">{student.nama}</td>
      <td className="px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="h-2 w-32 overflow-hidden rounded-full bg-blue-100">
            <div className={`h-full rounded-full ${progressColor}`} style={{ width: `${percentage}%` }} />
          </div>
          <span className={`text-sm font-medium ${textColor}`}>{student.status || `${percentage}%`}</span>
        </div>
      </td>
      <td className="px-6 py-5">
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${scoreAvailable ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
          {scoreAvailable ? student.skor_terakhir : "N/A"}
        </span>
      </td>
    </tr>
  );
}
