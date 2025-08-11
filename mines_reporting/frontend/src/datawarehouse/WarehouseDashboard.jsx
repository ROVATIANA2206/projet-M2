import React from "react";
import { useNavigate } from "react-router-dom";
// Adapte le chemin ci‑dessous selon le nom exact de ton dossier
import ETLButton from "../ETL/ETLButton.jsx";

export default function WarehouseDashboard() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            Data Warehouse
          </h2>
          <p className="text-gray-600 text-lg md:text-xl max-w-2xl mx-auto">
            Gérez vos données, générez des rapports et explorez vos insights
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          
          {/* Card Reporting Graphique */}
          <div 
            onClick={() => navigate("reports")}
            className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 p-8 cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/25"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="w-16 h-16 mb-6 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                Reporting Graphique
              </h3>
              <p className="text-blue-100 text-sm leading-relaxed">
                Visualisez vos données avec des graphiques interactifs et des tableaux de bord personnalisés
              </p>
              <div className="mt-6 flex items-center text-white/80 group-hover:text-white transition-colors">
                <span className="text-sm font-medium">Explorer →</span>
              </div>
            </div>
          </div>

          {/* Card Voir tous les faits */}
          <div 
            onClick={() => navigate("facts")}
            className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 via-green-600 to-teal-700 p-8 cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/25"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="w-16 h-16 mb-6 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                Voir tous les faits
              </h3>
              <p className="text-emerald-100 text-sm leading-relaxed">
                Accédez à l'ensemble de vos données factuelles et explorez les informations détaillées
              </p>
              <div className="mt-6 flex items-center text-white/80 group-hover:text-white transition-colors">
                <span className="text-sm font-medium">Consulter →</span>
              </div>
            </div>
          </div>

          {/* Card ETL - Container pour préserver la logique du composant */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-700 p-8 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/25">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="w-16 h-16 mb-6 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                Processus ETL
              </h3>
              <p className="text-purple-100 text-sm leading-relaxed mb-6">
                Gérez l'extraction, la transformation et le chargement de vos données
              </p>
              {/* Ici on intègre ton bouton ETL en le stylisant pour qu'il s'adapte */}
              <div className="etl-button-container">
                <ETLButton />
              </div>
            </div>
          </div>

        </div>

      </div> 

      {/* Styles personnalisés pour le bouton ETL */}
      <style jsx>{`
        .etl-button-container button {
          width: 100% !important;
          background: rgba(255, 255, 255, 0.2) !important;
          color: white !important;
          border: 1px solid rgba(255, 255, 255, 0.3) !important;
          backdrop-filter: blur(10px) !important;
          border-radius: 1rem !important;
          padding: 0.75rem 1.5rem !important;
          font-weight: 600 !important;
          transition: all 0.3s ease !important;
        }
        
        .etl-button-container button:hover {
          background: rgba(255, 255, 255, 0.3) !important;
          transform: translateY(-2px) !important;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
        }
      `}</style>
    </div>
  );
}