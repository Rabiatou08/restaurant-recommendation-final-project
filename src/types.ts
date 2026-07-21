export interface Plat {
  id?: string;
  nom: string;
  prixActuel: number | null;
  photoUrl?: string | null;
  disponibilite: 'DISPONIBLE' | 'CONFIRME_AUJOURDHUI' | 'PROBABLEMENT_DISPONIBLE' | 'A_CONFIRMER' | 'INDISPONIBLE' | 'EPUISE';
  derniereConfirmation: string | null;
  sourceConfirmation: 'RESTAURANT' | 'ADMIN' | 'UTILISATEUR' | 'SYSTEME' | null;
  tempsPreparationMinutes?: number | null;
  quantiteLimitee?: boolean;
  heureFinDisponibilite?: string | null;
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  stars: number;
  review_count: number;
  telephone?: string;
  whatsapp?: string;
  site_web?: string;
  instagram?: string;
  horaires?: any;
  open_now?: boolean | null;
  opening_confidence?: 'high' | 'unknown';
  opening_status_reason?: string;
  categories: string[];
  price_level: string;
  avg_price?: number;
  latitude: number;
  longitude: number;
  popularity_score: number;
  freshness_score: number;
  avg_review_length: number;
  photo_count: number;
  image_url: string;
  reviews: string[];
  is_halal?: boolean;
  is_vegetarien?: boolean;
  is_vegan?: boolean;
  accept_card?: boolean;
  accept_mobile_money?: boolean;
  wifi?: boolean;
  parking?: boolean;
  climatisation?: boolean;
  terrasse?: boolean;
  livraison?: boolean;
  reservation?: boolean;
  vente_a_emporter?: boolean;
  sans_gluten?: boolean;
  menu?: Plat[];
  match_score?: number;
  data_confidence?: number;
  missing_fields?: string[];
  breakdown?: {
    cuisine: number;
    budget: number;
    distance: number;
    avis: number;
    ambiance: number;
    donnees?: number;
    champsManquants?: string[];
  };
  distance_km?: number;
  verification_status?: 'unverified' | 'source_verified' | 'owner_verified' | 'admin_verified' | 'rejected';
  verified_at?: string;
  data_classification?: 'DEMO';
  sources?: Array<{
    kind: string;
    name: string;
    external_id?: string;
    collected_at?: string;
    attribution?: string;
  }>;
  specialties?: Array<{
    name: string;
    description: string;
    price: number;
  }>;
}

export interface AISummary {
  synthèse_magique: string;
  points_forts: string[];
  points_faibles: string[];
  ambiance: string;
  service: string;
  cuisine: string;
  rapport_qualite_prix: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  preferences: string[];
  budget: string;
  minPrice?: number;
  maxPrice?: number;
  city: string;
  maxDistance: number;
  minRating: number;
  latitude?: number;
  longitude?: number;
  requireHalal?: boolean;
  requireVegetarian?: boolean;
  requireVegan?: boolean;
  requireCard?: boolean;
  requireMobileMoney?: boolean;
}

export interface DashboardData {
  totalSearches: number;
  totalFavorites: number;
  aiReliability: number | null;
  searchHistory: Array<{ query: string; timestamp: string }>;
  cuisineInterest: Array<{ name: string; percentage: number }>;
  weeklyActivity: Array<{ day: string; count: number }>;
  performanceMetrics?: {
    avgLatencyMs: number | null;
    ndcgScore: number | null;
    mapScore?: number | null;
    diversityScore?: number | null;
    coverageScore?: number | null;
    geographicExposureGap?: number | null;
    evaluatedQueries?: number;
    aiSuccessRate: number | null;
    cacheHitRate: number | null;
  };
  geographicBreakdown?: Array<{ area: string; catalog_share: number; exposure_share: number; gap: number }>;
}
