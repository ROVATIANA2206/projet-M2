import { useState } from "react";

export default function ExportForm({ onSuccess }) {
  const [form, setForm] = useState({
    produit: "",
    quantite: "",
    unite: "kg",
    valeur: "",
    devise: "USD",
    destination: "",
    societe: "",
    date_export: "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await fetch("http://localhost:8000/api/exports/create/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json();
        setMessage(err.error || "Erreur lors de l'enregistrement.");
        return;
      }

      setMessage("Exportation enregistrée avec succès !");
      setForm({
        produit: "", quantite: "", unite: "kg",
        valeur: "", devise: "USD", destination: "", societe: "", date_export: ""
      });

      if (onSuccess) onSuccess();  // pour redirection
    } catch {
      setMessage("Erreur de connexion au serveur.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-4 rounded shadow">
      {message && <p className="text-sm text-red-500">{message}</p>}
      {["produit", "quantite", "valeur", "destination", "societe", "date_export"].map((field) => (
        <input
          key={field}
          name={field}
          type={field === "date_export" ? "date" : "text"}
          placeholder={field}
          value={form[field]}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />
      ))}
      <select name="unite" value={form.unite} onChange={handleChange} className="w-full border p-2 rounded">
        <option value="kg">Kilogrammes</option>
        <option value="t">Tonnes</option>
      </select>
      <select name="devise" value={form.devise} onChange={handleChange} className="w-full border p-2 rounded">
        <option value="USD">USD</option>
        <option value="EUR">EUR</option>
      </select>
      <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
        Enregistrer
      </button>
    </form>
  );
}
