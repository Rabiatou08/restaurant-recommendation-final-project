# Audit d’intégrité des données

Date : 20 juillet 2026

## Parcours actif

- Les restaurants affichés proviennent de PostgreSQL et conservent leur source (`OpenStreetMap` ou `data.gouv.ci`).
- Une valeur inconnue reste inconnue : aucun prix moyen, avis, note, photo ou horaire n’est inventé.
- La recherche par plat exige une entrée de menu sourcée. Une catégorie culinaire ne prouve pas qu’un plat est servi.
- Le chatbot applique la même règle stricte et retourne zéro résultat quand le plat n’est pas attesté.
- L’analyse de sentiment reste indisponible tant qu’un modèle validé et des avis licenciés ne sont pas configurés.
- La synthèse d’avis ne fabrique plus de points forts, points faibles, ambiance ou qualité de service.
- Les profils du comparateur sont explicitement nommés « profil démo » et ne représentent pas des personnes réelles.
- L’itinéraire touristique est désactivé par défaut, faute de corpus touristique sourcé et actualisé.
- Le catalogue actif charge les 4 243 restaurants PostgreSQL; le fichier `.env` est en UTF-8 valide et configure explicitement `DATABASE_URL`.
- Les photos administratives exigent une URL source et une licence ou autorisation avant publication.

## Performance mesurée

Les clés étrangères consultées au chargement disposent d’index dédiés. La diversification MMR travaille sur une fenêtre de candidats déjà classés et les impressions sont insérées en lot. Sur la recherche de contrôle « restaurant cocody » avec 50 résultats, la moyenne chaude est passée d’environ 2 750 ms à 175 ms, avec persistance de l’événement d’évaluation.

## Données de démonstration conservées dans le dépôt

Le dossier `restaurant-ai/` est un ancien prototype Python déconnecté du runtime React/Express/PostgreSQL. Il contient des exemples historiques (`rest_1`, avis et métriques synthétiques) qui ne doivent être ni importés dans PostgreSQL ni présentés comme données réelles.

Le fichier `restaurants_ci.json` est uniquement un secours de développement. Le mode PostgreSQL est requis pour une démonstration fondée sur les données importées.

## Activation volontaire d’un mode démo

`ENABLE_DEMO_ITINERARY=true` réactive l’ancien générateur d’itinéraire. Cette option ne doit pas être utilisée dans une soutenance présentant les données comme réelles.
