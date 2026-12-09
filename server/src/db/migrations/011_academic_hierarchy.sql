-- 011 — Academic master data and hierarchy.
-- Additive only: new tables, nullable columns, backfills from existing values. No row is deleted.
--
-- University → School → Dean → AD → HOD → Mentor → Student.
-- * Students keep their department text (identity verification compares it) and gain department_id;
--   a trigger keeps the two in step, so older code that writes the text keeps working.
-- * An AD can now cover single departments; school-wide and university-wide AD assignments still work
--   as fallbacks (department > school > university).
-- * Mentors and HODs can have a home department; assignments outside it are refused by the API.

-- ─── Master data ────────────────────────────────────────────────────────────
CREATE TABLE student_years (
  year   SMALLINT PRIMARY KEY CHECK (year BETWEEN 1 AND 6),
  label  TEXT     NOT NULL
);
INSERT INTO student_years (year, label) VALUES (1, 'First year'), (2, 'Second year'), (3, 'Third year'), (4, 'Fourth year'), (5, 'Fifth year'), (6, 'Sixth year');

CREATE TABLE academic_years (
  id          INTEGER     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  label       TEXT        NOT NULL CHECK (label ~ '^\d{4}-\d{2}$'),
  start_date  DATE        NOT NULL,
  end_date    DATE        NOT NULL,
  is_current  BOOLEAN     NOT NULL DEFAULT FALSE,
  is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ,
  CONSTRAINT academic_years_dates_check CHECK (end_date > start_date AND end_date <= start_date + 400)
);
CREATE UNIQUE INDEX academic_years_label_key ON academic_years (label) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX academic_years_current_key ON academic_years ((TRUE)) WHERE is_current AND deleted_at IS NULL;
CREATE TRIGGER academic_years_set_updated_at BEFORE UPDATE ON academic_years FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE programmes (
  id              INTEGER     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  department_id   INTEGER     NOT NULL REFERENCES academic_departments (id) ON DELETE RESTRICT,
  name            TEXT        NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 120),
  code            TEXT        CHECK (code ~ '^[A-Z0-9.&-]{1,20}$'),
  level           TEXT        NOT NULL DEFAULT 'UG' CHECK (level IN ('UG', 'PG', 'DIPLOMA', 'DOCTORAL', 'OTHER')),
  duration_years  SMALLINT    NOT NULL DEFAULT 4 CHECK (duration_years BETWEEN 1 AND 6),
  is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ,
  CONSTRAINT programmes_id_department_key UNIQUE (id, department_id)
);
CREATE UNIQUE INDEX programmes_name_key ON programmes (department_id, lower(name)) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX programmes_code_key ON programmes (department_id, code) WHERE deleted_at IS NULL AND code IS NOT NULL;
CREATE TRIGGER programmes_set_updated_at BEFORE UPDATE ON programmes FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE batches (
  id          INTEGER     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  start_year  SMALLINT    NOT NULL CHECK (start_year BETWEEN 2000 AND 2100),
  end_year    SMALLINT    NOT NULL,
  label       TEXT        GENERATED ALWAYS AS (start_year::text || '-' || end_year::text) STORED,
  is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ,
  CONSTRAINT batches_years_check CHECK (end_year > start_year AND end_year - start_year <= 6)
);
CREATE UNIQUE INDEX batches_years_key ON batches (start_year, end_year) WHERE deleted_at IS NULL;
CREATE TRIGGER batches_set_updated_at BEFORE UPDATE ON batches FOR EACH ROW EXECUTE FUNCTION set_updated_at();
-- Existing batch text in the YYYY-YYYY form becomes a master row; anything else stays text only.
INSERT INTO batches (start_year, end_year)
SELECT DISTINCT split_part(b, '-', 1)::smallint, split_part(b, '-', 2)::smallint
  FROM (SELECT btrim(batch) AS b FROM students UNION SELECT btrim(batch) FROM student_registry) x
 WHERE b ~ '^(20\d{2})-(20\d{2})$' AND split_part(b, '-', 2)::int - split_part(b, '-', 1)::int BETWEEN 1 AND 6;

