
import { useEffect, useState } from "react";
import { api } from "../../api";
import EvaluationsAdmin from "../Evaluation/EvaluationsAdmin";
function Admin() {
  const [developpeurs, setDeveloppeurs] = useState([]);
  const [organisations, setOrganisations] = useState([]);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  async function chargerDonnees() {
    setErreur("");

    try {
      const [listeDeveloppeurs, listeOrganisations] = await Promise.all([
        api("/developers"),
        api("/organizations"),
      ]);

      setDeveloppeurs(listeDeveloppeurs);
      setOrganisations(listeOrganisations);
    } catch (e) {
      setErreur(e.message);
    }
  }

  useEffect(() => {
    chargerDonnees();
  }, []);

  async function supprimerDeveloppeur(dev) {
    setErreur("");
    setMessage("");

    try {
      await api("/developers/" + dev.idDeveloper, "DELETE");

      setDeveloppeurs((liste) =>
        liste.filter((d) => d.idDeveloper !== dev.idDeveloper)
      );

      setMessage("Le compte de " + dev.fullName + " a été supprimé.");
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function supprimerOrganisation(org) {
    setErreur("");
    setMessage("");

    try {
      await api("/organizations/" + org.idOrganization, "DELETE");

      setOrganisations((liste) =>
        liste.filter((o) => o.idOrganization !== org.idOrganization)
      );

      setMessage("Le compte de " + org.name + " a été supprimé.");
    } catch (e) {
      setErreur(e.message);
    }
  }

  return (
    <div className="page page-etroite">
      <h1 className="titre-page">
        Espace <span>administrateur</span>
      </h1>

      <p className="sous-titre-page">
        Consultez et gérez les comptes de la plateforme.
      </p>

      {message && <p className="succes">{message}</p>}
      {erreur && <p className="erreur">{erreur}</p>}

      <div className="stats">
        <div>
          <strong>{developpeurs.length}</strong>
          Développeurs
        </div>

        <div>
          <strong>{organisations.length}</strong>
          Organisations
        </div>
      </div>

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

      <div className="carte" style={{ marginTop: 25 }}>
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

      <div className="carte" style={{ marginTop: 25 }}>
        <EvaluationsAdmin />
      </div>
    </div>
  );
}

export default Admin;
