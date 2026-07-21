const baseUrl = process.env.APP_URL || "http://localhost:3000";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function search(body: Record<string, unknown>) {
  const response = await fetch(`${baseUrl}/api/search`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  assert(response.ok, `Recherche en erreur : ${response.status}`);
  return response.json() as Promise<Record<string, any>>;
}

const response = await search({
  city: "Abidjan",
  commune: "Cocody",
  plat: "garba",
  max_price: 3000,
  availabilityConfirmed: true,
  limit: 10,
});

assert(Array.isArray(response.confirmedResults), "Le groupe confirmé est absent");
assert(Array.isArray(response.probableResults), "Le groupe probable est absent");
assert(Array.isArray(response.leadsToVerify), "Le groupe pistes est absent");
assert(response.results.every((item: any) => item.result_group === "confirmed"), "Un résultat non confirmé est mélangé au groupe principal");
assert(response.results.every((item: any) => item.data_confidence >= 40), "Un résultat trop peu fiable est principal");
assert([...response.probableResults, ...response.leadsToVerify].every((item: any) => item.data_confidence > 0), "Une fiche à 0 % est affichée");
assert(response.results.every((restaurant: any) => (restaurant.menu || []).some((dish: any) => /garba/i.test(String(dish.nom || "")))), "Un restaurant sans garba confirmé est principal");

console.log("Parcours Trouver un plat validé : groupes séparés, menu strict et confiance minimale.");
