-- Run this once to create the admin account:
-- podman exec -i dockask_postgres_1 psql -U dockask -d dockask_db < seed-admin.sql
--
-- Password below is: admin1234  (bcrypt cost 12)
-- Change it before production use.

INSERT INTO users (name, email, password_hash, role, is_active)
VALUES (
  'Admin',
  'admin@dockask.local',
  '$2a$12$jbS1MV0SBIuRLddHhZf.5u5skur8HSnanKmPDa17fEdelns5bawrW',
  'admin',
  true
)
ON CONFLICT (email) DO NOTHING;
