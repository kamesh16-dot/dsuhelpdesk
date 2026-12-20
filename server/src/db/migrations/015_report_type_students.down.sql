-- Manual rollback for 015_report_type_students.sql (the migrator ignores this file).
-- Removes student summary reports first, since the narrower check would reject them.
BEGIN;
DELETE FROM generated_reports WHERE report_type = 'students';
DELETE FROM report_schedules WHERE report_type = 'students';
ALTER TABLE generated_reports DROP CONSTRAINT generated_reports_report_type_check;
ALTER TABLE generated_reports ADD CONSTRAINT generated_reports_report_type_check
  CHECK (report_type IN ('dashboard', 'complaints', 'hostels', 'maintenance', 'staff', 'feedback', 'management'));
ALTER TABLE report_schedules DROP CONSTRAINT report_schedules_report_type_check;
ALTER TABLE report_schedules ADD CONSTRAINT report_schedules_report_type_check
  CHECK (report_type IN ('dashboard', 'complaints', 'hostels', 'maintenance', 'staff', 'feedback', 'management'));
DELETE FROM schema_migrations WHERE filename = '015_report_type_students.sql';
COMMIT;
