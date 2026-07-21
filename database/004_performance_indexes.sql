-- Indexes used by the PostgreSQL repository and strict-search administration.
-- They avoid repeated full scans while loading the complete restaurant catalog.

CREATE INDEX IF NOT EXISTS restaurant_sources_restaurant_idx
  ON restaurant_sources (restaurant_id, collected_at DESC);

CREATE INDEX IF NOT EXISTS restaurant_contacts_restaurant_idx
  ON restaurant_contacts (restaurant_id);

CREATE INDEX IF NOT EXISTS opening_hours_restaurant_collected_idx
  ON opening_hours (restaurant_id, collected_at DESC);

CREATE INDEX IF NOT EXISTS restaurant_features_restaurant_idx
  ON restaurant_features (restaurant_id);

CREATE INDEX IF NOT EXISTS menus_restaurant_idx
  ON menus (restaurant_id);

CREATE INDEX IF NOT EXISTS restaurant_photos_restaurant_primary_idx
  ON restaurant_photos (restaurant_id, is_primary DESC, created_at ASC);

CREATE INDEX IF NOT EXISTS reviews_restaurant_published_idx
  ON reviews (restaurant_id, published_at DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS reservations_restaurant_created_idx
  ON reservations (restaurant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS data_reports_restaurant_created_idx
  ON data_reports (restaurant_id, created_at DESC);

