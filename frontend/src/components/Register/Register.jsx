import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./Register.module.css";
import FormDeveloppeur from "../FormDeveloppeur/FormDeveloppeur";
import FormOrganisation from "../FormOrganisation/FormOrganisation";

function Register({ setUser }) {
  // "DEVELOPPEUR" ou "ORGANISATION"
  const [type, setType] = useState("DEVELOPPEUR");

  return (
    <div className={`page page-etroite ${styles.registerPage}`}>
      <div className="carte">
        <h1 className="titre-page">Créez votre compte</h1>
        <p className="sous-titre-page">Choisissez votre espace pour commencer.</p>

        <div className={styles.choix}>
          <button
            type="button"
            className={type === "DEVELOPPEUR" ? styles.selectionne : ""}
            onClick={() => setType("DEVELOPPEUR")}
          >
             Développeur
          </button>
          <button
            type="button"
            className={type === "ORGANISATION" ? styles.selectionne : ""}
            onClick={() => setType("ORGANISATION")}
          >
            Organisation
          </button>
        </div>

        {type === "DEVELOPPEUR" ? (
          <FormDeveloppeur setUser={setUser} />
        ) : (
          <FormOrganisation setUser={setUser} />
        )}

        <p className="sous-titre-page" style={{ marginTop: 20, marginBottom: 0 }}>
          Déjà inscrit ? <Link to="/login" className="lien">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