CREATE TABLE sections (
  code        TEXT        PRIMARY KEY CHECK (code ~ '^[A-Z0-9-]{1,10}$'),
  is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TRIGGER sections_set_updated_at BEFORE UPDATE ON sections FOR EACH ROW EXECUTE FUNCTION set_updated_at();
INSERT INTO sections (code) VALUES ('A'), ('B'), ('C'), ('D'), ('E'), ('F');
INSERT INTO sections (code)
SELECT DISTINCT section FROM (SELECT section FROM students UNION SELECT section FROM student_registry UNION SELECT section FROM mentor_assignments) x
 WHERE section IS NOT NULL ON CONFLICT DO NOTHING;
ALTER TABLE students           ADD CONSTRAINT students_section_fk           FOREIGN KEY (section) REFERENCES sections (code) ON UPDATE CASCADE ON DELETE RESTRICT;
ALTER TABLE student_registry   ADD CONSTRAINT student_registry_section_fk   FOREIGN KEY (section) REFERENCES sections (code) ON UPDATE CASCADE ON DELETE RESTRICT;
ALTER TABLE mentor_assignments ADD CONSTRAINT mentor_assignments_section_fk FOREIGN KEY (section) REFERENCES sections (code) ON UPDATE CASCADE ON DELETE RESTRICT;
ALTER TABLE students           ADD CONSTRAINT students_year_fk           FOREIGN KEY (academic_year) REFERENCES student_years (year);
ALTER TABLE student_registry   ADD CONSTRAINT student_registry_year_fk   FOREIGN KEY (academic_year) REFERENCES student_years (year);

-- A class: one department's students of one year (optionally one programme, batch and section).
CREATE TABLE academic_classes (
  id             INTEGER     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name           TEXT        NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 120),
  department_id  INTEGER     NOT NULL REFERENCES academic_departments (id) ON DELETE RESTRICT,
  programme_id   INTEGER,
  batch_id       INTEGER     REFERENCES batches (id) ON DELETE RESTRICT,
  student_year   SMALLINT    NOT NULL REFERENCES student_years (year),
  section        TEXT        REFERENCES sections (code) ON UPDATE CASCADE ON DELETE RESTRICT,
  is_active      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at     TIMESTAMPTZ,
  -- The programme must belong to the class's department.
  CONSTRAINT academic_classes_programme_fk FOREIGN KEY (programme_id, department_id) REFERENCES programmes (id, department_id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX academic_classes_key ON academic_classes (department_id, COALESCE(programme_id, 0), COALESCE(batch_id, 0), student_year, COALESCE(section, ''))
  WHERE deleted_at IS NULL;
CREATE TRIGGER academic_classes_set_updated_at BEFORE UPDATE ON academic_classes FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── Student academic links ─────────────────────────────────────────────────
ALTER TABLE students
  ADD COLUMN roll_number       TEXT    CHECK (roll_number ~ '^[A-Z0-9/-]{2,30}$'),
  ADD COLUMN department_id     INTEGER REFERENCES academic_departments (id) ON DELETE RESTRICT,
  ADD COLUMN programme_id      INTEGER REFERENCES programmes (id) ON DELETE RESTRICT,
  ADD COLUMN batch_id          INTEGER REFERENCES batches (id) ON DELETE RESTRICT,
  ADD COLUMN class_id          INTEGER REFERENCES academic_classes (id) ON DELETE RESTRICT,
  ADD COLUMN academic_year_id  INTEGER REFERENCES academic_years (id) ON DELETE RESTRICT;
ALTER TABLE student_registry
  ADD COLUMN roll_number       TEXT    CHECK (roll_number ~ '^[A-Z0-9/-]{2,30}$'),
  ADD COLUMN department_id     INTEGER REFERENCES academic_departments (id) ON DELETE RESTRICT,
  ADD COLUMN programme_id      INTEGER REFERENCES programmes (id) ON DELETE RESTRICT,
  ADD COLUMN batch_id          INTEGER REFERENCES batches (id) ON DELETE RESTRICT,
  ADD COLUMN class_id          INTEGER REFERENCES academic_classes (id) ON DELETE RESTRICT,
  ADD COLUMN academic_year_id  INTEGER REFERENCES academic_years (id) ON DELETE RESTRICT;
CREATE UNIQUE INDEX students_roll_number_key ON students (roll_number) WHERE roll_number IS NOT NULL;
CREATE UNIQUE INDEX student_registry_roll_number_key ON student_registry (roll_number) WHERE roll_number IS NOT NULL;
CREATE INDEX students_department_id_idx ON students (department_id);
CREATE INDEX students_class_idx ON students (class_id) WHERE class_id IS NOT NULL;
CREATE INDEX students_programme_idx ON students (programme_id) WHERE programme_id IS NOT NULL;
CREATE INDEX student_registry_department_id_idx ON student_registry (department_id);

/*
 * Keeps a student's academic columns consistent:
 * - a class decides department, year, programme, batch and section;
 * - department_id and the department text always name the same department;
 * - a programme must belong to the student's department;
 * - batch and course text follow the batch and programme.
 */
CREATE FUNCTION sync_student_academics() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  c academic_classes%ROWTYPE;
  dept_name TEXT;
BEGIN
  IF NEW.class_id IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.class_id IS DISTINCT FROM OLD.class_id) THEN
    SELECT * INTO c FROM academic_classes WHERE id = NEW.class_id AND deleted_at IS NULL;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'class % does not exist', NEW.class_id USING ERRCODE = '23503', CONSTRAINT = 'student_class_fk';
    END IF;
    NEW.department_id := c.department_id;
    NEW.academic_year := c.student_year;
    NEW.section := COALESCE(c.section, NEW.section);
    NEW.programme_id := COALESCE(c.programme_id, NEW.programme_id);
    NEW.batch_id := COALESCE(c.batch_id, NEW.batch_id);
  END IF;

  IF NEW.department_id IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.department_id IS DISTINCT FROM OLD.department_id) THEN
    SELECT name INTO dept_name FROM academic_departments WHERE id = NEW.department_id AND deleted_at IS NULL;
    IF dept_name IS NULL THEN
      RAISE EXCEPTION 'department % does not exist', NEW.department_id USING ERRCODE = '23503', CONSTRAINT = 'student_department_fk';
    END IF;
    NEW.department := dept_name;
  ELSIF TG_OP = 'INSERT' OR NEW.department IS DISTINCT FROM OLD.department THEN
    NEW.department_id := (SELECT id FROM academic_departments WHERE deleted_at IS NULL AND lower(name) = lower(btrim(NEW.department)) LIMIT 1);
  END IF;

  IF NEW.class_id IS NOT NULL AND (SELECT department_id FROM academic_classes WHERE id = NEW.class_id) IS DISTINCT FROM NEW.department_id THEN
    RAISE EXCEPTION 'the class belongs to another department' USING ERRCODE = '23514', CONSTRAINT = 'student_class_department_check';
  END IF;
  IF NEW.programme_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM programmes WHERE id = NEW.programme_id AND department_id IS NOT DISTINCT FROM NEW.department_id) THEN
      RAISE EXCEPTION 'the programme belongs to another department' USING ERRCODE = '23514', CONSTRAINT = 'student_programme_department_check';
    END IF;
    NEW.course := (SELECT name FROM programmes WHERE id = NEW.programme_id);
  END IF;
  IF NEW.batch_id IS NOT NULL THEN
    NEW.batch := (SELECT label FROM batches WHERE id = NEW.batch_id);
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER students_sync_academics BEFORE INSERT OR UPDATE ON students FOR EACH ROW EXECUTE FUNCTION sync_student_academics();

