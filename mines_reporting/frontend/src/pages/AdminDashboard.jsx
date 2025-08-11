// src/pages/AdminDashboard.jsx
import { useEffect, useState } from "react";
import useAxiosWithAuth from "../hooks/useAxiosWithAuth";
import {
  Users, Building, DollarSign, FileText,
  Shield, UserPlus, Database, Download,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const api = useAxiosWithAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total_exports: 0,
    total_users: 0,
    recent_users: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/stats/overview/")
       .then(res => { setStats(res.data); setLoading(false); })
       .catch(()  => setLoading(false));
  }, []);

  const cards = [
    {
      label: "Total Exportations",
      value: stats.total_exports.toLocaleString("fr-FR"),
      icon: Building,
      color: "bg-gradient-to-br from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700",
    },
    {
      label: "Utilisateurs Actifs",
      value: stats.total_users.toLocaleString("fr-FR"),
      icon: Users,
      color: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-700",
    },
    {
      label: "Rapports Générés",
      value: "-",
      icon: FileText,
      color: "bg-gradient-to-br from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      textColor: "text-purple-700",
    },
    {
      label: "Revenus DTSPM",
      value: "-",
      icon: DollarSign,
      color: "bg-gradient-to-br from-amber-500 to-amber-600",
      bgColor: "bg-amber-50",
      textColor: "text-amber-700",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Bandeau d'accueil amélioré */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white p-8 md:p-12 rounded-2xl shadow-2xl">
          <div className="absolute inset-0 bg-black bg-opacity-10"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-white bg-opacity-5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white bg-opacity-5 rounded-full translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative z-10 flex items-center space-x-6">
            <div className="bg-white bg-opacity-20 p-4 rounded-2xl backdrop-blur-sm border border-white border-opacity-30">
              <Shield className="h-10 w-10" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">Tableau de bord Administrateur</h1>
              <p className="text-blue-100 text-lg">Bienvenue, vous avez un accès complet au système.</p>
            </div>
          </div>
        </div>

        {/* Cartes statistiques améliorées */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cards.map((c, idx) => {
              const Icon = c.icon;
              return (
                <div key={idx} className={`${c.bgColor} p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-gray-600 text-sm font-medium mb-2">{c.label}</p>
                      <p className="text-3xl font-bold text-gray-800">{c.value}</p>
                    </div>
                    <div className={`${c.color} p-4 rounded-2xl shadow-md text-white`}>
                      <Icon className="h-7 w-7" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <div className={`h-2 flex-1 rounded-full bg-gray-200`}>
                      <div className={`h-2 rounded-full ${c.color.replace('bg-gradient-to-br', 'bg-gradient-to-r')} w-3/4`}></div>
                    </div>
                    <span className={`ml-3 text-sm font-medium ${c.textColor}`}>+12%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Utilisateurs récents améliorés */}
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Utilisateurs Récents</h3>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            
            {stats.recent_users.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Aucun utilisateur actif récemment.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.recent_users.map((u, i) => (
                  <div key={i} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors border border-gray-100">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                        {u.username.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{u.username}</p>
                        <p className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full inline-block">{u.role}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">{new Date(u.last_login).toLocaleString()}</p>
                      <div className="w-2 h-2 bg-green-400 rounded-full mt-1 ml-auto"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions rapides améliorées */}
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Actions Rapides</h3>
            <div className="space-y-4">
              <button 
                onClick={() => navigate('/register')} 
                className="w-full group flex items-center space-x-4 p-5 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-2xl transition-all duration-300 border border-blue-200 hover:border-blue-300 hover:shadow-md"
              >
                <div className="bg-blue-500 p-3 rounded-xl text-white group-hover:bg-blue-600 transition-colors">
                  <UserPlus className="h-6 w-6" />
                </div>
                <span className="text-blue-800 font-semibold text-lg">Ajouter Utilisateur</span>
              </button>
              
              <button 
                onClick={() => navigate('/admin/exports/add')} 
                className="w-full group flex items-center space-x-4 p-5 bg-gradient-to-r from-emerald-50 to-emerald-100 hover:from-emerald-100 hover:to-emerald-200 rounded-2xl transition-all duration-300 border border-emerald-200 hover:border-emerald-300 hover:shadow-md"
              >
                <div className="bg-emerald-500 p-3 rounded-xl text-white group-hover:bg-emerald-600 transition-colors">
                  <Database className="h-6 w-6" />
                </div>
                <span className="text-emerald-800 font-semibold text-lg">Saisir Exportation</span>
              </button>
              
              <button 
                onClick={() => navigate('/admin/exports/dashboard')} 
                className="w-full group flex items-center space-x-4 p-5 bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-2xl transition-all duration-300 border border-purple-200 hover:border-purple-300 hover:shadow-md"
              >
                <div className="bg-purple-500 p-3 rounded-xl text-white group-hover:bg-purple-600 transition-colors">
                  <Download className="h-6 w-6" />
                </div>
                <span className="text-purple-800 font-semibold text-lg">Voir Exportations</span>
              </button>
              
              <button 
                onClick={() => navigate('/admin/users')} 
                className="w-full group flex items-center space-x-4 p-5 bg-gradient-to-r from-indigo-50 to-indigo-100 hover:from-indigo-100 hover:to-indigo-200 rounded-2xl transition-all duration-300 border border-indigo-200 hover:border-indigo-300 hover:shadow-md"
              >
                <div className="bg-indigo-500 p-3 rounded-xl text-white group-hover:bg-indigo-600 transition-colors">
                  <Users className="h-6 w-6" />
                </div>
                <span className="text-indigo-800 font-semibold text-lg">Gérer les Utilisateurs</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}