import styles from "./Footer.module.css";

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        <div>
          <h2>
            Dev<span>OnDeck</span>
          </h2>
          <p>Connect. Build. Launch.</p>
        </div>

        <div>
          <h3>Contactez-nous</h3>
          <p>📧 contact@devondeck.com</p>
          <p>📍 Tunisie</p>
        </div>
      </div>

      <div className={styles.copyright}>© 2026 DevOnDeck - Tous droits réservés.</div>
    </footer>
  );
}

export default Footer;
