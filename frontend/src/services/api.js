
import axios from "axios";

//axios permet à React d'envoyer des requêtes au Backend.

// Adresse de base du Backend Spring Boot
const api = axios.create({
  baseURL: "http://localhost:8080/api",
  //url a vérifier 
  headers: {
    "Content-Type": "application/json",
  },
});

// Ajouter automatiquement le token aux requêtes
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
