import express from "express";
import path from "path";
import fs from "fs";
import crypto from "node:crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { loadRestaurantsFromDatabase } from "./src/server/restaurantRepository";
import { getPool } from "./src/server/database";
import { evaluateOpeningHours } from "./src/server/openingHours";
import { calculateEvaluation, diversifyTopK, intraListDiversity, recordInteraction, recordRecommendations } from "./src/server/evaluation";

dotenv.config();

const app = express();
const PORT = 3000;

app.disable("x-powered-by");
app.use(express.json({ limit: "64kb" }));
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  next();
});
app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.url}`);
  next();
});

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY" && key.trim() !== "") {
      try {
        aiClient = new GoogleGenAI({ apiKey: key });
        console.log("Gemini API Client initialized successfully.");
      } catch (e) {
        console.error("Failed to initialize Gemini Client:", e);
      }
    }
  }
  return aiClient;
}

// Haversine Distance Formula in KM
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// City coordinates mapping for distance calculations
function getCityCoordinates(city: string): { latitude: number; longitude: number } {
  switch (city.toLowerCase()) {
    case "abidjan": return { latitude: 5.3600, longitude: -4.0083 };
    case "assinie": return { latitude: 5.1278, longitude: -3.2844 };
    case "yamoussoukro": return { latitude: 6.8276, longitude: -5.2893 };
    case "san pedro": return { latitude: 4.7485, longitude: -6.6363 };
    default: return { latitude: 5.3600, longitude: -4.0083 }; // Par défaut Abidjan
  }
}

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function findMatchingDish(restaurant: any, requestedDish: string): any | null {
  const needle = normalizeSearchText(requestedDish);
  if (!needle) return null;
  const synonyms: Record<string, string[]> = {
    garba: ["attieke thon", "attieke au thon"],
    "poisson braise": ["poisson grille", "poisson braisé", "poisson grillé"],
    "poulet braise": ["poulet flambe", "poulet braisé", "poulet flambé"],
    alloco: ["banane plantain frite", "plantain frit"],
  };
  const acceptedTerms = [needle, ...(synonyms[needle] || []).map(normalizeSearchText)];
  return (restaurant.menu || []).find((dish: any) => {
    const name = normalizeSearchText(String(dish.nom || ""));
    const description = normalizeSearchText(String(dish.description || dish.notes || ""));
    const category = normalizeSearchText(String(dish.category || dish.categorie || ""));
    return acceptedTerms.some(term =>
      name === term || name.includes(term) || term.includes(name) || description.includes(term) || category.includes(term)
    );
  }) || null;
}

function withCurrentOpeningStatus<T extends Record<string, any>>(restaurant: T): T {
  const opening = evaluateOpeningHours(restaurant.horaires);
  return { ...restaurant, open_now: opening.openNow, opening_confidence: opening.confidence, opening_status_reason: opening.reason };
}

// Dataset CI - Chargement depuis restaurants_ci.json (1000 restaurants Abidjan)
const RESTAURANTS_DATA: any[] = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "restaurants_ci.json"), "utf-8")
);

// Type-safe restaurant array
let RESTAURANTS = RESTAURANTS_DATA.map((r: any) => ({
  id: r.id,
  name: r.name,
  address: r.address,
  city: r.city,
  stars: r.stars,
  review_count: r.review_count,
  categories: r.categories,
  price_level: r.price_level,
  avg_price: r.avg_price,
  latitude: r.latitude,
  longitude: r.longitude,
  popularity_score: r.popularity_score,
  freshness_score: r.freshness_score,
  avg_review_length: r.avg_review_length,
  photo_count: r.photo_count,
  image_url: r.image_url,
  reviews: r.reviews,
  specialties: r.specialties,
  // Champs supplementaires CI
  commune: r.commune,
  quartier: r.quartier,
  type_restaurant: r.type_restaurant,
  ambiance: r.ambiance,
  horaires: r.horaires,
  telephone: r.telephone,
  reseaux_sociaux: r.reseaux_sociaux,
  wifi: r.wifi,
  parking: r.parking,
  climatisation: r.climatisation,
  terrasse: r.terrasse,
  livraison: r.livraison,
  reservation: r.reservation,
  description: r.description,
  source: "demo",
  original_source_label: r.source,
  verification_status: "unverified",
  data_classification: "DEMO",
  sources: [{ kind: "demo", name: "Legacy JSON demo dataset" }],
}));

let dataBackend: "postgresql" | "legacy-json-demo" = "legacy-json-demo";
console.log(`[Dataset CI] ${RESTAURANTS.length} restaurants de démonstration chargés depuis restaurants_ci.json`);

// Offline pre-defined summaries
const PREDEFINED_SUMMARIES: Record<string, any> = {
  rest_1: {
    synthèse_magique: "Une adresse de prestige au Plateau revisitant la cuisine ivoirienne avec une élégance bistronomique.",
    points_forts: ["Réinterprétation moderne des plats ivoiriens", "Cadre feutré idéal pour les déjeuners d'affaires", "Service et présentation haut de gamme"],
    points_faibles: ["Prix plus élevés que les maquis traditionnels", "Réservation fortement conseillée le midi"],
    ambiance: "Chic, calme et feutrée.",
    service: "Impeccable, rapide et professionnel.",
    cuisine: "Africaine moderne et fusion.",
    rapport_qualite_prix: "Environ 25 000 F CFA par personne."
  },
  rest_2: {
    synthèse_magique: "Un jardin idyllique et verdoyant à Cocody, parfait pour une escapade gourmande méditerranéenne et romantique.",
    points_forts: ["Jardin romantique luxuriant unique à Abidjan", "Pâtes fraîches et spécialités italiennes succulentes", "Excellente carte des vins d'importation"],
    points_faibles: ["Budget élevé", "Service parfois un peu lent en soirée d'affluence"],
    ambiance: "Romantique, végétale et élégante.",
    service: "Attentionné, discret et chaleureux.",
    cuisine: "Italienne et méditerranéenne raffinée.",
    rapport_qualite_prix: "Environ 45 000 F CFA par personne."
  },
  rest_3: {
    synthèse_magique: "L'institution des produits de la mer à Marcory, offrant une vue splendide sur la lagune et des poissons d'une fraîcheur absolue.",
    points_forts: ["Poissons et homards cuits à la perfection", "Cadre feutré avec vue panoramique sur la lagune", "Qualité constante reconnue depuis des années"],
    points_faibles: ["Tarifs très sélects", "Décoration intérieure très classique"],
    ambiance: "Feutrée, maritime et sélecte.",
    service: "Professionnel, attentionné et distingué.",
    cuisine: "Poissons, fruits de mer et cuisine française.",
    rapport_qualite_prix: "Environ 50 000 F CFA par personne."
  },
  rest_4: {
    synthèse_magique: "Une galerie d'art culinaire à ciel ouvert à Biétry, mêlant art contemporain, jardin tropical et cuisine afro-fusion savoureuse.",
    points_forts: ["Concept artistique original et jardin luxuriant", "Cuisine afro-fusion créative pleine de saveurs", "Ambiance musicale live chaleureuse"],
    points_faibles: ["Accès un peu discret", "Portions parfois légères pour les grands appétits"],
    ambiance: "Artistique, tropicale et chaleureuse.",
    service: "Souriant, convivial et décontracté.",
    cuisine: "Afro-fusion créative.",
    rapport_qualite_prix: "Environ 22 000 F CFA par personne."
  },
  rest_5: {
    synthèse_magique: "Une brasserie américaine moderne et animée à Cocody Deux Plateaux, célèbre pour ses burgers gourmet et ses ribs fondants.",
    points_forts: ["Burgers gourmets généreux et ribs caramélisés parfaits", "Ambiance décontractée et conviviale", "Idéal pour les groupes et les familles"],
    points_faibles: ["Attente fréquente le week-end", "Environnement parfois un peu bruyant"],
    ambiance: "Moderne, jeune, animée et conviviale.",
    service: "Dynamique, rapide et souriant.",
    cuisine: "Américaine gourmet et grillades.",
    rapport_qualite_prix: "Environ 12 000 F CFA par personne."
  },
  rest_6: {
    synthèse_magique: "Le temple historique de la haute gastronomie française au Plateau, prisé par la haute société abidjanaise.",
    points_forts: ["Cuisine gastronomique française d'une finesse absolue", "Soufflé au Grand Marnier mythique", "Service de classe internationale digne de Paris"],
    points_faibles: ["Code vestimentaire formel attendu", "Budget très conséquent"],
    ambiance: "Majestueuse, feutrée et classique.",
    service: "D'un professionnalisme et d'une politesse irréprochables.",
    cuisine: "Française gastronomique traditionnelle.",
    rapport_qualite_prix: "Environ 60 000 F CFA par personne."
  },
  rest_7: {
    synthèse_magique: "L'escale balnéaire incontournable d'Assinie pour savourer des poissons frais les pieds dans le sable.",
    points_forts: ["Emplacement de rêve au bord de l'eau", "Poissons et capitaine braisés délicieux", "Ambiance vacances et détente assurée"],
    points_faibles: ["Temps de préparation des plats braisés parfois long", "Affluence massive les dimanches après-midi"],
    ambiance: "Plage, décontractée, ensoleillée et festive.",
    service: "Amical, décontracté et souriant.",
    cuisine: "Poissons braisés et grillades locales.",
    rapport_qualite_prix: "Environ 18 000 F CFA par personne."
  },
  rest_8: {
    synthèse_magique: "Une adresse chaleureuse à Yamoussoukro, réputée pour sa cuisine ivoirienne traditionnelle et authentique.",
    points_forts: ["Foutou banane à la sauce graine exceptionnel", "Accueil d'une hospitalité typiquement ivoirienne", "Proximité de la Basilique"],
    points_faibles: ["Décoration intérieure très sobre", "Temps d'attente aux heures de pointe"],
    ambiance: "Familiale, typique et authentique.",
    service: "Très chaleureux, souriant et bienveillant.",
    cuisine: "Ivoirienne traditionnelle.",
    rapport_qualite_prix: "Environ 7 000 F CFA par personne."
  },
  rest_9: {
    synthèse_magique: "Une table maritime conviviale offrant une vue imprenable sur l'océan Atlantique à San Pedro.",
    points_forts: ["Vue panoramique magnifique sur l'océan", "Capitaine braisé et produits frais de la pêche du jour", "Cadre reposant et convivial"],
    points_faibles: ["Vent fort en terrasse à certaines heures", "Carte des desserts minimaliste"],
    ambiance: "Maritime, paisible et conviviale.",
    service: "Simple, accueillant et efficace.",
    cuisine: "Produits de la mer et grillades.",
    rapport_qualite_prix: "Environ 9 000 F CFA par personne."
  },
  rest_10: {
    synthèse_magique: "Une escale nippone moderne et tamisée en Zone 4, réputée pour la finesse de ses sushis et de son tataki.",
    points_forts: ["Sushis et makis d'une grande créativité", "Atmosphère lounge chic et tamisée pour les couples", "Thon rouge de qualité supérieure"],
    points_faibles: ["Portions un peu justes pour le prix", "Cocktails perfectibles"],
    ambiance: "Lounge, moderne et tamisée.",
    service: "Discret, poli et efficace.",
    cuisine: "Japonaise contemporaine et sushis.",
    rapport_qualite_prix: "Environ 28 000 F CFA par personne."
  },
  rest_11: {
    synthèse_magique: "Le spot afterwork branché de la Zone 4, réputé pour son ambiance lounge et ses viandes d'exception.",
    points_forts: ["Grillades de viande d'une tendreté remarquable", "Ambiance lounge festive parfaite en soirée", "Excellents cocktails créatifs maison"],
    points_faibles: ["Musique parfois un peu forte pour discuter", "Réservation obligatoire en fin de semaine"],
    ambiance: "Branchée, animée, festive et élégante.",
    service: "Dynamique, courtois et attentif.",
    cuisine: "Bistro moderne et grillades de viandes.",
    rapport_qualite_prix: "Environ 20 000 F CFA par personne."
  },
  rest_12: {
    synthèse_magique: "Une véritable trattoria italienne historique au Plateau, célèbre pour ses pizzas cuites au feu de bois.",
    points_forts: ["Pizzas au feu de bois croustillantes et généreuses", "Lasagnes et pâtes fraîches maison délicieuses", "Service rapide idéal pour le déjeuner de midi"],
    points_faibles: ["Salle bruyante à l'heure du déjeuner", "Terrasse sur rue passante"],
    ambiance: "Trattoria populaire, vivante et conviviale.",
    service: "Rapide, direct et énergique.",
    cuisine: "Italienne classique, pizzeria traditionnelle.",
    rapport_qualite_prix: "Environ 15 000 F CFA par personne."
  }
};

// Structure pour stocker les retours utilisateur en mémoire serveur
interface UserFeedback {
  restaurantId: string;
  isPositive: boolean;
}
const userFeedbacksBySession = new Map<string, UserFeedback[]>();

function assessDataConfidence(restaurant: any): { score: number; missing: string[] } {
  const checks: Array<[string, number, boolean]> = [
    ["source", 15, Array.isArray(restaurant.sources) && restaurant.sources.length > 0],
    ["coordonnées", 15, Number.isFinite(Number(restaurant.latitude)) && Number.isFinite(Number(restaurant.longitude))],
    ["catégories", 15, Array.isArray(restaurant.categories) && restaurant.categories.length > 0],
    ["adresse ou commune", 10, Boolean(restaurant.address || restaurant.commune || restaurant.quartier)],
    ["horaires", 15, Boolean(restaurant.horaires)],
    ["contact", 10, Boolean(restaurant.telephone || restaurant.whatsapp || restaurant.site_web)],
    ["prix", 10, Number(restaurant.avg_price) > 0 || Boolean(restaurant.price_level)],
    ["avis", 5, Number(restaurant.review_count) > 0],
    ["photo", 5, Number(restaurant.photo_count) > 0],
  ];
  return {
    score: checks.reduce((total, [, weight, present]) => total + (present ? weight : 0), 0),
    missing: checks.filter(([, , present]) => !present).map(([label]) => label),
  };
}

// Advanced Hybrid Recommendation Scoring Engine
function calculateAffinityScore(restaurant: typeof RESTAURANTS[0], userProfile: any, filterOverrides?: any): { score: number; breakdown: any } {
  let categoryScore = 0;
  let priceScore = 0;
  let locationScore = 0;
  let qualityScore = 0;

  // 1. Categories affinity (30% weight)
  const profileCats = userProfile.preferences || [];
  const searchCats = filterOverrides?.categories || [];
  let targetCategories = searchCats.length > 0 ? searchCats : [];
  // Only use profile preferences if no specific query or occasion was requested in the chat
  if (targetCategories.length === 0 && (!filterOverrides?.query && !filterOverrides?.occasion && !filterOverrides?.commune)) {
      targetCategories = profileCats;
  }

  if (targetCategories.length > 0) {
    const matched = restaurant.categories.filter(cat => 
      targetCategories.some((tc: string) => tc.toLowerCase() === cat.toLowerCase())
    );
    // Overlap percentage
    categoryScore = Math.min(30, (matched.length / Math.max(1, targetCategories.length)) * 40);
    // Guarantee baseline if at least one matches
    if (matched.length > 0 && categoryScore < 15) {
      categoryScore = 15;
    }
  } else {
    categoryScore = 15; // default midpoint
  }

  // Sémantique textuelle directe (si l'utilisateur a écrit un truc comme "garba de thon")
  const textQuery = (filterOverrides?.query || "").toLowerCase();
  if (textQuery && textQuery.length > 3) {
    const allText = (
      restaurant.name + " " + 
      restaurant.categories.join(" ") + " " + 
      (restaurant.description || "") + " " + 
      ((restaurant as any).plats_populaires || []).join(" ") + " " + 
      (restaurant.reviews || []).join(" ") + " " +
      (restaurant as any).type_restaurant
    ).toLowerCase();
    
    // Check for keywords match
    const keywords = textQuery.split(/\s+/).filter(k => k.length > 3 && !['chercher', 'trouver', 'veux', 'manger', 'avec'].includes(k));
    let matchCount = 0;
    keywords.forEach(kw => {
      if (allText.includes(kw)) matchCount++;
    });
    
    if (matchCount > 0) {
      categoryScore += matchCount * 15; // Énorme boost pour les correspondances textuelles (ex: "garba", "thon")
    }
  }

  // 2. Budget match (20% weight)
  const minPrice = filterOverrides?.min_price !== undefined ? filterOverrides.min_price : userProfile.minPrice;
  const maxPrice = filterOverrides?.max_price !== undefined ? filterOverrides.max_price : userProfile.maxPrice;
  const restPrice = Number(restaurant.avg_price);
  const hasKnownPrice = Number.isFinite(restPrice) && restPrice > 0;
  
  if ((minPrice !== undefined || maxPrice !== undefined) && hasKnownPrice) {
    let min = minPrice !== undefined && minPrice !== "" ? Number(minPrice) : 0;
    let max = maxPrice !== undefined && maxPrice !== "" ? Number(maxPrice) : 1000000;
    
    if (min > 0 && min < 1000) min = min * 1000;
    if (max > 0 && max < 1000) max = max * 1000;
    
    if (restPrice >= min && restPrice <= max) {
      priceScore = 20;
    } else {
      const diff = restPrice < min ? min - restPrice : restPrice - max;
      const range = max - min > 0 ? max - min : 15000;
      const pctDiff = diff / range;
      if (pctDiff <= 0.2) {
        priceScore = 12;
      } else if (pctDiff <= 0.5) {
        priceScore = 6;
      } else {
        priceScore = 0;
      }
    }
  } else if (hasKnownPrice) {
    // Fallback based on profile budget string representation if numeric min/max are not set
    const profileBudget = userProfile.budget || "$$";
    const diff = Math.abs(profileBudget.length - restaurant.price_level.length);
    if (diff === 0) {
      priceScore = 20;
    } else if (diff === 1) {
      priceScore = 10;
    } else {
      priceScore = 0;
    }
  }

  // 3. Location and Max Distance match (20% weight)
    const targetCity = filterOverrides?.city || userProfile.city || restaurant.city || "Abidjan";
    const userCoords = (userProfile.latitude && userProfile.longitude) 
      ? { latitude: userProfile.latitude, longitude: userProfile.longitude } 
      : getCityCoordinates(targetCity);
    const dist = haversineDistance(
      userCoords.latitude,
      userCoords.longitude,
      restaurant.latitude,
      restaurant.longitude
    );
    
    if (dist <= 15) {
      locationScore = Math.round(20 * (1 - (dist / 15) * 0.4));
    } else {
      locationScore = 6;
    }

  // 4. Quality, Popularity and Freshness (30% weight)
  const ratingContribution = (restaurant.stars / 5) * 12;
  const popContribution = (restaurant.popularity_score / 100) * 10;
  const freshContribution = (restaurant.freshness_score / 100) * 8;
  qualityScore = Math.round(ratingContribution + popContribution + freshContribution);

  let finalScore = categoryScore + priceScore + locationScore + qualityScore;

  // 5. AJUSTEMENT DE L'OCCASION (+15% bonus de match)
  const occasion = filterOverrides?.occasion || "";
  if (occasion && occasion !== "Aucune") {
    let matchOccasion = false;
    const allText = (restaurant.name + " " + restaurant.categories.join(" ") + " " + (restaurant.reviews || []).join(" ")).toLowerCase();
    const amb = ((restaurant as any).ambiance || "").toLowerCase();
    
    if (occasion.includes("romantique")) {
      matchOccasion = amb === "romantique" || restaurant.categories.includes("Romantique") || /romantique|couple|amoureux|ambiance/.test(allText);
    } else if (occasion.includes("famille")) {
      matchOccasion = amb === "familiale" || restaurant.categories.includes("Convivial") || /famille|enfant|partager|chaleureux/.test(allText);
    } else if (occasion.includes("amis")) {
      matchOccasion = amb === "festive" || amb === "branchee" || /amis|groupe|ambiance|convivial/.test(allText);
    } else if (occasion.includes("professionnel")) {
      matchOccasion = amb === "chic" || amb === "calme" || /calme|pro|midi|affaires|service/.test(allText);
    } else if (occasion.includes("anniversaire")) {
      matchOccasion = amb === "festive" || /fête|anniversaire|groupe|bougies/.test(allText);
    } else if (occasion.includes("café")) {
      matchOccasion = (restaurant as any).type_restaurant === "coffee-shop" || /café|brunch|petit/.test(allText);
    } else if (occasion.includes("gastronomique")) {
      matchOccasion = (restaurant as any).type_restaurant === "restaurant gastronomique" || restaurant.categories.includes("Gastronomique") || restaurant.price_level === "$$$$";
    }
    
    if (matchOccasion) {
      finalScore += 15;
    }
  }

  // 6. BONUS POUR LES SERVICES (terrasse, livraison, wifi)
  const r_any = restaurant as any;
  const needsWifi = filterOverrides?.wifi === true;
  const needsTerrasse = filterOverrides?.terrasse === true;
  const needsLivraison = filterOverrides?.livraison === true;
  
  if (needsWifi && r_any.wifi === true) finalScore += 8;
  if (needsTerrasse && r_any.terrasse === true) finalScore += 8;
  if (needsLivraison && r_any.livraison === true) finalScore += 8;

  // 7. BONUS COMMUNE / QUARTIER (si l'utilisateur cherche dans une commune specifique)
  const filterCommune = filterOverrides?.commune || "";
  if (filterCommune && filterCommune !== "Toutes" && filterCommune.length > 2) {
    const safeCommune = filterCommune.toLowerCase().trim();
    const restCommune = (r_any.commune || "").toLowerCase();
    const restQuartier = (r_any.quartier || "").toLowerCase();
    const restAddress = (r_any.address || "").toLowerCase();
    
    // Synonymes (Marcory = Zone 4, Cocody = Deux Plateaux / Riviera / Angré, etc.)
    let synMatch = false;
    if (safeCommune.includes("marcory") && (restCommune.includes("zone 4") || restQuartier.includes("zone 4"))) synMatch = true;
    if (safeCommune.includes("cocody") && (restCommune.includes("plateaux") || restCommune.includes("riviera") || restCommune.includes("angré") || restQuartier.includes("plateaux") || restQuartier.includes("riviera"))) synMatch = true;

    const communeMatch = restCommune.includes(safeCommune) || restQuartier.includes(safeCommune) || restAddress.includes(safeCommune) || synMatch;
    
    if (communeMatch) {
      finalScore += 60; // Hyper boost si la ville/commune correspond
    } else {
      finalScore -= 60; // Grosse pénalité sinon
    }
  }

  // 8. DIETETIQUE ET PAIEMENT (Filtres Stricts)
  const p = userProfile || {};
  if (p.requireHalal && r_any.is_halal === false) finalScore -= 100;
  if (p.requireVegetarian && r_any.is_vegetarien === false) finalScore -= 100;
  if (p.requireVegan && r_any.is_vegan === false) finalScore -= 100;
  if (p.requireCard && r_any.accept_card === false) finalScore -= 60;
  if (p.requireMobileMoney && r_any.accept_mobile_money === false) finalScore -= 60;

  // 9. AJUSTEMENT DU FEEDBACK HISTORIQUE DE L'UTILISATEUR
  const sessionFeedbacks = userFeedbacksBySession.get(String(filterOverrides?.sessionId || "")) || [];
  sessionFeedbacks.forEach(fb => {
    if (fb.restaurantId === restaurant.id) {
      if (fb.isPositive) {
        finalScore += 15; // Bonus si aimé
      } else {
        finalScore -= 30; // Pénalité si rejeté
      }
    } else {
      // Bonus/Malus s'ils partagent une catégorie commune
      const hasCommonCategory = restaurant.categories.some(cat => {
        const otherRest = RESTAURANTS.find(r => r.id === fb.restaurantId);
        return otherRest ? otherRest.categories.includes(cat) : false;
      });
      if (hasCommonCategory) {
        finalScore += fb.isPositive ? 8 : -15;
      }
    }
  });

  // 10. RECHERCHE PAR PLAT & DISPONIBILITE (Mission Phase 1)
  const searchPlat = filterOverrides?.plat || "";
  let platDispoScore = 0;
  
  if (searchPlat && searchPlat.length > 2) {
    const platQueryLower = searchPlat.toLowerCase();
    
    // Check in the new "menu" array
    const menu = r_any.menu || [];
    const matchingPlat = menu.find((p: any) => p.nom.toLowerCase().includes(platQueryLower));
    
    if (matchingPlat) {
      finalScore += 50; // Gros boost si le plat existe dans le menu
      
      // Bonus selon la disponibilité
      if (matchingPlat.disponibilite === 'DISPONIBLE') {
        platDispoScore += 30;
      } else if (matchingPlat.disponibilite === 'CONFIRME_AUJOURDHUI') {
        platDispoScore += 40;
      } else if (matchingPlat.disponibilite === 'PROBABLEMENT_DISPONIBLE') {
        platDispoScore += 15;
      } else if (matchingPlat.disponibilite === 'INDISPONIBLE' || matchingPlat.disponibilite === 'EPUISE') {
        finalScore -= 80; // Grosse pénalité si c'est sûr que ce n'est pas dispo
      }
      
      // Ajustement du prix si le plat a un prixActuel par rapport au budget max
      if (maxPrice !== undefined && matchingPlat.prixActuel > 0) {
        if (matchingPlat.prixActuel <= maxPrice) {
          platDispoScore += 15;
        } else {
          platDispoScore -= 20; // Dépasse le budget spécifiquement pour ce plat
        }
      }
    } else {
      // Fallback sur l'ancien système plats_populaires si menu n'a pas tout
      const plats_populaires = r_any.plats_populaires || [];
      const hasOldPlat = plats_populaires.some((p: string) => p.toLowerCase().includes(platQueryLower));
      if (hasOldPlat) {
         finalScore += 30;
      } else {
         finalScore -= 80; // Si l'utilisateur cherche un plat et que le resto ne l'a pas, c'est éliminatoire
      }
    }
  }
  
  finalScore += platDispoScore;

  // 11. FILTRE OUVERT MAINTENANT
  if (filterOverrides?.ouvertMaintenant === true) {
    // Si l'utilisateur veut absolument un resto ouvert, on pénalise s'il est fermé.
    // L'implémentation basique regarde juste s'il y a des horaires. 
    // TODO: Parer les heures exactes. Pour la phase 1, on donne un léger malus si horaires manquants
    if (!r_any.horaires) {
       finalScore -= 10;
    }
  }

  const dataConfidence = assessDataConfidence(restaurant);
  finalScore *= 0.65 + (dataConfidence.score / 100) * 0.35;

  return {
    score: Math.min(100, Math.max(0, Math.round(finalScore))),
    breakdown: {
      cuisine: Math.round(Math.min(100, (categoryScore / 30) * 100)),
      budget: Math.round(Math.min(100, (priceScore / 20) * 100)),
      distance: Math.round(Math.min(100, (locationScore / 20) * 100)),
      avis: Math.round(Math.min(100, (qualityScore / 30) * 100)),
      ambiance: Math.round(Math.min(100, ((categoryScore + qualityScore) / 60) * 100)),
      donnees: dataConfidence.score,
      champsManquants: dataConfidence.missing,
    }
  };
}

// État en mémoire persistant par session
let searchHistory: Array<{ query: string; timestamp: string }> = [];
type ChatContext = {
  plat: string | null;
  city: string;
  commune: string | null;
  min_price: number | null;
  max_price: number | null;
  occasion: string | null;
  ouvertMaintenant: boolean;
  requiredFeatures: string[];
  updatedAt: number;
};
const chatContexts = new Map<string, ChatContext>();
const CHAT_CONTEXT_TTL_MS = 30 * 60_000;

// ==========================================
// ENDPOINTS DE L'API
// ==========================================

// Liste de tous les restaurants
app.get("/api/restaurants", (req, res) => {
  const requestedLimit = Number(req.query.limit || 300);
  const limit = Math.min(1000, Math.max(1, Number.isFinite(requestedLimit) ? requestedLimit : 300));
  res.json(RESTAURANTS.slice(0, limit).map(withCurrentOpeningStatus));
});

type RateBucket = { count: number; resetAt: number };
const rateBuckets = new Map<string, RateBucket>();
function rateLimit(scope: string, maxRequests: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const now = Date.now();
    const key = `${scope}:${req.ip || req.socket.remoteAddress || "unknown"}`;
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    bucket.count++;
    if (bucket.count > maxRequests) {
      res.setHeader("Retry-After", Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)));
      return res.status(429).json({ error: "Trop de requêtes. Réessayez dans quelques instants." });
    }
    next();
  };
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const configured = process.env.ADMIN_API_KEY?.trim();
  if (!configured) return res.status(503).json({ error: "La gestion est désactivée : ADMIN_API_KEY n’est pas configurée." });
  const provided = String(req.header("x-admin-key") || "");
  const left = Buffer.from(configured);
  const right = Buffer.from(provided);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return res.status(401).json({ error: "Clé de gestion invalide." });
  next();
}

app.get("/api/data-status", (_req, res) => {
  res.json({
    backend: dataBackend,
    restaurantCount: RESTAURANTS.length,
    containsDemoData: dataBackend === "legacy-json-demo",
    attribution: dataBackend === "postgresql" ? "© OpenStreetMap contributors" : null,
  });
});

app.get("/api/health", async (_req, res) => {
  const db = getPool();
  if (!db || dataBackend !== "postgresql") {
    return res.status(503).json({ status: "degraded", database: "unavailable", backend: dataBackend });
  }
  try {
    await db.query("SELECT 1");
    res.json({ status: "ok", database: "postgresql", restaurantCount: RESTAURANTS.length });
  } catch {
    res.status(503).json({ status: "degraded", database: "unavailable", backend: dataBackend });
  }
});

// Favoris
app.get("/api/favorites", async (req, res) => {
  const db = getPool();
  const sessionId = String(req.query.sessionId || "").trim().slice(0, 150);
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  if (!sessionId) return res.status(400).json({ error: "Session anonyme requise" });
  const result = await db.query(
    `SELECT public_id FROM (
       SELECT DISTINCT ON (ui.restaurant_id) r.public_id, ui.event_type
       FROM user_interactions ui JOIN restaurants r ON r.id=ui.restaurant_id
       WHERE ui.anonymous_session_id=$1 AND ui.event_type IN ('favorite','unfavorite')
       ORDER BY ui.restaurant_id, ui.created_at DESC, ui.id DESC
     ) latest WHERE event_type='favorite'`, [sessionId],
  );
  const ids = new Set(result.rows.map(row => row.public_id));
  res.json(RESTAURANTS.filter(restaurant => ids.has(restaurant.id)));
});

app.post("/api/favorites", async (req, res) => {
  const { id, sessionId } = req.body;
  if (!id || !RESTAURANTS.some(r => r.id === id)) {
    return res.status(400).json({ error: "Restaurant invalide" });
  }
  if (!String(sessionId || "").trim()) return res.status(400).json({ error: "Session anonyme requise" });
  await recordInteraction({ sessionId: String(sessionId).slice(0, 150), restaurantId: id, eventType: "favorite" });
  res.json({ success: true });
});

app.delete("/api/favorites/:id", async (req, res) => {
  const { id } = req.params;
  const sessionId = String(req.query.sessionId || "").trim().slice(0, 150);
  if (!sessionId) return res.status(400).json({ error: "Session anonyme requise" });
  if (!RESTAURANTS.some(restaurant => restaurant.id === id)) return res.status(404).json({ error: "Restaurant introuvable" });
  await recordInteraction({ sessionId, restaurantId: id, eventType: "unfavorite" });
  res.json({ success: true });
});

// Feedback Loop (👍/👎)
app.post("/api/feedback", async (req, res) => {
  const { restaurantId, isPositive, sessionId, searchEventId } = req.body;
  if (!restaurantId || !String(sessionId || "").trim()) {
    return res.status(400).json({ error: "restaurantId et sessionId requis" });
  }
  const sessionKey = String(sessionId).slice(0, 150);
  const feedbacks = (userFeedbacksBySession.get(sessionKey) || []).filter(fb => fb.restaurantId !== restaurantId);
  feedbacks.push({ restaurantId, isPositive });
  userFeedbacksBySession.set(sessionKey, feedbacks);
  await recordInteraction({ sessionId, restaurantId, searchEventId, eventType: isPositive ? "positive" : "negative" });
  res.json({ success: true, message: "Feedback enregistré" });
});

// Traduction dynamique avec Gemini
app.post("/api/translate", async (req, res) => {
  const { text, target_lang } = req.body;
  if (!text || !target_lang) {
    return res.status(400).json({ error: "Texte et langue cible requis" });
  }
  if (target_lang === "fr") {
    return res.json({ translated_text: text });
  }
  
  const gemini = getGemini();
  if (gemini) {
    try {
      const prompt = `Translate the following culinary text to the target language code: ${target_lang}. Translate only the text itself, maintain the same tone, and do not explain or add markdown. Text to translate: "${text}"`;
      const response = await gemini.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt
      });
      return res.json({ translated_text: response.text ? response.text.trim() : text });
    } catch (e) {
      console.error("Translation with Gemini failed:", e);
    }
  }
  res.json({ translated_text: text });
});

// Assistant conversationnel Chatbot
app.post("/api/chat", rateLimit("chat", 30, 60_000), async (req, res) => {
  const { message, userProfile, lat, lon, sessionId, replaceContext = false } = req.body;
  let city: string = req.body.city || "Toutes";
  if (!message) {
    return res.status(400).json({ error: "Message requis" });
  }
  const normalizedMessage = normalizeSearchText(String(message));
  const chatSessionKey = String(sessionId || "").trim().slice(0, 128);
  if (replaceContext === true && chatSessionKey) chatContexts.delete(chatSessionKey);
  if (/^(nouvelle recherche|recommence|recommencer|efface les criteres|reinitialise|reset)$/.test(normalizedMessage)) {
    if (chatSessionKey) chatContexts.delete(chatSessionKey);
    return res.json({
      reply: "C’est fait, j’ai effacé les critères précédents. Quel plat, quelle commune ou quel budget recherchez-vous ?",
      results: [],
      parsed_filters: {},
    });
  }
  if (/^(bonjour|bonsoir|salut|hello|coucou|hey)[ !?.]*$/.test(normalizedMessage)) {
    return res.json({
      reply: "Bonjour ! Dites-moi par exemple le plat recherché, la commune, votre budget ou un besoin comme « ouvert maintenant » ou « avec parking ».",
      results: [],
      parsed_filters: {},
    });
  }
  
  const gemini = getGemini();
  let query_val = message;
  let cuisine: string | null = null;
  let min_price: number | null = null;
  let max_price: number | null = null;
  let occasion: string | null = null;
  let max_distance = 15;
  let commune: string | null = null;
  let plat: string | null = null;
  let ouvertMaintenant: boolean = false;
  let requiredFeatures: string[] = [];
  
  if (gemini && process.env.USE_GEMINI_INTENT_PARSER === "true") {
    const prompt = `
      Tu es le parseur d'intention culinaire pour O'gust en Côte d'Ivoire.
      L'application est centrée sur la RECHERCHE PAR PLAT (ex: Poulet flambé, Garba).
      Analyse le message de l'utilisateur recherchant un restaurant ou un plat et extrait les filtres sémantiques suivants au format JSON.
      
      MESSAGE DE L'UTILISATEUR :
      "${message}"
      
      Renvoie uniquement un objet JSON valide avec les clés :
      - "plat" (String ou null, le plat spécifique recherché. Ex: "poulet flambé", "poisson braisé", "garba", "choukouya")
      - "query" (String pour la recherche générale ou l'ambiance, mots-clés qui ne sont pas des plats, ex: "ambiance calme", "terrasse")
      - "cuisine" (String ou null, ex: "Ivoirien", "Italien", "Japonais", "Africain", "Grillades", "Poissons")
      - "city" (String ou null, la ville demandée. Ex: "Abidjan", "San Pedro", "Yamoussoukro", "Assinie". Null si non mentionné.)
      - "commune" (String ou null, la commune ou quartier demandé. Ex: "Treichville", "Cocody", "Zone 4", "Plateau", "Marcory". Null si non mentionné.)
      - "min_price" (Integer ou null en F CFA, ex: 10000)
      - "max_price" (Integer ou null en F CFA, ex: 30000)
      - "ouvertMaintenant" (Boolean, true si l'utilisateur précise "ouvert maintenant", "ce soir", "actuellement")
      - "occasion" (String ou null parmi "❤️ Dîner romantique", "👪 En famille", "👥 Entre amis", "💼 Déjeuner professionnel", "🎂 Anniversaire", "☕ Café", "🍹 Sortie", "✨ Gastronomique")
      - "max_distance" (Float ou null en km)
      
      IMPORTANT: Extrais la commune/quartier MÊME si l'utilisateur écrit en langage courant (ex: "treich" = "Treichville", "zone 4" = "Zone 4", "plateau" = "Plateau", "cocody" = "Cocody").
      IMPORTANT: "garba" ou "poulet flambé" va dans "plat". 
      Réponds uniquement avec le JSON, pas d'explication.
    `;
    try {
      const response = await gemini.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt
      });
      const text = response.text ? response.text.trim() : "{}";
      const cleanJsonStr = text.replace(/^```json\s*/, "").replace(/```$/, "").trim();
      const extracted = JSON.parse(cleanJsonStr);
      
      plat = extracted.plat || null;
      ouvertMaintenant = extracted.ouvertMaintenant === true;
      query_val = extracted.query || message;
      cuisine = extracted.cuisine || null;
      commune = extracted.commune || null;
      if (extracted.city && extracted.city !== city) {
        city = extracted.city;
      }
      min_price = extracted.min_price || null;
      max_price = extracted.max_price || null;
      occasion = extracted.occasion || null;
      if (extracted.max_distance) {
        max_distance = parseFloat(extracted.max_distance);
      }
    } catch (e) {
      console.error("Gemini chatbot intent parsing failed:", e);
    }
  } else {
    // Regex fallback
    const msg_lower = message.toLowerCase();
    if (/anniversaire|fête/.test(msg_lower)) occasion = "🎂 Anniversaire";
    else if (/romantique|couple|amoureux/.test(msg_lower)) occasion = "❤️ Dîner romantique";
    else if (/famille|enfants/.test(msg_lower)) occasion = "👪 En famille";
    else if (/amis|potes/.test(msg_lower)) occasion = "👥 Entre amis";
    else if (/boulot|pro|collègue|professionnel/.test(msg_lower)) occasion = "💼 Déjeuner professionnel";
    else if (/café|brunch/.test(msg_lower)) occasion = "☕ Café";
    else if (/gastronomique|chic|luxe/.test(msg_lower)) occasion = "✨ Gastronomique";
    
    if (/italien|pâtes|pizza/.test(msg_lower)) cuisine = "Italien";
    else if (/japonais|sushi|ramen/.test(msg_lower)) cuisine = "Japonais";
    else if (/africain|yassa|mafé/.test(msg_lower)) cuisine = "Africain";
    else if (/burger/.test(msg_lower)) cuisine = "Burger";
    else if (/garba|thon|attiéké/.test(msg_lower)) cuisine = "Garba";
    else if (/grillades|braisé|viande/.test(msg_lower)) cuisine = "Grillades";
    else if (/poisson|mer|fruits de mer/.test(msg_lower)) cuisine = "Poissons";

    const requestedDishes = [
      "homard thermidor", "homard", "langouste", "crabe", "crevettes",
      "demi poulet braise", "demi-poulet braise", "poulet flambe", "poulet braise", "poulet", "poisson braise", "poisson grille", "poisson frais", "poisson",
      "poulet flambé", "poulet braisé", "poisson braisé", "poisson grillé",
      "foutou banane", "foutou igname", "sauce graine", "sauce claire",
      "garba", "alloco", "placali", "kedjenou", "choukouya", "pizza", "burger", "chawarma"
    ];
    plat = requestedDishes.find(dish => normalizedMessage.includes(normalizeSearchText(dish))) || null;
    
    // Extract commune from message
    if (/treichville|treich/.test(msg_lower)) commune = "Treichville";
    else if (/cocody|deux plateaux|riviera|angré/.test(msg_lower)) commune = "Cocody";
    else if (/zone 4|marcory/.test(msg_lower)) commune = "Marcory";
    else if (/plateau/.test(msg_lower)) commune = "Plateau";
    else if (/yopougon|yopou/.test(msg_lower)) commune = "Yopougon";
    else if (/adjamé/.test(msg_lower)) commune = "Adjamé";
    
    // Extract city
    if (/san pedro|san-pedro/.test(msg_lower)) city = "San Pedro";
    else if (/yamoussoukro|yakro/.test(msg_lower)) city = "Yamoussoukro";
    else if (/assinie/.test(msg_lower)) city = "Assinie";
    else if (/abidjan/.test(msg_lower)) city = "Abidjan";
    
    // Extraction numérique de prix
    const numbers = msg_lower.match(/\d+/g)?.map(Number) || [];
    if (numbers.length >= 2) {
      min_price = Math.min(numbers[0], numbers[1]);
      max_price = Math.max(numbers[0], numbers[1]);
    } else if (numbers.length === 1) {
      if (/moins|sous|max|maximum|jusqu'à/.test(msg_lower)) {
        max_price = numbers[0];
      } else if (/plus|supérieur|min|minimum|au moins/.test(msg_lower)) {
        min_price = numbers[0];
      } else {
        max_price = numbers[0] * 1.2;
        min_price = numbers[0] * 0.8;
      }
    }
  }

  const localIntent = fallbackNlpParse(String(message));
  plat = plat || localIntent.plat;
  commune = commune || localIntent.neighborhood;
  if ((!city || city === "Toutes") && localIntent.city !== "Toutes") city = localIntent.city;
  min_price = min_price ?? localIntent.min_price;
  max_price = max_price ?? localIntent.max_price;
  ouvertMaintenant = ouvertMaintenant || localIntent.ouvertMaintenant;
  requiredFeatures = [
    /\bwi-?fi\b/.test(normalizedMessage) ? "wifi" : "",
    /parking|stationnement/.test(normalizedMessage) ? "parking" : "",
    /terrasse/.test(normalizedMessage) ? "terrasse" : "",
    /climatisation|climatise/.test(normalizedMessage) ? "climatisation" : "",
    /livraison|livrer/.test(normalizedMessage) ? "livraison" : "",
  ].filter(Boolean);

  const previousContext = chatSessionKey ? chatContexts.get(chatSessionKey) : undefined;
  if (previousContext && Date.now() - previousContext.updatedAt <= CHAT_CONTEXT_TTL_MS) {
    plat = plat || previousContext.plat;
    if (!city || city === "Toutes") city = previousContext.city;
    commune = commune || previousContext.commune;
    min_price = min_price ?? previousContext.min_price;
    max_price = max_price ?? previousContext.max_price;
    occasion = occasion || previousContext.occasion;
    ouvertMaintenant = ouvertMaintenant || previousContext.ouvertMaintenant;
    requiredFeatures = [...new Set([...previousContext.requiredFeatures, ...requiredFeatures])];
  }
  if (chatSessionKey) {
    chatContexts.set(chatSessionKey, {
      plat, city, commune, min_price, max_price, occasion, ouvertMaintenant,
      requiredFeatures, updatedAt: Date.now(),
    });
  }
  
  const activeProfile = userProfile || {
    preferences: [],
    budget: "",
    city: city || "Toutes",
    maxDistance: max_distance,
    minRating: 0
  };
  
  // Important: override city on profile if NLP extracted one
  if (city && city !== "Toutes") {
    activeProfile.city = city;
  }
  
  let chatResults = [...RESTAURANTS];
  // Only filter by city if explicitly mentioned, otherwise search all
  if (activeProfile.city && activeProfile.city !== "Toutes") {
    const cityLower = activeProfile.city.toLowerCase();
    chatResults = chatResults.filter(r => r.city.toLowerCase() === cityLower);
  }
  const cityCandidates = [...chatResults];

  if (commune) {
    const area = normalizeSearchText(commune);
    chatResults = chatResults.filter(r => normalizeSearchText([r.commune, r.quartier, r.address].filter(Boolean).join(" ")).includes(area));
  }
  if (ouvertMaintenant) chatResults = chatResults.map(withCurrentOpeningStatus).filter((r: any) => r.open_now === true);
  if (min_price != null || max_price != null) {
    chatResults = chatResults.filter(r => {
      const price = Number(r.avg_price);
      return Number.isFinite(price) && price > 0 && (min_price == null || price >= min_price) && (max_price == null || price <= max_price);
    });
  }
  for (const feature of requiredFeatures) chatResults = chatResults.filter(r => (r as any)[feature] === true);
  chatResults = chatResults.filter(r => !/^(restaurant|maquis|cafe|café)$/i.test(r.name.trim()));
  if (occasion) {
    const occasionPattern = occasion.includes("Anniversaire") ? /anniversaire|evenement|event|fete|reception/
      : occasion.includes("famille") ? /famille|familial|enfant/
      : occasion.includes("romantique") ? /romantique|couple|intime/
      : occasion.includes("professionnel") ? /affaires|business|calme|professionnel/
      : occasion.includes("Gastronomique") ? /gastronom|chic|luxe/
      : null;
    if (occasionPattern) chatResults = chatResults.filter(r => occasionPattern.test(normalizeSearchText([r.name, r.description, ...r.categories].filter(Boolean).join(" "))));
  }

  // Un plat n'est recommandé que si un menu sourcé atteste qu'il est servi.
  if (plat) {
    chatResults = chatResults.filter(restaurant => Boolean(findMatchingDish(restaurant, plat)));
  }
  
  const scored = chatResults.map(r => {
    const { score, breakdown } = calculateAffinityScore(r, activeProfile, {
      plat: plat,
      query: query_val,
      commune: commune,
      categories: cuisine ? [cuisine] : [],
      min_price,
      max_price,
      occasion,
      ouvertMaintenant,
      sessionId
    });
    
    const userCoords = (activeProfile.latitude && activeProfile.longitude)
      ? { latitude: activeProfile.latitude, longitude: activeProfile.longitude }
      : getCityCoordinates(activeProfile.city || r.city);
    const dist = haversineDistance(
      userCoords.latitude,
      userCoords.longitude,
      r.latitude,
      r.longitude
    );
    
    return {
      ...r,
      match_score: score,
      breakdown,
      distance_km: parseFloat(dist.toFixed(1))
    };
  });
  
  scored.sort((a, b) => b.match_score - a.match_score);
  const seenNames = new Set<string>();
  const uniqueScored = scored.filter(restaurant => {
    const key = normalizeSearchText(restaurant.name);
    if (seenNames.has(key)) return false;
    seenNames.add(key);
    return true;
  });
  const topRecs = diversifyTopK(uniqueScored, 5);
  const alternativeRecs = plat && topRecs.length === 0
    ? cityCandidates
        .filter(r => {
          const haystack = normalizeSearchText([r.name, ...(r.categories || [])].join(" "));
          const dishWords = normalizeSearchText(plat!).split(" ").filter(word => word.length > 2);
          return dishWords.some(word => haystack.includes(word));
        })
        .filter(r => !/^(restaurant|maquis|cafe|café)$/i.test(r.name.trim()))
        .filter((r, index, rows) => rows.findIndex(other => normalizeSearchText(other.name) === normalizeSearchText(r.name)) === index)
        .slice(0, 5)
        .map(r => ({ ...r, match_score: 0, alternative_reason: "Spécialité suggérée par le nom ou la catégorie, sans menu ni commune confirmés." }))
    : [];
  
  searchHistory.unshift({
    query: message,
    timestamp: "À l'instant"
  });
  if (searchHistory.length > 8) searchHistory.pop();
  
  let reply = "";
  const understoodCriteria = [
    plat ? `plat : ${plat}` : "",
    city && city !== "Toutes" ? `ville : ${city}` : "",
    commune ? `commune : ${commune}` : "",
    max_price != null ? `budget maximum : ${Number(max_price).toLocaleString("fr-FR")} FCFA` : "",
    ouvertMaintenant ? "ouvert maintenant" : "",
    ...requiredFeatures,
    occasion || "",
  ].filter(Boolean);
  if (process.env.ENABLE_GENERATIVE_CHAT_REPLIES !== "true") {
    reply = understoodCriteria.length
      ? `J’ai compris votre demande (${understoodCriteria.join(" · ")}). J’applique ces critères à la liste principale, où vous pouvez les vérifier et les modifier.`
      : "J’ai compris votre demande. Les résultats sont affichés dans la liste principale et peuvent être affinés avec les filtres.";
  } else if (topRecs.length === 0) {
    reply = plat
      ? `Aucun menu sourcé ne confirme actuellement « ${plat} » avec vos autres critères. Cela ne signifie pas que le plat est absent partout : l'information n'est simplement pas encore vérifiée dans O’gust.`
      : "Je n’ai trouvé aucun établissement dont les données vérifiées satisfont tous ces critères. Essayez de retirer un filtre ou d’indiquer une autre commune.";
  } else {
    const names = topRecs.map(r => r.name).join(", ");
    if (gemini && process.env.ENABLE_GENERATIVE_CHAT_REPLIES === "true") {
      try {
        const promptReply = `
          Tu es l'assistant de conciergerie de luxe O'gust.
          L'utilisateur a écrit : "${message}"
          Voici la liste détaillée des restaurants correspondants trouvés :
          ${JSON.stringify(topRecs.map(r => ({
            name: r.name,
            categories: r.categories,
            specialties: r.specialties ? r.specialties.map(s => `${s.name} (${s.price} F CFA) : ${s.description}`) : [],
            reviews: r.reviews.slice(0, 2)
          })))}
          
          Rédige une réponse chaleureuse, concise et très professionnelle.
          Présente ces établissements et met en valeur leurs spécialités ou signatures culinaires en lien avec la recherche.
          Structure ta réponse de manière claire avec des puces.
        `;
        const resContent = await gemini.models.generateContent({
          model: "gemini-1.5-flash",
          contents: promptReply
        });
        reply = resContent.text ? resContent.text.trim() : `Voici nos meilleures suggestions O'gust : ${names}.`;
      } catch (e) {
        reply = `Voici nos suggestions O'gust : ${names}. Ils correspondent à vos critères sémantiques.`;
      }
    } else {
      reply = `J’ai trouvé ${topRecs.length} adresse${topRecs.length > 1 ? "s" : ""} correspondant aux informations vérifiées disponibles :\n\n` +
        topRecs.map(r => {
          const place = [r.quartier, r.commune, r.city].filter(Boolean).join(", ");
          const rating = r.review_count > 0 ? ` · ${r.stars}/5 sur ${r.review_count} avis` : " · aucun avis vérifié";
          const opening = (r as any).open_now === true ? " · ouvert selon les horaires publiés" : "";
          return `• ${r.name} — ${place || "localisation non renseignée"}${rating}${opening}`;
        }).join("\n") + "\n\nOuvrez une fiche pour consulter la source et les coordonnées disponibles.";
    }
  }
  
  // Ground the public answer in exactly the same records returned to the UI.
  if (understoodCriteria.length === 0) {
    reply = "Pour vous conseiller correctement, indiquez-moi au moins un plat, une commune, un budget ou un besoin comme « ouvert maintenant », « terrasse » ou « parking ».";
  } else if (topRecs.length === 0) {
    reply = plat
      ? `Je n’ai trouvé aucun menu sourcé confirmant « ${plat} » avec tous vos critères (${understoodCriteria.join(" · ")}).${alternativeRecs.length > 0 ? ` Je vous affiche ${alternativeRecs.length} alternative${alternativeRecs.length > 1 ? "s" : ""} repérée${alternativeRecs.length > 1 ? "s" : ""} par le nom ou la catégorie, mais leur menu, leur prix et leur commune restent à confirmer.` : " Cela ne prouve pas que le plat est absent : O’gust ne possède simplement pas encore de carte vérifiée correspondante."}`
      : `Je n’ai trouvé aucun établissement dont les données vérifiées satisfont simultanément : ${understoodCriteria.join(" · ")}. Essayez de retirer un critère, car je préfère ne pas inventer de résultat.`;
  } else {
    reply = `J’ai trouvé ${topRecs.length} adresse${topRecs.length > 1 ? "s" : ""} à partir des données sourcées disponibles :\n\n` +
      topRecs.map((r, index) => {
        const place = [r.quartier, r.commune, r.city].filter(Boolean).join(", ") || "localisation non renseignée";
        const dish = plat ? findMatchingDish(r, plat) : null;
        const dishEvidence = dish
          ? `Menu : ${dish.nom}${dish.prixActuel != null ? ` — ${Number(dish.prixActuel).toLocaleString("fr-FR")} FCFA` : " — prix non renseigné"} · disponibilité ${String(dish.disponibilite || "A_CONFIRMER").toLowerCase().replaceAll("_", " ")}`
          : r.avg_price ? `Budget indicatif : ${Number(r.avg_price).toLocaleString("fr-FR")} FCFA` : "Prix non vérifié";
        const source = r.sources?.[0]?.name ? `Source : ${r.sources[0].name}` : "Source détaillée dans la fiche";
        const opening = (r as any).open_now === true ? " · ouvert selon les horaires publiés" : "";
        return `${index + 1}. ${r.name} — ${place}${opening}\n   ${dishEvidence}\n   Pourquoi : correspond aux critères ${understoodCriteria.join(", ")}. ${source}.`;
      }).join("\n\n") + "\n\nLes disponibilités marquées « à confirmer » doivent être vérifiées auprès du restaurant avant le déplacement.";
  }

  res.json({
    reply,
    results: topRecs,
    alternatives: alternativeRecs,
    parsed_filters: {
      query: query_val,
      plat,
      cuisine,
      city,
      commune,
      min_price,
      max_price,
      occasion,
      ouvertMaintenant,
      requiredFeatures
    }
  });
});

