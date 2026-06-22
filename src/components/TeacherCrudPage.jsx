import { useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import AppPageLayout from "./AppPageLayout";
import Modal from "./Modal";
import CrudForm from "./crud/CrudForm";

function getErrorMessage(error) {
  const response = error.response?.data;
  if (response?.errors) return Object.values(response.errors).join("\n");
  return response?.message ?? "Terjadi kesalahan. Silakan coba lagi.";
}

export default function TeacherCrudPage({ title, description, api, keyField, columns, fields, emptyForm, detailPath }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const loadItems = async () => {
    setLoading(true);
    try {
      const response = await api.list();
      setItems(response.data?.data ?? []);
    } catch (error) {
      await Swal.fire("Gagal memuat data", getErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.list()
      .then((response) => { if (active) setItems(response.data?.data ?? []); })
      .catch((error) => { if (active) Swal.fire("Gagal memuat data", getErrorMessage(error), "error"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [api]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return items.filter((item) => columns.some((column) => String(item[column.key] ?? "").toLowerCase().includes(keyword)));
  }, [columns, items, search]);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setForm({ ...emptyForm, ...item });
    setEditingId(item[keyField]);
    setModalOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = editingId ? await api.update(editingId, form) : await api.create(form);
      setModalOpen(false);
      await loadItems();
      await Swal.fire("Berhasil", response.data?.message ?? "Data berhasil disimpan", "success");
    } catch (error) {
      await Swal.fire("Gagal menyimpan", getErrorMessage(error), "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    const result = await Swal.fire({ title: "Hapus data?", text: "Data yang dihapus tidak dapat dikembalikan.", icon: "warning", showCancelButton: true, confirmButtonText: "Ya, hapus", cancelButtonText: "Batal", confirmButtonColor: "#dc2626" });
    if (!result.isConfirmed) return;
    try {
      const response = await api.remove(item[keyField]);
      await loadItems();
      await Swal.fire("Terhapus", response.data?.message ?? "Data berhasil dihapus", "success");
    } catch (error) {
      await Swal.fire("Gagal menghapus", getErrorMessage(error), "error");
    }
  };

  return (
    <AppPageLayout role="Guru" className="mx-auto max-w-[1240px] pb-12">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1><p className="mt-2 text-slate-600">{description}</p></div>
        <button type="button" onClick={openCreate} className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"><Plus size={19} /> Tambah</button>
      </header>

      <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <label className="m-5 flex max-w-sm items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-slate-500"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari data..." className="w-full outline-none" /></label>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-y bg-slate-50 text-slate-600"><tr>{columns.map((column) => <th key={column.key} className="px-5 py-3 font-semibold">{column.label}</th>)}<th className="px-5 py-3 text-right font-semibold">Aksi</th></tr></thead>
          <tbody className="divide-y">
            {loading && <tr><td colSpan={columns.length + 1} className="px-5 py-10 text-center text-slate-500">Memuat data...</td></tr>}
            {!loading && filtered.length === 0 && <tr><td colSpan={columns.length + 1} className="px-5 py-10 text-center text-slate-500">Data belum tersedia</td></tr>}
            {!loading && filtered.map((item) => <tr key={item[keyField]} className="hover:bg-slate-50">{columns.map((column) => <td key={column.key} className="px-5 py-4">{column.render ? column.render(item) : item[column.key] || "-"}</td>)}<td className="px-5 py-4"><div className="flex justify-end gap-2">{detailPath && <button type="button" title="Lihat detail" onClick={() => navigate(detailPath(item))} className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50"><Eye size={18} /></button>}<button type="button" title="Edit" onClick={() => openEdit(item)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"><Pencil size={17} /></button><button type="button" title="Hapus" onClick={() => remove(item)} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={17} /></button></div></td></tr>)}
          </tbody>
        </table></div>
      </section>

      {modalOpen && <Modal title={editingId ? `Edit ${title}` : `Tambah ${title}`} onClose={() => setModalOpen(false)}><CrudForm fields={fields} form={form} editing={Boolean(editingId)} saving={saving} onChange={(name, value) => setForm((current) => ({ ...current, [name]: value }))} onCancel={() => setModalOpen(false)} onSubmit={submit} /></Modal>}
    </AppPageLayout>
  );
}
