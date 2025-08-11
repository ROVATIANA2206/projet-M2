import { useEffect, useState } from "react";
import useAxiosWithAuth from "../hooks/useAxiosWithAuth";

export default function DirectionList() {
  const api = useAxiosWithAuth();
  const [directions, setDirections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDirections = () => {
    setLoading(true);
    api.get("/ov/directions/")
      .then(res => {
        setDirections(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Erreur directions:", err);
        setError("Impossible de charger les directions.");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDirections();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">🏢 Liste des Directions</h2>

      {loading && <p>Chargement…</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && directions.length === 0 && <p>Aucune direction enregistrée.</p>}

      {!loading && !error && directions.length > 0 && (
        <div className="overflow-x-auto border rounded-md">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3 border-b">Nom</th>
                <th className="p-3 border-b">Sigle</th>
                <th className="p-3 border-b">Type</th>
                <th className="p-3 border-b">Mission</th>
              </tr>
            </thead>
            <tbody>
              {directions.map((dir) => (
                <tr key={dir.id_direction} className="border-b hover:bg-gray-50">
                  <td className="p-3">{dir.nom_direction}</td>
                  <td className="p-3">{dir.sigle_direction}</td>
                  <td className="p-3">{dir.type_direction}</td>
                  <td className="p-3">{dir.mission}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
