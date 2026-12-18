
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api";
import Champ from "../Champ/Champ";

function Login({ setUser }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [erreurs, setErreurs] = useState({});
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  function changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function envoyer(e) {
    e.preventDefault();

    const nouvellesErreurs = {};

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      nouvellesErreurs.email = "Saisissez une adresse e-mail valide.";
    }

    if (form.password === "") {
      nouvellesErreurs.password = "Le mot de passe est obligatoire.";
    }

    setErreurs(nouvellesErreurs);
    setMessage("");

    if (Object.keys(nouvellesErreurs).length > 0) return;

    try {
      const resultat = await api("/auth/login", "POST", {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      // Cas 1 : Administrateur
      if (resultat.role === "ADMIN") {
        setUser({ ...resultat, role: "ADMIN" });
        navigate("/admin");
        return;
      }

      // Cas 2 : Organisation
      if (resultat.idOrganization) {
        setUser({ ...resultat, role: "ORGANISATION" });
        navigate("/organisations/" + resultat.idOrganization);
        return;
      }

      // Cas 3 : Développeur
      if (resultat.idDeveloper) {
        setUser({ ...resultat, role: "DEVELOPPEUR" });
        navigate("/developpeurs/" + resultat.idDeveloper);
        return;
      }

      setMessage("Impossible de déterminer le type de compte.");

    } catch (erreur) {
      setMessage(erreur.message);
    }
  }

  return (
    <div className="page page-etroite">
      <div className="carte">
        <h1 className="titre-page">Connectez-vous</h1>
        <p className="sous-titre-page">
          Retrouvez votre espace DevOnDeck.
        </p>

        <form className="formulaire" onSubmit={envoyer} noValidate>
          <Champ
            label="Email"
            name="email"
            valeur={form.email}
            onChange={changer}
            erreur={erreurs.email}
          />

          <Champ
            label="Mot de passe"
            name="password"
            type="password"
            valeur={form.password}
            onChange={changer}
            erreur={erreurs.password}
          />

          {message && <p className="erreur">{message}</p>}

          <button type="submit" className="btn">
            Se connecter
          </button>
        </form>

        <p
          className="sous-titre-page"
          style={{ marginTop: 20, marginBottom: 0 }}
        >
          Pas encore de compte ?{" "}
          <Link to="/register" className="lien">
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
