import { getPool } from "./database";
import { evaluateOpeningHours } from "./openingHours";

function priceLevel(value: number | null): string {
  return value ? "$".repeat(value) : "";
}

export async function loadRestaurantsFromDatabase(): Promise<any[] | null> {
  const db = getPool();
  if (!db) return null;

  const { rows } = await db.query(`
    SELECT
      r.*,
      oh.raw_value AS opening_hours,
      COALESCE(c.contacts, '{}'::jsonb) AS contacts,
      COALESCE(f.features, '{}'::jsonb) AS features,
      p.url AS primary_photo,
      COALESCE(rv.reviews, '[]'::jsonb) AS reviews,
      COALESCE(m.items, '[]'::jsonb) AS menu_items,
      COALESCE(s.sources, '[]'::jsonb) AS sources
    FROM restaurants r
    LEFT JOIN LATERAL (
      SELECT raw_value FROM opening_hours
      WHERE restaurant_id = r.id ORDER BY collected_at DESC LIMIT 1
    ) oh ON true
    LEFT JOIN LATERAL (
      SELECT jsonb_object_agg(type, value) AS contacts
      FROM restaurant_contacts WHERE restaurant_id = r.id
    ) c ON true
    LEFT JOIN LATERAL (
      SELECT jsonb_object_agg(feature_key, feature_value) AS features
      FROM restaurant_features WHERE restaurant_id = r.id
    ) f ON true
    LEFT JOIN LATERAL (
      SELECT url FROM restaurant_photos
      WHERE restaurant_id = r.id ORDER BY is_primary DESC, created_at ASC LIMIT 1
    ) p ON true
    LEFT JOIN LATERAL (
      SELECT jsonb_agg(body ORDER BY published_at DESC NULLS LAST) AS reviews
      FROM reviews WHERE restaurant_id = r.id
    ) rv ON true
    LEFT JOIN LATERAL (
      SELECT jsonb_agg(jsonb_build_object(
        'id', mi.id,
        'nom', mi.name,
        'prixActuel', mi.price_xof,
        'photoUrl', mi.photo_url,
        'disponibilite', CASE
          WHEN mi.last_confirmed_at IS NULL THEN 'A_CONFIRMER'
          WHEN mi.last_confirmed_at < now() - interval '24 hours' THEN 'A_CONFIRMER'
          ELSE mi.availability_status::text
        END,
        'derniereConfirmation', mi.last_confirmed_at,
        'sourceConfirmation', mi.confirmation_source,
        'tempsPreparationMinutes', mi.preparation_minutes,
        'quantiteLimitee', mi.limited_quantity,
        'heureFinDisponibilite', mi.availability_ends_at
      )) AS items
      FROM menus mn JOIN menu_items mi ON mi.menu_id = mn.id
      WHERE mn.restaurant_id = r.id AND mi.is_active = true
    ) m ON true
    LEFT JOIN LATERAL (
      SELECT jsonb_agg(jsonb_build_object(
        'kind', ds.kind,
        'name', ds.name,
        'external_id', rs.external_id,
        'collected_at', rs.collected_at,
        'attribution', ds.attribution_text
      )) AS sources
      FROM restaurant_sources rs JOIN data_sources ds ON ds.id = rs.source_id
      WHERE rs.restaurant_id = r.id
    ) s ON true
    ORDER BY r.name
  `);

  return rows.map((r) => {
    const opening = evaluateOpeningHours(r.opening_hours);
    return ({
    id: r.public_id,
    name: r.name,
    address: r.address || "",
    city: r.city,
    commune: r.commune,
    quartier: r.quartier,
    latitude: r.latitude,
    longitude: r.longitude,
    stars: r.rating === null ? 0 : Number(r.rating),
    review_count: r.rating_count ?? 0,
    categories: r.category_tags || [],
    price_level: priceLevel(r.price_level),
    avg_price: r.average_price_xof,
    image_url: r.primary_photo || "/assets/restaurant-placeholder.svg",
    photo_count: r.primary_photo ? 1 : 0,
    reviews: r.reviews || [],
    menu: r.menu_items || [],
    horaires: r.opening_hours,
    open_now: opening.openNow,
    opening_confidence: opening.confidence,
    opening_status_reason: opening.reason,
    telephone: r.contacts.phone,
    whatsapp: r.contacts.whatsapp,
    site_web: r.contacts.website,
    instagram: r.contacts.instagram,
    wifi: r.features.wifi,
    parking: r.features.parking,
    climatisation: r.features.air_conditioning,
    terrasse: r.features.outdoor_seating,
    livraison: r.features.delivery,
    reservation: r.features.reservation,
    vente_a_emporter: r.features.takeaway,
    is_halal: r.features.halal,
    is_vegetarien: r.features.vegetarian,
    is_vegan: r.features.vegan,
    sans_gluten: r.features.gluten_free,
    accept_card: r.features.card_payment,
    accept_mobile_money: r.features.mobile_money,
    description: r.description,
    popularity_score: r.rating_count ? Math.min(100, Math.round(Math.log10(r.rating_count + 1) * 25)) : 0,
    freshness_score: r.verified_at ? 100 : 0,
    avg_review_length: 0,
    verification_status: r.verification_status,
    verified_at: r.verified_at,
    sources: r.sources,
    source: r.sources?.[0]?.kind || "unknown",
  });
  });
}
