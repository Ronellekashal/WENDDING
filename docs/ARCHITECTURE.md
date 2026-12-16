# Architecture — HERVÉ & ESTHER WEDDING 2027

Phase 1 : architecture et conception de la base de données.

## 1. Vue d'ensemble

```mermaid
flowchart LR
    subgraph Invités
        WA[WhatsApp<br/>carte + 2 boutons]
        PDF[Faire-part PDF]
    end
    subgraph Front["Frontend Next.js (phase 2)"]
        PUB[Site public]
        INV[Espace invité<br/>/invitation/CODE]
        ADM[Administration]
        SCAN[Scanner QR<br/>agents d'accueil]
    end
    API[API FastAPI<br/>/api/v1]
    DB[(PostgreSQL 16)]
    S3[(Cloudinary / S3<br/>photos, vidéos, PDF)]
    META[WhatsApp Business<br/>Cloud API]
    MAPS[Google Maps]

    WA -->|lien unique| INV
    PDF -->|QR / lien| INV
    PUB & INV & ADM & SCAN --> API
    API --> DB
    API --> S3
    API -->|envoi des modèles| META
    META -->|statuts livré / lu| API
    PUB & INV --> MAPS
```

| Couche | Technologie | Rôle |
|---|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind, Framer Motion | Site public, faire-part animé, espace invité, administration, scanner |
| Backend | Python 3.13, FastAPI, SQLAlchemy 2, Alembic | API REST, règles métier, génération PDF/QR/Excel |
| Base | PostgreSQL 16 | Données et règles d'intégrité (contraintes + triggers) |
| Médias | Cloudinary ou stockage compatible S3 | Photos, vidéos, PDF générés (URL signées) |
| Intégrations | WhatsApp Cloud API, Google Maps, QR Code | Envoi des invitations, cartes, contrôle d'accès |

Fuseau horaire de référence : **Africa/Lubumbashi (UTC+2)**. Toutes les dates sont stockées en UTC (`timestamptz`) et affichées en heure locale.

## 2. Les trois espaces

| Espace | Accès | Contenu |
|---|---|---|
| **Public** | Tout le monde | Accueil, notre histoire, cérémonies, programme, dress code, galerie publique, livre d'or (messages validés), cadeaux (message seulement), localisation |
| **Invité** | Lien d'invitation valide | Mon invitation, confirmer ma présence, mes événements, boissons, ma table, mon QR code, photos autorisées, modalités de contribution, laisser un message |
| **Administration** | Compte équipe + rôle | Dashboard, invités, invitations, tables, boissons, galerie, scanner, cadeaux, statistiques, réglages |

Règle d'or : **on consulte librement, on ne réserve qu'avec une invitation valide.**

## 3. Rôles et permissions

Les invités n'ont pas de compte : leur lien d'invitation est leur identité. Les comptes `users` sont réservés à l'équipe.

| Permission | Admin | Coordinateur | Agent d'accueil | Photographe | Invité (lien) |
|---|:-:|:-:|:-:|:-:|:-:|
| Réglages, utilisateurs, lieux/GPS | ✅ | | | | |
| Invités, invitations, envois WhatsApp | ✅ | ✅ | | | |
| RSVP (lecture / correction) | ✅ | ✅ | | | sa réponse |
| Tables, boissons | ✅ | ✅ | | | sa table, ses boissons |
| Scanner QR / arrivées | ✅ | ✅ | ✅ | | |
| Photos et albums | ✅ | | | ✅ | albums autorisés |
| Modération livre d'or | ✅ | ✅ | | | écrire |
| Cadeaux (suivi privé) | ✅ | | | | déclarer le sien |
| Statistiques, exports | ✅ | ✅ (sans cadeaux) | | | |

L'agent d'accueil ne voit que le nom, les cérémonies autorisées, le nombre de places et la table — jamais les téléphones ni les cadeaux.

## 4. Sécurité des invitations

Chaque invitation possède deux identifiants :

| | Exemple | Stocké | Rôle |
|---|---|---|---|
| **Code** | `HE2027-X8K29` | en clair | Lisible, imprimé sur le faire-part, communiqué à l'accueil |
| **Jeton d'accès** | 32 caractères aléatoires (192 bits) | **haché (SHA-256)** | Joint au lien ; prouve qu'on détient l'invitation |

Lien envoyé : `https://<domaine>/invitation/HE2027-X8K29?k=<jeton>`

Pourquoi deux identifiants : le code seul (5 caractères) pourrait être deviné par essais successifs. Sans le jeton, la page n'affiche rien de personnel et ne permet aucune réservation. À la première ouverture, le jeton est échangé contre un cookie de session `httpOnly` et retiré de la barre d'adresse.

**Un lien partagé ne permet pas de réserver des places en plus**, pour trois raisons :

1. Le nombre de places est fixé par l'administration (`invitations.max_seats`, puis `invitation_events.seats_allowed` par cérémonie). La base refuse tout dépassement, même en cas de bug ou d'accès simultanés (triggers PostgreSQL).
2. Une invitation correspond à une seule réservation : quelqu'un qui ouvre un lien transmis modifie la même réponse, il n'en crée pas une deuxième. Chaque modification est journalisée (`audit_logs`), l'administration voit donc les changements suspects.
3. L'administration peut régénérer le jeton (l'ancien lien cesse de fonctionner) et révoquer le QR code.

