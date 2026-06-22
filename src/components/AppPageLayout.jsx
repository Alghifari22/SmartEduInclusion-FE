import { useState } from "react";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";

export default function AppPageLayout({ role, children, className = "" }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-slate-900">
      <Sidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className={`px-5 py-8 lg:ml-72 lg:px-10 ${className}`}>
        <button
          type="button"
          aria-label="Buka menu"
          onClick={() => setSidebarOpen(true)}
          className="mb-5 rounded-xl border border-slate-200 bg-white p-2.5 lg:hidden"
        >
          <Menu size={21} />
        </button>
        {children}
      </main>
    </div>
  );
}
