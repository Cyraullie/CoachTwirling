# Architecture cible — CoachTwirling

## Objectif

Faire évoluer CoachTwirling vers une application web unique, responsive et déployable sur un hébergement mutualisé Infomaniak.

- Backend : Laravel.
- Frontend : React avec Inertia.js.
- Build frontend : Vite, exécuté avant le déploiement ou pendant le déploiement si l'environnement le permet.
- Base de données : MySQL/MariaDB.
- Pas de serveur Node.js permanent en production.
- Pas de dépendance à Docker en production.

## Structure cible du dépôt

Le projet Laravel devient la racine du dépôt. Il ne faut pas conserver un sous-projet Laravel nommé `api/` à côté d'un frontend indépendant.

```text
CoachTwirling/
├── app/
│   ├── Actions/                 # Cas d'utilisation métier complexes
│   ├── Http/
│   │   ├── Controllers/         # Contrôleurs Inertia et endpoints nécessaires
│   │   ├── Middleware/
│   │   └── Requests/            # Validation des entrées
│   ├── Models/
│   ├── Policies/                # Autorisations par ressource
│   └── Services/                # Services métier réutilisables
├── bootstrap/
├── config/
├── database/
│   ├── factories/
│   ├── migrations/
│   └── seeders/
├── docs/
│   └── migration/
├── public/                      # Point d'entrée web et assets compilés
├── resources/
│   ├── js/
│   │   ├── Components/           # Composants React réutilisables
│   │   ├── Layouts/              # Layouts authentifié / invité
│   │   ├── Pages/                # Pages Inertia, regroupées par domaine
│   │   ├── Hooks/
│   │   ├── Lib/                  # Helpers et configuration frontend
│   │   └── app.jsx
│   ├── css/
│   └── views/
│       └── app.blade.php         # Entrée Inertia
├── routes/
│   ├── web.php
│   └── auth.php
├── storage/
├── tests/
│   ├── Feature/
│   └── Unit/
├── .env.example
├── composer.json
├── package.json
├── vite.config.js
└── README.md
```

## Organisation fonctionnelle du frontend

Les pages React seront regroupées par fonctionnalité plutôt que par type de fichier :

```text
resources/js/Pages/
├── Dashboard/
├── Athletes/
├── Groups/
├── Elements/
├── Levels/
├── Variations/
├── Technics/
├── Musics/
└── Profile/
```

Les composants communs restent dans `resources/js/Components/`. Les layouts partagés restent dans `resources/js/Layouts/`.

## Principes backend

- Les routes de navigation de l'application passent par `routes/web.php` et retournent des pages Inertia.
- Les mutations passent par des contrôleurs dédiés et des Form Requests.
- Les accès aux données sont protégés par authentification et Policies ; masquer un bouton dans React ne constitue pas une autorisation.
- Les règles métier complexes peuvent être extraites dans `Actions/` ou `Services/`, sans créer une couche abstraite pour chaque CRUD simple.
- Les migrations Laravel deviennent la source de vérité du schéma. Les anciens scripts SQL sont conservés comme référence jusqu'à validation de la migration des données.
- Les fichiers téléversés sont stockés via le système Laravel Filesystem, pas dans le code frontend.

## Transition sans perte

Pendant la migration, conserver les sources historiques :
- `twirling-coach2/` : ancienne interface React à reprendre fonctionnalité par fonctionnalité.
- `coach_twirling/` : ancienne application Expo/React Native, référence uniquement pendant la transition.
- `init.sql` et `insert.sql` : références du schéma et des données historiques.

Ces éléments ne seront supprimés qu'après vérification que toutes les fonctionnalités et données utiles ont été reprises.

## Ordre de migration

1. Stabiliser la base Laravel et vérifier les prérequis PHP/Infomaniak.
2. Installer et configurer Inertia, React et Vite.
3. Déplacer progressivement le projet Laravel de `api/` vers la racine du dépôt, sans perdre l'historique métier.
4. Reprendre l'authentification et les autorisations.
5. Migrer les pages React de l'ancienne interface par domaine fonctionnel.
6. Ajouter les tests des parcours critiques.
7. Préparer le déploiement mutualisé (document root sur `public/`, variables d'environnement, stockage, cache et build).
8. Archiver ou supprimer les anciens clients uniquement après validation complète.

## Règle de compatibilité hébergement

Ne pas choisir les versions majeures des dépendances avant d'avoir vérifié la version PHP réellement disponible sur l'offre Infomaniak. Le déploiement doit fonctionner avec PHP, Composer, MySQL/MariaDB et des assets compilés ; aucun processus Node permanent ne doit être requis.
