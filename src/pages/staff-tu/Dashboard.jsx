import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  CirclePlus,
  Clock3,
  GraduationCap,
  Menu,
  RefreshCw,
  Search,
  UserRound,
  UserRoundPlus,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import { staffDashboardAPI } from "../../services/api";

const emptyDashboard = {
  statistics: { total_siswa: 0, total_guru: 0, total_kelas: 0 },
  recent_activities: [],
};

const cards = [
  ["total_siswa", "Total Siswa", GraduationCap, "bg-blue-600"],
  ["total_guru", "Guru Aktif", UserRound, "bg-emerald-600"],
  ["total_kelas", "Kelas Terdaftar", Building2, "bg-blue-400"],
];

function getDashboardData(response) {
  return response.data?.data ?? emptyDashboard;
}

function relativeTime(value) {
  if (!value) return "Baru saja";

  const date = new Date(String(value).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return value;

  const minutes = Math.floor((Date.now() - date) / 60000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit yang lalu`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} jam yang lalu`;
  return `${Math.floor(minutes / 1440)} hari yang lalu`;
}

export default function StaffDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const showError = (requestError) => {
    setError(
      requestError.response?.data?.message ??
        "Data dashboard belum dapat dimuat. Silakan coba lagi.",
    );
  };

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await staffDashboardAPI.get();
      setDashboard(getDashboardData(response));
    } catch (requestError) {
      showError(requestError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    staffDashboardAPI
      .get()
      .then((response) => active && setDashboard(getDashboardData(response)))
      .catch((requestError) => active && showError(requestError))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  const activities = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return dashboard.recent_activities;

    return dashboard.recent_activities.filter((activity) =>
      [activity.nama, activity.role, activity.aktivitas]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [dashboard.recent_activities, search]);

  const name = user?.nama ?? user?.name ?? "Staff Tata Usaha";
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-slate-900">
      <Sidebar role="Staff TU" open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-72">
        <header className="flex h-20 items-center gap-4 px-5 sm:px-8 lg:px-10">
          <button
            type="button"
            aria-label="Buka menu"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-slate-200 bg-white p-2.5 lg:hidden"
          >
            <Menu size={21} />
          </button>

          <label className="flex h-11 w-full max-w-xs items-center gap-3 rounded-full border border-slate-300 bg-white px-4 text-slate-500">
            <Search size={20} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari aktivitas..."
              className="min-w-0 flex-1 bg-transparent outline-none"
            />
          </label>

          <div
            title={name}
            className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700"
          >
            {initials || "TU"}
          </div>
        </header>

        <main className="px-5 pb-12 pt-7 sm:px-8 lg:px-10">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Halo, Staff Tata Usaha!</h1>
          <p className="mt-2 text-lg text-slate-600">Pantau dan kelola data operasional sekolah hari ini.</p>

          {error && (
            <div className="mt-7 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700">
              <p>{error}</p>
              <button type="button" onClick={loadDashboard} className="flex items-center gap-2 font-semibold">
                <RefreshCw size={18} /> Coba lagi
              </button>
            </div>
          )}

          <section className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map(([key, label, Icon, color]) => (
              <article key={key} className="rounded-2xl border border-slate-300 bg-white px-6 py-6 shadow-sm">
                <div className="flex items-center gap-5">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-full text-white ${color}`}>
                    <Icon size={23} />
                  </span>
                  <p className="font-medium text-slate-600">{label}</p>
                </div>
                <p className="mt-3 text-center text-3xl font-bold">
                  {loading ? "..." : dashboard.statistics?.[key] ?? 0}
                </p>
              </article>
            ))}
          </section>

          <div className="mt-12 grid gap-6 xl:grid-cols-[minmax(0,1fr)_294px]">
            <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm sm:p-8">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Aktivitas Terkini</h2>
                <span className="text-sm font-semibold text-blue-600">
                  {dashboard.recent_activities.length} aktivitas
                </span>
              </div>

              <div className="mt-7 space-y-4">
                {loading && [1, 2, 3].map((item) => (
                  <div key={item} className="h-20 animate-pulse rounded-xl bg-slate-100" />
                ))}

                {!loading && activities.length === 0 && (
                  <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-center">
                    <Clock3 size={32} className="text-slate-400" />
                    <p className="mt-3 font-semibold">
                      {search ? "Aktivitas tidak ditemukan" : "Belum ada aktivitas terkini"}
                    </p>
                  </div>
                )}

                {!loading && activities.map((activity, index) => (
                  <article key={`${activity.created_at}-${index}`} className="flex items-center gap-4 rounded-xl border border-slate-300 p-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                      <Clock3 size={22} />
                    </span>
                    <div>
                      <p className="font-semibold">{activity.aktivitas}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {activity.nama} - {activity.role} - {relativeTime(activity.created_at)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold">Aksi Cepat</h2>
              <div className="mt-6 space-y-4">
                <QuickAction title="Daftarkan Siswa" description="Formulir pendaftaran baru" icon={ArrowRight} primary />
                <QuickAction title="Tambah Guru" description="Input data pengajar" icon={CirclePlus} />
                <QuickAction title="Buat Kelas Baru" description="Manajemen ruang & sesi" icon={UserRoundPlus} />
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

function QuickAction({ title, description, icon: Icon, primary = false }) {
  const colors = primary
    ? "bg-blue-600 text-white hover:bg-blue-700"
    : "border border-blue-200 bg-blue-100 text-slate-900 hover:bg-blue-200";

  return (
    <button type="button" className={`flex w-full items-center justify-between rounded-2xl px-6 py-6 text-left shadow-sm ${colors}`}>
      <span>
        <strong className="block text-xl">{title}</strong>
        <span className={`mt-1 block text-sm ${primary ? "text-blue-100" : "text-slate-600"}`}>
          {description}
        </span>
      </span>
      <Icon size={28} className={primary ? "" : "text-blue-700"} />
    </button>
  );
}