// Analyse de sentiment Yelp
app.get("/api/sentiment/:id", (req, res) => {
  const { id } = req.params;
  const restaurant = RESTAURANTS.find(r => r.id === id);
  if (!restaurant) {
    return res.status(404).json({ error: "Restaurant introuvable" });
  }

  if (!restaurant.reviews || restaurant.reviews.length === 0) {
    return res.json({ available: false, positif_pct: 0, neutre_pct: 0, negatif_pct: 0 });
  }
  /*
  // Keep the public answer grounded in the same records returned to the UI.
  // Generative prose must never add restaurants, prices, reviews or availability.
  if (understoodCriteria.length === 0) {
    reply = "Pour vous conseiller correctement, indiquez-moi au moins un plat, une commune, un budget ou un besoin comme « ouvert maintenant », « terrasse » ou « parking ».";
  } else if (topRecs.length === 0) {
    reply = plat
      ? `Je n’ai trouvé aucun menu sourcé confirmant « ${plat} » avec tous vos critères (${understoodCriteria.join(" · ")}). Cela ne prouve pas que le plat est absent : O’gust ne possède simplement pas encore de carte vérifiée correspondante. Essayez de retirer la commune, le budget ou le filtre d’ouverture.`
      : `Je n’ai trouvé aucun établissement dont les données vérifiées satisfont simultanément : ${understoodCriteria.join(" · ")}. Essayez de retirer un critère, car je préfère ne pas inventer de résultat.`;
  } else {
    reply = `J’ai trouvé ${topRecs.length} adresse${topRecs.length > 1 ? "s" : ""} à partir des données sourcées disponibles :\n\n` +
      topRecs.map((r, index) => {
        const place = [r.quartier, r.commune, r.city].filter(Boolean).join(", ") || "localisation non renseignée";
        const dish = plat ? findMatchingDish(r, plat) : null;
        const dishEvidence = dish
          ? `Menu : ${dish.nom}${dish.prixActuel != null ? ` — ${Number(dish.prixActuel).toLocaleString("fr-FR")} FCFA` : " — prix non renseigné"} · disponibilité ${String(dish.disponibilite || "A_CONFIRMER").toLowerCase().replaceAll("_", " ")}`
          : r.avg_price ? `Budget indicatif : ${Number(r.avg_price).toLocaleString("fr-FR")} FCFA` : "Prix non vérifié";
        const source = r.sources?.[0]?.name ? `Source : ${r.sources[0].name}` : "Source détaillée dans la fiche";
        const opening = (r as any).open_now === true ? " · ouvert selon les horaires publiés" : "";
        return `${index + 1}. ${r.name} — ${place}${opening}\n   ${dishEvidence}\n   Pourquoi : correspond aux critères ${understoodCriteria.join(", ")}. ${source}.`;
      }).join("\n\n") + "\n\nLes disponibilités marquées « à confirmer » doivent être vérifiées auprès du restaurant avant le déplacement.";
  }

  */
  res.json({
    available: false,
    positif_pct: 0,
    neutre_pct: 0,
    negatif_pct: 0,
    reason: "Analyse non publiée : aucun modèle de sentiment validé n'est configuré."
  });
});


