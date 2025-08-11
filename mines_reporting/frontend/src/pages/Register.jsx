import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import FullScreenCenterLayout from "../components/FullScreenCenterLayout";

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    contact: "",
    role: "agent",
  });

  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");
  const navigate  = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      const res = await fetch("http://localhost:8000/api/accounts/register/", {
        method : "POST",
        headers: { "Content-Type": "application/json" },
        body   : JSON.stringify({
          username  : form.username,
          email     : form.email,
          password  : form.password,
          password2 : form.confirmPassword,   // ✅ important
          contact   : form.contact,
          role      : form.role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        // DRF renvoie un dict d’erreurs : {champ: ["msg1", "msg2"], ...}
        const messages = Object.values(data).flat().join(" ");
        setError(messages || "Erreur lors de l'inscription.");
        return;
      }

      // Succès : compte en attente
      setSuccess("Compte créé ! Un administrateur doit le valider avant connexion.");
      // (facultatif) vide le formulaire
      setForm({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        contact: "",
        role: "agent",
      });

      // Rediriger après quelques secondes ?
      setTimeout(() => navigate("/"), 3500);
    } catch {
      setError("Erreur de connexion au serveur.");
    }
  };

  return (
    <FullScreenCenterLayout>
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-sm space-y-4"
      >
        <h2 className="text-2xl font-bold text-center text-blue-600">Inscription</h2>

        {error   && <p className="text-red-500 text-sm">{error}</p>}
        {success && <p className="text-green-600 text-sm">{success}</p>}

        <input
          type="text"
          name="username"
          placeholder="Nom d'utilisateur"
          value={form.username}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded-lg focus:outline-none"
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded-lg focus:outline-none"
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Mot de passe"
          value={form.password}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded-lg focus:outline-none"
          required
        />
        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirmer le mot de passe"
          value={form.confirmPassword}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded-lg focus:outline-none"
          required
        />
        <input
          type="text"
          name="contact"
          placeholder="Contact (facultatif)"
          value={form.contact}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded-lg focus:outline-none"
        />
        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded-lg focus:outline-none"
        >
          <option value="agent">Agent</option>
          <option value="analyste">Analyste</option>
        </select>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
        >
          S'inscrire
        </button>

        <p className="text-sm text-center">
          Déjà inscrit ?{" "}
          <Link to="/" className="text-blue-600 hover:underline">
            Se connecter
          </Link>
        </p>
      </form>
    </FullScreenCenterLayout>
  );
}
