
import { useState } from "react";
import { api } from "../../api";
import styles from "./EvaluationForm.module.css";

function EvaluationForm({ developerId, onSuccess }) {

    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [erreur, setErreur] = useState("");
    const [message, setMessage] = useState("");
    const [chargement, setChargement] = useState(false);

    async function envoyerEvaluation(e) {
        e.preventDefault();

        setErreur("");
        setMessage("");

        if (rating < 1 || rating > 5) {
            setErreur("Veuillez choisir une note entre 1 et 5 étoiles.");
            return;
        }

        if (!comment.trim()) {
            setErreur("Veuillez écrire un commentaire.");
            return;
        }

        try {
            setChargement(true);

            await api(
                `/evaluations/developer/${developerId}`,
                "POST",
                {
                    rating: rating,
                    comment: comment
                }
            );

            setMessage("Votre évaluation a été envoyée. Elle sera publiée après validation par l'administrateur.");

            setRating(0);
            setComment("");

            if (onSuccess) {
                onSuccess();
            }

        } catch (error) {
            setErreur(error.message);
        } finally {
            setChargement(false);
        }
    }

    return (
        <section className={styles.formulaire} aria-labelledby="titre-evaluation">
            <h3 id="titre-evaluation" className={styles.titre}>Donner une évaluation</h3>
            <p className={styles.introduction}>
                Partagez votre expérience avec la communauté DevOnDeck.
            </p>

            <form className={styles.form} onSubmit={envoyerEvaluation}>
                <fieldset className={styles.note}>
                    <legend>Votre note</legend>
                    <div className={styles.etoiles} role="group" aria-label="Note sur 5 étoiles">
                    {[1, 2, 3, 4, 5].map((etoile) => (
                        <button
                            key={etoile}
                            type="button"
                            onClick={() => setRating(etoile)}
                            className={`${styles.etoile} ${etoile <= rating ? styles.etoileActive : ""}`}
                            aria-label={`${etoile} ${etoile === 1 ? "étoile" : "étoiles"}`}
                            aria-pressed={etoile === rating}
                        >
                            ★
                        </button>
                    ))}
                    </div>
                    <span className={styles.aideNote}>
                        {rating > 0 ? `${rating}/5 sélectionnée` : "Sélectionnez une note de 1 à 5"}
                    </span>
                </fieldset>

                <label className={styles.label} htmlFor={`evaluation-comment-${developerId}`}>
                    Votre commentaire
                </label>
                <textarea
                    id={`evaluation-comment-${developerId}`}
                    className={styles.commentaire}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Écrivez votre avis..."
                    rows={4}
                    maxLength={1000}
                />
                <span className={styles.compteur}>{comment.length}/1000 caractères</span>

                {erreur && <p className={styles.erreur} role="alert">{erreur}</p>}

                {message && <p className={styles.message} role="status">{message}</p>}

                <button className={styles.bouton} type="submit" disabled={chargement}>
                    {chargement ? "Envoi en cours..." : "Envoyer mon évaluation"}
                </button>
            </form>
        </section>
    );
}

export default EvaluationForm;