// Obtenir des recommandations triées dynamiquement
app.post("/api/recommendations", (req, res) => {
  const { userProfile, sessionId } = req.body;
  if (!userProfile) {
    return res.status(400).json({ error: "userProfile requis" });
  }

  // Filtrer par note minimale configurée dans le profil
  const minRating = Number(userProfile.minRating || 0);
  let filtered = RESTAURANTS.filter(r => r.review_count === 0 || r.stars >= minRating);

  // Filtrer également par ville préférée si spécifié
  if (userProfile.city && userProfile.city !== "Toutes") {
    filtered = filtered.filter(r => r.city.toLowerCase() === userProfile.city.toLowerCase());
  }

  const scored = filtered.map(r => {
    const { score, breakdown } = calculateAffinityScore(r, userProfile, { sessionId });
      const userCoords = (userProfile.latitude && userProfile.longitude)
        ? { latitude: userProfile.latitude, longitude: userProfile.longitude }
        : getCityCoordinates(userProfile.city || r.city);
    const dist = haversineDistance(
      userCoords.latitude,
      userCoords.longitude,
      r.latitude,
      r.longitude
    );
    return {
      ...r,
      match_score: score,
      breakdown,
      distance_km: parseFloat(dist.toFixed(1))
    };
  });

  // Trier par score décroissant
  scored.sort((a, b) => b.match_score - a.match_score);

  res.json(diversifyTopK(scored, 24));
});

