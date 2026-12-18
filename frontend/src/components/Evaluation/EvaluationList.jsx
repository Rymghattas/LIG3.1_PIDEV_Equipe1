
import { useEffect, useState } from "react";
import { api } from "../../api";

function EvaluationList({ developerId }) {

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

        if (developerId) {
            chargerEvaluations();
        }

    }, [developerId]);

    if (chargement) {
        return <p>Chargement des évaluations...</p>;
    }

    if (erreur) {
        return <p style={{ color: "red" }}>{erreur}</p>;
    }

    return (
        <div>
            <h3>Évaluations des développeurs</h3>

            {evaluations.length === 0 ? (
                <p>Aucune évaluation pour le moment.</p>
            ) : (

                evaluations.map((evaluation) => (

                    <div key={evaluation.idEvaluation}>

                        <p>
                            Note :
                            {" "}
                            <span style={{ color: "orange" }}>
                                {"★".repeat(evaluation.rating)}
                            </span>
                            <span style={{ color: "gray" }}>
                                {"☆".repeat(5 - evaluation.rating)}
                            </span>
                        </p>

                        <p>{evaluation.comment}</p>

                        <hr />

                    </div>

                ))

            )}
        </div>
    );
}

export default EvaluationList;
