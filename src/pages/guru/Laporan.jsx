import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Award, CheckCircle2, Download, RefreshCw, Search } from "lucide-react";
import Swal from "sweetalert2";
import AppPageLayout from "../../components/AppPageLayout";
import { teacherReportsAPI } from "../../services/api";

const emptyReport = {
  kelas: [],
  ringkasan: { penyelesaian_materi: 0, rata_rata_nilai: 0, siswa_berisiko: 0, total_siswa: 0 },
  tren_mingguan: [],
  distribusi_nilai: { sangat_baik: 0, baik: 0, cukup: 0, kurang: 0 },
  performa_kelas: [],
};

export default function LaporanGuru() {
  const [report, setReport] = useState(emptyReport);
  const [selectedClass, setSelectedClass] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReport = async (classCode = selectedClass) => {
    setLoading(true);
    setError("");
    try {
      const response = await teacherReportsAPI.get(classCode ? { kode_kelas: classCode } : {});
      setReport(response.data?.data ?? emptyReport);
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Laporan belum dapat dimuat.");
    } finally { setLoading(false); }
  };

  useEffect(() => {
    let active = true;
    teacherReportsAPI.get({})
      .then((response) => { if (active) setReport(response.data?.data ?? emptyReport); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message ?? "Laporan belum dapat dimuat."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const classOptions = report.kelas ?? [];
  const rows = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return (report.performa_kelas ?? []).filter((item) => item.nama_kelas.toLowerCase().includes(keyword));
  }, [report.performa_kelas, search]);

  const changeClass = (event) => {
    const value = event.target.value;
    setSelectedClass(value);
    loadReport(value);
  };

  const exportCsv = async () => {
    const data = report.performa_kelas ?? [];
    if (!data.length) {
      await Swal.fire("Tidak ada data", "Belum ada data laporan untuk diekspor.", "info");
      return;
    }
    const header = ["Kelas", "Jumlah Siswa", "Partisipasi", "Penyelesaian Materi", "Rata-rata Nilai", "Status"];
    const lines = data.map((item) => [item.nama_kelas, item.total_siswa, `${item.partisipasi}%`, `${item.penyelesaian}%`, item.rata_rata_nilai, item.status]);
    const csv = [header, ...lines].map((line) => line.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `laporan-performa-${selectedClass || "semua-kelas"}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const summary = report.ringkasan ?? emptyReport.ringkasan;

  return (
    <AppPageLayout role="Guru" className="mx-auto max-w-[1240px] pb-12">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Laporan Performa</h1><p className="mt-2 text-slate-600">Analisis pembelajaran siswa pada mata pelajaran yang Anda ajar.</p></div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select value={selectedClass} onChange={changeClass} className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"><option value="">Semua Kelas</option>{classOptions.map((item) => <option key={item.kode_kelas} value={item.kode_kelas}>{item.nama_kelas}</option>)}</select>
          <button type="button" onClick={exportCsv} className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"><Download size={18} /> Ekspor</button>
        </div>
      </header>

      {error && <div className="mt-7 flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700"><span>{error}</span><button type="button" onClick={() => loadReport()} className="flex items-center gap-2 font-semibold"><RefreshCw size={17} /> Coba lagi</button></div>}

      <section className="mt-8 grid gap-5 md:grid-cols-3">
        <SummaryCard icon={CheckCircle2} label="Penyelesaian Materi" value={`${summary.penyelesaian_materi ?? 0}%`} note={`Rata-rata dari ${summary.total_siswa ?? 0} siswa`} color="blue" loading={loading} />
        <SummaryCard icon={Award} label="Rata-rata Nilai Latihan" value={summary.rata_rata_nilai ?? 0} note="Berdasarkan latihan yang telah dinilai" color="emerald" loading={loading} />
        <SummaryCard icon={AlertTriangle} label="Siswa Berisiko" value={summary.siswa_berisiko ?? 0} note="Rata-rata nilai di bawah 60" color="red" loading={loading} />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-bold">Penyelesaian Mingguan</h2><p className="mt-1 text-sm text-slate-500">Jumlah penyelesaian materi selama 6 minggu terakhir</p><WeeklyChart data={report.tren_mingguan} loading={loading} /></article>
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-bold">Distribusi Nilai</h2><p className="mt-1 text-sm text-slate-500">Klasifikasi hasil latihan siswa</p><Distribution data={report.distribusi_nilai} loading={loading} /></article>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-bold">Performa Detail per Kelas</h2><p className="mt-1 text-sm text-slate-500">Partisipasi, penyelesaian, dan hasil latihan</p></div><label className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-slate-500"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama kelas..." className="outline-none" /></label></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="border-y bg-slate-50 text-slate-600"><tr><th className="px-5 py-3">Nama Kelas</th><th className="px-5 py-3">Jumlah Siswa</th><th className="px-5 py-3">Partisipasi</th><th className="px-5 py-3">Penyelesaian</th><th className="px-5 py-3">Rata-rata Nilai</th><th className="px-5 py-3">Status</th></tr></thead><tbody className="divide-y">{loading && <tr><td colSpan="6" className="px-5 py-10 text-center text-slate-500">Memuat laporan...</td></tr>}{!loading && rows.length === 0 && <tr><td colSpan="6" className="px-5 py-10 text-center text-slate-500">Data performa belum tersedia</td></tr>}{!loading && rows.map((item) => <ClassRow key={item.kode_kelas} item={item} />)}</tbody></table></div>
      </section>
    </AppPageLayout>
  );
}

function SummaryCard({ icon: Icon, label, value, note, color, loading }) {
  const colors = { blue: "bg-blue-100 text-blue-700", emerald: "bg-emerald-100 text-emerald-700", red: "bg-red-50 text-red-600" };
  return <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><span className={`flex h-12 w-12 items-center justify-center rounded-xl ${colors[color]}`}><Icon size={22} /></span><p className="mt-6 text-slate-600">{label}</p><strong className="mt-1 block text-4xl">{loading ? "..." : value}</strong><p className="mt-3 text-xs text-slate-500">{note}</p></article>;
}

function WeeklyChart({ data = [], loading }) {
  if (loading) return <div className="mt-8 h-52 animate-pulse rounded-xl bg-slate-100" />;
  return <div className="mt-8 flex h-52 items-end gap-4 border-b border-slate-300 px-2">{data.map((item) => <div key={item.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-xs font-semibold text-blue-700">{item.jumlah}</span><div className="w-full max-w-12 rounded-t-lg bg-blue-500 transition-all" style={{ height: `${Math.max(item.persentase, item.jumlah ? 8 : 2)}%` }} /><span className="pb-2 text-xs text-slate-500">{item.label}</span></div>)}</div>;
}

function Distribution({ data = {}, loading }) {
  const items = [["Sangat Baik (85 - 100)", "sangat_baik", "bg-emerald-600"], ["Baik (70 - 84)", "baik", "bg-blue-600"], ["Cukup (60 - 69)", "cukup", "bg-sky-400"], ["Kurang (< 60)", "kurang", "bg-red-600"]];
  return <div className="mt-8 space-y-6">{items.map(([label, key, color]) => <div key={key}><div className="mb-2 flex justify-between text-sm"><span className="font-medium">{label}</span><strong>{loading ? "..." : `${data?.[key] ?? 0}%`}</strong></div><div className="h-3 overflow-hidden rounded-full bg-blue-100"><div className={`h-full rounded-full ${color}`} style={{ width: `${loading ? 0 : data?.[key] ?? 0}%` }} /></div></div>)}</div>;
}

function ClassRow({ item }) {
  const statusClass = item.status === "Optimal" ? "bg-emerald-100 text-emerald-700" : item.status === "Perlu Perhatian" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700";
  return <tr className="hover:bg-slate-50"><td className="px-5 py-4 font-semibold">{item.nama_kelas}</td><td className="px-5 py-4">{item.total_siswa}</td><td className="px-5 py-4"><Progress value={item.partisipasi} color="bg-emerald-600" /></td><td className="px-5 py-4"><Progress value={item.penyelesaian} color="bg-blue-600" /></td><td className="px-5 py-4 font-bold">{item.rata_rata_nilai}</td><td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}>{item.status}</span></td></tr>;
}

function Progress({ value, color }) {
  return <div className="flex items-center gap-3"><span className="w-9 text-xs">{value}%</span><div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200"><div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(value, 100)}%` }} /></div></div>;
}
