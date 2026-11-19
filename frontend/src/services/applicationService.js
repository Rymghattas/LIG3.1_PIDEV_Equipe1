
import api from "./api";

// Récupérer les candidatures du développeur connecté
export const getMyApplications = async () => {
  const response = await api.get("/applications/me");
  return response.data;
};
