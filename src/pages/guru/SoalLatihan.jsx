import { useEffect, useMemo, useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import TeacherCrudPage from "../../components/TeacherCrudPage";
import { materialsAPI, questionsAPI } from "../../services/api";

export default function SoalLatihan() {
  const [materials, setMaterials] = useState([]);
  useEffect(() => { materialsAPI.list().then((response) => setMaterials(response.data?.data ?? [])).catch(() => setMaterials([])); }, []);

  const fields = useMemo(() => [
    { name: "kode_materi", label: "Materi", type: "select", required: true, options: materials.map((item) => ({ value: item.kode_materi, label: `${item.judul} - ${item.nama_kelas}` })) },
    { name: "jawaban_benar", label: "Jawaban Benar", type: "select", required: true, options: ["A", "B", "C"].map((value) => ({ value, label: `Opsi ${value}` })) },
    { name: "pertanyaan", label: "Pertanyaan", type: "textarea", required: true, full: true },
    { name: "opsi_a", label: "Opsi A", required: true },
    { name: "opsi_b", label: "Opsi B", required: true },
    { name: "opsi_c", label: "Opsi C", required: true },
    { name: "gambar_baru", label: "Gambar Soal (JPG, PNG, WEBP)", type: "file", accept: "image/jpeg,image/png,image/webp", full: true },
  ], [materials]);

  const columns = [
    { key: "kode_soal", label: "Kode" },
    { key: "pertanyaan", label: "Pertanyaan" },
    { key: "judul_materi", label: "Materi" },
    { key: "jawaban_benar", label: "Kunci" },
    { key: "gambar", label: "Gambar", render: (item) => item.gambar ? <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"><ImageIcon size={14} /> Tersedia</span> : <span className="text-slate-400">Tidak ada</span> },
  ];

  return <TeacherCrudPage title="Manajemen Soal Latihan" description="Kelola soal, pilihan jawaban, kunci, dan gambar latihan untuk materi yang Anda ajar." api={questionsAPI} keyField="kode_soal" columns={columns} fields={fields} emptyForm={{ kode_materi: "", pertanyaan: "", opsi_a: "", opsi_b: "", opsi_c: "", jawaban_benar: "", gambar: "", gambar_baru: null }} />;
}
