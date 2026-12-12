import { useState } from "react";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import api from "../../services/api";
import toast from "react-hot-toast";

const MENU = [
  { path: "/admin", icon: "📊", label: "Dashboard" },
  { path: "/admin/clients", icon: "👥", label: "Clients" },
  { path: "/admin/coaches", icon: "🏋️", label: "Coachs" },
  { path: "/admin/paiements", icon: "💳", label: "Paiements" },
  { path: "/admin/plannings", icon: "📅", label: "Plannings" },
  { path: "/admin/ressources", icon: "📚", label: "Ressources" },
  { path: "/admin/alertes", icon: "🔔", label: "Alertes" },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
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
    path === "/admin"
      ? location.pathname === "/admin"
      : location.pathname.startsWith(path);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* SIDEBAR */}
      <aside
        className={`${sidebarOpen ? "w-64" : "w-20"} bg-[#1E3A5F] text-white flex flex-col transition-all duration-300 shrink-0`}
      >
        {/* Logo */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          {sidebarOpen && (
            <div>
              <p className="font-black text-lg leading-tight">Centre Sportif</p>
              <p className="text-blue-300 text-xs">Administration</p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition"
          >
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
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

        {/* User info */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#2E75B6] rounded-xl flex items-center justify-center text-sm font-bold shrink-0">
              {user?.name?.[0] ?? "A"}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user?.name}</p>
                <p className="text-blue-300 text-xs">Administrateur</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-3 w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-red-500/30 text-white text-sm py-2 rounded-xl transition"
          >
            🚪 {sidebarOpen && "Déconnexion"}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-xl font-bold text-[#1E3A5F]">
              {MENU.find((m) => isActive(m.path))?.label ?? "Administration"}
            </h1>
            <p className="text-gray-400 text-xs mt-0.5">
              Centre Sportif VIP — Espace Admin
            </p>
          </div>
          <div className="flex items-center gap-4">
            {/* Notifications Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfile(false);
                }}
                className="relative w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200 transition cursor-pointer"
              >
                🔔
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                  <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <p className="text-sm font-semibold text-[#1E3A5F]">Notifications</p>
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">3 nvx</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto p-2">
                    <p className="text-xs text-gray-500 text-center py-4">Pas de nouvelles alertes.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowProfile(!showProfile);
                  setShowNotifications(false);
                }}
                className="w-9 h-9 bg-[#1E3A5F] rounded-xl flex items-center justify-center text-white text-sm font-bold cursor-pointer hover:bg-[#2E75B6] transition"
              >
                {user?.name?.[0] ?? "A"}
              </button>
              {showProfile && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden py-1">
                  <div className="px-4 py-3 border-b border-gray-50">
                    <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                  </div>
                  <button 
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition cursor-pointer flex items-center gap-2"
                  >
                    🚪 {loggingOut ? "Déconnexion..." : "Se déconnecter"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
