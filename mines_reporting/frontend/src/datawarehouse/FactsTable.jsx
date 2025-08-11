// src/datawarehouse/FactsTable.jsx
import React, { useState, useEffect } from 'react';
import useAxiosWithAuth from '../hooks/useAxiosWithAuth';

export default function FactsTable() {
  const api = useAxiosWithAuth();
  const [factType, setFactType] = useState('exportations');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const endpoints = {
    exportations: 'exportations/facts/exportations/',
    ov:          'exportations/facts/ov/',
    revenus:     'exportations/facts/revenus/',
  };

  useEffect(() => {
    setLoading(true);
    api.get(endpoints[factType])
      .then(res => setData(res.data))
      .catch(() => setError('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, [factType, api]);

  if (loading) return <p className="p-4">🔄 Chargement…</p>;
  if (error)   return <p className="p-4 text-red-600">❌ {error}</p>;
  if (!data.length) return <p className="p-4">Aucun enregistrement.</p>;

  const columns = Object.keys(data[0]);

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-2xl font-semibold">Tableau des faits : {factType}</h2>
      <div className="space-x-2 mb-4">
        {Object.keys(endpoints).map(type => (
          <button
            key={type}
            onClick={() => setFactType(type)}
            className={`px-3 py-1 rounded ${factType===type ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            {type}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead className="bg-gray-100">
            <tr>
              {columns.map(col => (
                <th key={col} className="px-3 py-2 text-left">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row,i) => (
              <tr key={i} className="hover:bg-gray-50">
                {columns.map(col => (
                  <td key={col} className="px-3 py-2 border-b">{row[col]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
