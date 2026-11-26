import { Link } from "react-router-dom";
import styles from "./Candidature.module.css";
import { statuts } from "../Data/Listes";

function Candidature({ candidature, onChangerStatut }) {
  const developpeur = candidature.developer;

  function decider(statut) {
    const action = statut === "ACCEPTEE" ? "accepter" : "refuser";
    if (window.confirm("Voulez-vous vraiment " + action + " la candidature de " + developpeur.fullName + " ?")) {
      onChangerStatut(candidature, statut);
    }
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
          <button className="btn btn-petit btn-vert" onClick={() => decider("ACCEPTEE")}>Accepter</button>
          <button className="btn btn-petit btn-danger" onClick={() => decider("REFUSEE")}>Refuser</button>
        </div>
      </div>

      <details className={styles.lettre}>
        <summary>Lire la lettre de motivation</summary>
        <p>{candidature.coverLetter || "Aucune lettre de motivation."}</p>
      </details>
    </div>
  );
}

export default Candidature;
