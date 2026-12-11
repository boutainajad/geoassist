# GeoAssist

Application web de localisation et de suivi d'interventions techniques de proximité.
Le client signale une panne sur un de ses sites, le technicien recherche les demandes proches de sa position, la prend en charge puis la clôture.

## Stack
- Back : Node.js, Express, Mongoose (ES Modules), JWT, bcryptjs
- Front : React (Vite), React Router, Leaflet / React Leaflet
- Base : MongoDB (index 2dsphere)
- Tests : Jest (unitaires), Postman (recette)

## Architecture
```
backend/src
  routes/        URL + protection par rôle
  middlewares/   authenticate, authorize, errorHandler
  controllers/   lecture de la requête, appel du service, réponse
  services/      logique métier et requêtes MongoDB
  models/        schémas Mongoose, validations, index
  utils/         createError, statuts, historique
frontend/src
  pages/ components/ context/ api.js
```
Flux : requête → route → middlewares (JWT, rôle) → controller → service → modèle → MongoDB. Toute erreur passe par `next(err)` vers `errorHandler` (400, 401, 403, 404, 409).

## Installation
Prérequis : Node 18+, MongoDB local.
```bash
# Back
cd backend
npm install
cp .env.example .env
npm run dev
# Front
cd ../frontend
npm install
cp .env.example .env
npm run dev
```
Variables back (`.env.example`) : `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`. Variable front : `VITE_API_URL`.

`npm run seed` est facultatif : il efface les données existantes avant de créer les comptes et les exemples. Ne pas le lancer pour reconnecter une base déjà remplie.

## Connexion du frontend au backend

1. Démarrer MongoDB, puis lancer `npm run dev` dans `backend`.
2. Dans `frontend/.env`, utiliser `VITE_API_URL=/api`.
3. Lancer `npm run dev` dans `frontend`. Après un changement du fichier `.env` ou de la configuration Vite, redémarrer ce serveur.
4. Ouvrir l'adresse affichée par Vite et se connecter avec un compte existant.

En développement, Vite transmet `/api` à `http://localhost:5000`. Le navigateur utilise ainsi la même origine pour la page et ses requêtes, même si Vite choisit un autre port. Si le backend utilise un autre port, modifier la cible `server.proxy` dans `vite.config.js`.

Pour un backend hébergé séparément, renseigner son adresse complète, par exemple `VITE_API_URL=https://ton-backend.example/api`, puis reconstruire le frontend. Dans ce cas, `CLIENT_URL` du backend doit correspondre à l'origine exacte du frontend. En production avec `VITE_API_URL=/api`, l'hébergement doit transmettre `/api` au backend : le proxy de développement Vite ne fait pas partie des fichiers compilés.

Les listes renvoyées par cette API sont directement des tableaux JSON. `api("/sites")` retourne donc le tableau, sans `.data`. Les documents utilisent `_id`, et le profil `/auth/me` utilise `id`.

| Page | Requête de lecture |
|---|---|
| Connexion / restauration de session | `POST /api/auth/login`, `GET /api/auth/me` |
| Mes sites | `GET /api/sites`, `GET /api/secteurs?actif=true` |
| Signaler une panne | `GET /api/sites` |
| Mes interventions | `GET /api/interventions?statut=...&secteur=...`, `GET /api/secteurs` |
| Détail, historique et notes | `GET /api/interventions/:id` |
| Tableau de bord | `GET /api/statistiques/secteurs?from=...&to=...` |
| Position et disponibilité | `GET /api/auth/me` |
| Recherche | `GET /api/auth/me`, `GET /api/interventions/proches?rayon=...` |
| Mes missions | `GET /api/interventions` (filtré par le backend pour le technicien connecté) |

Chaque requête authentifiée envoie `Authorization: Bearer <token>`. Une réponse `401` ferme la session ; une réponse `403` affiche le refus sans supprimer le jeton. Une panne réseau au chargement du profil conserve le jeton et propose de réessayer.

Une liste vide peut être normale : les sites et les interventions sont limités au client connecté, et les missions au technicien affecté. La recherche nécessite un technicien disponible, une position enregistrée et aucune mission active.

Vérifications, depuis `frontend` :

```bash
npm test
npm run build
npm run lint
```