// API de parsing en langage naturel (NLP) via Gemini
// Fonction de secours locale pour le parsing NLP en l'absence de clé Gemini
function fallbackNlpParse(text: string): any {
  const textLower = normalizeSearchText(text);
  let city = "Toutes";
  if (textLower.includes("assinie")) city = "Assinie";
  else if (textLower.includes("yamoussoukro") || textLower.includes("yakro")) city = "Yamoussoukro";
  else if (textLower.includes("san pedro")) city = "San Pedro";
  else if (textLower.includes("abidjan")) city = "Abidjan";

  let neighborhood: string | null = null;
  if (textLower.includes("cocody")) neighborhood = "Cocody";
  else if (textLower.includes("plateau")) neighborhood = "Plateau";
  else if (textLower.includes("marcory")) neighborhood = "Marcory";
  else if (textLower.includes("treichville")) neighborhood = "Treichville";
  else if (textLower.includes("zone 4")) neighborhood = "Zone 4";
  else if (textLower.includes("koumassi")) neighborhood = "Koumassi";
  else if (textLower.includes("yopougon") || textLower.includes("yopou")) neighborhood = "Yopougon";
  else if (textLower.includes("abobo")) neighborhood = "Abobo";
  else if (textLower.includes("adjame")) neighborhood = "Adjamé";
  else if (textLower.includes("bingerville")) neighborhood = "Bingerville";
  else if (textLower.includes("port-bouet") || textLower.includes("port bouet")) neighborhood = "Port-Bouët";

  let min_price: number | null = null;
  let max_price: number | null = null;
  
  const compactNumbers = textLower.replace(/(\d)\s+(?=\d)/g, "$1");
  const numbers = compactNumbers.match(/\d+/g)?.map(Number) || [];
  if (numbers.length >= 2) {
    min_price = Math.min(numbers[0], numbers[1]);
    max_price = Math.max(numbers[0], numbers[1]);
    if (min_price < 1000) min_price *= 1000;
    if (max_price < 1000) max_price *= 1000;
  } else if (numbers.length === 1) {
    let price = numbers[0];
    if (price < 1000) price *= 1000;
    if (textLower.includes("moins") || textLower.includes("maximum") || textLower.includes("max") || textLower.includes("budget")) {
      max_price = price;
    } else {
      min_price = price;
    }
  }

  let occasion = "Aucune";
  if (/romantique|couple|amoureux/.test(textLower)) occasion = "Romantique";
  else if (/famille|enfants/.test(textLower)) occasion = "Famille";
  else if (/amis|potes/.test(textLower)) occasion = "Amis";
  else if (/boulot|pro|collegue|professionnel/.test(textLower)) occasion = "Professionnel";
  else if (/anniversaire|fete/.test(textLower)) occasion = "Anniversaire";
  else if (/cafe|brunch/.test(textLower)) occasion = "Café";
  else if (/gastronomique|chic|luxe/.test(textLower)) occasion = "Gastronomique";

  const categories: string[] = [];
  if (/italien|pates|pizza/.test(textLower)) categories.push("Italien");
  if (/japonais|sushi|ramen/.test(textLower)) categories.push("Japonais");
  if (/africain|yassa|mafe|local|garba|foutou|sauce/.test(textLower)) {
    categories.push("Local");
    categories.push("Africain");
  }
  if (/burger/.test(textLower)) categories.push("Burger Premium");
  if (/poisson|mer|crabe|crevette|langouste/.test(textLower)) categories.push("Poissons");

  const knownDishes = [
    "poulet flambe", "poulet braise", "poulet grille", "poisson braise", "poisson grille",
    "attieke-poisson", "foutou banane", "foutou igname", "sauce graine", "sauce claire",
    "soupe de cabri", "riz sauce", "riz gras", "pain brochette", "garba", "alloco",
    "placali", "kedjenou", "choukouya", "grillades", "brochettes", "pizza", "burger", "chawarma",
    "homard thermidor", "homard", "langouste", "crabe", "crevettes",
  ];
  const plat = knownDishes.find(dish => textLower.includes(dish)) || null;
  let query: string | null = null;
  if (/calme|parking|terrasse|familial|romantique/.test(textLower)) {
    query = [textLower.includes("calme") ? "calme" : "", textLower.includes("parking") ? "parking" : ""].filter(Boolean).join(" ") || null;
  }
  const ouvertMaintenant = /ouvert maintenant|actuellement|ce soir|maintenant/.test(textLower);
  const requiredFeatures = [
    /\bwi-?fi\b/.test(textLower) ? "wifi" : "",
    /parking|stationnement/.test(textLower) ? "parking" : "",
    /climatisation|climatise/.test(textLower) ? "climatisation" : "",
    /terrasse/.test(textLower) ? "terrasse" : "",
    /livraison|livrer/.test(textLower) ? "livraison" : "",
    /a emporter|emporter|takeaway/.test(textLower) ? "vente_a_emporter" : "",
    /reservation|reserver/.test(textLower) ? "reservation" : "",
  ].filter(Boolean);

  return {
    query,
    city,
    neighborhood,
    min_price,
    max_price,
    min_rating: null,
    occasion,
    categories,
    plat,
    ouvertMaintenant,
    requiredFeatures,
  };
}

