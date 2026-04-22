import React, { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { LogIn, ShieldCheck, Sparkles } from "lucide-react";

export default function Login() {
  const { auth, login } = useApp();
  const navigate = useNavigate();
  const [user, setUser] = useState("admin");
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState(false);

  if (auth) return <Navigate to="/admin/client" replace />;

  const submit = (e) => {
    e.preventDefault();
    if (login(user.trim(), pwd)) {
      navigate("/admin/client");
    } else {
      setErr(true);
      setTimeout(() => setErr(false), 3000);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4 py-10">
      {/* Subtle pattern */}
      <div className="fixed inset-0 -z-10 opacity-[0.35] pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(30,64,175,.12) 1px, transparent 0)", backgroundSize: "24px 24px" }} />

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold mb-6">
            <Sparkles size={14} /> Espace Commercial CielOo
          </div>
          <div className="font-display text-5xl font-semibold tracking-tight">
            <span className="text-slate-900">Ciel</span>
            <span className="text-blue-600 font-light italic">Oo</span>
          </div>
          <p className="text-sm text-slate-500 mt-2">Back-office commercial · Génération de devis</p>
        </div>

        <form
          onSubmit={submit}
          className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60"
          data-testid="login-form"
        >
          <h2 className="font-display text-xl font-semibold text-slate-900 mb-1">Connexion</h2>
          <p className="text-sm text-slate-500 mb-6">Accès réservé à l'équipe commerciale.</p>

          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Identifiant</label>
          <input
            value={user}
            onChange={(e) => setUser(e.target.value)}
            placeholder="admin"
            data-testid="login-user-input"
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-colors mb-4"
          />

          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Mot de passe</label>
          <input
            type="password"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            placeholder="••••••••"
            data-testid="login-pwd-input"
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-colors mb-5"
          />

          {err && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700 mb-4" data-testid="login-err">
              Identifiants incorrects. Veuillez réessayer.
            </div>
          )}

          <button
            type="submit"
            data-testid="login-submit-btn"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 active:bg-blue-800 transition-colors"
          >
            <LogIn size={16} /> Se connecter
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-400 mt-6 justify-center">
            <ShieldCheck size={14} /> Accès sécurisé · localStorage
          </div>

          <div className="mt-4 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Démo :</span> admin / cieloo2025
          </div>
        </form>
      </div>
    </div>
  );
}
