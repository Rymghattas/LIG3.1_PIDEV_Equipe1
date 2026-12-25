import { useEffect, useRef, useState } from "react";
import { Building2, Camera, User } from "lucide-react";
import { erreurImage } from "./imageUtils";
import styles from "./PhotoInscription.module.css";

export default function PhotoInscription({ type, fichier, onChange }) {
  const [erreur, setErreur] = useState("");
  const [apercu, setApercu] = useState("");
  const input = useRef(null);
  const urlApercu = useRef("");
  const estDeveloppeur = type === "developers";
  const Icone = estDeveloppeur ? User : Building2;
  const nomImage = estDeveloppeur ? "Photo de profil" : "Logo de l'organisation";

  useEffect(() => {
    return () => {
      if (urlApercu.current) URL.revokeObjectURL(urlApercu.current);
    };
  }, []);

  function changerApercu(nouvelleImage) {
    if (urlApercu.current) URL.revokeObjectURL(urlApercu.current);
    urlApercu.current = nouvelleImage ? URL.createObjectURL(nouvelleImage) : "";
    setApercu(urlApercu.current);
  }

  function choisirImage(e) {
    const nouvelleImage = e.target.files?.[0] || null;
    e.target.value = "";
    setErreur("");

    if (!nouvelleImage) return;

    const validation = erreurImage(nouvelleImage);
    if (validation) {
      changerApercu(null);
      setErreur(validation);
      onChange(null);
      return;
    }

    changerApercu(nouvelleImage);
    onChange(nouvelleImage);
  }

  function retirerImage() {
    changerApercu(null);
    setErreur("");
    if (input.current) input.current.value = "";
    onChange(null);
  }

  return (
    <div className={styles.bloc}>
      <button
        type="button"
        className={styles.image}
        onClick={() => input.current?.click()}
        aria-label={`Ajouter ${nomImage.toLowerCase()} (facultatif)`}
      >
        {apercu ? <img src={apercu} alt={`Aperçu : ${nomImage.toLowerCase()}`} /> : <Icone size={52} />}
        <span className={styles.camera}><Camera size={17} /></span>
      </button>
      <div className={styles.texte}>
        <strong>{nomImage} (facultatif)</strong>
        <span>JPG ou PNG, 5 Mo maximum</span>
        {fichier && <span>{fichier.name}</span>}
        {fichier && (
          <button type="button" className={styles.retirer} onClick={retirerImage}>
            Retirer
          </button>
        )}
      </div>
      <input
        ref={input}
        className={styles.input}
        type="file"
        accept="image/jpeg,image/png"
        onChange={choisirImage}
      />
      {erreur && <p className="erreur">{erreur}</p>}
    </div>
  );
}
