
import { useEffect, useState } from "react";
import { api } from "../../api";

function EvaluationsAdmin() {
    const [evaluationsEnAttente, setEvaluationsEnAttente] = useState([]);
    const [evaluationsPubliees, setEvaluationsPubliees] = useState([]);
    const [erreur, setErreur] = useState("");
    const [message, setMessage] = useState("");
    const [chargement, setChargement] = useState(true);

    async function chargerEvaluations() {
        try {
            setChargement(true);
            setErreur("");

            const [attente, publiees] = await Promise.all([
                api("/evaluations/admin/pending"),
                api("/evaluations/admin/approved")
            ]);

            setEvaluationsEnAttente(attente);
            setEvaluationsPubliees(publiees);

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
            await chargerEvaluations();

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
            await chargerEvaluations();

        } catch (error) {
            setErreur(error.message);
        }
    }

    // Suppression directe sans confirmation
    async function supprimer(id) {
        try {
            setErreur("");
            setMessage("");

            await api(`/evaluations/admin/${id}`, "DELETE");

            setMessage("Évaluation supprimée avec succès.");
            await chargerEvaluations();

        } catch (error) {
            setErreur(error.message);
        }
    }

    const styleBouton = {
        border: "none",
        padding: "9px 16px",
        borderRadius: "7px",
        cursor: "pointer",
        fontWeight: "500",
        fontSize: "13px"
    };

    function afficherEvaluation(evaluation, type) {
        return (
            <div
                key={evaluation.idEvaluation}
                style={{
                    border: "1px solid #e8e7ed",
                    padding: "18px",
                    marginBottom: "14px",
                    borderRadius: "10px",
                    background: "#fff",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.025)"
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
                    {"⭐".repeat(evaluation.rating || 0)}
                    {" "}({evaluation.rating}/5)
                </p>

                <p>
                    <strong>Commentaire :</strong>{" "}
                    {evaluation.comment || "Aucun commentaire"}
                </p>

                <p>
                    <strong>Date :</strong>{" "}
                    {evaluation.dateEvaluation
                        ? new Date(evaluation.dateEvaluation).toLocaleDateString("fr-FR")
                        : "Non disponible"}
                </p>

                <p>
                    <strong>Statut :</strong>{" "}
                    <span style={{ color: "#666", fontWeight: "500" }}>
                        {evaluation.status}
                    </span>
                </p>

                <div
                    style={{
                        display: "flex",
                        gap: "9px",
                        flexWrap: "wrap",
                        marginTop: "15px"
                    }}
                >
                    {type === "pending" && (
                        <>
                            <button
                                onClick={() => approuver(evaluation.idEvaluation)}
                                style={{
                                    ...styleBouton,
                                    background: "#5146a5",
                                    color: "white"
                                }}
                            >
                                Approuver
                            </button>

                            <button
                                onClick={() => refuser(evaluation.idEvaluation)}
                                style={{
                                    ...styleBouton,
                                    background: "#eeeef2",
                                    color: "#444"
                                }}
                            >
                                Refuser
                            </button>
                        </>
                    )}

                    <button
                        onClick={() => supprimer(evaluation.idEvaluation)}
                        style={{
                            ...styleBouton,
                            background: "#f3eeee",
                            color: "#984747"
                        }}
                    >
                        Supprimer
                    </button>
                </div>
            </div>
        );
    }

    if (chargement) {
        return <p>Chargement des évaluations...</p>;
    }

    return (
        <div>
            <h2 style={{ color: "#29263d", marginBottom: "25px" }}>
                Gestion des évaluations
            </h2>

            {erreur && (
                <p style={{ color: "#984747" }}>{erreur}</p>
            )}

            {message && (
                <p style={{ color: "#5146a5" }}>{message}</p>
            )}

            {/* Évaluations en attente */}
            <section style={{ marginTop: "25px" }}>
                <h3 style={{ color: "#5146a5", fontSize: "17px" }}>
                    Évaluations en attente ({evaluationsEnAttente.length})
                </h3>

                {evaluationsEnAttente.length === 0 ? (
                    <p style={{ color: "#888" }}>
                        Aucune évaluation en attente.
                    </p>
                ) : (
                    evaluationsEnAttente.map((evaluation) =>
                        afficherEvaluation(evaluation, "pending")
                    )
                )}
            </section>

            {/* Évaluations publiées */}
            <section style={{ marginTop: "30px" }}>
                <h3 style={{ color: "#5146a5", fontSize: "17px" }}>
                    Évaluations publiées ({evaluationsPubliees.length})
                </h3>

                {evaluationsPubliees.length === 0 ? (
                    <p style={{ color: "#888" }}>
                        Aucune évaluation publiée.
                    </p>
                ) : (
                    evaluationsPubliees.map((evaluation) =>
                        afficherEvaluation(evaluation, "published")
                    )
                )}
            </section>
        </div>
    );
}

export default EvaluationsAdmin;
