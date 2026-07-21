const baseUrl = process.env.APP_URL || "http://localhost:3000";

async function request(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${baseUrl}${path}`, init);
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const health = await request("/api/health");
assert(health.ok, `Santé API invalide (${health.status})`);
const healthData = await health.json();
assert(healthData.database === "postgresql" && healthData.restaurantCount >= 4000, "PostgreSQL ou catalogue complet absent");
assert(health.headers.get("x-content-type-options") === "nosniff", "En-tête nosniff absent");
assert(health.headers.get("x-frame-options") === "DENY", "Protection anti-iframe absente");

const greeting = await request("/api/chat", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "Bonjour" }),
});
const greetingData = await greeting.json();
assert(greeting.ok && greetingData.results.length === 0 && /Bonjour/.test(greetingData.reply), "Salutation chatbot invalide");

const unknownDish = await request("/api/chat", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "Je veux du homard thermidor à Abidjan" }),
});
const unknownDishData = await unknownDish.json();
assert(unknownDish.ok && unknownDishData.results.length === 0, "Le chatbot invente un restaurant pour un plat non sourcé");

const officialDishChat = await request("/api/chat", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "Je veux un demi poulet braise a Abidjan", city: "Toutes" }),
});
const officialDishChatData = await officialDishChat.json();
assert(officialDishChat.ok && officialDishChatData.parsed_filters.plat, "Le chatbot n'extrait pas le plat officiel");
assert(officialDishChatData.results.some((restaurant: any) => restaurant.id === "official_sofitel_abidjan_le_jardin"), "Le chatbot ne retrouve pas le menu officiel");
assert(/12[\s\u202f]?000 FCFA/.test(officialDishChatData.reply) && /Source : Sofitel/.test(officialDishChatData.reply), "Le chatbot n'explique pas le prix et la source");

const memorySession = `smoke-memory-${Date.now()}`;
await request("/api/chat", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "Je veux un demi poulet braise a Abidjan", city: "Toutes", sessionId: memorySession }),
});
const followUp = await request("/api/chat", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "et pour moins de 15000 FCFA ?", city: "Toutes", sessionId: memorySession }),
});
const followUpData = await followUp.json();
assert(followUpData.parsed_filters.plat && followUpData.parsed_filters.max_price === 15000, "Le chatbot oublie les criteres pendant une relance");
assert(followUpData.results.some((restaurant: any) => restaurant.id === "official_sofitel_abidjan_le_jardin"), "La relance conversationnelle perd le resultat officiel");

const unsourcedFish = await request("/api/chat", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "Recommande-moi un bon poisson frais a San Pedro", city: "Toutes", sessionId: `smoke-fish-${Date.now()}` }),
});
const unsourcedFishData = await unsourcedFish.json();
assert(unsourcedFishData.parsed_filters.plat === "poisson frais", "Le chatbot ne reconnait pas une demande de poisson frais");
assert(unsourcedFishData.results.length === 0 && /aucun menu sourc/i.test(unsourcedFishData.reply), "Le chatbot recommande un poisson sans preuve dans un menu");

const replaceSession = `smoke-replace-${Date.now()}`;
await request("/api/chat", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "Poisson a San Pedro", city: "Toutes", sessionId: replaceSession }),
});
const replacedContext = await request("/api/chat", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "Garba a Treichville", city: "Toutes", sessionId: replaceSession, replaceContext: true }),
});
const replacedContextData = await replacedContext.json();
assert(replacedContextData.parsed_filters.commune === "Treichville" && replacedContextData.parsed_filters.city === "Toutes", "Un raccourci chatbot conserve la ville de la recherche precedente");
assert(replacedContextData.results.length === 0 && replacedContextData.alternatives.length > 0, "Le chatbot ne propose aucune alternative prudente pour le garba");
assert(replacedContextData.alternatives.every((restaurant: any) => restaurant.alternative_reason), "Une alternative garba n'est pas signalee comme non confirmee");

const changedDish = await request("/api/chat", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "poulet", city: "Toutes", sessionId: replaceSession }),
});
const changedDishData = await changedDish.json();
assert(changedDishData.parsed_filters.plat === "poulet", "Un nouveau plat court ne remplace pas le plat precedent");
assert(!/garba/.test(changedDishData.reply), "La reponse conserve le garba apres une demande de poulet");

const search = await request("/api/search", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ city: "Abidjan", limit: 5 }),
});
const searchData = await search.json();
assert(search.ok && searchData.results.length === 5 && searchData.searchEventId, "Recherche ou persistance d'évaluation invalide");

const unauthorized = await request("/api/admin/reports?status=pending");
assert(unauthorized.status === 401, "Une route d'administration est accessible sans clé");

console.log(`Audit fumée réussi : PostgreSQL (${healthData.restaurantCount}), chatbot strict, recherche persistée et administration protégée.`);
