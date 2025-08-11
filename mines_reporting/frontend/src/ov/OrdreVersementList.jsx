import { useEffect, useState, useMemo } from "react";
import useAxiosWithAuth from "../hooks/useAxiosWithAuth";

export default function OrdreVersementList() {
  const api = useAxiosWithAuth();
  const [ov, setOv] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dateFilter, setDateFilter] = useState("");
  const [lieuFilter, setLieuFilter] = useState("");

  const fetchOV = () => {
    setLoading(true);
    api.get("/ov/ordre_versement/")
      .then((res) => {
        setOv(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erreur OV :", err);
        setError("Impossible de charger les ordres de versement.");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOV();
  }, []);

  const resetFilters = () => {
    setDateFilter("");
    setLieuFilter("");
  };

  const filteredOv = useMemo(() => {
    return ov.filter((item) => {
      const dateOk = dateFilter ? item.date_emission === dateFilter : true;
      const lieuOk = lieuFilter
        ? (item.lieu_emission || "").toLowerCase().includes(lieuFilter.toLowerCase())
        : true;
      return dateOk && lieuOk;
    });
  }, [ov, dateFilter, lieuFilter]);

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">📄 Ordres de Versement</h2>

      {/* 🔎 Filtres */}
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col">
          <label htmlFor="dateFilter" className="text-sm font-medium text-gray-700">Date émission</label>
          <input
            id="dateFilter"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="border rounded p-2"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="lieuFilter" className="text-sm font-medium text-gray-700">Lieu émission</label>
          <input
            id="lieuFilter"
            type="text"
            placeholder="Antananarivo, Toliara..."
            value={lieuFilter}
            onChange={(e) => setLieuFilter(e.target.value)}
            className="border rounded p-2"
          />
        </div>

        <button
          onClick={resetFilters}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium px-4 py-2 h-fit rounded self-end"
        >
          Réinitialiser
        </button>
      </div>

      {/* 💬 Affichage conditionnel */}
      {loading && <p>Chargement…</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && filteredOv.length === 0 && <p>Aucun enregistrement trouvé.</p>}

      {!loading && !error && filteredOv.length > 0 && (
        <div className="overflow-x-auto rounded border">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3 border-b">N° OV</th>
                <th className="p-3 border-b">Date émission</th>
                <th className="p-3 border-b">Lieu émission</th>
                <th className="p-3 border-b">Direction</th>
                <th className="p-3 border-b">Catégorie société</th>
              </tr>
            </thead>
            <tbody>
              {filteredOv.map((item) => (
                <tr key={item.id_ov} className="hover:bg-gray-50 border-b">
                  <td className="p-3">{item.num_ov}</td>
                  <td className="p-3">{item.date_emission}</td>
                  <td className="p-3">{item.lieu_emission}</td>
                  <td className="p-3">{item.id_direction}</td>
                  <td className="p-3">{item.categorie_societe}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
