import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Puzzle, X } from "lucide-react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import { studentExercisesAPI } from "../../services/api";

function imageUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const backendUrl = import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, "");
  return `${backendUrl}/${String(path).replace(/^\/+/, "")}`;
}

export default function DetailLatihan() {
  const { kodeMateri } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [exercise, setExercise] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    studentExercisesAPI
      .detail(kodeMateri)
      .then((response) => {
        if (!active) return;
        const data = response.data?.data;
        const savedAnswers = Object.fromEntries(
          (data?.soal ?? [])
            .filter((question) => question.jawaban_siswa)
            .map((question) => [question.kode_soal, question.jawaban_siswa]),
        );
        const repeat = searchParams.get("ulang") === "1";
        const startIndex = repeat
          ? 0
          : Math.min(Number(data?.sudah_dijawab ?? 0), Math.max(Number(data?.total_soal ?? 1) - 1, 0));
        setExercise(data);
        setAnswers(savedAnswers);
        setQuestionIndex(startIndex);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message ?? "Latihan belum dapat dimuat.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [kodeMateri, searchParams]);

  const submitAnswer = async () => {
    const question = exercise.soal[questionIndex];
    const selectedAnswer = answers[question.kode_soal];
    if (!selectedAnswer) {
      await Swal.fire("Pilih jawaban", "Pilih salah satu jawaban sebelum melanjutkan.", "info");
      return;
    }

    const isLastQuestion = questionIndex === exercise.total_soal - 1;
    setSaving(true);

    try {
      await studentExercisesAPI.saveAnswer(question.kode_soal, selectedAnswer);
      const targetPage = isLastQuestion ? exercise.total_soal : questionIndex + 2;
      await studentExercisesAPI.updateProgress(kodeMateri, targetPage);

      if (!isLastQuestion) {
        setQuestionIndex((current) => current + 1);
        return;
      }

      const response = await studentExercisesAPI.finish(kodeMateri);
      const result = response.data?.data ?? {};
      await Swal.fire({
        title: "Latihan selesai!",
        html: `<p style="font-size:18px">Nilai kamu</p><strong style="font-size:42px;color:#2563eb">${result.nilai ?? 0}</strong><p>${result.jumlah_benar ?? 0} benar dari ${result.total_soal ?? 0} soal</p>`,
        icon: "success",
        confirmButtonText: "Kembali ke daftar latihan",
        confirmButtonColor: "#2563eb",
      });
      navigate("/siswa/latihan");
    } catch (requestError) {
      await Swal.fire("Gagal menyimpan jawaban", requestError.response?.data?.message ?? "Silakan coba lagi.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">Memuat latihan...</div>;
  }

  if (error || !exercise || exercise.total_soal === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-5 text-center">
        <Puzzle size={40} className="text-slate-400" />
        <p className="font-semibold">{error || "Latihan ini belum memiliki soal."}</p>
        <button type="button" onClick={() => navigate("/siswa/latihan")} className="rounded-xl bg-blue-600 px-5 py-3 text-white">Kembali ke daftar latihan</button>
      </div>
    );
  }

  const question = exercise.soal[questionIndex];
  const selectedAnswer = answers[question.kode_soal];
  const currentQuestion = questionIndex + 1;
  const options = [
    ["A", question.opsi?.opsi_a],
    ["B", question.opsi?.opsi_b],
    ["C", question.opsi?.opsi_c],
  ];

  return (
    <main className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-10">
          <button type="button" aria-label="Tutup latihan" onClick={() => navigate("/siswa/latihan")} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={23} /></button>
          <h1 className="text-center text-lg font-bold sm:text-xl">Latihan {exercise.materi.nama_mapel}: {exercise.materi.judul}</h1>
          <span className="w-10" />
        </div>
        <div className="h-2 bg-slate-200">
          <div className="h-full bg-blue-500 transition-all" style={{ width: `${(currentQuestion / exercise.total_soal) * 100}%` }} />
        </div>
        <div className="mx-auto flex max-w-6xl justify-between px-5 py-3 text-sm text-slate-600 sm:px-10">
          <span>Progres Belajar</span>
          <span>Soal {currentQuestion} dari {exercise.total_soal}</span>
        </div>
      </header>

      <section className="mx-auto w-full max-w-2xl flex-1 px-5 py-10 sm:py-12">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-slate-700">{currentQuestion}</span>
            <h2 className="text-2xl font-bold leading-snug sm:text-3xl">{question.pertanyaan}</h2>
          </div>
          {question.gambar && (
            <img src={imageUrl(question.gambar)} alt="Ilustrasi soal" className="mt-8 max-h-96 w-full rounded-xl object-cover" />
          )}
        </article>

        <div className="mt-8 space-y-3">
          {options.map(([letter, text]) => text && (
            <button
              key={letter}
              type="button"
              onClick={() => setAnswers((current) => ({ ...current, [question.kode_soal]: letter }))}
              className={`flex w-full items-center gap-5 rounded-2xl border-2 bg-white px-6 py-4 text-left font-semibold transition ${
                selectedAnswer === letter
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-slate-200 hover:border-blue-300"
              }`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${selectedAnswer === letter ? "border-blue-500 bg-blue-500 text-white" : "border-slate-200"}`}>
                {selectedAnswer === letter ? <CheckCircle2 size={20} /> : letter}
              </span>
              {text}
            </button>
          ))}
        </div>
      </section>

      <footer className="sticky bottom-0 border-t bg-white px-5 py-6 shadow-[0_-10px_30px_rgba(15,23,42,0.06)]">
        <div className="mx-auto flex max-w-2xl justify-end">
          <button type="button" onClick={submitAnswer} disabled={saving} className="flex items-center gap-2 rounded-full bg-blue-500 px-9 py-3.5 font-semibold text-white hover:bg-blue-600 disabled:bg-blue-300">
            {saving ? "Menyimpan..." : currentQuestion === exercise.total_soal ? "Selesaikan" : "Lanjut"} <ArrowRight size={19} />
          </button>
        </div>
      </footer>
    </main>
  );
}
