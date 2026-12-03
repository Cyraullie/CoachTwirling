# CoachTwirling

Application web de gestion et de suivi du twirling, destinée aux coachs et aux athlètes du club.

CoachTwirling permet de centraliser les informations des athlètes, de suivre leur progression dans les éléments techniques du twirling et de consulter les musiques associées.

## Présentation

L'application propose plusieurs fonctionnalités :

- Gestion des comptes utilisateurs.
- Gestion des athlètes et de leurs groupes.
- Consultation du catalogue des éléments techniques.
- Suivi de la progression des athlètes.
- Gestion et lecture des musiques.
- Interface adaptée aux ordinateurs, tablettes et smartphones.
- Installation en tant que Progressive Web App (PWA).

## Architecture du dépôt

```text
CoachTwirling/
├── api/                  # Application Laravel + React/Inertia
│   ├── app/              # Logique backend Laravel
│   ├── database/         # Migrations et seeders
│   ├── public/           # Fichiers publics et ressources PWA
│   ├── resources/
│   │   ├── js/           # Interface React
│   │   ├── css/          # Styles
│   │   └── views/        # Templates Blade
│   ├── routes/           # Routes web et API
│   ├── tests/            # Tests
│   ├── package.json
│   └── vite.config.js
├── backups/              # Sauvegardes de bases de données
├── secrets/              # Configuration locale et variables sensibles
└── README.md
```

## Technologies

### Backend

- PHP 8.5
- Laravel 13
- MariaDB
- Laravel Sanctum

### Frontend

- React 19
- Inertia.js
- Tailwind CSS 4
- Vite 8

### PWA

- vite-plugin-pwa
- Service Worker
- Web App Manifest

## Installation locale

### Prérequis

- PHP 8.5
- Composer
- Node.js et npm
- MariaDB
- Apache avec PHP-FPM

### Configuration

1. Cloner le dépôt :

```bash
git clone https://github.com/Cyraullie/CoachTwirling.git
cd CoachTwirling
```

2. Configurer les variables d'environnement dans `secrets/.env`, selon la configuration locale.

3. Se placer dans l'application :

```bash
cd api
```

4. Installer les dépendances PHP :

```bash
composer install
```

5. Installer les dépendances JavaScript :

```bash
npm install
```

6. Préparer la base de données et exécuter les migrations :

```bash
php artisan migrate
```

7. Compiler les ressources :

```bash
npm run build
```

## Développement

Pour lancer Vite en mode développement :

```bash
npm run dev
```

Pour compiler les ressources :

```bash
npm run build
```

Pour consulter les routes :

```bash
php artisan route:list
```

L'application locale est accessible à l'adresse configurée dans Apache.

## Rôles et permissions

L'application distingue deux rôles principaux :

### Utilisateur

- Consulter le catalogue.
- Consulter les athlètes.
- Consulter les musiques.

### Coach

- Toutes les permissions d'un utilisateur.
- Créer et modifier les athlètes.
- Modifier la progression des athlètes.

### Administrateur

- Toutes les permissions d'un coach.
- Gérer les comptes utilisateurs.
- Gérer le catalogue technique.
- Ajouter et supprimer des musiques.

Les administrateurs disposent automatiquement des droits coach.

## Sécurité

- Les pages et données métier nécessitent une authentification.
- Les modifications du suivi des athlètes sont réservées aux coachs et administrateurs.
- La gestion du catalogue et des musiques est réservée aux administrateurs.
- Les fichiers audio et images privés ne doivent pas être exposés directement dans le répertoire public.
- Les informations sensibles ne doivent jamais être commitées dans Git.

## Progressive Web App

CoachTwirling peut être installée comme une application sur les appareils compatibles.

La configuration PWA comprend :

- Un manifeste web.
- Des icônes adaptées aux différentes tailles.
- Des captures d'écran pour la présentation de l'application.
- Un Service Worker généré automatiquement.

L'installation sur mobile nécessite une version déployée en HTTPS.

## Déploiement

L'application est destinée à être hébergée sur un serveur compatible avec Laravel et PHP-FPM.

Avant un déploiement en production, vérifier notamment :

- `APP_ENV=production`
- `APP_DEBUG=false`
- Une URL `APP_URL` en HTTPS.
- La configuration des cookies sécurisés.
- Les permissions des répertoires Laravel.
- La configuration de la base de données et des fichiers privés.

## Licence

Projet développé pour la gestion et le suivi du twirling.
