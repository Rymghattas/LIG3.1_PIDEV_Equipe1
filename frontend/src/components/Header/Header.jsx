
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import style from "./Header.module.css";
import logo from "../../assets/logos/logo.svg";
import { api } from "../../api";

function Header({ user, setUser }) {
  const navigate = useNavigate();
  const location = useLocation();

  const role = user?.role;

  // Identifiant de l'utilisateur connecté
  const idUser = user?.idUser ?? user?.id ?? user?.user?.idUser;

  const peutVoirNotifications =
    role === "DEVELOPPEUR" || role === "ORGANISATION";

  const [nonLues, setNonLues] = useState(0);

  // Charger les notifications non lues
  useEffect(() => {
    if (!peutVoirNotifications || !idUser) {
      setNonLues(0);
      return;
    }

    api("/notifications/user/" + idUser + "/non-lues")
      .then((reponse) => setNonLues(reponse.count))
      .catch(() => setNonLues(0));

  }, [idUser, peutVoirNotifications, location.pathname]);

  // Gestion du lien actif
  function actif({ isActive }) {
    return isActive ? style.active : "";
  }

  // Déconnexion
  async function deconnexion() {
    try {
      await api("/auth/logout", "POST");
    } catch (e) {
      console.error("Erreur de déconnexion :", e);
    } finally {
      setUser(null);
      navigate("/");
    }
  }

  // Lien du profil selon le rôle
  let lienProfil = "/login";

  if (role === "DEVELOPPEUR") {
    lienProfil = "/developpeurs/" + user.idDeveloper;
  }

  if (role === "ORGANISATION") {
    lienProfil = "/organisations/" + user.idOrganization;
  }

  return (
    <header className={style.header}>

      {/* Logo */}
      <Link to="/" className={style.logo}>
        <img src={logo} alt="Logo DevOnDeck" />
        <span>
          Dev<strong>OnDeck</strong>
        </span>
      </Link>

      {/* Navigation */}
      <nav className={style.nav}>

        <NavLink to="/" end className={actif}>
          Accueil
        </NavLink>

        {role === "DEVELOPPEUR" && (
          <NavLink to="/offres" className={actif}>
            Opportunités
          </NavLink>
        )}

        {role !== "ADMIN" && (
          <NavLink to="/developpeurs" className={actif}>
            Développeurs
          </NavLink>
        )}

        {role === "DEVELOPPEUR" && (
          <NavLink to="/candidatures" className={actif}>
            Mes candidatures
          </NavLink>
        )}

        {role === "ORGANISATION" && (
          <NavLink to="/publier" className={actif}>
            Publier une offre
          </NavLink>
        )}

        {role === "ORGANISATION" && (
          <NavLink to="/candidatures-recues" className={actif}>
            Candidatures reçues
          </NavLink>
        )}

        {peutVoirNotifications && (
          <NavLink
            to="/notifications"
            className={actif}
            aria-label="Notifications"
          >
            <span className={style.cloche}>
              🔔
              {nonLues > 0 && (
                <span className={style.badge}>{nonLues}</span>
              )}
            </span>
          </NavLink>
        )}

        {(role === "DEVELOPPEUR" || role === "ORGANISATION") && (
          <NavLink to={lienProfil} className={actif}>
            Profil
          </NavLink>
        )}

        {role === "ADMIN" && (
          <NavLink to="/admin" className={actif}>
            Espace admin
          </NavLink>
        )}

      </nav>

      {/* Boutons à droite */}
      {user ? (
        <button
          className={style.bouton}
          onClick={deconnexion}
        >
          Se déconnecter
        </button>
      ) : (
        <div className={style.actions}>

          <Link to="/login" className={style.boutonSecondaire}>
            Se connecter
          </Link>

          <Link to="/register" className={style.bouton}>
            Créer un compte
          </Link>

          <Link to="/admin/login" className={style.boutonSecondaire}>
            Espace Admin
          </Link>

        </div>
      )}

    </header>
  );
}

export default Header;
