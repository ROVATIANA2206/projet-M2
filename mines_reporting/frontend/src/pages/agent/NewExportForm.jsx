// src/pages/agent/NewExportForm.jsx
import React, { useState } from 'react';
import { createExport } from '../../utils/api';

export default function NewExportForm() {
  const [form, setForm] = useState({
    type_lp: '',
    numero_lp: '',
    titulaire_lp: '',
    nom_substance: '',
    quantite: '',
    unite: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((e) => ({ ...e, [e.target.name]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      // Adaptation: quantite en nombre, unité en string
      const payload = {
        ...form,
        quantite: parseFloat(form.quantite),
      };
      const res = await createExport(payload);
      setMessage({ type: 'success', text: 'Exportation créée avec succès.' });
      setForm({
        type_lp: '',
        numero_lp: '',
        titulaire_lp: '',
        nom_substance: '',
        quantite: '',
        unite: '',
      });
    } catch (err) {
      if (err.response && err.response.data) {
        setErrors(err.response.data);
        setMessage({ type: 'error', text: 'Erreur de validation.' });
      } else {
        setMessage({ type: 'error', text: 'Erreur réseau ou serveur.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white shadow rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Nouvelle exportation</h2>

      {message && (
        <div
          className={`p-3 mb-4 rounded ${
            message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Type LP</label>
          <input
            name="type_lp"
            value={form.type_lp}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
          {errors.type_lp && <p className="text-red-600 text-xs">{errors.type_lp}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Numéro LP</label>
          <input
            name="numero_lp"
            value={form.numero_lp}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
          {errors.numero_lp && <p className="text-red-600 text-xs">{errors.numero_lp}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Titulaire LP</label>
          <input
            name="titulaire_lp"
            value={form.titulaire_lp}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
          {errors.titulaire_lp && <p className="text-red-600 text-xs">{errors.titulaire_lp}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Substance</label>
          <input
            name="nom_substance"
            value={form.nom_substance}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
          {errors.nom_substance && <p className="text-red-600 text-xs">{errors.nom_substance}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Quantité</label>
            <input
              name="quantite"
              type="number"
              step="any"
              value={form.quantite}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
            {errors.quantite && <p className="text-red-600 text-xs">{errors.quantite}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium">Unité</label>
            <input
              name="unite"
              value={form.unite}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              placeholder="g / kg / t"
            />
            {errors.unite && <p className="text-red-600 text-xs">{errors.unite}</p>}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-green-600 text-white rounded hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Enregistrement...' : 'Créer'}
          </button>
        </div>
      </form>
    </div>
  );
}
