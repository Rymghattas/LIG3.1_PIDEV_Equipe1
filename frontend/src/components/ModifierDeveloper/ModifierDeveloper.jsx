import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, API_URL } from "../../api";
import Champ from "../Champ/Champ";
import styles from "./ModifierDeveloper.module.css";
import PhotoProfil from "../PhotoProfil/PhotoProfil";

function ModifierDeveloper({ user, setUser }) {
  const [form, setForm] = useState({
    fullName: "",
    birthDate: "",
    phone: "",
    email: "",
    bio: "",
    education: "",
    experience: "",
    technologies: [],
    frameworks: [],
    linkedin: "",
    github: "",
    cv: "",
  });
  const [erreurs, setErreurs] = useState({});
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(true);
  const [profilCharge, setProfilCharge] = useState(false);
  const [fichierCv, setFichierCv] = useState(null);
  const [nouvelleCompetence, setNouvelleCompetence] = useState({
    technologies: "",
    frameworks: "",
  });
  const [envoi, setEnvoi] = useState(false);
  const inputCv = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function chargerProfil() {
      try {
        const donnees = await api("/developers/" + user.idDeveloper);
        if (ignore) return;
        setForm({
          fullName: donnees.fullName || "",
          birthDate: donnees.birthDate || "",
          phone: donnees.phone || "",
          email: donnees.email || "",
          bio: donnees.bio || "",
          education: donnees.education || donnees.niveauEtudes || "",
          experience: donnees.experience || "",
          technologies: Array.isArray(donnees.technologies) ? donnees.technologies : [],
          frameworks: (donnees.frameworks || "").split(",").map((f) => f.trim()).filter(Boolean),
          linkedin: donnees.linkedin || "",
          github: donnees.github || "",
          cv: donnees.cv || "",
        });
        setProfilCharge(true);
      } catch (erreur) {
        if (!ignore) setMessage(erreur.message);
      } finally {
        if (!ignore) {
          setChargement(false);
        }
      }
    }

    if (user?.idDeveloper) {
      chargerProfil();
    }

    return () => {
      ignore = true;
    };
  }, [user?.idDeveloper]);

  function changer(e) {
    const { name, value } = e.target;
    setForm((actuel) => ({ ...actuel, [name]: value }));
    setErreurs((actuelles) => ({ ...actuelles, [name]: "" }));
  }

  function modifierCompetence(type, index, valeur) {
    setForm((actuel) => ({
      ...actuel,
      [type]: actuel[type].map((competence, i) => i === index ? valeur : competence),
    }));
    setErreurs((actuelles) => ({ ...actuelles, [type]: "" }));
  }

  function ajouterCompetence(type) {
    const nom = nouvelleCompetence[type].trim();
    if (!nom) {
      setErreurs((actuelles) => ({ ...actuelles, [type]: "Saisissez une compétence." }));
      return;
    }

    if (form[type].some((competence) => competence.trim().toLowerCase() === nom.toLowerCase())) {
      setErreurs((actuelles) => ({ ...actuelles, [type]: "Cette compétence est déjà présente." }));
      return;
    }

    setForm((actuel) => ({ ...actuel, [type]: [...actuel[type], nom] }));
    setNouvelleCompetence((actuelle) => ({ ...actuelle, [type]: "" }));
    setErreurs((actuelles) => ({ ...actuelles, [type]: "" }));
  }

  function supprimerCompetence(type, index) {
    setForm((actuel) => ({
      ...actuel,
      [type]: actuel[type].filter((_, i) => i !== index),
    }));
    setErreurs((actuelles) => ({ ...actuelles, [type]: "" }));
  }

  function choisirCv(e) {
    const fichier = e.target.files?.[0] || null;
    setErreurs((actuelles) => ({ ...actuelles, cv: "" }));

    if (!fichier) {
      setFichierCv(null);
      return;
    }

    if (!fichier.name.toLowerCase().endsWith(".pdf")) {
      setErreurs((actuelles) => ({ ...actuelles, cv: "Le CV doit être au format PDF." }));
      e.target.value = "";
      setFichierCv(null);
      return;
    }

    if (fichier.size > 5 * 1024 * 1024) {
      setErreurs((actuelles) => ({ ...actuelles, cv: "Le CV ne doit pas dépasser 5 Mo." }));
      e.target.value = "";
      setFichierCv(null);
      return;
    }

    setFichierCv(fichier);
  }

  function annulerRemplacementCv() {
    setFichierCv(null);
    setErreurs((actuelles) => ({ ...actuelles, cv: "" }));
    if (inputCv.current) inputCv.current.value = "";
  }

  function lienValide(valeur) {
    if (!valeur) return true;
    try {
      const url = new URL(valeur);
      return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname);
    } catch {
      return false;
    }
  }

  function validerCompetences(type, nomAffiche, nouvellesErreurs) {
    const competences = form[type].map((nom) => nom.trim()).filter(Boolean);
    if (type === "technologies" && competences.length === 0) {
      nouvellesErreurs[type] = "Ajoutez au moins un langage de programmation.";
    }
    if (competences.some((nom) => nom.length > 255)) {
      nouvellesErreurs[type] = "Chaque compétence doit contenir au maximum 255 caractères.";
    }
    if (new Set(competences.map((nom) => nom.toLowerCase())).size !== competences.length) {
      nouvellesErreurs[type] = `Supprimez les doublons dans ${nomAffiche.toLowerCase()}.`;
    }
  }

  function rendreCompetences(type, nomAffiche, placeholder) {
    return (
      <div className={styles.competencesSection}>
        <h3>{nomAffiche}</h3>
        <div className={styles.listeCompetences}>
          {form[type].map((competence, index) => (
            <div className={styles.competenceRow} key={`${type}-${index}`}>
              <input
                value={competence}
                onChange={(e) => modifierCompetence(type, index, e.target.value)}
                aria-label={`${nomAffiche} ${index + 1}`}
              />
              <button
                type="button"
                className="btn btn-petit btn-danger"
                onClick={() => supprimerCompetence(type, index)}
                aria-label={`Supprimer ${competence || nomAffiche}`}
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>
        <div className={styles.ajoutCompetence}>
          <input
            value={nouvelleCompetence[type]}
            onChange={(e) => setNouvelleCompetence((actuelle) => ({
              ...actuelle,
              [type]: e.target.value,
            }))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                ajouterCompetence(type);
              }
            }}
            placeholder={placeholder}
            aria-label={`Ajouter ${nomAffiche.toLowerCase()}`}
          />
          <button type="button" className="btn btn-petit btn-secondaire" onClick={() => ajouterCompetence(type)}>
            Ajouter
          </button>
        </div>
        {erreurs[type] && <span className="erreur">{erreurs[type]}</span>}
      </div>
    );
  }

  async function enregistrer(e) {
    e.preventDefault();
    const nouvellesErreurs = {};

    if (form.fullName.trim().length < 2) {
      nouvellesErreurs.fullName = "Saisissez au moins 2 caractères.";
    }
    if (form.birthDate && form.birthDate > new Date().toISOString().slice(0, 10)) {
      nouvellesErreurs.birthDate = "La date ne peut pas être dans le futur.";
    }
    if (!/^(\+216)?[\s().-]*(\d[\s().-]*){8}$/.test(form.phone.trim())) {
      nouvellesErreurs.phone = "Saisissez un numéro tunisien de 8 chiffres.";
    }
    if (form.bio.length > 255) {
      nouvellesErreurs.bio = "La bio est limitée à 255 caractères.";
    }
    if (form.education.length > 100) {
      nouvellesErreurs.education = "Limitez le niveau d'étude à 100 caractères.";
    }
    if (form.experience.length > 2000) {
      nouvellesErreurs.experience = "Limitez les expériences à 2 000 caractères.";
    }
    validerCompetences("technologies", "Langages", nouvellesErreurs);
    validerCompetences("frameworks", "Frameworks", nouvellesErreurs);
    if (!lienValide(form.linkedin)) {
      nouvellesErreurs.linkedin = "Saisissez une URL commençant par http:// ou https://.";
    }
    if (!lienValide(form.github)) {
      nouvellesErreurs.github = "Saisissez une URL commençant par http:// ou https://.";
    }
    if (fichierCv && fichierCv.size > 5 * 1024 * 1024) {
      nouvellesErreurs.cv = "Le CV ne doit pas dépasser 5 Mo.";
    }

    setErreurs(nouvellesErreurs);
    setMessage("");
    if (Object.keys(nouvellesErreurs).length > 0) return;

    setEnvoi(true);
    try {
      let modifie = await api("/developers/" + user.idDeveloper, "PUT", {
        fullName: form.fullName.trim(),
        birthDate: form.birthDate || null,
        phone: form.phone.trim(),
        bio: form.bio,
        education: form.education,
        experience: form.experience,
        technologies: form.technologies.map((nom) => nom.trim()).filter(Boolean),
        frameworks: form.frameworks.map((nom) => nom.trim()).filter(Boolean).join(", "),
        linkedin: form.linkedin.trim(),
        github: form.github.trim(),
      });

      if (fichierCv) {
        const donneesCv = new FormData();
        donneesCv.append("file", fichierCv);
        try {
          modifie = await api("/developers/" + user.idDeveloper + "/cv", "POST", donneesCv);
        } catch (erreur) {
          setMessage(`Le profil a été enregistré, mais le CV n'a pas pu être remplacé : ${erreur.message}`);
          return;
        }
      }

      setUser({ ...user, ...modifie });
      navigate("/developpeurs/" + user.idDeveloper);
    } catch (erreur) {
      setMessage(erreur.message);
    } finally {
      setEnvoi(false);
    }
  }

  if (!user?.idDeveloper) {
    return <p className="page vide">Impossible de retrouver le profil du développeur connecté.</p>;
  }

  if (chargement) {
    return <p className="page vide">Chargement du formulaire...</p>;
  }

  if (!profilCharge) {
    return <p className="page vide">{message || "Impossible de charger le profil."}</p>;
  }

  return (
    <div className="page page-etroite">
      <Link to={"/developpeurs/" + user.idDeveloper} className="retour">
        ← Retour au profil
      </Link>

      <form className={`formulaire ${styles.formulaire}`} onSubmit={enregistrer} noValidate>
        <section className={`carte ${styles.section}`}>
          <h1 className="titre-page">Modifier mon profil</h1>
          <PhotoProfil type="developers" id={user.idDeveloper} />
          <h2>Informations personnelles</h2>
          <Champ
            label="Nom complet"
            name="fullName"
            valeur={form.fullName}
            onChange={changer}
            erreur={erreurs.fullName}
          />
          <div className="deux-colonnes">
            <Champ
              label="Date de naissance"
              name="birthDate"
              type="date"
              valeur={form.birthDate}
              onChange={changer}
              erreur={erreurs.birthDate}
            />
            <Champ
              label="Téléphone"
              name="phone"
              valeur={form.phone}
              onChange={changer}
              erreur={erreurs.phone}
            />
            <label htmlFor="email-developpeur">
              Adresse e-mail
              <input id="email-developpeur" type="email" value={form.email} readOnly />
              <span className={styles.note}>L'adresse e-mail ne peut pas être modifiée ici.</span>
            </label>
          </div>
        </section>

        <section className={`carte ${styles.section}`}>
          <h2>Formation et expériences</h2>
          <Champ
            label="Niveau d'études"
            name="education"
            valeur={form.education}
            onChange={changer}
            erreur={erreurs.education}
            maxLength={100}
          />
          <Champ
            label="Présentation / Bio"
            name="bio"
            type="textarea"
            valeur={form.bio}
            onChange={changer}
            erreur={erreurs.bio}
            maxLength={255}
          />
          <Champ
            label="Expériences professionnelles"
            name="experience"
            type="textarea"
            valeur={form.experience}
            onChange={changer}
            erreur={erreurs.experience}
            maxLength={2000}
          />
        </section>

        <section className={`carte ${styles.section}`}>
          <h2>Compétences techniques</h2>
          {rendreCompetences("technologies", "Langages de programmation", "Ajouter un langage")}
          {rendreCompetences("frameworks", "Frameworks et bibliothèques", "Ajouter un framework ou une bibliothèque")}
        </section>

        <section className={`carte ${styles.section}`}>
          <h2>Réseaux professionnels</h2>
          <div className="deux-colonnes">
            <Champ
              label="LinkedIn"
              name="linkedin"
              type="url"
              valeur={form.linkedin}
              onChange={changer}
              erreur={erreurs.linkedin}
              placeholder="https://linkedin.com/in/..."
            />
            <Champ
              label="GitHub"
              name="github"
              type="url"
              valeur={form.github}
              onChange={changer}
              erreur={erreurs.github}
              placeholder="https://github.com/..."
            />
          </div>
        </section>

        <section className={`carte ${styles.section}`}>
          <h2>CV</h2>
          {form.cv ? (
            <a
              className={styles.cvActuel}
              href={`${API_URL}/developers/${user.idDeveloper}/cv`}
              target="_blank"
              rel="noreferrer"
            >
              Consulter le CV actuel
            </a>
          ) : (
            <p className={styles.note}>Aucun CV n'est actuellement enregistré.</p>
          )}
          <label>
            Télécharger un nouveau CV (PDF, 5 Mo maximum)
            <input ref={inputCv} type="file" accept=".pdf,application/pdf" onChange={choisirCv} />
            {erreurs.cv && <span className="erreur">{erreurs.cv}</span>}
          </label>
          {fichierCv && (
            <div className={styles.note}>
              Nouveau fichier : {fichierCv.name}
              {" "}
              <button type="button" className={styles.annulerCv} onClick={annulerRemplacementCv}>
                Annuler le remplacement
              </button>
            </div>
          )}
        </section>

        <div className={styles.formActions}>
          {message && <p className="erreur">{message}</p>}
          <button type="submit" className="btn" disabled={envoi}>
            {envoi ? "Enregistrement..." : "Enregistrer les modifications"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ModifierDeveloper;
