-- Import into one class: the class chosen when uploading fills in its department, programme, batch, year,
-- section and class for every row that leaves them empty. Additive only.
ALTER TABLE student_import_sessions
  ADD COLUMN IF NOT EXISTS target_class_id INTEGER REFERENCES academic_classes (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS defaults JSONB NOT NULL DEFAULT '{}'::jsonb;