**QR code** : son contenu est `HE27.<code>.<nonce>.<signature HMAC>`. Le scanner rejette tout QR falsifié, sans consulter la base. Le `nonce` permet de révoquer un QR et d'en émettre un nouveau.

Autres mesures, prévues en phase 3 et en phase 10 : mots de passe Argon2, limitation du nombre de requêtes sur `/invitation` et `/auth`, en-têtes de sécurité, HTTPS obligatoire, sauvegardes PostgreSQL quotidiennes, données financières limitées au rôle admin.

## 5. Invitation : PDF + expérience animée (décision)

**Décision : on prévoit les deux.** Une contrainte technique importante : **WhatsApp ne peut pas afficher d'animation interactive dans la conversation.** Une conversation WhatsApp accepte du texte, des images, des vidéos, des PDF et des boutons. Le parcours sera donc :

```mermaid
sequenceDiagram
    participant A as Administration
    participant API
    participant W as WhatsApp
    participant I as Invité
    A->>API: Générer les invitations (code, jeton, QR, PDF)
    A->>API: Envoyer (lot ou individuel)
    API->>W: Modèle approuvé par Meta : photo du couple + texte personnalisé + 2 boutons
    W->>I: « Découvrir mon invitation » / « Confirmer ma présence »
    I->>API: Ouvre le lien unique (statut « ouverte »)
    Note over I: Enveloppe animée, faire-part, cérémonies, cartes
    I->>API: RSVP par cérémonie, accompagnateurs, boissons
    API-->>I: Confirmation, QR code, PDF téléchargeable
    W-->>API: Statuts envoyé / livré / lu (webhook)
```

| Support | Contenu | Usage |
|---|---|---|
| **Message WhatsApp** | Image d'en-tête (photo + noms + date), texte personnalisé, 2 boutons URL avec suffixe dynamique (le jeton) | Premier contact |
| **Faire-part web animé** | Enveloppe qui s'ouvre, révélation, photo, cérémonies avec thèmes, cartes, RSVP | L'expérience principale |
| **PDF** | Faire-part élégant avec QR code et lien | Téléchargement, impression, partage, présentation à l'accueil |
| **Aperçu de lien** (Open Graph) | Image soignée affichée par WhatsApp quand le lien est partagé à la main | Envoi manuel (repli) |
| *Option* : vidéo teaser de 10 s | Animation de l'enveloppe en MP4, jointe au message | Effet « cinéma » directement dans WhatsApp |

Points à anticiper pour WhatsApp Business :
- **Meta doit approuver le modèle de message** (prévoir quelques jours).
- Un **compte WhatsApp Business vérifié** avec un numéro dédié est nécessaire.
- Chaque envoi est facturé par Meta.
- Les invités doivent avoir accepté d'être contactés.
- **Repli manuel** : un bouton « Partager via WhatsApp » ouvre `wa.me/<numéro>?text=…` avec le message déjà rempli, depuis le téléphone d'un coordinateur. Il ne coûte rien et ne demande aucune approbation.

## 6. Points d'attention signalés

- ⚠ **Chevauchement** : le mariage civil (10h–14h, Chapiteau Shekinah, Golf Météo) et le mariage religieux (12h–14h, Chapelle de Vainqueur, Rwashi) se chevauchent de 12h à 14h, **dans deux lieux différents**. Les horaires sont conservés tels quels. L'alerte est calculée automatiquement (`python -m app.cli check-schedule`) et s'affichera sur le dashboard. À clarifier par les mariés : le religieux suit-il le civil, ou les invités doivent-ils choisir ?
- **Coordonnées GPS** : elles restent vides tant que l'administration ne les a pas vérifiées (`location_verified = false`). D'ici là, le bouton « Obtenir l'itinéraire » est masqué, pour éviter d'envoyer des invités au mauvais endroit.
- **Date limite RSVP** : une valeur provisoire (5 février 2027) est configurable dans `settings`. **À confirmer.**
- **Cadeaux** : aucune coordonnée de paiement n'a été inventée. `gifts.methods` est vide et réservé aux invités munis d'une invitation valide.
- **Domaine** : `wedding2027.com` est un exemple. Le domaine réel est réglé par `PUBLIC_BASE_URL`.

## 7. Arborescence

```
herve-esther-wedding-2027/
├── docker-compose.yml          PostgreSQL + API (frontend ajouté en phase 2)
├── .env.example
├── docs/
│   ├── ARCHITECTURE.md         ce document
│   ├── DATABASE.md             schéma, relations, règles d'intégrité
│   └── ROADMAP.md              les 10 phases
├── backend/
│   ├── app/
│   │   ├── main.py             application FastAPI
│   │   ├── cli.py              seed, check-schedule
│   │   ├── seed.py             3 cérémonies, boissons, réglages
│   │   ├── core/               config, codes & jetons, signature QR
│   │   ├── db/                 base déclarative, session
│   │   ├── models/             20 tables (SQLAlchemy 2)
│   │   ├── schemas/            schémas Pydantic (entrée/sortie API)
│   │   ├── services/           logique métier (programme, RSVP, tables…)
│   │   └── api/v1/             routes (public ; invité, admin, scanner à venir)
│   ├── alembic/versions/       0001 schéma, 0002 triggers d'intégrité
│   └── tests/                  tests sur un vrai PostgreSQL
└── frontend/                   Next.js (phase 2)
    └── (prévu) app/(public) · app/invitation/[code] · app/admin · app/scan
```
