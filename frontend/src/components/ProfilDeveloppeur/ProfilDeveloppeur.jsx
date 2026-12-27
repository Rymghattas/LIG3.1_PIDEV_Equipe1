
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, API_URL } from "../../api";
import styles from "./ProfilDeveloppeur.module.css";
import Avatar from "../PhotoProfil/Avatar";


import EvaluationForm from "../Evaluation/EvaluationForm";
import EvaluationList from "../Evaluation/EvaluationList";

function ProfilDeveloppeur({ user }) {
  const { id } = useParams();

  const [dev, setDev] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api("/developers/" + id)
      .then((donnees) => setDev(donnees))
      .catch((e) => setErreur(e.message));
  }, [id]);

  /*nethakou mrl maaloumet wslou ou nn*/
  if (!dev)/*mezelt nulll*/ {
    return (
      <p className="page vide">
        {erreur || "Chargement du profil..."}
      </p>
    );
  }

  const initiales = dev.fullName
    .split(" ")
    .map((mot) => mot[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Les coordonnées sont visibles par le développeur lui-même et les organisations
  const coordonneesVisibles =
    user &&
    (user.idDeveloper === dev.idDeveloper ||
      user.role === "ORGANISATION");

  const frameworks = (dev.frameworks || "")
    .split(",")
    .map((f) => f.trim())
    .filter((f) => f !== "");

  // L'utilisateur ne peut pas évaluer son propre profil
  const peutEvaluer =
    user &&
    user.idDeveloper !== dev.idDeveloper &&
    user.role !== "ADMIN";

  return (
    <div className={`page ${styles.profilPage}`}>

      <Link to="/developpeurs" className="retour">
        ← Retour aux développeurs
      </Link>

      <div className={"carte " + styles.entete}>
        <div className={styles.avatar}>
          <Avatar key={dev.idDeveloper} type="developers" id={dev.idDeveloper}>
            {<div className={styles.avatar}>
            <Avatar key={dev.idDeveloper} type="developers" id={dev.idDeveloper}>{initiales}</Avatar>
            </div>}
          </Avatar>
          </div>

        <div>
          <h1>{dev.fullName}</h1>
          <p className={styles.niveau}>
            {dev.niveauEtudes || "Niveau d'études non renseigné"}
          </p>
        </div>
      </div>

      <div className={styles.profileLayout}>
        <main className={styles.profileDetails}>
          {coordonneesVisibles && (
            <div className="carte">
              <h2>Informations personnelles</h2>

              <p className={styles.info}>📧 {dev.email}</p>
              <p className={styles.info}>📞 {dev.phone}</p>

              {dev.birthDate && (
                <p className={styles.info}>
                  🎂 {new Date(dev.birthDate).toLocaleDateString("fr-FR")}
                </p>
              )}
            </div>
          )}

          <div className="carte">
            <h2>Présentation</h2>
            <p className={styles.texte}>
              {dev.bio || "Aucune présentation renseignée."}
            </p>
          </div>

          <div className="carte">
            <h2>Expériences</h2>
            <p className={styles.texte}>
              {dev.experience || "Aucune expérience renseignée."}
            </p>
          </div>

          <div className="carte">
            <h2>Compétences</h2>

            <h3 className={styles.sousTitre}>Langages</h3>

            <div className="tags">
              {(dev.technologies || []).map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </div>

            <h3 className={styles.sousTitre}>Frameworks</h3>

            <div className="tags">
              {frameworks.map((f) => (
                <span className="tag" key={f}>
                  {f}
                </span>
              ))}

              {frameworks.length === 0 && (
                <span className={styles.texte}>
                  Aucun framework renseigné.
                </span>
              )}
            </div>
          </div>

          <div className="carte">
            <h2>CV et liens</h2>

            <div className={styles.liens}>
              {dev.cv ? (
                <a
                  className="btn btn-petit"
                  href={
                    API_URL +
                    "/developers/" +
                    dev.idDeveloper +
                    "/cv"
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  📄 Télécharger le CV
                </a>
              ) : (
                <span className={styles.texte}>
                  Aucun CV ajouté.
                </span>
              )}

              {dev.linkedin && (
                <a
                  className="btn btn-petit btn-secondaire"
                  href={dev.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn
                </a>
              )}

              {dev.github && (
                <a
                  className="btn btn-petit btn-secondaire"
                  href={dev.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                </a>
              )}
            </div>
          </div>

          {/* Modification du profil par son propriétaire */}
          {user && user.idDeveloper === dev.idDeveloper && (
            <Link
              to="/modifier-developer"
              className={`btn btn-petit ${styles.editProfileButton}`}
            >
              Modifier mon profil
            </Link>
          )}

          {/* Formulaire d'évaluation */}
          {peutEvaluer && (
            <div className={`carte ${styles.formCarte}`}>
              <EvaluationForm developerId={dev.idDeveloper} />
            </div>
          )}
        </main>

        {/* Liste des évaluations approuvées */}
        <aside className="carte">
          <EvaluationList developerId={dev.idDeveloper} user={user} />
        </aside>
      </div>

    </div>
  );
}

export default ProfilDeveloppeur;
