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
