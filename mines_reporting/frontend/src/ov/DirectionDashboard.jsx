// components/OrdreVersementDashboard.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

export default function OrdreVersementDashboard() {
  const token = localStorage.getItem("token");
  const [ov, setOv] = useState([]);
  const [revenus, setRevenus] = useState([]);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };

    axios.get("http://localhost:8000/api/ov/ordre_versement/", { headers })
         .then(res => setOv(res.data));

    axios.get("http://localhost:8000/api/ov/revenus_par_commune/", { headers })
         .then(res => setRevenus(res.data));
  }, [token]);

  return (
    <div className="space-y-10 p-4">
      {/* Tableau OV */}
      <div className="overflow-x-auto">
        <h2 className="text-xl font-bold mb-3">Ordres de Versement</h2>
        <table className="min-w-full text-sm border">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2">N° OV</th>
              <th className="p-2">Redevable</th>
              <th className="p-2">Quantité</th>
              <th className="p-2">Revenu</th>
              <th className="p-2">Commune</th>
              <th className="p-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {ov.map(item => (
              <tr key={item.id_ov} className="border-t hover:bg-gray-50">
                <td className="p-2">{item.num_ov}</td>
                <td className="p-2">{item.nom_redevable}</td>
                <td className="p-2">{item.quantite}</td>
                <td className="p-2">{item.revenu}</td>
                <td className="p-2">{item.lieu_emission}</td>
                <td className="p-2">{item.date_emission}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bar‑chart revenus par commune */}
      <div className="bg-white p-4 shadow rounded">
        <h3 className="font-semibold mb-4">Revenus par commune</h3>
        <div style={{ width: "100%", height: 350 }}>
          <ResponsiveContainer>
            <BarChart data={revenus} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="lieu_emission" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total_revenu" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
