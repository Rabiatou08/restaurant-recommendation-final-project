# Conformité au cahier des charges

État vérifié le 20 juillet 2026 sur la base PostgreSQL locale O’gust.

| Exigence | État | Preuve ou limite actuelle |
|---|---|---|
| Assistant adapté à la Côte d’Ivoire | Conforme | Catalogue OpenStreetMap Côte d’Ivoire, recherche par ville/commune, catégories et contraintes. |
| Filtrage et ranking personnalisé | Conforme | Score multi-critères et filtres dans `/api/search`. |
| Recommandation hybride | Partiel | Contenu, localisation, contraintes et feedback de session sont actifs. Le collaboratif inter-utilisateurs requiert davantage d’interactions réelles. |
| Diversification du top-k | Conforme | Réordonnancement MMR et diversité intra-liste. |
| Explications fidèles | Conforme | `/api/explain` utilise par défaut seulement les champs vérifiés et retourne ses preuves. |
| Résumés d’avis, RAG et embeddings | En attente de données | Aucun avis n’est inventé. Activation après import d’un corpus réel, autorisé et traçable. |
| MAP@k et nDCG@k | Conforme après jugement | Calculés depuis les impressions et feedbacks persistés ; « À évaluer » avant le premier jugement. |
| Diversité et couverture | Conforme | Calculées depuis les résultats réellement exposés. |
| Audit de biais géographique | Conforme | Parts du catalogue et d’exposition par zone via `/api/evaluation`. |
| Comparaison de profils | Conforme | Endpoint et écran de comparaison présents. |
| Une ou deux villes, 100 000 avis | Non atteint | 3 552 restaurants OSM, mais aucun avis réel importé. Un corpus légal de 100 000 avis reste nécessaire. |
| Confidentialité | Conforme pour l’évaluation | Session anonyme, sans nom ni courriel pour les événements de recommandation. |
| Fraîcheur et provenance | Conforme | Provenance, date de collecte et statuts de vérification ; les inconnues restent nulles. |

## Protocole de démonstration

1. Effectuer une recherche : l’API crée un `searchEventId` et enregistre le classement.
2. Donner un avis positif ou négatif sur une recommandation.
3. Consulter `/api/evaluation` ou le tableau de bord : MAP@5 et nDCG@5 sont calculés.
4. Ouvrir « Pourquoi cette adresse ? » : les champs utilisés sont indiqués et aucun avis n’est inventé.

## Réponse à donner sur les données

« Les restaurants viennent actuellement d’OpenStreetMap et sont stockés dans PostgreSQL avec leur provenance et leur date de collecte. Les recherches et jugements sont aussi persistés dans PostgreSQL pour calculer les métriques. Le corpus cible de 100 000 avis n’est pas encore acquis : nous refusons de fabriquer ces avis et attendons une source réelle dont la licence autorise cet usage. »
