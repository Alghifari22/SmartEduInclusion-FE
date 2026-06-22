import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import Swal from "sweetalert2";
import Modal from "./Modal";
import StaffPageLayout from "./StaffPageLayout";
import CrudForm from "./crud/CrudForm";
import CrudTable from "./crud/CrudTable";

function errorMessage(error) {
  const response = error.response?.data;
  if (response?.errors) return Object.values(response.errors).join("\n");
  return response?.message ?? "Terjadi kesalahan. Silakan coba lagi.";
}

export default function SimpleCrudPage({
  title,
  description,
  api,
  keyField,
  columns,
  fields,
  emptyForm,
}) {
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
      Swal.fire("Gagal memuat data", errorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api
      .list()
      .then((response) => active && setItems(response.data?.data ?? []))
      .catch((error) => active && Swal.fire("Gagal memuat data", errorMessage(error), "error"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [api]);

  const filteredItems = useMemo(() => {
    const keyword = search.toLowerCase();
    return items.filter((item) =>
      columns.some((column) => String(item[column.key] ?? "").toLowerCase().includes(keyword)),
    );
  }, [columns, items, search]);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setForm({ ...emptyForm, ...item, password: "" });
    setEditingId(item[keyField]);
    setModalOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = editingId
        ? await api.update(editingId, form)
        : await api.create(form);
      setModalOpen(false);
      await loadItems();
      await Swal.fire("Berhasil", response.data?.message ?? "Data berhasil disimpan", "success");
    } catch (error) {
      await Swal.fire("Gagal menyimpan", errorMessage(error), "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    const confirmation = await Swal.fire({
      title: "Hapus data?",
      text: "Data yang dihapus tidak dapat dikembalikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
    });
    if (!confirmation.isConfirmed) return;

    try {
      const response = await api.remove(item[keyField]);
      await loadItems();
      await Swal.fire("Terhapus", response.data?.message ?? "Data berhasil dihapus", "success");
    } catch (error) {
      await Swal.fire("Gagal menghapus", errorMessage(error), "error");
    }
  };

  const closeModal = () => setModalOpen(false);
  const updateFormField = (name, value) => setForm((current) => ({ ...current, [name]: value }));

  return (
    <StaffPageLayout
      title={title}
      description={description}
      action={
        <button type="button" onClick={openCreate} className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">
          <Plus size={19} /> Tambah
        </button>
      }
    >
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <label className="m-5 flex max-w-sm items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-slate-500">
          <Search size={18} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari data..." className="w-full outline-none" />
        </label>
        <CrudTable
          columns={columns}
          items={filteredItems}
          keyField={keyField}
          loading={loading}
          onEdit={openEdit}
          onRemove={remove}
        />
      </div>

      {modalOpen && (
        <Modal title={editingId ? `Edit ${title}` : `Tambah ${title}`} onClose={closeModal}>
          <CrudForm
            fields={fields}
            form={form}
            editing={Boolean(editingId)}
            saving={saving}
            onChange={updateFormField}
            onCancel={closeModal}
            onSubmit={submit}
          />
        </Modal>
      )}
    </StaffPageLayout>
  );
}
