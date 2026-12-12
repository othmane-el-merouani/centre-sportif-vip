import { useState } from "react";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import api from "../../services/api";
import toast from "react-hot-toast";

const MENU = [
  { path: "/client", icon: "📊", label: "Mon espace" },
  { path: "/client/planning", icon: "📅", label: "Mon planning" },
  { path: "/client/paiements", icon: "💳", label: "Mes paiements" },
  { path: "/client/bilans", icon: "📋", label: "Mes bilans" },
];

export default function ClientLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      console.log(error);
    }
    logout();
    toast.success("Déconnexion réussie");
    navigate("/login");
  };

  const isActive = (path) =>
    path === "/client"
      ? location.pathname === "/client"
      : location.pathname.startsWith(path);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside
        className={`${sidebarOpen ? "w-64" : "w-20"} bg-gradient-to-b from-[#0D1B2A] to-[#1E3A5F] text-white flex flex-col transition-all duration-300 shrink-0`}
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          {sidebarOpen && (
            <div>
              <p className="font-black text-lg leading-tight">Centre Sportif</p>
              <p className="text-blue-300 text-xs">Mon espace VIP</p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition"
          >
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        <nav className="flex-1 py-4 space-y-1 px-2">
          {MENU.map(({ path, icon, label }) => (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                isActive(path)
                  ? "bg-white/20 text-white font-semibold"
                  : "text-blue-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-xl shrink-0">{icon}</span>
              {sidebarOpen && <span className="text-sm">{label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#2E75B6] rounded-xl flex items-center justify-center text-sm font-bold shrink-0">
              {user?.name?.[0] ?? "C"}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user?.name}</p>
                <p className="text-blue-300 text-xs">Membre VIP</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-red-500/30 text-white text-sm py-2 rounded-xl transition"
          >
            🚪 {sidebarOpen && "Déconnexion"}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-xl font-bold text-[#1E3A5F]">
              {MENU.find((m) => isActive(m.path))?.label ?? "Mon espace"}
            </h1>
            <p className="text-gray-400 text-xs mt-0.5">
              Centre Sportif VIP — Espace Membre
            </p>
          </div>
          <div className="w-9 h-9 bg-[#1E3A5F] rounded-xl flex items-center justify-center text-white text-sm font-bold">
            {user?.name?.[0] ?? "C"}
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
