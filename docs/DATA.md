# Données O’gust

## Principe

Une valeur inconnue reste `NULL`. Aucun menu, prix, avis, horaire, équipement ou
label alimentaire ne doit être inventé. Chaque donnée publiée doit pouvoir être
reliée à une source et à une date de collecte.

Le fichier `restaurants_ci.json` est conservé uniquement comme jeu de démonstration
pendant la migration. Le serveur l’annonce avec `data_classification: "DEMO"` et
l’endpoint `/api/data-status` permet de vérifier la source active.

## Sources admises

- **OpenStreetMap** : amorçage des lieux et attributs présents dans OSM. Affichage
  obligatoire de `© OpenStreetMap contributors` et respect de l’ODbL 1.0.
- **data.gouv.ci** : instantané OpenStreetMap publié sous Licence Ouverte. L’import
  conserve la date de fraîcheur du 23 septembre 2022, n’écrase jamais une fiche
  plus récente et affiche l’attribution au portail officiel et à OpenStreetMap.
- **Restaurant** : informations soumises par le propriétaire, avec preuve et date
  de vérification.
- **Administration O’gust** : correction documentée avec justificatif.
- **Utilisateur O’gust** : avis clairement identifié comme contenu utilisateur.
- **Google Places** : intégration dynamique conforme aux règles Google. Ne pas
  transformer les réponses Google en dataset permanent sans validation juridique
  des conditions applicables.

## Démarrage local

1. Copier `.env.example` vers `.env` et remplacer le mot de passe local.
2. Lancer PostgreSQL : `docker compose up -d postgres`.
3. Appliquer le schéma : `npm run db:migrate`.
4. Importer Abidjan : `npm run data:import:osm -- Abidjan`.
5. Contrôler la qualité : `npm run data:quality`.
6. Lancer O’gust : `npm run dev`.

Pour enrichir la couverture nationale depuis le fichier officiel, exécuter d’abord
`npm run data:import:gouv -- --dry-run hotels-et-restauration-en-cote-divoire.xlsx`,
puis retirer `--dry-run` après validation du volume proposé. Seuls les restaurants
et fast-foods nommés et absents de PostgreSQL sont ajoutés ; ils restent `unverified`.

L’import OSM est idempotent : une nouvelle exécution actualise les mêmes
identifiants `node/…`, `way/…` et `relation/…` sans créer de doublons.

## Statuts de vérification

- `unverified` : collecté, mais non confirmé ;
- `source_verified` : confirmé par une source faisant autorité ;
- `owner_verified` : confirmé par le restaurant ;
- `admin_verified` : vérifié manuellement par O’gust ;
- `rejected` : information invalidée.

Une fiche OSM importée reste `unverified`. L’existence d’une donnée dans OSM ne
signifie pas qu’elle est actuelle ni confirmée par le restaurant.
