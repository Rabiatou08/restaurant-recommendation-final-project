# Interprétation des horaires

ExplainEat AI évalue les horaires dans le fuseau `Africa/Abidjan`.

Formats actuellement reconnus à confiance élevée :

- `24/7` et `0/7` ;
- plages quotidiennes comme `11:00-17:00` ;
- jours ou intervalles OSM comme `Mo-Fr 09:00-22:00` ;
- plusieurs services comme `11:30-15:00;18:00-23:00` ;
- services traversant minuit comme `Mo-Sa 18:00-05:00` ;
- listes de jours comme `Sa,Su 06:30-23:00`.

Les textes libres, jours sans heures et constructions non prises en charge ne sont jamais devinés. Ils produisent `open_now: null` et l’interface affiche « Ouverture à confirmer » ou « Horaires inconnus ».

Le filtre « ouvert maintenant » conserve uniquement les restaurants dont le statut calculé vaut explicitement `true`. Le calcul est refait à chaque requête afin d’éviter un statut figé au démarrage du serveur.

Commande de validation :

```bash
npm run test:opening-hours
```
