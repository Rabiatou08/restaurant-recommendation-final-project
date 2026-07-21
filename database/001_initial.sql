CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
  CREATE TYPE verification_status AS ENUM ('unverified', 'source_verified', 'owner_verified', 'admin_verified', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE source_kind AS ENUM ('openstreetmap', 'restaurant', 'google_places', 'admin', 'user', 'demo');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS data_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind source_kind NOT NULL,
  name text NOT NULL,
  homepage_url text,
  license_name text,
  attribution_text text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, name)
);

CREATE TABLE IF NOT EXISTS restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  public_id text NOT NULL UNIQUE,
  name text NOT NULL,
  normalized_name text NOT NULL,
  description text,
  address text,
  city text NOT NULL DEFAULT 'Abidjan',
  commune text,
  quartier text,
  latitude double precision,
  longitude double precision,
  category_tags text[] NOT NULL DEFAULT '{}',
  price_level smallint CHECK (price_level BETWEEN 1 AND 4),
  average_price_xof integer CHECK (average_price_xof >= 0),
  rating numeric(2,1) CHECK (rating BETWEEN 0 AND 5),
  rating_count integer CHECK (rating_count >= 0),
  business_status text,
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  verified_at timestamptz,
  last_collected_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((latitude IS NULL AND longitude IS NULL) OR
         (latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180))
);

CREATE INDEX IF NOT EXISTS restaurants_city_idx ON restaurants (city);
CREATE INDEX IF NOT EXISTS restaurants_normalized_name_idx ON restaurants (normalized_name);
CREATE INDEX IF NOT EXISTS restaurants_location_idx ON restaurants (latitude, longitude);

CREATE TABLE IF NOT EXISTS restaurant_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  source_id uuid NOT NULL REFERENCES data_sources(id),
  external_id text NOT NULL,
  source_url text,
  raw_payload jsonb,
  collected_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_id, external_id)
);

CREATE TABLE IF NOT EXISTS field_provenance (
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  field_name text NOT NULL,
  source_id uuid NOT NULL REFERENCES data_sources(id),
  source_record_id uuid REFERENCES restaurant_sources(id) ON DELETE SET NULL,
  confidence numeric(3,2) NOT NULL DEFAULT 0.50 CHECK (confidence BETWEEN 0 AND 1),
  collected_at timestamptz NOT NULL DEFAULT now(),
  verified_at timestamptz,
  PRIMARY KEY (restaurant_id, field_name)
);

CREATE TABLE IF NOT EXISTS restaurant_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('phone', 'whatsapp', 'email', 'website', 'facebook', 'instagram', 'tiktok')),
  value text NOT NULL,
  source_id uuid NOT NULL REFERENCES data_sources(id),
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  verified_at timestamptz,
  UNIQUE (restaurant_id, type, value)
);

CREATE TABLE IF NOT EXISTS opening_hours (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  raw_value text NOT NULL,
  source_id uuid NOT NULL REFERENCES data_sources(id),
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  collected_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, source_id)
);

CREATE TABLE IF NOT EXISTS restaurant_features (
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  feature_key text NOT NULL,
  feature_value boolean,
  source_id uuid NOT NULL REFERENCES data_sources(id),
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  verified_at timestamptz,
  PRIMARY KEY (restaurant_id, feature_key)
);

CREATE TABLE IF NOT EXISTS menus (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Menu principal',
  currency char(3) NOT NULL DEFAULT 'XOF',
  source_id uuid NOT NULL REFERENCES data_sources(id),
  source_url text,
  valid_from date,
  valid_until date,
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id uuid NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  price_xof integer CHECK (price_xof >= 0),
  category text,
  is_available boolean,
  last_confirmed_at timestamptz,
  UNIQUE (menu_id, name)
);

CREATE TABLE IF NOT EXISTS restaurant_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  url text NOT NULL,
  source_id uuid NOT NULL REFERENCES data_sources(id),
  source_url text,
  author_name text,
  license_name text,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, url)
);

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  source_id uuid NOT NULL REFERENCES data_sources(id),
  external_id text,
  author_name text,
  rating numeric(2,1) CHECK (rating BETWEEN 0 AND 5),
  body text NOT NULL,
  source_url text,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_id, external_id)
);

CREATE TABLE IF NOT EXISTS verification_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  status verification_status NOT NULL,
  verifier_type text NOT NULL CHECK (verifier_type IN ('source', 'owner', 'admin', 'system')),
  verifier_id text,
  notes text,
  evidence_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO data_sources (kind, name, homepage_url, license_name, attribution_text)
VALUES (
  'openstreetmap',
  'OpenStreetMap',
  'https://www.openstreetmap.org',
  'ODbL 1.0',
  '© OpenStreetMap contributors'
)
ON CONFLICT (kind, name) DO UPDATE SET
  homepage_url = EXCLUDED.homepage_url,
  license_name = EXCLUDED.license_name,
  attribution_text = EXCLUDED.attribution_text;

