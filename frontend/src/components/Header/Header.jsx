
/*houwa la barre de navigation elli tal9aha fou9 fel site.*/
/*Fi projet DevOnDeck, fih:
- Logo DevOnDeck.
- Accueil.
- Opportunités.
- Développeurs.
- Mes candidatures.
- Profil.
- Bouton déconnexion.
Ama moch kol utilisateur ychouf nafs les liens. Kol rôle 3andou navigation spéciale*/

import { Link, NavLink, useNavigate } from "react-router-dom";
/*page l page o5ra sans actualiser toute la page.*/
import style from "./Header.module.css";
import logo from "../../assets/logos/logo.svg";
/*image */

function Header({ user, setUser }) {
  const navigate = useNavigate();
  /*Hedhi nesta3mlouha fi React Router bech neta7akkmou fel navigation bin les pages bel code.*/
  const role = user?.role;
  /*ken l user mawjoud ya9ra l role ken mouch mawjoud yrajaa edefault undefiend*/

  function actif({ isActive }) {
    return isActive ? style.active : "";
  }
  /*Hedhi تصير ki l'utilisateur yenzel 3la bouton Se déconnecter.*/
  function deconnexion() {
    setUser(null);/*user = null Ya3ni l'utilisateur ma3adech connecté.*/
    navigate("/");/*Nraj3ou l'utilisateur lel page Accueil.*/
  }
  /*3lech 3malna lienProfil?*/
/*Khater kol utilisateur 3andou page Profil différente*/
  // Lien "Profil" : chaque rôle a sa propre page
  let lienProfil = "/login";/*par default*/
  if (role === "DEVELOPPEUR") lienProfil = "/developpeurs/" + user.idDeveloper;/*ken dev*/
  if (role === "ORGANISATION") lienProfil = "/organisations/" + user.idOrganization;/*ken org*/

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
      /*- Ken user mawjoud → affiche bouton Se déconnecter./*
      /*- Ken user null → affiche bouton Créer un compte.*/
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
