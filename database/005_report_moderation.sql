ALTER TABLE data_reports
  ADD COLUMN IF NOT EXISTS resolution_note text,
  ADD COLUMN IF NOT EXISTS resolved_by text;

CREATE INDEX IF NOT EXISTS data_reports_restaurant_status_idx
  ON data_reports (restaurant_id, status, created_at DESC);

