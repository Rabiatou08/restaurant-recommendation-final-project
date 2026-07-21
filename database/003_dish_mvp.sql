DO $$ BEGIN
  CREATE TYPE dish_availability_status AS ENUM (
    'DISPONIBLE', 'CONFIRME_AUJOURDHUI', 'PROBABLEMENT_DISPONIBLE',
    'A_CONFIRMER', 'INDISPONIBLE', 'EPUISE'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE confirmation_source AS ENUM ('RESTAURANT', 'ADMIN', 'UTILISATEUR', 'SYSTEME');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS normalized_name text,
  ADD COLUMN IF NOT EXISTS photo_url text,
  ADD COLUMN IF NOT EXISTS availability_status dish_availability_status NOT NULL DEFAULT 'A_CONFIRMER',
  ADD COLUMN IF NOT EXISTS confirmation_source confirmation_source,
  ADD COLUMN IF NOT EXISTS preparation_minutes integer CHECK (preparation_minutes >= 0),
  ADD COLUMN IF NOT EXISTS limited_quantity boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS availability_ends_at timestamptz,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

UPDATE menu_items SET normalized_name = lower(btrim(name)) WHERE normalized_name IS NULL;
ALTER TABLE menu_items ALTER COLUMN normalized_name SET NOT NULL;
CREATE INDEX IF NOT EXISTS menu_items_normalized_name_idx ON menu_items (normalized_name) WHERE is_active;

CREATE TABLE IF NOT EXISTS availability_confirmations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_item_id uuid NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  status dish_availability_status NOT NULL,
  source confirmation_source NOT NULL,
  anonymous_session_id text,
  notes text,
  confirmed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS availability_confirmations_item_date_idx
  ON availability_confirmations (menu_item_id, confirmed_at DESC);

CREATE TABLE IF NOT EXISTS reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  menu_item_id uuid REFERENCES menu_items(id) ON DELETE SET NULL,
  anonymous_session_id text,
  planned_for timestamptz,
  party_size smallint CHECK (party_size > 0),
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','confirmed','declined','cancelled')),
  channel text NOT NULL CHECK (channel IN ('phone','whatsapp','internal')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS data_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  menu_item_id uuid REFERENCES menu_items(id) ON DELETE SET NULL,
  anonymous_session_id text,
  reason text NOT NULL CHECK (reason IN (
    'plat_indisponible','mauvais_prix','restaurant_ferme','mauvaise_localisation',
    'mauvais_numero','horaires_incorrects','restaurant_deplace','plat_epuise','photo_incorrecte'
  )),
  comment text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewing','accepted','rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);
CREATE INDEX IF NOT EXISTS data_reports_status_idx ON data_reports (status, created_at DESC);
