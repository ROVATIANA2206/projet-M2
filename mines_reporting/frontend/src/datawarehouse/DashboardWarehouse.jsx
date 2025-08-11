// src/datawarehouse/DashboardWarehouse.jsx
import React, { useState, useEffect } from 'react';
import useAxiosWithAuth from '../hooks/useAxiosWithAuth';
import {
  ResponsiveContainer,
  LineChart, Line,
  XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell
} from 'recharts';

export default function DashboardWarehouse() {
  const api = useAxiosWithAuth();

  const [overview, setOverview]         = useState(null);
  const [exportData, setExportData]     = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28AFF'];

  useEffect(() => {
    async function fetchAll() {
      try {
        const [ovRes, expRes, catRes] = await Promise.all([
          api.get('exportations/overview/'),
          api.get('exportations/export-summary/'),
          api.get('exportations/export-category/')
        ]);
        setOverview(ovRes.data);
        setExportData(Array.isArray(expRes.data) ? expRes.data : []);
        setCategoryData(Array.isArray(catRes.data) ? catRes.data : []);
      } catch (err) {
        console.error(err);
        setError('Impossible de charger les données du Data Warehouse');
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
  }, [api]);

  if (loading) {
    return <p className="p-4">🔄 Chargement des données…</p>;
  }
  if (error) {
    return <p className="p-4 text-red-600">❌ {error}</p>;
  }

  return (
    <div className="p-4 space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Total Exporté</p>
          <p className="text-2xl font-bold">{overview.total_quantity}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Mois Distincts</p>
          <p className="text-2xl font-bold">{overview.distinct_months}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Catégories Distinctes</p>
          <p className="text-2xl font-bold">{overview.distinct_categories}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Moyenne / Mois</p>
          <p className="text-2xl font-bold">{overview.avg_per_month}</p>
        </div>
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Exports par mois */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-xl mb-2">Volumes d'exportation par mois</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={exportData}
              margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="quantity"
                stroke="#8884d8"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Répartition par catégorie */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-xl mb-2">Répartition par catégorie</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {categoryData.map((entry, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
