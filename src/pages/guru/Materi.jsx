import { useEffect, useMemo, useState } from "react";
import TeacherCrudPage from "../../components/TeacherCrudPage";
import { materialsAPI, modulesAPI } from "../../services/api";

export default function Materi() {
  const [modules, setModules] = useState([]);
  useEffect(() => { modulesAPI.list().then((response) => setModules(response.data?.data ?? [])).catch(() => setModules([])); }, []);
  const fields = useMemo(() => [
    { name: "judul", label: "Judul Materi", required: true },
    { name: "kode_modul", label: "Modul", type: "select", required: true, options: modules.map((item) => ({ value: item.kode_modul, label: `${item.judul} - ${item.nama_kelas}` })) },
    { name: "deskripsi", label: "Deskripsi", type: "textarea", full: true },
  ], [modules]);

  return <TeacherCrudPage title="Manajemen Materi" description="Materi hanya dapat dibuat di dalam modul mata pelajaran yang Anda ajar." api={materialsAPI} keyField="kode_materi" columns={[{ key: "kode_materi", label: "Kode" }, { key: "judul", label: "Judul Materi" }, { key: "judul_modul", label: "Modul" }, { key: "nama_kelas", label: "Kelas" }, { key: "jumlah_halaman", label: "Halaman", render: (item) => `${item.jumlah_halaman ?? 0} halaman` }]} fields={fields} emptyForm={{ judul: "", deskripsi: "", kode_modul: "" }} detailPath={(item) => `/guru/materi/${item.kode_materi}`} />;
}
