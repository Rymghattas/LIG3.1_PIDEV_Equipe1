
import React, { useEffect, useState } from "react";
import api from "../../services/api";

function OrganizationProfile() {
  const [organization, setOrganization] = useState({
    organizationName: "",
    email: "",
    phone: "",
    address: "",
    description: "",
  });

  const [message, setMessage] = useState("");

  // Charger le profil de l'organisation connectée
  useEffect(() => {
    api.get("/organizations/me")
      .then((response) => {
        setOrganization(response.data);
      })
      .catch(() => {
        setMessage("Impossible de charger le profil.");
      });
  }, []);

  const handleChange = (e) => {
    setOrganization({
      ...organization,
      [e.target.name]: e.target.value,
    });
  };

  // Enregistrer les modifications
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.put("/organizations/me", organization);
      setMessage("Profil mis à jour avec succès !");
    } catch (error) {
      setMessage("Erreur lors de la modification.");
    }
  };

  return (
    <div>
      <h2>Mon compte Organisation</h2>

      <form onSubmit={handleSubmit}>
        <input
          name="organizationName"
          value={organization.organizationName}
          onChange={handleChange}
          placeholder="Nom"
          required
        />

        <input
          name="email"
          type="email"
          value={organization.email}
          onChange={handleChange}
          placeholder="Email"
          required
        />

        <input
          name="phone"
          value={organization.phone}
          onChange={handleChange}
          placeholder="Téléphone"
        />

        <input
          name="address"
          value={organization.address}
          onChange={handleChange}
          placeholder="Adresse"
        />

        <textarea
          name="description"
          value={organization.description}
          onChange={handleChange}
          placeholder="Description"
        />

        <button type="submit">
          Enregistrer les modifications
        </button>
      </form>

      <p>{message}</p>
    </div>
  );
}

export default OrganizationProfile;
