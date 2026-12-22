
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import style from "./Header.module.css";
import logo from "../../assets/logos/logo.svg";
import { api } from "../../api";

function Header({ user, setUser }) {
  const navigate = useNavigate();
  const location = useLocation();

  const role = user?.role;

  const idUser = user?.idUser ?? user?.id ?? user?.user?.idUser;

  const peutVoirNotifications =
    role === "DEVELOPPEUR" || role === "ORGANISATION";

  const [nonLues, setNonLues] = useState(0);

  useEffect(() => {
    if (!peutVoirNotifications || !idUser) {
      setNonLues(0);
      return;
    }

    api("/notifications/user/" + idUser + "/non-lues")
      .then((reponse) => setNonLues(reponse.count))
      .catch(() => setNonLues(0));

  }, [idUser, peutVoirNotifications, location.pathname]);

  function actif({ isActive }) {
    return isActive ? style.active : "";
  }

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

  let lienProfil = "/login";

  if (role === "DEVELOPPEUR") {
    lienProfil = "/developpeurs/" + user.idDeveloper;
  }

  if (role === "ORGANISATION") {
    lienProfil = "/organisations/" + user.idOrganization;
  }

  return (
    <header className={style.header}>
      <Link to="/" className={style.logo}>
        <img src={logo} alt="Logo DevOnDeck" />
        <span>
          Dev<strong>OnDeck</strong>
        </span>
      </Link>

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
          <NavLink
            to="/developpeurs"
            className={({ isActive }) =>
              `${actif({ isActive })} ${style.developerLink}`
            }
          >
            Développeurs
          </NavLink>
        )}

        {role !== "ADMIN" && (
          <NavLink
            to="/organisations"
            className={({ isActive }) =>
              `${actif({ isActive })} ${style.blueThemeLink}`
            }
          >
            Organisations
          </NavLink>
        )}

        {role === "DEVELOPPEUR" && (
          <NavLink to="/candidatures" className={actif}>
            Mes candidatures
          </NavLink>
        )}

        {role === "ORGANISATION" && (
          <NavLink
            to="/publier"
            className={({ isActive }) =>
              `${actif({ isActive })} ${style.blueThemeLink}`
            }
          >
            Publier une offre
          </NavLink>
        )}

        {role === "ORGANISATION" && (
          <NavLink to="/candidatures-recues" className={actif}>
            Candidatures reçues
          </NavLink>
        )}

        {role === "ADMIN" && (
          <NavLink to="/admin" className={actif}>
            Espace admin
          </NavLink>
        )}
        {(role === "ORGANISATION" || role === "DEVELOPPEUR") && (
          <NavLink
            to="/messagerie"
            className={({ isActive }) =>
              `${actif({ isActive })} ${style.messagingLink}`
            }
          >
            Messagerie
          </NavLink>
        )}
        {peutVoirNotifications && (
          <NavLink
            to="/notifications"
            className={({ isActive }) =>
              `${actif({ isActive })} ${style.notificationLink}`
            }
            aria-label="Notifications"
          >
            Notifications
            {nonLues > 0 && <span className={style.badge}>{nonLues}</span>}
          </NavLink>
        )}

        {(role === "DEVELOPPEUR" || role === "ORGANISATION") && (
          <NavLink to={lienProfil} className={actif}>
            Profil
          </NavLink>
        )}
      </nav>

      {user ? (
        <button className={style.bouton} onClick={deconnexion}>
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
        </div>
      )}
    </header>
  );
}

export default Header;
