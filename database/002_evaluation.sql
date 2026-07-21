CREATE TABLE IF NOT EXISTS search_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anonymous_session_id text,
  query_text text,
  filters jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS search_events_created_at_idx ON search_events (created_at DESC);

CREATE TABLE IF NOT EXISTS recommendation_impressions (
  search_event_id uuid NOT NULL REFERENCES search_events(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  rank smallint NOT NULL CHECK (rank > 0),
  score numeric(6,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (search_event_id, restaurant_id)
);

CREATE INDEX IF NOT EXISTS recommendation_impressions_rank_idx
  ON recommendation_impressions (search_event_id, rank);

CREATE TABLE IF NOT EXISTS user_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anonymous_session_id text,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  search_event_id uuid REFERENCES search_events(id) ON DELETE SET NULL,
  event_type text NOT NULL CHECK (event_type IN ('click', 'favorite', 'unfavorite', 'positive', 'negative')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS user_interactions_evaluation_idx
  ON user_interactions (search_event_id, event_type);

CREATE TABLE IF NOT EXISTS evaluation_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  k smallint NOT NULL CHECK (k > 0),
  evaluated_queries integer NOT NULL DEFAULT 0,
  map_at_k numeric(6,5),
  ndcg_at_k numeric(6,5),
  diversity_at_k numeric(6,5),
  catalog_coverage numeric(6,5),
  geographic_exposure_gap numeric(6,5),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

