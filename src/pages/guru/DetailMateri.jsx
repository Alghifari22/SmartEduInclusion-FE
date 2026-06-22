import { useEffect, useState } from "react";
import { ArrowLeft, Image, Pencil, Plus, Trash2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import AppPageLayout from "../../components/AppPageLayout";
import Modal from "../../components/Modal";
import CrudForm from "../../components/crud/CrudForm";
import { materialDetailsAPI, materialsAPI } from "../../services/api";

function getErrorMessage(error) {
  return error.response?.data?.message ?? "Terjadi kesalahan. Silakan coba lagi.";
}

function imageUrl(path) {
  if (!path || /^https?:\/\//i.test(path)) return path ?? "";
  return `${import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, "")}/${String(path).replace(/^\/+/, "")}`;
}

const emptyForm = { urutan: "", judul: "", isi: "", gambar: "", gambar_baru: null };
const fields = [
  { name: "urutan", label: "Urutan Halaman", type: "number", required: true },
  { name: "judul", label: "Judul Halaman", required: true },
  { name: "isi", label: "Isi Materi", type: "textarea", required: true, full: true },
  { name: "gambar_baru", label: "Foto Materi (JPG, PNG, WEBP)", type: "file", accept: "image/jpeg,image/png,image/webp", full: true },
];

export default function DetailMateriGuru() {
  const { kodeMateri } = useParams();
  const [materi, setMateri] = useState(null);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [materialResponse, pageResponse] = await Promise.all([materialsAPI.detail(kodeMateri), materialDetailsAPI.list(kodeMateri)]);
      setMateri(materialResponse.data?.data ?? null);
      setPages(pageResponse.data?.data ?? []);
    } catch (error) {
      await Swal.fire("Gagal memuat detail", getErrorMessage(error), "error");
    } finally { setLoading(false); }
  };

  useEffect(() => {
    let active = true;
    Promise.all([materialsAPI.detail(kodeMateri), materialDetailsAPI.list(kodeMateri)])
      .then(([materialResponse, pageResponse]) => {
        if (!active) return;
        setMateri(materialResponse.data?.data ?? null);
        setPages(pageResponse.data?.data ?? []);
      })
      .catch((error) => { if (active) Swal.fire("Gagal memuat detail", getErrorMessage(error), "error"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [kodeMateri]);

  const openCreate = () => {
    setForm({ ...emptyForm, urutan: pages.length + 1 });
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (page) => {
    setForm({ ...emptyForm, ...page });
    setEditingId(page.kode_detail_materi);
    setModalOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = editingId ? await materialDetailsAPI.update(editingId, form) : await materialDetailsAPI.create(kodeMateri, form);
      setModalOpen(false);
      await loadData();
      await Swal.fire("Berhasil", response.data?.message ?? "Detail berhasil disimpan", "success");
    } catch (error) {
      await Swal.fire("Gagal menyimpan", getErrorMessage(error), "error");
    } finally { setSaving(false); }
  };

  const remove = async (page) => {
    const result = await Swal.fire({ title: "Hapus halaman?", text: `Halaman “${page.judul}” akan dihapus.`, icon: "warning", showCancelButton: true, confirmButtonText: "Ya, hapus", cancelButtonText: "Batal", confirmButtonColor: "#dc2626" });
    if (!result.isConfirmed) return;
    try {
      await materialDetailsAPI.remove(page.kode_detail_materi);
      await loadData();
      await Swal.fire("Terhapus", "Detail materi berhasil dihapus", "success");
    } catch (error) { await Swal.fire("Gagal menghapus", getErrorMessage(error), "error"); }
  };

  return (
    <AppPageLayout role="Guru" className="mx-auto max-w-[1100px] pb-12">
      <Link to="/guru/materi" className="inline-flex items-center gap-2 font-medium text-blue-700 hover:text-blue-800"><ArrowLeft size={19} /> Kembali ke Materi</Link>
      <header className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="font-semibold text-blue-700">{materi?.judul_modul ?? "Detail Materi"}</p><h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{materi?.judul ?? "Memuat..."}</h1><p className="mt-2 max-w-2xl text-slate-600">{materi?.deskripsi || "Kelola isi dan urutan halaman materi."}</p></div>
        <button type="button" onClick={openCreate} className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"><Plus size={19} /> Tambah Halaman</button>
      </header>

      <section className="mt-8 space-y-4">
        {loading && <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">Memuat detail materi...</div>}
        {!loading && pages.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"><p className="font-semibold">Belum ada isi materi</p><p className="mt-1 text-slate-500">Tambahkan halaman pertama untuk materi ini.</p></div>}
        {!loading && pages.map((page) => <article key={page.kode_detail_materi} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-start gap-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">{page.urutan}</span><div className="min-w-0 flex-1"><h2 className="text-lg font-bold">{page.judul}</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{page.isi}</p>{page.gambar && <a href={imageUrl(page.gambar)} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-700"><Image size={17} /> Lihat gambar</a>}</div><div className="flex shrink-0 gap-1"><button type="button" title="Edit" onClick={() => openEdit(page)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"><Pencil size={17} /></button><button type="button" title="Hapus" onClick={() => remove(page)} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={17} /></button></div></div></article>)}
      </section>

      {modalOpen && <Modal title={editingId ? "Edit Detail Materi" : "Tambah Detail Materi"} onClose={() => setModalOpen(false)}><CrudForm fields={fields} form={form} editing={Boolean(editingId)} saving={saving} onChange={(name, value) => setForm((current) => ({ ...current, [name]: value }))} onCancel={() => setModalOpen(false)} onSubmit={submit} /></Modal>}
    </AppPageLayout>
  );
}
