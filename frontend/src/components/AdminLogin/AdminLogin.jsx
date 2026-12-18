
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Champ from "../Champ/Champ";
import { api } from "../../api";

function AdminLogin({ setUser }) {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);

  const navigate = useNavigate();

  function changer(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function envoyer(e) {
    e.preventDefault();

    setMessage("");

    if (!form.email.trim() || !form.password) {
      setMessage("Veuillez remplir tous les champs.");
      return;
    }

    try {
      setChargement(true);

      const utilisateur = await api("/auth/login", "POST", {
        email: form.email.trim().toLowerCase(),
        password: form.password
      });

      if (utilisateur.role !== "ADMIN") {
        setMessage("Ce compte n'est pas un compte administrateur.");
        return;
      }

      setUser(utilisateur);
      navigate("/admin");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="page page-etroite">
      <div className="carte">
        <h1 className="titre-page">Administration</h1>

        <p className="sous-titre-page">
          Connectez-vous pour accéder à l'espace administrateur.
        </p>

        <form className="formulaire" onSubmit={envoyer}>
          <Champ
            label="Email administrateur"
            name="email"
            valeur={form.email}
            onChange={changer}
          />

          <Champ
            label="Mot de passe"
            name="password"
            type="password"
            valeur={form.password}
            onChange={changer}
          />

          {message && (
            <p className="erreur">{message}</p>
          )}

          <button
            type="submit"
            className="btn"
            disabled={chargement}
          >
            {chargement ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;
