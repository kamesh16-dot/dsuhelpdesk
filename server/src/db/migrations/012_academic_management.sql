-- Academic Management (additive; keeps every student record).
-- 1. Degree programmes belong to a school; departments offer them through department_programmes (many-to-many).
-- 2. Classes are unique per academic session as well.
-- 3. Promotion runs and per-student academic history.

-- ─── Degree programmes at school level ─────────────────────────────────────
ALTER TABLE programmes ADD COLUMN school_id INTEGER REFERENCES schools (id) ON DELETE RESTRICT;
UPDATE programmes p SET school_id = d.school_id FROM academic_departments d WHERE d.id = p.department_id;

CREATE TABLE department_programmes (
  department_id  INTEGER     NOT NULL REFERENCES academic_departments (id) ON DELETE RESTRICT,
  programme_id   INTEGER     NOT NULL REFERENCES programmes (id) ON DELETE RESTRICT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (department_id, programme_id)
);
CREATE INDEX department_programmes_programme_idx ON department_programmes (programme_id);
INSERT INTO department_programmes (department_id, programme_id) SELECT department_id, id FROM programmes WHERE department_id IS NOT NULL;

-- Classes referenced (programme, department) on programmes; they now reference the offering instead.
ALTER TABLE academic_classes DROP CONSTRAINT academic_classes_programme_fk;

-- Programmes of one school with the same name become one programme offered by each of their departments.
CREATE TEMP TABLE programme_merge ON COMMIT DROP AS
  SELECT id, min(id) OVER (PARTITION BY school_id, lower(btrim(name))) AS keep
    FROM programmes WHERE deleted_at IS NULL AND school_id IS NOT NULL;
DELETE FROM programme_merge WHERE id = keep;
INSERT INTO department_programmes (department_id, programme_id)
  SELECT dp.department_id, m.keep FROM department_programmes dp JOIN programme_merge m ON m.id = dp.programme_id ON CONFLICT DO NOTHING;
UPDATE students s SET programme_id = m.keep FROM programme_merge m WHERE s.programme_id = m.id;
UPDATE student_registry s SET programme_id = m.keep FROM programme_merge m WHERE s.programme_id = m.id;
UPDATE academic_classes c SET programme_id = m.keep FROM programme_merge m WHERE c.programme_id = m.id;
DELETE FROM department_programmes dp USING programme_merge m WHERE dp.programme_id = m.id;
UPDATE programmes p SET deleted_at = now(), is_active = FALSE FROM programme_merge m WHERE p.id = m.id;

DROP INDEX programmes_name_key;
DROP INDEX programmes_code_key;
ALTER TABLE programmes DROP CONSTRAINT programmes_id_department_key;
ALTER TABLE programmes DROP COLUMN department_id;
CREATE UNIQUE INDEX programmes_name_key ON programmes (COALESCE(school_id, 0), lower(name)) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX programmes_code_key ON programmes (COALESCE(school_id, 0), code) WHERE deleted_at IS NULL AND code IS NOT NULL;
CREATE INDEX programmes_school_idx ON programmes (school_id);

ALTER TABLE academic_classes ADD CONSTRAINT academic_classes_programme_fk
  FOREIGN KEY (department_id, programme_id) REFERENCES department_programmes (department_id, programme_id) ON DELETE RESTRICT;

-- ─── Classes per academic session ──────────────────────────────────────────
ALTER TABLE academic_classes ADD COLUMN academic_year_id INTEGER REFERENCES academic_years (id) ON DELETE RESTRICT;
DROP INDEX academic_classes_key;
CREATE UNIQUE INDEX academic_classes_key ON academic_classes
  (department_id, COALESCE(programme_id, 0), COALESCE(batch_id, 0), COALESCE(academic_year_id, 0), student_year, COALESCE(section, ''))
  WHERE deleted_at IS NULL;
CREATE INDEX academic_classes_department_idx ON academic_classes (department_id, student_year);

-- A student's programme must be offered by their department (was: belong to it).
CREATE OR REPLACE FUNCTION sync_student_academics() RETURNS trigger LANGUAGE plpgsql AS $$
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
    NEW.academic_year_id := COALESCE(c.academic_year_id, NEW.academic_year_id);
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
    IF NOT EXISTS (SELECT 1 FROM department_programmes WHERE programme_id = NEW.programme_id AND department_id = NEW.department_id) THEN
      RAISE EXCEPTION 'the department does not offer this programme' USING ERRCODE = '23514', CONSTRAINT = 'student_programme_department_check';
    END IF;
    NEW.course := (SELECT name FROM programmes WHERE id = NEW.programme_id);
  END IF;
  IF NEW.batch_id IS NOT NULL THEN
    NEW.batch := (SELECT label FROM batches WHERE id = NEW.batch_id);
  END IF;
  RETURN NEW;
END $$;

-- ─── Promotion runs and academic history ───────────────────────────────────
CREATE TABLE academic_promotions (
  id               INTEGER     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind             TEXT        NOT NULL CHECK (kind IN ('promotion', 'allocation')),
  to_session_id    INTEGER     REFERENCES academic_years (id) ON DELETE RESTRICT,
  criteria         JSONB       NOT NULL DEFAULT '{}',
  changed          INTEGER     NOT NULL DEFAULT 0 CHECK (changed >= 0),
  graduated        INTEGER     NOT NULL DEFAULT 0 CHECK (graduated >= 0),
  skipped          INTEGER     NOT NULL DEFAULT 0 CHECK (skipped >= 0),
  performed_by     INTEGER     REFERENCES users (id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE student_academic_history (
  id            INTEGER     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id    INTEGER     REFERENCES students (user_id) ON DELETE RESTRICT,
  registry_id   INTEGER     REFERENCES student_registry (id) ON DELETE RESTRICT,
  promotion_id  INTEGER     REFERENCES academic_promotions (id) ON DELETE RESTRICT,
  action        TEXT        NOT NULL CHECK (action IN ('promoted', 'graduated', 'class_changed', 'mentor_changed', 'department_transferred')),
  previous      JSONB       NOT NULL DEFAULT '{}',
  next          JSONB       NOT NULL DEFAULT '{}',
  performed_by  INTEGER     REFERENCES users (id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT student_academic_history_target_check CHECK (student_id IS NOT NULL OR registry_id IS NOT NULL)
);
CREATE INDEX student_academic_history_student_idx ON student_academic_history (student_id, created_at DESC) WHERE student_id IS NOT NULL;
CREATE INDEX student_academic_history_registry_idx ON student_academic_history (registry_id, created_at DESC) WHERE registry_id IS NOT NULL;

-- ─── Every student record once: accounts, plus roster entries not registered yet ───
CREATE VIEW academic_student_records AS
  SELECT 'account'::text AS kind, s.user_id AS id, s.registry_id, s.register_number, u.full_name, s.department_id, s.programme_id,
         s.batch_id, s.class_id, s.academic_year, s.academic_year_id, s.section, s.academic_status
    FROM students s JOIN users u ON u.id = s.user_id AND u.deleted_at IS NULL
  UNION ALL
  SELECT 'roster', r.id, r.id, r.register_number, r.full_name, r.department_id, r.programme_id,
         r.batch_id, r.class_id, r.academic_year, r.academic_year_id, r.section, 'active'
    FROM student_registry r
   WHERE r.is_active AND NOT EXISTS (SELECT 1 FROM students s WHERE s.registry_id = r.id OR s.register_number = r.register_number);