function validateNlpResult(candidate: any, originalText: string): any {
  const fallback = fallbackNlpParse(originalText);
  const allowedCities = new Set(["Toutes", "Abidjan", "Yamoussoukro", "San Pedro", "Assinie"]);
  const numberOrNull = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
  return {
    query: typeof candidate?.query === "string" ? candidate.query.slice(0, 200) : fallback.query,
    city: allowedCities.has(candidate?.city) ? candidate.city : fallback.city,
    neighborhood: typeof candidate?.neighborhood === "string" ? candidate.neighborhood.slice(0, 100) : fallback.neighborhood,
    min_price: numberOrNull(candidate?.min_price) ?? fallback.min_price,
    max_price: numberOrNull(candidate?.max_price) ?? fallback.max_price,
    min_rating: typeof candidate?.min_rating === "number" && candidate.min_rating >= 0 && candidate.min_rating <= 5 ? candidate.min_rating : null,
    occasion: typeof candidate?.occasion === "string" ? candidate.occasion.slice(0, 50) : fallback.occasion,
    categories: Array.isArray(candidate?.categories) ? candidate.categories.filter((value: unknown) => typeof value === "string").slice(0, 10) : fallback.categories,
    plat: typeof candidate?.plat === "string" && candidate.plat.trim() ? normalizeSearchText(candidate.plat).slice(0, 100) : fallback.plat,
    ouvertMaintenant: candidate?.ouvertMaintenant === true || fallback.ouvertMaintenant === true,
    requiredFeatures: Array.isArray(candidate?.requiredFeatures)
      ? candidate.requiredFeatures.filter((value: unknown) => typeof value === "string").slice(0, 10)
      : fallback.requiredFeatures,
  };
}
function generateFallbackItinerary(city: string, duration: number, budget: number | null, language: string): string {
  const isEn = language === "en";
  const isEs = language === "es";
  
  let text = "";
  if (isEn) {
    text += `**O'gust Club Premium Travel Guide - Destination: ${city}**\n`;
    text += `*Your day-by-day customized itinerary for ${duration} days. (Offline Fallback Mode)*\n\n`;
  } else if (isEs) {
    text += `**Guía de viaje premium de O'gust Club - Destino: ${city}**\n`;
    text += `*Su itinerario personalizado día a día para ${duration} días. (Modo fuera de línea)*\n\n`;
  } else {
    text += `**Carnet de Voyage Premium O'gust Club - Destination : ${city}**\n`;
    text += `*Votre itinéraire sur mesure jour par jour pour ${duration} jour(s). (Mode Concierge Local)*\n\n`;
  }

  for (let day = 1; day <= duration; day++) {
    if (isEn) {
      text += `**Day ${day}: Culinary Discovery & Local Wonders**\n`;
      text += `- **Morning (Breakfast & Culture)**:\n`;
    } else if (isEs) {
      text += `**Día ${day}: Descubrimiento culinario y maravillas locales**\n`;
      text += `- **Mañana (Desayuno y Cultura)**:\n`;
    } else {
      text += `**Jour ${day} : Découverte Culinaire & Merveilles Locales**\n`;
      text += `- **Matinée (Petit-déjeuner & Culture)** :\n`;
    }

    if (city.toLowerCase() === "yamoussoukro") {
      if (day === 1) {
        if (isEn) {
          text += `  - Enjoy coffee and local pastries at the city center.\n  - Visit the majestic **Basilica of Our Lady of Peace**, the largest church in the world. Admire the stained glass windows.\n`;
          text += `- **Afternoon (Lunch & Stroll)**:\n`;
          text += `  - Lunch at **La Rotonde de Yamoussoukro** to try their famous local chicken with Kédjénou sauce.\n  - Stroll around the sacred Crocodile Lake in front of the Presidential Palace. Watch them feed the crocodiles.\n`;
          text += `- **Evening (Dinner & Relaxation)**:\n`;
          text += `  - Dinner at **La Rotonde** or a cozy diner nearby to enjoy grilled fish.\n`;
        } else if (isEs) {
          text += `  - Disfrute de un café y pasteles locales en el centro de la ciudad.\n  - Visite la majestuosa **Basílica de Nuestra Señora de la Paz**, la iglesia más grande del mundo.\n`;
          text += `- **Tarde (Almuerzo y Paseo)**:\n`;
          text += `  - Almuerzo en **La Rotonde de Yamoussoukro** para probar su famoso pollo local con salsa Kédjénou.\n  - Paseo por el lago sagrado de los cocodrilos frente al Palacio Presidencial.\n`;
          text += `- **Noche (Cena y Relax)**:\n`;
          text += `  - Cena en **La Rotonde** o un restaurante local para disfrutar de pescado a la parrilla.\n`;
        } else {
          text += `  - Prenez un café et des galettes locales (mille-trous, gâteaux de mil) au centre-ville.\n  - Visitez la majestueuse **Basilique Notre-Dame de la Paix**, le plus grand édifice religieux chrétien au monde. Admirez ses vitraux d'exception.\n`;
          text += `- **Après-midi (Déjeuner & Promenade)** :\n`;
          text += `  - Déjeuner à **La Rotonde de Yamoussoukro** pour déguster leur fameux Kédjénou de poulet fermier ou une carpe braisée.\n  - Balade autour du célèbre Lac aux caïmans sacrés devant le Palais Présidentiel pour assister au repas traditionnel des sauriens.\n`;
          text += `- **Soirée (Dîner & Détente)** :\n`;
          text += `  - Dîner chaleureux à **La Rotonde** pour savourer un Attiéké au poisson braisé sous les étoiles.\n`;
        }
      } else if (day === 2) {
        if (isEn) {
          text += `  - Breakfast with fresh fruits and local juice (Bissap, Gnamankou).\n  - Explore the Félix Houphouët-Boigny Foundation for Peace Research and its impressive architecture.\n`;
          text += `- **Afternoon (Lunch & Market)**:\n`;
          text += `  - Lunch at a local Maquis to taste Placali with Koptzo sauce.\n  - Explore the vibrant Grand Marché for hand-crafted woven loincloths and souvenirs.\n`;
          text += `- **Evening (Dinner & Relaxation)**:\n`;
          text += `  - Relaxing dinner near the city lake.\n`;
        } else {
          text += `  - Petit-déjeuner fruité avec des jus locaux frais (Bissap ou Gnamankou bien glacé).\n  - Visite de la Fondation Félix Houphouët-Boigny pour la recherche de la paix, un chef-d'œuvre architectural.\n`;
          text += `- **Après-midi (Déjeuner & Artisanat)** :\n`;
          text += `  - Déjeuner de spécialités dans un maquis réputé pour goûter au Placali sauce graine ou Koptzo.\n  - Visite du Grand Marché de Yamoussoukro pour dénicher des pagnes tissés traditionnels baoulés et des souvenirs artisanaux.\n`;
          text += `- **Soirée (Dîner & Détente)** :\n`;
          text += `  - Dîner décontracté près du lac central.\n`;
        }
      } else {
        if (isEn) {
          text += `  - Breakfast at the hotel pool.\n  - Take a trip to the nearby Kossou Dam and enjoy the scenic view of the Bandama river.\n`;
          text += `- **Afternoon (Lunch & Stroll)**:\n`;
          text += `  - Enjoy lunch in a scenic restaurant facing the river.\n`;
        } else {
          text += `  - Petit-déjeuner relaxant près de la piscine.\n  - Excursion vers le barrage hydroélectrique de Kossou pour admirer la vue panoramique sur le fleuve Bandama.\n`;
          text += `- **Après-midi (Déjeuner & Promenade)** :\n`;
          text += `  - Déjeuner convivial dans un maquis au bord de l'eau.\n`;
        }
      }
    } else if (city.toLowerCase() === "assinie") {
      if (day === 1) {
        if (isEn) {
          text += `  - Breakfast at the resort facing the ocean.\n  - Boat cruise on the gorgeous Assinie Lagoon. Visit the famous 'Pass' where the lagoon meets the Atlantic ocean.\n`;
          text += `- **Afternoon (Lunch & Beach)**:\n`;
          text += `  - Seafood lunch at **Le Cactus d'Assinie** (fresh lobsters, crabs, and grilled prawns).\n  - Sunbathing and swimming at the private beaches of Assinie Terminal.\n`;
          text += `- **Evening (Dinner & Relaxation)**:\n`;
          text += `  - Beachside BBQ dinner.\n`;
        } else {
          text += `  - Petit-déjeuner face à l'océan avec des fruits tropicaux frais (mangue, ananas pain de sucre).\n  - Balade en pinasse sur la magnifique lagune d'Assinie. Passage par la "Passe" mythique où la lagune rejoint l'océan Atlantique.\n`;
          text += `- **Après-midi (Déjeuner & Plage)** :\n`;
          text += `  - Déjeuner de fruits de mer les pieds dans le sable au restaurant prestigieux **Le Cactus d'Assinie** (langoustes fraîches, crabes farcis et crevettes sautées).\n  - Après-midi farniente, bronzage et baignade dans les eaux chaudes d'Assinie Terminal.\n`;
          text += `- **Soirée (Dîner & Détente)** :\n`;
          text += `  - Dîner romantique autour d'un feu de bois sur la plage.\n`;
        }
      } else {
        if (isEn) {
          text += `  - Surf session or beach yoga in the morning.\n  - Lunch at **Le Cactus** for their signature grilled sea bream.\n`;
          text += `- **Evening (Dinner & Relaxation)**:\n`;
          text += `  - Dinner at the resort.\n`;
        } else {
          text += `  - Session matinale de surf ou de yoga sur la plage.\n  - Déjeuner raffiné au **Le Cactus** pour savourer leur légine ou dorade royale grillée au feu de bois.\n`;
          text += `- **Soirée (Dîner & Détente)** :\n`;
          text += `  - Dîner aux bougies avec vue sur la lagune.\n`;
        }
      }
    } else if (city.toLowerCase() === "san pedro") {
      if (day === 1) {
        if (isEn) {
          text += `  - Breakfast with view on the second biggest port of Côte d'Ivoire.\n  - Excursion to the spectacular **Monogaga Beach**, famous for its fine sand and quiet forest surroundings.\n`;
          text += `- **Afternoon (Lunch & Stroll)**:\n`;
          text += `  - Enjoy fresh catches of the day at **Le Phare de San Pedro**.\n`;
          text += `- **Evening (Dinner & Relaxation)**:\n`;
          text += `  - Dinner at the lighthouse point.\n`;
        } else {
          text += `  - Petit-déjeuner en terrasse avec vue sur le deuxième port de Côte d'Ivoire.\n  - Excursion vers la spectaculaire **Plage de Monogaga**, réputée pour son sable fin blanc et sa forêt côtière.\n`;
          text += `- **Après-midi (Déjeuner & Visite)** :\n`;
          text += `  - Déjeuner de poissons et fruits de mer ultra-frais au restaurant **Le Phare de San Pedro**.\n  - Randonnée guidée le long des falaises côtières.\n`;
          text += `- **Soirée (Dîner & Détente)** :\n`;
          text += `  - Dîner bercé par le bruit des vagues près du phare.\n`;
        }
      } else {
        if (isEn) {
          text += `  - Morning walk around the port and fish market.\n`;
          text += `- **Evening (Dinner & Relaxation)**:\n`;
          text += `  - Dinner at a local bistro.\n`;
        } else {
          text += `  - Promenade matinale autour du port de pêche traditionnel.\n  - Déjeuner typique de langoustes grillées chez les maquis côtiers.\n`;
          text += `- **Soirée (Dîner & Détente)** :\n`;
          text += `  - Dîner décontracté de grillades locales.\n`;
        }
      }
    } else {
      // Abidjan default
      if (day === 1) {
        if (isEn) {
          text += `  - Elegant breakfast at **La Villa** or **L'Avenue**.\n  - Morning walk in the Plateau business district. Discover the architecture and Cathedral.\n`;
          text += `- **Afternoon (Lunch & Culture)**:\n`;
          text += `  - Lunch at **La Villa** or **Chez Hassan** for the national Garba dish.\n  - Stroll around the traditional Cava artisanal market for gifts.\n`;
          text += `- **Evening (Dinner & Relaxation)**:\n`;
          text += `  - High-end dinner at **Saakan**.\n`;
        } else {
          text += `  - Petit-déjeuner chic aux Deux Plateaux.\n  - Balade matinale dans le quartier des affaires du Plateau. Visite de la Cathédrale Saint-Paul et de l'architecture moderne d'Abidjan.\n`;
          text += `- **Après-midi (Déjeuner & Marché)** :\n`;
          text += `  - Déjeuner gastronomique ivoirien au restaurant **Saakan** (choukouya de mouton, allocos premium) ou plus populaire **Chez Hassan (Garbadrome de Treichville)** pour le Garba national.\n  - Visite du marché artisanal du CAVA pour dénicher des œuvres d'art et des souvenirs locaux.\n`;
          text += `- **Soirée (Dîner & Détente)** :\n`;
          text += `  - Dîner d'exception au restaurant **La Villa** (Zone 4) pour une atmosphère feutrée.\n`;
        }
      } else {
        if (isEn) {
          text += `  - Visit the Banco National Park, one of the last urban rainforests.\n  - Dinner at **Sakura Sushi** or **Norima**.\n`;
          text += `- **Evening (Dinner & Relaxation)**:\n`;
          text += `  - Cocktail and music at a rooftop in Cocody.\n`;
        } else {
          text += `  - Excursion matinale dans le Parc National du Banco, poumon vert d'Abidjan (forêt primaire).\n  - Dîner d'exception à **Sakura Sushi** (cuisine japonaise chic) ou **Norima** (ambiance bar & grill américain).\n`;
          text += `- **Soirée (Dîner & Détente)** :\n`;
          text += `  - Verre en terrasse sur un rooftop de Cocody pour apprécier la skyline d'Abidjan.\n`;
        }
      }
    }
  }

  if (isEn) {
    text += `\n**O'gust Local Tips**:\n`;
    text += `- **Transport**: Prefer using registered orange taxis or apps like Yango/Heetch for safety.\n`;
    text += `- **Nouchi Expressions**: "Akwaba" means welcome. "Enjailler" means to enjoy.\n`;
    text += `- **Currency**: 1 EUR ~ 655 F CFA. Always carry some cash for local maquis.\n`;
  } else if (isEs) {
    text += `\n**Consejos locales de O'gust**:\n`;
    text += `- **Transporte**: Prefiera taxis naranjas registrados o aplicaciones como Yango/Heetch.\n`;
    text += `- **Jerga**: "Akwaba" significa bienvenido. "Enjailler" significa disfrutar.\n`;
  } else {
    text += `\n**Conseils Pratiques de l'O'gust Concierge** :\n`;
    text += `- **Déplacements** : Utilisez de préférence les taxis compteurs orange ou les applications sécurisées (Yango, Heetch).\n`;
    text += `- **Expressions utiles (Nouchi)** : « Akwaba » (Bienvenue), « Enjailler » (S'amuser / Apprécier), « S'enfiler un Garba » (Manger le plat national).\n`;
    text += `- **Moyens de paiement** : Ayez toujours des espèces (F CFA) sur vous pour les petits achats et les maquis traditionnels.\n`;
  }

  return text;
}

