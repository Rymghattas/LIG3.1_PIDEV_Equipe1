
import React, { useState } from "react";
import api from "../../services/api";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post("/auth/admin/login", {
        email,
        password,
      });

      // Enregistrer le token retourné par le Backend
      localStorage.setItem("token", response.data.token);

      // Vérifier que le rôle retourné est ADMIN
      if (response.data.role !== "ADMIN") {
        localStorage.removeItem("token");
        setMessage("Accès réservé aux administrateurs.");
        return;
      }

      window.location.href = "/admin/dashboard";

    } catch (error) {
      setMessage("Email ou mot de passe incorrect.");
    }
  };

  return (
    <div>
      <h2>Connexion Administrateur</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email administrateur"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">
          Se connecter
        </button>
      </form>

      <p>{message}</p>
    </div>
  );
}

export default AdminLogin;
