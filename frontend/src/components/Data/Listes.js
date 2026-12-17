// Listes utilisées dans les formulaires et les filtres
/*export: n5alli fichier e5er ynajem ya3mel import lel variable hedhi.*/
/*import { villes } from "./data";*/
export const villes = [
  "Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan", "Bizerte",
  "Béja", "Jendouba", "Le Kef", "Siliana", "Sousse", "Monastir", "Mahdia",
  "Sfax", "Kairouan", "Kasserine", "Sidi Bouzid", "Gabès", "Médenine",
  "Tataouine", "Gafsa", "Tozeur", "Kébili",
];
/*Hedhi liste des types de contrats.*/
/*Par exemple organisation ki t7eb publier offre, ta3mel choix men liste hedhi.*/
export const contrats = ["Full-Time", "Part-Time", "Stage", "Freelance"];
/*Hedhi t7added win développeur bech yekhdem.*/ 
export const modes = ["Présentiel", "Télétravail", "Hybride"];

/*Hedhi liste des niveaux d'études.
Par exemple organisation ki t7eb tal9a développeur, tnajem t7added niveau d'étude elli talbou.*/
export const niveaux = ["Tous niveaux", "Licence", "Master", "Doctorat"];

export const langages = [
  "Python", "Java", "C", "R", "PHP", "C++",
  "JavaScript", "TypeScript", "C#", "Go", "Autre",
];
/*Hedhi les domaines d'activité des organisations.*/
export const secteurs = ["Informatique", "Finance", "Education", "Industrie", "Commerce", "Autre"];

/*Hedhi liste t7added taille mta3 organisation selon nombre des employés.

Par exemple organisation fiha 30 employés → تختار 11-50 employés.*/
export const tailles = [
  "1-10 employés", "11-50 employés", "51-200 employés",
  "201-500 employés", "501-1000 employés", "Plus de 1000 employés",
];

// Statuts renvoyés par le backend -> texte affiché
/*Houni ma 3malnech tableau [], 3malna objet {}.

3lech?

5ater 3andna correspondance bin code elli yraj3ou backend w texte elli bech n'affichiw fel interface.*/
export const statuts = {
  EN_ATTENTE: "En attente",
  ACCEPTEE: "Acceptée",
  REFUSEE: "Refusée",
};
