# Mise en ligne

## Étape 1 — Le site public (possible dès maintenant)

Le site fonctionne sans le backend : il affiche alors les données par défaut (cérémonies, horaires, lieux, thèmes).
L'hébergement recommandé est **Vercel** : gratuit pour ce volume, rapide, avec HTTPS automatique.

1. Créer un compte sur vercel.com avec le compte GitHub qui possède le dépôt.
2. *Add New → Project*, choisir le dépôt, puis **Root Directory : `frontend`**.
3. Variables d'environnement (facultatives au début) :
   - `SITE_URL` : l'adresse définitive du site, par exemple `https://herve-esther.com`.
   - `API_URL` : l'adresse de l'API, une fois celle-ci déployée (étape 2).
4. *Deploy*. Le site est en ligne sur `https://<projet>.vercel.app`.
5. Nom de domaine : *Settings → Domains*, ajouter le domaine acheté, puis suivre les instructions DNS.

Chaque push sur la branche principale redéploie automatiquement le site.

## Étape 2 — L'API et la base (nécessaires à partir des invitations, phase 3)

Plusieurs options conviennent. Une base PostgreSQL gérée s'occupe des sauvegardes :

| Service | API (FastAPI) | Base PostgreSQL |
|---|---|---|
| Render | Web Service, dossier `backend`, Dockerfile fourni | Render PostgreSQL |
| Railway | Service depuis le dépôt, dossier `backend` | Plugin PostgreSQL |
| VPS (OVH, Hetzner…) | `docker compose up -d` | Inclus dans le compose (prévoir les sauvegardes) |

Au démarrage de l'API :

```bash
alembic upgrade head
python -m app.cli seed
```

Variables à définir : `DATABASE_URL`, `SECRET_KEY` (longue et aléatoire), `PUBLIC_BASE_URL` (adresse du site), `CORS_ORIGINS`.

Une fois l'API en ligne, renseigner son adresse dans la variable `API_URL` du site sur Vercel. Les données administrées (lieux vérifiés, textes) apparaissent alors sur le site en moins d'une minute.

## Avant d'annoncer le site

- [ ] Photos des mariés (`frontend/public/images/` + `src/lib/content.ts`).
- [ ] Textes de « Notre histoire », puis `STORY_IS_DRAFT = false`.
- [ ] Coordonnées GPS vérifiées des deux lieux (`set-location`).
- [ ] Nom de domaine.
- [ ] Organisation du chevauchement civil / religieux (12h–14h) confirmée.
