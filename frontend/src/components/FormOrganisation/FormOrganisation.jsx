import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api";
import Champ from "../Champ/Champ";
import { secteurs, tailles } from "../Data/Listes";
import PhotoInscription from "../PhotoProfil/PhotoInscription";
import { televerserImage } from "../PhotoProfil/imageUtils";

function FormOrganisation({ setUser }) {
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmation: "", phone: "", website: "",
    sector: "", address: "", country: "", city: "", organizationSize: "", description: "",
  });
  const [erreurs, setErreurs] = useState({});
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [logo, setLogo] = useState(null);
  const [compteCree, setCompteCree] = useState(false);
  const [connecte, setConnecte] = useState(false);
  const navigate = useNavigate();

  function changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function valider() {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Saisissez au moins 2 caractères.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = "Saisissez une adresse e-mail valide.";
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.password)) {
      e.password = "Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.";
    }
    if (form.confirmation !== form.password) e.confirmation = "Les mots de passe ne correspondent pas.";
    if (form.phone.replace(/\D/g, "").length !== 8) e.phone = "Saisissez un numéro tunisien de 8 chiffres.";
    if (form.website && !/^https?:\/\/.+/.test(form.website)) e.website = "Le lien doit commencer par http:// ou https://.";
    if (form.sector === "") e.sector = "Ce champ est obligatoire.";
    if (form.address.trim() === "") e.address = "Ce champ est obligatoire.";
    if (form.country.trim() === "") e.country = "Ce champ est obligatoire.";
    if (form.city.trim() === "") e.city = "Ce champ est obligatoire.";
    if (form.organizationSize === "") e.organizationSize = "Ce champ est obligatoire.";
    if (form.description.trim().length < 10) e.description = "La description doit contenir au moins 10 caractères.";
    return e;
  }

  async function envoyer(e) {
    e.preventDefault();
    const nouvellesErreurs = valider();
    setErreurs(nouvellesErreurs);
    setMessage("");
    if (Object.keys(nouvellesErreurs).length > 0) return;

    setEnvoi(true);
    let inscriptionCreee = false;
    let connexionEtablie = false;
    try {
      const organisation = await api("/auth/register/organization", "POST", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: "+216 " + form.phone.trim(),
        website: form.website,
        sector: form.sector,
        address: form.address.trim(),
        country: form.country.trim(),
        city: form.city.trim(),
        organizationSize: form.organizationSize,
        description: form.description.trim(),
      });
      inscriptionCreee = true;
      setCompteCree(true);

      const session = await api("/auth/login", "POST", {
        email: form.email.trim(),
        password: form.password,
      });
      connexionEtablie = true;
      setUser({ ...session, role: "ORGANISATION" });
      setConnecte(true);

      if (logo) {
        try {
          await televerserImage("organizations", organisation.idOrganization, logo);
        } catch (erreur) {
          setMessage(`Compte créé, mais le logo n'a pas pu être enregistré : ${erreur.message}`);
          return;
        }
      }

      navigate("/organisations/" + organisation.idOrganization);
    } catch (erreur) {
      setMessage(inscriptionCreee
        ? connexionEtablie
          ? `Compte créé et connecté, mais une opération a échoué : ${erreur.message}`
          : `Compte créé, mais la connexion automatique a échoué : ${erreur.message}`
        : erreur.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <form className="formulaire" onSubmit={envoyer} noValidate>
      <PhotoInscription type="organizations" fichier={logo} onChange={setLogo} />
      <Champ label="Nom de l'organisation" name="name" valeur={form.name} onChange={changer} erreur={erreurs.name} />
      <Champ label="Email professionnel" name="email" type="email" valeur={form.email} onChange={changer} erreur={erreurs.email} />

      <div className="deux-colonnes">
        <Champ label="Mot de passe" name="password" type="password" valeur={form.password} onChange={changer} erreur={erreurs.password} />
        <Champ label="Confirmer le mot de passe" name="confirmation" type="password" valeur={form.confirmation} onChange={changer} erreur={erreurs.confirmation} />
      </div>

      <div className="deux-colonnes">
        <Champ label="Téléphone (+216)" name="phone" type="tel" valeur={form.phone} onChange={changer} erreur={erreurs.phone} placeholder="12 345 678" />
        <Champ label="Site web (facultatif)" name="website" valeur={form.website} onChange={changer} erreur={erreurs.website} placeholder="https://www.organisation.com" />
      </div>

      <div className="deux-colonnes">
        <Champ label="Secteur d'activité" name="sector" options={secteurs} valeur={form.sector} onChange={changer} erreur={erreurs.sector} />
        <Champ label="Taille de l'organisation" name="organizationSize" options={tailles} valeur={form.organizationSize} onChange={changer} erreur={erreurs.organizationSize} />
      </div>

      <Champ label="Adresse" name="address" valeur={form.address} onChange={changer} erreur={erreurs.address} />

      <div className="deux-colonnes">
        <Champ label="Pays" name="country" valeur={form.country} onChange={changer} erreur={erreurs.country} placeholder="Ex. Tunisie" />
        <Champ label="Ville" name="city" valeur={form.city} onChange={changer} erreur={erreurs.city} placeholder="Ex. Tunis" />
      </div>

      <Champ label="Description" name="description" type="textarea" valeur={form.description} onChange={changer} erreur={erreurs.description} maxLength={2000} placeholder="Présentez votre organisation..." />

      {message && <p className="erreur">{message}</p>}

      {compteCree ? (
        <p>
          <Link className="lien" to={connecte ? "/modifier-organisation" : "/login"}>
            {connecte ? "Accéder à la modification du profil" : "Se connecter"}
          </Link>
        </p>
      ) : (
        <button type="submit" className="btn" disabled={envoi}>
          {envoi ? "Création du compte..." : "Créer mon compte"}
        </button>
      )}
    </form>
  );
}

export default FormOrganisation;
