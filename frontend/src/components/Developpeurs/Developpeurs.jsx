import { useEffect, useState } from "react";
import { api } from "../../api";
import Developpeur from "../Developpeur/Developpeur";
import styles from "./Developpeurs.module.css";

function Developpeurs() {
  const [developpeurs, setDeveloppeurs] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api("/developers")
      .then((donnees) => setDeveloppeurs(donnees))
      .catch((e) => setErreur(e.message));
  }, []);

  // Recherche par nom, compétence ou framework
  const resultats = developpeurs.filter((d) => {
    const texte = (d.fullName + " " + (d.technologies || []).join(" ") + " " + (d.frameworks || "")).toLowerCase();
    return texte.includes(recherche.toLowerCase());
  });

  return (
    <div className={`page ${styles.page}`}>
      <h1 className="titre-page">
        Découvrez les <span>développeurs</span>
      </h1>
      <p className="sous-titre-page">Explorez les profils, les compétences et les parcours de la communauté.</p>

      <div className="filtres">
        <input
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher par nom, compétence ou technologie..."
        />
      </div>

      {erreur && <p className="vide erreur">{erreur}</p>}

      <div className={styles.grille}>
        {resultats.map((d) => (
          <Developpeur key={d.idDeveloper} developpeur={d} />
        ))}
      </div>

      {!erreur && resultats.length === 0 && (
        <p className="vide">Aucun profil ne correspond à votre recherche.</p>
      )}
    </div>
  );
}

export default Developpeurs;
