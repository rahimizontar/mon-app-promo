"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import {
  Database,
  Zap,
  Layout,
  CheckCircle,
  Plus,
  Loader2,
  LogOut,
  User,
} from "lucide-react";

const iconMap: any = {
  Database: <Database className="text-blue-400" />,
  Zap: <Zap className="text-yellow-400" />,
  Layout: <Layout className="text-purple-400" />,
  default: <CheckCircle className="text-emerald-400" />,
};

export default function Home() {
  const [features, setFeatures] = useState<any[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- AUTH STATES ---
  const [session, setSession] = useState<any>(null); // Stocke l'utilisateur connecté
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin"); // Bascule entre Connexion et Inscription

  // 1. Au chargement, on vérifie si un utilisateur est déjà là
  useEffect(() => {
    // Récupère la session actuelle
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // Écoute les changements (ex: si je me déconnecte dans un autre onglet)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    fetchFeatures();

    return () => subscription.unsubscribe();
  }, []);

  const fetchFeatures = async () => {
    const { data, error } = await supabase
      .from("features")
      .select("*")
      .order("id", { ascending: false });
    if (!error) setFeatures(data || []);
  };

  // --- FONCTIONS D'AUTH ---
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAuth(true);

    if (authMode === "signup") {
      // Inscription
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) alert(error.message);
      else alert("Compte créé ! Tu es connecté.");
    } else {
      // Connexion
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) alert(error.message);
    }
    setLoadingAuth(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const addFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc || !session) return; // Sécurité frontend

    setIsSubmitting(true);
    // On ajoute user_id (optionnel pour l'instant, mais bonne pratique)
    const { error } = await supabase
      .from("features")
      .insert([
        { title: newTitle, description: newDesc, icon_name: "default" },
      ]);

    setIsSubmitting(false);
    if (error) {
      console.error(error);
      alert("Erreur: " + error.message);
    } else {
      setNewTitle("");
      setNewDesc("");
      fetchFeatures();
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans">
      <nav className="px-6 py-4 border-b border-slate-800 bg-slate-900/95 sticky top-0 z-50 backdrop-blur flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xl">DevGL_2025</span>
        </div>

        {/* Bouton de déconnexion si connecté */}
        {session && (
          <button
            onClick={handleLogout}
            className="text-sm text-slate-400 hover:text-white flex items-center gap-2"
          >
            <span className="hidden md:inline">{session.user.email}</span>
            <LogOut size={18} />
          </button>
        )}
      </nav>

      <main className="flex flex-col items-center px-4 pt-10 pb-16">
        <h1 className="text-4xl font-bold mb-8 text-center">
          Gestion des Features
        </h1>

        {/* --- ZONE DYNAMIQUE : LOGIN ou AJOUT --- */}
        {!session ? (
          // --- FORMULAIRE D'AUTHENTIFICATION ---
          <div className="w-full max-w-sm bg-slate-800 p-8 rounded-xl border border-slate-700 mb-12 shadow-xl">
            <div className="flex justify-center mb-6">
              <div className="bg-blue-600 p-3 rounded-full">
                <User size={24} />
              </div>
            </div>
            <h2 className="text-center text-xl font-bold mb-6">
              {authMode === "signin" ? "Connexion Admin" : "Créer un compte"}
            </h2>

            <form onSubmit={handleAuth} className="flex flex-col gap-4">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-blue-500"
              />
              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-blue-500"
              />
              <button
                disabled={loadingAuth}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-all"
              >
                {loadingAuth
                  ? "..."
                  : authMode === "signin"
                  ? "Se connecter"
                  : "S'inscrire"}
              </button>
            </form>

            <p
              className="text-center mt-4 text-sm text-slate-400 cursor-pointer hover:text-white"
              onClick={() =>
                setAuthMode(authMode === "signin" ? "signup" : "signin")
              }
            >
              {authMode === "signin"
                ? "Pas de compte ? S'inscrire"
                : "Déjà un compte ? Se connecter"}
            </p>
          </div>
        ) : (
          // --- FORMULAIRE D'AJOUT (Visible seulement si connecté) ---
          <div className="w-full max-w-md bg-slate-800 p-6 rounded-xl border border-slate-700 mb-12 shadow-xl animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Plus size={20} className="text-blue-500" /> Ajouter une carte
            </h2>
            <form onSubmit={addFeature} className="flex flex-col gap-4">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Titre de la feature"
                className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Description..."
                rows={3}
                className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                disabled={isSubmitting}
                className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg transition-all flex justify-center"
              >
                {isSubmitting ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Publier"
                )}
              </button>
            </form>
          </div>
        )}

        {/* --- LISTE (Visible par tout le monde) --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full">
          {features.map((feature) => (
            <div
              key={feature.id}
              className="p-6 rounded-2xl bg-slate-800/40 border border-slate-700/50"
            >
              <div className="mb-4 bg-slate-900 w-12 h-12 flex items-center justify-center rounded-lg border border-slate-700">
                {iconMap[feature.icon_name] || iconMap["default"]}
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
