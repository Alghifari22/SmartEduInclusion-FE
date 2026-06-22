import SimpleCrudPage from "../../components/SimpleCrudPage";
import { subjectsAPI } from "../../services/api";

const columns = [
  { key: "kode_mapel", label: "Kode Mapel" },
  { key: "nama_mapel", label: "Nama Mata Pelajaran" },
];

const fields = [
  { name: "kode_mapel", label: "Kode Mapel", required: true, disabled: (editing) => editing },
  { name: "nama_mapel", label: "Nama Mata Pelajaran", required: true },
];

export default function Mapel() {
  return (
    <SimpleCrudPage
      title="Manajemen Mata Pelajaran"
      description="Kelola mata pelajaran sekolah."
      api={subjectsAPI}
      keyField="kode_mapel"
      columns={columns}
      fields={fields}
      emptyForm={{ kode_mapel: "", nama_mapel: "" }}
    />
  );
}
