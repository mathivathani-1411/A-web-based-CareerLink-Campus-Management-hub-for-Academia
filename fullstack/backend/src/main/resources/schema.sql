-- ============================================================
-- InternHub Portal — PostgreSQL Schema Reference
-- Hibernate auto-creates these tables via ddl-auto=update.
-- This file documents the structure and manual indexes.
-- ============================================================

-- Run this ONLY if you want to create the DB manually:
-- CREATE DATABASE internhub;

-- ── Indexes (auto-created by @Index in entities) ────────────
-- CREATE UNIQUE INDEX idx_user_email      ON users(email);
-- CREATE        INDEX idx_user_role       ON users(role);
-- CREATE        INDEX idx_internship_year ON internships(eligible_year);
-- CREATE        INDEX idx_app_status      ON applications(status);
-- CREATE        INDEX idx_app_year        ON applications(year);
-- CREATE        INDEX idx_app_student     ON applications(student_id);

-- ── Subquery: applications per student ──────────────────────
-- SELECT u.name, COUNT(a.id) AS total_applications
-- FROM users u
-- LEFT JOIN applications a ON a.student_id = u.id
-- WHERE u.role = 'STUDENT'
-- GROUP BY u.name
-- ORDER BY total_applications DESC;

-- ── CTE: students with application counts ───────────────────
-- WITH student_apps AS (
--   SELECT student_id, COUNT(*) AS app_count
--   FROM applications
--   GROUP BY student_id
-- )
-- SELECT u.name, u.year, sa.app_count
-- FROM users u
-- JOIN student_apps sa ON sa.student_id = u.id
-- ORDER BY sa.app_count DESC;

-- ── Window function: rank students by application count ──────
-- SELECT
--   u.name,
--   u.year,
--   COUNT(a.id) AS total,
--   RANK() OVER (ORDER BY COUNT(a.id) DESC) AS rank
-- FROM users u
-- LEFT JOIN applications a ON a.student_id = u.id
-- WHERE u.role = 'STUDENT'
-- GROUP BY u.id, u.name, u.year
-- ORDER BY rank;
