import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api";
import Champ from "../Champ/Champ";
import { secteurs, tailles } from "../Data/Listes";
import PhotoProfil from "../PhotoProfil/PhotoProfil"; 


function ModifierOrganisation({ user, setUser }) {
  // Le formulaire commence avec les informations actuelles de l'organisation
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    website: user.website || "",
    sector: user.sector || "",
    address: user.address || "",
    country: user.country || "",
    city: user.city || "",
    organizationSize: user.organizationSize || "",
    description: user.description || "",
  });
  const [erreurs, setErreurs] = useState({});
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  function changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function enregistrer(e) {
    e.preventDefault();

    const nouvellesErreurs = {};
    if (form.name.trim().length < 2) nouvellesErreurs.name = "Saisissez au moins 2 caractères.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nouvellesErreurs.email = "Saisissez une adresse e-mail valide.";
    if (form.website && !/^https?:\/\/.+/.test(form.website)) nouvellesErreurs.website = "Le lien doit commencer par http:// ou https://.";
    if (form.description.trim().length < 10) nouvellesErreurs.description = "Au moins 10 caractères.";
    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0) return;

    try {
      const modifiee = await api("/organizations/" + user.idOrganization, "PUT", form);
      setUser({ ...user, ...modifiee });
      navigate("/organisations/" + user.idOrganization);
    } catch (erreur) {
      setMessage(erreur.message);
    }
  }

  return (
    <div className="page page-etroite">
      <Link to={"/organisations/" + user.idOrganization} className="retour">← Retour au profil</Link>

      <div className="carte">
        <h1 className="titre-page">Modifier mon profil</h1>
        <PhotoProfil type="organizations" id={user.idOrganization} />

        <form className="formulaire" onSubmit={enregistrer} noValidate>
          <Champ label="Nom de l'organisation" name="name" valeur={form.name} onChange={changer} erreur={erreurs.name} />
          <Champ label="Email professionnel" name="email" type="email" valeur={form.email} onChange={changer} erreur={erreurs.email} />

          <div className="deux-colonnes">
            <Champ label="Téléphone" name="phone" valeur={form.phone} onChange={changer} />
            <Champ label="Site web" name="website" valeur={form.website} onChange={changer} erreur={erreurs.website} />
            <Champ label="Secteur d'activité" name="sector" options={secteurs} valeur={form.sector} onChange={changer} />
            <Champ label="Taille" name="organizationSize" options={tailles} valeur={form.organizationSize} onChange={changer} />
            <Champ label="Pays" name="country" valeur={form.country} onChange={changer} />
            <Champ label="Ville" name="city" valeur={form.city} onChange={changer} />
          </div>

          <Champ label="Adresse" name="address" valeur={form.address} onChange={changer} />
          <Champ label="Description" name="description" type="textarea" valeur={form.description} onChange={changer} erreur={erreurs.description} maxLength={2000} />

          {message && <p className="erreur">{message}</p>}

          <button type="submit" className="btn">Enregistrer les modifications</button>
        </form>
      </div>
    </div>
  );
}

export default ModifierOrganisation;
