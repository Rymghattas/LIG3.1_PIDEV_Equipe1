import { Link } from "react-router-dom";
import styles from "./Candidature.module.css";
import { statuts } from "../Data/Listes";
import { API_URL } from "../../api";

function Candidature({ candidature, onChangerStatut }) {
  const developpeur = candidature.developer;

  // Nom, email et lettre de motivation : visibles seulement après acceptation
  const acceptee = candidature.status === "ACCEPTEE";
  const nom =
    (acceptee && developpeur.fullName) || "Candidat n°" + candidature.idApplication;

  // Compétences : langages + frameworks
  const competences = [
    ...(developpeur.technologies || []),
    ...(developpeur.frameworks
      ? developpeur.frameworks.split(",").map((s) => s.trim()).filter(Boolean)
      : []),
  ];

  const niveauEtudes = developpeur.niveauEtudes || developpeur.education;

  // Expériences : accepte un texte ou une liste
  const experiences = [developpeur.experiences ?? developpeur.experience]
    .flat()
    .filter(Boolean)
    .map((e) =>
      typeof e === "object"
        ? [e.poste || e.title, e.entreprise || e.company, e.duree || e.duration, e.description]
            .filter(Boolean)
            .join(" · ")
        : String(e)
    )
    .filter(Boolean);

  function decider(statut) {
    onChangerStatut(candidature, statut);
  }

  return (
    <div className={styles.candidature}>
      <div className={styles.haut}>
        <div>
          {acceptee && developpeur.idDeveloper ? (
            <Link to={"/developpeurs/" + developpeur.idDeveloper} className="lien">
              {nom}
            </Link>
          ) : (
            <strong>{nom}</strong>
          )}

          <small>
            {acceptee && developpeur.email && <>{developpeur.email} · </>}
            {candidature.offer.title} ·{" "}
            {new Date(candidature.applicationDate).toLocaleDateString("fr-FR")}
          </small>

          {!acceptee && (
            <small style={{ color: "#5b21b6" }}>
              Le nom, l'email et la lettre de motivation seront visibles après l'acceptation.
            </small>
          )}
        </div>

        <span className={"statut " + candidature.status}>
          {statuts[candidature.status] || candidature.status}
        </span>

        <div className={styles.actions}>
          <div className={styles.actionButtons}>
            <button className="btn btn-petit btn-vert" onClick={() => decider("ACCEPTEE")}>Accepter</button>
            <button className="btn btn-petit btn-danger" onClick={() => decider("REFUSEE")}>Refuser</button>
          </div>
        </div>
      </div>

      {/* Profil professionnel : toujours visible */}
      <div style={{ margin: "10px 0", fontSize: "14px", color: "#555", lineHeight: 1.6 }}>
        <div>
          <strong>Compétences :</strong>{" "}
          {competences.length > 0 ? competences.join(", ") : "Non renseignées"}
        </div>
        <div>
          <strong>Niveau d'études :</strong> {niveauEtudes || "Non renseigné"}
        </div>
        <div>
          <strong>Expériences :</strong>{" "}
          {experiences.length === 0 && "Non renseignées"}
          {experiences.length > 0 && (
            <ul style={{ margin: "4px 0", paddingLeft: 20 }}>
              {experiences.map((experience, i) => (
                <li key={i}>{experience}</li>
              ))}
            </ul>
          )}
        </div>
        {developpeur.bio && (
          <div>
            <strong>Bio :</strong> {developpeur.bio}
          </div>
        )}
      </div>

      <div className={styles.bas}>
        {!acceptee ? (
          <p className={styles.lettreIndisponible}>
            Lettre de motivation disponible après acceptation.
          </p>
        ) : candidature.hasCoverLetterPdf ? (
          <a
            className="btn btn-petit btn-secondaire"
            href={`${API_URL}/applications/${candidature.idApplication}/cover-letter`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Consulter la lettre de motivation
          </a>
        ) : candidature.coverLetter ? (
          <details className={styles.lettre}>
            <summary>Lire la lettre de motivation</summary>
            <p>{candidature.coverLetter}</p>
          </details>
        ) : (
          <p className={styles.lettreIndisponible}>Aucune lettre de motivation.</p>
        )}
        <div
          className={`${styles.compatibilite} ${
            candidature.compatibilityScore == null ? styles.compatibiliteIndisponible : ""
          }`}
        >
          <span>Compatibilité selon compétences</span>
          <strong>
            {candidature.compatibilityScore == null
              ? "Non disponible"
              : `${candidature.compatibilityScore} %`}
          </strong>
        </div>
      </div>
    </div>
  );
}

export default Candidature;