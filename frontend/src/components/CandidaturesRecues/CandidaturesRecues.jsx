import { useEffect, useState } from "react";
import { api } from "../../api";
import Candidature from "../Candidature/Candidature";

function CandidaturesRecues({ user }) {
  // Chaque élément : { offre, candidatures: [...] }
  const [groupes, setGroupes] = useState([]);
  const [filtreOffre, setFiltreOffre] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  // 1) les offres de l'organisation
  // 2) les candidatures de chaque offre
  useEffect(() => {
    async function charger() {
      try {
        const mesOffres = await api("/offers/organization/" + user.idOrganization);
        const resultat = await Promise.all(
          mesOffres.map(async (offre) => ({
            offre,
            candidatures: await api("/applications/offer/" + offre.idOffer),
          }))
        );
        setGroupes(resultat);
      } catch (e) {
        setErreur(e.message);
      } finally {
        setChargement(false);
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
        status: statut,
      });
      const candidatureMiseAJour = {
        ...modifiee,
        compatibilityScore: candidature.compatibilityScore,
        hasCoverLetterPdf: candidature.hasCoverLetterPdf,
        coverLetter: candidature.coverLetter,
      };
      setGroupes(
        groupes.map((g) => ({
          ...g,
          candidatures: g.candidatures.map((c) =>
            c.idApplication === candidatureMiseAJour.idApplication ? candidatureMiseAJour : c
          ),
        }))
      );
      setMessage(
        "La candidature de " + candidature.developer.fullName +
        (statut === "ACCEPTEE" ? " a été acceptée." : " a été refusée.")
      );
    } catch (e) {
      setErreur(e.message);
    }
  }

  const toutes = groupes.flatMap((g) => g.candidatures);
  const compter = (statut) => toutes.filter((c) => c.status === statut).length;

  // Offres à afficher (filtre par offre) avec leurs candidatures (filtre par statut)
  const groupesAffiches = groupes
    .filter((g) => filtreOffre === "" || String(g.offre.idOffer) === filtreOffre)
    .map((g) => ({
      ...g,
      candidatures: g.candidatures.filter((c) => filtreStatut === "" || c.status === filtreStatut),
    }));

  return (
    <div className="page">
      <h1 className="titre-page">
        Candidatures <span>reçues</span>
      </h1>
      <p className="sous-titre-page">
        Consultez les candidatures reçues pour chacune de vos offres et examinez les profils.
      </p>

      <div className="stats">
        <div><strong>{toutes.length}</strong>Total</div>
        <div><strong>{compter("EN_ATTENTE")}</strong>En attente</div>
        <div><strong>{compter("ACCEPTEE")}</strong>Acceptées</div>
        <div><strong>{compter("REFUSEE")}</strong>Refusées</div>
      </div>

      <div className="filtres">
        <select value={filtreOffre} onChange={(e) => setFiltreOffre(e.target.value)}>
          <option value="">Toutes les offres</option>
          {groupes.map((g) => (
            <option key={g.offre.idOffer} value={g.offre.idOffer}>{g.offre.title}</option>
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
      {chargement && <p className="vide">Chargement des candidatures...</p>}

      {/* Une carte par offre */}
      {groupesAffiches.map((g) => (
        <div className="carte" key={g.offre.idOffer} style={{ marginBottom: 20 }}>
          <h2>
            {g.offre.title}{" "}
            {g.offre.urgent && <span className="badge-urgent">Urgent</span>}{" "}
            <small>({g.candidatures.length} candidature(s))</small>
          </h2>

          {g.candidatures.map((c) => (
            <Candidature key={c.idApplication} candidature={c} onChangerStatut={changerStatut} />
          ))}

          {g.candidatures.length === 0 && <p className="vide">Aucune candidature pour cette offre.</p>}
        </div>
      ))}

      {!chargement && !erreur && groupes.length === 0 && (
        <p className="vide">Vous n'avez publié aucune offre.</p>
      )}
    </div>
  );
}

export default CandidaturesRecues;
