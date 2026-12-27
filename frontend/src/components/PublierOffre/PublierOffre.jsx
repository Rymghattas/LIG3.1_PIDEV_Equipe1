import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import Champ from "../Champ/Champ";
import { villes, contrats, modes, niveaux } from "../Data/Listes";
import styles from "./PublierOffre.module.css";

const formVide = {
  title: "", city: "", workMode: "", contractType: "", studyLevel: "", skills: "", description: "", urgent: false,
};

function PublierOffre({ user }) {
  const [form, setForm] = useState(formVide);
  const [erreurs, setErreurs] = useState({});
  const [message, setMessage] = useState("");
  const [mesOffres, setMesOffres] = useState([]);

  // Offres déjà publiées par cette organisation
  useEffect(() => {
    api("/offers/organization/" + user.idOrganization)
      .then((donnees) => setMesOffres(donnees))
      .catch((e) => setMessage(e.message));
  }, [user]);

  function changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Marquer / démarquer une offre comme « Urgent »
  async function changerUrgence(offre) {
    setMessage("");
    try {
      const modifiee = await api("/offers/" + offre.idOffer + "/urgent", "PUT", {
        urgent: !offre.urgent,
      });
      setMesOffres(
        mesOffres.map((o) => (o.idOffer === offre.idOffer ? { ...o, urgent: modifiee.urgent } : o))
      );
      setMessage(modifiee.urgent
        ? "L'offre est maintenant signalée comme urgente."
        : "La mention « Urgent » a été retirée.");
    } catch (erreur) {
      setMessage(erreur.message);
    }
  }

  async function publier(e) {
    e.preventDefault();

    const nouvellesErreurs = {};
    if (form.title.trim().length < 3) nouvellesErreurs.title = "Le titre est obligatoire.";
    if (form.city === "") nouvellesErreurs.city = "Choisissez une ville.";
    if (form.workMode === "") nouvellesErreurs.workMode = "Choisissez un mode de travail.";
    if (form.contractType === "") nouvellesErreurs.contractType = "Choisissez un type de contrat.";
    if (form.studyLevel === "") nouvellesErreurs.studyLevel = "Choisissez un niveau.";
    if (form.description.trim().length < 20) nouvellesErreurs.description = "Au moins 20 caractères.";
    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0) return;

    try {
      const nomsSkills = [...new Set(
        form.skills
          .split(",")
          .map((competence) => competence.trim())
          .filter((competence) => competence !== "")
      )];

      const offre = await api("/offers", "POST", {
        title: form.title.trim(),
        description: form.description.trim(),
        city: form.city,
        workMode: form.workMode,
        contractType: form.contractType,
        studyLevel: form.studyLevel,
        status: "PUBLIEE",
        urgent: form.urgent,
        organization: { idOrganization: user.idOrganization },
      });

      if (nomsSkills.length > 0) {
        const toutesLesSkills = await api("/skills");

        for (const nomSkill of nomsSkills) {
          let skill = toutesLesSkills.find(
            (element) =>
              element.name.trim().toLocaleLowerCase("fr") ===
              nomSkill.toLocaleLowerCase("fr")
          );

          if (!skill) {
            skill = await api("/skills", "POST", {
              name: nomSkill,
              category: "Compétence",
            });
            toutesLesSkills.push(skill);
          }

          await api("/offer-skills", "POST", {
            offer: { idOffer: offre.idOffer },
            skill: { idSkill: skill.idSkill },
            isRequired: true,
          });
        }
      }

      setMesOffres([{ ...offre, skills: nomsSkills }, ...mesOffres]);
      setForm(formVide);
      setMessage("Votre offre a été publiée.");
    } catch (erreur) {
      setMessage(erreur.message);
    }
  }

  async function supprimer(offre) {
    setMessage("");
    try {
      await api("/offers/" + offre.idOffer, "DELETE");
      setMesOffres(mesOffres.filter((o) => o.idOffer !== offre.idOffer));
      setMessage("L'offre a été supprimée.");
    } catch (erreur) {
      setMessage(erreur.message);
    }
  }

  return (
    <div className={`page ${styles.page}`}>
      <h1 className="titre-page">
        Publier une <span>offre</span>
      </h1>
      <p className="sous-titre-page">Renseignez les informations de votre offre.</p>

      <div className={styles.panneaux}>
        <section className={`carte ${styles.panneau}`} aria-labelledby="titre-formulaire-offre">
          <h2 id="titre-formulaire-offre">Nouvelle offre</h2>
          <form className="formulaire" onSubmit={publier} noValidate>
            <Champ label="Titre du poste" name="title" valeur={form.title} onChange={changer} erreur={erreurs.title} placeholder="Ex : Développeur React" />

            <div className="deux-colonnes">
              <Champ label="Ville" name="city" options={villes} valeur={form.city} onChange={changer} erreur={erreurs.city} />
              <Champ label="Mode de travail" name="workMode" options={modes} valeur={form.workMode} onChange={changer} erreur={erreurs.workMode} />
              <Champ label="Type de contrat" name="contractType" options={contrats} valeur={form.contractType} onChange={changer} erreur={erreurs.contractType} />
              <Champ label="Niveau d'étude" name="studyLevel" options={niveaux} valeur={form.studyLevel} onChange={changer} erreur={erreurs.studyLevel} />
            </div>

            <Champ label="Compétences (séparées par des virgules)" name="skills" valeur={form.skills} onChange={changer} placeholder="React, Node.js, SQL" />
            <Champ label="Description" name="description" type="textarea" valeur={form.description} onChange={changer} erreur={erreurs.description} />

            <label className="case-urgent">
              <input
                type="checkbox"
                checked={form.urgent}
                onChange={(e) => setForm({ ...form, urgent: e.target.checked })}
              />
              Signaler cette offre comme urgente
            </label>

            {message && <p className="succes">{message}</p>}

            <button type="submit" className="btn">Publier l'offre</button>
          </form>
        </section>

        <section className={`carte ${styles.panneau} ${styles.listeOffres}`} aria-labelledby="titre-offres-publiees">
          <h2 id="titre-offres-publiees">Mes offres publiées ({mesOffres.length})</h2>

          {mesOffres.length === 0 && <p className="vide">Vous n'avez publié aucune offre.</p>}

          {mesOffres.map((offre) => (
            <div className="ligne" key={offre.idOffer}>
              <div>
                <strong>{offre.title}</strong>{" "}
                {offre.urgent && <span className="badge-urgent">Urgent</span>}
                <small>{offre.city} · {offre.contractType}</small>
              </div>
              <div className="actions-ligne">
                <button className="btn btn-petit btn-secondaire" onClick={() => changerUrgence(offre)}>
                  {offre.urgent ? "Retirer « Urgent »" : "Marquer urgent"}
                </button>
                <Link
                  to={"/modifier-offre/" + offre.idOffer}
                  className={`btn btn-petit ${styles.modifierOffre}`}
                >
                  Modifier
                </Link>
                <button className="btn btn-petit btn-danger" onClick={() => supprimer(offre)}>
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export default PublierOffre;
