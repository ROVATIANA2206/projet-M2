// src/pages/AgentDashboard.jsx
import React, { useEffect, useState } from 'react';
import { FileText, Plus, RefreshCcw } from 'lucide-react';
import useAxiosWithAuth from '../hooks/useAxiosWithAuth';
import { EXPORT_LIST, EXPORT_STATS } from '../utils/api_paths';
import { useNavigate } from 'react-router-dom';

export default function AgentDashboard() {
  const api = useAxiosWithAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await api.get(EXPORT_STATS); // /api/exports/stats/
      setStats(res.data);
    } catch (e) {
      console.error(e);
      setError('Impossible de charger les statistiques.');
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchRecent = async () => {
    setLoadingRecent(true);
    try {
      const res = await api.get(EXPORT_LIST); // /api/exports/list/
      setRecent(res.data.slice(0, 5));
    } catch (e) {
      console.error(e);
      setError('Impossible de charger les exportations récentes.');
    } finally {
      setLoadingRecent(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchRecent();
  }, []);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {error && (
        <div className="bg-red-100 text-red-800 p-3 rounded">{error}</div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        <StatCard
          icon={<FileText className="w-7 h-7 text-green-600" />}
          label="Exportations totales"
          value={loadingStats ? '…' : stats?.total_exportations ?? 0}
        />
        <StatCard
          icon={<FileText className="w-7 h-7 text-blue-600" />}
          label="Récentes (7j)"
          value={loadingStats ? '…' : stats?.exportations_recentes_7j ?? 0}
        />
        <StatCard
          icon={<FileText className="w-7 h-7 text-purple-600" />}
          label="Quantité totale (kg)"
          value={loadingStats ? '…' : stats?.total_quantite_en_kg ?? 0}
        />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Dernières exportations */}
        <div className="flex-1 bg-white shadow rounded-lg p-5">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-medium">Dernières exportations</h2>
            <button
              onClick={fetchRecent}
              className="flex items-center gap-1 text-sm text-gray-600 hover:underline"
            >
              <RefreshCcw className="w-4 h-4" /> Rafraîchir
            </button>
          </div>
          {loadingRecent ? (
            <div>Chargement...</div>
          ) : recent.length === 0 ? (
            <div className="text-gray-500">Aucune exportation.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    {[
                      'type_lp',
                      'numero_lp',
                      'titulaire_lp',
                      'nom_substance',
                      'quantite',
                      'unite',
                    ].map((col) => (
                      <th key={col} className="px-3 py-2 text-left font-medium">
                        {col.replace('_', ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recent.map((exp, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="px-3 py-2">{exp.type_lp}</td>
                      <td className="px-3 py-2">{exp.numero_lp}</td>
                      <td className="px-3 py-2">{exp.titulaire_lp}</td>
                      <td className="px-3 py-2">{exp.nom_substance}</td>
                      <td className="px-3 py-2">{exp.quantite}</td>
                      <td className="px-3 py-2">{exp.unite}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-4">
            <button
              onClick={() => navigate('/agent/export')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded"
            >
              <Plus className="w-4 h-4" />
              Voir / Ajouter
            </button>
          </div>
        </div>

        {/* Raccourci ou message */}
        <div className="w-full lg:w-1/3 bg-white shadow rounded-lg p-5">
          <h2 className="text-lg font-medium mb-2">Ajout rapide</h2>
          <p>
            Clique sur « Voir / Ajouter » pour ouvrir la gestion complète des
            exportations et en créer une nouvelle.
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="bg-white shadow rounded-lg p-4 flex items-center gap-4">
      <div>{icon}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-2xl font-semibold">{value}</p>
      </div>
    </div>
  );
}
