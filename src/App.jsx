import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import RoleDashboard from "./pages/RoleDashboard";
import Kelas from "./pages/staff-tu/Kelas";
import Mapel from "./pages/staff-tu/Mapel";
import Pengguna from "./pages/staff-tu/Pengguna";
import StaffDashboard from "./pages/staff-tu/Dashboard";
import DetailLatihan from "./pages/siswa/DetailLatihan";
import DetailMateri from "./pages/siswa/DetailMateri";
import StudentDashboard from "./pages/siswa/Dashboard";
import Latihan from "./pages/siswa/Latihan";
import Materi from "./pages/siswa/Materi";
import { getDashboardPath } from "./utils/roles";
import ParentDashboard from "./pages/orang-tua/Dashboard";

const studentRoutes = [
  ["/siswa/dashboard", <StudentDashboard />],
  ["/siswa/materi", <Materi />],
  ["/siswa/materi/:kodeMateri", <DetailMateri />],
  ["/siswa/latihan", <Latihan />],
  ["/siswa/latihan/:kodeMateri", <DetailLatihan />],
];

const staffRoutes = [
  ["/staff-tu/dashboard", <StaffDashboard />],
  ["/staff-tu/pengguna", <Pengguna />],
  ["/staff-tu/kelas", <Kelas />],
  ["/staff-tu/mapel", <Mapel />],
];

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={getDashboardPath(user?.role)} replace />;
}

function RoleProtectedRoute({ role, children }) {
  return <ProtectedRoute allowedRoles={[role]}>{children}</ProtectedRoute>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          {studentRoutes.map(([path, page]) => (
            <Route
              key={path}
              path={path}
              element={<RoleProtectedRoute role="Siswa">{page}</RoleProtectedRoute>}
            />
          ))}

          {staffRoutes.map(([path, page]) => (
            <Route
              key={path}
              path={path}
              element={<RoleProtectedRoute role="Staff TU">{page}</RoleProtectedRoute>}
            />
          ))}

          <Route
            path="/guru/dashboard"
            element={
              <RoleProtectedRoute role="Guru">
                <RoleDashboard role="Guru" />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/orang-tua/dashboard"
            element={
              <RoleProtectedRoute role="Orang Tua">
                <ParentDashboard />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomeRedirect />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
