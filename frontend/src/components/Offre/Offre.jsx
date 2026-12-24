import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./Offre.module.css";
import briefcase from "../../assets/icons/briefcase.svg";
import pin from "../../assets/icons/pin.svg";
import MatchingBadge from "../Matching/MatchingBadge";
import MatchingDetails from "../Matching/MatchingDetails";
import Avatar from "../PhotoProfil/Avatar";

function Offre({
  offre,
  matching,
  chargementMatching,
  estFavori: estFavoriExterne,
  onBasculerFavori,
}) {
  const [favoriLocal, setFavoriLocal] = useState(false);
  const estFavori =
    typeof estFavoriExterne === "boolean" ? estFavoriExterne : favoriLocal;

  function basculerFavori() {
    if (typeof estFavoriExterne === "boolean") {
      onBasculerFavori?.(offre.idOffer);
      return;
    }

    setFavoriLocal((actuel) => !actuel);
  }

  return (
    <article className={styles.card + (offre.urgent ? " carte-urgente" : "")}>
      <div className={styles.haut}>
        <div>
          {offre.urgent && (
            <div className={styles.badgeLigne}>
              <span className="badge-urgent">Urgent</span>
            </div>
          )}
          <Link to={"/offres/" + offre.idOffer} className={styles.titre}>
            {offre.title}
          </Link>
          <span className={styles.organisation}>
            {offre.organization && (
              <span style={{ display: "inline-block", width: 32, height: 32, marginRight: 8, verticalAlign: "middle", borderRadius: 8 }}>
                <Avatar type="organizations" id={offre.organization.idOrganization}>🏢</Avatar>
              </span>
            )}
            {offre.organization?.name}
          </span>
        </div>

        <button
          type="button"
          className={estFavori ? styles.favoriActif : styles.favori}
          onClick={basculerFavori}
          aria-label={estFavori ? "Retirer des favoris" : "Ajouter aux favoris"}
          aria-pressed={estFavori}
        >
          ♥
        </button>
      </div>

      <div className={styles.infos}>
        <span>
          <img src={pin} alt="" /> {offre.city || "Non précisée"}
        </span>
        <span>
          <img src={briefcase} alt="" /> {offre.contractType || "Non précisé"}
        </span>
      </div>

      <p className={styles.description}>{offre.description}</p>

      <div className="tags">
        {(offre.skills || []).map((competence) => (
          <span className="tag" key={competence}>{competence}</span>
        ))}
      </div>

      {chargementMatching ? (
        <MatchingBadge result={null} />
      ) : matching ? (
        <>
          <MatchingBadge result={matching} />
          <details className={styles.matchingDetails}>
            <summary>Voir le matching</summary>
            <MatchingDetails result={matching} />
          </details>
        </>
      ) : null}

      <div className={styles.bas}>
        <small>
          {offre.publicationDate && new Date(offre.publicationDate).toLocaleDateString("fr-FR")}
        </small>
        <Link to={"/offres/" + offre.idOffer} className="btn btn-petit">
          Voir l'offre
        </Link>
      </div>
    </article>
  );
}

export default Offre;
