import AppPageLayout from "../components/AppPageLayout";
import { useAuth } from "../context/AuthContext";

export default function RoleDashboard({ role }) {
  const { user } = useAuth();
  const name = user?.nama ?? user?.name ?? role;

  return (
    <AppPageLayout role={role}>
      <h1 className="text-3xl font-bold text-slate-900">Halo, {name}!</h1>
      <p className="mt-2 text-slate-600">Selamat datang di dashboard {role}.</p>
    </AppPageLayout>
  );
}
