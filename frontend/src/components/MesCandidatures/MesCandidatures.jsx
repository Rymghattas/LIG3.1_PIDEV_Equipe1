import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import { statuts } from "../Data/Listes";

function MesCandidatures({ user }) {
  const [candidatures, setCandidatures] = useState([]);
  const [filtre, setFiltre] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api("/applications/developer/" + user.idDeveloper)
      .then((donnees) => setCandidatures(donnees))
      .catch((e) => setErreur(e.message));
  }, [user]);

  const affichees = candidatures.filter((c) => filtre === "" || c.status === filtre);
  const compter = (statut) => candidatures.filter((c) => c.status === statut).length;

  return (
    <div className="page">
      <h1 className="titre-page">
        Mes <span>candidatures</span>
      </h1>
      <p className="sous-titre-page">Retrouvez les offres auxquelles vous avez postulé et suivez leur statut.</p>

      <div className="stats">
        <div><strong>{candidatures.length}</strong>Total</div>
        <div><strong>{compter("EN_ATTENTE")}</strong>En attente</div>
        <div><strong>{compter("ACCEPTEE")}</strong>Acceptées</div>
        <div><strong>{compter("REFUSEE")}</strong>Refusées</div>
      </div>

      <div className="carte">
        <div className="filtres">
          <select value={filtre} onChange={(e) => setFiltre(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="EN_ATTENTE">En attente</option>
            <option value="ACCEPTEE">Acceptées</option>
            <option value="REFUSEE">Refusées</option>
          </select>
        </div>

        {erreur && <p className="erreur">{erreur}</p>}

        {affichees.map((c) => (
          <div className="ligne" key={c.idApplication}>
            <div>
              <Link to={"/offres/" + c.offer.idOffer} className="lien">{c.offer.title}</Link>
              <small>
                {c.offer.organization?.name} · postulé le{" "}
                {new Date(c.applicationDate).toLocaleDateString("fr-FR")}
              </small>
            </div>
            <span className={"statut " + c.status}>{statuts[c.status] || c.status}</span>
          </div>
        ))}

        {affichees.length === 0 && !erreur && (
          <div className="vide">
            <p>Aucune candidature pour le moment.</p>
            <Link to="/offres" className="lien">Découvrir les offres</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default MesCandidatures;
