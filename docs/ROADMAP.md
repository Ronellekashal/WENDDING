# Feuille de route

On ne passe à une phase que lorsque la précédente fonctionne.

| Phase | Contenu | Statut |
|---|---|---|
| **1** | Architecture, base de données, migrations, règles d'intégrité, seed, API publique minimale, tests | ✅ Terminée |
| **2** | Site public : Next.js, direction « Luxury Editorial » (crème, typographies, détails dorés ; déclinaison noire pour la soirée), accueil, compte à rebours, histoire, cérémonies, programme, dress code, localisation, galerie, livre d'or, cadeaux, espace invité (accueil) | ✅ Terminée |
| **3** | Authentification de l'équipe (Argon2, rôles), invitations individuelle / couple / famille (code, lien secret, QR, PDF), faire-part animé avec enveloppe, espace équipe (création, envoi WhatsApp, suivi des ouvertures) | ✅ Terminée (à mettre en ligne avec l'API) |
| 4 ⏭ | RSVP par cérémonie, accompagnateurs, date limite, modification | |
| 5 | Boissons (sélection, calcul des quantités), plan de salle en glisser-déposer, impression | |
| 6 | QR codes, scanner mobile, arrivées par cérémonie | |
| 7 | Galerie et albums (S3/Cloudinary), téléchargements, livre d'or modéré | |
| 8 | Dashboard temps réel, graphiques, exports Excel et PDF, suivi des cadeaux | |
| 9 | WhatsApp Business Cloud API (modèles, envois en lot, webhooks de statut), repli `wa.me`, Google Maps | |
| 10 | Tests de bout en bout, sécurité (limitation des requêtes, en-têtes, audit), sauvegardes, déploiement | |

Après le mariage, le site passe en « mode souvenirs » (réglage `site.memories_mode`).

## Décisions à prendre par les mariés

1. **Chevauchement civil / religieux** (12h–14h, deux lieux différents) : confirmer l'organisation.
2. **Date limite RSVP** : 5 février 2027 est une valeur provisoire.
3. **Coordonnées GPS** des deux lieux, à relever sur place.
4. **Modalités de contribution** pour les cadeaux (Mobile Money, virement, sur place…).
5. **Nom de domaine** définitif.
6. **Compte WhatsApp Business** : numéro dédié et vérification Meta (à lancer tôt, cela prend du temps).
7. Le **civil** a-t-il un plan de table ? Pour l'instant, seule la soirée en a un (`has_seating`).
