# Règles de filtrage

Les filtres d’ExplainEat AI appliquent une règle stricte : une valeur inconnue ne valide jamais une exigence utilisateur.

- **Budget** : une fiche sans prix réel est exclue lorsqu’un minimum ou maximum est demandé.
- **Note** : une fiche sans avis réel est exclue lorsqu’une note minimale est demandée.
- **Ouvert maintenant** : seuls les horaires interprétés à confiance élevée et actuellement ouverts passent.
- **Distance maximale** : appliquée seulement après autorisation de la position. Sans position, le sélecteur est désactivé.
- **Équipements** : Wi-Fi, parking, climatisation, terrasse, livraison, vente à emporter et réservation doivent valoir explicitement `true`.
- **Préférences alimentaires et paiements** : halal, végétarien, vegan, carte et mobile money doivent être confirmés explicitement.
- **Plat** : le plat doit exister dans un menu sourcé ; le prix demandé s’applique au plat et non à une estimation du restaurant.

Les filtres sont combinés par un `ET` logique. Le compteur du bouton **Appliquer** indique le nombre de contraintes actives. Les états React sont conservés lors du passage d’une fiche aux résultats tant que la page n’est pas rechargée.

Les suggestions historiques de cafés, glaciers ou parcs calculées par décalage artificiel de coordonnées ont été désactivées : aucun lieu voisin ne doit être inventé.
