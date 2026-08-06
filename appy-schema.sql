-- ============================================================
-- Appy — Schéma relationnel (PostgreSQL)
-- Dérivé du modèle de domaine validé (voir appy-modele-de-donnees.md)
-- Les hypothèses prises faute d'information sont signalées par "-- HYPOTHÈSE:"
-- ============================================================

-- gen_random_uuid() est natif depuis PostgreSQL 13 ; cette ligne
-- ne sert que si vous êtes sur une version antérieure.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ------------------------------------------------------------
-- ENUMS (listes de valeurs fermées — décision validée)
-- ------------------------------------------------------------
-- Statuts de workflow : liés à la logique applicative, restent des enums fixes.
-- (ajouter une valeur nécessite une migration ALTER TYPE, ce qui est voulu :
-- le code doit être mis à jour en même temps pour gérer le nouveau statut)
CREATE TYPE appy_membership_status        AS ENUM ('active', 'dormant', 'left');
CREATE TYPE person_org_status             AS ENUM ('active', 'leave', 'maternity_leave', 'ended');
CREATE TYPE training_session_status       AS ENUM ('planned', 'completed');
CREATE TYPE training_participation_status AS ENUM ('registered', 'attended', 'absent', 'cancelled');
CREATE TYPE training_participation_role   AS ENUM ('trainer', 'co_trainer', 'facilitator', 'participant');

-- resource_type, org_role et training_session_type ne sont PAS des enums :
-- ce sont de simples catégories descriptives sans comportement applicatif
-- attaché, donc modélisées en tables de référence éditables depuis
-- l'interface (voir plus bas : resource_type, org_role_type, training_session_type).

