import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api";
import Champ from "../Champ/Champ";

function ModifierDeveloper({ user, setUser }) {
  const [form, setForm] = useState({
    fullName: "",
    birthDate: "",
    phone: "",
    bio: "",
    education: "",
    linkedin: "",
    github: "",
  });
  const [erreurs, setErreurs] = useState({});
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function chargerProfil() {
      try {
        const donnees = await api("/developers/" + user.idDeveloper);
        setForm({
          fullName: donnees.fullName || "",
          birthDate: donnees.birthDate || "",
          phone: donnees.phone || "",
          bio: donnees.bio || "",
          education: donnees.education || donnees.niveauEtudes || "",
          linkedin: donnees.linkedin || "",
          github: donnees.github || "",
        });
      } catch (erreur) {
        setMessage(erreur.message);
      } finally {
        setChargement(false);
      }
    }

    if (user?.idDeveloper) {
      chargerProfil();
    } else {
      setMessage("Impossible de retrouver le profil du développeur connecté.");
      setChargement(false);
    }
  }, [user?.idDeveloper]);

  function changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function enregistrer(e) {
    e.preventDefault();

    const nouvellesErreurs = {};
    if (form.fullName.trim().length < 2) {
      nouvellesErreurs.fullName = "Saisissez au moins 2 caractères.";
    }
    if (form.linkedin && !/^https?:\/\/.+/.test(form.linkedin)) {
      nouvellesErreurs.linkedin = "Le lien doit commencer par http:// ou https://.";
    }
    if (form.github && !/^https?:\/\/.+/.test(form.github)) {
      nouvellesErreurs.github = "Le lien doit commencer par http:// ou https://.";
    }

    setErreurs(nouvellesErreurs);
    setMessage("");
    if (Object.keys(nouvellesErreurs).length > 0) return;

    try {
      const modifie = await api("/developers/" + user.idDeveloper, "PUT", {
        ...form,
        fullName: form.fullName.trim(),
        birthDate: form.birthDate || null,
        niveauEtudes: form.education,
      });

      setUser({ ...user, ...modifie });
      navigate("/developpeurs/" + user.idDeveloper);
    } catch (erreur) {
      setMessage(erreur.message);
    }
  }

  if (chargement) {
    return <p className="page vide">Chargement du formulaire...</p>;
  }

  return (
    <div className="page page-etroite">
      <Link to={"/developpeurs/" + user.idDeveloper} className="retour">
        ← Retour au profil
      </Link>

      <div className="carte">
        <h1 className="titre-page">Modifier mon profil</h1>

        <form className="formulaire" onSubmit={enregistrer} noValidate>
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
            />
            <Champ
              label="Téléphone"
              name="phone"
              valeur={form.phone}
              onChange={changer}
            />
            <Champ
              label="Niveau d'études"
              name="education"
              valeur={form.education}
              onChange={changer}
            />
            <Champ
              label="LinkedIn"
              name="linkedin"
              valeur={form.linkedin}
              onChange={changer}
              erreur={erreurs.linkedin}
              placeholder="https://..."
            />
          </div>

          <Champ
            label="GitHub"
            name="github"
            valeur={form.github}
            onChange={changer}
            erreur={erreurs.github}
            placeholder="https://..."
          />
          <Champ
            label="Présentation"
            name="bio"
            type="textarea"
            valeur={form.bio}
            onChange={changer}
            maxLength={2000}
          />

          {message && <p className="erreur">{message}</p>}

          <button type="submit" className="btn">
            Enregistrer les modifications
          </button>
        </form>
      </div>
    </div>
  );
}

export default ModifierDeveloper;
