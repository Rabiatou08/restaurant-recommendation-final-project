import "dotenv/config";

const baseUrl = process.env.APP_URL || "http://localhost:3000";
const adminKey = process.env.ADMIN_API_KEY || "";

async function json(path: string, init?: RequestInit): Promise<any> {
  const response = await fetch(`${baseUrl}${path}`, init);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status} — ${await response.text()}`);
  return response.json();
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const catalog = await json("/api/restaurants?limit=1000");
assert(catalog.some((restaurant: any) => restaurant.photo_count === 0), "Cas photo absente introuvable");
assert(catalog.some((restaurant: any) => restaurant.review_count === 0), "Cas restaurant non noté introuvable");
assert(catalog.some((restaurant: any) => restaurant.avg_price == null), "Cas prix absent introuvable");

for (const body of [
  { query: "Je veux du poulet flambé près de moi", plat: "poulet flambe", maxDistance: 15 },
  { query: "Garba à Cocody pour moins de 3 000 FCFA", plat: "garba", commune: "Cocody", max_price: 3000 },
  { query: "Poisson braisé ouvert maintenant à Marcory", plat: "poisson braise", commune: "Marcory", ouvertMaintenant: true },
]) {
  const result = await json("/api/search", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  assert(Array.isArray(result.results) && Array.isArray(result.alternatives), `Réponse de recherche invalide : ${body.query}`);
}

if (!adminKey) throw new Error("ADMIN_API_KEY requis pour tester les statuts de disponibilité.");
const headers = { "content-type": "application/json", "x-admin-key": adminKey };
const items = await json("/api/admin/restaurants/official_sofitel_abidjan_le_jardin/menu-items", { headers });
const item = items.find((candidate: any) => /demi-poulet/i.test(candidate.name));
assert(item, "Plat officiel de test introuvable");
const originalStatus = item.availability_status;

try {
  const available = await json(`/api/admin/menu-items/${item.id}/availability`, {
    method: "PATCH", headers, body: JSON.stringify({ status: "CONFIRME_AUJOURDHUI", notes: "Test automatisé accueil — disponibilité" }),
  });
  assert(available.availability_status === "CONFIRME_AUJOURDHUI", "Statut disponible non enregistré");
  const confirmedSearch = await json("/api/search", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ plat: "demi poulet braise", city: "Abidjan", availabilityConfirmed: true }),
  });
  assert(confirmedSearch.results.some((restaurant: any) => restaurant.id === "official_sofitel_abidjan_le_jardin"), "Filtre disponibilité confirmée incorrect");

  const soldOut = await json(`/api/admin/menu-items/${item.id}/availability`, {
    method: "PATCH", headers, body: JSON.stringify({ status: "EPUISE", notes: "Test automatisé accueil — épuisé" }),
  });
  assert(soldOut.availability_status === "EPUISE", "Statut épuisé non enregistré");
} finally {
  await json(`/api/admin/menu-items/${item.id}/availability`, {
    method: "PATCH", headers, body: JSON.stringify({ status: originalStatus, notes: "Restauration après test automatisé" }),
  });
}

console.log("Accueil : requêtes, données manquantes, disponibilité confirmée et plat épuisé validés.");
