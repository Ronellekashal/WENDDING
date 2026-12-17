# Mise en ligne

## Étape 1 — Le site public (possible dès maintenant)

Le site fonctionne sans le backend : il affiche alors les données par défaut (cérémonies, horaires, lieux, thèmes).
L'hébergement recommandé est **Vercel** : gratuit pour ce volume, rapide, avec HTTPS automatique.

1. Aller sur **vercel.com** → *Sign Up* → *Continue with GitHub*, avec le compte **ronellekashal** (propriétaire du dépôt WENDDING). Choisir l'offre gratuite *Hobby*.
2. *Add New… → Project* → dans la liste, **Import** à côté de `WENDDING`.
   Si le dépôt n'apparaît pas : *Adjust GitHub App Permissions* et autoriser Vercel sur WENDDING.
3. Avant de cliquer sur *Deploy* :
   - **Root Directory** : *Edit* → choisir **`frontend`** (indispensable).
   - Framework Preset : *Next.js* (détecté automatiquement). Ne rien changer aux commandes.
   - Environment Variables : **rien à ajouter pour l'instant**.
4. *Deploy*. Après 1 à 2 minutes, le site est en ligne sur `https://<projet>.vercel.app`.
5. Nom de domaine (plus tard) : *Settings → Domains*, ajouter le domaine acheté, suivre les instructions DNS,
   puis ajouter la variable `SITE_URL` = `https://le-domaine` et redéployer.

Sans variable, le site utilise automatiquement son adresse Vercel pour les aperçus WhatsApp (photo du couple),
et affiche les données par défaut des cérémonies sans contacter d'API.
`API_URL` ne sera à renseigner qu'une fois l'API déployée (étape 2).

Chaque push sur la branche principale redéploie automatiquement le site.

## Étape 2 — L'API et la base (nécessaires à partir des invitations, phase 3)

### Avec Render (le plus simple : fichier `render.yaml` fourni)

1. Sur [render.com](https://render.com), créer un compte (« Sign up with GitHub ») et autoriser l'accès au dépôt `WENDDING`.
2. **New → Blueprint**, choisir le dépôt `WENDDING`. Render lit `render.yaml` et propose : la base `he2027-db` et l'API `he2027-api` (région Francfort).
3. Render demande deux valeurs : `PUBLIC_BASE_URL` et `CORS_ORIGINS`. Mettre dans les deux l'adresse du site Vercel, sans `/` final (ex. `https://wendding.vercel.app`).
4. **Apply**. Le premier déploiement prend quelques minutes ; les migrations et les cérémonies sont chargées automatiquement au démarrage. Vérifier `https://<adresse-de-l-api>.onrender.com/health` → `{"status":"ok","database":"ok"}`.
5. Sur Vercel : **Settings → Environment Variables**, ajouter `API_URL` = l'adresse de l'API (ex. `https://he2027-api.onrender.com`), puis **Deployments → Redeploy**.
6. Créer le compte administrateur (voir plus bas), puis se connecter sur `https://<site>/admin`.

**Formule gratuite** (réglage actuel de `render.yaml`) : l'API s'endort après 15 min sans visite (réveil ~1 min) et la base gratuite expire au bout de 30 jours. Avant d'envoyer les vraies invitations, passer l'API en « Starter » et la base en « Basic » dans le tableau de bord Render (les données sont conservées).

### Autres hébergeurs

| Service | API (FastAPI) | Base PostgreSQL |
|---|---|---|
| Railway | Service depuis le dépôt, dossier `backend` | Plugin PostgreSQL |
| VPS (OVH, Hetzner…) | `docker compose up -d` | Inclus dans le compose (prévoir les sauvegardes) |

L'image Docker de l'API applique les migrations et charge les données de base à chaque démarrage (`alembic upgrade head && python -m app.cli seed`, relançable sans doublons).

Variables à définir : `DATABASE_URL`, `SECRET_KEY` (longue et aléatoire), `PUBLIC_BASE_URL` (adresse du site), `CORS_ORIGINS`.

Pour générer une `SECRET_KEY` :

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

⚠️ Ne changez plus la `SECRET_KEY` une fois les invitations envoyées : tous les liens et QR codes deviendraient invalides.

Une fois l'API en ligne, renseigner son adresse dans la variable `API_URL` du site sur Vercel, puis redéployer. Les données administrées (lieux vérifiés, textes) apparaissent alors sur le site en moins d'une minute, et l'espace équipe (`/admin`) s'active.

### Créer les comptes de l'équipe

Depuis le terminal du service API (Render : onglet « Shell ») — le mot de passe est demandé sans s'afficher, jamais tapé dans la commande :

```bash
python -m app.cli create-user prenom@exemple.com "Prénom Nom" admin
```

Rôles : `admin` (tout), `coordinator` (invitations), `reception` (accueil, phase 6), `photographer` (galerie, phase 7). Pour changer un mot de passe : `python -m app.cli set-password prenom@exemple.com`.

## Avant d'annoncer le site

- [x] Photos des mariés (45 photos, séances en blanc et en noir).
- [ ] Textes de « Notre histoire », puis `STORY_IS_DRAFT = false`.
- [ ] Coordonnées GPS vérifiées des deux lieux (`set-location`).
- [ ] Nom de domaine.
- [ ] Organisation du chevauchement civil / religieux (12h–14h) confirmée.
