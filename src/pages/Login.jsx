import {
  Mail,
  Lock,
  GraduationCap,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboardPath } from "../utils/roles";

export default function Login() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!authLoading && isAuthenticated) {
    return <Navigate to={getDashboardPath(user?.role ?? user?.peran)} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const result = await login(email.trim(), password);

    if (result.success) {
      navigate(getDashboardPath(result.user?.role ?? result.user?.peran), { replace: true });
      return;
    }

    setError(result.message);
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#eef3ff] flex items-center justify-center px-8">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="hidden lg:flex flex-col items-center text-center">
          <div className="w-[450px] h-[450px] rounded-3xl bg-gradient-to-br from-[#bdebf4] to-[#8ccdda] flex items-center justify-center shadow-sm">
            <img
              src="/images/icon_login.png"
              alt="Ilustrasi belajar"
              className="w-full"
            />
          </div>

          <h1 className="mt-12 text-4xl font-bold text-slate-900 leading-tight">
            Lingkungan Belajar yang <br /> Tenang
          </h1>

          <p className="mt-6 max-w-md text-lg text-slate-600 leading-relaxed">
            Kami merancang platform ini dengan prinsip minimalisme inklusif,
            memastikan setiap siswa dapat fokus pada materi tanpa gangguan
            visual.
          </p>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-[440px] bg-white border border-slate-200 rounded-3xl px-8 py-9 shadow-sm">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-blue-500 flex items-center justify-center text-white">
                <GraduationCap size={34} />
              </div>

              <h2 className="mt-6 text-4xl font-bold text-blue-500">
                SmartEdu
              </h2>

              <p className="mt-2 text-slate-600">Sistem Edukasi Inklusif</p>
            </div>

            <form className="mt-12 space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-800 mb-2">
                  <Mail size={17} className="text-slate-500" />
                  Alamat Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Masukkan email Anda"
                  autoComplete="email"
                  required
                  disabled={isSubmitting}
                  className="w-full h-14 px-4 rounded-xl border border-slate-300 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-800 mb-2">
                  <Lock size={17} className="text-slate-500" />
                  Kata Sandi
                </label>
                <input
                  type="password"
                  name="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Masukkan kata sandi Anda"
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting}
                  className="w-full h-14 px-4 rounded-xl border border-slate-300 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-14 rounded-xl bg-blue-500 hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-blue-300 text-white font-semibold flex items-center justify-center gap-2 transition"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle size={20} className="animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    Masuk
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
