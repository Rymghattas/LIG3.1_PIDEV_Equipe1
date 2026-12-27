# DevOnDeck Mobile

Application mobile DevOnDeck développée avec Flutter dans le cadre de notre projet.

## Organisation du projet

Le code est organisé en plusieurs dossiers pour faciliter le travail :

app : navigation de l'application.
core : API et thème.
shared : composants réutilisables.
features : les différentes parties de l'application (connexion, profil, offres, candidatures, notifications, etc.).
assets : images, logo et icônes.


## Lancer l'application

Avant de lancer l'application, il faut démarrer le backend Spring Boot.

Dans le terminal, exécuter :

flutter pub get
flutter run --dart-define=API_URL=http://10.0.2.2:8080/api

Pour tester sur un téléphone physique, remplacer 10.0.2.2 par l'adresse IP locale du PC.

## Fonctionnalités

L'application permet de :

Créer un compte et se connecter.
Consulter et modifier son profil.
Consulter les offres et publier des offres.
Envoyer et suivre des candidatures.
Consulter les notifications et les messages.
Utiliser le chatbot.
Gérer les évaluations avec un compte administrateur.


## Travail en équipe

Le projet est organisé par fonctionnalités pour que chaque membre puisse travailler sur une partie sans modifier tout le code.

Chaque fonctionnalité possède ses propres fichiers dans le dossier features.
10.0.2.2
