import { Link, NavLink, useNavigate } from "react-router-dom";
import style from "./Header.module.css";
import logo from "../../assets/logos/logo.svg";

function Header({ user, setUser }) {
  const navigate = useNavigate();
  const role = user?.role;

  function actif({ isActive }) {
    return isActive ? style.active : "";
  }

  function deconnexion() {
    setUser(null);
    navigate("/");
  }

  // Lien "Profil" : chaque rôle a sa propre page
  let lienProfil = "/login";
  if (role === "DEVELOPPEUR") lienProfil = "/developpeurs/" + user.idDeveloper;
  if (role === "ORGANISATION") lienProfil = "/organisations/" + user.idOrganization;

  return (
    <header className={style.header}>
      <Link to="/" className={style.logo}>
        <img src={logo} alt="Logo DevOnDeck" />
        <span>
          Dev<strong>OnDeck</strong>
        </span>
      </Link>

      <nav className={style.nav}>
        <NavLink to="/" end className={actif}>Accueil</NavLink>

        {role === "DEVELOPPEUR" && <NavLink to="/offres" className={actif}>Opportunités</NavLink>}
        {role !== "ADMIN" && <NavLink to="/developpeurs" className={actif}>Développeurs</NavLink>}

        {role === "DEVELOPPEUR" && <NavLink to="/candidatures" className={actif}>Mes candidatures</NavLink>}

        {role === "ORGANISATION" && <NavLink to="/publier" className={actif}>Publier une offre</NavLink>}
        {role === "ORGANISATION" && (
          <NavLink to="/candidatures-recues" className={actif}>Candidatures reçues</NavLink>
        )}

        {(role === "DEVELOPPEUR" || role === "ORGANISATION") && (
          <NavLink to={lienProfil} className={actif}>Profil</NavLink>
        )}

        {role === "ADMIN" && <NavLink to="/admin" className={actif}>Espace admin</NavLink>}
      </nav>

      {user ? (
        <button className={style.bouton} onClick={deconnexion}>Se déconnecter</button>
      ) : (
        <div className={style.actions}>
          <Link to="/login" className={style.boutonSecondaire}>Se connecter</Link>
          <Link to="/register" className={style.bouton}>Créer un compte</Link>
        </div>
      )}
    </header>
  );
}

export default Header;
