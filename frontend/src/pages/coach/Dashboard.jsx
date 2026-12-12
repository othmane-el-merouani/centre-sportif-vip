import { useState, useEffect } from "react";
import api from "../../services/api";

export default function CoachDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/coach/dashboard");
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-[#2E75B6] border-t-transparent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="space-y-6">
      {/* Bienvenue */}
      <div className="bg-gradient-to-r from-[#1E3A5F] to-[#2E75B6] rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-black">
          Bonjour, {data?.coach?.nom_complet} 👋
        </h2>
        <p className="text-blue-200 mt-1">
          {data?.coach?.specialite} — {data?.coach?.code}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: "👥",
            label: "Mes clients",
            value: data?.total_clients,
            color: "bg-blue-50",
          },
          {
            icon: "📅",
            label: "Séances planifiées",
            value: data?.seances_planifiees,
            color: "bg-purple-50",
          },
          {
            icon: "✅",
            label: "Séances réalisées",
            value: data?.seances_realisees,
            color: "bg-green-50",
          },
          {
            icon: "📈",
            label: "Taux de présence",
            value: `${data?.taux_presence}%`,
            color: "bg-orange-50",
          },
        ].map(({ icon, label, value, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm">
            <div
              className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center text-xl mb-3`}
            >
              {icon}
            </div>
            <p className="text-3xl font-black text-[#1E3A5F]">{value ?? "—"}</p>
            <p className="text-gray-400 text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Prochaines séances */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[#1E3A5F] mb-4">
            📅 Prochaines séances (7 jours)
          </h3>
          {data?.prochaines_seances?.length > 0 ? (
            <div className="space-y-3">
              {data.prochaines_seances.map((s, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl"
                >
                  <div className="w-12 h-12 bg-[#1E3A5F] rounded-xl flex flex-col items-center justify-center text-white shrink-0">
                    <p className="text-xs font-bold">
                      {new Date(s.date).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </p>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{s.client}</p>
                    <p className="text-gray-400 text-xs">
                      {s.heure} — {s.lieu ?? "Salle principale"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <p className="text-3xl mb-2">📭</p>
              <p>Aucune séance prévue cette semaine</p>
            </div>
          )}
        </div>

        {/* Mes clients */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[#1E3A5F] mb-4">
            👥 Mes clients actifs
          </h3>
          {data?.clients?.length > 0 ? (
            <div className="space-y-3">
              {data.clients.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl transition"
                >
                  <div className="w-9 h-9 bg-[#EBF5FB] rounded-xl flex items-center justify-center text-sm font-bold text-[#1E3A5F]">
                    {c.nom
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800 text-sm">
                      {c.nom}
                    </p>
                    <p className="text-gray-400 text-xs">{c.email}</p>
                  </div>
                  <span className="text-xs bg-green-100 text-green-700 font-semibold px-2 py-1 rounded-full">
                    {c.statut}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <p className="text-3xl mb-2">👥</p>
              <p>Aucun client assigné</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
