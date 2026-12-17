import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api";
import { statuts } from "../Data/Listes";
import styles from "./DetailOffre.module.css";
import MatchingBadge from "../Matching/MatchingBadge";
import MatchingDetails from "../Matching/MatchingDetails";

function DetailOffre({ user }) {
  const { id } = useParams();
  const [offre, setOffre] = useState(null);
  const [candidature, setCandidature] = useState(null); // candidature déjà envoyée
  const [lettre, setLettre] = useState("");
  const [erreur, setErreur] = useState("");
  const [matching, setMatching] = useState(undefined);
  const [erreurMatching, setErreurMatching] = useState("");
  const [competencesOffre, setCompetencesOffre] = useState([]);

  useEffect(() => {
    setMatching(undefined);
    setErreurMatching("");

    api("/offers/" + id)
      .then((donnees) => setOffre(donnees))
      .catch((e) => setErreur(e.message));

    api("/offer-skills")
      .then((associations) =>
        setCompetencesOffre(
          associations
            .filter((association) =>
              association.offer?.idOffer === Number(id)
            )
            .map((association) => association.skill?.name)
            .filter((skillName) => skillName)
        )
      )
      .catch((e) => setErreur(e.message));

    // Le développeur a-t-il déjà postulé à cette offre ?
    if (user?.role === "DEVELOPPEUR") {
      api("/applications/developer/" + user.idDeveloper)
        .then((liste) => setCandidature(liste.find((c) => c.offer.idOffer === Number(id)) || null))
        .catch(() => {});

      api("/matching/developer/" + user.idDeveloper)
        .then((resultats) =>
          setMatching(resultats.find((resultat) => resultat.offerId === Number(id)) || null)
        )
        .catch((e) => setErreurMatching(e.message));
    }
  }, [id, user]);

  async function postuler(e) {
    e.preventDefault();

    if (lettre.trim() === "") {
      setErreur("Veuillez écrire votre lettre de motivation.");
      return;
    }

    try {
      const nouvelle = await api("/applications", "POST", {
        developer: { idDeveloper: user.idDeveloper },
        offer: { idOffer: offre.idOffer },
        coverLetter: lettre.trim(),
        status: "EN_ATTENTE",
      });
      setCandidature(nouvelle);
      setErreur("");
    } catch (err) {
      setErreur(err.message);
    }
  }

  if (!offre) {
    return <p className="page vide">{erreur || "Chargement de l'offre..."}</p>;
  }

  return (
    <div className="page">
      <Link to="/offres" className="retour">← Retour aux offres</Link>

      <div className={styles.contenu}>
        <article className="carte">
          <span className={styles.organisation}>
            <Link to={"/organisations/" + offre.organization.idOrganization}>{offre.organization.name}</Link>
          </span>
          <h1>
            {offre.title} {offre.urgent && <span className="badge-urgent">Urgent</span>}
          </h1>

          <p className={styles.infos}>
            📍 {offre.city} · 💼 {offre.contractType} · 🏠 {offre.workMode} · 🎓 {offre.studyLevel}
          </p>

          <h2>Description du poste</h2>
          <p className={styles.texte}>{offre.description}</p>

          <h2>Compétences recherchées</h2>
          <div className="tags">
            {competencesOffre.map((competence) => (
              <span className="tag" key={competence}>{competence}</span>
            ))}
            {competencesOffre.length === 0 && (
              <p className={styles.texte}>Aucune compétence recherchée renseignée.</p>
            )}
          </div>
        </article>

        <aside className="carte">
          <h2>Cette opportunité vous intéresse ?</h2>

          {user?.role !== "DEVELOPPEUR" && (
            <p className={styles.texte}>
              {user
                ? "Seuls les comptes développeur peuvent postuler."
                : "Connectez-vous avec un compte développeur pour postuler."}
              {!user && <> <Link to="/login" className="lien">Se connecter</Link></>}
            </p>
          )}

          {user?.role === "DEVELOPPEUR" && !candidature && (
            <form className="formulaire" onSubmit={postuler}>
              <label>
                Lettre de motivation
                <textarea
                  value={lettre}
                  onChange={(e) => setLettre(e.target.value)}
                  placeholder="Écrivez votre lettre de motivation..."
                  maxLength={255}
                />
              </label>
              <small>{lettre.length} / 255 caractères</small>

              {erreur && <p className="erreur">{erreur}</p>}

              <button type="submit" className="btn">Postuler</button>
            </form>
          )}

          {candidature && (
            <p className="succes">
              Candidature enregistrée ! <br />
              Statut : {statuts[candidature.status] || candidature.status}
            </p>
          )}
        </aside>
      </div>

      {user?.role === "DEVELOPPEUR" && (
        <section className={`carte ${styles.matchingPanel}`}>
          <div className={styles.matchingHeading}>
            <h2>Votre compatibilité avec cette offre</h2>
            <p>Analyse basée sur les compétences de votre profil et celles exigées par l'offre.</p>
          </div>
          {erreurMatching ? (
            <p className="erreur">{erreurMatching}</p>
          ) : matching === undefined ? (
            <MatchingBadge result={null} />
          ) : matching ? (
            <>
              <MatchingBadge result={matching} />
              <MatchingDetails result={matching} />
            </>
          ) : (
            <p className="vide">Aucun résultat de matching n'est disponible pour cette offre.</p>
          )}
        </section>
      )}
    </div>
  );
}

export default DetailOffre;