-- ------------------------------------------------------------
-- 1. ORGANIZATION
-- ------------------------------------------------------------
CREATE TABLE organization (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                 TEXT NOT NULL,
    official_name        TEXT,
    official_name_abbr   TEXT,
    english_name         TEXT,
    creation_date        DATE,
    is_public_benefit    BOOLEAN NOT NULL DEFAULT FALSE, -- HYPOTHÈSE: booléen (aucune valeur listée fournie)
    is_non_profit        BOOLEAN NOT NULL DEFAULT FALSE, -- HYPOTHÈSE: booléen, indépendant du précédent (confirmé)
    registration_number  TEXT,
    tax_id               TEXT,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 2. ORGANIZATION MEMBERSHIP STATUS (Organisation <-> Appy)
-- ------------------------------------------------------------
CREATE TABLE organization_membership_status (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    status          appy_membership_status NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE,
    CHECK (end_date IS NULL OR end_date >= start_date)
);

-- une seule ligne "en cours" (end_date NULL) par organisation
CREATE UNIQUE INDEX ux_org_membership_status_active
    ON organization_membership_status (organization_id)
    WHERE end_date IS NULL;

-- ------------------------------------------------------------
-- 3. PERSON
-- ------------------------------------------------------------
CREATE TABLE person (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name  TEXT NOT NULL,
    last_name   TEXT NOT NULL,
    email       TEXT,
    phone       TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 4. ORGANIZATION MEMBERSHIP (Personne <-> Organisation)
-- ------------------------------------------------------------
CREATE TABLE organization_membership (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    person_id       UUID NOT NULL REFERENCES person(id) ON DELETE CASCADE,
    status          person_org_status NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE,
    CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX ix_org_membership_org    ON organization_membership (organization_id);
CREATE INDEX ix_org_membership_person ON organization_membership (person_id);

-- ------------------------------------------------------------
-- Table de référence éditable : rôles possibles dans une ONG.
-- Ajouter une ligne ici = ajouter un rôle depuis l'interface,
-- sans migration. "code" est la clé stable utilisée par le code ;
-- "label" est éditable librement. Pour retirer un rôle obsolète,
-- passer is_active à FALSE plutôt que supprimer la ligne (des
-- organization_role existants peuvent encore y faire référence).
-- ------------------------------------------------------------
CREATE TABLE org_role_type (
    code       TEXT PRIMARY KEY,
    label      TEXT NOT NULL,
    is_active  BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO org_role_type (code, label) VALUES
    ('leader', 'Leader'),
    ('director', 'Directeur'),
    ('communications_manager', 'Responsable communication'),
    ('treasurer', 'Trésorier');

-- ------------------------------------------------------------
-- 5. ORGANIZATION ROLE
-- ------------------------------------------------------------
CREATE TABLE organization_role (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_membership_id  UUID NOT NULL REFERENCES organization_membership(id) ON DELETE CASCADE,
    role                        TEXT NOT NULL REFERENCES org_role_type(code),
    start_date                  DATE NOT NULL,
    end_date                    DATE,
    CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX ix_org_role_membership ON organization_role (organization_membership_id);

-- ------------------------------------------------------------
-- 6. TRAINING
-- ------------------------------------------------------------
CREATE TABLE training (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name         TEXT NOT NULL,
    theme        TEXT,
    description  TEXT,
    total_price  NUMERIC(12,2)
);

-- ------------------------------------------------------------
-- Table de référence éditable : types de ressources possibles.
-- Même logique que org_role_type — ajout depuis l'interface,
-- is_active plutôt que suppression.
-- ------------------------------------------------------------
CREATE TABLE resource_type (
    code       TEXT PRIMARY KEY,
    label      TEXT NOT NULL,
    is_active  BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO resource_type (code, label) VALUES
    ('workspace', 'Workspace'),
    ('meeting_room', 'Meeting room'),
    ('training_room', 'Training room'),
    ('desk', 'Table de travail individuelle');

-- ------------------------------------------------------------
-- RESOURCE (catalogue permanent de salles/espaces — créée avant
-- TRAINING_SESSION et BOOKING qui en dépendent toutes les deux)
-- ------------------------------------------------------------
CREATE TABLE resource (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name          TEXT NOT NULL,
    type          TEXT NOT NULL REFERENCES resource_type(code),
    capacity_max  INTEGER NOT NULL CHECK (capacity_max > 0)
);

-- ------------------------------------------------------------
-- Table de référence éditable : types de session de formation.
-- ------------------------------------------------------------
CREATE TABLE training_session_type (
    code       TEXT PRIMARY KEY,
    label      TEXT NOT NULL,
    is_active  BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO training_session_type (code, label) VALUES
    ('training', 'Formation'),
    ('workshop', 'Atelier'),
    ('workshop_series', 'Série d''ateliers'),
    ('workshop_session', 'Session d''atelier'),
    ('management_meeting', 'Réunion de gestion');

-- ------------------------------------------------------------
-- 7. TRAINING SESSION
-- ------------------------------------------------------------
-- HYPOTHÈSE: start_date/end_date incluent l'heure (TIMESTAMPTZ),
-- nécessaire pour calculer automatiquement le nombre d'heures.
CREATE TABLE training_session (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    training_id  UUID NOT NULL REFERENCES training(id) ON DELETE CASCADE,
    resource_id  UUID REFERENCES resource(id) ON DELETE SET NULL, -- lien optionnel/nullable (confirmé)
    start_date   TIMESTAMPTZ NOT NULL,
    end_date     TIMESTAMPTZ NOT NULL,
    status       training_session_status NOT NULL DEFAULT 'planned',
    type         TEXT NOT NULL REFERENCES training_session_type(code),
    hours        NUMERIC(6,2) GENERATED ALWAYS AS (
                     EXTRACT(EPOCH FROM (end_date - start_date)) / 3600.0
                 ) STORED,
    CHECK (end_date > start_date)
);

CREATE INDEX ix_training_session_training ON training_session (training_id);
CREATE INDEX ix_training_session_resource ON training_session (resource_id);

-- ------------------------------------------------------------
-- 8. TRAINING PARTICIPATION
-- ------------------------------------------------------------
CREATE TABLE training_participation (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    training_session_id   UUID NOT NULL REFERENCES training_session(id) ON DELETE CASCADE,
    person_id             UUID NOT NULL REFERENCES person(id) ON DELETE CASCADE,
    organization_id       UUID NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    registration_date     DATE NOT NULL DEFAULT CURRENT_DATE,
    status                training_participation_status NOT NULL DEFAULT 'registered',
    role                  training_participation_role NOT NULL,
    UNIQUE (training_session_id, person_id, role)
);

CREATE INDEX ix_training_participation_session ON training_participation (training_session_id);
CREATE INDEX ix_training_participation_person  ON training_participation (person_id);
CREATE INDEX ix_training_participation_org     ON training_participation (organization_id);

-- ------------------------------------------------------------
-- 9. ANNUAL IMPACT
-- ------------------------------------------------------------
CREATE TABLE annual_impact (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id          UUID NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    start_date               DATE NOT NULL,
    end_date                 DATE NOT NULL,
    total_revenue            NUMERIC(14,2),
    private_donations        NUMERIC(14,2),
    corporate_donations      NUMERIC(14,2),
    earned_revenue           NUMERIC(14,2),
    grants                   NUMERIC(14,2),
    employees                INTEGER,
    monthly_working_hours    NUMERIC(10,2),
    volunteers               INTEGER,
    monthly_volunteer_hours  NUMERIC(10,2),
    direct_beneficiaries     INTEGER,
    indirect_beneficiaries   INTEGER,
    appy_contribution        BOOLEAN NOT NULL, -- jugement métier saisi pour chaque rapport (voir doc)
    CHECK (end_date > start_date)
);

CREATE INDEX ix_annual_impact_org ON annual_impact (organization_id);
-- Pour empêcher deux rapports aux périodes chevauchantes pour la même
-- organisation, une contrainte d'exclusion peut être ajoutée plus tard :
-- ALTER TABLE annual_impact ADD CONSTRAINT no_overlap
--   EXCLUDE USING gist (organization_id WITH =, daterange(start_date, end_date) WITH &&);
-- (nécessite l'extension btree_gist)

-- ------------------------------------------------------------
-- 11. BOOKING
-- ------------------------------------------------------------
CREATE TABLE booking (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource_id        UUID NOT NULL REFERENCES resource(id) ON DELETE RESTRICT,
    name               TEXT NOT NULL, -- confirmé : le Booking a bien son propre nom
    start_date         DATE NOT NULL,
    start_time         TIME NOT NULL,
    end_date           DATE NOT NULL,
    end_time           TIME NOT NULL,
    notes              TEXT,
    duration_minutes   INTEGER GENERATED ALWAYS AS (
        (EXTRACT(EPOCH FROM (
            (end_date + end_time) - (start_date + start_time)
        )) / 60)::INTEGER
    ) STORED,
    CHECK ((end_date + end_time) > (start_date + start_time))
);

CREATE INDEX ix_booking_resource ON booking (resource_id);

-- Organisations bénéficiaires (many-to-many, au moins une par booking —
-- PostgreSQL ne peut pas imposer une cardinalité minimale sur une table
-- de jonction sans trigger dédié ; à valider côté application pour l'instant)
CREATE TABLE booking_organization (
    booking_id      UUID NOT NULL REFERENCES booking(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    PRIMARY KEY (booking_id, organization_id)
);

-- Participants (many-to-many, au moins un par booking, un seul responsable)
CREATE TABLE booking_participant (
    booking_id      UUID NOT NULL REFERENCES booking(id) ON DELETE CASCADE,
    person_id       UUID NOT NULL REFERENCES person(id) ON DELETE CASCADE,
    is_responsible  BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (booking_id, person_id)
);

-- un seul "responsable" par booking
CREATE UNIQUE INDEX ux_booking_single_responsible
    ON booking_participant (booking_id)
    WHERE is_responsible = TRUE;

-- ------------------------------------------------------------
-- 12. CONSULTING
-- ------------------------------------------------------------
CREATE TABLE consulting (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    start_date        TIMESTAMPTZ NOT NULL,
    end_date          TIMESTAMPTZ NOT NULL,
    duration_minutes  INTEGER NOT NULL, -- unité canonique, saisie directement (pas déduite de start/end)
    category          TEXT,
    details           TEXT,
    CHECK (end_date >= start_date)
);

CREATE TABLE consulting_organization (
    consulting_id   UUID NOT NULL REFERENCES consulting(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    PRIMARY KEY (consulting_id, organization_id)
);

-- Personnes organisatrices : chacune représente soit Appy, soit une ONG
-- précise pour cette session (Appy n'existe pas comme ligne dans
-- organization, donc on distingue les deux cas explicitement).
CREATE TABLE consulting_organizer (
    consulting_id            UUID NOT NULL REFERENCES consulting(id) ON DELETE CASCADE,
    person_id                UUID NOT NULL REFERENCES person(id) ON DELETE CASCADE,
    represents_appy          BOOLEAN NOT NULL DEFAULT FALSE,
    represents_organization_id UUID REFERENCES organization(id) ON DELETE RESTRICT,
    PRIMARY KEY (consulting_id, person_id),
    CHECK (
        (represents_appy = TRUE  AND represents_organization_id IS NULL)
        OR
        (represents_appy = FALSE AND represents_organization_id IS NOT NULL)
    )
);

-- Participants : au moins un par consulting (à valider côté application,
-- même limite que pour booking_organization/booking_participant),
-- peuvent appartenir à des ONG différentes entre eux.
CREATE TABLE consulting_participant (
    consulting_id UUID NOT NULL REFERENCES consulting(id) ON DELETE CASCADE,
    person_id     UUID NOT NULL REFERENCES person(id) ON DELETE CASCADE,
    PRIMARY KEY (consulting_id, person_id)
);