// API de parsing en langage naturel (NLP) via Gemini
app.post("/api/nlp-parse", async (req, res) => {
  const { text } = req.body;
  if (!text || text.trim() === "") {
    return res.json({});
  }

  const gemini = getGemini();
  if (!gemini) {
    const parsed = validateNlpResult(fallbackNlpParse(text), text);
    return res.json(parsed);
  }

  const prompt = `
    Tu es le parseur NLP d'O'gust Club, une conciergerie gastronomique en Côte d'Ivoire.
    Analyse cette phrase de recherche utilisateur : "${text}"
    
    Extrais les filtres structurés et renvoie STRICTEMENT un objet JSON valide avec les clés suivantes :
    - "query" (String : mot-clé de recherche générale nettoyé, ex: "poisson braisé", "sushi", "ambiance calme", "terrasse", ou null si aucun mot-clé spécifique en dehors des filtres)
    - "city" (String : "Abidjan", "Yamoussoukro", "San Pedro", "Assinie", ou "Toutes")
    - "neighborhood" (String : quartier ou commune d'Abidjan comme "Cocody", "Marcory", "Plateau", "Treachville", "Zone 4", ou null)
    - "min_price" (Integer ou null en F CFA)
    - "max_price" (Integer ou null en F CFA)
    - "min_rating" (Float ou null entre 1.0 et 5.0)
    - "occasion" (String : une occasion parmi "Aucune", "Romantique", "Famille", "Amis", "Professionnel", "Anniversaire", "Café", "Gastronomique")
    - "categories" (Array of Strings : liste de catégories correspondantes parmi : ["Local", "Africain", "Italien", "Japonais", "Bistro Français", "Burger Premium", "Américain", "Méditerranéen", "Végétarien", "Grillades", "Sushi", "Poissons", "Traditionnel", "Romantique", "Sain"])
    - "plat" (String ou null, le plat recherché)
    - "ouvertMaintenant" (Boolean)

    Règles strictes :
    - Ville par défaut si non mentionnée : "Toutes".
    - Si l'utilisateur mentionne un budget (ex: "15 000 FCFA" ou "15k"), mets min_price à null (ou 0) et max_price à la valeur (ex: 15000). Si c'est un intervalle, mets les deux.
    - Sois extrêmement précis. Réponds uniquement avec l'objet JSON. Pas de texte explicatif, pas de balises markdown.
  `;

  try {
    const response = await gemini.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt
    });
    const responseText = response.text ? response.text.trim() : "{}";
    const cleanJsonStr = responseText.replace(/^```json\s*/, "").replace(/```$/, "").trim();
    const parsed = validateNlpResult(JSON.parse(cleanJsonStr), text);
    res.json(parsed);
  } catch (error) {
    console.error("Error in nlp-parse:", error);
    const parsed = validateNlpResult(fallbackNlpParse(text), text);
    res.json(parsed);
  }
});

// API de génération de séjour touristique (Mode Touriste) via Gemini
app.post("/api/tourist-itinerary", async (req, res) => {
  if (process.env.ENABLE_DEMO_ITINERARY !== "true") {
    return res.status(503).json({
      itinerary: "Itinéraire indisponible : O’gust ne publie pas de parcours touristique tant que les lieux, horaires et recommandations ne sont pas reliés à des sources vérifiables.",
      available: false,
      reason: "verified_tourism_sources_required"
    });
  }
  const { city, duration, budget, language } = req.body;
  
  const gemini = getGemini();
  if (!gemini) {
    const generated = generateFallbackItinerary(city, duration, budget, language);
    return res.json({ itinerary: generated });
  }

  // Filtrer les restaurants pour cette ville
  const cityRests = RESTAURANTS.filter(r => r.city.toLowerCase() === city.toLowerCase());
  
  const prompt = `
    Tu es le guide de voyage d'exception d'O'gust Club pour la Côte d'Ivoire.
    Génère un itinéraire touristique et gastronomique complet et personnalisé.
    
    DÉTAILS DU VOYAGE :
    - Ville de destination : ${city}
    - Durée du séjour : ${duration} jour(s)
    - Budget total disponible : ${budget ? budget + ' F CFA' : 'Non spécifié'}
    - Langue de réponse : ${language === 'en' ? 'Anglais' : language === 'es' ? 'Espagnol' : 'Français'}
    
    RESTOS RECOMMANDÉS DISPONIBLES :
    ${JSON.stringify(cityRests.map(r => ({
      name: r.name,
      address: r.address,
      stars: r.stars,
      avg_price: r.avg_price,
      specialties: r.specialties
    })))}

    Règles pour l'itinéraire :
    1. Structure l'itinéraire jour par jour de façon claire et immersive en utilisant du Markdown élégant. N'utilise JAMAIS de caractères '#' (comme #, ##, ###) en début de ligne pour les titres, utilise à la place des caractères de mise en gras (comme **titre**).
    2. N'utilise AUCUN emoji (comme 🗺️, 📅, 🌅, ☀️, 🌙, 💡, ☕, 🍨, etc.) dans l'ensemble de la réponse.
    3. Propose pour chaque jour : le petit-déjeuner, une activité touristique ou culturelle locale (visite, monument, plage, marché), le déjeuner (en recommandant un des restos ci-dessus ou une spécialité locale) et le dîner.
    4. Présente des spécialités culinaires ivoiriennes typiques à tester absolument (comme le Garba, l'Akpessi de banane, le Foutou banane sauce aubergine ou graine, le Placali sauce koptzo, les poissons et poulets braisés, l'attiéké omelette).
    5. Propose des conseils pratiques locaux (moyens de transport comme les wôrô-wôrô ou taxis yango/heetch, sécurité, climat, expressions courantes en nouchi).
    6. Adapte les propositions au budget indiqué (par exemple si le budget est serré, insiste sur la street food comme les garbadromes ou les maquis locaux, si le budget est haut, propose des tables gastronomiques prestigieuses).
    Rédige directement le guide final dans la langue demandée. Sois chaleureux, engageant et digne d'une conciergerie haut de gamme.
  `;

  try {
    const response = await gemini.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt
    });
    res.json({ itinerary: response.text || "Erreur de génération." });
  } catch (error) {
    console.error("Error in tourist-itinerary:", error);
    const generated = generateFallbackItinerary(city, duration, budget, language);
    res.json({ itinerary: generated });
  }
});

// Recherche Sémantique avec multi-critères
app.post("/api/search", async (req, res) => {
    const limit = Math.min(200, Math.max(1, parseInt(req.body.limit as string) || 50));
    const { 
      query, city, budget, maxDistance, requireHalal, 
      requireVegetarian, requireVegan, requireCard, requireMobileMoney, occasion,
      plat, ouvertMaintenant, requiredFeatures
    } = req.body;
  const commune = req.body.commune;
  const quartier = req.body.quartier ?? req.body.neighborhood;
  const minRating = Number(req.body.minRating ?? req.body.min_rating ?? 0);
  const minPrice = req.body.minPrice ?? req.body.min_price;
  const maxPrice = req.body.maxPrice ?? req.body.max_price ?? budget;
  const requestedCategories = Array.isArray(req.body.categories) ? req.body.categories : [];
  
  const startTimestamp = Date.now();

  // Ajouter à l'historique de recherche si requête sémantique
  if (query) {
    searchHistory.unshift({
      query,
      timestamp: "À l'instant"
    });
    if (searchHistory.length > 8) searchHistory.pop();
  }

  const activeProfile = req.body.userProfile || {
    preferences: [],
    budget: "",
    city: "Abidjan",
    maxDistance: 15,
    minRating: 0
  };

  let searchResults = RESTAURANTS.map(withCurrentOpeningStatus).filter(restaurant =>
    !/^(restaurant|maquis|caf[eé]|cafeteria|cafétéria|restaurant africain|restaurant buvette)$/i.test(restaurant.name.trim())
  );

  // 1. Filtrage par ville
  if (city && city !== "Toutes") {
    searchResults = searchResults.filter(r => r.city.toLowerCase() === city.toLowerCase());
  }

  // 2. Filtrage par commune Abidjan (nouveau champ CI)
  if (commune && commune !== "Toutes" && commune.trim() !== "") {
    searchResults = searchResults.filter(r => {
      const r_any = r as any;
      return (r_any.commune || "").toLowerCase().includes(commune.toLowerCase()) ||
             r.address.toLowerCase().includes(commune.toLowerCase());
    });
  }
  if (quartier && quartier !== "Toutes" && String(quartier).trim() !== "") {
    const normalizedQuarter = String(quartier).toLowerCase();
    searchResults = searchResults.filter(r =>
      String((r as any).quartier || "").toLowerCase().includes(normalizedQuarter) ||
      r.address.toLowerCase().includes(normalizedQuarter)
    );
  }

  // 4. Filtrage par budget numérique avec tolérance k (ex: 2 -> 2000)
  if (minPrice !== undefined && minPrice !== null && minPrice !== "") {
    let value = Number(minPrice);
    if (value > 0 && value < 1000) value *= 1000;
    searchResults = searchResults.filter(r => r.avg_price != null && r.avg_price >= value);
  }
  if (maxPrice !== undefined && maxPrice !== null && maxPrice !== "") {
    let value = Number(maxPrice);
    if (value > 0 && value < 1000) value *= 1000;
    searchResults = searchResults.filter(r => r.avg_price != null && r.avg_price <= value);
  }

  // 5. Filtrage par note minimale
  if (minRating && minRating > 0) {
    searchResults = searchResults.filter(r => r.review_count > 0 && r.stars >= minRating);
  }

  if (requestedCategories.length > 0) {
    searchResults = searchResults.filter(r => r.categories.some(category =>
      requestedCategories.some((requested: string) => category.toLowerCase().includes(requested.toLowerCase()))
    ));
  }

  if (ouvertMaintenant === true) {
    searchResults = searchResults.filter(restaurant => (restaurant as any).open_now === true);
  }
  if (req.body.availabilityConfirmed === true) {
    searchResults = searchResults.filter(restaurant => (((restaurant as any).menu || []) as any[]).some((dish: any) =>
      ["DISPONIBLE", "CONFIRME_AUJOURDHUI"].includes(String(dish.disponibilite || "")) &&
      dish.derniereConfirmation && Date.now() - new Date(dish.derniereConfirmation).getTime() <= 24 * 60 * 60 * 1000
    ));
  }

  const allowedFeatures = new Set(["wifi", "parking", "climatisation", "terrasse", "livraison", "reservation", "vente_a_emporter"]);
  const strictFeatures = Array.isArray(requiredFeatures)
    ? requiredFeatures.filter((feature: unknown) => typeof feature === "string" && allowedFeatures.has(feature))
    : [];
  if (strictFeatures.length > 0) {
    searchResults = searchResults.filter(restaurant => strictFeatures.every((feature: string) => (restaurant as any)[feature] === true));
  }
  if (requireHalal === true || activeProfile.requireHalal === true) searchResults = searchResults.filter(restaurant => (restaurant as any).is_halal === true);
  if (requireVegetarian === true || activeProfile.requireVegetarian === true) searchResults = searchResults.filter(restaurant => (restaurant as any).is_vegetarien === true);
  if (requireVegan === true || activeProfile.requireVegan === true) searchResults = searchResults.filter(restaurant => (restaurant as any).is_vegan === true);
  if (requireCard === true || activeProfile.requireCard === true) searchResults = searchResults.filter(restaurant => (restaurant as any).accept_card === true);
  if (requireMobileMoney === true || activeProfile.requireMobileMoney === true) searchResults = searchResults.filter(restaurant => (restaurant as any).accept_mobile_money === true);

  const seenRestaurantNames = new Set<string>();
  searchResults = searchResults.filter(restaurant => {
    const key = normalizeSearchText(restaurant.name);
    if (seenRestaurantNames.has(key)) return false;
    seenRestaurantNames.add(key);
    return true;
  });

  const preDishResults = [...searchResults];

  // Une recherche de plat est stricte : seuls les restaurants dont un menu
  // sourcé contient réellement ce plat peuvent apparaître comme résultat exact.
  if (plat && String(plat).trim().length > 2) {
    searchResults = searchResults.filter(restaurant => Boolean(findMatchingDish(restaurant, String(plat))));
    if (minPrice !== undefined && minPrice !== null && minPrice !== "") {
      let value = Number(minPrice); if (value > 0 && value < 1000) value *= 1000;
      searchResults = searchResults.filter(restaurant => {
        const dish = findMatchingDish(restaurant, String(plat));
        return dish?.prixActuel != null && Number(dish.prixActuel) >= value;
      });
    }
    if (maxPrice !== undefined && maxPrice !== null && maxPrice !== "") {
      let value = Number(maxPrice); if (value > 0 && value < 1000) value *= 1000;
      searchResults = searchResults.filter(restaurant => {
        const dish = findMatchingDish(restaurant, String(plat));
        return dish?.prixActuel != null && Number(dish.prixActuel) <= value;
      });
    }
  }

  // 6. Si requête sémantique textuelle et clé Gemini disponible, on utilise Gemini pour raffiner ou ordonner
  const gemini = getGemini();
  let aiTriggered = false;

  if (query && query.trim() !== "" && gemini) {
    try {
      aiTriggered = true;
      const prompt = `
        Tu es l'algorithme de recommandation sémantique de l'application O'gust. 
        L'utilisateur recherche : "${query}"
        
        Voici notre liste d'établissements déjà pré-filtrés :
        ${JSON.stringify(searchResults.slice(0, 75).map(r => ({
          id: r.id,
          name: r.name,
          categories: r.categories,
          specialties: r.specialties ? r.specialties.map(s => s.name) : [],
          reviews: r.reviews.slice(0, 2)
        })))}
        
        Classe ces restaurants du plus pertinent au moins pertinent par rapport à la requête textuelle de l'utilisateur.
        Retourne uniquement un tableau JSON contenant les IDs de restaurants ordonnés de la forme suivante :
        ["id_1", "id_2", ...]
        Ne retourne aucun autre texte ou mise en forme markdown, juste le tableau brut.
      `;

      const response = await gemini.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt
      });

      const text = response.text ? response.text.trim() : "";
      const cleanJsonStr = text.replace(/^```json\s*/, "").replace(/```$/, "").trim();
      const orderedIds: string[] = JSON.parse(cleanJsonStr);

      if (Array.isArray(orderedIds)) {
        searchResults = orderedIds
          .map(id => searchResults.find(r => r.id === id))
          .filter((r): r is typeof RESTAURANTS[0] => !!r);
      }
    } catch (e) {
      console.error("Semantic search failed with Gemini, using content fallback:", e);
      aiTriggered = false;
    }
  }

  // Si pas de recherche sémantique AI (ou en plus), on score et trie selon l'affinité avec le profil de l'utilisateur
  const scoredResults = searchResults.map(r => {
    const { score, breakdown } = calculateAffinityScore(r, activeProfile, {
      query,
      city,
      commune,
      occasion,
      plat,
      ouvertMaintenant,
      sessionId: req.body.sessionId
    });
    
    const userCoords = (activeProfile.latitude && activeProfile.longitude)
      ? { latitude: activeProfile.latitude, longitude: activeProfile.longitude }
      : getCityCoordinates(activeProfile.city || r.city);
    const dist = haversineDistance(
      userCoords.latitude,
      userCoords.longitude,
      r.latitude,
      r.longitude
    );

    return {
      ...r,
      match_score: score,
      breakdown,
      data_confidence: breakdown.donnees,
      missing_fields: breakdown.champsManquants,
      distance_km: parseFloat(dist.toFixed(1))
    };
  }).filter(result => {
    const requestedMaxDistance = Number(maxDistance ?? activeProfile.maxDistance);
    const hasExplicitLocation = Number.isFinite(Number(activeProfile.latitude)) && Number.isFinite(Number(activeProfile.longitude));
    return !hasExplicitLocation || !Number.isFinite(requestedMaxDistance) || requestedMaxDistance <= 0 || result.distance_km <= requestedMaxDistance;
  });

  // Si Gemini n'a pas ordonné, on trie par note d'affinité
  if (!aiTriggered || !query) {
    scoredResults.sort((a, b) => b.match_score - a.match_score);
  }

  // MMR is quadratic in the number of candidates. Ranking is already sorted,
  // so diversify a generous top window instead of recomparing the full catalog.
  const diversificationPoolSize = Math.min(scoredResults.length, Math.max(250, limit * 5));
  const diversifiedResults = diversifyTopK(scoredResults.slice(0, diversificationPoolSize), limit);
  const rankedNonMenuCandidates = plat ? preDishResults.map(restaurant => {
        const { score, breakdown } = calculateAffinityScore(restaurant, activeProfile, { query, city, commune, occasion, sessionId: req.body.sessionId });
        const userCoords = (activeProfile.latitude && activeProfile.longitude)
          ? { latitude: activeProfile.latitude, longitude: activeProfile.longitude }
          : getCityCoordinates(activeProfile.city || restaurant.city);
        return {
          ...restaurant,
          match_score: score,
          breakdown,
          data_confidence: breakdown.donnees,
          missing_fields: breakdown.champsManquants,
          distance_km: Number(haversineDistance(userCoords.latitude, userCoords.longitude, restaurant.latitude, restaurant.longitude).toFixed(1)),
          alternative_reason: normalizeSearchText([restaurant.name, ...(restaurant.categories || []), ...(restaurant.specialties || []).map((item: any) => item.name)].join(" ")).includes(normalizeSearchText(String(plat)))
            ? "Le nom ou la spécialité semble lié au plat, mais aucun menu récent ne le confirme."
            : "Restaurant de la zone proposé comme piste : menu et disponibilité à vérifier.",
        };
      }).filter(result => result.data_confidence > 0).sort((a, b) => b.match_score - a.match_score) : [];
  const confirmedResults = diversifiedResults.filter(result => result.data_confidence >= 40);
  const probableResults = diversifyTopK(
    rankedNonMenuCandidates.filter(result => result.data_confidence >= 40 && result.match_score >= 40).slice(0, 100), 5
  ).map(result => ({ ...result, result_group: "probable" }));
  const leadsToVerify = diversifyTopK(
    rankedNonMenuCandidates.filter(result => result.data_confidence > 0 && result.data_confidence < 40).slice(0, 100), 5
  ).map(result => ({ ...result, result_group: "lead" }));
  const alternatives = plat && confirmedResults.length === 0 ? [...probableResults, ...leadsToVerify] : [];
  const searchEventId = await recordRecommendations({
    sessionId: req.body.sessionId,
    query,
    filters: { city, commune, minPrice, maxPrice, minRating, maxDistance, categories: requestedCategories, requiredFeatures: strictFeatures, occasion, plat },
    results: confirmedResults,
  });

  // Calcul du temps de traitement pour le dashboard
  const latencyMs = Date.now() - startTimestamp;
  
  res.json({
    results: confirmedResults.map(result => ({ ...result, result_group: "confirmed" })),
    confirmedResults: confirmedResults.map(result => ({ ...result, result_group: "confirmed" })),
    probableResults,
    leadsToVerify,
    alternatives,
    exactDishMatch: !plat || confirmedResults.length > 0,
    notice: plat && confirmedResults.length === 0
      ? `Aucun restaurant vérifié ne propose actuellement ce plat dans cette zone. Les résultats à confirmer restent séparés et ne sont jamais présentés comme vérifiés.`
      : ouvertMaintenant === true && diversifiedResults.length === 0
        ? "Aucun horaire interprété et suffisamment fiable ne permet de confirmer qu’un restaurant est ouvert maintenant. Contactez directement l’établissement ou retirez ce filtre."
        : diversifiedResults.length === 0 && (strictFeatures.length > 0 || minPrice != null || maxPrice != null || minRating > 0 ||
          requireHalal === true || activeProfile.requireHalal === true || requireVegetarian === true || activeProfile.requireVegetarian === true ||
          requireVegan === true || activeProfile.requireVegan === true || requireCard === true || activeProfile.requireCard === true ||
          requireMobileMoney === true || activeProfile.requireMobileMoney === true)
          ? "Aucun restaurant ne possède toutes les informations confirmées demandées. Retirez un filtre ou faites confirmer ces informations par l’établissement."
          : null,
    searchEventId,
    metrics: {
      latencyMs,
      aiTriggered,
      ndcgScore: null,
      diversityAtK: intraListDiversity(diversifiedResults, 5)
    }
  });
});

