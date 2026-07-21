import "dotenv/config";
import { getPool, closeDatabase } from "../src/server/database";

type OsmElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

const OVERPASS_URL = process.env.OVERPASS_URL || "https://overpass-api.de/api/interpreter";
const city = process.argv[2] || "Abidjan";

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

function categories(tags: Record<string, string>): string[] {
  const values = [tags.cuisine, tags.amenity === "fast_food" ? "fast-food" : undefined]
    .filter(Boolean)
    .flatMap((value) => value!.split(/[;,]/))
    .map((value) => value.trim().replace(/_/g, " "))
    .filter(Boolean);
  return [...new Set(values)];
}

function address(tags: Record<string, string>): string | null {
  if (tags["addr:full"]) return tags["addr:full"];
  const street = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
  return street || tags["addr:place"] || null;
}

function contactValues(tags: Record<string, string>): Array<[string, string]> {
  const candidates: Array<[string, string | undefined]> = [
    ["phone", tags.phone || tags["contact:phone"]],
    ["whatsapp", tags["contact:whatsapp"]],
    ["email", tags.email || tags["contact:email"]],
    ["website", tags.website || tags["contact:website"]],
    ["facebook", tags["contact:facebook"]],
    ["instagram", tags["contact:instagram"]],
  ];
  return candidates.filter((entry): entry is [string, string] => Boolean(entry[1]));
}

function featureValues(tags: Record<string, string>): Array<[string, boolean]> {
  const mapping: Array<[string, string | undefined]> = [
    ["wifi", tags.internet_access],
    ["outdoor_seating", tags.outdoor_seating],
    ["air_conditioning", tags.air_conditioning],
    ["delivery", tags.delivery],
    ["reservation", tags.reservation],
    ["parking", tags.parking || tags["parking:customer"]],
    ["takeaway", tags.takeaway],
    ["halal", tags["diet:halal"]],
    ["vegetarian", tags["diet:vegetarian"]],
    ["vegan", tags["diet:vegan"]],
    ["gluten_free", tags["diet:gluten_free"]],
    ["card_payment", tags["payment:cards"] || tags["payment:credit_cards"]],
    ["mobile_money", tags["payment:mobile_money"]],
    ["wheelchair", tags.wheelchair],
  ];
  return mapping
    .filter(([, value]) => value === "yes" || value === "no")
    .map(([key, value]) => [key, value === "yes"]);
}

async function fetchRestaurants(): Promise<OsmElement[]> {
  const query = `[out:json][timeout:120];
area["name"="${city.replaceAll('"', '\\"')}"]["boundary"="administrative"]->.searchArea;
nwr["amenity"~"^(restaurant|fast_food|cafe)$"]["name"](area.searchArea);
out center tags;`;
  const response = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "OgustDataImporter/1.0" },
    body: new URLSearchParams({ data: query }),
  });
  if (!response.ok) throw new Error(`Overpass a répondu ${response.status}: ${await response.text()}`);
  const payload = await response.json() as { elements: OsmElement[] };
  return payload.elements.filter((element) => element.tags?.name && (element.lat || element.center?.lat));
}

async function main(): Promise<void> {
  const db = getPool();
  if (!db) throw new Error("DATABASE_URL est requis.");
  const elements = await fetchRestaurants();
  const sourceResult = await db.query(
    `SELECT id FROM data_sources WHERE kind = 'openstreetmap' AND name = 'OpenStreetMap' LIMIT 1`,
  );
  if (!sourceResult.rowCount) throw new Error("Exécutez d’abord npm run db:migrate.");
  const sourceId = sourceResult.rows[0].id;

  let imported = 0;
  for (const element of elements) {
    const tags = element.tags!;
    const lat = element.lat ?? element.center!.lat;
    const lon = element.lon ?? element.center!.lon;
    const externalId = `${element.type}/${element.id}`;
    const publicId = `osm_${element.type}_${element.id}`;
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(
        `INSERT INTO restaurants (
          public_id, name, normalized_name, address, city, commune, quartier,
          latitude, longitude, category_tags, business_status, last_collected_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'operational',now(),now())
        ON CONFLICT (public_id) DO UPDATE SET
          name=EXCLUDED.name, normalized_name=EXCLUDED.normalized_name,
          address=EXCLUDED.address, city=EXCLUDED.city, commune=EXCLUDED.commune,
          quartier=EXCLUDED.quartier, latitude=EXCLUDED.latitude, longitude=EXCLUDED.longitude,
          category_tags=EXCLUDED.category_tags, last_collected_at=now(), updated_at=now()
        RETURNING id`,
        [publicId, tags.name, normalize(tags.name), address(tags), city,
          tags["addr:city"] || null, tags["addr:suburb"] || tags["addr:quarter"] || null,
          lat, lon, categories(tags)],
      );
      const restaurantId = result.rows[0].id;
      const sourceRecord = await client.query(
        `INSERT INTO restaurant_sources (restaurant_id, source_id, external_id, source_url, raw_payload, collected_at)
         VALUES ($1,$2,$3,$4,$5,now())
         ON CONFLICT (source_id, external_id) DO UPDATE SET
           restaurant_id=EXCLUDED.restaurant_id, raw_payload=EXCLUDED.raw_payload, collected_at=now()
         RETURNING id`,
        [restaurantId, sourceId, externalId, `https://www.openstreetmap.org/${externalId}`, JSON.stringify(element)],
      );
      for (const field of ["name", "address", "latitude", "longitude", "category_tags"]) {
        await client.query(
          `INSERT INTO field_provenance (restaurant_id, field_name, source_id, source_record_id, confidence, collected_at)
           VALUES ($1,$2,$3,$4,0.80,now()) ON CONFLICT (restaurant_id, field_name) DO UPDATE SET
           source_id=EXCLUDED.source_id, source_record_id=EXCLUDED.source_record_id,
           confidence=EXCLUDED.confidence, collected_at=now()`,
          [restaurantId, field, sourceId, sourceRecord.rows[0].id],
        );
      }
      for (const [type, value] of contactValues(tags)) {
        await client.query(
          `INSERT INTO restaurant_contacts (restaurant_id, type, value, source_id)
           VALUES ($1,$2,$3,$4) ON CONFLICT (restaurant_id, type, value) DO NOTHING`,
          [restaurantId, type, value, sourceId],
        );
      }
      if (tags.opening_hours) {
        await client.query(
          `INSERT INTO opening_hours (restaurant_id, raw_value, source_id, collected_at)
           VALUES ($1,$2,$3,now()) ON CONFLICT (restaurant_id, source_id) DO UPDATE SET
           raw_value=EXCLUDED.raw_value, collected_at=now()`,
          [restaurantId, tags.opening_hours, sourceId],
        );
      }
      for (const [key, value] of featureValues(tags)) {
        await client.query(
          `INSERT INTO restaurant_features (restaurant_id, feature_key, feature_value, source_id)
           VALUES ($1,$2,$3,$4) ON CONFLICT (restaurant_id, feature_key) DO UPDATE SET
           feature_value=EXCLUDED.feature_value, source_id=EXCLUDED.source_id`,
          [restaurantId, key, value, sourceId],
        );
      }
      await client.query("COMMIT");
      imported++;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
  console.log(`${imported} établissements OSM importés ou actualisés pour ${city}.`);
  console.log("Attribution requise dans l’interface : © OpenStreetMap contributors (ODbL 1.0).");
}

try {
  await main();
} finally {
  await closeDatabase();
}
