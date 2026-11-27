import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Champ from "../Champ/Champ";

// ATTENTION : le backend n'a pas de compte administrateur.
// Ces identifiants sont vérifiés dans le front seulement (démonstration).
const ADMIN_EMAIL = "admin@devondeck.com";
const ADMIN_PASSWORD = "Admin@123";

function AdminLogin({ setUser }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  function changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function envoyer(e) {
    e.preventDefault();

    if (form.email.trim().toLowerCase() === ADMIN_EMAIL && form.password === ADMIN_PASSWORD) {
      setUser({ role: "ADMIN", email: ADMIN_EMAIL });
      navigate("/admin");
    } else {
      setMessage("Email ou mot de passe incorrect.");
    }
  }

  return (
    <div className="page page-etroite">
      <div className="carte">
        <h1 className="titre-page">Administration</h1>
        <p className="sous-titre-page">Connectez-vous pour accéder à l'espace administrateur.</p>

        <form className="formulaire" onSubmit={envoyer}>
          <Champ label="Email administrateur" name="email" valeur={form.email} onChange={changer} />
          <Champ label="Mot de passe" name="password" type="password" valeur={form.password} onChange={changer} />

          {message && <p className="erreur">{message}</p>}

          <button type="submit" className="btn">Se connecter</button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;
