import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api";
import { statuts } from "../Data/Listes";
import styles from "./DetailOffre.module.css";

function DetailOffre({ user }) {
  const { id } = useParams();
  const [offre, setOffre] = useState(null);
  const [candidature, setCandidature] = useState(null); // candidature déjà envoyée
  const [lettre, setLettre] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api("/offers/" + id)
      .then((donnees) => setOffre(donnees))
      .catch((e) => setErreur(e.message));

    // Le développeur a-t-il déjà postulé à cette offre ?
    if (user?.role === "DEVELOPPEUR") {
      api("/applications/developer/" + user.idDeveloper)
        .then((liste) => setCandidature(liste.find((c) => c.offer.idOffer === Number(id)) || null))
        .catch(() => {});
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
          <h1>{offre.title}</h1>

          <p className={styles.infos}>
            📍 {offre.city} · 💼 {offre.contractType} · 🏠 {offre.workMode} · 🎓 {offre.studyLevel}
          </p>

          <h2>Description du poste</h2>
          <p className={styles.texte}>{offre.description}</p>

          <h2>Compétences recherchées</h2>
          <div className="tags">
            {(offre.skills || []).map((competence) => (
              <span className="tag" key={competence}>{competence}</span>
            ))}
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
    </div>
  );
}

export default DetailOffre;
