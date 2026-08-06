# Appy

Interface d'administration interne pour l'équipe Appy (structure qui accompagne
des ONG). Usage interne uniquement — pas de self-service pour les ONG.
Échelle : moins de 50 organisations.

## Sources de vérité

- `appy-modele-de-donnees.md` — modèle métier : ce que chaque entité représente
  et pourquoi. En cas de doute sur une règle métier, c'est ce fichier qui tranche,
  pas le schéma SQL.
- `appy-schema.sql` — structure de base de données PostgreSQL (tables, enums,
  contraintes). Toute évolution du schéma doit rester cohérente avec
  `appy-modele-de-donnees.md` ; si les deux divergent, le signaler avant de coder.
- `appy-test-data.sql` — jeu de données de test à charger sur une base vierge.

## Base de données locale (dev/test)

PostgreSQL tourne dans un conteneur Docker :

```bash
# démarrer le conteneur (le créer s'il n'existe pas encore)
docker start appy_db || docker run --name appy_db \
  -e POSTGRES_PASSWORD=root -e POSTGRES_DB=appy \
  -p 5432:5432 -d postgres:16

# se connecter
docker exec -it appy_db psql -U postgres -d appy

# repartir d'une base vierge
docker rm -f appy_db   # puis relancer la commande run ci-dessus
```

Connexion : `localhost:5432`, base `appy`, utilisateur `postgres`, mot de
passe `root`.

## Règles métier non garanties par la base — à valider côté application

- `booking` doit avoir au moins une `organization` et au moins une `person`
  liées. Ce n'est pas une contrainte SQL (limite des tables de jonction) :
  à vérifier explicitement à la création.
- `consulting` doit avoir au moins un `consulting_participant`. Même limite,
  même traitement.
- Ne jamais écrire directement dans `booking.duration_minutes` ni
  `training_session.hours` — ce sont des colonnes générées, calculées
  automatiquement par PostgreSQL à partir des dates/heures.
- `annual_impact.appy_contribution` est un jugement métier saisi à la main
  par l'équipe, jamais déduit automatiquement.
- **Deux familles de listes de valeurs, à ne pas traiter pareil :**
  - *Statuts de workflow* (`appy_membership_status`, `person_org_status`,
    `training_session_status`, `training_participation_status`,
    `training_participation_role`) restent des **enums Postgres fixes**.
    Le code a une logique différente pour chaque valeur (ex. une seule
    adhésion "active" à la fois) ; en ajouter une nécessite une migration
    `ALTER TYPE ... ADD VALUE` **et** le code qui va avec. Ne jamais
    proposer d'écran pour les éditer depuis l'interface.
  - *Listes descriptives* (`resource_type`, `org_role_type`,
    `training_session_type`) sont des **tables de référence** (`code`,
    `label`, `is_active`), volontairement éditables depuis l'interface :
    l'équipe doit pouvoir ajouter un type de ressource, un rôle ou un type
    de session sans redéploiement. Règles pour l'écran d'administration :
    - `code` est la clé stable utilisée partout ailleurs en base — le
      générer une fois depuis le libellé (slug : minuscules, sans accent,
      underscores) et ne plus jamais le modifier après création.
    - `label` est éditable librement à tout moment, ça n'a aucun impact
      sur les données existantes.
    - Retirer une valeur obsolète = mettre `is_active` à `FALSE`, jamais
      supprimer la ligne (des lignes existantes y font référence par
      `code`, une suppression casserait leurs clés étrangères).
    - Les formulaires de saisie (ex. créer une Ressource) ne proposent que
      les codes actifs, mais les données déjà enregistrées avec un code
      désactivé restent affichables normalement.

## Stack et conventions de code

*À compléter une fois la stack choisie (voir l'interview de cadrage dans
SPEC.md) : framework, gestionnaire de paquets, conventions de nommage,
commandes de lint/build/test.*

## Tests

*À compléter une fois l'outil de test choisi. En attendant : toute
fonctionnalité touchant aux règles ci-dessus doit être vérifiée contre la
base de test (`appy-test-db`), pas seulement contre l'interface.*

## Migrations

Ne jamais exécuter `appy-schema.sql` à la main sur une base contenant déjà
des données réelles. Une fois le schéma stabilisé, passer par un outil de
migration versionné (Flyway, Alembic, Prisma Migrate...) — à choisir avec
la stack.
