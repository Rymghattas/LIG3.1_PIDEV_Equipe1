import { useEffect, useState } from "react";
import { api } from "../../api";

const MOTIFS = [
    {
        id: "injure",
        label: "Propos injurieux ou diffamatoires (R3)",
        texte: "Le commentaire contient des propos injurieux ou diffamatoires."
    },
    {
        id: "coordonnees",
        label: "Coordonnées personnelles ou liens (R2)",
        texte: "Le commentaire contient des coordonnées personnelles ou des liens externes."
    },
    {
        id: "horsSujet",
        label: "Hors sujet, non professionnel (R4)",
        texte: "Le commentaire ne porte pas sur le travail ou le comportement professionnel du développeur."
    },
    {
        id: "insuffisant",
        label: "Avis non justifié (R4)",
        texte: "L'avis n'est pas suffisamment justifié pour être publié."
    },
    { id: "autre", label: "Autre motif", texte: "" }
];

function EvaluationsAdmin() {
    const [evaluationsEnAttente, setEvaluationsEnAttente] = useState([]);
    const [evaluationsPubliees, setEvaluationsPubliees] = useState([]);
    const [evaluationsRefusees, setEvaluationsRefusees] = useState([]);
    const [erreur, setErreur] = useState("");
    const [message, setMessage] = useState("");
    const [chargement, setChargement] = useState(true);
    const [enCours, setEnCours] = useState(null);

    // Formulaire de refus
    const [refusId, setRefusId] = useState(null);
    const [motifChoisi, setMotifChoisi] = useState("injure");
    const [motifTexte, setMotifTexte] = useState(MOTIFS[0].texte);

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

    function ouvrirRefus(evaluation) {
        reinitialiser();
        setRefusId(evaluation.idEvaluation);
        setMotifChoisi(MOTIFS[0].id);
        setMotifTexte(MOTIFS[0].texte);
    }

    function changerMotif(id) {
        setMotifChoisi(id);
        setMotifTexte(MOTIFS.find((m) => m.id === id).texte);
    }

    // R6 : refus motivé obligatoire
    async function confirmerRefus(id) {
        const motif = motifTexte.trim();

        if (motif.length < 10) {
            setErreur("Le motif de refus est obligatoire (10 caractères minimum).");
            return;
        }

        setErreur("");
        setMessage("");
        setEnCours(id);

        try {
            await api(`/evaluations/admin/${id}/reject`, "PUT", { motif });
            setMessage("Évaluation refusée. Le motif a été enregistré.");
            setRefusId(null);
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
        padding: "9px 16px",
        borderRadius: "7px",
        cursor: "pointer",
        fontWeight: "500",
        fontSize: "13px"
    };

    function afficherEvaluation(evaluation, type) {
        const id = evaluation.idEvaluation;
        const occupe = enCours === id;
        const alertes = evaluation.alertes || [];

        return (
            <div
                key={id}
                style={{
                    border: "1px solid " + (alertes.length > 0 ? "#e9c27a" : "#e8e7ed"),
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
                    {"⭐".repeat(evaluation.rating || 0)} ({evaluation.rating}/5)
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
                            background: "#fff6e5",
                            border: "1px solid #f0d9a8",
                            borderRadius: "8px",
                            padding: "10px 14px",
                            margin: "10px 0",
                            color: "#8a5a00",
                            fontSize: "13px"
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
                            fontSize: "13px"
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

                {/* Formulaire de refus */}
                {type === "pending" && refusId === id && (
                    <div
                        style={{
                            background: "#f6f5fa",
                            borderRadius: "8px",
                            padding: "14px",
                            margin: "12px 0"
                        }}
                    >
                        <label style={{ fontSize: "13px", fontWeight: "600" }}>
                            Règle non respectée
                        </label>
                        <select
                            value={motifChoisi}
                            onChange={(e) => changerMotif(e.target.value)}
                            style={{ display: "block", width: "100%", margin: "6px 0 10px", padding: "8px" }}
                        >
                            {MOTIFS.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.label}
                                </option>
                            ))}
                        </select>

                        <label style={{ fontSize: "13px", fontWeight: "600" }}>
                            Motif du refus (obligatoire)
                        </label>
                        <textarea
                            value={motifTexte}
                            onChange={(e) => setMotifTexte(e.target.value)}
                            rows={3}
                            maxLength={500}
                            style={{ display: "block", width: "100%", margin: "6px 0 10px", padding: "8px" }}
                        />

                        <div style={{ display: "flex", gap: "9px" }}>
                            <button
                                disabled={occupe}
                                onClick={() => confirmerRefus(id)}
                                style={{ ...styleBouton, background: "#984747", color: "white" }}
                            >
                                Confirmer le refus
                            </button>
                            <button
                                onClick={() => setRefusId(null)}
                                style={{ ...styleBouton, background: "#eeeef2", color: "#444" }}
                            >
                                Annuler
                            </button>
                        </div>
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
                    {type === "pending" && refusId !== id && (
                        <>
                            <button
                                disabled={occupe}
                                onClick={() => approuver(evaluation)}
                                style={{ ...styleBouton, background: "#5146a5", color: "white" }}
                            >
                                Approuver
                            </button>

                            <button
                                disabled={occupe}
                                onClick={() => ouvrirRefus(evaluation)}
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
                <h3 style={{ color: "#5146a5", fontSize: "17px" }}>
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
        return <p>Chargement des évaluations...</p>;
    }

    return (
        <div>
            <h2 style={{ color: "#29263d", marginBottom: "15px" }}>
                Gestion des évaluations
            </h2>

            {/* Règles de modération */}
            <details
                style={{
                    background: "#f6f5fa",
                    borderRadius: "10px",
                    padding: "12px 16px",
                    marginBottom: "15px"
                }}
            >
                <summary style={{ cursor: "pointer", fontWeight: "600", color: "#29263d" }}>
                    Règles de modération
                </summary>
                <ul style={{ margin: "10px 0 0", paddingLeft: "20px", color: "#555", lineHeight: 1.7 }}>
                    <li><strong>R1</strong> : commentaire de 10 à 1000 caractères.</li>
                    <li><strong>R2</strong> : aucun lien, email ni numéro de téléphone.</li>
                    <li><strong>R3</strong> : aucun propos injurieux ou diffamatoire.</li>
                    <li><strong>R4</strong> : avis professionnel et justifié.</li>
                    <li><strong>R5</strong> : seule une évaluation en attente peut être modérée.</li>
                    <li><strong>R6</strong> : tout refus doit être motivé.</li>
                </ul>
            </details>

            {erreur && <p style={{ color: "#984747" }}>{erreur}</p>}
            {message && <p style={{ color: "#5146a5" }}>{message}</p>}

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