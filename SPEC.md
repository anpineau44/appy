# SPEC.md — Interface d'administration Appy (itération 1 : Organisation & Personne)

## Objectif

Construire une interface web interne permettant à l'équipe Appy de consulter
et gérer les données du modèle métier Appy (voir `appy-modele-de-donnees.md`),
en commençant par le socle : Organisation et Personne.

## Stack technique

- **Next.js** (App Router), **TypeScript**
- **Prisma** comme ORM, mappé sur le schéma existant (`appy-schema.sql`)
- **Auth.js** (NextAuth), fournisseur Credentials — comptes individuels par
  membre de l'équipe Appy (pas de compte partagé)
- **Tailwind CSS + shadcn/ui** pour les composants d'interface
- **Hébergement recommandé** : Vercel (application) + Neon (Postgres managé)
  — palier gratuit largement suffisant pour ce volume (moins de 50
  organisations), zéro serveur à maintenir. À ajuster si préférence différente.

*(Ces choix sont des points de départ raisonnables compte tenu des critères
— robuste, pas cher, peu de maintenance — pas des décisions gravées dans le
marbre. Les ajuster si besoin avant de commencer.)*

## Langue

Interface entièrement en anglais.

## Périmètre de cette itération

- **Organisation** : liste, création, édition, fiche détail
- **Personne** : liste, création, édition, fiche détail
- Sur la fiche Organisation : historique des Statuts d'Adhésion à Appy,
  Rattachements Personne-Organisation liés, Rôles associés à chaque
  rattachement
- Sur la fiche Personne : liste des Organisations auxquelles elle est/a été
  rattachée

## Hors périmètre pour cette itération

- Formation / Session de Formation / Participation
- Booking
- Consulting
- Impact Annuel
- Écrans d'administration des tables de référence éditables (Type de
  Ressource, Rôle, Type de Session) — utiles seulement une fois que
  Ressource/Formation existent dans l'interface

## Règles métier à respecter

Voir `CLAUDE.md` pour la liste complète des règles non garanties par la base
de données. Les plus pertinentes pour ce périmètre :

- Une Organisation ne peut avoir qu'un seul Statut d'Adhésion actif
  (`end_date IS NULL`) à la fois — déjà garanti par la base ; l'interface
  doit afficher une erreur claire si ça arrive, pas un message générique.
- Rôles et Rattachements sont historisés (dates de début/fin) — jamais de
  suppression physique, seulement une clôture (renseigner une date de fin).

## Définition de "terminé"

- CRUD fonctionnel sur Organisation et Personne, authentification active
- Testé contre la base `appy_db` (commandes dans `CLAUDE.md`)
- Aucune suppression physique pour les entités historisées, seulement
  clôture/désactivation
- Relu par une session Claude Code fraîche avant d'être considéré terminé