// Explication de recommandation (RAG)
app.post("/api/explain", async (req, res) => {
  const { id, matchScore, userProfile } = req.body;
  const restaurant = RESTAURANTS.find(r => r.id === id);
  if (!restaurant) {
    return res.status(404).json({ error: "Restaurant introuvable" });
  }

  const prefs = userProfile?.preferences || [];
  const budget = userProfile?.budget || "";
  const city = userProfile?.city || "Abidjan";

  // Par défaut, l'explication est construite uniquement à partir des champs
  // effectivement présents en base. Le mode génératif reste désactivé tant
  // qu'un corpus d'avis licencié n'a pas été importé.
  if (process.env.ENABLE_GENERATIVE_EXPLANATIONS !== "true") {
    const matchedPrefs = restaurant.categories.filter(category =>
      prefs.some((pref: string) => category.toLowerCase().includes(pref.toLowerCase()) || pref.toLowerCase().includes(category.toLowerCase()))
    );
    const location = [restaurant.quartier, restaurant.commune, restaurant.city].filter(Boolean).join(", ");
    const dataConfidence = assessDataConfidence(restaurant);
    const evidence = [
      { field: "categories", label: "Catégories déclarées", value: restaurant.categories.join(", ") || "Non renseignées" },
      { field: "location", label: "Localisation", value: location || "Non renseignée" },
      { field: "source", label: "Source", value: restaurant.source || "Source non renseignée" },
      { field: "data_confidence", label: "Complétude de la fiche", value: `${dataConfidence.score}%` },
    ];
    if (restaurant.price_level) evidence.push({ field: "price_level", label: "Niveau de prix", value: restaurant.price_level });
    if (restaurant.review_count > 0 && restaurant.stars > 0) {
      evidence.push({ field: "rating", label: "Avis disponibles", value: `${restaurant.stars}/5 (${restaurant.review_count} avis)` });
    }
    const preferenceText = matchedPrefs.length
      ? `Vos préférences correspondent aux catégories ${matchedPrefs.join(", ")}.`
      : "La recommandation repose principalement sur vos filtres et la proximité avec votre recherche.";
    const ratingText = restaurant.review_count > 0
      ? ` La note observée est de ${restaurant.stars}/5 sur ${restaurant.review_count} avis.`
      : " Aucun avis client vérifié n'est encore disponible : la recommandation ne s'appuie donc pas sur des opinions inventées.";
    return res.json({
      explanation: `**Pourquoi cette adresse ?** ${preferenceText} L'établissement est situé à ${location || "une localisation non renseignée"} et obtient une pertinence ajustée de **${Number(matchScore || 0).toFixed(0)}%**.${ratingText} La fiche est complète à **${dataConfidence.score}%**${dataConfidence.missing.length ? ` ; informations encore manquantes : ${dataConfidence.missing.join(", ")}.` : "."}`,
      evidence,
      fidelityScore: 1,
      generatedFromVerifiedFieldsOnly: true,
    });
  }

  const gemini = getGemini();
  if (gemini) {
    try {
      const prompt = `
        Tu es l'assistant de recommandation O'gust. Tu dois rédiger une recommandation personnalisée, convaincante et haut de gamme.
        L'utilisateur a un score d'affinité de ${matchScore}% avec le restaurant '${restaurant.name}' (${restaurant.categories.join(", ")}).
        Ses préférences déclarées sont : cuisine ${prefs.join(", ")}, budget préféré : ${budget}, ville préférée : ${city}.
        
        Voici quelques avis clients pour t'en inspirer :
        ${restaurant.reviews.map(r => `- ${r}`).join("\n")}
        
        Rédige une explication structurée de 2 à 3 paragraphes courts ou puces élégantes liant directement les préférences de l'utilisateur avec ce que propose le restaurant. Évoque l'un des avis pour appuyer ton propos. Parle directement à l'utilisateur ("vous"). Le ton doit être digne d'un expert gastronomique ivoirien, chaleureux et recommandant les bonnes adresses locales (maquis ou restaurants).
      `;

      const response = await gemini.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt
      });

      return res.json({ explanation: response.text });
    } catch (e) {
      console.error("RAG Explanation failed with Gemini:", e);
    }
  }

  // Fallback de qualité personnalisé selon le restaurant
  const matchedPrefs = restaurant.categories.filter(c => prefs.some((p: string) => p.toLowerCase() === c.toLowerCase()));
  const categoryClause = matchedPrefs.length > 0 
    ? `Il s'accorde merveilleusement avec vos préférences pour la cuisine de style **${matchedPrefs.join(" ou ")}**.`
    : `Il s'insère à merveille dans vos recherches de découvertes culinaires haut de gamme.`;

  const budgetClause = restaurant.price_level === budget
    ? `Il respecte exactement votre gamme de budget privilégiée (${restaurant.price_level}).`
    : `Il offre une alternative intéressante de type ${restaurant.price_level} par rapport à votre préférence habituelle.`;

  const reviewSample = restaurant.reviews[0] ? `"${restaurant.reviews[0]}"` : "Les retours font état d'une expérience culinaire remarquable.";

  res.json({
    explanation: `Ce restaurant correspond idéalement à votre profil culinaire avec un score d'affinité de **${matchScore}%**.\n\n` +
      `- **Alignement gastronomique :** ${categoryClause} ${budgetClause}\n` +
      `- **Cadre et Atmosphère :** Situé à ${restaurant.city}, cet établissement possède une note de **${restaurant.stars}/5** pour ${restaurant.review_count} avis. Les commentaires soulignent un cadre de grande qualité.\n` +
      `- **Paroles de gourmets :** Un client récent déclare : *${reviewSample}* Cela confirme la constance de leur cuisine de tradition.`
  });
});

// Résumé automatique des avis (Intelligence Yelp)
app.get("/api/summary/:id", async (req, res) => {
  const { id } = req.params;
  const restaurant = RESTAURANTS.find(r => r.id === id);
  if (!restaurant) {
    return res.status(404).json({ error: "Restaurant introuvable" });
  }
  if (!restaurant.reviews || restaurant.reviews.length === 0) {
    return res.json({
      synthèse_magique: "Aucun avis vérifié n'est disponible pour cet établissement.",
      points_forts: [],
      points_faibles: [],
      ambiance: "Non renseignée",
      service: "Non renseigné",
      cuisine: restaurant.categories.join(", ") || "Non renseignée",
      rapport_qualite_prix: "Prix non renseigné"
    });
  }

  const gemini = getGemini();
  if (gemini) {
    try {
      const prompt = `
        Tu es l'analyste gastronomique de O'gust. Résume les avis clients suivants pour le restaurant '${restaurant.name}' :
        ${restaurant.reviews.map(r => `- ${r}`).join("\n")}
        
        Génère un résumé complet sous forme de JSON uniquement, sans markdown et sans balise de code, contenant exactement les clés suivantes :
        {
          "synthèse_magique": "Une seule phrase d'accroche marquante résumant l'avis général",
          "points_forts": ["Point fort 1", "Point fort 2", "Point fort 3"],
          "points_faibles": ["Point faible 1", "Point faible 2"],
          "ambiance": "courte description de l'ambiance",
          "service": "courte description du niveau de service",
          "cuisine": "courte description du style de cuisine",
          "rapport_qualite_prix": "courte description du rapport qualité/prix"
        }
      `;

      const response = await gemini.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt
      });

      const text = response.text ? response.text.trim() : "";
      const cleanJsonStr = text.replace(/^```json\s*/, "").replace(/```$/, "").trim();
      const summaryData = JSON.parse(cleanJsonStr);
      return res.json(summaryData);
    } catch (e) {
      console.error("Review summary failed with Gemini, using pre-defined local fallback:", e);
    }
  }

  const fallback = {
    synthèse_magique: `${restaurant.reviews.length} avis sont disponibles, mais aucune synthèse automatique validée n'a pu être produite.`,
    points_forts: [],
    points_faibles: [],
    ambiance: "Non déduite",
    service: "Non déduit",
    cuisine: restaurant.categories.join(", ") || "Non renseignée",
    rapport_qualite_prix: "Non déduit"
  };

  res.json(fallback);
});

// Comparateur de Profils Utilisateurs
app.post("/api/compare-profiles", async (req, res) => {
  const { profile1, profile2 } = req.body;
  if (!profile1 || !profile2) {
    return res.status(400).json({ error: "Les deux profils sont requis pour la comparaison." });
  }

  // Recommander pour le profil 1
  const scoreAndSort = (profile: any) => {
    return RESTAURANTS.map(r => {
      const { score } = calculateAffinityScore(r, profile);
      return { ...r, match_score: score };
    }).sort((a, b) => b.match_score - a.match_score).slice(0, 3);
  };

  const recs1 = scoreAndSort(profile1);
  const recs2 = scoreAndSort(profile2);

  const gemini = getGemini();
  let comparisonText = "";

  if (gemini) {
    try {
      const prompt = `
        Tu es le sommelier et concierge de l'application O'gust. Tu dois analyser et comparer les recommandations de deux profils utilisateurs gourmets différents.
        
        Profil 1 (${profile1.name}) :
        - Cuisines favorites : ${profile1.preferences.join(", ")}
        - Budget : ${profile1.budget}
        - Ville : ${profile1.city}
        - Recommandations : ${recs1.map(r => `${r.name} (${r.match_score}% d'affinité)`).join(", ")}
        
        Profil 2 (${profile2.name}) :
        - Cuisines favorites : ${profile2.preferences.join(", ")}
        - Budget : ${profile2.budget}
        - Ville : ${profile2.city}
        - Recommandations : ${recs2.map(r => `${r.name} (${r.match_score}% d'affinité)`).join(", ")}
        
        Rédige une analyse comparée fluide et élégante de 2 paragraphes expliquant pourquoi ces établissements spécifiques ont été choisis pour chacun d'eux, en montrant comment les différences de budget, de préférences culinaires et de localisation géographique guident les choix du système O'gust. Parle sur un ton haut de gamme et courtois.
      `;

      const response = await gemini.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt
      });
      comparisonText = response.text || "";
    } catch (e) {
      console.error("Gemini profile comparison failed:", e);
    }
  }

  // Fallback d'analyse comparative si clé API absente
  if (!comparisonText) {
    comparisonText = `L'analyse d'affinité d'O'gust a détecté des profils gastronomiques bien distincts. \n\n` +
      `Pour **${profile1.name}**, le système privilégie des adresses de style **${profile1.preferences.slice(0, 2).join(", ")}** à **${profile1.city}** correspondant au budget **${profile1.budget}**, avec en tête **${recs1[0]?.name}** (${recs1[0]?.match_score}% d'affinité).\n` +
      `À l'inverse, **${profile2.name}** se voit proposer des établissements axés sur **${profile2.preferences.slice(0, 2).join(", ")}** à **${profile2.city}** pour un budget **${profile2.budget}**, menés par **${recs2[0]?.name}** (${recs2[0]?.match_score}% d'affinité). Les suggestions illustrent le haut degré de personnalisation de notre algorithme hybride.`;
  }

  res.json({
    recs1,
    recs2,
    comparisonText
  });
});

// Tableau de bord utilisateur
app.get("/api/dashboard", async (req, res) => {
  const evaluation = await calculateEvaluation(5);
  const sessionId = String(req.query.sessionId || "").trim().slice(0, 150);
  const db = getPool();
  let totalFavorites = 0;
  if (db && sessionId) {
    const favoriteCount = await db.query(
      `SELECT count(*)::int AS count FROM (
         SELECT DISTINCT ON (restaurant_id) restaurant_id, event_type
         FROM user_interactions WHERE anonymous_session_id=$1 AND event_type IN ('favorite','unfavorite')
         ORDER BY restaurant_id, created_at DESC, id DESC
       ) latest WHERE event_type='favorite'`, [sessionId],
    );
    totalFavorites = favoriteCount.rows[0].count;
  }
  res.json({
    totalSearches: evaluation?.evaluatedQueries || searchHistory.length,
    totalFavorites,
    aiReliability: null,
    searchHistory,
    cuisineInterest: [],
    weeklyActivity: [],
    performanceMetrics: {
      avgLatencyMs: null,
      ndcgScore: evaluation?.ndcgAtK == null ? null : Number((evaluation.ndcgAtK * 100).toFixed(1)),
      mapScore: evaluation?.mapAtK == null ? null : Number((evaluation.mapAtK * 100).toFixed(1)),
      diversityScore: evaluation?.diversityAtK == null ? null : Number((evaluation.diversityAtK * 100).toFixed(1)),
      coverageScore: Number(((evaluation?.catalogCoverage || 0) * 100).toFixed(1)),
      geographicExposureGap: evaluation?.geographicExposureGap == null ? null : Number((evaluation.geographicExposureGap * 100).toFixed(1)),
      evaluatedQueries: evaluation?.evaluatedQueries || 0,
      aiSuccessRate: null,
      cacheHitRate: null
    },
    geographicBreakdown: evaluation?.geographicBreakdown || []
  });
});

const reportReasons = new Set([
  "plat_indisponible", "mauvais_prix", "restaurant_ferme", "mauvaise_localisation",
  "mauvais_numero", "horaires_incorrects", "restaurant_deplace", "plat_epuise", "photo_incorrecte",
]);

const dishStatuses = new Set(["DISPONIBLE", "CONFIRME_AUJOURDHUI", "PROBABLEMENT_DISPONIBLE", "A_CONFIRMER", "INDISPONIBLE", "EPUISE"]);

async function refreshRestaurantCache(): Promise<void> {
  const loaded = await loadRestaurantsFromDatabase();
  if (loaded) RESTAURANTS = loaded;
}

app.get("/api/admin/restaurants", requireAdmin, async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const query = String(req.query.q || "").trim().slice(0, 100);
  const result = await db.query(
    `SELECT public_id AS id, name, city, commune, quartier
     FROM restaurants WHERE $1='' OR name ILIKE '%' || $1 || '%' OR city ILIKE '%' || $1 || '%'
     ORDER BY name LIMIT 30`, [query],
  );
  res.json(result.rows);
});

app.get("/api/admin/restaurants/:id/menu-items", requireAdmin, async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const result = await db.query(
    `SELECT mi.id, mi.name, mi.price_xof, mi.availability_status, mi.last_confirmed_at,
       mi.confirmation_source, mi.preparation_minutes, mi.limited_quantity, mi.is_active
     FROM restaurants r JOIN menus m ON m.restaurant_id=r.id JOIN menu_items mi ON mi.menu_id=m.id
     WHERE r.public_id=$1 ORDER BY mi.name`, [req.params.id],
  );
  res.json(result.rows);
});

app.get("/api/admin/restaurants/:id/photos", requireAdmin, async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const result = await db.query(
    `SELECT p.id, p.url, p.source_url, p.author_name, p.license_name, p.is_primary, p.created_at
     FROM restaurants r JOIN restaurant_photos p ON p.restaurant_id=r.id
     WHERE r.public_id=$1 ORDER BY p.is_primary DESC, p.created_at DESC`, [req.params.id],
  );
  res.json(result.rows);
});

