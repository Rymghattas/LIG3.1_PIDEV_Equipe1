import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api";
import { statuts } from "../Data/Listes";
import styles from "./DetailOffre.module.css";
import MatchingBadge from "../Matching/MatchingBadge";
import MatchingDetails from "../Matching/MatchingDetails";

/*usestat nestaamlouha wakt bech nkhazou l maaloumet ki tetbadel l page*/
/*netaamlouha bech nafdhou code wakt l page tethal aw baadh l les donne ttbadel*/
function DetailOffre({ user })
/*user eli houwa l props ynajem ykoun dev ou org ou admin ou null idha mouch connecte*/
 {
  const { id } = useParams();
  /*useParams() tjib l maaloumet eli fi path ken l id=5 midhel */
  const [offre, setOffre] = useState(null);
  const [candidature, setCandidature] = useState(null); // candidature déjà envoyée
  const [lettre, setLettre] = useState("");
  /*ken l utilisateur kteb twali l kima l jdid hey setlettre*/
  const [erreur, setErreur] = useState("");
  const [matching, setMatching] = useState(undefined);
  const [erreurMatching, setErreurMatching] = useState("");
  const [competencesOffre, setCompetencesOffre] = useState([]);

  useEffect(() => {
    setMatching(undefined);
    setErreurMatching("");

    api("/offers/" + id) /*tetsel bel backend*/
      .then((donnees) => setOffre(donnees)) /* cv l backend rajaa*/
      .catch((e) => setErreur(e.message)); /*ken fama ghalta */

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
    if (user?.role === "DEVELOPPEUR") {/*estce que l utilisateur dawrou (role) dev*/
      api("/applications/developer/" + user.idDeveloper)/*notlbou l id mte3ou*/
        .then((liste) => setCandidature(liste.find((c) => c.offer.idOffer === Number(id)) || null))
        /*find() tlawwej 3la candidature mou3ayna fel liste, trajaa null ken mouch mawjouda*/
        .catch(() => {});

      api("/matching/developer/" + user.idDeveloper)
        .then((resultats) =>
          setMatching(resultats.find((resultat) => resultat.offerId === Number(id)) || null)
        )
        .catch((e) => setErreurMatching(e.message));
    }
  }, [id, user]);/*yaawed yekhdem ki ybadel id aw l user*/

   /*hedh tetnafedh ki nenzlou aal postuler*/
  async function postuler(e) {
    e.preventDefault();

    if (lettre.trim() === "") {
      setErreur("Veuillez écrire votre lettre de motivation.");
      return;
    }

    /*evvoeyer l condidature lel backend w nestaamlou l 
    POST bech nzidou bel BD*/
    /*await maaneha nestanew l bakend yjewbna */

    try {
      const nouvelle = await api("/applications", "POST", {
        developer: { idDeveloper: user.idDeveloper },
        offer: { idOffer: offre.idOffer },
        coverLetter: lettre.trim(),
        status: "EN_ATTENTE",
      });
      setCandidature(nouvelle);
      setErreur("");/*nfarghou l les error*/
    } catch (err) {
      setErreur(err.message);/*nwariw l error eli jetna mel backend*/
    }
  }

  if (!offre) {
    return <p className="page vide">{erreur || "Chargement de l'offre..."}</p>;
    /*idha l maaloumet mezelt ma jetech mel backend*/
  }

  return (
    <div className="page">
      <Link to="/offres" className="retour">← Retour aux offres</Link>

      <div className={styles.contenu}>
        <article className="carte">
          <span className={styles.organisation}>
            <Link to={"/organisations/" + offre.organization.idOrganization}>{offre.organization.name}</Link>
          </span>
          <h1>{offre.title}</h1>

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
          {/*idha l utilisateur mouch de type dev*/}
          {user?.role !== "DEVELOPPEUR" && (
            <p className={styles.texte}>
              {user
                ? "Seuls les comptes développeur peuvent postuler."
                : "Connectez-vous avec un compte développeur pour postuler."}
              {!user && <> <Link to="/login" className="lien">Se connecter</Link></>}
            </p>
          )}

          {/*zouz chourout: 1) l utilisateur dev, 2) ma aandouch candidature déjà*/}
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