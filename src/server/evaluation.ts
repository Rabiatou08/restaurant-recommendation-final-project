import { getPool } from "./database";

type RankedRestaurant = {
  id: string;
  match_score?: number;
  categories?: string[];
  commune?: string;
  quartier?: string;
};

const jaccard = (a: string[] = [], b: string[] = []): number => {
  const left = new Set(a.map(value => value.toLowerCase()));
  const right = new Set(b.map(value => value.toLowerCase()));
  const union = new Set([...left, ...right]);
  if (union.size === 0) return 0;
  let intersection = 0;
  for (const value of left) if (right.has(value)) intersection++;
  return intersection / union.size;
};

const similarity = (a: RankedRestaurant, b: RankedRestaurant): number => {
  const categorySimilarity = jaccard(a.categories, b.categories);
  const areaA = (a.commune || a.quartier || "").toLowerCase();
  const areaB = (b.commune || b.quartier || "").toLowerCase();
  const areaSimilarity = areaA && areaB && areaA === areaB ? 1 : 0;
  return categorySimilarity * 0.75 + areaSimilarity * 0.25;
};

export function diversifyTopK<T extends RankedRestaurant>(candidates: T[], k = 20, lambda = 0.78): T[] {
  const remaining = [...candidates];
  const selected: T[] = [];
  const maxScore = Math.max(1, ...remaining.map(item => item.match_score || 0));
  while (remaining.length && selected.length < k) {
    let bestIndex = 0;
    let bestMmr = -Infinity;
    remaining.forEach((candidate, index) => {
      const relevance = (candidate.match_score || 0) / maxScore;
      const redundancy = selected.length ? Math.max(...selected.map(item => similarity(candidate, item))) : 0;
      const mmr = lambda * relevance - (1 - lambda) * redundancy;
      if (mmr > bestMmr) { bestMmr = mmr; bestIndex = index; }
    });
    selected.push(remaining.splice(bestIndex, 1)[0]);
  }
  return selected;
}

export function intraListDiversity(items: RankedRestaurant[], k = 5): number | null {
  const top = items.slice(0, k);
  if (top.length < 2) return null;
  let dissimilarity = 0;
  let pairs = 0;
  for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
    dissimilarity += 1 - similarity(top[i], top[j]);
    pairs++;
  }
  return pairs ? dissimilarity / pairs : null;
}

export async function recordRecommendations(args: {
  sessionId?: string;
  query?: string;
  filters: Record<string, unknown>;
  results: RankedRestaurant[];
}): Promise<string | null> {
  const db = getPool();
  if (!db) return null;
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const event = await client.query(
      `INSERT INTO search_events (anonymous_session_id, query_text, filters) VALUES ($1,$2,$3) RETURNING id`,
      [args.sessionId || null, args.query || null, JSON.stringify(args.filters)],
    );
    const searchEventId = event.rows[0].id;
    if (args.results.length) {
      await client.query(
        `INSERT INTO recommendation_impressions (search_event_id, restaurant_id, rank, score)
         SELECT $1, r.id, input.rank::smallint, input.score
         FROM unnest($2::text[], $3::numeric[]) WITH ORDINALITY AS input(public_id, score, rank)
         JOIN restaurants r ON r.public_id = input.public_id
         ON CONFLICT DO NOTHING`,
        [
          searchEventId,
          args.results.map(result => result.id),
          args.results.map(result => result.match_score ?? null),
        ],
      );
    }
    await client.query("COMMIT");
    return searchEventId;
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Unable to persist recommendation event:", error);
    return null;
  } finally {
    client.release();
  }
}

export async function recordInteraction(args: {
  sessionId?: string;
  restaurantId: string;
  searchEventId?: string;
  eventType: "click" | "favorite" | "unfavorite" | "positive" | "negative";
}): Promise<void> {
  const db = getPool();
  if (!db) return;
  await db.query(
    `INSERT INTO user_interactions (anonymous_session_id, restaurant_id, search_event_id, event_type)
     SELECT $1, id, $3, $4 FROM restaurants WHERE public_id=$2`,
    [args.sessionId || null, args.restaurantId, args.searchEventId || null, args.eventType],
  );
}

