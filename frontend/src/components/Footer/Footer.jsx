
import { Link } from "react-router-dom";
import {
  Code2,
  Earth,
  Users,
  CirclePlay
} from "lucide-react";

import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer" id="about">

      <div className="container footer-inner">

        <div>
          <Link to="/" className="brand">
            <span className="brand-mark">
              <Code2 />
            </span>

            <span>Dev<span>Connect</span></span>
          </Link>

          <p>Connect. Build. Launch.</p>
        </div>

        <div className="footer-links">
          <Link to="/offers">Offres</Link>
          <Link to="/developers">Développeurs</Link>
          <a href="#about">À propos</a>
          <a href="#privacy">Confidentialité</a>
        </div>

        <div className="socials">
          <a href="#github" aria-label="Github"><Earth /></a>
          <a href="#linkedin" aria-label="LinkedIn"><Users /></a>
          <a href="#youtube" aria-label="Youtube"><CirclePlay /></a>
        </div>

      </div>

      <div className="copyright">
        © 2026 DevConnect. Tous droits réservés.
      </div>

    </footer>
  );
}
