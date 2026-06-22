import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, RefreshCw, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppPageLayout from "../../components/AppPageLayout";
import Pagination from "../../components/Pagination";
import SubjectFilter from "../../components/SubjectFilter";
import { studentMaterialsAPI, subjectsAPI } from "../../services/api";

function statusStyle(status) {
  if (status === "Selesai") return "bg-emerald-100 text-emerald-700";
  if (status === "Belum Mulai") return "bg-slate-100 text-slate-600";
  return "bg-blue-100 text-blue-700";
}

export default function Materi() {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    subjectsAPI.list().then((response) => {
      if (active) setSubjects(response.data?.data ?? []);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    studentMaterialsAPI
      .list({ page, per_page: 9, kode_mapel: selectedSubject || undefined })
      .then((response) => {
        if (!active) return;
        setMaterials(response.data?.data ?? []);
        setPagination(response.data?.pagination ?? { current_page: 1, last_page: 1 });
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message ?? "Materi belum dapat dimuat.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, selectedSubject]);

  const changeFilter = (code) => {
    setLoading(true);
    setPage(1);
    setSelectedSubject(code);
  };

  const changePage = (nextPage) => {
    setLoading(true);
    setPage(nextPage);
  };

  return (
    <AppPageLayout role="Siswa">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Daftar Materi Belajar</h1>
        <p className="mt-2 max-w-2xl text-lg leading-7 text-slate-600">
          Pilih materi yang ingin kamu pelajari hari ini. Pelajari satu per satu ya.
        </p>

        <SubjectFilter
          subjects={subjects}
          selectedSubject={selectedSubject}
          allLabel="Semua Materi"
          onChange={changeFilter}
        />

        {error && (
          <div className="mt-7 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <span>{error}</span>
            <button type="button" onClick={() => changePage(page)} className="flex items-center gap-2 font-semibold"><RefreshCw size={17} /> Coba lagi</button>
          </div>
        )}

        <section className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {loading && [1, 2, 3].map((item) => <div key={item} className="h-96 animate-pulse rounded-2xl bg-slate-200" />)}
          {!loading && materials.length === 0 && (
            <p className="col-span-full rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500">Belum ada materi tersedia.</p>
          )}
          {!loading && materials.map((material) => {
            const progress = Number(material.progress ?? 0);
            const finished = material.status === "Selesai";
            return (
              <article key={material.kode_materi} className="flex min-h-96 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-wide text-blue-700">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100"><BookOpen size={19} /></span>
                    {material.nama_mapel}
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${statusStyle(material.status)}`}>
                    {material.status}
                  </span>
                </div>

                <h2 className="mt-7 text-xl font-semibold">{material.judul}</h2>
                <p className="mt-3 line-clamp-4 leading-6 text-slate-600">{material.deskripsi || "Tidak ada deskripsi materi."}</p>

                <div className="mt-auto pt-8">
                  {progress > 0 && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs font-semibold uppercase text-slate-600"><span>Progress</span><span>{progress}%</span></div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-blue-100"><div className={`h-full rounded-full ${finished ? "bg-emerald-600" : "bg-blue-600"}`} style={{ width: `${Math.min(progress, 100)}%` }} /></div>
                    </div>
                  )}
                  <button type="button" onClick={() => navigate(`/siswa/materi/${material.kode_materi}`)} className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold ${finished ? "text-blue-600 hover:bg-blue-50" : progress > 0 ? "bg-blue-100 text-slate-900 hover:bg-blue-200" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
                    {finished ? <><RotateCcw size={17} /> Pelajari Ulang</> : <>{progress > 0 ? "Lanjutkan Belajar" : "Mulai Belajar"}<ArrowRight size={17} /></>}
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        <Pagination
          currentPage={pagination.current_page}
          lastPage={pagination.last_page}
          onPageChange={changePage}
        />
    </AppPageLayout>
  );
}
