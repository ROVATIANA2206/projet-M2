import { useState, useEffect, useMemo } from "react";
import useAxiosWithAuth from "../hooks/useAxiosWithAuth";
import ExportForm from "./ExportForm";

export default function ExportList() {
  const api = useAxiosWithAuth();
  const [exports, setExports] = useState([]);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  /* 🔍  Filtres contrôlés */
  const [typeFilter, setTypeFilter] = useState("");
  const [substanceFilter, setSubstanceFilter] = useState("");
  const [titulaireFilter, setTitulaireFilter] = useState("");

  const fetchExports = () => {
    api
      .get("exports/list/")
      .then((res) => setExports(res.data))
      .catch(() => setError("Erreur lors du chargement des données."));
  };

  useEffect(() => {
    fetchExports();
  }, []);

  /* 🧹  Réinitialiser */
  const resetFilters = () => {
    setTypeFilter("");
    setSubstanceFilter("");
    setTitulaireFilter("");
  };

  /* 🪄  Filtrage mémoïsé */
  const filteredExports = useMemo(() => {
    return exports.filter((exp) => {
      const typeOk = typeFilter
        ? (exp.type_lp || "").toLowerCase().includes(typeFilter.toLowerCase())
        : true;
      const substanceOk = substanceFilter
        ? (exp.nom_substance || "").toLowerCase().includes(substanceFilter.toLowerCase())
        : true;
      const titulaireOk = titulaireFilter
        ? (exp.titulaire_lp || "").toLowerCase().includes(titulaireFilter.toLowerCase())
        : true;
      return typeOk && substanceOk && titulaireOk;
    });
  }, [exports, typeFilter, substanceFilter, titulaireFilter]);

  const columns = [
    { key: "type_lp", label: "Type LP" },
    { key: "numero_lp", label: "Numéro LP" },
    { key: "titulaire_lp", label: "Titulaire" },
    { key: "nom_substance", label: "Substance" },
    { key: "quantite", label: "Quantité" },
    { key: "unite", label: "Unité" },
  ];

  return (
    <div className="p-4 space-y-6">
      {/* Header + bouton */}
     

      {showForm && <ExportForm onSuccess={fetchExports} />}

      {/* 🔎 Filtres */}
      <div className="flex flex-col md:flex-row md:items-end gap-4">
        <div className="flex flex-col">
          <label htmlFor="typeFilter" className="text-sm font-medium text-gray-700">
            Type LP
          </label>
          <input
            id="typeFilter"
            type="text"
            placeholder="LP... "
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="border rounded p-2"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="substanceFilter" className="text-sm font-medium text-gray-700">
            Substance
          </label>
          <input
            id="substanceFilter"
            type="text"
            placeholder="Or, Nickel..."
            value={substanceFilter}
            onChange={(e) => setSubstanceFilter(e.target.value)}
            className="border rounded p-2"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="titulaireFilter" className="text-sm font-medium text-gray-700">
            Titulaire
          </label>
          <input
            id="titulaireFilter"
            type="text"
            placeholder="Entreprise X"
            value={titulaireFilter}
            onChange={(e) => setTitulaireFilter(e.target.value)}
            className="border rounded p-2"
          />
        </div>

        <button
          onClick={resetFilters}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium px-4 py-2 rounded"
        >
          Réinitialiser
        </button>
      </div>

      {error && <p className="text-red-500">{error}</p>}

      {filteredExports.length === 0 ? (
        <p>Aucune donnée disponible.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-3 py-2 border-b text-left">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredExports.map((exp) => (
                <tr key={exp.id_lp} className="hover:bg-gray-50">
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 py-2 border-b">
                      {exp[col.key] !== null && exp[col.key] !== undefined ? exp[col.key] : ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
