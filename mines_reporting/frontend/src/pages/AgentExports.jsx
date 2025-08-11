// src/pages/AgentExports.jsx
import React, { useEffect, useState, useMemo } from 'react';
import useAxiosWithAuth from '../hooks/useAxiosWithAuth';
import { EXPORT_LIST, EXPORT_CREATE } from '../utils/api_paths';

export default function AgentExports() {
  const api = useAxiosWithAuth();
  const [exportsList, setExportsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    type_lp: '',
    numero_lp: '',
    titulaire_lp: '',
    nom_substance: '',
    quantite: '',
    unite: '',
  });
  const [message, setMessage] = useState(null);
  const [errorList, setErrorList] = useState(null);
  const [filters, setFilters] = useState({
    type_lp: '',
    nom_substance: '',
    titulaire_lp: '',
  });

  const fetchExports = async () => {
    setLoading(true);
    setErrorList(null);
    try {
      const res = await api.get(EXPORT_LIST);
      setExportsList(res.data);
    } catch (e) {
      setErrorList('Erreur chargement : ' + (e.response?.data ? JSON.stringify(e.response.data) : e.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExports();
  }, []);

  const filtered = useMemo(() => {
    return exportsList.filter((exp) => {
      return (
        (filters.type_lp
          ? (exp.type_lp || '').toLowerCase().includes(filters.type_lp.toLowerCase())
          : true) &&
        (filters.nom_substance
          ? (exp.nom_substance || '').toLowerCase().includes(filters.nom_substance.toLowerCase())
          : true) &&
        (filters.titulaire_lp
          ? (exp.titulaire_lp || '').toLowerCase().includes(filters.titulaire_lp.toLowerCase())
          : true)
      );
    });
  }, [exportsList, filters]);

  const handleFormChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setErrorList(null);
    try {
      await api.post(EXPORT_CREATE, {
        ...form,
        quantite: parseFloat(form.quantite || 0),
      });
      setMessage('Exportation créée.');
      setForm({
        type_lp: '',
        numero_lp: '',
        titulaire_lp: '',
        nom_substance: '',
        quantite: '',
        unite: '',
      });
      fetchExports();
    } catch (e) {
      setErrorList('Erreur enregistrement : ' + (e.response?.data ? JSON.stringify(e.response.data) : e.message));
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold">Mes exportations</h1>

      {errorList && (
        <div className="bg-red-100 text-red-800 p-2 rounded">
          <strong>Erreur :</strong> {errorList}
        </div>
      )}
      {message && (
        <div className="bg-green-100 text-green-800 p-2 rounded">{message}</div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Formulaire création */}
        <div className="bg-white shadow rounded p-4">
          <h2 className="font-semibold mb-2">Nouvelle exportation</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3">
            {[
              { name: 'type_lp', label: 'Type LP' },
              { name: 'numero_lp', label: 'Numéro LP' },
              { name: 'titulaire_lp', label: 'Titulaire LP' },
              { name: 'nom_substance', label: 'Substance' },
              { name: 'quantite', label: 'Quantité' },
              { name: 'unite', label: 'Unité' },
            ].map(({ name, label }) => (
              <div key={name}>
                <label className="block text-sm font-medium">{label}</label>
                <input
                  name={name}
                  value={form[name]}
                  onChange={handleFormChange}
                  required
                  type={name === 'quantite' ? 'number' : 'text'}
                  step={name === 'quantite' ? 'any' : undefined}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            ))}
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 text-white rounded hover:opacity-90"
              >
                Ajouter
              </button>
            </div>
          </form>
        </div>

        {/* Liste + filtres */}
        <div className="bg-white shadow rounded p-4">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h2 className="font-semibold">Liste</h2>
              <p className="text-xs text-gray-500">Filtres rapides</p>
            </div>
            <button
              onClick={fetchExports}
              className="text-sm underline text-gray-600"
            >
              Rafraîchir
            </button>
          </div>

          <div className="flex gap-3 flex-wrap mb-4">
            {[
              { key: 'type_lp', label: 'Type LP' },
              { key: 'nom_substance', label: 'Substance' },
              { key: 'titulaire_lp', label: 'Titulaire' },
            ].map(({ key, label }) => (
              <div key={key} className="flex flex-col">
                <label className="text-xs font-medium">{label}</label>
                <input
                  value={filters[key]}
                  onChange={(e) => setFilters((f) => ({ ...f, [key]: e.target.value }))}
                  className="border px-2 py-1 rounded"
                  placeholder={label}
                />
              </div>
            ))}
            <button
              onClick={() => setFilters({ type_lp: '', nom_substance: '', titulaire_lp: '' })}
              className="text-sm text-gray-600 underline self-end"
            >
              Réinitialiser
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border">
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
                    <th key={col} className="px-3 py-2 text-left font-medium border">
                      {col.replace('_', ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-4">
                      Aucune exportation.
                    </td>
                  </tr>
                )}
                {filtered.map((exp, i) => (
                  <tr key={i} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-2 border">{exp.type_lp}</td>
                    <td className="px-3 py-2 border">{exp.numero_lp}</td>
                    <td className="px-3 py-2 border">{exp.titulaire_lp}</td>
                    <td className="px-3 py-2 border">{exp.nom_substance}</td>
                    <td className="px-3 py-2 border">{exp.quantite}</td>
                    <td className="px-3 py-2 border">{exp.unite}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
