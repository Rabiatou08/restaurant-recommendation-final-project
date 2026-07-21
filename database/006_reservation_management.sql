ALTER TABLE reservations
  ADD COLUMN IF NOT EXISTS management_note text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS reservations_status_planned_idx
  ON reservations (status, planned_for, created_at DESC);

