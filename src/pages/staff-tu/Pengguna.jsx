import { useEffect, useState } from "react";
import SimpleCrudPage from "../../components/SimpleCrudPage";
import { classesAPI, subjectsAPI, usersAPI } from "../../services/api";

const columns = [
  { key: "id_pengguna", label: "ID" },
  { key: "nama", label: "Nama" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
];

const emptyForm = {
  role: "",
  id_pengguna: "",
  nama: "",
  email: "",
  password: "",
  tempat_lahir: "",
  tanggal_lahir: "",
  jenis_kelamin: "",
  alamat: "",
  kode_mapel: "",
  kode_kelas: "",
};

export default function Pengguna() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    Promise.all([classesAPI.list(), subjectsAPI.list()]).then(([classResponse, subjectResponse]) => {
      setClasses(classResponse.data?.data ?? []);
      setSubjects(subjectResponse.data?.data ?? []);
    });
  }, []);

  const fields = [
    {
      name: "role",
      label: "Role",
      type: "select",
      required: true,
      options: ["Staff TU", "Guru", "Siswa", "Orang Tua"].map((role) => ({ value: role, label: role })),
    },
    {
      name: "id_pengguna",
      label: "NIP / NISN",
      required: true,
      show: (form, editing) => !editing && ["Guru", "Siswa"].includes(form.role),
    },
    { name: "nama", label: "Nama Lengkap", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "password", label: "Password", type: "password", required: true, minLength: 6 },
    { name: "tempat_lahir", label: "Tempat Lahir", required: true },
    { name: "tanggal_lahir", label: "Tanggal Lahir", type: "date", required: true },
    {
      name: "jenis_kelamin",
      label: "Jenis Kelamin",
      type: "select",
      required: true,
      options: [
        { value: "Laki-laki", label: "Laki-laki" },
        { value: "Perempuan", label: "Perempuan" },
      ],
    },
    {
      name: "kode_mapel",
      label: "Mata Pelajaran",
      type: "select",
      required: true,
      show: (form) => form.role === "Guru",
      options: subjects.map((subject) => ({ value: subject.kode_mapel, label: subject.nama_mapel })),
    },
    {
      name: "kode_kelas",
      label: "Kelas",
      type: "select",
      required: true,
      show: (form) => form.role === "Siswa",
      options: classes.map((item) => ({ value: item.kode_kelas, label: item.nama_kelas })),
    },
    { name: "alamat", label: "Alamat", type: "textarea", required: true, full: true },
  ];

  return (
    <SimpleCrudPage
      title="Manajemen Pengguna"
      description="Kelola akun Staff TU, guru, siswa, dan orang tua."
      api={usersAPI}
      keyField="id_pengguna"
      columns={columns}
      fields={fields}
      emptyForm={emptyForm}
    />
  );
}
