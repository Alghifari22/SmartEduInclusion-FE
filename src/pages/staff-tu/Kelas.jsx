import SimpleCrudPage from "../../components/SimpleCrudPage";
import { classesAPI } from "../../services/api";

const columns = [
  { key: "kode_kelas", label: "Kode Kelas" },
  { key: "nama_kelas", label: "Nama Kelas" },
];

const fields = [
  { name: "kode_kelas", label: "Kode Kelas", required: true, disabled: (editing) => editing },
  { name: "nama_kelas", label: "Nama Kelas", required: true },
];

export default function Kelas() {
  return (
    <SimpleCrudPage
      title="Manajemen Kelas"
      description="Kelola daftar kelas yang tersedia."
      api={classesAPI}
      keyField="kode_kelas"
      columns={columns}
      fields={fields}
      emptyForm={{ kode_kelas: "", nama_kelas: "" }}
    />
  );
}