-- Students recorded before their department existed are linked as soon as it is created (or restored).
CREATE FUNCTION link_department_students() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.deleted_at IS NULL THEN
    UPDATE students SET department_id = NEW.id WHERE department_id IS NULL AND lower(btrim(department)) = lower(NEW.name);
    UPDATE student_registry SET department_id = NEW.id WHERE department_id IS NULL AND lower(btrim(department)) = lower(NEW.name);
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER academic_departments_link_students AFTER INSERT OR UPDATE OF name, deleted_at ON academic_departments
  FOR EACH ROW EXECUTE FUNCTION link_department_students();
CREATE TRIGGER student_registry_sync_academics BEFORE INSERT OR UPDATE ON student_registry FOR EACH ROW EXECUTE FUNCTION sync_student_academics();

-- Backfill department and batch IDs from the existing text (the trigger does the matching).
UPDATE students SET department_id = d.id FROM academic_departments d WHERE d.deleted_at IS NULL AND lower(d.name) = lower(btrim(students.department));
UPDATE student_registry SET department_id = d.id FROM academic_departments d WHERE d.deleted_at IS NULL AND lower(d.name) = lower(btrim(student_registry.department));
UPDATE students SET batch_id = b.id FROM batches b WHERE b.deleted_at IS NULL AND b.label = btrim(students.batch);
UPDATE student_registry SET batch_id = b.id FROM batches b WHERE b.deleted_at IS NULL AND b.label = btrim(student_registry.batch);

