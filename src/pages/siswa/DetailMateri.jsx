import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { studentMaterialsAPI } from "../../services/api";

function imageUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const backendUrl = import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, "");
  return `${backendUrl}/${String(path).replace(/^\/+/, "")}`;
}

export default function DetailMateri() {
  const { kodeMateri } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    studentMaterialsAPI
      .detail(kodeMateri)
      .then((response) => {
        if (!active) return;
        const data = response.data?.data;
        setDetail(data);
        const lastPage = Number(data?.materi?.halaman_terakhir ?? 1);
        setPageIndex(Math.min(Math.max(lastPage - 1, 0), Math.max((data?.total_halaman ?? 1) - 1, 0)));
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message ?? "Detail materi belum dapat dimuat.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [kodeMateri]);

  const moveTo = async (nextIndex) => {
    setSaving(true);
    try {
      await studentMaterialsAPI.updateProgress(kodeMateri, nextIndex + 1);
      setPageIndex(nextIndex);
    } catch (requestError) {
      await Swal.fire("Progress gagal disimpan", requestError.response?.data?.message ?? "Silakan coba lagi.", "error");
    } finally {
      setSaving(false);
    }
  };

  const finish = async () => {
    setSaving(true);
    try {
      await studentMaterialsAPI.updateProgress(kodeMateri, detail.total_halaman);
      await Swal.fire("Materi selesai", "Progress belajarmu sudah disimpan.", "success");
      navigate("/siswa/materi");
    } catch (requestError) {
      await Swal.fire("Progress gagal disimpan", requestError.response?.data?.message ?? "Silakan coba lagi.", "error");
      setSaving(false);
    }
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[#f7f8ff] text-slate-600">Memuat materi...</div>;

  if (error || !detail || detail.total_halaman === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f7f8ff] px-5 text-center">
        <BookOpen size={40} className="text-slate-400" />
        <p className="font-semibold">{error || "Materi ini belum memiliki halaman."}</p>
        <button type="button" onClick={() => navigate("/siswa/materi")} className="rounded-xl bg-blue-600 px-5 py-3 text-white">Kembali ke daftar materi</button>
      </div>
    );
  }

  const page = detail.halaman[pageIndex];
  const currentPage = pageIndex + 1;
  const isLastPage = currentPage === detail.total_halaman;

  return (
    <main className="flex min-h-screen flex-col bg-[#f7f8ff] px-5 py-7 text-slate-900 sm:px-10 lg:px-20">
      <header className="flex items-center gap-5">
        <button type="button" aria-label="Tutup materi" onClick={() => navigate("/siswa/materi")} className="rounded-lg p-2 text-slate-600 hover:bg-slate-200"><X size={23} /></button>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-blue-100">
          <div className="h-full rounded-full bg-emerald-700 transition-all" style={{ width: `${(currentPage / detail.total_halaman) * 100}%` }} />
        </div>
        <span className="whitespace-nowrap text-sm text-slate-600">Langkah {currentPage} dari {detail.total_halaman}</span>
      </header>

      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center py-12 text-center">
        {page.gambar ? (
          <img src={imageUrl(page.gambar)} alt={page.judul} className="mb-10 max-h-80 w-full max-w-sm rounded-3xl object-cover shadow-sm" />
        ) : (
          <div className="mb-10 flex h-48 w-48 items-center justify-center rounded-3xl bg-blue-100 text-blue-600"><BookOpen size={64} /></div>
        )}
        <p className="text-sm font-bold uppercase tracking-wider text-blue-600">{detail.materi.nama_mapel}</p>
        <h1 className="mt-3 text-3xl font-bold text-blue-700 sm:text-4xl">{page.judul}</h1>
        <p className="mt-5 whitespace-pre-line text-lg leading-8 text-slate-600">{page.isi}</p>
      </section>

      <footer className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-4">
        <button type="button" disabled={pageIndex === 0 || saving} onClick={() => moveTo(pageIndex - 1)} className="flex items-center justify-center gap-2 rounded-xl bg-blue-100 px-5 py-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50">
          <ArrowLeft size={18} /> Sebelumnya
        </button>
        <button type="button" disabled={saving} onClick={isLastPage ? finish : () => moveTo(pageIndex + 1)} className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:bg-blue-300">
          {saving ? "Menyimpan..." : isLastPage ? "Selesai" : "Lanjut Belajar"} <ArrowRight size={18} />
        </button>
      </footer>
    </main>
  );
}
