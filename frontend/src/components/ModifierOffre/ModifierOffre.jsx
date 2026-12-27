import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../../api";
import Champ from "../Champ/Champ";
import { contrats, niveaux, modes, villes } from "../Data/Listes";

function ModifierOffre({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    city: "",
    workMode: "",
    contractType: "",
    studyLevel: "",
    skills: "",
    description: "",
  });
  const [metadata, setMetadata] = useState({
    publicationDate: null,
    deadline: null,
    status: "PUBLIEE",
    urgent: false,
  });
  const [erreurs, setErreurs] = useState({});
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function chargerOffre() {
      try {
        const [offre, associations] = await Promise.all([
          api("/offers/" + id),
          api("/offer-skills"),
        ]);
        if (ignore) return;

        const skills = associations
          .filter((association) => association.offer?.idOffer === Number(id))
          .map((association) => association.skill?.name)
          .filter(Boolean);

        setForm({
          title: offre.title || "",
          city: offre.city || "",
          workMode: offre.workMode || "",
          contractType: offre.contractType || "",
          studyLevel: offre.studyLevel || "",
          skills: [...new Set(skills)].join(", "),
          description: offre.description || "",
        });
        setMetadata({
          publicationDate: offre.publicationDate || null,
          deadline: offre.deadline || null,
          status: offre.status || "PUBLIEE",
          urgent: Boolean(offre.urgent),
        });
      } catch (e) {
        if (!ignore) setMessage(e.message);
      } finally {
        if (!ignore) setChargement(false);
      }
    }

    chargerOffre();
    return () => {
      ignore = true;
    };
  }, [id]);

  function changer(e) {
    setForm((actuel) => ({ ...actuel, [e.target.name]: e.target.value }));
    setErreurs((actuelles) => ({ ...actuelles, [e.target.name]: "" }));
  }

  async function enregistrer(e) {
    e.preventDefault();
    const nouvellesErreurs = {};
    if (form.title.trim().length < 3) nouvellesErreurs.title = "Le titre doit contenir au moins 3 caractères.";
    if (!form.city) nouvellesErreurs.city = "Choisissez une ville.";
    if (!form.workMode) nouvellesErreurs.workMode = "Choisissez un mode de travail.";
    if (!form.contractType) nouvellesErreurs.contractType = "Choisissez un type de contrat.";
    if (!form.studyLevel) nouvellesErreurs.studyLevel = "Choisissez un niveau.";
    if (form.description.trim().length < 20) nouvellesErreurs.description = "La description doit contenir au moins 20 caractères.";

    const skills = [...new Set(
      form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean)
    )];

    setErreurs(nouvellesErreurs);
    setMessage("");
    if (Object.keys(nouvellesErreurs).length > 0) return;

    setEnvoi(true);
    try {
      await api("/offers/" + id, "PUT", {
        ...metadata,
        title: form.title.trim(),
        description: form.description.trim(),
        city: form.city,
        workMode: form.workMode,
        contractType: form.contractType,
        studyLevel: form.studyLevel,
      });

      const toutesAssociations = await api("/offer-skills");
      const toutesCompetences = await api("/skills");
      const associationsActuelles = toutesAssociations
        .filter((association) => association.offer?.idOffer === Number(id))
      const normaliser = (skill) => skill.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr");

      const competencesActuelles = associationsActuelles
        .map((association) => association.skill?.name)
        .filter(Boolean);
      const competencesAttendues = skills.map(normaliser).sort();
      const nomsActuelsNormalises = [...new Set(competencesActuelles.map(normaliser))];

      for (const association of associationsActuelles) {
        const nom = association.skill?.name;
        if (nom && !skills.map(normaliser).includes(normaliser(nom))) {
          await api(
            "/offer-skills/" + id + "/" + association.skill.idSkill,
            "DELETE"
          );
        }
      }

      for (const nomSkill of skills) {
        const nomNormalise = normaliser(nomSkill);
        if (nomsActuelsNormalises.includes(nomNormalise)) continue;

        let competence = toutesCompetences.find(
          (element) => normaliser(element.name) === nomNormalise
        );
        if (!competence) {
          competence = await api("/skills", "POST", {
            name: nomSkill,
            category: "Compétence",
          });
        }

        await api("/offer-skills", "POST", {
          offer: { idOffer: Number(id) },
          skill: { idSkill: competence.idSkill },
          isRequired: true,
        });
      }

      const associationsApresModification = await api("/offer-skills");
      const competencesConfirmees = [...new Set(
        associationsApresModification
          .filter((association) => association.offer?.idOffer === Number(id))
          .map((association) => association.skill?.name)
          .filter(Boolean)
          .map(normaliser)
      )].sort();

      if (JSON.stringify(competencesConfirmees) !== JSON.stringify(competencesAttendues)) {
        throw new Error(
          "Les compétences n'ont pas été enregistrées correctement."
        );
      }

      navigate("/publier");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setEnvoi(false);
    }
  }

  if (!user?.idOrganization) {
    return <p className="page vide">Connectez-vous avec un compte organisation pour modifier une offre.</p>;
  }

  if (chargement) {
    return <p className="page vide">Chargement de l'offre...</p>;
  }

  if (message && !form.title) {
    return (
      <div className="page">
        <p className="vide erreur">{message}</p>
        <Link to="/publier" className="retour">← Retour à mes offres</Link>
      </div>
    );
  }

  return (
    <div className="page page-etroite">
      <Link to="/publier" className="retour">← Retour à mes offres</Link>
      <div className="carte">
        <h1 className="titre-page">Modifier une offre</h1>
        <p className="sous-titre-page">Modifiez les informations et les compétences recherchées.</p>

        <form className="formulaire" onSubmit={enregistrer} noValidate>
          <Champ
            label="Titre du poste"
            name="title"
            valeur={form.title}
            onChange={changer}
            erreur={erreurs.title}
            placeholder="Ex : Développeur React"
          />

          <div className="deux-colonnes">
            <Champ label="Ville" name="city" options={villes} valeur={form.city} onChange={changer} erreur={erreurs.city} />
            <Champ label="Mode de travail" name="workMode" options={modes} valeur={form.workMode} onChange={changer} erreur={erreurs.workMode} />
            <Champ label="Type de contrat" name="contractType" options={contrats} valeur={form.contractType} onChange={changer} erreur={erreurs.contractType} />
            <Champ label="Niveau d'étude" name="studyLevel" options={niveaux} valeur={form.studyLevel} onChange={changer} erreur={erreurs.studyLevel} />
          </div>

          <Champ
            label="Compétences recherchées (séparées par des virgules)"
            name="skills"
            valeur={form.skills}
            onChange={changer}
            placeholder="React, Node.js, SQL"
          />
          <Champ
            label="Description"
            name="description"
            type="textarea"
            valeur={form.description}
            onChange={changer}
            erreur={erreurs.description}
          />

          {message && <p className="erreur">{message}</p>}

          <button type="submit" className="btn" disabled={envoi}>
            {envoi ? "Enregistrement..." : "Enregistrer les modifications"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ModifierOffre;