-- ─── Faculty home departments and department-level ADs ──────────────────────
ALTER TABLE management_staff ADD COLUMN academic_department_id INTEGER REFERENCES academic_departments (id) ON DELETE RESTRICT;
ALTER TABLE management_staff ADD CONSTRAINT management_staff_academic_department_check CHECK (academic_department_id IS NULL OR role IN ('mentor', 'hod'));
-- An HOD's home department is the one they head; a mentor's is the single department of their class assignments.
UPDATE management_staff ms SET academic_department_id = h.department_id
  FROM hod_assignments h WHERE h.hod_id = ms.user_id AND h.ended_at IS NULL AND ms.role = 'hod'
   AND (SELECT count(*) FROM hod_assignments x WHERE x.hod_id = ms.user_id AND x.ended_at IS NULL) = 1;
UPDATE management_staff ms SET academic_department_id = x.department_id
  FROM (SELECT mentor_id, min(department_id) AS department_id FROM mentor_assignments WHERE ended_at IS NULL AND department_id IS NOT NULL
         GROUP BY mentor_id HAVING count(DISTINCT department_id) = 1) x
 WHERE x.mentor_id = ms.user_id AND ms.role = 'mentor';

ALTER TABLE ad_assignments ADD COLUMN department_id INTEGER REFERENCES academic_departments (id) ON DELETE RESTRICT;
ALTER TABLE ad_assignments ADD CONSTRAINT ad_assignments_target_check CHECK (school_id IS NULL OR department_id IS NULL);
DROP INDEX ad_assignments_school_key;
CREATE UNIQUE INDEX ad_assignments_school_key ON ad_assignments (COALESCE(school_id, 0)) WHERE ended_at IS NULL AND department_id IS NULL;
CREATE UNIQUE INDEX ad_assignments_department_key ON ad_assignments (department_id) WHERE ended_at IS NULL AND department_id IS NOT NULL;

