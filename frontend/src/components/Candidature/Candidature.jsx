import { Link } from "react-router-dom";
import styles from "./Candidature.module.css";
import { statuts } from "../Data/Listes";
import { API_URL } from "../../api";

function Candidature({ candidature, onChangerStatut }) {
  const developpeur = candidature.developer;

  // Le nom n'est révélé que si la candidature est acceptée
  const acceptee = candidature.status === "ACCEPTEE";
  const nom = developpeur.fullName || "Candidat n°" + candidature.idApplication;

  // Compétences : langages + frameworks
  const competences = [
    ...(developpeur.technologies || []),
    ...(developpeur.frameworks
      ? developpeur.frameworks.split(",").map((s) => s.trim()).filter(Boolean)
      : []),
  ];

  const niveauEtudes = developpeur.niveauEtudes || developpeur.education;

  function decider(statut) {
    onChangerStatut(candidature, statut);
  }

  return (
    <div className={styles.candidature}>
      <div className={styles.haut}>
        <div>
          {acceptee && developpeur.idDeveloper && (
              <img
                src={`${API_URL}/images/developers/${developpeur.idDeveloper}`}
                alt={nom}
                width={60}
                height={60}
                style={{ borderRadius: "50%", objectFit: "cover", display: "block" }}
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            )}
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
            <small style={{ color: "#8a5a00" }}>
              🔒 Le nom sera visible après l'acceptation de la candidature.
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
        {developpeur.bio && (
          <div>
            <strong>Bio :</strong> {developpeur.bio}
          </div>
        )}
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
