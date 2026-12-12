import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import FadeIn from "../../components/ui/FadeIn";

export default function ClientDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/client/dashboard");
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

  if (data?.client?.statut === "en_attente") {
    return (
      <FadeIn>
        <div className="bg-white rounded-3xl shadow-sm border border-yellow-100 p-12 text-center max-w-2xl mx-auto mt-12">
          <div className="w-24 h-24 bg-yellow-50 rounded-full flex items-center justify-center text-5xl mx-auto mb-6">
            ⏳
          </div>
          <h2 className="text-3xl font-black text-[#1E3A5F] mb-4">
            En attente de validation du paiement
          </h2>
          <p className="text-gray-500 text-lg leading-relaxed mb-8">
            Votre inscription a bien été enregistrée. Pour des raisons de sécurité, l'accès complet à vos fonctionnalités VIP (plannings, bilans, coach) sera débloqué dès que vous aurez finalisé votre paiement à l'accueil du club.
          </p>
          <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm font-semibold border border-blue-100 inline-block">
            📍 Présentez-vous à la réception avec votre email d'inscription.
          </div>
        </div>
      </FadeIn>
    );
  }

  const imcColor = (statut) =>
    ({
      normal: "text-green-600",
      surpoids: "text-yellow-600",
      insuffisant: "text-blue-600",
      obesite: "text-red-600",
    })[statut] ?? "text-gray-600";

  return (
    <div className="space-y-6">
      {/* Bienvenue */}
      <FadeIn delay={100}>
        <div className="bg-gradient-to-r from-[#0D1B2A] to-[#2E75B6] rounded-2xl p-6 text-white">
          <h2 className="text-2xl font-black">Bonjour, {data?.client?.nom} 👋</h2>
          <p className="text-blue-200 mt-1">Bienvenue dans votre espace VIP.</p>
        </div>
      </FadeIn>

      {/* Alertes (Notifications) */}
      {data?.alertes?.length > 0 && (
        <FadeIn delay={150}>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-red-100">
            <h3 className="font-bold text-[#1E3A5F] mb-4">🔔 Vos notifications</h3>
            <div className="space-y-3">
              {data.alertes.map((alerte) => (
                <div key={alerte.id} className={`p-4 rounded-xl flex items-start gap-3 ${
                  alerte.type === 'danger' ? 'bg-red-50 text-red-800' :
                  alerte.type === 'warning' ? 'bg-yellow-50 text-yellow-800' : 'bg-blue-50 text-blue-800'
                }`}>
                  <span className="text-lg mt-0.5">
                    {alerte.type === 'danger' ? '🔴' : alerte.type === 'warning' ? '🟡' : 'ℹ️'}
                  </span>
                  <div>
                    <p className="font-bold text-sm">{alerte.titre}</p>
                    <p className="text-sm mt-1">{alerte.message}</p>
                    <p className="text-xs mt-2 opacity-60">{alerte.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: "📅",
            label: "Séances ce mois",
            value: data?.seances_planifiees,
            color: "bg-blue-50",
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
            color: "bg-purple-50",
          },
          {
            icon: "💳",
            label: "Cotisation",
            value: data?.cotisation?.statut ?? "—",
            color: "bg-orange-50",
          },
        ].map(({ icon, label, value, color }, index) => (
          <FadeIn key={label} delay={200 + index * 100}>
            <div className="bg-white rounded-2xl p-5 shadow-sm h-full">
              <div
                className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center text-xl mb-3`}
              >
                {icon}
              </div>
              <p className="text-2xl font-black text-[#1E3A5F]">{value ?? "—"}</p>
              <p className="text-gray-400 text-sm mt-1">{label}</p>
            </div>
          </FadeIn>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Mon coach */}
        <FadeIn delay={600}>
          <div className="bg-white rounded-2xl p-6 shadow-sm h-full">
            <h3 className="font-bold text-[#1E3A5F] mb-4">🏋️ Mon coach</h3>
          {data?.coach ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-[#1E3A5F] to-[#2E75B6] rounded-2xl flex items-center justify-center text-white text-2xl font-black mx-auto mb-3">
                {data.coach.nom
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <p className="font-bold text-[#1E3A5F]">{data.coach.nom}</p>
              <p className="text-[#2E75B6] text-sm mt-1">
                {data.coach.specialite}
              </p>
              {data.coach.telephone && (
                <p className="text-gray-400 text-xs mt-2">
                  📞 {data.coach.telephone}
                </p>
              )}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">Aucun coach assigné.</p>
          )}
          </div>
        </FadeIn>

        {/* Prochaines séances */}
        <FadeIn delay={700}>
          <div className="bg-white rounded-2xl p-6 shadow-sm h-full">
            <h3 className="font-bold text-[#1E3A5F] mb-4">
              📅 Prochaines séances
            </h3>
          {data?.prochaines_seances?.length > 0 ? (
            <div className="space-y-3">
              {data.prochaines_seances.map((s, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl"
                >
                  <div className="w-10 h-10 bg-[#1E3A5F] rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {new Date(s.date).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-800">
                      {s.heure}
                    </p>
                    <p className="text-gray-400 text-xs">
                      {s.lieu ?? "Salle principale"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-gray-400">
              <p className="text-3xl mb-2">📭</p>
              <p className="text-sm">Aucune séance prévue</p>
            </div>
          )}
          </div>
        </FadeIn>

        {/* Mon état de santé */}
        <FadeIn delay={800}>
          <div className="bg-white rounded-2xl p-6 shadow-sm h-full">
            <h3 className="font-bold text-[#1E3A5F] mb-4">📊 Dernier bilan</h3>
          {data?.dernier_bilan ? (
            <div className="space-y-3">
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-4xl font-black text-[#1E3A5F]">
                  {data.dernier_bilan.imc}
                </p>
                <p
                  className={`font-bold text-sm mt-1 ${imcColor(data.dernier_bilan.imc_statut)}`}
                >
                  {data.dernier_bilan.imc_statut}
                </p>
                <p className="text-gray-400 text-xs mt-2">
                  {new Date(data.dernier_bilan.date).toLocaleDateString(
                    "fr-FR",
                  )}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-gray-50 rounded-xl p-2 text-center">
                  <p className="text-gray-400 text-xs">Poids</p>
                  <p className="font-bold">{data.dernier_bilan.poids_kg} kg</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-2 text-center">
                  <p className="text-gray-400 text-xs">Taille</p>
                  <p className="font-bold">{data.dernier_bilan.taille_cm} cm</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-400">
              <p className="text-3xl mb-2">📋</p>
              <p className="text-sm">Pas encore de bilan</p>
            </div>
          )}
          </div>
        </FadeIn>
      </div>

      {/* Paiements */}
      {data?.cotisation?.prochaine_echeance && (
        <FadeIn delay={900}>
          <div
            className={`rounded-2xl p-5 flex items-center justify-between ${
              data.cotisation.prochaine_echeance.statut === "en_attente"
                ? "bg-yellow-50 border border-yellow-200"
                : "bg-green-50 border border-green-200"
            }`}
          >
            <div>
              <p className="font-bold text-gray-800">💳 Prochaine échéance</p>
              <p className="text-gray-500 text-sm mt-1">
                {data.cotisation.prochaine_echeance.montant} MAD — due le{" "}
                {new Date(
                  data.cotisation.prochaine_echeance.date_echeance,
                ).toLocaleDateString("fr-FR")}
              </p>
            </div>
            <button
              onClick={() => navigate("/client/paiements")}
              className="px-4 py-2 bg-[#1E3A5F] hover:bg-[#2E75B6] text-white text-sm font-semibold rounded-xl transition"
            >
              Voir mes paiements →
            </button>
          </div>
        </FadeIn>
      )}
    </div>
  );
}
