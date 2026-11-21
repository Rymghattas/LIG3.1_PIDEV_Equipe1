
import { Link, NavLink } from "react-router-dom";
import {
  Code2,
  BriefcaseBusiness,
  Users,
  Info,
  Bell
} from "lucide-react";

import "./Navbar.css";

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="nav-inner">

        <Link to="/" className="brand">
          <span className="brand-mark">
            <Code2 size={25} />
          </span>
          <span>Dev<span>Connect</span></span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/">Accueil</NavLink>

          <NavLink to="/offers">
            <BriefcaseBusiness size={16} />
            Offres
          </NavLink>

          <NavLink to="/developers">
            <Users size={16} />
            Développeurs
          </NavLink>

          <a href="#about">
            <Info size={16} />
            À propos
          </a>
        </nav>

        <div className="nav-actions">
          <button className="icon-btn" aria-label="Notifications">
            <Bell size={19} />
          </button>

          <Link
            className="btn btn-outline nav-login"
            to="/apply/demo"
          >
            Connexion
          </Link>

          <Link className="btn nav-signup" to="/apply/demo">
            Inscription
          </Link>
        </div>

      </div>
    </header>
  );
}
