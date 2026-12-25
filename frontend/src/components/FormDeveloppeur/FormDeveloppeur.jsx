import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api";
import Champ from "../Champ/Champ";
import { langages } from "../Data/Listes";
import PhotoInscription from "../PhotoProfil/PhotoInscription";
import { televerserImage } from "../PhotoProfil/imageUtils";

function FormDeveloppeur({ setUser }) {
  const [form, setForm] = useState({
    fullName: "", email: "", password: "", confirmation: "", birthDate: "", phone: "",
    bio: "", education: "", experience: "", linkedin: "", github: "", frameworks: "",
  });
  const [technologies, setTechnologies] = useState([]);
  const [cv, setCv] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [erreurs, setErreurs] = useState({});
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [compteCree, setCompteCree] = useState(false);
  const [connecte, setConnecte] = useState(false);
  const navigate = useNavigate();

  function changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Coche / décoche un langage
  function choisirLangage(langage) {
    if (technologies.includes(langage)) {
      setTechnologies(technologies.filter((l) => l !== langage));
    } else {
      setTechnologies([...technologies, langage]);
    }
  }

  function valider() {
    const e = {};
    if (form.fullName.trim().length < 2) e.fullName = "Saisissez au moins 2 caractères.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = "Saisissez une adresse e-mail valide.";
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.password))
      /*1. (?=.*[A-Za-z]): le mot de passe doit contenir au moins une lettre.
       2. (?=.*\d): le mot de passe doit contenir au moins un chiffre.
      3. .{8,}: le mot de passe doit contenir au moins 8 caractères.*/ 
      {
      e.password = "Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.";
    }
    if (form.confirmation !== form.password) e.confirmation = "Les mots de passe ne correspondent pas.";
    /* password = Mariem123
     confirmation = Mariem123 
     ok*/
    if (form.birthDate === "") e.birthDate = "Ce champ est obligatoire.";
    else if (new Date(form.birthDate) > new Date()) e.birthDate = "La date ne peut pas être dans le futur.";
    if (form.phone.replace(/\D/g, "").length !== 8) e.phone = "Saisissez un numéro tunisien de 8 chiffres.";
    /*- \D: ay caractère moch chiffre.
     - g: global, ya3ni kol les caractères non numériques.
    - replace: tna7i les caractères eli mahoumch chiffres.*/
    /*baad l 12 345 678 ==>  12345678*/
    if (technologies.length === 0) e.technologies = "Choisissez au moins un langage.";
    if (form.linkedin && !/^https?:\/\/.+/.test(form.linkedin)) e.linkedin = "Le lien doit commencer par http:// ou https://.";
    if (form.github && !/^https?:\/\/.+/.test(form.github)) e.github = "Le lien doit commencer par http:// ou https://.";
    /*- cv: est-ce que utilisateur attaché fichier?
     - cv.name: esm fichier.
     - pdf|doc|docx: formats autorisés.
     - i: ma yfar9ch bin majuscules w minuscules.*/
    if (cv && !/\.(pdf|doc|docx)$/i.test(cv.name)) e.cv = "Le CV doit être au format PDF, DOC ou DOCX.";
    else if (cv && cv.size > 5 * 1024 * 1024) e.cv = "Le CV ne doit pas dépasser 5 Mo.";
    /*1024 * 1024: conversion vers Mo.*/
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
      const developpeur = await api("/auth/register/developer", "POST", {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        birthDate: form.birthDate,
        phone: "+216 " + form.phone.trim(),
        bio: form.bio,
        education: form.education,
        experience: form.experience,
        linkedin: form.linkedin,
        github: form.github,
        frameworks: form.frameworks,
        technologies: technologies,
      });
      inscriptionCreee = true;
      setCompteCree(true);

      const session = await api("/auth/login", "POST", {
        email: form.email.trim(),
        password: form.password,
      });
      connexionEtablie = true;
      setUser({ ...session, role: "DEVELOPPEUR" });
      setConnecte(true);

      if (photo) {
        try {
          await televerserImage("developers", developpeur.idDeveloper, photo);
        } catch (erreur) {
          setMessage(`Compte créé, mais la photo n'a pas pu être enregistrée : ${erreur.message}`);
          return;
        }
      }

      if (cv) {
        const donnees = new FormData();
        donnees.append("file", cv);
        await api("/developers/" + developpeur.idDeveloper + "/cv", "POST", donnees);
      }

      navigate("/developpeurs/" + developpeur.idDeveloper);
    } catch (erreur) {
      setMessage(inscriptionCreee
        ? connexionEtablie
          ? `Compte créé et connecté, mais le CV n'a pas pu être enregistré : ${erreur.message}`
          : `Compte créé, mais la connexion automatique a échoué : ${erreur.message}`
        : erreur.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <form className="formulaire" onSubmit={envoyer} noValidate>
      <PhotoInscription type="developers" fichier={photo} onChange={setPhoto} />
      <Champ label="Nom complet" name="fullName" valeur={form.fullName} onChange={changer} erreur={erreurs.fullName} />
      <Champ label="Email" name="email" type="email" valeur={form.email} onChange={changer} erreur={erreurs.email} />

      <div className="deux-colonnes">
        <Champ label="Mot de passe" name="password" type="password" valeur={form.password} onChange={changer} erreur={erreurs.password} />
        <Champ label="Confirmer le mot de passe" name="confirmation" type="password" valeur={form.confirmation} onChange={changer} erreur={erreurs.confirmation} />
      </div>

      <div className="deux-colonnes">
        <Champ label="Date de naissance" name="birthDate" type="date" valeur={form.birthDate} onChange={changer} erreur={erreurs.birthDate} />
        <Champ label="Téléphone (+216)" name="phone" type="tel" valeur={form.phone} onChange={changer} erreur={erreurs.phone} placeholder="12 345 678" />
      </div>

      <label>
        Langages de programmation préférés
        <div className="cases">
          {langages.map((langage) => (
            <label key={langage}>
              <input
                type="checkbox"
                checked={technologies.includes(langage)}
                onChange={() => choisirLangage(langage)}
              />
              {langage}
            </label>
          ))}
        </div>
        {erreurs.technologies && <span className="erreur">{erreurs.technologies}</span>}
      </label>

      <Champ label="Bio (facultatif)" name="bio" type="textarea" valeur={form.bio} onChange={changer} maxLength={255} placeholder="Présentez-vous en quelques mots" />
      <Champ label="Niveau d'étude (facultatif)" name="education" valeur={form.education} onChange={changer} placeholder="Ex. Licence, Master" />
      <Champ label="Expériences (facultatif)" name="experience" type="textarea" valeur={form.experience} onChange={changer} maxLength={2000} />
      <Champ label="Frameworks préférés (facultatif)" name="frameworks" valeur={form.frameworks} onChange={changer} placeholder="Ex. React, Spring Boot" />

      <div className="deux-colonnes">
        <Champ label="LinkedIn (facultatif)" name="linkedin" valeur={form.linkedin} onChange={changer} erreur={erreurs.linkedin} placeholder="https://linkedin.com/in/..." />
        <Champ label="GitHub (facultatif)" name="github" valeur={form.github} onChange={changer} erreur={erreurs.github} placeholder="https://github.com/..." />
      </div>

      <label>
        CV (PDF ou Word, facultatif)
        <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setCv(e.target.files[0] || null)} />
        {erreurs.cv && <span className="erreur">{erreurs.cv}</span>}
      </label>

      {message && <p className="erreur">{message}</p>}

      {compteCree ? (
        <p>
          <Link className="lien" to={connecte ? "/modifier-developer" : "/login"}>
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

export default FormDeveloppeur;
