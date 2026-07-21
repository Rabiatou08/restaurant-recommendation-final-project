const baseUrl = process.env.APP_URL || "http://localhost:3000";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path} a répondu ${response.status}`);
  return response.json() as Promise<T>;
}

type SearchResponse = {
  results: Array<Record<string, any>>;
  alternatives?: Array<Record<string, any>>;
  exactDishMatch?: boolean;
  notice?: string | null;
  metrics: { latencyMs: number };
};

const nlpCases = [
  ["restaurant ouvert maintenant à Cocody avec parking et terrasse", { neighborhood: "Cocody", ouvertMaintenant: true, requiredFeatures: ["parking", "terrasse"] }],
  ["garba à Marcory pour moins de 3000 FCFA", { neighborhood: "Marcory", plat: "garba", max_price: 3000 }],
  ["restaurant avec wifi à Yopougon", { neighborhood: "Yopougon", requiredFeatures: ["wifi"] }],
] as const;

for (const [text, expected] of nlpCases) {
  const parsed = await post<Record<string, any>>("/api/nlp-parse", { text });
  for (const [key, value] of Object.entries(expected)) {
    if (Array.isArray(value)) assert(value.every(item => parsed[key]?.includes(item)), `NLP « ${text} » : ${key} incorrect`);
    else assert(parsed[key] === value, `NLP « ${text} » : ${key} attendu ${value}, reçu ${parsed[key]}`);
  }
}

const unknownDish = await post<SearchResponse>("/api/search", { city: "Abidjan", plat: "homard thermidor", limit: 10 });
assert(unknownDish.results.length === 0 && unknownDish.exactDishMatch === false, "Un plat sans menu sourcé produit un faux résultat exact");
assert((unknownDish.alternatives?.length || 0) <= 5 && /Aucun menu sourcé/.test(unknownDish.notice || ""), "Les alternatives de plat ne sont pas correctement averties");

const officialDish = await post<SearchResponse>("/api/search", { city: "Abidjan", plat: "demi poulet braise", limit: 10 });
assert(officialDish.exactDishMatch === true, "Un plat officiel n'est pas retrouve sans accents ou tirets");
assert(officialDish.results.some(result => result.id === "official_sofitel_abidjan_le_jardin"), "Le menu officiel Sofitel n'apparait pas dans la recherche de plat");

const openNow = await post<SearchResponse>("/api/search", { city: "Abidjan", ouvertMaintenant: true, limit: 20 });
assert(openNow.results.every(result => result.open_now === true), "Le filtre ouvert maintenant accepte un statut inconnu ou fermé");

const wifi = await post<SearchResponse>("/api/search", { city: "Abidjan", requiredFeatures: ["wifi"], limit: 20 });
assert(wifi.results.every(result => result.wifi === true), "Le filtre Wi-Fi accepte une valeur non confirmée");

const ranked = await post<SearchResponse>("/api/search", { city: "Abidjan", limit: 50 });
const normalizedNames = ranked.results.map(result => String(result.name).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim());
assert(new Set(normalizedNames).size === normalizedNames.length, "La liste contient des noms en double");
assert(!normalizedNames.some(name => /^(restaurant|maquis|cafe|cafeteria|restaurant africain|restaurant buvette)$/.test(name)), "La liste contient un nom trop générique");
assert(ranked.results.every(result => Number.isFinite(result.data_confidence) && result.data_confidence >= 0 && result.data_confidence <= 100), "Le niveau de confiance est absent ou invalide");
assert(ranked.results.every(result => Number.isFinite(result.match_score) && result.match_score >= 0 && result.match_score <= 100), "La pertinence est absente ou invalide");

console.log(`Tests recherche réussis : ${nlpCases.length} intentions NLP, plat strict, horaires, Wi-Fi, dédoublonnage et confiance (${ranked.metrics.latencyMs} ms serveur).`);
