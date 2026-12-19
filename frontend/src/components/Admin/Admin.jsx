
import { useEffect, useState } from "react";
import { api } from "../../api";
import EvaluationsAdmin from "../Evaluation/EvaluationsAdmin";

function Admin() {
  const [developpeurs, setDeveloppeurs] = useState([]);
  const [organisations, setOrganisations] = useState([]);
  const [offres, setOffres] = useState([]);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [ongletActif, setOngletActif] = useState("developpeurs");

  async function chargerDonnees() {
    setErreur("");

    try {
      const [
        listeDeveloppeurs,
        listeOrganisations,
        listeOffres,
      ] = await Promise.all([
        api("/developers"),
        api("/organizations"),
        api("/offers/publiees"),
      ]);

      setDeveloppeurs(listeDeveloppeurs);
      setOrganisations(listeOrganisations);
      setOffres(listeOffres);
    } catch (e) {
      setErreur(e.message);
    }
  }

  useEffect(() => {
    chargerDonnees();
  }, []);

  async function supprimerDeveloppeur(dev) {
    if (!window.confirm("Supprimer définitivement le compte de " + dev.fullName + " ?")) return;

      setErreur("");
      setMessage("");

      try {
        await api("/admin/developers/" + dev.idDeveloper, "DELETE");
        await chargerDonnees();   // recharge aussi les compteurs
        setMessage("Le compte de " + dev.fullName + " a été supprimé.");
      } catch (e) {
        setErreur(e.message);
      }
      }

  async function supprimerOrganisation(org) {
    if (!window.confirm(
    "Supprimer définitivement " + org.name + " ainsi que toutes ses offres ?"
     )) return;

    setErreur("");
    setMessage("");

    try {
      await api("/admin/organizations/" + org.idOrganization, "DELETE");
      await chargerDonnees();   // les offres de l'organisation ont disparu aussi
      setMessage("Le compte de " + org.name + " a été supprimé.");
    } catch (e) {
      setErreur(e.message);
    }
  }

  const styleOnglet = (nom) => ({
    padding: "10px 16px",
    border: "1px solid #d8dce8",
    borderRadius: "8px",
    cursor: "pointer",
    background: ongletActif === nom ? "#5146a5" : "#ffffff",
    color: ongletActif === nom ? "#ffffff" : "#444",
    fontWeight: ongletActif === nom ? "600" : "500",
    whiteSpace: "nowrap",
  });

  return (
    <div className="page">
      <h1 className="titre-page">
        Espace <span>administrateur</span>
      </h1>

      <p className="sous-titre-page">
        Consultez et gérez les comptes et les offres de la plateforme.
      </p>

      {message && <p className="succes">{message}</p>}
      {erreur && <p className="erreur">{erreur}</p>}

      {/* Statistiques */}
      <div
        className="stats"
        style={{
          maxWidth: "850px",
          margin: "25px auto",
          justifyContent: "center",
        }}
      >
        <div>
          <strong>{developpeurs.length}</strong>
          Développeurs
        </div>

        <div>
          <strong>{organisations.length}</strong>
          Organisations
        </div>

        <div>
          <strong>{offres.length}</strong>
          Offres publiées
        </div>
      </div>

      {/* Les boutons de navigation */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "10px",
          flexWrap: "wrap",
          maxWidth: "1100px",
          margin: "25px auto 20px",
        }}
      >
        <button
          style={styleOnglet("developpeurs")}
          onClick={() => {
            setOngletActif("developpeurs");
            setMessage("");
            setErreur("");
          }}
        >
          Développeurs ({developpeurs.length})
        </button>

        <button
          style={styleOnglet("organisations")}
          onClick={() => {
            setOngletActif("organisations");
            setMessage("");
            setErreur("");
          }}
        >
          Organisations ({organisations.length})
        </button>

        <button
          style={styleOnglet("offres")}
          onClick={() => {
            setOngletActif("offres");
            setMessage("");
            setErreur("");
          }}
        >
          Offres publiées ({offres.length})
        </button>

        <button
          style={styleOnglet("evaluations")}
          onClick={() => {
            setOngletActif("evaluations");
            setMessage("");
            setErreur("");
          }}
        >
          Gestion des évaluations
        </button>
      </div>

      {/* Liste des développeurs */}
      {ongletActif === "developpeurs" && (
        <div className="carte">
          <h2>Développeurs ({developpeurs.length})</h2>

          {developpeurs.map((d) => (
            <div className="ligne" key={d.idDeveloper}>
              <div>
                <strong>{d.fullName}</strong>
                <small>{d.email}</small>
              </div>

              <button
                className="btn btn-petit btn-danger"
                onClick={() => supprimerDeveloppeur(d)}
              >
                Supprimer
              </button>
            </div>
          ))}

          {developpeurs.length === 0 && (
            <p className="vide">Aucun développeur.</p>
          )}
        </div>
      )}

      {/* Liste des organisations */}
      {ongletActif === "organisations" && (
        <div className="carte">
          <h2>Organisations ({organisations.length})</h2>

          {organisations.map((o) => (
            <div className="ligne" key={o.idOrganization}>
              <div>
                <strong>{o.name}</strong>
                <small>{o.email}</small>
              </div>

              <button
                className="btn btn-petit btn-danger"
                onClick={() => supprimerOrganisation(o)}
              >
                Supprimer
              </button>
            </div>
          ))}

          {organisations.length === 0 && (
            <p className="vide">Aucune organisation.</p>
          )}
        </div>
      )}

      {/* Liste des offres publiées */}
      {ongletActif === "offres" && (
        <div>
          <h2 style={{ marginBottom: "20px" }}>
            Offres publiées ({offres.length})
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "20px",
              width: "100%",
            }}
          >
            {offres.map((offre) => (
              <article
                key={offre.idOffer}
                style={{
                  background: "white",
                  border: "1px solid #e5e2ef",
                  borderRadius: "18px",
                  padding: "22px",
                  boxShadow: "0 5px 18px rgba(52, 37, 118, 0.05)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                {/* Titre et organisation */}
                <div>
                  {offre.urgent && (
                    <span className="badge-urgent">Urgent</span>
                  )}

                  <h3
                    style={{
                      color: "#22204d",
                      fontSize: "19px",
                      fontWeight: "800",
                      margin: "5px 0",
                    }}
                  >
                    {offre.title}
                  </h3>

                  <p style={{ color: "#777", margin: 0 }}>
                    {offre.organization?.name || "Organisation non renseignée"}
                  </p>
                </div>

                {/* Informations principales */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "12px",
                    color: "#777",
                    fontSize: "14px",
                  }}
                >
                  <span>📍 {offre.city || "Non précisée"}</span>
                  <span>💼 {offre.contractType || "Non précisé"}</span>
                  <span>🏢 {offre.workMode || "Non précisé"}</span>
                </div>

                {/* Description */}
                <p
                  style={{
                    color: "#666",
                    lineHeight: "1.6",
                    margin: 0,
                    flex: 1,
                  }}
                >
                  {offre.description || "Aucune description disponible."}
                </p>

                {/* Autres informations */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    color: "#777",
                    fontSize: "13px",
                  }}
                >
                  <span>
                    Niveau d'études : {offre.studyLevel || "Non renseigné"}
                  </span>

                  <span>
                    Date de publication :{" "}
                    {offre.publicationDate
                      ? new Date(offre.publicationDate).toLocaleDateString("fr-FR")
                      : "Non renseignée"}
                  </span>

                  {offre.deadline && (
                    <span>
                      Date limite :{" "}
                      {new Date(offre.deadline).toLocaleDateString("fr-FR")}
                    </span>
                  )}
                </div>

                {/* Statut */}
                <div
                  style={{
                    borderTop: "1px solid #f0eef6",
                    paddingTop: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      background: "#e8f7ef",
                      color: "#218653",
                      padding: "6px 12px",
                      borderRadius: "20px",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    {offre.status}
                  </span>

                  {offre.urgent && (
                    <span style={{ color: "#d97706", fontSize: "13px" }}>
                      Offre urgente
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>

          {offres.length === 0 && (
            <p className="vide">Aucune offre publiée.</p>
          )}
        </div>
      )}

      {/* Gestion des évaluations */}
      {ongletActif === "evaluations" && (
        <div className="carte">
          <EvaluationsAdmin />
        </div>
      )}
    </div>
  );
}

export default Admin;
