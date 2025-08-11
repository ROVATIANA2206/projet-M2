import { Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  Menu, X, Shield, Building, Users, BarChart3, FileText, Settings,
  Brain, TrendingUp, Database, LogOut
} from "lucide-react";

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const adminNavItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: BarChart3, path: '/admin' },
    { id: 'exports', label: 'Exportations', icon: Database, path: '/admin/exports' },
    { id: 'ordre-versement', label: 'Ordres de Versement', icon: FileText, path: '/admin/ordre-versement' },
    { id: 'directions', label: 'Directions', icon: Building, path: '/admin/directions' },
    { id: 'reports', label: 'Rapports', icon: FileText, path: '/admin/reports' },
    { id: 'ai', label: 'Analyses IA', icon: Brain, path: '/admin/ai' },
    { id: 'users', label: 'Utilisateurs', icon: Users, path: '/admin/users' },
    { id: 'predictions', label: 'Prédictions', icon: TrendingUp, path: '/admin/predict' },
    { id: 'parametres', label: 'Paramètres', icon: Settings, path: '/admin/settings' },
    { id: 'warehouse', label: 'Data Warehouse', icon: Database, path: '/admin/warehouse' },

  ];

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans">
      <style jsx>{`
        .sidebar {
          transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .main-content {
          transition: margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .nav-link {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .icon-scale {
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .tooltip {
          transition: opacity 0.2s ease-in-out, transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          transform-origin: left center;
        }
        .fade-in {
          animation: fadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Sidebar */}
      <aside className={`sidebar ${
        isSidebarOpen ? 'w-64' : 'w-16'
      } bg-gradient-to-b from-blue-800 to-blue-900 text-white shadow-2xl fixed h-full z-10`}>
        <div className="flex flex-col h-full">
          {/* Header Logo */}
          <div className="flex items-center justify-between p-4 border-b border-blue-700/50">
            {isSidebarOpen && (
              <div className="flex items-center space-x-3 fade-in">
                <div className="bg-white/10 p-2 rounded-xl backdrop-blur-sm">
                  <Building className="text-white w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-lg">Ministère</p>
                  <p className="text-xs opacity-80">des Mines</p>
                </div>
              </div>
            )}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className="p-2 rounded-lg hover:bg-blue-700/50 transition-colors duration-200"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 space-y-1 p-3">
            {adminNavItems.map(({ id, label, icon: Icon, path }) => (
              <button
                key={id}
                onClick={() => navigate(path)}
                className="nav-link flex items-center space-x-3 w-full px-3 py-2 rounded-lg text-white hover:bg-blue-700/50 group relative"
              >
                <Icon className="icon-scale w-5 h-5 group-hover:scale-110" />
                {isSidebarOpen && (
                  <span className="text-sm font-medium fade-in">{label}</span>
                )}
                {!isSidebarOpen && (
                  <span className="tooltip absolute left-16 bg-blue-900 text-white text-xs py-1 px-2 rounded-md opacity-0 group-hover:opacity-100 group-hover:translate-x-1">
                    {label}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Footer User */}
          <div className="p-4 border-t border-blue-700/50">
            <div className="flex items-center space-x-2">
              <div className="w-9 h-9 bg-white/20 text-white flex items-center justify-center rounded-full">
                <Shield className="w-5 h-5" />
              </div>
              {isSidebarOpen && (
                <div className="text-sm fade-in">
                  <p className="font-medium">Admin</p>
                  <p className="text-xs opacity-80">Administrateur</p>
                </div>
              )}
            </div>
            {isSidebarOpen && (
              <button className="mt-4 flex items-center text-red-400 text-sm space-x-2 hover:text-red-300 nav-link">
                <LogOut className="w-5 h-5" />
                <span>Déconnexion</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`main-content flex-1 flex flex-col ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>
        {/* Topbar */}
        <header className="bg-white px-6 py-4 shadow-sm border-b border-gray-200 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-800">
            Interface Administrateur – Reporting Mines
          </h1>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Rechercher..." 
                className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              />
              <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}