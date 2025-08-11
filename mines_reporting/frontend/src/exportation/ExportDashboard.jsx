import React, { useEffect, useState, useMemo } from "react";
import useAxiosWithAuth from "../hooks/useAxiosWithAuth";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from "recharts";

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];
// ... imports inchangés ...
export default function ExportDashboard() {
  const api = useAxiosWithAuth();
  const [exports, setExports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get("/exports/list/")
      .then((res) => {
        setExports(res.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Erreur lors du chargement des exportations");
        setLoading(false);
      });
  }, []);

  // Quantité par produit (nom_substance)
  const dataByProduit = useMemo(() => {
    const map = {};
    exports.forEach(({ nom_substance, quantite }) => {
      const produit = nom_substance || "Inconnu";
      const q = parseFloat(quantite) || 0;
      map[produit] = (map[produit] || 0) + q;
    });
    return Object.entries(map).map(([produit, quantite]) => ({ produit, quantite }));
  }, [exports]);

  // Quantité par unité
  const dataByUnite = useMemo(() => {
    const map = {};
    exports.forEach(({ unite, quantite }) => {
      const u = unite || "Inconnu";
      const q = parseFloat(quantite) || 0;
      map[u] = (map[u] || 0) + q;
    });
    return Object.entries(map).map(([unite, quantite]) => ({ unite, quantite }));
  }, [exports]);

  // Nombre d’exportations par date
  const dataByDate = useMemo(() => {
    const map = {};
    exports.forEach(({ date_insertion }) => {
      if (!date_insertion) return;
      const d = new Date(date_insertion).toISOString().slice(0, 10);
      map[d] = (map[d] || 0) + 1;
    });
    return Object.entries(map)
      .sort(([a], [b]) => new Date(a) - new Date(b))
      .map(([date, count]) => ({ date, count }));
  }, [exports]);

  // Moyenne par **titulaire**
  const dataAvgQuantiteByTitulaire = useMemo(() => {
    const sums = {}, counts = {};
    exports.forEach(({ titulaire_lp, quantite }) => {
      const user = titulaire_lp || "Inconnu";
      const q = parseFloat(quantite) || 0;
      sums[user] = (sums[user] || 0) + q;
      counts[user] = (counts[user] || 0) + 1;
    });
    return Object.entries(sums).map(([user, total]) => ({
      user,
      avgQuantite: total / counts[user],
    }));
  }, [exports]);

  // Nombre par **titulaire**
  const dataCountByTitulaire = useMemo(() => {
    const map = {};
    exports.forEach(({ titulaire_lp }) => {
      const user = titulaire_lp || "Inconnu";
      map[user] = (map[user] || 0) + 1;
    });
    return Object.entries(map).map(([user, count]) => ({ user, count }));
  }, [exports]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-gray-800 font-medium">{label}</p>
          {payload.map((pld, index) => (
            <p key={index} style={{ color: pld.color }} className="text-sm">
              {`${pld.name}: ${typeof pld.value === 'number' ? pld.value.toFixed(2) : pld.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }) => (
    <div className="flex flex-wrap justify-center gap-4 mt-4">
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-sm text-gray-700">{entry.value}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 text-center mb-2">Dashboard Exportations</h1>
        <p className="text-gray-600 text-center mb-8 text-lg">Analyse complète des données d'exportation</p>

        {loading && <div className="text-center">Chargement...</div>}
        {error && <div className="text-red-600 text-center">{error}</div>}

        {!loading && !error && (
          <>
            {/* Résumés */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card title="Total Exportations" value={exports.length} color="blue" />
              <Card title="Produits Uniques" value={dataByProduit.length} color="green" />
              <Card title="Unités Différentes" value={dataByUnite.length} color="yellow" />
              <Card title="Titulaires" value={dataCountByTitulaire.length} color="purple" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* BarChart Produits */}
              <ChartBox title="Quantité par Produit" color="blue">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dataByProduit}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="produit" angle={-45} height={80} textAnchor="end" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="quantite" fill="#6366F1" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartBox>

              {/* PieChart Unité */}
              <ChartBox title="Répartition par Unité" color="green">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={dataByUnite} dataKey="quantite" nameKey="unite" outerRadius={80}>
                      {dataByUnite.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend content={<CustomLegend />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartBox>

              {/* LineChart par date */}
              <ChartBox title="Évolution des Exportations" color="indigo" full>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dataByDate}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="count" stroke="#6366F1" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartBox>

              {/* Moyenne par titulaire */}
              <ChartBox title="Moyenne par Titulaire" color="orange">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dataAvgQuantiteByTitulaire}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="user" angle={-45} height={80} textAnchor="end" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="avgQuantite" fill="#F59E0B" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartBox>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Card & ChartBox components inchangés
function Card({ title, value, color }) {
  const border = {
    blue: "border-blue-500",
    green: "border-green-500",
    yellow: "border-yellow-500",
    purple: "border-purple-500",
  }[color];
  return (
    <div className={`bg-white rounded-xl shadow-md p-6 border-l-4 ${border}`}>
      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">{title}</h3>
      <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
    </div>
  );
}

function ChartBox({ title, color, children, full = false }) {
  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 ${full ? 'lg:col-span-2' : ''}`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
        <div className="w-4 h-4 rounded" style={{ backgroundColor: color }}></div>
      </div>
      {children}
    </div>
  );
}
