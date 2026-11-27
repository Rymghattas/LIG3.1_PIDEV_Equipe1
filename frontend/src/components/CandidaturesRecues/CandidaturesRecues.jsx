import { useEffect, useState } from "react";
import { api } from "../../api";
import Candidature from "../Candidature/Candidature";

function CandidaturesRecues({ user }) {
  const [candidatures, setCandidatures] = useState([]);
  const [offres, setOffres] = useState([]);
  const [filtreOffre, setFiltreOffre] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  // 1) les offres de l'organisation  
  // 2) les candidatures de chaque offre
  useEffect(() => {
    async function charger() {
      try {
        const mesOffres = await api("/offers/organization/" + user.idOrganization);
        const groupes = await Promise.all(
          mesOffres.map((offre) => api("/applications/offer/" + offre.idOffer))
        );
        setOffres(mesOffres);
        setCandidatures(groupes.flat());
      } catch (e) {
        setErreur(e.message);
      }
    }
    charger();
  }, [user]);

  // Accepter ou refuser une candidature
  async function changerStatut(candidature, statut) {
    setErreur("");
    setMessage("");
    try {
      const modifiee = await api("/applications/" + candidature.idApplication, "PUT", {
        coverLetter: candidature.coverLetter,
        status: statut,
      });
      setCandidatures(
        candidatures.map((c) => (c.idApplication === modifiee.idApplication ? modifiee : c))
      );
      setMessage(statut === "ACCEPTEE"
        ? "La candidature de " + candidature.developer.fullName + " a été acceptée."
        : "La candidature de " + candidature.developer.fullName + " a été refusée.");
    } catch (e) {
      setErreur(e.message);
    }
  }

  const affichees = candidatures.filter(
    (c) =>
      (filtreOffre === "" || String(c.offer.idOffer) === filtreOffre) &&
      (filtreStatut === "" || c.status === filtreStatut)
  );
  const compter = (statut) => candidatures.filter((c) => c.status === statut).length;

  return (
    <div className="page">
      <h1 className="titre-page">
        Gestion des <span>candidatures</span>
      </h1>
      <p className="sous-titre-page">Consultez les candidatures reçues pour vos offres.</p>

      <div className="stats">
        <div><strong>{candidatures.length}</strong>Total</div>
        <div><strong>{compter("EN_ATTENTE")}</strong>En attente</div>
        <div><strong>{compter("ACCEPTEE")}</strong>Acceptées</div>
        <div><strong>{compter("REFUSEE")}</strong>Refusées</div>
      </div>

      <div className="carte">
        <div className="filtres">
          <select value={filtreOffre} onChange={(e) => setFiltreOffre(e.target.value)}>
            <option value="">Toutes les offres</option>
            {offres.map((offre) => (
              <option key={offre.idOffer} value={offre.idOffer}>{offre.title}</option>
            ))}
          </select>

          <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="EN_ATTENTE">En attente</option>
            <option value="ACCEPTEE">Acceptées</option>
            <option value="REFUSEE">Refusées</option>
          </select>
        </div>

        {message && <p className="succes">{message}</p>}
        {erreur && <p className="erreur">{erreur}</p>}

        {affichees.map((c) => (
          <Candidature key={c.idApplication} candidature={c} onChangerStatut={changerStatut} />
        ))}

        {affichees.length === 0 && !erreur && <p className="vide">Aucune candidature trouvée.</p>}
      </div>
    </div>
  );
}

export default CandidaturesRecues;
