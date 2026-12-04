# Barrode.com — Site web (frontend React)

Le site partage **la même API** que l'application mobile : le backend du dossier
`Barrode.com-MobileApp/backend`. Un post publié sur le site apparaît dans l'app, et inversement.

## Lancer le site en local

1. Démarrer l'API (dans `Barrode.com-MobileApp/backend`) : Docker Desktop ouvert, puis `npm run db:up` et `npm run dev`.
   Dans le `.env` de l'API, `CORS_ORIGINS` doit contenir `http://localhost:3000`.
2. Dans ce dossier : `npm install` (la première fois), puis `npm start`.
3. Ouvrir http://localhost:3000.

L'adresse de l'API est dans `.env.development` (`REACT_APP_API_BASE_URL=http://localhost:5001`).
En production, la variable reste vide : le site appelle `/api` sur sa propre adresse et
`vercel.json` redirige ces appels vers l'API.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm start` | Site en développement (rechargement automatique) |
| `npm test` | Tests (Jest + Testing Library) |
| `npm run build` | Version optimisée pour la production (dossier `build/`) |

## Architecture

```
src/
├── api/                 Appels à l'API (un fichier par ressource)
│   ├── client.js        Client axios : jeton en mémoire, renouvellement automatique de la session
│   ├── auth.api.js      Connexion, inscription, déconnexion
│   ├── users.api.js     Profil, photo, abonnements, suggestions
│   ├── posts.api.js     Posts, likes, commentaires, tendances
│   └── errors.js        Messages d'erreur lisibles
├── store/               État partagé (Redux Toolkit)
│   ├── sessionSlice.js  Utilisateur connecté et comptes suivis
│   └── postsSlice.js    Fil d'actualité, tendances, commentaires
├── components/          Composants d'interface (RouteGuards = pages protégées)
├── pages/               Une page par route : /login, /register, /feed, /profil, /trending
└── styles/              Feuilles de style
```

Un composant ne parle jamais directement à axios : il déclenche une action du store
(ex. `dispatch(toggleLike(post))`), qui appelle `api/`, puis met l'état à jour.

## Session et sécurité

- L'**access token** (15 min) est gardé en mémoire, jamais dans `localStorage`.
- Le **refresh token** est dans un cookie `httpOnly` posé par l'API (en-tête `X-Auth-Mode: cookie`) :
  le JavaScript ne peut pas le lire, ce qui protège la session contre le vol par XSS.
- Quand l'access token expire, `api/client.js` le renouvelle une seule fois puis rejoue la requête.
- Au rechargement de la page, le cookie permet de retrouver la session sans se reconnecter.

## Tests

`npm test` lance les tests du client HTTP (renouvellement de session), des deux slices Redux
et du formulaire de connexion.
