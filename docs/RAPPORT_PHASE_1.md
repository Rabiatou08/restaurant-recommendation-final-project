# Rapport de réalisation — Phase 1 ExplainEat AI

## Architecture

- Frontend : React, TypeScript et Vite.
- Backend : Express et TypeScript. Aucun Spring Boot.
- Données : PostgreSQL.
- IA : Gemini facultatif ; analyseur local disponible en cas d’échec ou d’absence de clé.
- Cartographie : Leaflet/OpenStreetMap et itinéraires Google Maps.

## Fonctionnalités présentes ou corrigées

- Recherche en langage naturel avec validation de la réponse IA.
- Extraction locale des plats ivoiriens, communes, budgets et demandes « ouvert maintenant ».
- Recherche stricte par plat : aucun restaurant ne peut être présenté comme vendeur sans menu sourcé.
- Alternatives proches clairement signalées comme non confirmées.
- Distance géographique, géolocalisation facultative et sélection manuelle.
- Prix en FCFA lorsque le prix est connu ; « Prix à confirmer » sinon.
- Statuts de disponibilité, source et date de confirmation.
- Appel, WhatsApp prérempli et itinéraire avec avertissement avant déplacement.
- Réservations et signalements persistés dans PostgreSQL, avec files de traitement administratives et décisions tracées.
- Favoris, historique, comparaison, recommandations et explications fondées sur les preuves.

## Fichiers créés

- `database/003_dish_mvp.sql`
- `docs/AUDIT_PHASE_1.md`
- `docs/RAPPORT_PHASE_1.md`

## Fichiers principaux modifiés

- `server.ts`
- `src/App.tsx`
- `src/types.ts`
- `src/server/restaurantRepository.ts`

## Modèle ajouté ou complété

- `menu_items` : nom normalisé, photo, statut de disponibilité, source de confirmation, préparation, quantité limitée, fin de disponibilité et activation.
- `availability_confirmations` : historique daté des confirmations.
- `reservations` : demandes par téléphone, WhatsApp ou canal interne.
- `data_reports` : signalements avec motif et cycle de traitement.

Les tables existantes `restaurants`, `menus`, `reviews`, `opening_hours`, `restaurant_contacts` et `restaurant_features` sont conservées.

## Tests réalisés

- Migration PostgreSQL réussie.
- Contrôle TypeScript réussi.
- Construction de production réussie.
- Recherche générale : résultats PostgreSQL disponibles.
- Recherche stricte de garba, placali, poulet flambé, poisson braisé et choukouya : aucun faux résultat.
- Absence de plat : cinq alternatives non garanties et un avertissement explicite.
- Filtre ouvert maintenant sans horaire interprété : aucun faux restaurant ouvert.
- Analyse NLP : plats, Cocody, Marcory, Koumassi, budget de 3 000 FCFA, « ce soir » et parking reconnus.
- Création d’une réservation et d’un signalement vérifiée, puis données techniques de test supprimées.
- Validation des requêtes incorrectes : statut HTTP 400.

## Données et limites restantes

PostgreSQL contient 4 243 établissements réels mais encore zéro menu réel. Les recherches de plats restent donc sans résultat exact jusqu’à ce que des restaurants, administrateurs ou utilisateurs contrôlés fournissent des menus et confirmations. Aucun prix ou plat de démonstration n’a été injecté dans les données réelles.

L’espace propriétaire distinct de l’administration, l’acquisition de menus et d’avis licenciés et les tests visuels automatisés mobile restent à poursuivre. La modération des signalements est disponible dans l’écran de gestion.

## Parcours « poulet flambé »

1. Ouvrir `http://localhost:3000`.
2. Saisir « Je veux manger du poulet flambé ».
3. L’application extrait le plat `poulet flambe`.
4. Comme aucun menu sourcé ne le confirme actuellement, aucun restaurant n’est présenté comme vendeur.
5. Cinq restaurants proches peuvent être affichés comme alternatives générales, avec un avertissement explicite.
6. L’utilisateur peut ouvrir une fiche, appeler ou écrire sur WhatsApp pour demander confirmation.
7. Avant l’itinéraire, l’application recommande de confirmer la disponibilité.
8. Une information incorrecte peut être signalée sans modifier automatiquement la fiche.

## Commandes

```bash
npm install
docker compose up -d postgres
npm run db:migrate
npm run data:quality
npm run dev
```
