import "dotenv/config";
import { closeDatabase, getPool } from "../src/server/database";

type MenuItem = { name: string; description?: string; priceXof: number; category: string };
type OfficialMenu = {
  publicId: string;
  restaurant: { name: string; address: string; city: string; commune: string; categories: string[] };
  source: { name: string; url: string; attribution: string; checkedAt: string };
  items: MenuItem[];
};

const menus: OfficialMenu[] = [
  {
    publicId: "official_sofitel_abidjan_le_jardin",
    restaurant: {
      name: "Le Jardin — Sofitel Abidjan Hôtel Ivoire",
      address: "Boulevard Hassan II, Cocody, 08 BP 01 Abidjan",
      city: "Abidjan",
      commune: "Cocody",
      categories: ["ivoirien", "africain", "grill"],
    },
    source: {
      name: "Sofitel Abidjan Hôtel Ivoire — Le Jardin",
      url: "https://sofitel.accor.com/fr/hotels/8844/R004.restaurant.html",
      attribution: "Carte et informations publiées par le site officiel Sofitel Abidjan Hôtel Ivoire.",
      checkedAt: "2026-07-20T00:00:00.000Z",
    },
    items: [
      { name: "Ceviche de capitaine aux fruits de la passion", description: "Salade d’herbes.", priceXof: 12000, category: "Entrées" },
      { name: "Tartare de thon au citron vert", description: "Croûtons au beurre persillé.", priceXof: 12000, category: "Entrées" },
      { name: "Salade de pastèque, feta, menthe et basilic", priceXof: 11000, category: "Entrées" },
      { name: "Méli-mélo de légumes crus et cuits au Josper", priceXof: 8000, category: "Entrées" },
      { name: "Crémeux de potiron au gingembre", priceXof: 12000, category: "Entrées" },
      { name: "Fatayer de bœuf au piment doux", description: "Servi avec une salade fraîcheur.", priceXof: 8000, category: "Entrées" },
      { name: "Salade d’avocats et crevettes", priceXof: 15000, category: "Entrées" },
      { name: "Langouste grillée", description: "Sauce vierge aux oignons.", priceXof: 28000, category: "Plats chauds et grills" },
      { name: "Fricassée de poulpe de nos côtes", description: "Au lait de coco.", priceXof: 20000, category: "Plats chauds et grills" },
      { name: "Brochette de filet de bœuf origine Côte d’Ivoire", description: "Cuite à la plancha.", priceXof: 18000, category: "Plats chauds et grills" },
      { name: "Côte de porc ibérique au grill", description: "Sauce beurre de feu.", priceXof: 20000, category: "Plats chauds et grills" },
      { name: "Demi-poulet braisé aux oignons", priceXof: 12000, category: "Plats chauds et grills" },
    ],
  },
];

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
}

async function main(): Promise<void> {
  const db = getPool();
  if (!db) throw new Error("DATABASE_URL est requis.");
  let importedRestaurants = 0;
  let importedItems = 0;

  for (const entry of menus) {
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const checkedAt = new Date(entry.source.checkedAt);
      const source = await client.query(
        `INSERT INTO data_sources(kind,name,homepage_url,license_name,attribution_text)
         VALUES ('restaurant',$1,$2,'Consultation publique — réutilisation des photos non accordée',$3)
         ON CONFLICT(kind,name) DO UPDATE SET homepage_url=EXCLUDED.homepage_url,
           license_name=EXCLUDED.license_name, attribution_text=EXCLUDED.attribution_text
         RETURNING id`,
        [entry.source.name, entry.source.url, entry.source.attribution],
      );
      const restaurant = await client.query(
        `INSERT INTO restaurants(public_id,name,normalized_name,address,city,commune,category_tags,
           verification_status,verified_at,last_collected_at,updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'source_verified',$8,$8,now())
         ON CONFLICT(public_id) DO UPDATE SET name=EXCLUDED.name, normalized_name=EXCLUDED.normalized_name,
           address=EXCLUDED.address, city=EXCLUDED.city, commune=EXCLUDED.commune,
           category_tags=EXCLUDED.category_tags, verification_status='source_verified',
           verified_at=EXCLUDED.verified_at, last_collected_at=EXCLUDED.last_collected_at, updated_at=now()
         RETURNING id,(xmax = 0) AS inserted`,
        [entry.publicId, entry.restaurant.name, normalize(entry.restaurant.name), entry.restaurant.address,
          entry.restaurant.city, entry.restaurant.commune, entry.restaurant.categories, checkedAt],
      );
      const restaurantId = restaurant.rows[0].id;
      if (restaurant.rows[0].inserted) importedRestaurants++;
      await client.query(
        `INSERT INTO restaurant_sources(restaurant_id,source_id,external_id,source_url,raw_payload,collected_at)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT(source_id,external_id) DO UPDATE SET source_url=EXCLUDED.source_url,
           raw_payload=EXCLUDED.raw_payload,collected_at=EXCLUDED.collected_at`,
        [restaurantId, source.rows[0].id, entry.publicId, entry.source.url,
          JSON.stringify({ restaurant: entry.restaurant, itemCount: entry.items.length }), checkedAt],
      );
      const menu = await client.query(
        `INSERT INTO menus(restaurant_id,name,currency,source_id,source_url,verification_status,verified_at)
         SELECT $1,'Carte officielle','XOF',$2,$3,'source_verified',$4
         WHERE NOT EXISTS (SELECT 1 FROM menus WHERE restaurant_id=$1 AND source_url=$3)
         RETURNING id`,
        [restaurantId, source.rows[0].id, entry.source.url, checkedAt],
      );
      const menuId = menu.rows[0]?.id || (await client.query(
        `UPDATE menus SET source_id=$2,verification_status='source_verified',verified_at=$4
         WHERE restaurant_id=$1 AND source_url=$3 RETURNING id`,
        [restaurantId, source.rows[0].id, entry.source.url, checkedAt],
      )).rows[0].id;
      for (const item of entry.items) {
        const result = await client.query(
          `INSERT INTO menu_items(menu_id,name,normalized_name,description,price_xof,category,is_available,
             last_confirmed_at,availability_status,confirmation_source,is_active)
           VALUES ($1,$2,$3,$4,$5,$6,true,$7,'A_CONFIRMER','SYSTEME',true)
           ON CONFLICT(menu_id,name) DO UPDATE SET normalized_name=EXCLUDED.normalized_name,
             description=EXCLUDED.description,price_xof=EXCLUDED.price_xof,category=EXCLUDED.category,
             last_confirmed_at=EXCLUDED.last_confirmed_at,is_active=true
           RETURNING id`,
          [menuId, item.name, normalize(item.name), item.description || null, item.priceXof, item.category, checkedAt],
        );
        if (result.rowCount) importedItems++;
      }
      await client.query(
        `UPDATE restaurants SET average_price_xof=(SELECT round(avg(price_xof))::int FROM menu_items WHERE menu_id=$2 AND is_active)
         WHERE id=$1`, [restaurantId, menuId],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally { client.release(); }
  }
  console.log(`${importedRestaurants} nouveau(x) restaurant(s), ${importedItems} plat(s) officiel(s) synchronisé(s).`);
  console.log("Aucune photo importée : aucune autorisation de réutilisation n’a été constatée.");
}

try { await main(); } finally { await closeDatabase(); }
