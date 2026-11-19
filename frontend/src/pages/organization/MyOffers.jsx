
import React, { useEffect, useState } from "react";
import { getMyOffers, deleteOffer } from "../../services/offerService";

function MyOffers() {
  const [offers, setOffers] = useState([]);
  const [message, setMessage] = useState("");

  const loadOffers = async () => {
    try {
      const data = await getMyOffers();
      setOffers(data);
    } catch (error) {
      setMessage("Impossible de récupérer les offres.");
    }
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const handleDelete = async (offerId) => {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette offre ?"
    );

    if (!confirmed) return;

    try {
      await deleteOffer(offerId);

      // Retirer l'offre supprimée de la liste affichée
      setOffers((previousOffers) =>
        previousOffers.filter((offer) => offer.id !== offerId)
      );

      setMessage("Offre supprimée avec succès !");
    } catch (error) {
      setMessage("Erreur lors de la suppression de l'offre.");
    }
  };

  return (
    <div>
      <h2>Mes offres publiées</h2>

      <p>{message}</p>

      {offers.map((offer) => (
        <div key={offer.id} className="offer-card">
          <h3>{offer.title}</h3>
          <p>{offer.description}</p>
          <p>{offer.city}</p>

          <button
            onClick={() => handleDelete(offer.id)}
          >
            Supprimer
          </button>
        </div>
      ))}
    </div>
  );
}

export default MyOffers;
