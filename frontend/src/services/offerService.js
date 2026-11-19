
import api from "./api";

// Récupérer les offres de l'organisation connectée
export const getMyOffers = async () => {
  const response = await api.get("/offers/my-offers");
  return response.data;
};

// Supprimer une offre
export const deleteOffer = async (offerId) => {
  const response = await api.delete(`/offers/${offerId}`);
  return response.data;
};
