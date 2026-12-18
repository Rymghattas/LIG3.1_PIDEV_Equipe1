
import { useEffect, useState } from "react";
import { api } from "../../api";

function EvaluationsAdmin() {

    const [evaluations, setEvaluations] = useState([]);
    const [erreur, setErreur] = useState("");
    const [message, setMessage] = useState("");
    const [chargement, setChargement] = useState(true);

    async function chargerEvaluations() {
        try {
            setChargement(true);
            setErreur("");

            const resultat = await api("/evaluations/admin/pending");

            setEvaluations(resultat);

        } catch (error) {
            setErreur(error.message);
        } finally {
            setChargement(false);
        }
    }

    useEffect(() => {
        chargerEvaluations();
    }, []);

    async function approuver(id) {
        try {
            setErreur("");
            setMessage("");

            await api(`/evaluations/admin/${id}/approve`, "PUT");

            setMessage("Évaluation approuvée avec succès.");

            chargerEvaluations();

        } catch (error) {
            setErreur(error.message);
        }
    }

    async function refuser(id) {
        try {
            setErreur("");
            setMessage("");

            await api(`/evaluations/admin/${id}/reject`, "PUT");

            setMessage("Évaluation refusée avec succès.");

            chargerEvaluations();

        } catch (error) {
            setErreur(error.message);
        }
    }

    if (chargement) {
        return <p>Chargement des évaluations...</p>;
    }

    return (
        <div>
            <h2>Gestion des évaluations</h2>

            {erreur && (
                <p style={{ color: "red" }}>{erreur}</p>
            )}

            {message && (
                <p style={{ color: "green" }}>{message}</p>
            )}

            {evaluations.length === 0 ? (
                <p>Aucune évaluation en attente.</p>
            ) : (

                evaluations.map((evaluation) => (

                    <div
                        key={evaluation.idEvaluation}
                        style={{
                            border: "1px solid #ccc",
                            padding: "15px",
                            marginBottom: "15px",
                            borderRadius: "8px"
                        }}
                    >

                        <p>
                            <strong>Développeur :</strong>{" "}
                            {evaluation.developer?.fullName || "Non disponible"}
                        </p>

                        <p>
                            <strong>Évaluateur :</strong>{" "}
                            {evaluation.reviewer?.email || "Non disponible"}
                        </p>

                        <p>
                            <strong>Note :</strong>{" "}
                            {"⭐".repeat(evaluation.rating)}
                        </p>

                        <p>
                            <strong>Commentaire :</strong>{" "}
                            {evaluation.comment}
                        </p>

                        <button
                            onClick={() => approuver(evaluation.idEvaluation)}
                        >
                            Approuver
                        </button>

                        {" "}

                        <button
                            onClick={() => refuser(evaluation.idEvaluation)}
                        >
                            Refuser
                        </button>

                    </div>

                ))

            )}
        </div>
    );
}

export default EvaluationsAdmin;
