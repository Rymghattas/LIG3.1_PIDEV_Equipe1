import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import styles from "./Organisations.module.css";

import Avatar from "../PhotoProfil/Avatar";


function normaliserRecherche(texte) {
  return String(texte ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function Organisations() {
  const [organisations, setOrganisations] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");

  useEffect(() => {
    let active = true;

    api("/organizations")
      .then((donnees) => {
        if (!Array.isArray(donnees)) {
          throw new Error("La liste des organisations reçue est invalide.");
        }
        if (active) setOrganisations(donnees);
      })
      .catch((e) => {
        if (active) setErreur(e.message);
      })
      .finally(() => {
        if (active) setChargement(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const rechercheNormalisee = normaliserRecherche(recherche.trim());
  const resultats = organisations.filter((organisation) =>
    [
      organisation.name,
      organisation.sector,
      organisation.description,
      organisation.address,
      organisation.organizationSize,
      organisation.website,
    ].some((valeur) =>
      normaliserRecherche(valeur).includes(rechercheNormalisee)
    )
  );

  return (
    <main className={`page ${styles.page}`}>
      <h1 className="titre-page">
        Découvrez les <span>organisations</span>
      </h1>
      
      <p className="sous-titre-page">
        Explorez les organisations inscrites sur DevOnDeck.
      </p>

      {chargement && <p className="vide">Chargement des organisations...</p>}
      {!chargement && erreur && (
        <p className="vide erreur" role="alert">{erreur}</p>
      )}
      {!chargement && !erreur && organisations.length === 0 && (
        <p className="vide">Aucune organisation n’est disponible pour le moment.</p>
      )}

      {!chargement && !erreur && organisations.length > 0 && (
        <div className="filtres">
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par nom, secteur, adresse..."
            aria-label="Rechercher une organisation"
          />
        </div>
      )}

      {!chargement && !erreur && organisations.length > 0 && resultats.length === 0 && (
        <p className="vide">Aucune organisation ne correspond à votre recherche.</p>
      )}

      {!chargement && !erreur && resultats.length > 0 && (
        <div className={styles.grille}>
          {resultats.map((organisation) => {
            const nom = organisation.name?.trim() || "Organisation";
            const initiales = nom
              .split(/\s+/)
              .slice(0, 2)
              .map((mot) => mot[0])
              .join("")
              .toUpperCase();

            return (
              <article className={styles.carte} key={organisation.idOrganization}>
                <div className={styles.entete}>
                  <div className={styles.avatar} aria-hidden="true">
                    {<Avatar type="organizations" id={organisation.idOrganization}>{initiales}</Avatar>}
                  </div>
                  <div>
                    <h2>{nom}</h2>
                    <p className={styles.secteur}>
                      {organisation.sector || "Secteur non renseigné"}
                    </p>
                  </div>
                </div>

                <p className={styles.description}>
                  {organisation.description || "Aucune présentation disponible."}
                </p>

                <div className={styles.informations}>
                  {organisation.address && <p>Adresse : {organisation.address}</p>}
                  {organisation.organizationSize && (
                    <p>Taille : {organisation.organizationSize}</p>
                  )}
                  {organisation.website && (
                    <a
                      href={organisation.website}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visiter le site web
                    </a>
                  )}
                </div>

                <Link
                  to={`/organisations/${organisation.idOrganization}`}
                  className={`lien ${styles.profil}`}
                >
                  Voir le profil →
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Organisations;
