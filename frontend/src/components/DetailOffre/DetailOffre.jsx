import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api";
import { statuts } from "../Data/Listes";
import styles from "./DetailOffre.module.css";
import MatchingBadge from "../Matching/MatchingBadge";
import MatchingDetails from "../Matching/MatchingDetails";

<<<<<<< HEAD
/*usestat nestaamlouha wakt bech nkhazou l maaloumet ki tetbadel l page*/
/*netaamlouha bech nafdhou code wakt l page tethal aw baadh l les donne ttbadel*/
function DetailOffre({ user })
/*user eli houwa l props ynajem ykoun dev ou org ou admin ou null idha mouch connecte*/
 {
=======
const TAILLE_MAX_LETTRE = 5 * 1024 * 1024;

function DetailOffre({ user }) {
>>>>>>> af41cfd4be49ec52570255b71138213486d818e9
  const { id } = useParams();
  /*useParams() tjib l maaloumet eli fi path ken l id=5 midhel */
  const [offre, setOffre] = useState(null);
  const [candidature, setCandidature] = useState(null); // candidature déjà envoyée
<<<<<<< HEAD
  const [lettre, setLettre] = useState("");
  /*ken l utilisateur kteb twali l kima l jdid hey setlettre*/
=======
  const [fichierLettre, setFichierLettre] = useState(null);
>>>>>>> af41cfd4be49ec52570255b71138213486d818e9
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [matching, setMatching] = useState(undefined);
  const [erreurMatching, setErreurMatching] = useState("");
  const [competencesOffre, setCompetencesOffre] = useState([]);
  const inputLettreRef = useRef(null);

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

<<<<<<< HEAD
   /*hedh tetnafedh ki nenzlou aal postuler*/
  async function postuler(e) {
    e.preventDefault();
=======
  function selectionnerLettre(e) {
    const fichier = e.target.files?.[0];
    if (!fichier) return;
>>>>>>> af41cfd4be49ec52570255b71138213486d818e9

    setErreur("");
    const estPdf = fichier.name.toLowerCase().endsWith(".pdf");
    if (!estPdf) {
      setFichierLettre(null);
      e.target.value = "";
      setErreur("La lettre de motivation doit être un fichier PDF.");
      return;
    }
    if (fichier.size === 0) {
      setFichierLettre(null);
      e.target.value = "";
      setErreur("Le fichier sélectionné est vide.");
      return;
    }
    if (fichier.size > TAILLE_MAX_LETTRE) {
      setFichierLettre(null);
      e.target.value = "";
      setErreur("La lettre de motivation ne doit pas dépasser 5 Mo.");
      return;
    }

<<<<<<< HEAD
    /*evvoeyer l condidature lel backend w nestaamlou l 
    POST bech nzidou bel BD*/
    /*await maaneha nestanew l bakend yjewbna */

=======
    setFichierLettre(fichier);
  }

  function supprimerLettre() {
    setFichierLettre(null);
    setErreur("");
    if (inputLettreRef.current) inputLettreRef.current.value = "";
  }

  async function postuler(e) {
    e.preventDefault();

    if (!fichierLettre) {
      setErreur("Veuillez joindre votre lettre de motivation au format PDF.");
      return;
    }

    setErreur("");
    setEnvoi(true);
>>>>>>> af41cfd4be49ec52570255b71138213486d818e9
    try {
      const donnees = new FormData();
      donnees.append("developerId", String(user.idDeveloper));
      donnees.append("offerId", String(offre.idOffer));
      donnees.append("coverLetter", fichierLettre);

      const nouvelle = await api("/applications", "POST", donnees);
      setCandidature(nouvelle);
      setErreur("");/*nfarghou l les error*/
    } catch (err) {
<<<<<<< HEAD
      setErreur(err.message);/*nwariw l error eli jetna mel backend*/
=======
      setErreur(err.message);
    } finally {
      setEnvoi(false);
>>>>>>> af41cfd4be49ec52570255b71138213486d818e9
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
            <form className="formulaire" onSubmit={postuler} noValidate>
              <div className={styles.uploadField}>
                <label htmlFor="lettre-motivation-pdf">Lettre de motivation (PDF)</label>
                <input
                  ref={inputLettreRef}
                  id="lettre-motivation-pdf"
                  className={styles.fileInput}
                  type="file"
                  accept=".pdf,application/pdf"
                  required
                  onChange={selectionnerLettre}
                />
                <small>Fichier PDF uniquement, 5 Mo maximum.</small>
                {fichierLettre && (
                  <div className={styles.selectedFile}>
                    <span className={styles.fileName}>{fichierLettre.name}</span>
                    <button
                      type="button"
                      className={styles.removeFileButton}
                      onClick={supprimerLettre}
                    >
                      Supprimer
                    </button>
                  </div>
                )}
              </div>

              {erreur && <p className="erreur">{erreur}</p>}

              <button type="submit" className="btn" disabled={envoi}>
                {envoi ? "Envoi..." : "Postuler"}
              </button>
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