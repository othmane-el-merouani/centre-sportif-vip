import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import api from "../../services/api";
import useAuthStore from "../../store/authStore";

const schema = z
  .object({
    name: z.string().min(3, "Nom complet requis (min 3 caractères)"),
    email: z.string().email("Email invalide"),
    telephone: z.string().optional(),
    date_naissance: z.string().optional(),
    password: z.string().min(8, "Mot de passe min 8 caractères"),
    password_confirmation: z.string(),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: "Les mots de passe ne correspondent pas",
    path: ["password_confirmation"],
  });

const PLANS = [
  {
    id: "mensuel",
    label: "Mensuel",
    price: "300 MAD/mois",
    desc: "Accès salle + suivi coach",
  },
  {
    id: "trimestriel",
    label: "Trimestriel",
    price: "800 MAD/3 mois",
    desc: "Programme personnalisé",
    popular: true,
  },
  {
    id: "annuel",
    label: "Annuel VIP",
    price: "2800 MAD/an",
    desc: "Coach dédié + tout inclus",
  },
];

const SPECIALITES = [
  { id: "musculation", label: "Musculation", icon: "🏋️", desc: "Gain de masse et force" },
  { id: "cardio", label: "Cardio", icon: "🏃", desc: "Endurance et perte de poids" },
  { id: "crossfit", label: "Crossfit", icon: "🤸", desc: "Haute intensité globale" },
  { id: "natation", label: "Natation", icon: "🏊", desc: "Entraînement complet sans choc" },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1 = infos, 2 = specialite, 3 = formule & paiement
  const [selectedPlan, setSelectedPlan] = useState("trimestriel");
  const [selectedSpecialty, setSelectedSpecialty] = useState("musculation");
  const [paymentMethod, setPaymentMethod] = useState("card");
  
  // Card mock states
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCVC, setCardCVC] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
  } = useForm({
    resolver: zodResolver(schema),
  });

  const goToStep2 = async () => {
    const valid = await trigger([
      "name",
      "email",
      "password",
      "password_confirmation",
    ]);
    if (valid) setStep(2);
  };

  const goToStep3 = () => {
    setStep(3);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = { 
        ...data, 
        plan: selectedPlan, 
        specialite: selectedSpecialty,
        payment_method: paymentMethod 
      };
      const res = await api.post("/register", payload);
      login(res.data.token, res.data.user);
      toast.success("Bienvenue au Centre Sportif VIP !");
      navigate("/client");
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de l'inscription";
      if (err.response?.data?.errors) {
        Object.values(err.response.data.errors)
          .flat()
          .forEach((e) => toast.error(e));
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length >= 2) val = val.substring(0, 2) + "/" + val.substring(2, 4);
    setCardExpiry(val);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0D1B2A] via-[#1E3A5F] to-[#2E75B6] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1E3A5F] to-[#2E75B6] p-6 text-white text-center">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3">
            🏋️
          </div>
          <h1 className="text-2xl font-black">Centre Sportif VIP</h1>
          <p className="text-blue-200 text-sm mt-1">
            Créez votre compte membre
          </p>

          <div className="flex items-center justify-center gap-2 mt-4 hidden sm:flex">
            <div className={`flex items-center gap-2 text-sm font-semibold ${step >= 1 ? "text-white" : "text-white/40"}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? "bg-white text-[#1E3A5F]" : "bg-white/20"}`}>
                1
              </div>
              Vos infos
            </div>
            <div className={`w-6 h-0.5 ${step >= 2 ? "bg-white" : "bg-white/20"}`} />
            <div className={`flex items-center gap-2 text-sm font-semibold ${step >= 2 ? "text-white" : "text-white/40"}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? "bg-white text-[#1E3A5F]" : "bg-white/20"}`}>
                2
              </div>
              Objectif
            </div>
            <div className={`w-6 h-0.5 ${step >= 3 ? "bg-white" : "bg-white/20"}`} />
            <div className={`flex items-center gap-2 text-sm font-semibold ${step >= 3 ? "text-white" : "text-white/40"}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= 3 ? "bg-white text-[#1E3A5F]" : "bg-white/20"}`}>
                3
              </div>
              Formule
            </div>
          </div>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* STEP 1 — Informations personnelles */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[#1E3A5F] mb-4">
                  Vos informations
                </h2>

                {/* Nom complet */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom complet *
                  </label>
                  <input
                    {...register("name")}
                    placeholder="Prénom Nom"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2E75B6] text-sm"
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    {...register("email")}
                    type="email"
                    placeholder="votre@email.com"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2E75B6] text-sm"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Téléphone + Date naissance */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Téléphone
                    </label>
                    <input
                      {...register("telephone")}
                      placeholder="06XXXXXXXX"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2E75B6] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date de naissance
                    </label>
                    <input
                      {...register("date_naissance")}
                      type="date"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2E75B6] text-sm"
                    />
                  </div>
                </div>

                {/* Mot de passe */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mot de passe *
                  </label>
                  <input
                    {...register("password")}
                    type="password"
                    placeholder="Minimum 8 caractères"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2E75B6] text-sm"
                  />
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {/* Confirmation */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirmer le mot de passe *
                  </label>
                  <input
                    {...register("password_confirmation")}
                    type="password"
                    placeholder="Répétez le mot de passe"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2E75B6] text-sm"
                  />
                  {errors.password_confirmation && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.password_confirmation.message}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={goToStep2}
                  className="w-full bg-[#1E3A5F] hover:bg-[#2E75B6] text-white font-bold py-3 rounded-xl transition mt-2"
                >
                  Continuer →
                </button>
              </div>
            )}

            {/* STEP 2 — Objectif / Spécialité */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 mb-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-gray-400 hover:text-[#1E3A5F] transition"
                  >
                    ← Retour
                  </button>
                  <h2 className="text-lg font-bold text-[#1E3A5F]">
                    Quel est votre objectif ?
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {SPECIALITES.map(({ id, label, icon, desc }) => (
                    <div
                      key={id}
                      onClick={() => setSelectedSpecialty(id)}
                      className={`cursor-pointer rounded-2xl border-2 p-4 text-center transition-all ${
                        selectedSpecialty === id
                          ? "border-[#2E75B6] bg-[#EBF5FB]"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="text-3xl mb-2">{icon}</div>
                      <p className="font-bold text-[#1E3A5F] text-sm">{label}</p>
                      <p className="text-xs text-gray-500 mt-1">{desc}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-700 mt-2">
                  ℹ️ Nous utiliserons cette information pour vous assigner automatiquement le meilleur coach disponible.
                </div>

                <button
                  type="button"
                  onClick={goToStep3}
                  className="w-full bg-[#1E3A5F] hover:bg-[#2E75B6] text-white font-bold py-3 rounded-xl transition mt-4"
                >
                  Continuer →
                </button>
              </div>
            )}

            {/* STEP 3 — Choisir la formule & Paiement */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-gray-400 hover:text-[#1E3A5F] transition"
                  >
                    ← Retour
                  </button>
                  <h2 className="text-lg font-bold text-[#1E3A5F]">
                    Formule & Paiement
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PLANS.map(({ id, label, price, desc, popular }) => (
                    <div
                      key={id}
                      onClick={() => setSelectedPlan(id)}
                      className={`relative cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                        selectedPlan === id
                          ? "border-[#2E75B6] bg-[#EBF5FB]"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {popular && (
                        <span className="absolute -top-3 right-4 bg-[#2E75B6] text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">
                          Populaire
                        </span>
                      )}
                      
                      <div className="flex items-center gap-2 mb-1">
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            selectedPlan === id
                              ? "border-[#2E75B6]"
                              : "border-gray-300"
                          }`}
                        >
                          {selectedPlan === id && (
                            <div className="w-2 h-2 rounded-full bg-[#2E75B6]" />
                          )}
                        </div>
                        <p className="font-bold text-[#1E3A5F] text-sm leading-tight">{label}</p>
                      </div>
                      <p className="font-bold text-[#2E75B6] text-xs mb-1">{price}</p>
                      <p className="text-gray-500 text-[10px] leading-tight">{desc}</p>
                    </div>
                  ))}
                </div>

                {/* Structured Checkout Section */}
                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
                  <h3 className="font-bold text-[#1E3A5F] mb-4 text-sm">Mode de paiement</h3>
                  
                  {/* Payment Method Toggle */}
                  <div className="flex gap-3 mb-5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold border-2 transition ${
                        paymentMethod === "card" 
                        ? "border-[#1E3A5F] bg-[#1E3A5F] text-white" 
                        : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      💳 Carte Bancaire
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cash")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold border-2 transition ${
                        paymentMethod === "cash" 
                        ? "border-[#1E3A5F] bg-[#1E3A5F] text-white" 
                        : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      💵 Espèces (sur place)
                    </button>
                  </div>

                  {/* If Card (Mock fields) */}
                  {paymentMethod === "card" && (
                    <div className="space-y-3 mb-5 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Numéro de carte</label>
                        <input 
                          type="text" 
                          placeholder="0000 0000 0000 0000" 
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').slice(0, 19))}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E75B6] text-sm font-mono tracking-widest" 
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Expiration</label>
                          <input 
                            type="text" 
                            placeholder="MM/YY" 
                            value={cardExpiry}
                            onChange={handleExpiryChange}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E75B6] text-sm font-mono" 
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">CVC</label>
                          <input 
                            type="text" 
                            placeholder="123" 
                            value={cardCVC}
                            onChange={(e) => setCardCVC(e.target.value.replace(/\D/g, '').slice(0, 3))}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E75B6] text-sm font-mono tracking-widest" 
                          />
                        </div>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">🔒 Paiement sécurisé (Simulation)</p>
                    </div>
                  )}

                  {/* If Cash */}
                  {paymentMethod === "cash" && (
                    <div className="mb-5 p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-sm text-blue-800 animate-in fade-in slide-in-from-top-2 duration-300">
                      Vous avez choisi le paiement sur place. Votre adhésion sera finalisée à l'accueil du club.
                    </div>
                  )}

                  {/* Summary */}
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center text-sm mb-1">
                      <span className="text-gray-500">Formule {PLANS.find(p => p.id === selectedPlan)?.label}</span>
                      <span className="font-semibold text-gray-700">{PLANS.find(p => p.id === selectedPlan)?.price.split('/')[0]} MAD</span>
                    </div>
                    <div className="flex justify-between items-center text-sm mb-3">
                      <span className="text-gray-500">Frais d'inscription</span>
                      <span className="font-semibold text-gray-700">0 MAD</span>
                    </div>
                    <div className="flex justify-between items-center font-black text-[#1E3A5F] text-lg">
                      <span>Total à payer</span>
                      <span>{PLANS.find(p => p.id === selectedPlan)?.price.split('/')[0]} MAD</span>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-xs text-blue-700">
                  💡 En validant, vous acceptez nos conditions générales. Votre coach spécialisé sera assigné sous 24h.
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#1E3A5F] hover:bg-[#2E75B6] text-white font-black py-4 rounded-xl transition shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                     "Création du compte..."
                  ) : (
                    <>
                      <span>Valider l'inscription & Payer</span>
                      <span className="text-lg">→</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </form>

          {/* Login link */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Déjà membre ?{" "}
            <Link
              to="/login"
              className="text-[#2E75B6] font-semibold hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
