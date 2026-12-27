
import "./App.css";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"; //Ces éléments servent à gérer la navigation sans recharger entièrement la page.
import { api } from "./api";
import Notifications from "./components/Notifications/Notifications";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import Accueil from "./components/Accueil/Accueil";
import Login from "./components/Login/Login";
import Register from "./components/Register/Register";
import Offres from "./components/Offres/Offres";
import DetailOffre from "./components/DetailOffre/DetailOffre";
import PublierOffre from "./components/PublierOffre/PublierOffre";
import MesCandidatures from "./components/MesCandidatures/MesCandidatures";
import CandidaturesRecues from "./components/CandidaturesRecues/CandidaturesRecues";
import Developpeurs from "./components/Developpeurs/Developpeurs";
import Organisations from "./components/Organisations/Organisations";
import ProfilDeveloppeur from "./components/ProfilDeveloppeur/ProfilDeveloppeur";
import ProfilOrganisation from "./components/ProfilOrganisation/ProfilOrganisation";
import ModifierDeveloper from "./components/ModifierDeveloper/ModifierDeveloper";
import Messagerie from "./components/Messagerie/Messagerie";

import ModifierOrganisation from "./components/ModifierOrganisation/ModifierOrganisation";
import ModifierOffre from "./components/ModifierOffre/ModifierOffre";
import Admin from "./components/Admin/Admin";
import Chatbot from "./components/Chatbot/Chatbot";



function avecRole(r) {
  if (r.role === "ADMIN") return { ...r, role: "ADMIN" };
  if (r.idOrganization) return { ...r, role: "ORGANISATION" };
  if (r.idDeveloper) return { ...r, role: "DEVELOPPEUR" };
  return null;
}



//function App():
//1. user commence à null, car aucun utilisateur n'est encore chargé.
//2. chargement commence à true.
//3. role récupère le rôle de l'utilisateur s'il existe.
//4. useEffect appelle /auth/me au chargement.
//5. Si le backend renvoie les informations de l'utilisateur, setUser les enregistre.
//6. En cas d'erreur, l'utilisateur reste non connecté.
//7. finally termine le chargement dans les deux cas.

function App() {
  const [user, setUser] = useState(null);
  const [chargement, setChargement] = useState(true);
  const role = user?.role;

// /auth/me ?
//Pour vérifier si l'utilisateur possède déjà une session authentifiée, notamment après avoir actualisé la page.

  useEffect(() => {
    api("/auth/me")
      .then((r) => setUser(avecRole(r)))
      .catch(() => setUser(null))
      .finally(() => setChargement(false));
  }, []);



  if (chargement) {
    return <p className="page vide">Chargement...</p>;
  }

  return (
    <BrowserRouter>


      <div className={`app${role === "ADMIN" ? "" : " theme-app"}`}>

        <Header user={user} setUser={setUser} />

        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register setUser={setUser} />} />

          <Route path="/offres" element={<Offres user={user} />} />
          <Route path="/offres/:id" element={<DetailOffre user={user} />} />
          <Route path="/developpeurs" element={<Developpeurs />} />
          <Route path="/organisations" element={<Organisations />} />
          <Route path="/developpeurs/:id" element={<ProfilDeveloppeur user={user} />} />
          <Route path="/organisations/:id" element={<ProfilOrganisation user={user} />} />

          {/* Notifications */}
          <Route
            path="/notifications"
            element={
              role === "DEVELOPPEUR" || role === "ORGANISATION" ? (
                <Notifications user={user} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          {/* Espace développeur */}
          <Route
            path="/candidatures"
            element={
              role === "DEVELOPPEUR" ? (
                <MesCandidatures user={user} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          {/* Espace organisation */}
          <Route
            path="/publier"
            element={
              role === "ORGANISATION" ? (
                <PublierOffre user={user} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/modifier-offre/:id"
            element={
              role === "ORGANISATION" ? (
                <ModifierOffre user={user} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          <Route
            path="/candidatures-recues"
            element={
              role === "ORGANISATION" ? (
                <CandidaturesRecues user={user} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          <Route
            path="/modifier-organisation"
            element={
              role === "ORGANISATION" ? (
                <ModifierOrganisation user={user} setUser={setUser} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          <Route
            path="/modifier-developer"
            element={
              role === "DEVELOPPEUR" ? (
                <ModifierDeveloper user={user} setUser={setUser} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/messagerie"
            element={
              role === "ORGANISATION" || role === "DEVELOPPEUR" ?  (
                <Messagerie user={user} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          {/* Espace administrateur */}
          <Route
            path="/admin"
            element={
              role === "ADMIN" ? (
                <Admin />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="*"
            element={<p className="page vide">Page introuvable</p>}
          />
        </Routes>

        {/* Chatbot accessible à tous */}
        <Chatbot user={user} />

        <Footer />

      </div>
    </BrowserRouter>
  );
}

export default App;
