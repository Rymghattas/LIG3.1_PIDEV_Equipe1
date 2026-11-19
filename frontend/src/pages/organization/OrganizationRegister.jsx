
import React, { useState } from "react";
import api from "../../services/api";

function OrganizationRegister() {
  const [form, setForm] = useState({
    organizationName: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    description: "",
    role: "ORGANISATION",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/auth/register", form);
      setMessage("Compte organisation créé avec succès !");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Erreur lors de la création du compte."
      );
    }
  };

  return (
    <div>
      <h2>Créer un compte Organisation</h2>

      <form onSubmit={handleSubmit}>
        <input
          name="organizationName"
          placeholder="Nom de l'organisation"
          value={form.organizationName}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Adresse email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Mot de passe"
          value={form.password}
          onChange={handleChange}
          required
        />

        <input
          name="phone"
          placeholder="Téléphone"
          value={form.phone}
          onChange={handleChange}
        />

        <input
          name="address"
          placeholder="Adresse"
          value={form.address}
          onChange={handleChange}
        />

        <textarea
          name="description"
          placeholder="Description de l'organisation"
          value={form.description}
          onChange={handleChange}
        />

        <button type="submit">
          Créer mon compte
        </button>
      </form>

      <p>{message}</p>
    </div>
  );
}

export default OrganizationRegister;
