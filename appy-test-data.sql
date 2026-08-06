-- ============================================================
-- Appy — Jeu de données de test
-- À exécuter après appy-schema.sql, sur une base vierge.
-- Couvre au moins une ligne dans chaque table, y compris un cas
-- d'ONG qui quitte puis revient (Association Beta).
-- ============================================================

-- ------------------------------------------------------------
-- Organisations
-- ------------------------------------------------------------
INSERT INTO organization (id, name, official_name, official_name_abbr, english_name, creation_date, is_public_benefit, is_non_profit, registration_number, tax_id) VALUES
('a0000000-0000-0000-0000-000000000001', 'Fondation Alpha', 'Fondation Alpha Egyesület', 'FA', 'Alpha Foundation', '2015-03-10', TRUE, TRUE, 'REG-001', 'TAX-001'),
('a0000000-0000-0000-0000-000000000002', 'Association Beta', 'Beta Közhasznú Egyesület', 'AB', 'Beta Association', '2018-06-01', FALSE, TRUE, 'REG-002', 'TAX-002');

-- Statuts d'adhésion Organisation <-> Appy
-- Beta illustre le cas "quitte puis revient" : active, puis dormant, puis active de nouveau
INSERT INTO organization_membership_status (id, organization_id, status, start_date, end_date) VALUES
('20000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'active',  '2015-04-01', NULL),
('20000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', 'active',  '2018-07-01', '2022-12-31'),
('20000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', 'dormant', '2023-01-01', '2023-12-31'),
('20000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', 'active',  '2024-01-01', NULL);

-- ------------------------------------------------------------
-- Personnes
-- ------------------------------------------------------------
INSERT INTO person (id, first_name, last_name, email, phone) VALUES
('b0000000-0000-0000-0000-000000000001', 'Marie', 'Dupont', 'marie.dupont@example.org', '+36201234567'),
('b0000000-0000-0000-0000-000000000002', 'Jean',  'Kovács', 'jean.kovacs@example.org', '+36207654321'),
('b0000000-0000-0000-0000-000000000003', 'Éva',   'Nagy',   'eva.nagy@appy.org', '+36301112233'), -- membre de l'équipe Appy
('b0000000-0000-0000-0000-000000000004', 'Tamás', 'Szabó',  'tamas.szabo@example.org', '+36309998877');

-- Rattachements Personne-Organisation
INSERT INTO organization_membership (id, organization_id, person_id, status, start_date, end_date) VALUES
('30000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'active', '2016-01-01', NULL),
('30000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000002', 'active', '2019-01-01', NULL),
('30000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000004', 'active', '2024-02-01', NULL);

-- Rôles
INSERT INTO organization_role (id, organization_membership_id, role, start_date, end_date) VALUES
('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'director',  '2016-01-01', NULL),
('40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'treasurer', '2019-01-01', NULL);

-- ------------------------------------------------------------
-- Ressources
-- ------------------------------------------------------------
INSERT INTO resource (id, name, type, capacity_max) VALUES
('c0000000-0000-0000-0000-000000000001', 'Salle Einstein',       'training_room', 12),
('c0000000-0000-0000-0000-000000000002', 'Bureau 4',             'desk',          1),
('c0000000-0000-0000-0000-000000000003', 'Espace ouvert Curie',  'workspace',     8);

-- ------------------------------------------------------------
-- Formation
-- ------------------------------------------------------------
INSERT INTO training (id, name, theme, description, total_price) VALUES
('d0000000-0000-0000-0000-000000000001', 'Gestion financière pour ONG', 'Finance', 'Introduction à la gestion budgétaire pour petites structures', 450.00);

INSERT INTO training_session (id, training_id, resource_id, start_date, end_date, status, type) VALUES
('e0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', '2026-09-10 09:00:00+02', '2026-09-10 17:00:00+02', 'planned', 'training');

INSERT INTO training_participation (id, training_session_id, person_id, organization_id, registration_date, status, role) VALUES
('50000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', '2026-08-01', 'registered', 'trainer'),
('50000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '2026-08-05', 'registered', 'participant');

-- ------------------------------------------------------------
-- Impact Annuel
-- ------------------------------------------------------------
INSERT INTO annual_impact (id, organization_id, start_date, end_date, total_revenue, private_donations, corporate_donations, earned_revenue, grants, employees, monthly_working_hours, volunteers, monthly_volunteer_hours, direct_beneficiaries, indirect_beneficiaries, appy_contribution) VALUES
('60000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '2025-01-01', '2025-12-31', 120000.00, 30000.00, 20000.00, 50000.00, 20000.00, 4, 640.0, 12, 96.0, 300, 1500, TRUE);

-- ------------------------------------------------------------
-- Booking
-- ------------------------------------------------------------
INSERT INTO booking (id, resource_id, name, start_date, start_time, end_date, end_time, notes) VALUES
('f0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Réunion trimestrielle Alpha', '2026-09-15', '09:00', '2026-09-15', '12:00', 'Réunion trimestrielle Fondation Alpha');

INSERT INTO booking_organization (booking_id, organization_id) VALUES
('f0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001');

INSERT INTO booking_participant (booking_id, person_id, is_responsible) VALUES
('f0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', TRUE),
('f0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', FALSE);

-- ------------------------------------------------------------
-- Consulting
-- ------------------------------------------------------------
INSERT INTO consulting (id, start_date, end_date, duration_minutes, category, details) VALUES
('70000000-0000-0000-0000-000000000001', '2026-09-20 10:00:00+02', '2026-09-20 11:30:00+02', 90, 'Gouvernance', 'Accompagnement sur la structuration du conseil d''administration');

INSERT INTO consulting_organization (consulting_id, organization_id) VALUES
('70000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001');

-- Éva (Appy) organise ; on pourrait aussi ajouter une ligne avec
-- represents_appy = FALSE et represents_organization_id renseigné
-- pour représenter un co-organisateur côté ONG.
INSERT INTO consulting_organizer (consulting_id, person_id, represents_appy, represents_organization_id) VALUES
('70000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', TRUE, NULL);

INSERT INTO consulting_participant (consulting_id, person_id) VALUES
('70000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001');