app.post("/api/admin/restaurants/:id/photos", requireAdmin, async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const { url, sourceUrl, authorName, licenseName, isPrimary = true } = req.body || {};
  try {
    const imageUrl = new URL(String(url || ""));
    const evidenceUrl = new URL(String(sourceUrl || ""));
    if (!['http:', 'https:'].includes(imageUrl.protocol) || !['http:', 'https:'].includes(evidenceUrl.protocol)) throw new Error();
  } catch {
    return res.status(400).json({ error: "URL de photo et URL de source HTTP(S) valides requises." });
  }
  if (!String(licenseName || "").trim()) {
    return res.status(400).json({ error: "La licence ou l’autorisation de la photo est obligatoire." });
  }
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const restaurant = await client.query(`SELECT id FROM restaurants WHERE public_id=$1`, [req.params.id]);
    if (!restaurant.rowCount) { await client.query("ROLLBACK"); return res.status(404).json({ error: "Restaurant introuvable" }); }
    const restaurantId = restaurant.rows[0].id;
    const source = await client.query(
      `INSERT INTO data_sources(kind,name,homepage_url,license_name,attribution_text)
       VALUES ('admin','Administration O''gust',NULL,$1,'Photo ajoutée manuellement avec preuve de source')
       ON CONFLICT(kind,name) DO UPDATE SET license_name=EXCLUDED.license_name
       RETURNING id`, [String(licenseName).trim()],
    );
    if (isPrimary) await client.query(`UPDATE restaurant_photos SET is_primary=false WHERE restaurant_id=$1`, [restaurantId]);
    const photo = await client.query(
      `INSERT INTO restaurant_photos(restaurant_id,url,source_id,source_url,author_name,license_name,is_primary)
       VALUES($1,$2,$3,$4,NULLIF(btrim($5),''),$6,$7)
       ON CONFLICT(restaurant_id,url) DO UPDATE SET source_url=EXCLUDED.source_url,
         author_name=EXCLUDED.author_name, license_name=EXCLUDED.license_name, is_primary=EXCLUDED.is_primary
       RETURNING id,url,is_primary`,
      [restaurantId, String(url), source.rows[0].id, String(sourceUrl), String(authorName || ""), String(licenseName).trim(), Boolean(isPrimary)],
    );
    await client.query("COMMIT");
    await refreshRestaurantCache();
    res.status(201).json(photo.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Photo persistence failed:", error);
    res.status(500).json({ error: "Enregistrement de la photo impossible." });
  } finally { client.release(); }
});

app.post("/api/admin/restaurants/:id/menu-items", requireAdmin, async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const name = String(req.body.name || "").trim().slice(0, 150);
  const normalizedName = normalizeSearchText(name);
  const price = req.body.price == null || req.body.price === "" ? null : Number(req.body.price);
  const status = String(req.body.status || "A_CONFIRMER");
  const preparationMinutes = req.body.preparationMinutes == null || req.body.preparationMinutes === "" ? null : Number(req.body.preparationMinutes);
  if (name.length < 2 || !dishStatuses.has(status)) return res.status(400).json({ error: "Nom ou statut invalide." });
  if (price !== null && (!Number.isInteger(price) || price < 0 || price > 10_000_000)) return res.status(400).json({ error: "Prix FCFA invalide." });
  if (preparationMinutes !== null && (!Number.isInteger(preparationMinutes) || preparationMinutes < 0 || preparationMinutes > 1440)) return res.status(400).json({ error: "Temps de préparation invalide." });
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const restaurant = await client.query(`SELECT id FROM restaurants WHERE public_id=$1`, [req.params.id]);
    if (!restaurant.rowCount) { await client.query("ROLLBACK"); return res.status(404).json({ error: "Restaurant introuvable" }); }
    const source = await client.query(
      `INSERT INTO data_sources (kind,name,homepage_url,license_name,attribution_text)
       VALUES ('admin','Administration O’gust',NULL,'Donnée propriétaire ou administrateur','Information saisie et confirmée dans O’gust')
       ON CONFLICT (kind,name) DO UPDATE SET attribution_text=EXCLUDED.attribution_text RETURNING id`,
    );
    let menu = await client.query(`SELECT id FROM menus WHERE restaurant_id=$1 AND source_id=$2 ORDER BY created_at LIMIT 1`, [restaurant.rows[0].id, source.rows[0].id]);
    if (!menu.rowCount) menu = await client.query(
      `INSERT INTO menus (restaurant_id,name,currency,source_id,verification_status) VALUES ($1,'Menu principal','XOF',$2,'admin_verified') RETURNING id`,
      [restaurant.rows[0].id, source.rows[0].id],
    );
    const item = await client.query(
      `INSERT INTO menu_items (menu_id,name,normalized_name,price_xof,is_available,last_confirmed_at,
         availability_status,confirmation_source,preparation_minutes,limited_quantity,is_active)
       VALUES ($1,$2,$3,$4,$5,now(),$6::dish_availability_status,'ADMIN',$7,$8,true)
       ON CONFLICT (menu_id,name) DO UPDATE SET normalized_name=EXCLUDED.normalized_name,
         price_xof=EXCLUDED.price_xof,is_available=EXCLUDED.is_available,last_confirmed_at=now(),
         availability_status=EXCLUDED.availability_status,confirmation_source='ADMIN',
         preparation_minutes=EXCLUDED.preparation_minutes,limited_quantity=EXCLUDED.limited_quantity,is_active=true
       RETURNING *`,
      [menu.rows[0].id, name, normalizedName, price, ["DISPONIBLE", "CONFIRME_AUJOURDHUI"].includes(status), status,
        preparationMinutes, req.body.limitedQuantity === true],
    );
    await client.query(
      `INSERT INTO availability_confirmations (menu_item_id,status,source,notes) VALUES ($1,$2::dish_availability_status,'ADMIN',$3)`,
      [item.rows[0].id, status, String(req.body.notes || "").trim().slice(0, 500) || null],
    );
    await client.query("COMMIT");
    await refreshRestaurantCache();
    res.status(201).json(item.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Menu management failed:", error);
    res.status(500).json({ error: "Enregistrement du plat impossible." });
  } finally { client.release(); }
});

app.patch("/api/admin/menu-items/:id/availability", requireAdmin, async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const status = String(req.body.status || "");
  if (!dishStatuses.has(status)) return res.status(400).json({ error: "Statut invalide" });
  const result = await db.query(
    `UPDATE menu_items SET availability_status=$2::dish_availability_status,
       is_available=$2 IN ('DISPONIBLE','CONFIRME_AUJOURDHUI'), last_confirmed_at=now(), confirmation_source='ADMIN'
     WHERE id=$1::uuid RETURNING *`, [req.params.id, status],
  );
  if (!result.rowCount) return res.status(404).json({ error: "Plat introuvable" });
  await db.query(
    `INSERT INTO availability_confirmations (menu_item_id,status,source,notes) VALUES ($1,$2::dish_availability_status,'ADMIN',$3)`,
    [req.params.id, status, String(req.body.notes || "").trim().slice(0, 500) || null],
  );
  await refreshRestaurantCache();
  res.json(result.rows[0]);
});

app.post("/api/reports", rateLimit("reports", 10, 60_000), async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const { restaurantId, menuItemId, reason, comment, sessionId } = req.body;
  if (!restaurantId || !reportReasons.has(reason)) return res.status(400).json({ error: "Restaurant ou motif invalide" });
  const result = await db.query(
    `INSERT INTO data_reports (restaurant_id, menu_item_id, anonymous_session_id, reason, comment)
     SELECT r.id, $2::uuid, $3, $4, NULLIF(btrim($5),'') FROM restaurants r WHERE r.public_id=$1 RETURNING id, status, created_at`,
    [restaurantId, menuItemId || null, sessionId || null, reason, String(comment || "").slice(0, 1000)],
  );
  if (!result.rowCount) return res.status(404).json({ error: "Restaurant introuvable" });
  res.status(201).json(result.rows[0]);
});

app.get("/api/admin/reports", requireAdmin, async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const status = String(req.query.status || "pending");
  if (!['all', 'pending', 'reviewing', 'accepted', 'rejected'].includes(status)) return res.status(400).json({ error: "Statut invalide" });
  const result = await db.query(
    `SELECT dr.id, dr.reason, dr.comment, dr.status, dr.created_at, dr.resolved_at,
       dr.resolution_note, dr.resolved_by, r.public_id AS restaurant_id, r.name AS restaurant_name,
       mi.name AS menu_item_name
     FROM data_reports dr
     JOIN restaurants r ON r.id=dr.restaurant_id
     LEFT JOIN menu_items mi ON mi.id=dr.menu_item_id
     WHERE $1='all' OR dr.status=$1
     ORDER BY CASE dr.status WHEN 'pending' THEN 0 WHEN 'reviewing' THEN 1 ELSE 2 END, dr.created_at DESC
     LIMIT 200`, [status],
  );
  res.json(result.rows);
});

app.patch("/api/admin/reports/:id", requireAdmin, async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const status = String(req.body.status || "");
  if (!['reviewing', 'accepted', 'rejected'].includes(status)) return res.status(400).json({ error: "Statut invalide" });
  const note = String(req.body.resolutionNote || "").trim().slice(0, 1000);
  if (['accepted', 'rejected'].includes(status) && note.length < 3) return res.status(400).json({ error: "Une note de décision est obligatoire." });
  const result = await db.query(
    `UPDATE data_reports SET status=$2, resolution_note=NULLIF($3,''), resolved_by='admin',
       resolved_at=CASE WHEN $2 IN ('accepted','rejected') THEN now() ELSE NULL END
     WHERE id=$1::uuid RETURNING id,status,resolution_note,resolved_at`,
    [req.params.id, status, note],
  );
  if (!result.rowCount) return res.status(404).json({ error: "Signalement introuvable" });
  res.json(result.rows[0]);
});

app.post("/api/reservations", rateLimit("reservations", 10, 60_000), async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const { restaurantId, menuItemId, sessionId, plannedFor, partySize, channel } = req.body;
  if (!restaurantId || !["phone", "whatsapp", "internal"].includes(channel)) return res.status(400).json({ error: "Demande invalide" });
  const size = partySize == null ? null : Number(partySize);
  if (size !== null && (!Number.isInteger(size) || size < 1 || size > 50)) return res.status(400).json({ error: "Nombre de personnes invalide" });
  const result = await db.query(
    `INSERT INTO reservations (restaurant_id, menu_item_id, anonymous_session_id, planned_for, party_size, channel)
     SELECT r.id, $2::uuid, $3, $4::timestamptz, $5, $6 FROM restaurants r WHERE r.public_id=$1 RETURNING id, status, created_at`,
    [restaurantId, menuItemId || null, sessionId || null, plannedFor || null, size, channel],
  );
  if (!result.rowCount) return res.status(404).json({ error: "Restaurant introuvable" });
  res.status(201).json(result.rows[0]);
});

app.get("/api/admin/reservations", requireAdmin, async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const status = String(req.query.status || "requested");
  if (!['all', 'requested', 'confirmed', 'declined', 'cancelled'].includes(status)) return res.status(400).json({ error: "Statut invalide" });
  const result = await db.query(
    `SELECT rv.id, rv.planned_for, rv.party_size, rv.channel, rv.status, rv.management_note,
       rv.created_at, rv.updated_at, r.name AS restaurant_name, mi.name AS menu_item_name
     FROM reservations rv JOIN restaurants r ON r.id=rv.restaurant_id
     LEFT JOIN menu_items mi ON mi.id=rv.menu_item_id
     WHERE $1='all' OR rv.status=$1
     ORDER BY rv.created_at DESC LIMIT 200`, [status],
  );
  res.json(result.rows);
});

app.patch("/api/admin/reservations/:id", requireAdmin, async (req, res) => {
  const db = getPool();
  if (!db) return res.status(503).json({ error: "PostgreSQL indisponible" });
  const status = String(req.body.status || "");
  if (!['confirmed', 'declined', 'cancelled'].includes(status)) return res.status(400).json({ error: "Statut invalide" });
  const note = String(req.body.managementNote || "").trim().slice(0, 1000);
  if (note.length < 3) return res.status(400).json({ error: "Une note de traitement est obligatoire." });
  const result = await db.query(
    `UPDATE reservations SET status=$2, management_note=$3, updated_at=now()
     WHERE id=$1::uuid RETURNING id,status,management_note,updated_at`, [req.params.id, status, note],
  );
  if (!result.rowCount) return res.status(404).json({ error: "Réservation introuvable" });
  res.json(result.rows[0]);
});

app.get("/api/evaluation", async (_req, res) => {
  res.json(await calculateEvaluation(5));
});

// Configuration du serveur pour Vite / Production Static files
async function startServer() {
  try {
    const databaseRestaurants = await loadRestaurantsFromDatabase();
    if (databaseRestaurants) {
      RESTAURANTS = databaseRestaurants;
      dataBackend = "postgresql";
      console.log(`[PostgreSQL] ${RESTAURANTS.length} restaurants sourcés chargés.`);
    } else {
      console.warn("[Données] DATABASE_URL absent : utilisation explicite du dataset DEMO.");
    }
  } catch (error) {
    console.error("[PostgreSQL] Chargement impossible :", error);
    if (process.env.DATABASE_URL?.trim()) throw error;
    console.warn("[Données] DATABASE_URL absent : utilisation explicite du dataset DEMO.");
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
