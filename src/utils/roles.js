const dashboardPaths = {
  "staff tu": "/staff-tu/dashboard",
  guru: "/guru/dashboard",
  siswa: "/siswa/dashboard",
  "orang tua": "/orang-tua/dashboard",
};

export function getDashboardPath(role) {
  return dashboardPaths[String(role ?? "").trim().toLowerCase()] ?? "/siswa/dashboard";
}
