import { useRef, useState } from "react";
import { Camera, User, Building2 } from "lucide-react";
import { API_URL } from "../../api";
import styles from "./PhotoProfil.module.css";

export default function PhotoProfil({ type, id }) {
  const url = `${API_URL}/images/${type}/${id}`;
  const [version, setVersion] = useState(0);
  const [aPhoto, setAPhoto] = useState(true);
  const [erreur, setErreur] = useState("");
  const input = useRef(null);
  const Icone = type === "developers" ? User : Building2;

  async function envoyer(e) {
    const fichier = e.target.files[0];
    e.target.value = "";
    if (!fichier) return;

    setErreur("");
    try {
      // saghar el photo : 800 px au maximum
      const image = await createImageBitmap(fichier);
      const ratio = Math.min(1, 800 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * ratio);
      canvas.height = Math.round(image.height * ratio);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      const petite = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));

      const data = new FormData();
      data.append("image", petite, "photo.png");
      await appeler({ method: "POST", body: data });
    } catch {
      setErreur("Impossible de lire cette image.");
    }
  }

  async function appeler(options) {
    setErreur("");
    try {
      const res = await fetch(url, { ...options, credentials: "include" });
      if (!res.ok) {
        const corps = await res.json().catch(() => null);
        throw new Error(corps?.message || `Erreur ${res.status}`);
      }
      setAPhoto(true);
      setVersion((v) => v + 1); // recharge la photo
    } catch (err) {
      setErreur(err.message);
    }
  }

  return (
    <div className={styles.bloc}>
      <div className={styles.cadre}>
        <button
          type="button"
          className={styles.rond}
          onClick={() => input.current.click()}
          aria-label="Changer la photo"
        >
          {aPhoto ? (
            <img
              src={`${url}?v=${version}`}
              alt="Photo de profil"
              onError={() => setAPhoto(false)}
            />
          ) : (
            <Icone size={56} />
          )}
        </button>

        <button
          type="button"
          className={styles.camera}
          onClick={() => input.current.click()}
          aria-label="Ajouter une photo"
        >
          <Camera size={18} />
        </button>
      </div>

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png"
        onChange={envoyer}
        style={{ display: "none" }}
      />

      {aPhoto && (
        <button type="button" className={styles.supprimer} onClick={() => appeler({ method: "DELETE" })}>
          Supprimer la photo
        </button>
      )}

      {erreur && <p className={styles.erreur}>{erreur}</p>}
    </div>
  );
}