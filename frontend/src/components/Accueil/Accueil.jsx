import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import Offre from "../Offre/Offre";
import { villes, contrats, modes, niveaux } from "../Data/Listes";
import styles from "./Accueil.module.css";
import hero from "../../assets/images/hero.svg";

function Accueil() {
  const [offres, setOffres] = useState([]);
  const [favoris, setFavoris] = useState(() => new Set());
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");
  const [ville, setVille] = useState("");
  const [contrat, setContrat] = useState("");
  const [mode, setMode] = useState("");
  const [niveau, setNiveau] = useState("");

  useEffect(() => {
    api("/offers")
      .then((donnees) => setOffres(donnees))
      .catch((e) => setErreur(e.message))
      .finally(() => setChargement(false));
  }, []);

  const resultats = offres.filter((offre) => {
    const texte = (offre.title + " " + offre.organization?.name + " " + (offre.skills || []).join(" ")).toLowerCase();

    return (
      texte.includes(recherche.toLowerCase()) &&
      (ville === "" || offre.city === ville) &&
      (contrat === "" || offre.contractType === contrat) &&
      (mode === "" || offre.workMode === mode) &&
      (niveau === "" || offre.studyLevel === niveau)
    );
  });
  const resultatsTries = [...resultats].sort(
    (a, b) => Number(favoris.has(b.idOffer)) - Number(favoris.has(a.idOffer))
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
    <main className={styles.accueil}>
      <section className={styles.hero}>
        <div className={styles.contenu}>
          <span className={styles.sousTitre}>Votre prochaine opportunité vous attend !</span>

          <h1>
            Connect. Build. <br />
            <span>Launch.</span>
          </h1>

          <p>
            Trouvez les bonnes opportunités. Valorisez vos compétences.
            Construisez votre avenir avec DevOnDeck.
          </p>

          <div className={styles.actions}>
            <Link to="/offres" className="btn">Explorer les opportunités</Link>
            <Link to="/developpeurs" className="btn btn-secondaire">Voir les développeurs</Link>
          </div>
        </div>

        <img src={hero} alt="Illustration DevOnDeck" className={styles.image} />
      </section>

      <section className={styles.avantages}>
        <div className={styles.avantage}>
          <span></span>
          <h3>Des offres variées</h3>
          <p>Trouvez le poste qui correspond à vos compétences.</p>
        </div>

        <div className={styles.avantage}>
          <span></span>
          <h3>Des profils qualifiés</h3>
          <p>Les organisations découvrent les meilleurs développeurs.</p>
        </div>

        <div className={styles.avantage}>
          <span></span>
          <h3>Postulez en un clic</h3>
          <p>Suivez l’état de vos candidatures en temps réel.</p>
        </div>
      </section>

      <section className={styles.offres}>
        <div className={styles.enteteOffres}>
          <h2>Découvrez nos dernières opportunités</h2>
          <p>Explorez les offres qui correspondent à vos compétences et trouvez votre prochaine aventure professionnelle.</p>
        </div>

        <div className={styles.resultatsLayout}>
          <aside className={styles.sidebar}>
            <h3>Filtrer les offres</h3>
            <div className={styles.filtres}>
              <div className={styles.champFiltre}>
                <label htmlFor="recherche-offres">Recherche</label>
                <input
                  id="recherche-offres"
                  type="search"
                  value={recherche}
                  onChange={(e) => setRecherche(e.target.value)}
                  placeholder="Offre, organisation ou compétence..."
                />
              </div>

              <div className={styles.champFiltre}>
                <label htmlFor="ville-offres">Ville</label>
                <select id="ville-offres" value={ville} onChange={(e) => setVille(e.target.value)}>
                  <option value="">Toutes les villes</option>
                  {villes.map((v) => <option key={v}>{v}</option>)}
                </select>
              </div>

              <div className={styles.champFiltre}>
                <label htmlFor="contrat-offres">Type de contrat</label>
                <select id="contrat-offres" value={contrat} onChange={(e) => setContrat(e.target.value)}>
                  <option value="">Tous les contrats</option>
                  {contrats.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>

              <div className={styles.champFiltre}>
                <label htmlFor="mode-offres">Mode de travail</label>
                <select id="mode-offres" value={mode} onChange={(e) => setMode(e.target.value)}>
                  <option value="">Tous les modes</option>
                  {modes.map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>

              <div className={styles.champFiltre}>
                <label htmlFor="niveau-offres">Niveau d'étude</label>
                <select id="niveau-offres" value={niveau} onChange={(e) => setNiveau(e.target.value)}>
                  <option value="">Tous les niveaux</option>
                  {niveaux.map((n) => <option key={n}>{n}</option>)}
                </select>
              </div>
            </div>
          </aside>

          <div className={styles.zoneResultats}>
            {!chargement && !erreur && (
              <p className={styles.compteur}>
                <strong>{resultats.length} offre(s)</strong> correspondant à vos critères
              </p>
            )}

            {chargement && <p className={styles.message}>Chargement des offres...</p>}
            {!chargement && erreur && <p className={`${styles.message} ${styles.erreur}`}>{erreur}</p>}

            {!chargement && !erreur && (
              resultats.length > 0 ? (
                <div className={styles.grilleOffres}>
                  {resultatsTries.map((offre) => (
                    <Offre
                      key={offre.idOffer}
                      offre={offre}
                      estFavori={favoris.has(offre.idOffer)}
                      onBasculerFavori={basculerFavori}
                    />
                  ))}
                </div>
              ) : (
                <p className={styles.message}>Aucune offre trouvée</p>
              )
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Accueil;
