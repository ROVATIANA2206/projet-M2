import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const bgImages = [
  "/bg/gem1.jpg",
  "/bg/gem2.jpg",
  "/bg/gem3.jpg",
  "/bg/gem4.jpg",
  "/bg/gem5.jpg",
];

export default function LoginRegister() {
  const [isRightPanelActive, setIsRightPanelActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [background, setBackground] = useState(bgImages[0]);
  const navigate = useNavigate();

  useEffect(() => {
    const randomBg = bgImages[Math.floor(Math.random() * bgImages.length)];
    setBackground(randomBg);
  }, []);

  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");

  const [registerForm, setRegisterForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    contact: "",
    role: "agent",
  });
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");

  const handleLoginChange = (e) =>
    setLoginForm({ ...loginForm, [e.target.name]: e.target.value });

  const handleRegisterChange = (e) =>
    setRegisterForm({ ...registerForm, [e.target.name]: e.target.value });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:8000/api/accounts/token/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        console.error("Réponse non JSON:", text);
        setLoginError("Réponse inattendue du serveur."); 
        setIsLoading(false);
        return;
      }

      if (res.ok) {
        localStorage.setItem("accessToken", data.access);
        localStorage.setItem("refreshToken", data.refresh);
        localStorage.setItem("userRole", data.role);

        if (data.role === "admin") navigate("/admin");
        else if (data.role === "analyste") navigate("/analyst");
        else navigate("/agent");
      } else {
        console.log("Login échoué:", data);
        if (data.detail === "Compte en attente de validation.") {
          setLoginError("Votre compte est en attente de validation par l'administrateur.");
        } else if (data.detail) {
          setLoginError(data.detail);
        } else {
          setLoginError("Identifiants invalides.");
        }
      }
    } catch (err) {
      console.error("Erreur lors du fetch/login:", err);
      setLoginError("Erreur de connexion au serveur.");
    }
    setIsLoading(false);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegisterError("");
    setRegisterSuccess("");
    setIsLoading(true);

    if (registerForm.password !== registerForm.confirmPassword) {
      setRegisterError("Les mots de passe ne correspondent pas.");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("http://localhost:8000/api/accounts/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: registerForm.username,
          email: registerForm.email,
          password: registerForm.password,
          password2: registerForm.confirmPassword,
          contact: registerForm.contact,
          role: registerForm.role,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const messages = Object.values(data).flat().join(" ");
        setRegisterError(messages || "Erreur lors de l'inscription.");
        setIsLoading(false);
        return;
      }

      setRegisterSuccess("Compte créé ! Un administrateur doit le valider avant connexion.");
      setRegisterForm({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        contact: "",
        role: "agent",
      });

      setTimeout(() => {
        setIsRightPanelActive(false);
        setRegisterSuccess("");
      }, 3000);
    } catch (err) {
      console.error("Erreur register:", err);
      setRegisterError("Erreur de connexion au serveur.");
    }
    setIsLoading(false);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      {/* BACKGROUND IMAGE + OVERLAY */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{ backgroundImage: `url(${background})` }}
      >
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>
      </div>

      {/* CONTENU PRINCIPAL */}
      <div className={`relative z-10 bg-white rounded-3xl shadow-2xl overflow-hidden w-full max-w-5xl min-h-[600px] transition-all duration-1000 ease-in-out ${isRightPanelActive ? 'shadow-green-200' : 'shadow-blue-200'}`}>
        {/* Login Form */}
        <div className={`absolute top-0 left-0 w-1/2 h-full transition-all duration-700 ease-in-out z-20 ${isRightPanelActive ? 'translate-x-full opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'}`}>
          <div className="h-full flex flex-col justify-center items-center px-12 py-8">
            <form onSubmit={handleLoginSubmit} className="w-full max-w-sm space-y-4">
              <h1 className="text-4xl font-bold mb-3 text-gray-800 text-center">Connexion</h1>
              {loginError && <div className="text-red-600 text-sm animate-pulse">{loginError}</div>}
              <input type="text" name="username" value={loginForm.username} onChange={handleLoginChange} placeholder="Nom d'utilisateur" className="w-full p-3 border border-gray-200 rounded-xl" required />
              <input type="password" name="password" value={loginForm.password} onChange={handleLoginChange} placeholder="Mot de passe" className="w-full p-3 border border-gray-200 rounded-xl" required />
              <button type="submit" disabled={isLoading} className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition">
                {isLoading ? "Connexion..." : "Se connecter"}
              </button>
            </form>
          </div>
        </div>

        {/* Register Form */}
        <div className={`absolute top-0 left-0 w-1/2 h-full transition-all duration-700 ease-in-out ${isRightPanelActive ? 'translate-x-full opacity-100 z-50 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          <div className="h-full flex flex-col justify-center items-center px-12 py-8">
            <form onSubmit={handleRegisterSubmit} className="w-full max-w-sm space-y-3">
              <h1 className="text-4xl font-bold mb-3 text-gray-800 text-center">Inscription</h1>
              {registerError && <div className="text-red-600 text-sm animate-pulse">{registerError}</div>}
              {registerSuccess && <div className="text-green-600 text-sm animate-pulse">{registerSuccess}</div>}
              <input type="text" name="username" placeholder="Nom d'utilisateur" value={registerForm.username} onChange={handleRegisterChange} className="w-full p-3 border border-gray-200 rounded-xl" required />
              <input type="email" name="email" placeholder="Email" value={registerForm.email} onChange={handleRegisterChange} className="w-full p-3 border border-gray-200 rounded-xl" required />
              <input type="password" name="password" placeholder="Mot de passe" value={registerForm.password} onChange={handleRegisterChange} className="w-full p-3 border border-gray-200 rounded-xl" required />
              <input type="password" name="confirmPassword" placeholder="Confirmer le mot de passe" value={registerForm.confirmPassword} onChange={handleRegisterChange} className="w-full p-3 border border-gray-200 rounded-xl" required />
              <input type="text" name="contact" placeholder="Contact (facultatif)" value={registerForm.contact} onChange={handleRegisterChange} className="w-full p-3 border border-gray-200 rounded-xl" />
              <select name="role" value={registerForm.role} onChange={handleRegisterChange} className="w-full p-3 border border-gray-200 rounded-xl">
                <option value="agent">Agent</option>
                <option value="analyste">Analyste</option>
              </select>
              <button type="submit" disabled={isLoading} className="w-full py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition">
                {isLoading ? "Inscription..." : "S'inscrire"}
              </button>
            </form>
          </div>
        </div>

        {/* Overlay */}
        <div className={`absolute top-0 left-1/2 w-1/2 h-full overflow-hidden transition-all duration-700 ease-in-out z-100 ${isRightPanelActive ? 'transform -translate-x-full' : ''}`}>
          <div className={`relative left-[-100%] h-full w-[200%] transition-all duration-700 ease-in-out ${isRightPanelActive ? 'translate-x-1/2' : 'translate-x-0'}`}>
            <div className={`absolute inset-0 ${isRightPanelActive ? 'bg-gradient-to-br from-green-500 via-green-600 to-emerald-600' : 'bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600'}`}></div>

            {/* Connexion Panel */}
            <div className="absolute top-0 flex flex-col justify-center items-center px-10 text-center h-full w-1/2 text-white">
              <h2 className="text-3xl font-bold mb-4">Content de vous revoir !</h2>
              <p className="mb-6 text-lg">Connectez-vous à votre compte existant</p>
              <button onClick={() => setIsRightPanelActive(false)} className="border-2 border-white text-white py-2 px-6 rounded-full font-semibold hover:bg-white hover:text-blue-600 transition">Se connecter</button>
            </div>

            {/* Inscription Panel */}
            <div className="absolute top-0 right-0 flex flex-col justify-center items-center px-10 text-center h-full w-1/2 text-white">
              <h2 className="text-3xl font-bold mb-4">Nouveau ici ?</h2>
              <p className="mb-6 text-lg">Rejoignez-nous dès maintenant</p>
              <button onClick={() => setIsRightPanelActive(true)} className="border-2 border-white text-white py-2 px-6 rounded-full font-semibold hover:bg-white hover:text-green-600 transition">S'inscrire</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
