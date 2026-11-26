import { Link } from "react-router-dom";
import styles from "./Accueil.module.css";
import hero from "../../assets/images/hero.svg";

function Accueil() {
  return (
    <main className={styles.accueil}>
      <section className={styles.hero}>
        <div className={styles.contenu}>
          <span className={styles.sousTitre}>⚡ Votre prochaine opportunité vous attend !</span>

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
          <span>💼</span>
          <h3>Des offres variées</h3>
          <p>Trouvez le poste qui correspond à vos compétences.</p>
        </div>

        <div className={styles.avantage}>
          <span>👩‍💻</span>
          <h3>Des profils qualifiés</h3>
          <p>Les organisations découvrent les meilleurs développeurs.</p>
        </div>

        <div className={styles.avantage}>
          <span>🚀</span>
          <h3>Postulez en un clic</h3>
          <p>Suivez l’état de vos candidatures en temps réel.</p>
        </div>
      </section>
    </main>
  );
}

export default Accueil;
