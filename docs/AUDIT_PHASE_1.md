# Audit ExplainEat AI — Phase 1

Stack réellement conservée : React + TypeScript + Vite, Express + TypeScript et PostgreSQL. Aucun composant Spring Boot n’est utilisé.

| Exigence | Présente | Partielle | Absente | Commentaire |
|---|:---:|:---:|:---:|---|
| Recherche par plat | | ✓ | | Extraction présente, mais aucun menu réel n’est encore importé. |
| Recherche en langage naturel | ✓ | | | Gemini facultatif avec analyseur local de secours. |
| Prix en FCFA | | ✓ | | Pris en charge par le modèle ; aucune valeur n’est inventée si inconnue. |
| Géolocalisation | ✓ | | | Autorisation navigateur et sélection manuelle. |
| Distance | ✓ | | | Haversine depuis la position ou le centre de la ville. |
| Disponibilité du plat | | ✓ | | Statuts et confirmations persistantes ajoutés ; données restaurant nécessaires. |
| Restaurant ouvert maintenant | | ✓ | | Horaires bruts présents pour une minorité ; ne plus confondre horaires renseignés et ouverture actuelle. |
| Appel ou WhatsApp | ✓ | | | Désactivés lorsque le contact est absent. |
| Itinéraire | ✓ | | | Ouverture Google Maps depuis les coordonnées réelles. |
| Alternatives | | ✓ | | Classement disponible ; réponse dédiée à compléter avec le corpus de plats. |
| Score de pertinence | ✓ | | | Score déterministe multi-critères, sans métriques fictives. |
| Explication IA | ✓ | | | Par défaut déterministe et limitée aux preuves disponibles. |
| Avis | | ✓ | | Modèle présent, corpus réel absent. |
| Réservation | ✓ | | | Demande persistante, file d’administration et décision confirmée/refusée/annulée avec note de traitement. |
| Signalement d’informations incorrectes | ✓ | | | Saisie persistante et modération sécurisée avec statut, note et date de résolution. |

## Blocage de données

La base contient 4 243 établissements réels, mais aucun menu ni avis client réel. Par conséquent, ExplainEat AI ne doit pas affirmer qu’un restaurant vend un plat, afficher un prix de plat ou annoncer une disponibilité avant qu’une source restaurant, administrateur ou utilisateur contrôlé ne l’ait confirmé.

Le contrôle qualité signale également 4 067 établissements sans adresse postale détaillée. Ils conservent leurs coordonnées géographiques réelles et leur ville, mais l’interface ne doit pas transformer la ville en adresse vérifiée.

## Sécurité et contrôle automatique

- Routes administratives protégées par clé comparée en temps constant.
- Limitation de débit sur le chatbot, les réservations et les signalements.
- Corps JSON limité à 64 Ko et en-têtes HTTP défensifs activés.
- `/api/health` vérifie réellement PostgreSQL et le volume du catalogue chargé.
- `npm run test:smoke` contrôle le backend PostgreSQL, le chatbot strict, la recherche persistée et le refus d’accès administratif sans clé.
- `npm run test:search` contrôle les intentions NLP, la recherche stricte par plat, les horaires, les équipements confirmés, le dédoublonnage, les noms génériques et les scores de confiance.

## Explicabilité de la qualité des données

La pertinence et la complétude sont affichées séparément. La pertinence est ajustée lorsque la fiche manque d’horaires, contacts, prix, avis, photo ou localisation détaillée. L’utilisateur peut consulter les champs manquants depuis le niveau « Données solides », « Données partielles » ou « Données limitées ».
