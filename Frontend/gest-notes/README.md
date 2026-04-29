# Gestion des Notes

Ce projet est une application web de gestion des notes, permettant aux utilisateurs de se connecter, de s'inscrire et de gérer leurs notes. L'application est conçue pour être intuitive et facile à utiliser, avec une barre latérale commune pour une navigation cohérente à travers les différentes pages.

## Structure du Projet

Le projet est organisé comme suit :

```
gest-notes
├── src
│   ├── assets
│   │   └── styles
│   │       └── main.css          # Styles globaux de l'application
│   ├── components
│   │   └── sidebar.html          # Code HTML de la barre latérale
│   ├── pages
│   │   ├── login.html            # Page de connexion
│   │   ├── register.html         # Page d'inscription
│   │   ├── forgot-password.html   # Page de réinitialisation de mot de passe
│   │   ├── dashboard.html         # Tableau de bord principal
│   │   ├── admin-dashboard.html   # Tableau de bord pour les administrateurs
│   │   ├── prof-dashboard.html    # Tableau de bord pour les professeurs
│   │   └── eleve-dashboard.html   # Tableau de bord pour les élèves
│   └── scripts
│       ├── sidebar.js             # Logique de la barre latérale
│       └── login.js               # Logique de connexion
├── package.json                   # Configuration npm
└── README.md                      # Documentation du projet
```

## Installation

1. Clonez le dépôt :
   ```
   git clone <URL_DU_DEPOT>
   ```

2. Accédez au répertoire du projet :
   ```
   cd gest-notes
   ```

3. Installez les dépendances :
   ```
   npm install
   ```

## Utilisation

Pour démarrer l'application, utilisez le serveur de développement de votre choix ou ouvrez les fichiers HTML directement dans votre navigateur. Assurez-vous que tous les fichiers sont correctement liés.

## Contribuer

Les contributions sont les bienvenues ! Si vous souhaitez contribuer, veuillez suivre ces étapes :

1. Fork le projet.
2. Créez une nouvelle branche (`git checkout -b feature/YourFeature`).
3. Apportez vos modifications et validez (`git commit -m 'Ajout d'une nouvelle fonctionnalité'`).
4. Poussez vers la branche (`git push origin feature/YourFeature`).
5. Ouvrez une Pull Request.

## Auteurs

- [Votre Nom](https://github.com/votreprofil)

## License

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.