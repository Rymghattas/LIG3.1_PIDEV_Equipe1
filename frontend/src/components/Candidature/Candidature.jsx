import { Link } from "react-router-dom";
import styles from "./Candidature.module.css";
import { statuts } from "../Data/Listes";
import { API_URL } from "../../api";

function Candidature({ candidature, onChangerStatut }) {
  const developpeur = candidature.developer;

  function decider(statut) {
    onChangerStatut(candidature, statut);
  }

  return (
    <div className={styles.candidature}>
      <div className={styles.haut}>
        <div>
          <Link to={"/developpeurs/" + developpeur.idDeveloper} className="lien">
            {developpeur.fullName}
          </Link>
          <small>
            {developpeur.email} · {candidature.offer.title} ·{" "}
            {new Date(candidature.applicationDate).toLocaleDateString("fr-FR")}
          </small>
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

      <div className={styles.bas}>
        {candidature.hasCoverLetterPdf ? (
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
