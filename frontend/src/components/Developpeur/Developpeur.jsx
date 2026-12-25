import { Link } from "react-router-dom";
import styles from "./Developpeur.module.css";
import Avatar from "../PhotoProfil/Avatar";



function Developpeur({ developpeur }) {
  // Initiales pour l'avatar (ex : "Amira Ben Salem" -> "AB")
  const initiales = developpeur.fullName
    .split(" ")
    .map((mot) => mot[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <article className={styles.card}>
      <div className={styles.avatar}>
        <Avatar type="developers" id={developpeur.idDeveloper}>{initiales}</Avatar>
      </div>

      <div className={styles.infos}>
        <h2>{developpeur.fullName}</h2>
        <p className={styles.niveau}>{developpeur.niveauEtudes || "Niveau non renseigné"}</p>
        <p className={styles.bio}>{developpeur.bio || "Aucune présentation."}</p>

        <div className="tags">
          {(developpeur.technologies || []).map((technologie) => (
            <span className="tag" key={technologie}>{technologie}</span>
          ))}
        </div>

        <Link to={"/developpeurs/" + developpeur.idDeveloper} className="lien">
          Voir le profil →
        </Link>
      </div>
    </article>
  );
}

export default Developpeur;
