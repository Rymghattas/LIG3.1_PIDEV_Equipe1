import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api";
import styles from "./ProfilOrganisation.module.css";
import Avatar from "../PhotoProfil/Avatar";


function ProfilOrganisation({ user }) {
  const { id } = useParams();
  const [organisation, setOrganisation] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api("/organizations/" + id)
      .then((donnees) => setOrganisation(donnees))
      .catch((e) => setErreur(e.message));
  }, [id]);

  if (!organisation) {
    return <p className="page vide">{erreur || "Chargement du profil..."}</p>;
  }

  // Seule l'organisation connectée peut modifier son propre profil
  const estMonProfil = user?.role === "ORGANISATION" && user.idOrganization === organisation.idOrganization;

  return (
    <div className="page page-etroite">
      <div className={"carte " + styles.entete}>
        <div className={styles.avatar}><div className={styles.avatar}>
            <Avatar key={organisation.idOrganization} type="organizations" id={organisation.idOrganization}>🏢</Avatar>
          </div>
          </div>
        <div>
          <h1>{organisation.name}</h1>
          <p className={styles.secteur}>{organisation.sector}</p>
        </div>
      </div>

      <div className="carte" style={{ marginTop: 20 }}>
        <h2>Présentation</h2>
        <p className={styles.texte}>{organisation.description}</p>
      </div>

      <div className="carte" style={{ marginTop: 20 }}>
        <h2>Informations générales</h2>
        <p className={styles.info}>📧 {organisation.email}</p>
        <p className={styles.info}>📞 {organisation.phone}</p>
        <p className={styles.info}>
          📍 {[organisation.address, organisation.city, organisation.country].filter(Boolean).join(", ")}
        </p>
        <p className={styles.info}>👥 {organisation.organizationSize || "Taille non renseignée"}</p>
        {organisation.website && (
          <p className={styles.info}>
            🌐 <a className="lien" href={organisation.website} target="_blank" rel="noreferrer">{organisation.website}</a>
          </p>
        )}
      </div>

      {estMonProfil && (
        <Link to="/modifier-organisation" className="btn" style={{ marginTop: 20 }}>
          Modifier mon profil
        </Link>
      )}
    </div>
  );
}

export default ProfilOrganisation;
