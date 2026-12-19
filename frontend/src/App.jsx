import "./App.css";
import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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
import ProfilDeveloppeur from "./components/ProfilDeveloppeur/ProfilDeveloppeur";
import ProfilOrganisation from "./components/ProfilOrganisation/ProfilOrganisation";
import ModifierDeveloper from "./components/ModifierDeveloper/ModifierDeveloper";
import Messagerie from "./components/Messagerie/Messagerie";
import ModifierOrganisation from "./components/ModifierOrganisation/ModifierOrganisation";
import AdminLogin from "./components/AdminLogin/AdminLogin";
import Admin from "./components/Admin/Admin";

function App() {
  // Utilisateur connecté (réponse du backend + son rôle).
  // null = personne n'est connecté.
  const [user, setUser] = useState(null);
  const role = user?.role;

  return (
    <BrowserRouter>
      <div className="app">
        <Header user={user} setUser={setUser} />

        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register setUser={setUser} />} />

          <Route path="/offres" element={<Offres user={user} />} />
          <Route path="/offres/:id" element={<DetailOffre user={user} />} />
          <Route path="/developpeurs" element={<Developpeurs />} />
          <Route path="/developpeurs/:id" element={<ProfilDeveloppeur user={user} />} />
          <Route path="/organisations/:id" element={<ProfilOrganisation user={user} />} />

          {/* Notifications : développeur et organisation */}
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
            element={role === "DEVELOPPEUR" ? <MesCandidatures user={user} /> : <Navigate to="/login" />}
          />

          {/* Espace organisation */}
          <Route
            path="/publier"
            element={role === "ORGANISATION" ? <PublierOffre user={user} /> : <Navigate to="/login" />}
          />
          <Route
            path="/candidatures-recues"
            element={role === "ORGANISATION" ? <CandidaturesRecues user={user} /> : <Navigate to="/login" />}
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
          <Route path="/admin/login" element={<AdminLogin setUser={setUser} />} />
          <Route path="/admin" element={role === "ADMIN" ? <Admin /> : <Navigate to="/admin/login" />} />

          <Route path="*" element={<p className="page vide">Page introuvable</p>} />
        </Routes>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;