-- ─── Hierarchy views ────────────────────────────────────────────────────────
-- The authorities of each department: HOD, AD (department > school > university) and dean (school > university).
CREATE VIEW department_authorities AS
SELECT d.id AS department_id, d.name AS department_name, d.code AS department_code, d.is_active,
       sc.id AS school_id, sc.name AS school_name, sc.code AS school_code,
       hod.hod_id, COALESCE(a1.ad_id, a2.ad_id, a3.ad_id) AS ad_id, COALESCE(d1.dean_id, d2.dean_id) AS dean_id
  FROM academic_departments d
  LEFT JOIN schools sc ON sc.id = d.school_id AND sc.deleted_at IS NULL
  LEFT JOIN hod_assignments hod ON hod.department_id = d.id AND hod.ended_at IS NULL
  LEFT JOIN ad_assignments a1 ON a1.department_id = d.id AND a1.ended_at IS NULL
  LEFT JOIN ad_assignments a2 ON a2.school_id = sc.id AND a2.department_id IS NULL AND a2.ended_at IS NULL
  LEFT JOIN ad_assignments a3 ON a3.school_id IS NULL AND a3.department_id IS NULL AND a3.ended_at IS NULL
  LEFT JOIN dean_assignments d1 ON d1.school_id = sc.id AND d1.ended_at IS NULL
  LEFT JOIN dean_assignments d2 ON d2.school_id IS NULL AND d2.ended_at IS NULL
 WHERE d.deleted_at IS NULL;

-- Same columns as 010 (department now by ID; AD by department first), with the academic grouping appended.
CREATE OR REPLACE VIEW student_outpass_authorities AS
SELECT s.user_id AS student_id, u.full_name, u.email, u.mobile, u.is_active AND u.deleted_at IS NULL AS user_active,
       s.register_number, s.department, s.academic_year, s.section, s.account_status, s.academic_status,
       da.department_id, da.school_id, da.school_name,
       h.id AS hostel_id, h.name AS hostel_name, b.id AS block_id, b.name AS block_name, r.id AS room_id, r.room_number,
       COALESCE(m1.mentor_id, m2.mentor_id) AS mentor_id,
       CASE WHEN m1.mentor_id IS NOT NULL THEN 'student' WHEN m2.mentor_id IS NOT NULL THEN 'class' END AS mentor_source,
       da.hod_id, da.dean_id, w.user_id AS warden_id,
       da.ad_id,
       s.roll_number, s.programme_id, p.name AS programme_name, s.batch_id, s.batch, s.class_id, c.name AS class_name, s.academic_year_id
  FROM students s
  JOIN users u ON u.id = s.user_id
  LEFT JOIN student_registry sr ON sr.id = s.registry_id OR (s.registry_id IS NULL AND sr.register_number = s.register_number)
  LEFT JOIN department_authorities da ON da.department_id = s.department_id
  LEFT JOIN programmes p ON p.id = s.programme_id
  LEFT JOIN academic_classes c ON c.id = s.class_id
  LEFT JOIN room_assignments ra ON ra.student_id = s.user_id AND ra.vacated_at IS NULL
  LEFT JOIN rooms r ON r.id = ra.room_id
  LEFT JOIN blocks b ON b.id = r.block_id
  LEFT JOIN hostels h ON h.id = b.hostel_id
  LEFT JOIN LATERAL (
    SELECT ma.mentor_id FROM mentor_assignments ma
     WHERE ma.ended_at IS NULL AND (ma.student_id = s.user_id OR ma.registry_id = sr.id)
     ORDER BY ma.id DESC LIMIT 1) m1 ON TRUE
  LEFT JOIN LATERAL (
    SELECT ma.mentor_id FROM mentor_assignments ma
     WHERE ma.ended_at IS NULL AND ma.department_id = s.department_id AND ma.academic_year = s.academic_year
       AND (ma.section IS NULL OR ma.section = s.section)
     ORDER BY ma.section NULLS LAST LIMIT 1) m2 ON TRUE
  LEFT JOIN LATERAL (
    SELECT ms.user_id FROM management_hostel_scopes hs
      JOIN management_staff ms ON ms.user_id = hs.user_id AND ms.role = 'warden'
      JOIN users wu ON wu.id = ms.user_id AND wu.is_active AND wu.deleted_at IS NULL
     WHERE hs.hostel_id = h.id AND (hs.block_id IS NULL OR hs.block_id = b.id)
     ORDER BY hs.block_id IS NULL, ms.user_id LIMIT 1) w ON TRUE;
