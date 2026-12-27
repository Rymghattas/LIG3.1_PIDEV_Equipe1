
import { useEffect, useState } from "react";
import { api } from "../../api";
import styles from "./EvaluationList.module.css";

function EvaluationList({ developerId, user }) {

    const [evaluations, setEvaluations] = useState([]);
    const [erreur, setErreur] = useState("");
    const [chargement, setChargement] = useState(true);

    useEffect(() => {

        async function chargerEvaluations() {
            try {
                setChargement(true);
                setErreur("");

                const resultat = await api(
                    `/evaluations/developer/${developerId}`
                );

                setEvaluations(resultat);

            } catch (error) {
                setErreur(error.message);
            } finally {
                setChargement(false);
            }
        }

        if (user && developerId) {
            chargerEvaluations();
        }

    }, [developerId, user]);

    if (!user) {
        return (
            <section className={styles.liste} aria-labelledby="titre-evaluations-developpeur">
                <h3 id="titre-evaluations-developpeur" className={styles.titre}>
                    Évaluations des développeurs
                </h3>
                <p className={styles.vide}>
                    Connectez-vous pour consulter les évaluations.
                </p>
            </section>
        );
    }

    if (chargement) {
        return <p className={styles.etat}>Chargement des évaluations...</p>;
    }

    if (erreur) {
        return <p className={styles.erreur} role="alert">{erreur}</p>;
    }

    return (
        <section className={styles.liste} aria-labelledby="titre-evaluations-developpeur">
            <h3 id="titre-evaluations-developpeur" className={styles.titre}>
                Évaluations des développeurs
            </h3>

            {evaluations.length === 0 ? (
                <p className={styles.vide}>Aucune évaluation pour le moment.</p>
            ) : (
                <div className={styles.elements}>
                    {evaluations.map((evaluation) => (
                        <article className={styles.evaluation} key={evaluation.idEvaluation}>
                            <div className={styles.entete}>
                                <span
                                    className={styles.etoiles}
                                    role="img"
                                    aria-label={`Note : ${evaluation.rating} sur 5`}
                                >
                                    {"★".repeat(evaluation.rating)}
                                    {"☆".repeat(5 - evaluation.rating)}
                                </span>
                                <span className={styles.note}>{evaluation.rating}/5</span>
                            </div>
                            <p className={styles.commentaire}>{evaluation.comment}</p>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default EvaluationList;