const dcg = (relevance: number[]): number => relevance.reduce(
  (total, rel, index) => total + (Math.pow(2, rel) - 1) / Math.log2(index + 2), 0,
);

export async function calculateEvaluation(k = 5) {
  const db = getPool();
  if (!db) return null;
  const { rows } = await db.query(`
    SELECT se.id AS search_id, ri.rank, r.public_id, r.category_tags, COALESCE(r.commune, r.quartier, 'Non renseignée') area,
      CASE WHEN bool_or(ui.event_type IN ('positive','favorite')) THEN 1
           WHEN bool_or(ui.event_type = 'negative') THEN 0 ELSE NULL END relevance
    FROM search_events se
    JOIN recommendation_impressions ri ON ri.search_event_id=se.id AND ri.rank <= $1
    JOIN restaurants r ON r.id=ri.restaurant_id
    LEFT JOIN user_interactions ui ON ui.search_event_id=se.id AND ui.restaurant_id=r.id
    GROUP BY se.id, ri.rank, r.public_id, r.category_tags, r.commune, r.quartier
    ORDER BY se.id, ri.rank
  `, [k]);
  const groups = new Map<string, any[]>();
  for (const row of rows) groups.set(row.search_id, [...(groups.get(row.search_id) || []), row]);
  const judged = [...groups.values()].filter(items => items.some(item => item.relevance !== null));
  const averagePrecisions: number[] = [];
  const ndcgs: number[] = [];
  const diversities: number[] = [];
  for (const items of groups.values()) {
    const diversity = intraListDiversity(items.map(item => ({ id: item.public_id, categories: item.category_tags, commune: item.area })), k);
    if (diversity !== null) diversities.push(diversity);
  }
  for (const items of judged) {
    const relevance = items.map(item => Number(item.relevance || 0));
    let hits = 0;
    let precisionSum = 0;
    relevance.forEach((rel, index) => { if (rel > 0) { hits++; precisionSum += hits / (index + 1); } });
    averagePrecisions.push(hits ? precisionSum / hits : 0);
    const ideal = [...relevance].sort((a, b) => b - a);
    const idealDcg = dcg(ideal);
    ndcgs.push(idealDcg ? dcg(relevance) / idealDcg : 0);
  }
  const coverageResult = await db.query(`
    SELECT count(DISTINCT restaurant_id)::float / NULLIF((SELECT count(*) FROM restaurants),0) coverage
    FROM recommendation_impressions
  `);
  const geographic = await db.query(`
    WITH catalog AS (
      SELECT COALESCE(commune, quartier, 'Non renseignée') area, count(*)::float n FROM restaurants GROUP BY 1
    ), exposure AS (
      SELECT COALESCE(r.commune, r.quartier, 'Non renseignée') area, count(*)::float n
      FROM recommendation_impressions i JOIN restaurants r ON r.id=i.restaurant_id GROUP BY 1
    ), totals AS (SELECT (SELECT sum(n) FROM catalog) c, (SELECT sum(n) FROM exposure) e)
    SELECT c.area, c.n/t.c catalog_share, COALESCE(e.n/t.e,0) exposure_share,
      abs(COALESCE(e.n/t.e,0)-c.n/t.c) gap
    FROM catalog c CROSS JOIN totals t LEFT JOIN exposure e USING(area) ORDER BY gap DESC
  `);
  const mean = (values: number[]) => values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  return {
    k,
    evaluatedQueries: judged.length,
    mapAtK: mean(averagePrecisions),
    ndcgAtK: mean(ndcgs),
    diversityAtK: mean(diversities),
    catalogCoverage: Number(coverageResult.rows[0]?.coverage || 0),
    geographicExposureGap: geographic.rows.length ? Math.max(...geographic.rows.map(row => Number(row.gap))) : null,
    geographicBreakdown: geographic.rows.slice(0, 20),
  };
}
