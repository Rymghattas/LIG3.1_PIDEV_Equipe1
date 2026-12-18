// Adresse du backend Spring Boot 
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
// ken fama VITE_API_URL fel fichier .env, ye5ouha
// sinon (||) yesta3mel localhost:8080
// Appel simple vers le backend.
// api("/offers")                      -> GET
// api("/offers", "POST", {...})       -> POST avec un corps JSON

export async function api(chemin, methode = "GET", donnees) {
  const options = {
    method: methode,
    credentials: "include",
  };

  if (donnees instanceof FormData) {
    options.body = donnees;
  } else if (donnees) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(donnees);
  }

  let reponse;
  try {
    reponse = await fetch(API_URL + chemin, options);
  } catch {
    throw new Error("Serveur injoignable. Vérifiez que le backend est démarré.");
  }

  const texte = await reponse.text();
  let resultat = texte;
  try {
    resultat = JSON.parse(texte);
  } catch {
  }

  if (!reponse.ok) {
    throw new Error(resultat?.message || resultat?.detail || "Erreur " + reponse.status);
  }
  return resultat;
}
