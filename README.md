# HERVÉ & ESTHER — WEDDING 2027

Plateforme événementielle du mariage d'Hervé & Esther, le **vendredi 19 février 2027** à Lubumbashi.
Elle réunit un site public, des invitations numériques personnalisées (WhatsApp, QR code, PDF) et une administration complète : invités, RSVP, tables, boissons, arrivées, galerie, cadeaux.

| Cérémonie | Heure | Lieu | Thème |
|---|---|---|---|
| Mariage civil | 10h00 – 14h00 | Chapiteau Shekinah, Golf Météo | Bordeaux, vert olive, rose pâle |
| Mariage religieux | 12h00 – 14h00 | Temple Chapelle de Vainqueur, Rwashi, route Kiwele | Aucun dress code imposé |
| Soirée dansante | à partir de 20h00 | Chapiteau Shekinah, Golf Météo | Noir |

**État : phase 1 terminée** (architecture et base de données). Voir [docs/ROADMAP.md](docs/ROADMAP.md).

## Documentation

- [Architecture](docs/ARCHITECTURE.md) : espaces, rôles, sécurité des invitations, parcours WhatsApp/PDF.
- [Base de données](docs/DATABASE.md) : schéma, relations, règles d'intégrité.
- [Feuille de route](docs/ROADMAP.md) : les 10 phases et les décisions en attente.

## Démarrage rapide

### Avec Docker

```bash
cp .env.example .env
docker compose up --build
```

L'API est servie sur http://localhost:8000/docs. Au démarrage, le conteneur applique les migrations et charge les données initiales.

### Sans Docker (PostgreSQL 16 local)

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
export DATABASE_URL=postgresql+psycopg://wedding:wedding@localhost:5432/wedding
alembic upgrade head
python -m app.cli seed
uvicorn app.main:app --reload
```

### Tests

Les tests tournent contre un vrai PostgreSQL, car les règles d'intégrité sont des triggers :

```bash
cd backend
export TEST_DATABASE_URL=postgresql+psycopg://wedding:wedding@localhost:5432/wedding_test
pytest
```

### Commandes utiles

| Commande | Effet |
|---|---|
| `python -m app.cli seed` | Charge les 3 cérémonies, les boissons et les réglages (relançable sans doublons) |
| `python -m app.cli check-schedule` | Signale les cérémonies qui se chevauchent |
| `alembic upgrade head` / `alembic downgrade base` | Applique / annule les migrations |

## API disponible (phase 1)

| Route | Description |
|---|---|
| `GET /health` | État de l'API et de la base |
| `GET /api/v1/events` | Les 3 cérémonies (horaires, lieux, thèmes, itinéraire si le lieu est vérifié) |
| `GET /api/v1/events/{slug}` | Une cérémonie : `mariage-civil`, `mariage-religieux`, `soiree-dansante` |
| `GET /api/v1/settings/public` | Réglages publics uniquement (jamais les modalités de contribution) |
