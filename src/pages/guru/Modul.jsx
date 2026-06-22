import { useEffect, useMemo, useState } from "react";
import TeacherCrudPage from "../../components/TeacherCrudPage";
import { classesAPI, modulesAPI } from "../../services/api";

export default function Modul() {
  const [classes, setClasses] = useState([]);
  useEffect(() => { classesAPI.list().then((response) => setClasses(response.data?.data ?? [])).catch(() => setClasses([])); }, []);
  const fields = useMemo(() => [
    { name: "judul", label: "Judul Modul", required: true },
    { name: "kode_kelas", label: "Kelas", type: "select", required: true, options: classes.map((item) => ({ value: item.kode_kelas, label: item.nama_kelas })) },
    { name: "deskripsi", label: "Deskripsi", type: "textarea", required: true, full: true },
  ], [classes]);

  return <TeacherCrudPage title="Manajemen Modul" description="Kelola modul pada mata pelajaran yang Anda ajar." api={modulesAPI} keyField="kode_modul" columns={[{ key: "kode_modul", label: "Kode" }, { key: "judul", label: "Judul Modul" }, { key: "nama_mapel", label: "Mata Pelajaran" }, { key: "nama_kelas", label: "Kelas" }]} fields={fields} emptyForm={{ judul: "", deskripsi: "", kode_kelas: "" }} />;
}
