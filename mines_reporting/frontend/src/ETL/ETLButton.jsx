import React, { useState } from 'react';
import useAxiosWithAuth from '../hooks/useAxiosWithAuth';

export default function ETLButton() {
  const api = useAxiosWithAuth();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleClick = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const { data } = await api.post('exportations/run-etl/');
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      const text =
        err.response?.data?.message ||
        'Erreur lors de l\'exécution de l\'ETL.';
      setMsg({ type: 'error', text });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <button
        onClick={handleClick}
        disabled={loading}
        className={`px-4 py-2 rounded ${
          loading
            ? 'bg-gray-400 text-gray-200'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {loading ? 'Lancement…' : 'Lancer ETL'}
      </button>
      {msg && (
        <p className={`mt-2 ${msg.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
