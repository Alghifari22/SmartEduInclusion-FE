import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Puzzle,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppPageLayout from "../../components/AppPageLayout";
import Pagination from "../../components/Pagination";
import SubjectFilter from "../../components/SubjectFilter";
import { studentExercisesAPI, subjectsAPI } from "../../services/api";

function exerciseStatus(progress) {
  if (progress >= 100) return { label: "Selesai", className: "bg-emerald-100 text-emerald-700" };
  if (progress > 0) return { label: "Sedang Dikerjakan", className: "bg-blue-100 text-blue-700" };
  return { label: "Belum Mulai", className: "bg-slate-100 text-slate-600" };
}

async function addProgress(exercises) {
  const results = await Promise.allSettled(
    exercises.map((exercise) => studentExercisesAPI.progress(exercise.kode_materi)),
  );

  return exercises.map((exercise, index) => {
    const response = results[index].status === "fulfilled" ? results[index].value : null;
    const progressData = response?.data?.message ?? {};
    return {
      ...exercise,
      progress: Number(progressData.progress ?? 0),
      sudah_dijawab: Number(progressData.sudah_dijawab ?? 0),
    };
  });
}

export default function Latihan() {
  const navigate = useNavigate();
  const [exercises, setExercises] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    subjectsAPI
      .list()
      .then((response) => active && setSubjects(response.data?.data ?? []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    studentExercisesAPI
      .list({ page, per_page: 9, kode_mapel: selectedSubject || undefined })
      .then(async (response) => {
        const data = await addProgress(response.data?.data ?? []);
        if (!active) return;
        setExercises(data);
        setPagination(response.data?.pagination ?? { current_page: 1, last_page: 1 });
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message ?? "Latihan soal belum dapat dimuat.");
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
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Daftar Latihan Soal</h1>
        <p className="mt-2 max-w-2xl text-lg leading-7 text-slate-600">
          Pilih latihan yang ingin kamu kerjakan. Selesaikan dengan tenang, satu soal demi satu.
        </p>

        <SubjectFilter
          subjects={subjects}
          selectedSubject={selectedSubject}
          allLabel="Semua Latihan"
          onChange={changeFilter}
        />

        {error && (
          <div className="mt-7 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <span>{error}</span>
            <button type="button" onClick={() => changePage(page)} className="flex items-center gap-2 font-semibold">
              <RefreshCw size={17} /> Coba lagi
            </button>
          </div>
        )}

        <section className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {loading && [1, 2, 3].map((item) => (
            <div key={item} className="h-96 animate-pulse rounded-2xl bg-slate-200" />
          ))}

          {!loading && exercises.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500">
              <Puzzle size={36} className="mx-auto mb-3" />
              Belum ada latihan soal tersedia.
            </div>
          )}

          {!loading && exercises.map((exercise) => {
            const status = exerciseStatus(exercise.progress);
            const finished = exercise.progress >= 100;
            return (
              <article
                key={exercise.kode_materi}
                className="flex min-h-96 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-wide text-violet-700">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100">
                      <Puzzle size={19} />
                    </span>
                    {exercise.nama_mapel}
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${status.className}`}>
                    {status.label}
                  </span>
                </div>

                <h2 className="mt-7 text-xl font-semibold">{exercise.judul}</h2>
                <p className="mt-3 line-clamp-3 leading-6 text-slate-600">
                  {exercise.deskripsi || "Uji pemahamanmu melalui latihan soal ini."}
                </p>
                <p className="mt-4 text-sm font-medium text-slate-500">
                  {exercise.jumlah_soal} soal
                </p>

                <div className="mt-auto pt-8">
                  <div className="mb-4">
                    <div className="flex justify-between text-xs font-semibold uppercase text-slate-600">
                      <span>{exercise.sudah_dijawab} soal dijawab</span>
                      <span>{exercise.progress}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-blue-100">
                      <div
                        className={`h-full rounded-full ${finished ? "bg-emerald-600" : "bg-blue-600"}`}
                        style={{ width: `${Math.min(exercise.progress, 100)}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/siswa/latihan/${exercise.kode_materi}${finished ? "?ulang=1" : ""}`)}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold ${finished ? "text-blue-600 hover:bg-blue-50" : exercise.progress > 0 ? "bg-blue-100 hover:bg-blue-200" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                  >
                    {finished ? (
                      <><RotateCcw size={17} /> Kerjakan Ulang</>
                    ) : (
                      <>{exercise.progress > 0 ? "Lanjutkan Latihan" : "Mulai Latihan"}<ArrowRight size={17} /></>
                    )}
                  </button>
                  {finished && (
                    <p className="mt-3 flex items-center justify-center gap-1 text-xs text-emerald-700">
                      <CheckCircle2 size={14} /> Semua soal telah dijawab
                    </p>
                  )}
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
