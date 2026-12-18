
import { useState } from "react";
import { api } from "../../api";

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
        <div>
            <h3>Donner une évaluation</h3>

            <form onSubmit={envoyerEvaluation}>

                <p>Votre note :</p>

                <div>
                    {[1, 2, 3, 4, 5].map((etoile) => (
                        <button
                            key={etoile}
                            type="button"
                            onClick={() => setRating(etoile)}
                            style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                fontSize: "28px",
                                color: etoile <= rating ? "orange" : "gray"
                            }}
                        >
                            ★
                        </button>
                    ))}
                </div>

                <p>Votre commentaire :</p>

                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Écrivez votre avis..."
                    rows="4"
                    maxLength="1000"
                />

                {erreur && <p style={{ color: "red" }}>{erreur}</p>}

                {message && <p style={{ color: "green" }}>{message}</p>}

                <button type="submit" disabled={chargement}>
                    {chargement ? "Envoi..." : "Envoyer l'évaluation"}
                </button>

            </form>
        </div>
    );
}

export default EvaluationForm;