Les tests de la fonction API simulent les réponses HTTP et ne modifient pas MongoDB. Pour vérifier les vraies données, parcourir les pages avec un compte client puis un compte technicien et vérifier les filtres, les détails et la reconnexion après actualisation.

## Comptes de test (mot de passe `Password123`)
client1@geoassist.ma, client2@geoassist.ma, tech1@geoassist.ma, tech2@geoassist.ma

## Modèles de données
- **User** : nom, email unique normalisé, motDePasse (haché), role, disponibilite, localisation (Point), positionUpdatedAt
- **Secteur** : code unique normalisé, libelle, actif
- **Site** : nom, adresse, client, secteur, localisation (Point)
- **Intervention** : titre, description, client, site, secteur, technicien, localisation (copie du site), statut, missionActive, createdAt, closedAt, historique[], notes[]

## GeoJSON et index géospatiaux
Les positions sont des `Point` : `{ "type": "Point", "coordinates": [longitude, latitude] }`. Le serveur valide le type, le nombre de coordonnées et leurs bornes.
- Index `2dsphere` sur `Intervention.localisation` (obligatoire pour `$geoNear`).
- La position du site est copiée dans l'intervention pour permettre la recherche géospatiale directe.
- Index unique partiel sur `Intervention.technicien` (si `missionActive`) : un technicien ne peut avoir qu'une mission active.

## Endpoints
| Méthode et route | Accès | Rôle |
|---|---|---|
| POST /api/auth/login | Public | Connexion, retourne un JWT |
| GET /api/auth/me | Authentifié | Profil courant |
| GET /api/secteurs | Client | Secteurs (filtre `actif=true`) |
| GET, POST /api/sites | Client | Liste, création |
| PATCH /api/sites/:id | Client propriétaire | Modifie nom et adresse |
| GET /api/interventions | Authentifié | Liste (filtres `statut`, `secteur`) |
| POST /api/interventions | Client | Signalement (201) |
| GET /api/interventions/proches | Technicien disponible | `$geoNear`, `rayon` en km |
| GET /api/interventions/:id | Auteur ou technicien affecté | Détail, notes, historique |
| PATCH /api/interventions/:id/prise-en-charge | Technicien disponible | Prise en charge atomique |
| PATCH /api/interventions/:id/statut | Technicien affecté | `en_cours` puis `terminee` |
| POST /api/interventions/:id/notes | Auteur ou technicien affecté | Note de 1 à 1000 caractères (201) |
| PATCH /api/techniciens/me/position | Technicien | Point GeoJSON + horodatage |
| PATCH /api/techniciens/me/disponibilite | Technicien | Booléen |
| GET /api/statistiques/secteurs | Client | Période `from`, `to` |

## Agrégation 1 : proximité
`$geoNear` (première étape : near = position du technicien, `maxDistance` = rayon en mètres, `distanceMultiplier` 0,001 pour les km, `query` statut = à prendre en charge) → `$limit` 5 → `$lookup` sites et secteurs → `$project` (id, titre, nom du site, secteur, distanceKm). Le tri par distance croissante est assuré par `$geoNear`.

## Agrégation 2 : statistiques
`$match` (client connecté + période de signalement) → `$group` par secteur (total, terminées via `$sum`/`$cond`, délai moyen via `$avg` sur les interventions terminées, en minutes) → `$lookup` secteurs → `$project` → `$sort`. Sans clôture la moyenne vaut `null`. Les secteurs inactifs ayant des interventions sont inclus.

## Règles clés
- Prise en charge atomique : `findOneAndUpdate` conditionné sur le statut ; une seule requête concurrente aboutit, l'autre reçoit 409.
- Transitions : `affectee` → `en_cours` → `terminee`, sinon 409.
- Historique et statut écrits dans la même opération.
- L'identité (auteur, propriétaire, technicien) vient toujours du JWT.

## Tests
```bash
cd backend
npm test
```
Recette : `docs/postman/` (collection + environnement), à lancer après `npm run seed`.

## Dépendances
express (API), mongoose (modèles), jsonwebtoken (JWT), bcryptjs (hachage), dotenv (config), cors, nodemon et jest (dev), react, react-router-dom (navigation), leaflet et react-leaflet (cartes).

## Conventions
Branche `feature/GEOAS-n`, commit `type(GEOAS-n): message`, board Jira lié à GitHub, règles d'automatisation Jira (branche automatique, PR fusionnée = Terminé).
