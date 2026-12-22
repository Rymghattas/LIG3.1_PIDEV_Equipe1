import { useEffect, useState } from "react";
import { api } from "../../api";
import Offre from "../Offre/Offre";
import { villes, contrats, modes, niveaux } from "../Data/Listes";
import styles from "./Offres.module.css";

function Offres({ user }) {
  const [offres, setOffres] = useState([]);
  const [favoris, setFavoris] = useState(() => new Set());
  const [matching, setMatching] = useState({});
  const [chargement, setChargement] = useState(true);
  const [chargementMatching, setChargementMatching] = useState(false);
  const [erreur, setErreur] = useState("");

  // Filtres
  const [recherche, setRecherche] = useState("");
  const [ville, setVille] = useState("");
  const [contrat, setContrat] = useState("");
  const [mode, setMode] = useState("");
  const [niveau, setNiveau] = useState("");

  // Chargement des offres depuis le backend
  useEffect(() => {
    async function chargerOffres() {
      try {
        const donnees = await api("/offers");
        const associations = await api("/offer-skills");
        const competencesParOffre = {};

        associations.forEach((association) => {
          const offerId = association.offer?.idOffer;
          const skillName = association.skill?.name;
          if (!offerId || !skillName) return;
          if (!competencesParOffre[offerId]) competencesParOffre[offerId] = [];
          if (!competencesParOffre[offerId].includes(skillName)) {
            competencesParOffre[offerId].push(skillName);
          }
        });

        setOffres(donnees.map((offre) => ({
          ...offre,
          skills: competencesParOffre[offre.idOffer] || [],
        })));

        if (user?.role === "DEVELOPPEUR" && user.idDeveloper) {
          setChargementMatching(true);
          try {
            const resultats = await api(
              "/matching/developer/" + user.idDeveloper
            );
            setMatching(Object.fromEntries(
              resultats.map((resultat) => [resultat.offerId, resultat])
            ));
          } catch (e) {
            setErreur(e.message);
          } finally {
            setChargementMatching(false);
          }
        }
      } catch (e) {
        setErreur(e.message);
      } finally {
        setChargement(false);
      }
    }

    chargerOffres();
  }, [user]);

  // Offres qui correspondent aux filtres
  const resultats = offres
    .filter((offre) => {
    const texte = (offre.title + " " + offre.organization?.name + " " + (offre.skills || []).join(" ")).toLowerCase();

    return (
      texte.includes(recherche.toLowerCase()) &&
      (ville === "" || offre.city === ville) &&
      (contrat === "" || offre.contractType === contrat) &&
      (mode === "" || offre.workMode === mode) &&
      (niveau === "" || offre.studyLevel === niveau)
    );
  })
    // Les offres urgentes apparaissent en premier
    .sort((a, b) =>
      Number(favoris.has(b.idOffer)) - Number(favoris.has(a.idOffer)) ||
      Number(b.urgent) - Number(a.urgent)
    );

  function basculerFavori(idOffer) {
    setFavoris((favorisActuels) => {
      const prochainsFavoris = new Set(favorisActuels);
      if (prochainsFavoris.has(idOffer)) {
        prochainsFavoris.delete(idOffer);
      } else {
        prochainsFavoris.add(idOffer);
      }
      return prochainsFavoris;
    });
  }

  return (
    <div className={`page ${styles.page}`}>
      <h1 className="titre-page">
        Trouvez le poste qui vous <span>correspond</span>
      </h1>
      <p className="sous-titre-page">Explorez les offres et trouvez votre prochaine aventure professionnelle.</p>

      <div className="filtres">
        <input
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher une offre, une organisation, une compétence..."
        />

        <select value={ville} onChange={(e) => setVille(e.target.value)}>
          <option value="">Toutes les villes</option>
          {villes.map((v) => <option key={v}>{v}</option>)}
        </select>

        <select value={contrat} onChange={(e) => setContrat(e.target.value)}>
          <option value="">Type de contrat</option>
          {contrats.map((c) => <option key={c}>{c}</option>)}
        </select>

        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="">Mode de travail</option>
          {modes.map((m) => <option key={m}>{m}</option>)}
        </select>

        <select value={niveau} onChange={(e) => setNiveau(e.target.value)}>
          <option value="">Niveau d'étude</option>
          {niveaux.map((n) => <option key={n}>{n}</option>)}
        </select>
      </div>

      <p className="sous-titre-page" style={{ textAlign: "left" }}>
        <strong>{resultats.length} opportunité(s)</strong>
      </p>

      {chargement && <p className="vide">Chargement des offres...</p>}
      {erreur && <p className="vide erreur">{erreur}</p>}

      <div className={styles.grille}>
        {resultats.map((offre) => (
          <Offre
            key={offre.idOffer}
            offre={offre}
            matching={matching[offre.idOffer]}
            chargementMatching={chargementMatching}
            estFavori={favoris.has(offre.idOffer)}
            onBasculerFavori={basculerFavori}
          />
        ))}
      </div>

      {!chargement && !erreur && resultats.length === 0 && (
        <p className="vide">Aucune offre trouvée. Essayez d'autres critères.</p>
      )}
    </div>
  );
}

export default Offres;
