import "dotenv/config";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { closeDatabase, getPool } from "../src/server/database";

type SourceRow = {
  geometry?: string;
  externalId?: string;
  category?: string;
  name?: string;
  city?: string;
  street?: string;
  cuisine?: string;
  phone?: string;
};

const workbookPath = path.resolve(process.argv.find(arg => arg.toLowerCase().endsWith(".xlsx")) || "hotels-et-restauration-en-cote-divoire.xlsx");
const dryRun = process.argv.includes("--dry-run");
const datasetUpdatedAt = new Date("2022-09-23T17:59:01.401Z");
const genericNames = new Set([
  "restaurant", "kiosque", "garbadrome", "cafe express", "kiosque a cafe",
  "kiosque cafe", "garba", "maquis restaurant", "restaurant africain", "fast food",
]);

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/\s+/g, " ");
}

function publicId(externalId: string): string | null {
  const match = externalId.trim().match(/^(node|way|relation)\/(\d+)$/);
  return match ? `osm_${match[1]}_${match[2]}` : null;
}

function parseCoordinates(geometry: string): { longitude: number; latitude: number } | null {
  try {
    const parsed = JSON.parse(geometry) as { coordinates?: unknown[] };
    if (!Array.isArray(parsed.coordinates) || parsed.coordinates.length !== 2) return null;
    const longitude = Number(parsed.coordinates[0]);
    const latitude = Number(parsed.coordinates[1]);
    if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return null;
    return { longitude, latitude };
  } catch { return null; }
}

function categoryTags(row: SourceRow): string[] {
  const tags = (row.cuisine || "").split(/[;,]/).map(value => value.trim().replaceAll("_", " ")).filter(Boolean);
  if (row.category === "Fast-Food") tags.push("fast-food");
  return [...new Set(tags.map(normalize))];
}

function extractRows(): SourceRow[] {
  if (!fs.existsSync(workbookPath)) throw new Error(`Fichier introuvable : ${workbookPath}`);
  const outputPath = path.join(os.tmpdir(), `ogust-data-gouv-${process.pid}.ndjson`);
  const extractor = path.resolve("scripts/extract-data-gouv-xlsx.ps1");
  const result = spawnSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", extractor, "-InputPath", workbookPath, "-OutputPath", outputPath], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(result.stderr || "Extraction Excel impossible.");
  try {
    return fs.readFileSync(outputPath, "utf8").split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
  } finally {
    fs.rmSync(outputPath, { force: true });
  }
}

async function main(): Promise<void> {
  const db = getPool();
  if (!db) throw new Error("DATABASE_URL est requis.");
  const rows = extractRows();
  const eligible = rows.filter(row => {
    const name = row.name?.trim();
    return Boolean(name && row.externalId && parseCoordinates(row.geometry || "") &&
      (row.category === "Restaurant" || row.category === "Fast-Food") && !genericNames.has(normalize(name)));
  });
  const ids = eligible.map(row => publicId(row.externalId!)).filter((value): value is string => Boolean(value));
  const existingResult = await db.query(`SELECT public_id FROM restaurants WHERE public_id = ANY($1::text[])`, [ids]);
  const existing = new Set(existingResult.rows.map(row => row.public_id));
  const candidates = eligible.filter(row => !existing.has(publicId(row.externalId!)!));

  console.log(`Fichier : ${rows.length} lignes.`);
  console.log(`Éligibles après filtrage : ${eligible.length}.`);
  console.log(`Déjà présentes dans PostgreSQL : ${eligible.length - candidates.length}.`);
  console.log(`Nouvelles fiches proposées : ${candidates.length}.`);
  if (dryRun) { console.log("Aperçu uniquement : aucune écriture effectuée."); return; }

  const source = await db.query(
    `INSERT INTO data_sources (kind, name, homepage_url, license_name, attribution_text)
     VALUES ('openstreetmap', 'Open Data Côte d’Ivoire – OSM 2022',
       'https://data.gouv.ci/datasets/hotels-et-restauration-en-cote-divoire',
       'Licence Ouverte / Open Licence',
       'Source : OpenStreetMap via data.gouv.ci — mise à jour du 23 septembre 2022')
     ON CONFLICT (kind, name) DO UPDATE SET homepage_url=EXCLUDED.homepage_url,
       license_name=EXCLUDED.license_name, attribution_text=EXCLUDED.attribution_text
     RETURNING id`,
  );
  const sourceId = source.rows[0].id;
  let imported = 0;
  for (const row of candidates) {
    const coordinates = parseCoordinates(row.geometry!)!;
    const id = publicId(row.externalId!)!;
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const inserted = await client.query(
        `INSERT INTO restaurants (public_id, name, normalized_name, address, city, commune,
          latitude, longitude, category_tags, business_status, verification_status,
          last_collected_at, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'unknown','unverified',$10,now(),now())
         ON CONFLICT (public_id) DO NOTHING RETURNING id`,
        [id, row.name!.trim(), normalize(row.name!), row.street?.trim() || null,
          row.city?.trim() || "Côte d’Ivoire", row.city?.trim() || null,
          coordinates.latitude, coordinates.longitude, categoryTags(row), datasetUpdatedAt],
      );
      if (!inserted.rowCount) { await client.query("ROLLBACK"); continue; }
      const restaurantId = inserted.rows[0].id;
      const sourceRecord = await client.query(
        `INSERT INTO restaurant_sources (restaurant_id, source_id, external_id, source_url, raw_payload, collected_at)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
        [restaurantId, sourceId, row.externalId,
          `https://data.gouv.ci/datasets/hotels-et-restauration-en-cote-divoire`, JSON.stringify(row), datasetUpdatedAt],
      );
      const presentFields = ["name", "latitude", "longitude", "category_tags"];
      if (row.street?.trim()) presentFields.push("address");
      if (row.city?.trim()) presentFields.push("city", "commune");
      for (const field of presentFields) {
        await client.query(
          `INSERT INTO field_provenance (restaurant_id, field_name, source_id, source_record_id, confidence, collected_at)
           VALUES ($1,$2,$3,$4,0.65,$5)`,
          [restaurantId, field, sourceId, sourceRecord.rows[0].id, datasetUpdatedAt],
        );
      }
      if (row.phone?.trim()) {
        await client.query(
          `INSERT INTO restaurant_contacts (restaurant_id, type, value, source_id, verification_status)
           VALUES ($1,'phone',$2,$3,'unverified') ON CONFLICT DO NOTHING`,
          [restaurantId, row.phone.trim(), sourceId],
        );
      }
      await client.query("COMMIT");
      imported++;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally { client.release(); }
  }
  console.log(`${imported} nouvelles fiches importées, sans écraser les données existantes.`);
  console.log("Attribution : OpenStreetMap via data.gouv.ci, données mises à jour le 23 septembre 2022.");
}

try { await main(); } finally { await closeDatabase(); }
