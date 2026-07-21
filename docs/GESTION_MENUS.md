# Gestion des menus réels

L’écran **Gestion menus** permet à une personne autorisée d’alimenter les plats sans passer par Adminer.

## Activation

Définir une valeur longue et aléatoire dans l’environnement du serveur :

```env
ADMIN_API_KEY="une-valeur-longue-et-aleatoire"
```

Redémarrer ensuite `npm run dev`. La vraie clé ne doit jamais être placée dans le code frontend ni committée.

## Parcours

1. Ouvrir **Gestion menus** dans la navigation.
2. Saisir la clé de gestion.
3. Rechercher le restaurant par son nom ou sa ville.
4. Sélectionner le restaurant.
5. Saisir le nom exact du plat, son prix réel en FCFA et, si elle est connue, la préparation.
6. Choisir le statut réellement confirmé et ajouter une note de preuve.
7. Enregistrer.
8. Utiliser les actions rapides pour confirmer aujourd’hui, marquer épuisé ou indisponible.

Chaque enregistrement est attribué à `Administration O’gust`, horodaté et ajouté à l’historique des confirmations. Une information datant de plus de 24 heures est présentée comme `A_CONFIRMER` dans l’application.

## API

- `GET /api/admin/restaurants?q=...`
- `GET /api/admin/restaurants/:id/menu-items`
- `POST /api/admin/restaurants/:id/menu-items`
- `PATCH /api/admin/menu-items/:id/availability`

## Import des cartes officielles

`npm run data:import:menus` synchronise les cartes contrôlées dans
`scripts/import-official-menus.ts`. L'import est idempotent et conserve la source ainsi que
la date de contrôle. Une carte publiée ne vaut pas confirmation de disponibilité en temps
réel : les plats restent donc `A_CONFIRMER` jusqu'à une confirmation du restaurant.

Les photos ne doivent pas être ajoutées depuis un site tiers sans licence ou autorisation
explicite. Une URL publique n'est pas, à elle seule, une autorisation de réutilisation.

Ces routes exigent l’en-tête `x-admin-key`. Elles répondent `503` si la gestion n’est pas configurée et `401` si la clé est incorrecte.
