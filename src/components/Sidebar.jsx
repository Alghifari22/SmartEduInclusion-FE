import {
  BookOpen,
  ClipboardList,
  FileBarChart,
  GraduationCap,
  Grid2X2,
  LogOut,
  School,
  TrendingUp,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { NavLink } from "react-router-dom";

const menus = {
  "Staff TU": [
    ["Beranda", Grid2X2, "/staff-tu/dashboard"],
    ["Manajemen Pengguna", UsersRound, "/staff-tu/pengguna"],
    ["Manajemen Kelas", GraduationCap, "/staff-tu/kelas"],
    ["Manajemen Mata Pelajaran", BookOpen, "/staff-tu/mapel"],
  ],
  Guru: [
    ["Beranda", Grid2X2, "/guru/dashboard"],
    ["Manajemen Modul", School, "/guru/modul"],
    ["Manajemen Materi", BookOpen, "/guru/materi"],
    ["Manajemen Soal Latihan", ClipboardList, "/guru/soal-latihan"],
    ["Laporan", FileBarChart, "/guru/laporan"],
  ],
  Siswa: [
    ["Beranda", Grid2X2, "/siswa/dashboard"],
    ["Materi", BookOpen, "/siswa/materi"],
    ["Tugas", ClipboardList, "/siswa/latihan"],
  ],
  "Orang Tua": [
    ["Beranda", Grid2X2, "/orang-tua/dashboard"],
    ["Perkembangan Anak", TrendingUp],
    ["Kehadiran", ClipboardList],
    ["Nilai", GraduationCap],
  ],
};

export default function Sidebar({ role, open, onClose }) {
  const { user, logout } = useAuth();
  const items = menus[role] ?? menus.Siswa;
  const isStaff = role === "Staff TU";
  const name = user?.nama ?? user?.name ?? role;

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Tutup menu"
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white px-7 py-7 transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              {isStaff ? (
                <span className="h-7 w-7 rounded-bl-2xl rounded-tr-2xl bg-gradient-to-br from-cyan-400 to-blue-700" />
              ) : (
                <UserRound size={23} />
              )}
            </div>
            <div>
              <p className="text-xl font-bold leading-6">
                {isStaff ? "Admin Dashboard" : "SmartEdu"}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {role === "Siswa" ? "Belajar Jadi Mudah" : name}
              </p>
            </div>
          </div>
          <button type="button" aria-label="Tutup menu" className="p-1 lg:hidden" onClick={onClose}>
            <X size={21} />
          </button>
        </div>

        <nav className="mt-10 space-y-2" aria-label={`Navigasi ${role}`}>
          {items.map(([label, Icon, path]) =>
            path ? (
              <NavLink
                key={label}
                to={path}
                onClick={onClose}
                className={({ isActive }) => `flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-medium transition ${
                  isActive ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={19} /> {label}
              </NavLink>
            ) : (
              <button type="button" key={label} className="flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-left text-sm font-medium text-slate-600 hover:bg-slate-50">
                <Icon size={19} /> {label}
              </button>
            ),
          )}
        </nav>

        <div className="mt-auto border-t border-slate-200 pt-6">
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-3 px-3 py-3 text-sm text-slate-600 hover:text-red-600"
          >
            <LogOut size={19} />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
