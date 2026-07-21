# O’gust — Restaurant Recommendation Final Project

O’gust est un assistant intelligent de découverte et de recommandation de restaurants en
Côte d’Ivoire utilisant l'IA explicable, les embeddings, le RAG et PostgreSQL pour fournir des recommandations personnalisées, vérifiées et transparentes.

## Installation

```bash
npm install
docker compose up -d postgres
npm run db:migrate
npm run data:import:osm -- Abidjan
npm run data:quality
npm run dev
```

Configurez d’abord `.env` à partir de `.env.example`. La clé Gemini est
facultative pour les fonctions disposant d’un repli local. `DATABASE_URL` active
les données PostgreSQL sourcées. Sans cette variable, l’application utilise le
fichier JSON historique, explicitement marqué comme jeu de démonstration.

## Commandes

- `npm run dev` : serveur Express et interface Vite ;
- `npm run lint` : contrôle TypeScript ;
- `npm run build` : construction de production ;
- `npm run db:migrate` : création/mise à jour du schéma PostgreSQL ;
- `npm run data:import:osm -- Abidjan` : import idempotent OpenStreetMap ;
- `npm run data:import:gouv -- --dry-run hotels-et-restauration-en-cote-divoire.xlsx` : aperçu de l’import officiel ;
- `npm run data:import:gouv -- hotels-et-restauration-en-cote-divoire.xlsx` : ajoute uniquement les fiches officielles absentes ;
- `npm run data:quality` : contrôles de provenance et de cohérence.

La politique de collecte, les statuts de vérification et les règles de provenance
sont détaillés dans [docs/DATA.md](docs/DATA.md).

La matrice d’avancement par rapport aux exigences académiques est disponible dans
[docs/CAHIER_DES_CHARGES.md](docs/CAHIER_DES_CHARGES.md). Elle distingue les
fonctions conformes, partielles et bloquées par l’absence d’un corpus licencié.

L’alimentation sécurisée des plats, prix et disponibilités est expliquée dans
[docs/GESTION_MENUS.md](docs/GESTION_MENUS.md).

Les formats reconnus par le filtre « ouvert maintenant » sont documentés dans
[docs/HORAIRES.md](docs/HORAIRES.md).

Les règles strictes de combinaison des contraintes sont décrites dans
[docs/FILTRES.md](docs/FILTRES.md).

## Attribution

Les établissements importés depuis OpenStreetMap requièrent l’attribution :
`© OpenStreetMap contributors`, données disponibles sous ODbL 1.0.

