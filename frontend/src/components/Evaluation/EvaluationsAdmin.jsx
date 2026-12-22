import { useEffect, useState } from "react";
import { api } from "../../api";
import styles from "./EvaluationsAdmin.module.css";

function EvaluationsAdmin() {
    const [evaluationsEnAttente, setEvaluationsEnAttente] = useState([]);
    const [evaluationsPubliees, setEvaluationsPubliees] = useState([]);
    const [evaluationsRefusees, setEvaluationsRefusees] = useState([]);
    const [erreur, setErreur] = useState("");
    const [message, setMessage] = useState("");
    const [chargement, setChargement] = useState(true);
    const [enCours, setEnCours] = useState(null);

    async function chargerEvaluations() {
        try {
            const [attente, publiees, refusees] = await Promise.all([
                api("/evaluations/admin/pending"),
                api("/evaluations/admin/approved"),
                api("/evaluations/admin/rejected")
            ]);

            setEvaluationsEnAttente(attente);
            setEvaluationsPubliees(publiees);
            setEvaluationsRefusees(refusees);
        } catch (error) {
            setErreur(error.message);
        } finally {
            setChargement(false); // seulement au premier chargement
        }
    }

    useEffect(() => {
        chargerEvaluations();
    }, []);

    function reinitialiser() {
        setErreur("");
        setMessage("");
    }

    // R5 : approbation (confirmation si des alertes existent)
    async function approuver(evaluation) {
        const alertes = evaluation.alertes || [];

        if (
            alertes.length > 0 &&
            !window.confirm(
                "Cette évaluation a des alertes :\n\n- " +
                alertes.join("\n- ") +
                "\n\nL'approuver quand même ?"
            )
        ) {
            return;
        }

        reinitialiser();
        setEnCours(evaluation.idEvaluation);

        try {
            await api(`/evaluations/admin/${evaluation.idEvaluation}/approve`, "PUT");
            setMessage("Évaluation approuvée : elle est désormais visible sur le profil.");
            await chargerEvaluations();
        } catch (error) {
            setErreur(error.message);
        } finally {
            setEnCours(null);
        }
    }

    async function refuser(id) {
        reinitialiser();
        setMessage("");
        setEnCours(id);

        try {
            await api(`/evaluations/admin/${id}/reject`, "PUT");
            setMessage("Évaluation refusée.");
            await chargerEvaluations();
        } catch (error) {
            setErreur(error.message);
        } finally {
            setEnCours(null);
        }
    }

    async function supprimer(id) {
        if (!window.confirm("Supprimer définitivement cette évaluation ?")) return;

        reinitialiser();
        setEnCours(id);

        try {
            await api(`/evaluations/admin/${id}`, "DELETE");
            setMessage("Évaluation supprimée avec succès.");
            await chargerEvaluations();
        } catch (error) {
            setErreur(error.message);
        } finally {
            setEnCours(null);
        }
    }

    const styleBouton = {
        border: "none",
        padding: "10px 18px",
        borderRadius: "7px",
        cursor: "pointer",
        fontWeight: "500",
        fontSize: "15px"
    };

    function afficherEvaluation(evaluation, type) {
        const id = evaluation.idEvaluation;
        const occupe = enCours === id;
        const alertes = evaluation.alertes || [];

        return (
            <div
                key={id}
                style={{
                    border: "1px solid " + (alertes.length > 0 ? "#fb923c" : "#fed7aa"),
                    borderLeft: "4px solid var(--evaluation-accent)",
                    padding: "18px",
                    marginBottom: "14px",
                    borderRadius: "10px",
                    background: "var(--evaluation-surface)",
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
                    <span className={styles.etoilesEvaluation}>
                        {"★".repeat(evaluation.rating || 0)}
                    </span>{" "}
                    ({evaluation.rating}/5)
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

                {/* Alertes automatiques */}
                {type === "pending" && alertes.length > 0 && (
                    <div
                        style={{
                            background: "var(--evaluation-surface)",
                            border: "1px solid var(--evaluation-accent)",
                            borderRadius: "8px",
                            padding: "10px 14px",
                            margin: "10px 0",
                            color: "var(--evaluation-ink)",
                            fontSize: "15px"
                        }}
                    >
                        <strong>⚠ Alertes de modération</strong>
                        <ul style={{ margin: "6px 0 0", paddingLeft: "18px" }}>
                            {alertes.map((a) => (
                                <li key={a}>{a}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Motif de refus (historique) */}
                {type === "rejected" && (
                    <div
                        style={{
                            background: "#f8eeee",
                            borderRadius: "8px",
                            padding: "10px 14px",
                            margin: "10px 0",
                            color: "#984747",
                            fontSize: "15px"
                        }}
                    >
                        <strong>Motif du refus :</strong> {evaluation.motifRefus || "Non renseigné"}
                        {evaluation.dateModeration && (
                            <span>
                                {" "}
                                (le {new Date(evaluation.dateModeration).toLocaleDateString("fr-FR")})
                            </span>
                        )}
                    </div>
                )}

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
                                disabled={occupe}
                                onClick={() => approuver(evaluation)}
                                style={{
                                    ...styleBouton,
                                    background: "var(--evaluation-accent)",
                                    color: "var(--evaluation-ink)",
                                }}
                            >
                                Approuver
                            </button>

                            <button
                                disabled={occupe}
                                onClick={() => refuser(id)}
                                style={{ ...styleBouton, background: "#eeeef2", color: "#444" }}
                            >
                                Refuser
                            </button>
                        </>
                    )}

                    {type !== "pending" && (
                        <button
                            disabled={occupe}
                            onClick={() => supprimer(id)}
                            style={{ ...styleBouton, background: "#f3eeee", color: "#984747" }}
                        >
                            Supprimer
                        </button>
                    )}
                </div>
            </div>
        );
    }

    function section(titre, liste, type, vide) {
        return (
            <section style={{ marginTop: "30px" }}>
                <h3 style={{ color: "var(--evaluation-ink)", fontSize: "19px" }}>
                    {titre} ({liste.length})
                </h3>

                {liste.length === 0 ? (
                    <p style={{ color: "#888" }}>{vide}</p>
                ) : (
                    liste.map((e) => afficherEvaluation(e, type))
                )}
            </section>
        );
    }

    if (chargement) {
        return <p className={styles.chargement}>Chargement des évaluations...</p>;
    }

    return (
        <div className={styles.evaluations}>
            <h2 style={{ color: "var(--evaluation-ink)", marginBottom: "15px" }}>
                Gestion des évaluations
            </h2>

            {erreur && <p style={{ color: "#984747" }}>{erreur}</p>}
            {message && <p style={{ color: "var(--evaluation-ink)" }}>{message}</p>}

            {section(
                "Évaluations en attente",
                evaluationsEnAttente,
                "pending",
                "Aucune évaluation en attente."
            )}

            {section(
                "Évaluations publiées",
                evaluationsPubliees,
                "published",
                "Aucune évaluation publiée."
            )}

            {section(
                "Évaluations refusées",
                evaluationsRefusees,
                "rejected",
                "Aucune évaluation refusée."
            )}
        </div>
    );
}

export default EvaluationsAdmin;