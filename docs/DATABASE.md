# Base de données — PostgreSQL 16

Les 19 tables demandées, plus `audit_logs` (journal des actions sensibles).
Les clés primaires sont des UUID (`gen_random_uuid()`), sauf pour `settings`, dont la clé est un texte.
Les énumérations sont stockées en `VARCHAR` avec une contrainte `CHECK`, ce qui permet d'ajouter une valeur facilement.

## Diagramme des relations

```mermaid
erDiagram
    guests ||--o| invitations : "reçoit"
    invitations ||--|{ invitation_events : "autorise"
    events ||--o{ invitation_events : ""
    invitation_events ||--o| rsvp : "réponse par cérémonie"
    invitations ||--o{ companions : "accompagnateurs"
    invitations ||--o{ qr_codes : ""
    invitation_events ||--o{ check_ins : "arrivée (1 max)"
    qr_codes ||--o{ check_ins : ""
    events ||--o{ tables : "plan de salle"
    tables ||--o{ table_assignments : "places"
    invitation_events ||--o{ table_assignments : ""
    companions ||--o| table_assignments : ""
    drinks ||--o{ drink_selections : ""
    invitation_events ||--o{ drink_selections : ""
    albums ||--o{ photos : ""
    events ||--o{ albums : ""
    invitations ||--o{ guestbook : ""
    invitations ||--o{ gifts : ""
    invitations ||--o{ notifications : "envois WhatsApp"
    users ||--o{ check_ins : "agent"
    users ||--o{ photos : "photographe"
    users ||--o{ audit_logs : ""

    invitations {
        uuid id PK
        varchar code UK "HE2027-X8K29"
        varchar access_token_hash UK
        uuid guest_id FK,UK
        varchar kind "individual | family"
        varchar status "draft→generated→sent→opened→responded"
        int max_seats "1..20, invité inclus"
    }
    invitation_events {
        uuid id PK
        uuid invitation_id FK
        uuid event_id FK
        int seats_allowed "≤ max_seats"
    }
    rsvp {
        uuid id PK
        uuid invitation_event_id FK,UK
        varchar status "pending | attending | declined"
        int attendees_count "≤ seats_allowed"
    }
    table_assignments {
        uuid table_id FK
        uuid event_id
        uuid invitation_id
        uuid guest_id "XOR"
        uuid companion_id "XOR"
    }
```

## Tables

| Table | Rôle | Points clés |
|---|---|---|
| `users` | Comptes de l'équipe | `role` : admin, coordinator, reception, photographer ; e-mail unique |
| `guests` | Invités principaux | Téléphone au format E.164 (`+243…`) vérifié ; côté (marié, mariée, les deux) ; catégorie |
| `invitations` | Faire-part personnel | Code unique au format contrôlé, jeton haché, `max_seats`, suivi envoi/ouverture, date limite propre, verrouillage |
| `invitation_events` | Autorisation par cérémonie | `UNIQUE (invitation, event)` ; quota `seats_allowed` |
| `events` | Les 3 cérémonies | Horaires, lieu, GPS (vide par défaut), `location_verified`, dress code, palette `theme`, `has_seating`, `has_drinks` |
| `rsvp` | Réponse **par cérémonie** | Une réponse au maximum par autorisation ; cohérence statut / nombre |
| `companions` | Accompagnateurs nommés | Pré-remplis ou ajoutés par l'invité ; plafonnés |
| `tables` | Plan de salle | Par cérémonie ; numéro unique ; capacité ; position x/y/rotation pour le glisser-déposer |
| `table_assignments` | Une ligne = une personne placée | Invité principal **ou** accompagnateur ; une place par personne et par cérémonie |
| `drinks` | Catalogue | Unités, verres par unité, unités par casier : base du calcul des quantités |
| `drink_selections` | Choix par invitation | Total plafonné au quota de places |
| `qr_codes` | QR personnel | `nonce` unique, révocable |
| `check_ins` | Arrivées | `UNIQUE (invitation, event)` empêche le double enregistrement ; contrôle indépendant par cérémonie |
| `albums` / `photos` | Galerie | Visibilité public / guests / private, téléchargement autorisé ou non, publication ; fichiers dans S3/Cloudinary (seule la clé est stockée) |
| `guestbook` | Livre d'or | Statut de modération ; seuls les messages `approved` sont publics |
| `gifts` | Cadeaux déclarés | Montant facultatif (> 0), devise (USD, CDF, EUR, ZAR), mode, statut, confirmation ; **réservé à l'admin** |
| `notifications` | Envois et statuts | Canal (WhatsApp, SMS, e-mail, manuel), modèle, identifiant fournisseur, erreur |
| `settings` | Réglages administrables | `scope` : public, guests ou private ; seule la portée `public` est exposée sans invitation |
| `audit_logs` | Traçabilité | Acteur (utilisateur ou invitation), action, entité, détails, IP |

## Règles d'intégrité garanties par la base

L'API vérifiera aussi ces règles pour afficher des messages clairs. Comme la base les applique elle-même, aucun chemin ne peut les contourner : ni un bug, ni un script, ni deux requêtes simultanées. Les triggers verrouillent la ligne parente (`SELECT … FOR UPDATE`), ce qui fait passer les demandes concurrentes l'une après l'autre.

| # | Règle | Mécanisme | Nom de la contrainte |
|---|---|---|---|
| 1 | Places d'une cérémonie ≤ places de l'invitation | trigger | `seats_allowed_within_invitation` |
| 2 | On ne peut pas réduire `max_seats` sous l'usage actuel | trigger | `max_seats_not_below_usage` |
| 3 | Accompagnateurs ≤ `max_seats − 1` | trigger | `companions_within_invitation` |
| 4 | Participants RSVP ≤ places autorisées | trigger | `attendees_within_seats` |
| 5 | « Présent » ⇒ au moins 1 participant ; « absent » ⇒ 0 | CHECK | `attendees_match_status` |
| 6 | Une seule réponse par invitation et par cérémonie | UNIQUE | `uq_rsvp_invitation_event_id` |
| 7 | Arrivée uniquement à une cérémonie autorisée | FK composite | `fk_check_ins_invitation_event` |
| 8 | Pas de double enregistrement d'arrivée | UNIQUE | `uq_check_ins_invitation_id_event_id` |
| 9 | Personnes arrivées ≤ places autorisées | trigger | `check_in_within_seats` |
| 10 | Capacité des tables (y compris quand on la réduit) | trigger | `table_capacity` |
| 11 | La table appartient à la cérémonie ; l'invitation y est autorisée ; la personne appartient à l'invitation | 3 FK composites | `fk_table_assignments_*` |
| 12 | Exactement une personne par place ; une place par personne et par cérémonie | CHECK + UNIQUE | `exactly_one_person`, `uq_table_assignments_event_id_*` |
| 13 | Personnes placées ≤ places autorisées | trigger | `assignments_within_seats` |
| 14 | Boissons choisies ≤ places autorisées | trigger | `drinks_within_seats` |
| 15 | Format du code, du téléphone, des coordonnées GPS, des montants et des devises | CHECK | `code_format`, `phone_e164`, `latitude_range`, `amount_positive`… |

L'API lira `diag.constraint_name` sur les erreurs PostgreSQL pour les traduire en messages clairs pour l'invité, par exemple « Votre invitation compte 2 places ».

## Migrations

```
alembic upgrade head      # applique 0001 (schéma) + 0002 (triggers)
alembic downgrade base    # retour à zéro (testé)
alembic check             # vérifie que les modèles et la base sont alignés
```
