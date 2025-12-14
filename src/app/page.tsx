"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient"; // Ton import qui marche
import {
  Database,
  Zap,
  Layout,
  CheckCircle,
  Plus,
  Loader2,
} from "lucide-react";

const iconMap: any = {
  Database: <Database className="text-blue-400" />,
  Zap: <Zap className="text-yellow-400" />,
  Layout: <Layout className="text-purple-400" />,
  default: <CheckCircle className="text-emerald-400" />,
};

export default function Home() {
  const [features, setFeatures] = useState<any[]>([]);

  // --- NOUVEAU : États pour le formulaire ---
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false); // Pour l'effet de chargement

  // Fonction pour charger les données (Read)
  const fetchFeatures = async () => {
    const { data, error } = await supabase
      .from("features")
      .select("*")
      .order("id", { ascending: false }); // On trie par le plus récent
    if (error) console.log("Erreur fetch:", error);
    else setFeatures(data || []);
  };

  useEffect(() => {
    fetchFeatures();
  }, []);

  // --- NOUVEAU : Fonction pour ajouter (Create) ---
  const addFeature = async (e: React.FormEvent) => {
    e.preventDefault(); // Empêche le rechargement de page classique HTML
    if (!newTitle || !newDesc) return;

    setIsSubmitting(true);

    // 1. Envoi à Supabase
    const { error } = await supabase.from("features").insert([
      {
        title: newTitle,
        description: newDesc,
        icon_name: "default", // On met une icône par défaut pour simplifier
      },
    ]);

    setIsSubmitting(false);

    if (error) {
      alert("Erreur lors de l'ajout !");
      console.error(error);
    } else {
      // 2. Si succès : on vide le formulaire et on recharge la liste
      setNewTitle("");
      setNewDesc("");
      fetchFeatures(); // <-- Hop, on rafraîchit l'affichage
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans">
      <nav className="px-6 py-4 border-b border-slate-800 bg-slate-900/95 sticky top-0 z-50 backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xl">DevGL_2025</span>
        </div>
      </nav>

      <main className="flex flex-col items-center px-4 pt-10 pb-16">
        <h1 className="text-4xl font-bold mb-8 text-center">
          Gestion des Features
        </h1>

        {/* --- LE FORMULAIRE --- */}
        <div className="w-full max-w-md bg-slate-800 p-6 rounded-xl border border-slate-700 mb-12 shadow-xl">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Plus size={20} className="text-blue-500" /> Ajouter une carte
          </h2>
          <form onSubmit={addFeature} className="flex flex-col gap-4">
            <div>
              <label className="text-xs text-slate-400   mb-1 block">
                Titre
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ex: Sécurité Maximale"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400   mb-1 block">
                Description
              </label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Détails de la feature..."
                rows={3}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? <Loader2 className="animate-spin" /> : "Ajouter"}
            </button>
          </form>
        </div>

        {/* --- LA LISTE --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full">
          {features.length === 0 && (
            <p className="text-slate-500 text-center w-full col-span-3">
              Aucune donnée trouvée.
            </p>
          )}

          {features.map((feature) => (
            <div
              key={feature.id}
              className="p-6 rounded-2xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800 transition-colors animate-in fade-in zoom-in duration-300"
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
