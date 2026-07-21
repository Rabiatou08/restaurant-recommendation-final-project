import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Sparkles,
  Heart,
  Compass,
  Sliders,
  User,
  History,
  TrendingUp,
  BarChart2,
  ChevronRight,
  Star,
  MapPin,
  Flame,
  Clock,
  ArrowLeftRight,
  Check,
  X,
  Camera,
  Award,
  BookOpen,
  Info,
  Gauge,
  Zap,
  Percent,
  SlidersHorizontal,
  ChevronDown,
  MessageSquare,
  Send,
  ThumbsUp,
  ThumbsDown,
  Globe,
  Facebook,
  Instagram,
  Linkedin,
  Github,
  Twitter,
  ArrowUp,
  Mail,
  Trophy,
  Mic,
  Volume2,
  VolumeX,
  Map,
  Share2,
  Printer
  ,Navigation, Menu as MenuIcon
} from "lucide-react";
import { Restaurant, AISummary, DashboardData, UserProfile } from "./types";

// Profils synthétiques, utilisés uniquement pour démontrer la comparaison.
const PROFILE_PRESETS: UserProfile[] = [
  {
    name: "Profil démo A (Chic)",
    email: "",
    avatar: "",
    preferences: ["Japonais", "Sushi", "Romantique", "Gastronomique"],
    budget: "$$$$",
    minPrice: 30000,
    maxPrice: 80000,
    city: "Abidjan",
    maxDistance: 10,
    minRating: 4.5,
    latitude: 5.3600,
    longitude: -4.0083
  },
  {
    name: "Profil démo B (Grillades)",
    email: "",
    avatar: "",
    preferences: ["Bistro Français", "Traditionnel", "Local", "Convivial"],
    budget: "$$",
    minPrice: 5000,
    maxPrice: 15000,
    city: "Yamoussoukro",
    maxDistance: 5,
    minRating: 3.5,
    latitude: 6.8276,
    longitude: -5.2893
  },
  {
    name: "Profil démo C (Épices)",
    email: "",
    avatar: "",
    preferences: ["Méditerranéen", "Végétarien", "Grillades", "Poissons"],
    budget: "$$$",
    minPrice: 15000,
    maxPrice: 40000,
    city: "Assinie",
    maxDistance: 20,
    minRating: 4.0,
    latitude: 5.1278,
    longitude: -3.2844
  }
];

const CATEGORIES_LIST = [
  "Local",
  "Africain",
  "Italien",
  "Japonais",
  "Bistro Français",
  "Burger Premium",
  "Américain",
  "Méditerranéen",
  "Végétarien",
  "Grillades",
  "Sushi",
  "Poissons",
  "Traditionnel",
  "Romantique",
  "Sain"
];

const TRANSLATIONS = {
  fr: {
    home: "Accueil",
    findTable: "Trouver un plat",
    conciergeOpinion: "Avis du Concierge",
    compare: "Comparateur",
    favorites: "Vos Favoris",
    dashboard: "Tableau de bord",
    profile: "Mon profil",
    conciergeTitle: "Trouvez où manger le plat dont vous avez envie.",
    homeSubtitle: "Recherchez un plat, vérifiez son prix, sa disponibilité et trouvez le restaurant le plus proche en Côte d’Ivoire.",
    searchSubtitle: "Recherche multi-critères et classement intelligent par affinité.",
    detailsSubtitle: "Exploration détaillée et avis d'experts pour : {name}",
    compareSubtitle: "Sélectionnez deux adresses pour comparer instantanément leurs caractéristiques.",
    favoritesSubtitle: "Accédez rapidement à vos restaurants favoris enregistrés.",
    dashboardSubtitle: "Répartition de vos intérêts culinaires et temps de réponse système.",
    profileSubtitle: "Configurez vos goûts pour recevoir des suggestions hautement personnalisées.",
    featuredTable: "Table vedette sur mesure",
    trends: "Tendances du moment",
    searchPlaceholder: "Exemple : Je veux du poulet flambé près de moi.",
    findTables: "Rechercher",
    quickSearch: "Recherche rapide par spécialité",
    results: "Tables disponibles",
    noResults: "Aucun établissement ne correspond aux critères.",
    resetFilters: "Réinitialiser les filtres",
    whyRecommended: "L'avis de notre assistant d'Exception (RAG)",
    conciergeReview: "L'Avis d'O'gust Concierge",
    pros: "Points Forts",
    cons: "Points Faibles",
    similarTables: "Établissements similaires recommandés",
    addToFavorites: "Ajouter aux favoris",
    removeFromFavorites: "Retirer des favoris",
    compareThis: "Comparer ce restaurant",
    activity: "Activité de recherche",
    popularStyles: "Styles culinaires populaires",
    technicalIndicators: "Indicateurs techniques (Dashboard de Performance)",
    latency: "Latence moyenne",
    successRate: "Disponibilité API",
    cacheHit: "Taux de cache",
    savePreferences: "Sauvegarder les Préférences",
    preferencesTitle: "Catégories culinaires favorites",
    preferencesSubtitle: "Sélectionnez vos styles préférés pour affiner les classements de pertinence.",
    historyTitle: "Historique de recherches récentes",
    noHistory: "Aucun historique.",
    fullName: "Nom complet",
    emailAddress: "Adresse email",
    searchCity: "Ville de recherche",
    favoriteBudget: "Budget favori",
    maxDistance: "Distance maximale",
    minRatingLabel: "Note minimale",
    geolocationDenied: "Géolocalisation refusée ou indisponible.",
    topTables: "Top Tables",
    topSubtitle: "Les classements culinaires les plus prestigieux de Côte d'Ivoire.",
    touristMode: "Mode Touriste",
    touristSubtitle: "Planifiez votre séjour gastronomique et touristique en Côte d'Ivoire."
  },
  en: {
    home: "Home",
    findTable: "Find a table",
    conciergeOpinion: "Concierge Opinion",
    compare: "Compare",
    favorites: "Your Favorites",
    dashboard: "Dashboard",
    profile: "My Profile",
    conciergeTitle: "Hello, {name} 🍽️",
    homeSubtitle: "Our selection of exceptional addresses tailored for today.",
    searchSubtitle: "Multi-criteria search and intelligent affinity ranking.",
    detailsSubtitle: "Detailed exploration and expert advice for: {name}",
    compareSubtitle: "Select two addresses to instantly compare their features.",
    favoritesSubtitle: "Quickly access your saved favorite restaurants.",
    dashboardSubtitle: "Breakdown of culinary interests and system response times.",
    profileSubtitle: "Configure your tastes to receive highly personalized suggestions.",
    featuredTable: "Tailored Featured Table",
    trends: "Trending now",
    searchPlaceholder: "E.g. Exceptional traditional sushi, authentic bistro...",
    findTables: "Find tables",
    quickSearch: "Quick search by specialty",
    results: "Available tables",
    noResults: "No establishments match the criteria.",
    resetFilters: "Reset filters",
    whyRecommended: "Our exceptional assistant's opinion (RAG)",
    conciergeReview: "O'gust Concierge's Review",
    pros: "Strengths",
    cons: "Weaknesses",
    similarTables: "Recommended similar establishments",
    addToFavorites: "Add to favorites",
    removeFromFavorites: "Remove from favorites",
    compareThis: "Compare this restaurant",
    activity: "Search Activity",
    popularStyles: "Popular culinary styles",
    technicalIndicators: "Technical indicators (Performance Dashboard)",
    latency: "Average latency",
    successRate: "API Availability",
    cacheHit: "Cache hit rate",
    savePreferences: "Save Preferences",
    preferencesTitle: "Favorite culinary categories",
    preferencesSubtitle: "Select your preferred styles to refine relevance rankings.",
    historyTitle: "Recent search history",
    noHistory: "No history.",
    fullName: "Full name",
    emailAddress: "Email address",
    searchCity: "Search city",
    favoriteBudget: "Favorite budget",
    maxDistance: "Maximum distance",
    minRatingLabel: "Minimum rating",
    geolocationDenied: "Geolocation denied or unavailable.",
    topTables: "Top Tables",
    topSubtitle: "The most prestigious culinary rankings in Côte d'Ivoire.",
    touristMode: "Tourist Mode",
    touristSubtitle: "Plan your gastronomic and tourist stay in Côte d'Ivoire."
  },
  es: {
    home: "Inicio",
    findTable: "Buscar mesa",
    conciergeOpinion: "Opinión del Conserje",
    compare: "Comparar",
    favorites: "Sus Favoritos",
    dashboard: "Tablero de mandos",
    profile: "Mi Perfil",
    conciergeTitle: "Hola, {name} 🍽️",
    homeSubtitle: "Nuestra selección de direcciones excepcionales a medida para hoy.",
    searchSubtitle: "Búsqueda multicriterio y clasificación inteligente por afinidad.",
    detailsSubtitle: "Exploración detallada y asesoramiento de expertos para: {name}",
    compareSubtitle: "Seleccione dos direcciones para comparar instantáneamente sus características.",
    favoritesSubtitle: "Acceda rápidamente a sus restaurantes favoritos guardados.",
    dashboardSubtitle: "Desglose de intereses culinarios y tiempos de respuesta del sistema.",
    profileSubtitle: "Configure sus gustos para recibir sugerencias altamente personalizadas.",
    featuredTable: "Mesa destacada a medida",
    trends: "Tendencias actuales",
    searchPlaceholder: "Ej: Sushi tradicional excepcional, bistró auténtico...",
    findTables: "Buscar mesas",
    quickSearch: "Búsqueda rápida por especialidad",
    results: "Mesas disponibles",
    noResults: "Ningún establecimiento coincide con los criterios.",
    resetFilters: "Restablecer filtros",
    whyRecommended: "La opinión de nuestro asistente excepcional (RAG)",
    conciergeReview: "Opinión del Conserje de O'gust",
    pros: "Puntos Fuertes",
    cons: "Puntos Débiles",
    similarTables: "Establecimientos similares recomendados",
    addToFavorites: "Añadir a favoritos",
    removeFromFavorites: "Quitar de favoritos",
    compareThis: "Comparar este restaurante",
    activity: "Actividad de búsqueda",
    popularStyles: "Estilos culinarios populares",
    technicalIndicators: "Indicadores técnicos (Tablero de Rendimiento)",
    latency: "Latencia media",
    successRate: "Disponibilidad de la API",
    cacheHit: "Tasa de aciertos de caché",
    savePreferences: "Guardar Preferencias",
    preferencesTitle: "Categorías culinarias favoritas",
    preferencesSubtitle: "Seleccione sus estilos preferidos para refinar las clasificaciones de relevancia.",
    historyTitle: "Historial de búsqueda reciente",
    noHistory: "Sin historial.",
    fullName: "Nombre completo",
    emailAddress: "Dirección de correo",
    searchCity: "Ciudad de búsqueda",
    favoriteBudget: "Presupuesto favorito",
    maxDistance: "Distancia máxima",
    minRatingLabel: "Calificación mínima",
    geolocationDenied: "Geolocalización denegada o no disponible.",
    topTables: "Mesas Top",
    topSubtitle: "Las clasificaciones culinarias más prestigiosas de Costa de Marfil.",
    touristMode: "Modo Turista",
    touristSubtitle: "Planifique su estancia gastronómica y turística en Costa de Marfil."
  },
  ar: {
    home: "الرئيسية",
    findTable: "البحث عن طاولة",
    conciergeOpinion: "رأي البواب",
    compare: "المقارنة",
    favorites: "المفضلة لديك",
    dashboard: "لوحة التحكم",
    profile: "ملفي الشخصي",
    conciergeTitle: "مرحباً، {name} 🍽️",
    homeSubtitle: "مجموعتنا المختارة من العناوين الاستثنائية المصممة خصيصاً لليوم.",
    searchSubtitle: "بحث متعدد المعايير وتصنيف ذكي حسب الألفة.",
    detailsSubtitle: "استكشاف مفصل ونصائح الخبراء لـ: {name}",
    compareSubtitle: "اختر عنوانين لمقارنة ميزاتهما على الفور.",
    favoritesSubtitle: "الوصول بسرعة إلى المطاعم المفضلة المحفوظة لديك.",
    dashboardSubtitle: "توزيع الاهتمامات الطهوية وأوقات استجابة النظام.",
    profileSubtitle: "قم بتكوين أذواقك لتلقي اقتراحات مخصصة للغاية.",
    featuredTable: "طاولة مميزة مخصصة",
    trends: "الرائج الآن",
    searchPlaceholder: "مثال: سوشي تقليدي استثنائي، بيسترو أصيل...",
    findTables: "ابحث عن طاولات",
    quickSearch: "بحث سريع حسب التخصص",
    results: "الطاولات المتاحة",
    noResults: "لا توجد مؤسسات تطابق المعايير.",
    resetFilters: "إعادة ضبط الفلاتر",
    whyRecommended: "رأي مساعدنا الاستثنائي (RAG)",
    conciergeReview: "مراجعة بواب O'gust",
    pros: "نقاط القوة",
    cons: "نقاط الضعف",
    similarTables: "المطاعم المشابهة الموصى بها",
    addToFavorites: "إضافة إلى المفضلة",
    removeFromFavorites: "إزالة من المفضلة",
    compareThis: "مقارنة هذا المطعم",
    activity: "نشاط البحث",
    popularStyles: "الأنماط الطهوية الشائعة",
    technicalIndicators: "المؤشرات الفنية (لوحة أداء النظام)",
    latency: "متوسط زمن الاستجابة",
    successRate: "توفر واجهة برمجة التطبيقات",
    cacheHit: "معدل نجاح الكاش",
    savePreferences: "حفظ التفضيلات",
    preferencesTitle: "فئات الطهي المفضلة",
    preferencesSubtitle: "اختر أنماطك المفضلة لتحسين تصنيفات الأهمية.",
    historyTitle: "سجل البحث الأخير",
    noHistory: "لا يوجد سجل.",
    fullName: "الاسم الكامل",
    emailAddress: "البريد الإلكتروني",
    searchCity: "مدينة البحث",
    favoriteBudget: "الميزانية المفضلة",
    maxDistance: "المسافة القصوى",
    minRatingLabel: "الحد الأدنى للتقييم",
    geolocationDenied: "تم رفض تحديد الموقع الجغرافي أو أنه غير متوفر.",
    topTables: "أفضل الطاولات",
    topSubtitle: "تصنيفات الطهي الأكثر شهرة في ساحل العاج.",
    touristMode: "وضع السائح",
    touristSubtitle: "خطط لإقامتك السياحية والطهوية في ساحل العاج."
  }
};

interface GlossaryTerm {
  term: string;
  pronunciation?: string;
  description: string;
  ingredients: string[];
  tips: string;
  imageUrl: string;
}

const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: "Garba",
    pronunciation: "gar-bah",
    description: "Le plat national ivoirien par excellence, très populaire et convivial. Il est composé d'attiéké (semoule de manioc) accompagné de morceaux de thon frit (généralement salé et fariné) et garni de piments frais concassés, d'oignons et de tomates coupés en dés, le tout arrosé d'huile de friture.",
    ingredients: ["Attiéké (Manioc)", "Thon rouge frit", "Piments frais", "Oignons", "Tomates", "Huile de friture"],
    tips: "Se mange traditionnellement à la main dans un maquis ou 'garbadrome'. Demandez 'sec' ou 'mouillé' selon votre préférence pour l'huile.",
    imageUrl: "https://loremflickr.com/800/600/fish,rice,meal?lock=1"
  },
  {
    term: "Foutou Banane",
    pronunciation: "foo-too bah-nahn",
    description: "Boule de pâte dense et fondante obtenue en pilant du plantain bouilli avec du manioc dans un mortier en bois traditionnel. Il accompagne de délicieuses sauces locales.",
    ingredients: ["Banane plantain mûre ou mi-mûre", "Manioc bouilli", "Eau"],
    tips: "Accompagnez-le d'une sauce graine (noix de palme) ou sauce aubergine, avec de la viande de brousse ou du poisson frais.",
    imageUrl: "https://loremflickr.com/800/600/stew,african,meal?lock=2"
  },
  {
    term: "Placali",
    pronunciation: "plah-cah-lee",
    description: "Pâte de manioc fermentée à la texture légèrement élastique et gluante, très appréciée pour sa consistance et son goût typé. Il est réputé pour être particulièrement digeste.",
    ingredients: ["Manioc fermenté", "Eau"],
    tips: "Se déguste chaud avec une sauce kopè (sauce gluante à base de gombo frais ou sec) ou sauce graine, avec des crabes et des tripes (kplo).",
    imageUrl: "https://loremflickr.com/800/600/sauce,stew,bowl?lock=3"
  },
  {
    term: "Kédjénou",
    pronunciation: "kay-jay-noo",
    description: "Ragoût traditionnel de poulet ou de poisson, cuit à l'étouffée à feu doux dans une canari (marmite en argile hermétiquement fermée). Les ingrédients cuisent dans leur propre jus sans ajout d'eau.",
    ingredients: ["Poulet fermier ou poisson", "Oignons", "Tomates", "Piments", "Aubergines", "Aromates"],
    tips: "La marmite doit être secouée régulièrement pendant la cuisson pour éviter que les morceaux n'attachent.",
    imageUrl: "https://loremflickr.com/800/600/chicken,stew,clay?lock=4"
  },
  {
    term: "Choukouya",
    pronunciation: "choo-coo-yah",
    description: "Barbecue de viande (généralement du mouton ou du poulet) assaisonnée d'un mélange d'épices pilées (piment, ail, oignon, gingembre) et grillée lentement au charbon de bois. La viande est servie découpée en bouchées.",
    ingredients: ["Viande de mouton, chèvre ou poulet", "Épices choukouya", "Oignons émincés", "Poudre de piment"],
    tips: "Servi emballé dans du papier kraft, idéal pour les sorties nocturnes entre amis avec un bon attiéké.",
    imageUrl: "https://loremflickr.com/800/600/barbecue,grilled,meat?lock=5"
  },
  {
    term: "Alloco",
    pronunciation: "ah-loh-coh",
    description: "Bananes plantains mûres découpées en dés ou en tranches et frites dans de l'huile végétale. C'est l'accompagnement le plus célèbre et universel de la street food ivoirienne.",
    ingredients: ["Banane plantain mûre", "Huile de friture", "Sel"],
    tips: "Se déguste en apéritif ou en accompagnement de poisson frit, d'œufs durs ou de choukouya, avec une sauce tomate-piment concentrée.",
    imageUrl: "https://loremflickr.com/800/600/fried,plantain,snack?lock=6"
  },
  {
    term: "Attiéké",
    pronunciation: "ah-tyay-kay",
    description: "Semoule de manioc fermentée et cuite à la vapeur, ayant une texture légère et un goût légèrement acide. C'est la base féculente majeure de la cuisine ivoirienne.",
    ingredients: ["Manioc fermenté"],
    tips: "Remplace le riz ou le couscous. Il se marie aussi bien avec les grillades, les fritures que les sauces.",
    imageUrl: "https://loremflickr.com/800/600/couscous,plate,meal?lock=7"
  },
  {
    term: "Yassa",
    pronunciation: "yah-sah",
    description: "Plat originaire de Casamance mais très populaire en Côte d'Ivoire. C'est une marinade de poulet ou de poisson aux oignons caramélisés, moutarde et citron vert, servie avec du riz blanc.",
    ingredients: ["Poulet ou poisson", "Quantité généreuse d'oignons", "Citron vert", "Moutarde", "Ail", "Riz"],
    tips: "Le secret réside dans le temps de marinade de la viande avec le citron et les oignons avant la cuisson.",
    imageUrl: "https://loremflickr.com/800/600/chicken,rice,lemon?lock=8"
  }
];

const isRestaurantOpen = (horaires?: any) => {
  const hour = new Date().getHours();
  // Standard hours: Open from 11h to 23h
  return hour >= 11 && hour < 23;
};

export default function App() {
  // State variables
  const [activeTab, setActiveTab] = useState<"home" | "search" | "details" | "compare" | "favorites" | "dashboard" | "profile" | "top" | "tourist" | "manage">("home");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [recommendations, setRecommendations] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRecs, setLoadingRecs] = useState(true);

  // Voice, budget, and tourist mode states
  const [isListening, setIsListening] = useState(false);
  const [isPlayingTTS, setIsPlayingTTS] = useState(false);
  const [touristCity, setTouristCity] = useState("Abidjan");
  const [touristDuration, setTouristDuration] = useState("3");
  const [touristBudget, setTouristBudget] = useState("");
  const [touristItinerary, setTouristItinerary] = useState("");
  const [loadingTourist, setLoadingTourist] = useState(false);
  const [touristMapInstance, setTouristMapInstance] = useState<any>(null);
  const [touristMapMarkers, setTouristMapMarkers] = useState<any[]>([]);
  const [touristPolyline, setTouristPolyline] = useState<any>(null);
  
  // Translation
  const [currentLanguage, setCurrentLanguage] = useState<"fr" | "en" | "es" | "ar">("fr");
  
  // Currency and Glossary States
  const [selectedCurrency, setSelectedCurrency] = useState<"FCFA" | "EUR" | "USD">("FCFA");
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [glossarySearchQuery, setGlossarySearchQuery] = useState("");
  const [selectedGlossaryTerm, setSelectedGlossaryTerm] = useState<GlossaryTerm | null>(null);

  const convertPrice = (valueInFcfa: number) => {
    if (selectedCurrency === "EUR") return valueInFcfa / 656;
    if (selectedCurrency === "USD") return valueInFcfa / 600;
    return valueInFcfa;
  };

  const formatPrice = (valueInFcfa: number) => {
    if (selectedCurrency === "EUR") {
      return `${(valueInFcfa / 656).toFixed(2)} €`;
    }
    if (selectedCurrency === "USD") {
      return `$${(valueInFcfa / 600).toFixed(2)}`;
    }
    return `${valueInFcfa.toLocaleString("fr-FR")} F CFA`;
  };
  
  const formatBudget = (priceLevel: string) => {
    if (!priceLevel) return "Prix à confirmer auprès du restaurant";
    return priceLevel.replace(/\$/g, "F") + " CFA";
  };
  const [translatedRag, setTranslatedRag] = useState("");
  const [translatedSynthesis, setTranslatedSynthesis] = useState("");

  // Search parameters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("Toutes");
  const [minPrice, setMinPrice] = useState<number | "">("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");
  const [searchNeighborhood, setSearchNeighborhood] = useState("");
  const [searchCommune, setSearchCommune] = useState("");
  const [searchMinRating, setSearchMinRating] = useState<number>(0);
  const [searchCategories, setSearchCategories] = useState<string[]>([]);
  const [selectedOccasion, setSelectedOccasion] = useState<string>("Aucune");
  const [searchPlat, setSearchPlat] = useState<string>("");
const [searchOuvertMaintenant, setSearchOuvertMaintenant] = useState<boolean>(false);
  const [searchAvailabilityConfirmed, setSearchAvailabilityConfirmed] = useState(false);
  const [searchMaxDistance, setSearchMaxDistance] = useState<number>(15);
  const [requiredFeatures, setRequiredFeatures] = useState<string[]>([]);
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [resultGroups, setResultGroups] = useState<{ confirmed: Restaurant[]; probable: Restaurant[]; leads: Restaurant[] }>({ confirmed: [], probable: [], leads: [] });
  const [visibleResultGroup, setVisibleResultGroup] = useState<"confirmed" | "probable" | "leads">("confirmed");
const [searchMetrics, setSearchMetrics] = useState<{ latencyMs: number; aiTriggered: boolean; ndcgScore: number | null; diversityAtK?: number | null } | null>(null);
  const [searchNotice, setSearchNotice] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [lastSearchEventId, setLastSearchEventId] = useState<string | null>(null);
  const anonymousSessionId = useRef((() => {
    const existing = localStorage.getItem("ogust_anonymous_session");
    if (existing) return existing;
    const created = `anon_${crypto.randomUUID()}`;
    localStorage.setItem("ogust_anonymous_session", created);
    return created;
  })());
  const [adminKey, setAdminKey] = useState("");
  const [managementQuery, setManagementQuery] = useState("");
  const [managementRestaurants, setManagementRestaurants] = useState<Array<{ id: string; name: string; city: string; commune?: string; quartier?: string }>>([]);
  const [managementRestaurant, setManagementRestaurant] = useState<{ id: string; name: string } | null>(null);
  const [managementItems, setManagementItems] = useState<any[]>([]);
  const [managementPhotos, setManagementPhotos] = useState<any[]>([]);
  const [photoForm, setPhotoForm] = useState({ url: "", sourceUrl: "", authorName: "", licenseName: "", isPrimary: true });
  const [managementReports, setManagementReports] = useState<any[]>([]);
  const [reportStatusFilter, setReportStatusFilter] = useState("pending");
  const [reportNotes, setReportNotes] = useState<Record<string, string>>({});
  const [managementReservations, setManagementReservations] = useState<any[]>([]);
  const [reservationStatusFilter, setReservationStatusFilter] = useState("requested");
  const [reservationNotes, setReservationNotes] = useState<Record<string, string>>({});
  const [dishForm, setDishForm] = useState({ name: "", price: "", status: "A_CONFIRMER", preparationMinutes: "", limitedQuantity: false, notes: "" });

  // Selected restaurant for detail view
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>("");
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  
  // AI-related states
  const [ragExplanation, setRagExplanation] = useState<string>("");
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [aiSummary, setAiSummary] = useState<AISummary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [sentimentData, setSentimentData] = useState<{ positif_pct: number; neutre_pct: number; negatif_pct: number; available?: boolean } | null>(null);
  const [loadingSentiment, setLoadingSentiment] = useState(false);
  
  // Comparison states
  const [compareMode, setCompareMode] = useState<"restaurants" | "profiles">("restaurants");
  const [compareId1, setCompareId1] = useState<string>("");
  const [compareId2, setCompareId2] = useState<string>("");
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(1);
  const [profileComparisonData, setProfileComparisonData] = useState<{ recs1: Restaurant[]; recs2: Restaurant[]; comparisonText: string } | null>(null);
  const [loadingComparison, setLoadingComparison] = useState(false);
  
  // Favorites and Dashboard state
  const [favIds, setFavIds] = useState<string[]>([]);
  const [favoritesList, setFavoritesList] = useState<Restaurant[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardData | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEffect(() => { setMobileMenuOpen(false); }, [activeTab]);

  // Geolocation
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<"idle" | "loading" | "granted" | "denied" | "unavailable">("idle");

  // Leaflet map setup
  const [leafletReady, setLeafletReady] = useState(false);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [mapMarkers, setMapMarkers] = useState<any[]>([]);

  // Chatbot Assistant
  const [chatHistory, setChatHistory] = useState<Array<{ role: "user" | "assistant"; content: string }>>([
    { role: "assistant", content: "Bonjour ! Je suis votre concierge O'gust. Quel type de restaurant ou d'ambiance recherchez-vous aujourd'hui ?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  // Profil local neutre : aucune identité réelle n'est préchargée.
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const fallback: UserProfile = { name: "Utilisateur O’gust", email: "", avatar: "", preferences: [], budget: "", city: "Abidjan", maxDistance: 15, minRating: 0 };
    try {
      const saved = localStorage.getItem("ogust_user_preferences");
      if (!saved) return fallback;
      const parsed = JSON.parse(saved);
      return { ...fallback, ...parsed, preferences: Array.isArray(parsed.preferences) ? parsed.preferences.slice(0, 20) : [] };
    } catch { return fallback; }
  });

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const ratingLabel = (restaurant: Restaurant) =>
    restaurant.review_count > 0 && restaurant.stars > 0 ? `★ ${restaurant.stars}` : "Non noté";

  const matchLabel = (score?: number) => {
    const value = Number(score || 0);
    if (value >= 80) return "Excellente correspondance";
    if (value >= 60) return "Bonne correspondance";
    if (value >= 40) return "Correspondance partielle";
    return "Alternative";
  };

  const availabilityLabel = (status?: string) => ({
    DISPONIBLE: "Disponible maintenant",
    CONFIRME_AUJOURDHUI: "Confirmé aujourd’hui",
    A_CONFIRMER: "Disponibilité à confirmer",
    PROBABLEMENT_DISPONIBLE: "Probablement disponible",
    INDISPONIBLE: "Indisponible",
    EPUISE: "Épuisé",
  }[String(status || "A_CONFIRMER")] || "Disponibilité à confirmer");

  const confirmationLabel = (value?: string | null) => {
    if (!value) return "La disponibilité n’a pas été confirmée récemment.";
    const minutes = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60_000));
    if (minutes < 60) return `Disponibilité confirmée il y a ${minutes} minute${minutes > 1 ? "s" : ""}`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `Disponibilité confirmée il y a ${hours} heure${hours > 1 ? "s" : ""}`;
    return `Dernière confirmation le ${new Date(value).toLocaleDateString("fr-CI")}`;
  };

  const metricLabel = (value: number | null | undefined, suffix = "%") =>
    value == null ? "À évaluer" : `${value}${suffix}`;

  const t = (key: keyof typeof TRANSLATIONS.fr, namePlaceholder?: string): string => {
    let text = TRANSLATIONS[currentLanguage][key] || TRANSLATIONS.fr[key] || "";
    if (namePlaceholder) {
      text = text.replace("{name}", namePlaceholder);
    }
    return text;
  };

  const translateText = async (text: string): Promise<string> => {
    if (currentLanguage === "fr" || !text) return text;
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, target_lang: currentLanguage })
      });
      const data = await res.json();
      return data.translated_text || text;
    } catch (e) {
      console.error("Translation error:", e);
      return text;
    }
  };

  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("La reconnaissance vocale n'est pas supportée par votre navigateur.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = currentLanguage === "en" ? "en-US" : currentLanguage === "es" ? "es-ES" : "fr-FR";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setSearchQuery(speechToText);
      handleSearch(speechToText, "Toutes", "", "", "", 0, [], "Aucune", "", false, userProfile, true);
    };

    recognition.start();
  };

  const speakRecommendation = (text: string) => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsPlayingTTS(false);
      return;
    }
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = currentLanguage === "en" ? "en-US" : currentLanguage === "es" ? "es-ES" : "fr-FR";
    utterance.onend = () => setIsPlayingTTS(false);
    utterance.onerror = () => setIsPlayingTTS(false);
    
    setIsPlayingTTS(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleGenerateTouristItinerary = async () => {
    setLoadingTourist(true);
    try {
      const res = await fetch("/api/tourist-itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: touristCity,
          duration: Number(touristDuration),
          budget: touristBudget ? Number(touristBudget) : null,
          language: currentLanguage
        })
      });
      const data = await res.json();
      setTouristItinerary(data.itinerary);
    } catch (e) {
      console.error("Tourist itinerary failed:", e);
      setTouristItinerary("Une erreur est survenue lors de la génération.");
    } finally {
      setLoadingTourist(false);
    }
  };

  const getNearbyOutlets = (restaurant: Restaurant) => {
    // Aucun lieu voisin ne doit être généré à partir d'un simple décalage GPS.
    // Cette section restera vide jusqu'à l'arrivée d'une source géographique réelle.
    return [] as Array<{ type: string; name: string; distance: string; coords: number[] }>;
    /* Legacy demo suggestions intentionally disabled.
    const city = restaurant.city;
    const addr = restaurant.address.toLowerCase();
    
    if (city === "Assinie") {
      return [
        { type: "☕ Café", name: "Café de la Lagune Assinie", distance: "0.8 km", coords: [restaurant.latitude + 0.003, restaurant.longitude - 0.002] },
        { type: "🍨 Glacier", name: "Glacier d'Assinie Terminal", distance: "1.5 km", coords: [restaurant.latitude - 0.002, restaurant.longitude + 0.004] },
        { type: "🏖️ Plage", name: "Plage Privée Assinie Terminal", distance: "2.1 km", coords: [restaurant.latitude + 0.005, restaurant.longitude + 0.006] }
      ];
    }
    
    if (city === "Yamoussoukro") {
      return [
        { type: "☕ Café", name: "Café de la Basilique", distance: "1.2 km", coords: [restaurant.latitude + 0.008, restaurant.longitude - 0.005] },
        { type: "🍨 Glacier", name: "Glacier Akwaba Yakro", distance: "2.0 km", coords: [restaurant.latitude - 0.004, restaurant.longitude + 0.006] },
        { type: "🌴 Parc", name: "Parc aux Caïmans Sacrés", distance: "1.8 km", coords: [restaurant.latitude + 0.005, restaurant.longitude + 0.002] }
      ];
    }
    
    if (city === "San Pedro") {
      return [
        { type: "☕ Café", name: "Café du Port San Pedro", distance: "0.5 km", coords: [restaurant.latitude + 0.002, restaurant.longitude - 0.003] },
        { type: "🍨 Glacier", name: "Glacier de la Cité", distance: "1.1 km", coords: [restaurant.latitude - 0.001, restaurant.longitude + 0.004] },
        { type: "🏖️ Plage", name: "Plage de Monogaga", distance: "4.5 km", coords: [restaurant.latitude + 0.012, restaurant.longitude + 0.015] }
      ];
    }
    
    // Default: Abidjan communes
    if (addr.includes("cocody")) {
      return [
        { type: "☕ Café", name: "L'Instant Café Cocody", distance: "0.4 km", coords: [restaurant.latitude + 0.002, restaurant.longitude - 0.001] },
        { type: "🍨 Glacier", name: "Glacier des Deux Plateaux", distance: "0.9 km", coords: [restaurant.latitude - 0.003, restaurant.longitude + 0.002] },
        { type: "🎬 Cinéma", name: "Majestic Sococé", distance: "1.5 km", coords: [restaurant.latitude + 0.004, restaurant.longitude + 0.005] },
        { type: "🌴 Parc", name: "Parc Vert M'Pouto", distance: "2.8 km", coords: [restaurant.latitude - 0.005, restaurant.longitude - 0.006] }
      ];
    }
    
    if (addr.includes("plateau")) {
      return [
        { type: "☕ Café", name: "Café Chardy Plateau", distance: "0.3 km", coords: [restaurant.latitude + 0.001, restaurant.longitude - 0.002] },
        { type: "🍨 Glacier", name: "Glacier des Princes", distance: "0.7 km", coords: [restaurant.latitude - 0.002, restaurant.longitude + 0.001] },
        { type: "🎬 Cinéma", name: "Cinéma Majestic Ivoire (Midi)", distance: "2.5 km", coords: [restaurant.latitude + 0.008, restaurant.longitude + 0.012] },
        { type: "🌴 Parc", name: "Jardin Central du Plateau", distance: "0.5 km", coords: [restaurant.latitude + 0.003, restaurant.longitude + 0.002] }
      ];
    }

    if (addr.includes("treichville")) {
      return [
        { type: "☕ Café", name: "Café Hassan Treichville", distance: "0.2 km", coords: [restaurant.latitude + 0.001, restaurant.longitude - 0.001] },
        { type: "🍨 Glacier", name: "Glacier de Treichville", distance: "0.8 km", coords: [restaurant.latitude - 0.002, restaurant.longitude + 0.002] },
        { type: "🌴 Parc", name: "Square de l'Avenue 16", distance: "0.4 km", coords: [restaurant.latitude + 0.002, restaurant.longitude + 0.001] }
      ];
    }
    
    // Default Marcory / Zone 4
    return [
      { type: "☕ Café", name: "Café Gourmand Zone 4", distance: "0.3 km", coords: [restaurant.latitude + 0.002, restaurant.longitude - 0.001] },
      { type: "🍨 Glacier", name: "Amorino Zone 4", distance: "0.6 km", coords: [restaurant.latitude - 0.001, restaurant.longitude + 0.002] },
      { type: "🎬 Cinéma", name: "Majestic Prima Marcory", distance: "1.2 km", coords: [restaurant.latitude + 0.003, restaurant.longitude + 0.004] },
      { type: "🌴 Parc", name: "Espace Vert de la Rue 12", distance: "1.9 km", coords: [restaurant.latitude - 0.003, restaurant.longitude - 0.004] }
    ];
    */
  };

  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("unavailable");
      return;
    }
    setGeoStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lon: position.coords.longitude });
        setGeoStatus("granted");
      },
      () => {
        setUserLocation(null);
        setGeoStatus("denied");
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 300_000 },
    );
  };

  // Fetch initial data
  useEffect(() => {
    fetchRestaurants();
    fetchDashboard();
    fetchFavorites();
    fetchRecommendations(userProfile);
  }, []);

  // Sync selected restaurant when restaurants load
  useEffect(() => {
    if (restaurants.length > 0) {
      const found = restaurants.find(r => r.id === selectedRestaurantId);
      if (found) {
        setSelectedRestaurant(found);
        fetchAIExplanations(found.id);
        fetchSentiment(found.id);
      } else if (!selectedRestaurantId) {
        setSelectedRestaurantId(restaurants[0].id);
      }
    }
  }, [selectedRestaurantId, restaurants]);

  useEffect(() => {
    if (restaurants.length === 0) return;
    if (!restaurants.some(r => r.id === compareId1)) setCompareId1(restaurants[0].id);
    if (!restaurants.some(r => r.id === compareId2)) setCompareId2(restaurants[1]?.id || restaurants[0].id);
  }, [restaurants, compareId1, compareId2]);

  // Fetch comparison analysis when preset changes or compare tab triggers
  useEffect(() => {
    if (activeTab === "compare" && compareMode === "profiles") {
      fetchProfileComparison(selectedPresetIndex);
    }
  }, [activeTab, compareMode, selectedPresetIndex]);

  // Load Leaflet libraries from CDN
  useEffect(() => {
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    if (!document.getElementById("leaflet-js")) {
      const script = document.createElement("script");
      script.id = "leaflet-js";
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = () => setLeafletReady(true);
      document.head.appendChild(script);
    } else {
      setLeafletReady(true);
    }
  }, []);

  // Update dynamic translations when language changes
  useEffect(() => {
    const updateTranslations = async () => {
      if (ragExplanation) {
        const tr = await translateText(ragExplanation);
        setTranslatedRag(tr);
      } else {
        setTranslatedRag("");
      }
    };
    updateTranslations();
  }, [ragExplanation, currentLanguage]);

  useEffect(() => {
    const updateTranslations = async () => {
      if ((aiSummary?.synthèse_magique || "")) {
        const tr = await translateText(aiSummary.synthèse_magique);
        setTranslatedSynthesis(tr);
      } else {
        setTranslatedSynthesis("");
      }
    };
    updateTranslations();
  }, [aiSummary, currentLanguage]);

  // Map drawing effect
  useEffect(() => {
    if (!leafletReady || (activeTab !== "search" && activeTab !== "details")) return;
    const L = (window as any).L;
    if (!L) return;
    const mapContainer = document.getElementById("react-map");
    if (!mapContainer) return;

    let map = mapInstance;
    if (map && !map.getContainer()?.isConnected) {
      map.remove();
      map = null;
    }
    if (!map) {
      map = L.map(mapContainer, { zoomControl: false }).setView([5.3600, -4.0083], 12);
      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        attribution: '© CartoDB'
      }).addTo(map);
      L.control.zoom({ position: 'topright' }).addTo(map);
      setMapInstance(map);
    }

    // Clean markers
    mapMarkers.forEach(m => m.remove());
    const newMarkers: any[] = [];

    // Add user marker
    if (userLocation) {
      const userMarker = L.circleMarker([userLocation.lat, userLocation.lon], {
        color: "#C84D30",
        fillColor: "#C84D30",
        fillOpacity: 0.9,
        radius: 7
      }).addTo(map).bindPopup(`<b>${t("home")}</b>`);
      newMarkers.push(userMarker);
    }

    if (activeTab === "details" && selectedRestaurant) {
      // Focus map on selected restaurant
      map.setView([selectedRestaurant.latitude, selectedRestaurant.longitude], 14);

      // Main restaurant marker
      let mainEmoji = "🍲";
      const catStr = selectedRestaurant.categories.join(" ").toLowerCase();
      if (catStr.includes("japonais") || catStr.includes("sushi")) mainEmoji = "🍣";
      else if (catStr.includes("italien") || catStr.includes("pizza")) mainEmoji = "🍕";
      else if (catStr.includes("burger") || catStr.includes("américain")) mainEmoji = "🍔";
      else if (catStr.includes("poisson") || catStr.includes("mer")) mainEmoji = "🐟";

      const mainIcon = L.divIcon({
        html: `<div class="w-9 h-9 rounded-full bg-[#C84D30] border-2 border-white shadow-xl flex items-center justify-center text-base transform -translate-x-1/2 -translate-y-1/2 scale-110 cursor-pointer animate-pulse" style="margin-left: -4px; margin-top: -4px;">${mainEmoji}</div>`,
        className: 'custom-marker-container'
      });

      const mainMarker = L.marker([selectedRestaurant.latitude, selectedRestaurant.longitude], { icon: mainIcon }).addTo(map);
      mainMarker.bindPopup(`<b>${selectedRestaurant.name}</b><br/>${selectedRestaurant.address}`);
      newMarkers.push(mainMarker);

      // Nearby outlets markers
      const outlets = getNearbyOutlets(selectedRestaurant);
      outlets.forEach(out => {
        const outIcon = L.divIcon({
          html: `<div class="w-8 h-8 rounded-full bg-slate-800 border-2 border-amber-400 shadow-md flex items-center justify-center text-xs transform -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:scale-110 transition-all duration-200" style="margin-left: -4px; margin-top: -4px;">${out.type.split(" ")[0]}</div>`,
          className: 'custom-marker-container'
        });
        const outMarker = L.marker([out.coords[0], out.coords[1]], { icon: outIcon }).addTo(map);
        outMarker.bindPopup(`<b>${out.type}</b><br/>${out.name}<br/>Distance : ${out.distance}`);
        newMarkers.push(outMarker);
      });

    } else {
      // Add restaurant markers
      restaurants.slice(0, 200).forEach(r => {
        const customIcon = L.divIcon({
          html: `<div class="w-10 h-10 rounded-full bg-white border-[3px] border-[#C84D30] shadow-lg overflow-hidden flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:scale-110 hover:shadow-xl hover:border-[#1E1B18] transition-all duration-300 group" style="margin-left: -5px; margin-top: -5px;">
            <img src="${r.image_url}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" onerror="this.src='/assets/restaurant-placeholder.svg'" />
          </div>`,
          className: 'custom-marker-container'
        });

        const marker = L.marker([r.latitude, r.longitude], { icon: customIcon }).addTo(map);
        marker._restaurantId = r.id;
        marker.on("click", () => {
          const card = document.querySelector(`[data-restaurant-id="${r.id}"]`);
          card?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        const popupContent = `
          <div style="font-family: sans-serif; min-width: 140px; text-align: left;">
            <img src="${r.image_url}" style="width: 100%; height: 75px; object-fit: cover; border-radius: 6px; margin-bottom: 5px;" />
            <h5 style="margin: 0; font-size: 12px; font-weight: bold;">${r.name}</h5>
            <p style="margin: 2px 0 6px; font-size: 10px; color: #666;">${r.categories[0]} • ${r.price_level.replace(/\$/g, "F")} CFA</p>
            <div style="font-size: 10px; margin-bottom: 6px;">★ <b>${r.stars}</b> (${r.review_count})</div>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${r.latitude},${r.longitude}" target="_blank" style="display: block; text-align: center; background: #C84D30; color: white; padding: 4px; font-size: 10px; font-weight: bold; text-decoration: none; border-radius: 4px;">Itinéraire</a>
          </div>
        `;
        marker.bindPopup(popupContent);
        newMarkers.push(marker);
      });
    }

    setMapMarkers(newMarkers);

    if (newMarkers.length > 0 && activeTab === "search") {
      const group = L.featureGroup(newMarkers);
      map.fitBounds(group.getBounds().pad(0.1));
    } else if (activeTab === "search") {
      if (userLocation) map.setView([userLocation.lat, userLocation.lon], 13);
      else if (selectedCity === "Toutes") map.setView([7.54, -5.55], 7);
      else {
        const cityCenters: Record<string, [number, number]> = { Abidjan: [5.36, -4.0083], Assinie: [5.133, -3.283], Yamoussoukro: [6.8276, -5.2893], "San Pedro": [4.7485, -6.6363] };
        map.setView(cityCenters[selectedCity] || [7.54, -5.55], selectedCity === "Abidjan" ? 12 : 11);
      }
    }
  }, [leafletReady, activeTab, restaurants, userLocation, selectedRestaurant, selectedCity]);

  // Effect for drawing tourist itinerary route on the tourist map
  useEffect(() => {
    if (!leafletReady || activeTab !== "tourist") return;
    const L = (window as any).L;
    if (!L) return;
    const mapContainer = document.getElementById("tourist-map");
    if (!mapContainer) return;

    let map = touristMapInstance;
    if (map && !map.getContainer()?.isConnected) {
      map.remove();
      map = null;
    }
    if (!map) {
      map = L.map(mapContainer, { zoomControl: false }).setView([5.3600, -4.0083], 12);
      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        attribution: '© CartoDB'
      }).addTo(map);
      L.control.zoom({ position: 'topright' }).addTo(map);
      setTouristMapInstance(map);
    }

    // Clean existing markers
    touristMapMarkers.forEach(m => m.remove());
    if (touristPolyline) {
      touristPolyline.remove();
    }

    const newMarkers: any[] = [];
    const routeCoordinates: [number, number][] = [];

    if (touristItinerary) {
      // Find restaurants mentioned in the itinerary text
      const mentionedRestaurants = restaurants.filter(r => {
        const nameRegex = new RegExp(r.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        return nameRegex.test(touristItinerary);
      });

      // Sort by order of appearance in the text
      mentionedRestaurants.sort((a, b) => {
        return touristItinerary.indexOf(a.name) - touristItinerary.indexOf(b.name);
      });

      mentionedRestaurants.forEach((r, idx) => {
        const stepNum = idx + 1;
        
        const customIcon = L.divIcon({
          html: `<div class="w-10 h-10 rounded-full bg-white border-[3px] border-[#C84D30] shadow-lg flex items-center justify-center relative cursor-pointer hover:scale-110 hover:shadow-xl hover:border-[#1E1B18] transition-all duration-300 group" style="margin-left: -5px; margin-top: -5px;">
            <div class="w-full h-full overflow-hidden rounded-full">
              <img src="${r.image_url}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" onerror="this.src='/assets/restaurant-placeholder.svg'" />
            </div>
            <span class="absolute -top-2 -right-2 bg-[#C84D30] text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] border-2 border-white font-bold z-10 shadow-sm">${stepNum}</span>
          </div>`,
          className: 'custom-marker-container'
        });

        const marker = L.marker([r.latitude, r.longitude], { icon: customIcon }).addTo(map);
        const popupContent = `
          <div style="font-family: sans-serif; min-width: 140px; text-align: left;">
            <h5 style="margin: 0; font-size: 11px; font-weight: bold;">Étape ${stepNum} : ${r.name}</h5>
            <p style="margin: 2px 0 6px; font-size: 9px; color: #666;">${r.categories[0]} • ${formatPrice(r.avg_price || 0)}</p>
          </div>
        `;
        marker.bindPopup(popupContent);
        newMarkers.push(marker);
        routeCoordinates.push([r.latitude, r.longitude]);
      });

      // Draw dashed connecting path line
      if (routeCoordinates.length >= 2) {
        const polyline = L.polyline(routeCoordinates, {
          color: '#C84D30',
          weight: 3,
          opacity: 0.85,
          dashArray: '5, 8',
          lineCap: 'round'
        }).addTo(map);
        setTouristPolyline(polyline);
      }

      setTouristMapMarkers(newMarkers);

      // Fit map to markers bounds
      if (newMarkers.length > 0) {
        const group = L.featureGroup(newMarkers);
        map.fitBounds(group.getBounds().pad(0.25));
      } else {
        // Center on default city location
        if (touristCity.toLowerCase() === "yamoussoukro") map.setView([6.8276, -5.2893], 12);
        else if (touristCity.toLowerCase() === "assinie") map.setView([5.1278, -3.2844], 12);
        else if (touristCity.toLowerCase() === "san pedro") map.setView([4.7485, -6.6363], 12);
        else map.setView([5.3600, -4.0083], 11);
      }
    } else {
      // Default views per city when empty
      if (touristCity.toLowerCase() === "yamoussoukro") map.setView([6.8276, -5.2893], 12);
      else if (touristCity.toLowerCase() === "assinie") map.setView([5.1278, -3.2844], 12);
      else if (touristCity.toLowerCase() === "san pedro") map.setView([4.7485, -6.6363], 12);
      else map.setView([5.3600, -4.0083], 11);
      setTouristMapMarkers([]);
    }
  }, [leafletReady, activeTab, touristItinerary, touristCity, restaurants, touristMapInstance]);

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/restaurants?limit=300");
      const data = await res.json();
      setRestaurants(data);
    } catch (e) {
      console.error("Failed to fetch restaurants:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async (profile: UserProfile = userProfile) => {
    setLoadingRecs(true);
    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userProfile: profile, sessionId: anonymousSessionId.current })
      });
      const data = await res.json();
      setRecommendations(data);
    } catch (e) {
      console.error("Failed to fetch recommendations:", e);
    } finally {
      setLoadingRecs(false);
    }
  };

  const fetchDashboard = async () => {
    try {
      const res = await fetch(`/api/dashboard?sessionId=${encodeURIComponent(anonymousSessionId.current)}`);
      const data = await res.json();
      setDashboardStats(data);
    } catch (e) {
      console.error("Failed to fetch dashboard stats:", e);
    }
  };

  const fetchFavorites = async () => {
    try {
      const res = await fetch(`/api/favorites?sessionId=${encodeURIComponent(anonymousSessionId.current)}`);
      const data = await res.json();
      setFavoritesList(data);
      setFavIds(data.map((r: Restaurant) => r.id));
    } catch (e) {
      console.error("Failed to fetch favorites:", e);
    }
  };

  const handleToggleFavorite = async (id: string, name: string) => {
    const isFav = favIds.includes(id);
    try {
      if (isFav) {
        await fetch(`/api/favorites/${id}?sessionId=${encodeURIComponent(anonymousSessionId.current)}`, { method: "DELETE" });
        showToast(`💔 ${name} retiré de vos favoris.`);
      } else {
        await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, sessionId: anonymousSessionId.current })
        });
        showToast(`❤️ ${name} ajouté à vos favoris !`);
      }
      fetchFavorites();
      fetchDashboard();
    } catch (e) {
      console.error("Failed to toggle favorite:", e);
    }
  };

  const recordExternalReservation = async (restaurantId: string, menuItemId: string | undefined, channel: "phone" | "whatsapp") => {
    try {
      await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          menuItemId: menuItemId || null,
          sessionId: anonymousSessionId.current,
          channel,
        }),
      });
    } catch (error) {
      console.error("Reservation tracking failed:", error);
    }
  };

  const reportIncorrectData = async (restaurant: Restaurant, menuItemId?: string) => {
    const selected = window.prompt(
      "Quel problème souhaitez-vous signaler ?\n1. Plat indisponible\n2. Mauvais prix\n3. Restaurant fermé\n4. Mauvaise localisation\n5. Mauvais numéro\n6. Horaires incorrects\n7. Restaurant déplacé\n8. Plat épuisé\n9. Photo incorrecte\n\nSaisissez un numéro de 1 à 9."
    );
    if (!selected) return;
    const reasons = ["plat_indisponible", "mauvais_prix", "restaurant_ferme", "mauvaise_localisation", "mauvais_numero", "horaires_incorrects", "restaurant_deplace", "plat_epuise", "photo_incorrecte"];
    const reason = reasons[Number(selected) - 1];
    if (!reason) { showToast("Motif invalide : choisissez un nombre entre 1 et 9."); return; }
    const comment = window.prompt("Ajoutez un commentaire facultatif :") || "";
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId: restaurant.id, menuItemId: menuItemId || null, reason, comment, sessionId: anonymousSessionId.current }),
      });
      if (!response.ok) throw new Error("Signalement refusé");
      showToast("Signalement enregistré. Il sera vérifié avant toute modification.");
    } catch (error) {
      console.error("Report failed:", error);
      showToast("Le signalement n’a pas pu être enregistré.");
    }
  };

  const adminHeaders = () => ({ "Content-Type": "application/json", "x-admin-key": adminKey });

  const searchManagementRestaurants = async () => {
    try {
      const response = await fetch(`/api/admin/restaurants?q=${encodeURIComponent(managementQuery)}`, { headers: { "x-admin-key": adminKey } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Accès refusé");
      setManagementRestaurants(data);
    } catch (error: any) { showToast(error.message || "Recherche impossible"); }
  };

  const loadManagementItems = async (restaurant: { id: string; name: string }) => {
    setManagementRestaurant(restaurant);
    try {
      const response = await fetch(`/api/admin/restaurants/${encodeURIComponent(restaurant.id)}/menu-items`, { headers: { "x-admin-key": adminKey } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Chargement impossible");
      setManagementItems(data);
      const photoResponse = await fetch(`/api/admin/restaurants/${encodeURIComponent(restaurant.id)}/photos`, { headers: { "x-admin-key": adminKey } });
      const photos = await photoResponse.json();
      if (!photoResponse.ok) throw new Error(photos.error || "Chargement des photos impossible");
      setManagementPhotos(photos);
    } catch (error: any) { showToast(error.message || "Chargement impossible"); }
  };

  const saveManagedPhoto = async () => {
    if (!managementRestaurant) { showToast("Sélectionnez d’abord un restaurant."); return; }
    try {
      const response = await fetch(`/api/admin/restaurants/${encodeURIComponent(managementRestaurant.id)}/photos`, {
        method: "POST", headers: adminHeaders(), body: JSON.stringify(photoForm),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Enregistrement impossible");
      setPhotoForm({ url: "", sourceUrl: "", authorName: "", licenseName: "", isPrimary: true });
      await loadManagementItems(managementRestaurant);
      showToast("Photo sourcée enregistrée.");
    } catch (error: any) { showToast(error.message || "Enregistrement impossible"); }
  };

  const loadManagementReports = async (status = reportStatusFilter) => {
    try {
      const response = await fetch(`/api/admin/reports?status=${encodeURIComponent(status)}`, { headers: { "x-admin-key": adminKey } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Chargement impossible");
      setManagementReports(data);
    } catch (error: any) { showToast(error.message || "Chargement des signalements impossible"); }
  };

  const moderateReport = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/reports/${id}`, {
        method: "PATCH", headers: adminHeaders(), body: JSON.stringify({ status, resolutionNote: reportNotes[id] || "" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Mise à jour impossible");
      await loadManagementReports();
      showToast("Signalement mis à jour avec une trace de décision.");
    } catch (error: any) { showToast(error.message || "Mise à jour impossible"); }
  };

  const loadManagementReservations = async (status = reservationStatusFilter) => {
    try {
      const response = await fetch(`/api/admin/reservations?status=${encodeURIComponent(status)}`, { headers: { "x-admin-key": adminKey } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Chargement impossible");
      setManagementReservations(data);
    } catch (error: any) { showToast(error.message || "Chargement des réservations impossible"); }
  };

  const manageReservation = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/reservations/${id}`, {
        method: "PATCH", headers: adminHeaders(), body: JSON.stringify({ status, managementNote: reservationNotes[id] || "" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Mise à jour impossible");
      await loadManagementReservations();
      showToast("Demande de réservation mise à jour.");
    } catch (error: any) { showToast(error.message || "Mise à jour impossible"); }
  };

  const saveManagedDish = async () => {
    if (!managementRestaurant) { showToast("Sélectionnez d’abord un restaurant."); return; }
    try {
      const response = await fetch(`/api/admin/restaurants/${encodeURIComponent(managementRestaurant.id)}/menu-items`, {
        method: "POST", headers: adminHeaders(), body: JSON.stringify({
          ...dishForm,
          price: dishForm.price === "" ? null : Number(dishForm.price),
          preparationMinutes: dishForm.preparationMinutes === "" ? null : Number(dishForm.preparationMinutes),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Enregistrement impossible");
      setDishForm({ name: "", price: "", status: "A_CONFIRMER", preparationMinutes: "", limitedQuantity: false, notes: "" });
      await loadManagementItems(managementRestaurant);
      showToast("Plat enregistré avec sa provenance administrateur.");
    } catch (error: any) { showToast(error.message || "Enregistrement impossible"); }
  };

  const updateManagedAvailability = async (itemId: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/menu-items/${itemId}/availability`, {
        method: "PATCH", headers: adminHeaders(), body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Mise à jour impossible");
      if (managementRestaurant) await loadManagementItems(managementRestaurant);
      showToast("Disponibilité confirmée et horodatée.");
    } catch (error: any) { showToast(error.message || "Mise à jour impossible"); }
  };

  const handleSearch = async (
    queryStr: string = searchQuery,
    cityStr: string = selectedCity,
    neighborhoodStr: string = searchNeighborhood,
    minP: number | "" = minPrice,
    maxP: number | "" = maxPrice,
    minRating: number = searchMinRating,
    cats: string[] = searchCategories,
    occasionStr: string = selectedOccasion,
    platStr: string = searchPlat,
    ouvertStr: boolean = searchOuvertMaintenant,
    overrideProfile: UserProfile = userProfile,
    replaceIntent: boolean = false,
    featureOverrides: string[] = requiredFeatures,
    communeStr: string = searchCommune
  ) => {
    setLoading(true);
    setSearchError(null);
    if (replaceIntent) {
      setSearchQuery(queryStr);
      setSelectedCity(cityStr);
      setSearchNeighborhood(neighborhoodStr);
      setMinPrice(minP);
      setMaxPrice(maxP);
      setSearchMinRating(minRating);
      setSearchCategories(cats);
      setSelectedOccasion(occasionStr);
      setSearchPlat(platStr);
      setSearchOuvertMaintenant(ouvertStr);
      setRequiredFeatures([]);
    }
    let finalQuery = queryStr;
    let finalCity = cityStr;
    let finalNeighborhood = neighborhoodStr;
    let finalCommune = communeStr;
    let finalMinPrice = minP;
    let finalMaxPrice = maxP;
    let finalRating = minRating;
    let finalCategories = cats;
    let finalOccasion = occasionStr;
    let finalPlat = platStr;
    let finalOuvert = ouvertStr;
    let finalRequiredFeatures = replaceIntent ? [] : featureOverrides;

    // Détecter si la recherche est en langage naturel
    if (queryStr.trim().split(/\s+/).length > 1) {
      try {
        const nlpRes = await fetch("/api/nlp-parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: queryStr })
        });
        const nlpData = await nlpRes.json();
        
        if (nlpData.city && nlpData.city !== "Toutes") {
          finalCity = nlpData.city;
          setSelectedCity(nlpData.city);
        }
        if (nlpData.neighborhood) {
          const knownCommunes = ["Cocody", "Marcory", "Treichville", "Plateau", "Yopougon", "Adjamé", "Koumassi", "Abobo", "Port-Bouët", "Bingerville"];
          if (knownCommunes.some(value => value.toLowerCase() === String(nlpData.neighborhood).toLowerCase())) {
            finalCommune = nlpData.neighborhood;
            finalNeighborhood = "";
            setSearchCommune(nlpData.neighborhood);
            setSearchNeighborhood("");
          } else {
            finalNeighborhood = nlpData.neighborhood;
            setSearchNeighborhood(nlpData.neighborhood);
          }
        }
        if (nlpData.min_price !== undefined && nlpData.min_price !== null) {
          finalMinPrice = nlpData.min_price;
          setMinPrice(nlpData.min_price);
        }
        if (nlpData.max_price !== undefined && nlpData.max_price !== null) {
          finalMaxPrice = nlpData.max_price;
          setMaxPrice(nlpData.max_price);
        }
        if (nlpData.min_rating !== undefined && nlpData.min_rating !== null) {
          finalRating = nlpData.min_rating;
          setSearchMinRating(nlpData.min_rating);
        }
        if (nlpData.occasion && nlpData.occasion !== "Aucune") {
          finalOccasion = nlpData.occasion;
          setSelectedOccasion(nlpData.occasion);
        }
        if (nlpData.categories && nlpData.categories.length > 0) {
          finalCategories = nlpData.categories;
          setSearchCategories(nlpData.categories);
        }
        if (nlpData.plat) {
          finalPlat = nlpData.plat;
          setSearchPlat(nlpData.plat);
        }
        if (nlpData.ouvertMaintenant) {
          finalOuvert = nlpData.ouvertMaintenant;
          setSearchOuvertMaintenant(nlpData.ouvertMaintenant);
        }
        if (Array.isArray(nlpData.requiredFeatures)) {
          finalRequiredFeatures = nlpData.requiredFeatures;
          setRequiredFeatures(nlpData.requiredFeatures);
        }
        if (nlpData.query) {
          finalQuery = nlpData.query;
          setSearchQuery(nlpData.query);
        }
      } catch (err) {
        console.error("NLP parsing failed, falling back to simple search:", err);
      }
    }

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: finalQuery,
          city: finalCity,
          neighborhood: finalNeighborhood,
          commune: finalCommune,
          quartier: finalNeighborhood,
          min_price: finalMinPrice,
          max_price: finalMaxPrice,
          min_rating: finalRating,
          categories: finalCategories,
          userProfile: {
            ...overrideProfile,
            latitude: userLocation?.lat,
            longitude: userLocation?.lon,
          },
          sessionId: anonymousSessionId.current,
          occasion: finalOccasion,
          plat: finalPlat,
          ouvertMaintenant: finalOuvert,
          availabilityConfirmed: searchAvailabilityConfirmed,
          maxDistance: userLocation ? searchMaxDistance : null,
          requiredFeatures: finalRequiredFeatures
        })
      });
      const data = await res.json();
      const confirmed = Array.isArray(data.confirmedResults) ? data.confirmedResults : (Array.isArray(data.results) ? data.results : []);
      const probable = Array.isArray(data.probableResults) ? data.probableResults : [];
      const leads = Array.isArray(data.leadsToVerify) ? data.leadsToVerify : [];
      setResultGroups({ confirmed, probable, leads });
      setVisibleResultGroup("confirmed");
      setRestaurants(confirmed);
      setSearchNotice(data.notice || null);
      setSearchMetrics(data.metrics);
      setLastSearchEventId(data.searchEventId || null);
      fetchDashboard();
    } catch (e) {
      console.error("Search failed:", e);
      setSearchError("La recherche est momentanément indisponible. Vérifiez votre connexion puis réessayez.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAIExplanations = async (id: string) => {
    setLoadingExplanation(true);
    setLoadingSummary(true);
    try {
      const matchedRec = recommendations.find(r => r.id === id) || restaurants.find(r => r.id === id);
      const matchScore = matchedRec?.match_score ?? 0;

      const explainRes = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          matchScore,
          userProfile
        })
      });
      const explainData = await explainRes.json();
      setRagExplanation(explainData.explanation);
      setLoadingExplanation(false);

      const summaryRes = await fetch(`/api/summary/${id}`);
      const summaryData = await summaryRes.json();
      setAiSummary(summaryData);
      setLoadingSummary(false);
    } catch (e) {
      console.error("Failed to fetch AI insights:", e);
      setLoadingExplanation(false);
      setLoadingSummary(false);
    }
  };

  const fetchSentiment = async (id: string) => {
    setLoadingSentiment(true);
    try {
      const res = await fetch(`/api/sentiment/${id}`);
      const data = await res.json();
      setSentimentData(data);
    } catch (e) {
      console.error("Failed to fetch sentiment:", e);
    } finally {
      setLoadingSentiment(false);
    }
  };

  const handleSendFeedback = async (restaurantId: string, isPositive: boolean) => {
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          isPositive,
          sessionId: anonymousSessionId.current,
          searchEventId: lastSearchEventId
        })
      });
      showToast(isPositive ? "👍 Retour positif enregistré !" : "👎 Retour enregistré. Nous adapterons vos recommandations.");
      fetchRecommendations(userProfile);
      handleSearch();
    } catch (e) {
      console.error("Feedback failed:", e);
    }
  };

  const handleSendChatMessage = async (overrideMsg?: string) => {
    const userMsg = overrideMsg || chatInput;
    if (!userMsg.trim()) return;
    setChatHistory(prev => [...prev, { role: "user", content: userMsg }]);
    if (!overrideMsg) setChatInput("");
    setLoadingChat(true);
    const chatStartedAt = performance.now();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          userProfile,
          city: overrideMsg ? "Toutes" : selectedCity,
          sessionId: anonymousSessionId.current,
          replaceContext: Boolean(overrideMsg),
        })
      });
      if (!res.ok) throw new Error(`Le chatbot a répondu avec le statut ${res.status}`);
      const data = await res.json();
      const replyText = await translateText(data.reply);
      setChatHistory(prev => [...prev, { role: "assistant", content: replyText }]);
      // Le chatbot alimente le même moteur et le même écran de résultats que
      // la recherche d'accueil et les filtres avancés.
      if (data.parsed_filters && Object.keys(data.parsed_filters).length > 0) {
        const filters = data.parsed_filters;
        setSearchQuery(String(filters.query || userMsg));
        setSelectedCity(String(filters.city || "Toutes"));
        setSearchNeighborhood(String(filters.commune || ""));
        setMinPrice(filters.min_price ?? "");
        setMaxPrice(filters.max_price ?? "");
        setSearchCategories(filters.cuisine ? [String(filters.cuisine)] : []);
        setSelectedOccasion(String(filters.occasion || "Aucune"));
        setSearchPlat(String(filters.plat || ""));
        setSearchOuvertMaintenant(filters.ouvertMaintenant === true);
        setRequiredFeatures(Array.isArray(filters.requiredFeatures) ? filters.requiredFeatures : []);
        const exactResults = Array.isArray(data.results) ? data.results : [];
        const alternativeResults = Array.isArray(data.alternatives) ? data.alternatives : [];
        setRestaurants(exactResults.length > 0 ? exactResults : alternativeResults);
        setSearchNotice(Array.isArray(data.results) && data.results.length > 0 ? null : String(data.reply || "Aucun résultat exact."));
        setSearchMetrics({
          latencyMs: Math.max(1, Math.round(performance.now() - chatStartedAt)),
          aiTriggered: false,
          ndcgScore: null,
          diversityAtK: null,
        });
        setLastSearchEventId(null);
        setActiveTab("search");
      }
    } catch (e) {
      console.error("Chat error:", e);
      setChatHistory(prev => [...prev, { role: "assistant", content: "Désolé, une erreur s'est produite. Veuillez réessayer." }]);
    } finally {
      setLoadingChat(false);
    }
  };

  // Auto-scroll chat to bottom when new messages arrive
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, loadingChat]);

  const fetchProfileComparison = async (presetIndex: number) => {
    setLoadingComparison(true);
    try {
      const res = await fetch("/api/compare-profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile1: userProfile,
          profile2: PROFILE_PRESETS[presetIndex]
        })
      });
      const data = await res.json();
      setProfileComparisonData(data);
    } catch (e) {
      console.error("Failed to compare profiles:", e);
    } finally {
      setLoadingComparison(false);
    }
  };

  const saveProfilePreferences = () => {
    localStorage.setItem("ogust_user_preferences", JSON.stringify(userProfile));
    fetchRecommendations(userProfile);
    showToast("Préférences enregistrées sur cet appareil.");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCity("Toutes");
    setMinPrice("");
    setMaxPrice("");
    setSearchNeighborhood("");
    setSearchMinRating(0);
    setSearchCategories([]);
    setSelectedOccasion("Aucune");
    setSearchPlat("");
    setSearchOuvertMaintenant(false);
    setSearchAvailabilityConfirmed(false);
    setSearchCommune("");
    setSearchMaxDistance(15);
    setRequiredFeatures([]);
    setSearchNotice(null);
    fetchRestaurants();
  };

  const similarRestaurants = selectedRestaurant
    ? restaurants.filter(r => 
        r.id !== selectedRestaurant.id &&
        r.city === selectedRestaurant.city &&
        r.categories.some(cat => selectedRestaurant.categories.includes(cat))
      ).slice(0, 3)
    : [];

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    return parts.map(p => p[0]).join("").toUpperCase().slice(0, 2);
  };

  const activeFilterCount = [
    selectedCity !== "Toutes", Boolean(searchCommune), Boolean(searchNeighborhood), searchMinRating > 0,
    selectedOccasion !== "Aucune", minPrice !== "", maxPrice !== "", Boolean(searchPlat),
    searchOuvertMaintenant, searchAvailabilityConfirmed, Boolean(userLocation) && searchMaxDistance !== 15,
    userProfile.requireHalal === true, userProfile.requireVegetarian === true,
    userProfile.requireVegan === true, userProfile.requireCard === true,
    userProfile.requireMobileMoney === true,
  ].filter(Boolean).length + searchCategories.length + requiredFeatures.length;

  const activeCriteria: Array<{ key: string; label: string; remove: () => void }> = [
    ...(selectedCity !== "Toutes" ? [{ key: "city", label: `Ville : ${selectedCity}`, remove: () => { setSelectedCity("Toutes"); void handleSearch(searchQuery, "Toutes", searchNeighborhood, minPrice, maxPrice, searchMinRating, searchCategories, selectedOccasion, searchPlat, searchOuvertMaintenant); } }] : []),
    ...(searchCommune ? [{ key: "commune", label: `Commune : ${searchCommune}`, remove: () => { setSearchCommune(""); void handleSearch(); } }] : []),
    ...(searchNeighborhood ? [{ key: "area", label: `Quartier : ${searchNeighborhood}`, remove: () => { setSearchNeighborhood(""); void handleSearch(searchQuery, selectedCity, "", minPrice, maxPrice, searchMinRating, searchCategories, selectedOccasion, searchPlat, searchOuvertMaintenant); } }] : []),
    ...(searchPlat ? [{ key: "dish", label: `Plat : ${searchPlat}`, remove: () => { setSearchPlat(""); void handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, searchMinRating, searchCategories, selectedOccasion, "", searchOuvertMaintenant); } }] : []),
    ...(minPrice !== "" || maxPrice !== "" ? [{ key: "budget", label: `Budget : ${minPrice !== "" ? `${Number(minPrice).toLocaleString('fr-FR')} min` : ""}${minPrice !== "" && maxPrice !== "" ? " – " : ""}${maxPrice !== "" ? `${Number(maxPrice).toLocaleString('fr-FR')} max` : ""} FCFA`, remove: () => { setMinPrice(""); setMaxPrice(""); void handleSearch(searchQuery, selectedCity, searchNeighborhood, "", "", searchMinRating, searchCategories, selectedOccasion, searchPlat, searchOuvertMaintenant); } }] : []),
    ...(searchMinRating > 0 ? [{ key: "rating", label: `Note ≥ ${searchMinRating}/5`, remove: () => { setSearchMinRating(0); void handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, 0, searchCategories, selectedOccasion, searchPlat, searchOuvertMaintenant); } }] : []),
    ...(selectedOccasion !== "Aucune" ? [{ key: "occasion", label: `Occasion : ${selectedOccasion}`, remove: () => { setSelectedOccasion("Aucune"); void handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, searchMinRating, searchCategories, "Aucune", searchPlat, searchOuvertMaintenant); } }] : []),
    ...(searchOuvertMaintenant ? [{ key: "open", label: "Ouvert maintenant", remove: () => { setSearchOuvertMaintenant(false); void handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, searchMinRating, searchCategories, selectedOccasion, searchPlat, false); } }] : []),
    ...(searchAvailabilityConfirmed ? [{ key: "availability", label: "Disponibilité confirmée", remove: () => { setSearchAvailabilityConfirmed(false); setTimeout(() => void handleSearch(), 0); } }] : []),
    ...searchCategories.map(category => ({ key: `cat-${category}`, label: `Cuisine : ${category}`, remove: () => { const next = searchCategories.filter(value => value !== category); setSearchCategories(next); void handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, searchMinRating, next, selectedOccasion, searchPlat, searchOuvertMaintenant); } })),
    ...requiredFeatures.map(feature => ({ key: `feature-${feature}`, label: `Service : ${feature.replaceAll('_', ' ')}`, remove: () => { const next = requiredFeatures.filter(value => value !== feature); setRequiredFeatures(next); void handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, searchMinRating, searchCategories, selectedOccasion, searchPlat, searchOuvertMaintenant, userProfile, false, next); } })),
  ];

  return (
    <div 
      className={`min-h-screen bg-[#FAF8F5] text-[#2D2A26] flex flex-col font-sans selection:bg-[#C84D30] selection:text-white ${currentLanguage === 'ar' ? 'rtl' : 'ltr'}`} 
      id="main_container"
    >
      {/* Toast Notification */}
      <AnimatePresence>
      {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed top-6 right-6 z-50 bg-[#1E1B18] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 border border-slate-700 text-sm font-poppins"
            id="toast_notification"
          >
            <Sparkles className="w-4 h-4 text-[#C84D30]" />
            <span>{toastMessage}</span>
          </motion.div>
      )}
      {activeTab !== "search" && (
        <button
          onClick={() => { setActiveTab("search"); setTimeout(() => chatInputRef.current?.focus(), 100); }}
          className="fixed bottom-6 right-6 z-40 bg-[#C84D30] hover:bg-[#b03f26] text-white rounded-full shadow-xl px-4 py-3 flex items-center gap-2 text-xs font-poppins font-bold"
          aria-label="Ouvrir l’assistant O’gust"
        >
          <MessageSquare className="w-4 h-4" /> Assistant O’gust
        </button>
      )}
      </AnimatePresence>

      {/* Header Bar - Luxury Noir-Orangé style */}
      <header className="sticky top-0 bg-[#1E1B18]/95 backdrop-blur-md border-b border-slate-800 z-40 px-6 py-3.5 flex items-center justify-between" id="app_header">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setMobileMenuOpen(value => !value)} className="md:hidden text-white p-2 -ml-2 rounded-lg hover:bg-white/10" aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}>
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
          <div className="w-9 h-9 rounded-lg overflow-hidden shadow-sm border border-slate-700/60 flex items-center justify-center bg-slate-800">
            <img src="/assets/logo.png" alt="O'gust Logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-lg font-poppins font-bold tracking-tight text-white flex items-center gap-2">
              O'gust <span className="text-xs text-[#C84D30] bg-[#C84D30]/10 px-2.5 py-0.5 rounded-full font-medium tracking-wide uppercase border border-[#C84D30]/30">Club</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase font-semibold">Conciergerie Gastronomique</p>
          </div>
        </div>

        {/* Top bar controls */}
        <div className="flex items-center gap-4">
          {/* Currency selector */}
          <div className="hidden sm:flex items-center gap-1.5 bg-slate-800/80 border border-slate-700 rounded-lg px-2 py-1">
            <span className="text-[11px] font-semibold text-slate-400">Devise :</span>
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value as any)}
              className="bg-transparent border-none text-[11px] font-semibold text-slate-200 outline-none cursor-pointer focus:ring-0 py-0.5 pr-6"
            >
              <option value="FCFA" className="bg-[#1E1B18] text-white">F CFA</option>
              <option value="EUR" className="bg-[#1E1B18] text-white">Euro (€)</option>
              <option value="USD" className="bg-[#1E1B18] text-white">Dollar ($)</option>
            </select>
          </div>

          {/* Language selector */}
          <div className="hidden sm:flex items-center gap-1.5 bg-slate-800/80 border border-slate-700 rounded-lg px-2 py-1">
            <Globe className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={currentLanguage}
              onChange={(e) => setCurrentLanguage(e.target.value as any)}
              className="bg-transparent border-none text-[11px] font-semibold text-slate-200 outline-none cursor-pointer focus:ring-0 py-0.5 pr-6"
            >
              <option value="fr" className="bg-[#1E1B18] text-white">Français (FR)</option>
              <option value="en" className="bg-[#1E1B18] text-white">English (EN)</option>
              <option value="es" className="bg-[#1E1B18] text-white">Español (ES)</option>
              <option value="ar" className="bg-[#1E1B18] text-white">العربية (AR)</option>
            </select>
          </div>

          <div className="flex items-center gap-3 cursor-pointer select-none group" onClick={() => setActiveTab("profile")}>
            <div className="text-right hidden sm:block">
              <h4 className="text-xs font-poppins font-semibold text-white group-hover:text-[#C84D30] transition-colors">
                {userProfile.name.split(" ")[0]}
              </h4>
              <p className="text-[9px] font-mono text-slate-450 uppercase tracking-widest leading-none">Club</p>
            </div>
            <div className="w-8.5 h-8.5 rounded-full bg-[#C84D30] text-white border border-[#C84D30]/20 flex items-center justify-center font-poppins font-bold text-xs group-hover:opacity-90 transition-all">
              {getInitials(userProfile.name)}
            </div>
          </div>
        </div>
      </header>

      {/* Primary Layout */}
      <div className="flex-1 flex flex-col md:flex-row" id="body_layout">
        {/* Navigation Sidebar */}
        <nav className={`${mobileMenuOpen ? "flex" : "hidden"} fixed inset-x-0 top-[65px] bottom-0 md:static md:flex w-full md:w-60 bg-white border-r border-slate-200/50 p-3.5 flex-col justify-start gap-1 md:sticky md:top-[69px] md:h-[calc(100vh-69px)] z-50 shrink-0 overflow-y-auto`} id="nav_sidebar">
          <div className="w-full flex flex-row md:flex-col gap-1">
            <button
              onClick={() => setActiveTab("home")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-poppins font-medium transition-all duration-200 cursor-pointer ${
                activeTab === "home"
                  ? "bg-[#C84D30]/5 text-[#C84D30] font-semibold border-l-4 border-[#C84D30]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#1E1B18]"
              }`}
              id="nav_home"
            >
              <Compass className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden md:inline">{t("home")}</span>
            </button>

            <button
              onClick={() => {
                setActiveTab("search");
                handleResetFilters();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-poppins font-medium transition-all duration-200 cursor-pointer ${
                activeTab === "search"
                  ? "bg-[#C84D30]/5 text-[#C84D30] font-semibold border-l-4 border-[#C84D30]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#1E1B18]"
              }`}
              id="nav_search"
            >
              <Search className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden md:inline">{t("findTable")}</span>
            </button>

            <button
              onClick={() => setActiveTab("details")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-poppins font-medium transition-all duration-200 cursor-pointer ${
                activeTab === "details"
                  ? "bg-[#C84D30]/5 text-[#C84D30] font-semibold border-l-4 border-[#C84D30]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#1E1B18]"
              }`}
              id="nav_details"
            >
              <Sparkles className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden md:inline">{t("conciergeOpinion")}</span>
            </button>

            <button
              onClick={() => setActiveTab("compare")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-poppins font-medium transition-all duration-200 cursor-pointer ${
                activeTab === "compare"
                  ? "bg-[#C84D30]/5 text-[#C84D30] font-semibold border-l-4 border-[#C84D30]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#1E1B18]"
              }`}
              id="nav_compare"
            >
              <ArrowLeftRight className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden md:inline">{t("compare")}</span>
            </button>

            <button
              onClick={() => setActiveTab("favorites")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-poppins font-medium transition-all duration-200 cursor-pointer ${
                activeTab === "favorites"
                  ? "bg-[#C84D30]/5 text-[#C84D30] font-semibold border-l-4 border-[#C84D30]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#1E1B18]"
              }`}
              id="nav_favorites"
            >
              <Heart className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden md:inline">{t("favorites")}</span>
            </button>

            <button
              onClick={() => setActiveTab("tourist")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-poppins font-medium transition-all duration-200 cursor-pointer ${
                activeTab === "tourist"
                  ? "bg-[#C84D30]/5 text-[#C84D30] font-semibold border-l-4 border-[#C84D30]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#1E1B18]"
              }`}
              id="nav_tourist"
            >
              <Map className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden md:inline">{t("touristMode")}</span>
            </button>

            <button
              onClick={() => {
                setIsGlossaryOpen(true);
                // Pré-sélectionner le premier terme par défaut
                if (GLOSSARY_TERMS.length > 0) {
                  setSelectedGlossaryTerm(GLOSSARY_TERMS[0]);
                }
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-poppins font-medium transition-all duration-200 cursor-pointer text-slate-650 hover:bg-[#C84D30]/5 hover:text-[#C84D30]"
              id="nav_glossary"
            >
              <BookOpen className="w-4.5 h-4.5 shrink-0 text-[#C84D30]" />
              <span className="hidden md:inline">Dico O'gust 🇨🇮</span>
            </button>
          </div>

          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-poppins font-medium transition-all duration-200 cursor-pointer md:mt-auto ${
              activeTab === "profile"
                ? "bg-[#C84D30]/5 text-[#C84D30] font-semibold border-l-4 border-[#C84D30]"
                : "text-slate-600 hover:bg-slate-50 hover:text-[#1E1B18]"
            }`}
            id="nav_profile"
          >
            <User className="w-4.5 h-4.5 shrink-0" />
            <span className="hidden md:inline">{t("profile")}</span>
          </button>
        </nav>

        {/* Primary Screen Area */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full animate-fadeIn" id="screen_stage">
          {/* Welcome Header */}
          {activeTab !== "home" && <div className="mb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-3 border-b border-slate-200/50 pb-5" id="header_greetings">
            <div>
              <p className="text-[10px] font-mono text-[#C84D30] uppercase tracking-widest font-bold">O'gust Club Conciergerie</p>
              <h2 className="text-2.5xl font-poppins font-bold tracking-tight text-[#1E1B18] mt-1">
                {activeTab === "home" && t("conciergeTitle", userProfile.name.split(" ")[0])}
                {activeTab === "search" && `${t("findTables")} 🔍`}
                {activeTab === "details" && `${t("conciergeOpinion")} 📋`}
                {activeTab === "compare" && t("compare")}
                {activeTab === "favorites" && t("favorites")}
                {activeTab === "profile" && t("profile")}
                {activeTab === "tourist" && `${t("touristMode")} 🗺️`}
              </h2>
              <p className="text-slate-500 text-xs mt-1 font-sans">
                {activeTab === "home" && t("homeSubtitle")}
                {activeTab === "search" && t("searchSubtitle")}
                {activeTab === "details" && t("detailsSubtitle", selectedRestaurant?.name || "un restaurant")}
                {activeTab === "compare" && t("compareSubtitle")}
                {activeTab === "favorites" && t("favoritesSubtitle")}
                {activeTab === "profile" && t("profileSubtitle")}
                {activeTab === "tourist" && t("touristSubtitle")}
              </p>
            </div>
            {/* Header Mini Metric removed */}
          </div>}

          {/* Tab Pages rendering */}
          {activeTab === "home" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
              id="home_view"
            >
              {/* Top featured banner */}
              <div className="bg-gradient-to-br from-[#1E1B18] via-[#2F2926] to-[#C84D30] rounded-2xl p-6 md:p-8 text-white relative overflow-hidden shadow-sm">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <Sparkles className="w-48 h-48 text-[#FAF8F5]" />
                </div>
                <div className="max-w-2xl relative z-10">
                  <h1 className="text-2.5xl md:text-3xl font-poppins font-bold tracking-tight mb-2 leading-tight text-white">
                    Trouvez le plat dont vous avez envie, près de vous.
                  </h1>
                  <p className="text-sm text-white/80 mb-5 max-w-xl">
                    Vérifiez le prix, la disponibilité, la distance et l’itinéraire avant de vous déplacer.
                  </p>

                  {/* Input Search Block */}
                  <div className="flex flex-col sm:flex-row items-stretch gap-2.5 bg-white p-1.5 rounded-xl border border-slate-200/60 shadow-sm">
                    <div className="flex-1 flex items-center gap-2.5 px-3 py-2 sm:py-0">
                      <Search className="w-4.5 h-4.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Exemple : Je veux du poulet flambé près de moi."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent border-none outline-none text-[#2D2A26] w-full text-xs placeholder:text-slate-400 focus:ring-0"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, 0, [], "Aucune", "", searchOuvertMaintenant, userProfile, true);
                            setActiveTab("search");
                          }
                        }}
                      />
                      <button
                        onClick={startSpeechRecognition}
                        className={`p-1.5 rounded-lg hover:bg-slate-100 transition-colors shrink-0 ${isListening ? "text-red-500 animate-pulse" : "text-slate-400"}`}
                        title="Recherche Vocale"
                      >
                        <Mic className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, 0, [], "Aucune", "", searchOuvertMaintenant, userProfile, true);
                        setActiveTab("search");
                      }}
                      className="bg-[#C84D30] hover:bg-[#b03f26] text-white font-poppins font-semibold text-xs px-5 py-2.5 rounded-lg transition-all shadow-sm shrink-0 cursor-pointer"
                    >
                      {t("findTables")}
                    </button>
                  </div>
                  
                  {/* Filtres Avancés */}
                  <div className="mt-4 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={requestUserLocation}
                        className={`min-h-9 px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 ${userLocation ? "bg-emerald-500/20 border-emerald-300 text-white" : "bg-white/10 border-white/20 text-white hover:bg-white/15"}`}>
                        <Navigation className="w-3.5 h-3.5" />
                        {geoStatus === "loading" ? "Localisation…" : userLocation ? "Position utilisée" : "Utiliser ma position"}
                      </button>
                      <button type="button" onClick={() => setSearchOuvertMaintenant(value => !value)}
                        className={`min-h-9 px-3 py-2 rounded-lg border text-xs font-semibold ${searchOuvertMaintenant ? "bg-white text-[#C84D30] border-white" : "bg-white/10 border-white/20 text-white"}`}>Ouvert maintenant</button>
                      <button type="button" onClick={() => setSearchAvailabilityConfirmed(value => !value)}
                        className={`min-h-9 px-3 py-2 rounded-lg border text-xs font-semibold ${searchAvailabilityConfirmed ? "bg-white text-[#C84D30] border-white" : "bg-white/10 border-white/20 text-white"}`}>Disponibilité confirmée</button>
                      <button type="button" onClick={() => setMaxPrice(maxPrice === 5000 ? "" : 5000)}
                        className={`min-h-9 px-3 py-2 rounded-lg border text-xs font-semibold ${maxPrice === 5000 ? "bg-white text-[#C84D30] border-white" : "bg-white/10 border-white/20 text-white"}`}>Moins de 5 000 FCFA</button>
                      <button type="button" onClick={() => setActiveTab("search")}
                        className="min-h-9 px-3 py-2 rounded-lg border border-white/20 bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5"><SlidersHorizontal className="w-3.5 h-3.5" /> Tous les filtres</button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <label className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">Distance maximale
                        <select disabled={!userLocation} value={searchMaxDistance} onChange={e => setSearchMaxDistance(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-white/20 bg-[#2F2926] px-3 py-2 text-xs text-white disabled:opacity-50">
                          {[2, 5, 10, 15, 25, 50].map(distance => <option key={distance} value={distance}>{distance} km</option>)}
                        </select>
                      </label>
                      <label className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">Commune
                        <input value={searchCommune} onChange={e => setSearchCommune(e.target.value)} placeholder="Ex. Cocody, Marcory" className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-white/40 outline-none" />
                      </label>
                      <label className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">Quartier
                        <input value={searchNeighborhood} onChange={e => setSearchNeighborhood(e.target.value)} placeholder="Ex. Zone 4, Riviera" className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-white/40 outline-none" />
                      </label>
                    </div>
                    {userLocation && <p className="text-[10px] text-white/75">Position détectée : {userLocation.lat.toFixed(4)}, {userLocation.lon.toFixed(4)} · rayon {searchMaxDistance} km.</p>}
                    {(geoStatus === "denied" || geoStatus === "unavailable") && <p role="status" className="text-[10px] text-amber-200">Votre position n’est pas disponible. Choisissez une commune manuellement.</p>}
                  </div>

                  <div className="hidden">
                    <select
                      value={minPrice}
                      onChange={(e) => { setMinPrice(e.target.value === "" ? "" : Number(e.target.value)); setMaxPrice(e.target.value === "" ? "" : Number(e.target.value)); }}
                      className="bg-white/10 text-white border border-white/20 rounded-lg px-3 py-1.5 text-xs font-poppins outline-none focus:border-[#C84D30]"
                    >
                      <option value="" className="text-slate-800">Budget (Tous)</option>
                      <option value="5000" className="text-slate-800">Moins de 5 000 FCFA</option>
                      <option value="15000" className="text-slate-800">Moins de 15 000 FCFA</option>
                      <option value="30000" className="text-slate-800">Moins de 30 000 FCFA</option>
                      <option value="50000" className="text-slate-800">Moins de 50 000 FCFA</option>
                    </select>
                    
                    <select
                      value={searchMinRating}
                      onChange={(e) => setSearchMinRating(Number(e.target.value))}
                      className="bg-white/10 text-white border border-white/20 rounded-lg px-3 py-1.5 text-xs font-poppins outline-none focus:border-[#C84D30]"
                    >
                      <option value={0} className="text-slate-800">Toutes les notes</option>
                      <option value={3.5} className="text-slate-800">⭐ 3.5 et +</option>
                      <option value={4.0} className="text-slate-800">⭐ 4.0 et +</option>
                      <option value={4.5} className="text-slate-800">⭐ 4.5 et +</option>
                    </select>
                  </div>

                </div>
              </div>

              {/* Categorization chips */}
              <div>
                <h4 className="text-[11px] font-poppins font-bold tracking-wider text-slate-500 uppercase mb-3">Plats populaires</h4>
                <div className="flex flex-wrap gap-2">
                  {["Poulet flambé", "Garba", "Poulet braisé", "Poisson braisé", "Placali", "Foutou banane", "Choukouya", "Kedjenou", "Alloco"].map((dish) => (
                    <button
                      key={dish}
                      onClick={() => {
                        setSearchQuery(dish);
                        setSearchPlat(dish);
                        handleSearch(dish, "Toutes", "", "", "", 0, [], "Aucune", dish);
                        setActiveTab("search");
                      }}
                      className="bg-white border border-slate-200 hover:border-[#C84D30]/30 text-xs font-medium px-3.5 py-2 rounded-lg text-slate-700 hover:text-[#C84D30] shadow-sm hover:shadow transition-all cursor-pointer"
                    >
                      🍽️ {dish}
                    </button>
                  ))}
                </div>
              </div>

              {/* Asymmetrical Grid */}
              <div className="grid grid-cols-1 gap-8">
                {/* Large Featured Card (2/3 span) */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-base font-poppins font-bold text-[#1E1B18] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#C84D30]" />
                    {searchPlat ? `Restaurants proposant : ${searchPlat}` : "Meilleurs choix près de vous"}
                  </h3>

                  {loadingRecs ? (
                    <div className="bg-white border border-slate-200/50 rounded-2xl p-4 animate-pulse shadow-sm h-64" />
                  ) : recommendations.some(item => Number(item.match_score || 0) >= 40) ? (
                    (() => {
                      const featured = recommendations.find(item => Number(item.match_score || 0) >= 40)!;
                      const isFav = favIds.includes(featured.id);
                      return (
                        <div
                          className="bg-white border border-slate-200/50 hover:border-[#C84D30]/30 rounded-2xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 flex flex-col sm:flex-row h-[280px] cursor-pointer group"
                          onClick={() => {
                            setSelectedRestaurantId(featured.id);
                            setActiveTab("details");
                          }}
                        >
                          <div className="w-full sm:w-1/2 h-40 sm:h-auto overflow-hidden relative bg-slate-100 shrink-0">
                            <img
                              src={featured.image_url}
                              alt={featured.name}
                              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                            />
                            <div className="absolute top-3 left-3 bg-white/95 px-3 py-1.5 rounded-lg shadow-sm border border-[#B45309]/20 flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-[#B45309] fill-[#B45309]" />
                              <span className="text-[10px] font-poppins font-bold text-[#B45309] tracking-wider">
                                {featured.match_score ?? 0}% · {matchLabel(featured.match_score)}
                              </span>
                            </div>
                          </div>

                          <div className="flex-1 p-5 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-[9px] font-poppins font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded uppercase tracking-wider">
                                  {featured.categories[0]}
                                </span>
                                <span className={`text-[9px] font-poppins font-bold px-2 py-0.5 rounded tracking-wider flex items-center gap-1 ${isRestaurantOpen(featured.horaires) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                  {isRestaurantOpen(featured.horaires) ? "🟢 Ouvert" : "🔴 Fermé"}
                                </span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleFavorite(featured.id, featured.name);
                                  }}
                                  className="text-slate-400 hover:text-[#C84D30] transition-colors cursor-pointer"
                                >
                                  <Heart className={`w-4.5 h-4.5 ${isFav ? "fill-[#C84D30] text-[#C84D30]" : ""}`} />
                                </button>
                              </div>

                              <h4 className="font-poppins font-bold text-[#1E1B18] group-hover:text-[#C84D30] transition-colors text-lg mt-2 leading-snug">
                                {featured.name}
                              </h4>
                              
                              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {[featured.address, featured.city].filter(Boolean).join(", ") || "Adresse partielle"}
                              </p>

                              {featured.specialties && featured.specialties.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2.5 mb-1.5">
                                  {featured.specialties.map((s, idx) => (
                                    <span key={idx} className="text-[9px] font-medium bg-[#C84D30]/5 text-[#C84D30] border border-[#C84D30]/15 px-2 py-0.5 rounded-md">
                                      {s.name}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <p className="text-xs text-slate-650 line-clamp-2 mb-4 leading-relaxed font-sans mt-2">
                                {featured.reviews[0] || "Aucun avis pour le moment."}
                              </p>
                            </div>

                            <div className="border-t border-slate-100 pt-4 flex items-center justify-between text-xs text-slate-500">
                              <div className="flex items-center gap-2 font-mono">
                                <div className="flex items-center text-[#B45309]">
                                  <Star className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]" />
                                  <span className="font-bold ml-1 text-slate-800">{featured.review_count > 0 ? `${featured.stars}/5` : "Aucun avis"}</span>
                                </div>
                                <span>•</span>
                                <span>{formatBudget(featured.price_level)}</span>
                                {featured.distance_km !== undefined && (
                                  <>
                                    <span>•</span>
                                    <span className="text-[#C84D30] font-semibold">{featured.distance_km} km</span>
                                  </>
                                )}
                              </div>
                              <span className="text-[#C84D30] font-poppins font-semibold text-[11px] group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                                Consulter <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-600">
                      Aucun restaurant n’atteint actuellement 40 % de correspondance. Lancez une recherche précise pour obtenir des résultats explicables.
                    </div>
                  )}
                </div>

                <section className="space-y-4" aria-labelledby="nearby-open-title">
                  <h3 id="nearby-open-title" className="text-base font-poppins font-bold text-[#1E1B18] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#C84D30]" /> Restaurants disponibles près de vous
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {recommendations.filter(r => r.open_now === true && Number(r.match_score || 0) >= 40 && (!userLocation || r.distance_km == null || r.distance_km <= searchMaxDistance)).slice(0, 3).map(r => (
                      <button key={`near-${r.id}`} onClick={() => { setSelectedRestaurantId(r.id); setActiveTab("details"); }} className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#C84D30]/30">
                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 rounded px-2 py-1">Ouvert maintenant</span>
                        <strong className="block mt-2 text-sm font-poppins text-slate-800">{r.name}</strong>
                        <span className="block mt-1 text-[10px] text-slate-500">{[r.quartier, r.commune, r.city].filter(Boolean).join(", ") || "Adresse partielle"}{r.distance_km != null ? ` · ${r.distance_km} km` : ""}</span>
                        <span className="block mt-2 text-[10px] font-semibold text-[#B45309]">{r.match_score}% · {matchLabel(r.match_score)}</span>
                      </button>
                    ))}
                    {recommendations.filter(r => r.open_now === true && Number(r.match_score || 0) >= 40).length === 0 && <p className="md:col-span-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500">Aucun horaire vérifié ne permet d’affirmer qu’un restaurant est ouvert actuellement.</p>}
                  </div>
                </section>

                {/* Trends Side List (1/3 span) */}
                <div className="space-y-4">
                  <h3 className="text-base font-poppins font-bold text-[#1E1B18] flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-[#C84D30]" />
                    {t("trends")}
                  </h3>

                  {loadingRecs ? (
                    <div className="space-y-3 animate-pulse">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="bg-white border border-slate-200/50 h-20 rounded-xl" />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {recommendations.filter(r => Number(r.match_score || 0) >= 40).slice(1, 4).map((r) => {
                        const trendCategory = r.open_now === true ? "Disponibles maintenant"
                          : r.review_count > 0 && r.stars >= 4 ? "Les mieux notés"
                          : r.verified_at ? "Confirmés récemment"
                          : userLocation && r.distance_km != null ? "Tendances près de vous"
                          : "Les plus recherchés";
                        return (
                          <div
                            key={r.id}
                            data-testid="home-recommendation"
                            className="bg-white border border-slate-200/50 hover:border-[#C84D30]/20 rounded-xl p-3 shadow-sm hover:shadow transition-all duration-200 flex gap-3 cursor-pointer group"
                            onClick={() => {
                              setSelectedRestaurantId(r.id);
                              setActiveTab("details");
                            }}
                          >
                            <img
                              src={r.image_url}
                              alt={r.name}
                              className="w-16 h-16 rounded-lg object-cover shrink-0 bg-slate-100"
                            />
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[8px] font-poppins font-bold text-slate-400 uppercase tracking-wider block">
                                    {trendCategory}
                                  </span>
                                  <span className="text-[9px] font-poppins font-bold text-[#B45309] bg-[#B45309]/5 px-1.5 py-0.5 rounded border border-[#B45309]/20">
                                    {r.match_score}%
                                  </span>
                                </div>
                                <h4 className="font-poppins font-semibold text-xs text-[#1E1B18] group-hover:text-[#C84D30] transition-colors line-clamp-1 mt-0.5">
                                  {r.name}
                                </h4>
                                {r.specialties && r.specialties.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {r.specialties.slice(0, 1).map((s, idx) => (
                                      <span key={idx} className="text-[8px] font-medium text-[#C84D30] truncate max-w-full">
                                        🍽️ {s.name}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mt-1">
                                <span className="flex items-center text-[#B45309]">
                                  <Star className="w-3.5 h-3.5 text-[#B45309]" /> <span className="font-bold ml-0.5 text-slate-800">{ratingLabel(r)}</span>
                                </span>
                                <span>{formatBudget(r.price_level)}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <section className="rounded-2xl border border-[#C84D30]/15 bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div><h3 className="font-poppins font-bold text-slate-800">Assistant O’gust</h3><p className="text-xs text-slate-500 mt-1">Décrivez librement le plat, le lieu et votre budget. Les résultats resteront liés aux données disponibles.</p></div>
                <button onClick={() => { setActiveTab("search"); setTimeout(() => chatInputRef.current?.focus(), 100); }} className="min-h-11 rounded-xl bg-[#C84D30] px-5 py-2.5 text-xs font-bold text-white">Discuter avec le concierge</button>
              </section>
            </motion.div>
          )}

          {activeTab === "search" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
              id="search_view"
            >
              {/* Main Search Panel */}
              <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row gap-2.5">
                  <div className="flex-1 flex items-center gap-2.5 bg-slate-55 border border-slate-200 px-4 py-2.5 rounded-xl focus-within:ring-1 focus-within:ring-[#C84D30] focus-within:border-[#C84D30] transition-all">
                    <Search className="w-4.5 h-4.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Rechercher par mot-clé, spécialité... (Ex: 'Poisson braisé', 'Plateau')"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-transparent border-none outline-none text-[#2D2A26] w-full text-xs placeholder:text-slate-400 focus:ring-0"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleSearch();
                        }
                      }}
                    />
                    <button
                      onClick={startSpeechRecognition}
                      className={`p-1.5 rounded-lg hover:bg-slate-150 transition-colors shrink-0 ${isListening ? "text-red-500 animate-pulse" : "text-slate-400"}`}
                      title="Recherche Vocale"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleResetFilters}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer font-poppins"
                    >
                      Réinitialiser
                    </button>
                    <button
                      onClick={() => handleSearch()}
                      className="bg-[#C84D30] hover:bg-[#b03f26] text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer font-poppins"
                    >
                      Appliquer {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 border-t border-slate-100 pt-3">
                  <label className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">Plat recherché
                    <input value={searchPlat} onChange={e => setSearchPlat(e.target.value)} placeholder="Ex : garba" className="mt-1 block w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs text-slate-800" />
                  </label>
                  <label className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">Distance maximale
                    <select value={searchMaxDistance} onChange={e => setSearchMaxDistance(Number(e.target.value))} className="mt-1 block w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs text-slate-800">
                      {[2,5,10,15,25,50].map(distance => <option key={distance} value={distance}>{distance} km</option>)}
                    </select>
                  </label>
                  <button type="button" onClick={requestUserLocation} className="mt-4 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"><Navigation className="inline w-3.5 h-3.5 mr-1" />{userLocation ? "Position utilisée" : "Utiliser ma position"}</button>
                  <button type="button" onClick={() => setSearchOuvertMaintenant(value => !value)} className={`mt-4 rounded-lg border px-3 py-2 text-xs font-semibold ${searchOuvertMaintenant ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-700"}`}>Ouvert maintenant</button>
                  <button type="button" onClick={() => setSearchAvailabilityConfirmed(value => !value)} className={`mt-4 rounded-lg border px-3 py-2 text-xs font-semibold ${searchAvailabilityConfirmed ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-700"}`}>Disponible maintenant</button>
                </div>

                {/* Sub-filters grid (5 Columns) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4 pt-3 border-t border-slate-100 text-xs">
                  {/* City selector */}
                  <div className="space-y-1.5">
                    <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Ville</label>
                    <div className="relative">
                      <select
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                        className="w-full bg-slate-55 border border-slate-250 rounded-lg px-2.5 py-2 font-medium text-slate-800 outline-none appearance-none pr-8 cursor-pointer text-xs"
                      >
                        <option value="Toutes">Toutes les villes</option>
                        <option value="Abidjan">Abidjan</option>
                        <option value="Assinie">Assinie</option>
                        <option value="Yamoussoukro">Yamoussoukro</option>
                        <option value="San Pedro">San Pedro</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Commune</label>
                    <input type="text" placeholder="Ex: Cocody, Marcory" value={searchCommune} onChange={(e) => setSearchCommune(e.target.value)}
                      className="w-full bg-slate-55 border border-slate-250 rounded-lg px-2.5 py-2 font-medium text-slate-800 outline-none placeholder:text-slate-400 text-xs" />
                  </div>

                  {/* Neighborhood */}
                  <div className="space-y-1.5">
                    <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Quartier</label>
                    <input
                      type="text"
                      placeholder="Ex: Zone 4, Cocody..."
                      value={searchNeighborhood}
                      onChange={(e) => setSearchNeighborhood(e.target.value)}
                      className="w-full bg-slate-55 border border-slate-250 rounded-lg px-2.5 py-2 font-medium text-slate-800 outline-none placeholder:text-slate-400 text-xs"
                    />
                  </div>

                  {/* Min Rating */}
                  <div className="space-y-1.5">
                    <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Note minimale</label>
                    <div className="relative">
                      <select
                        value={searchMinRating}
                        onChange={(e) => setSearchMinRating(parseFloat(e.target.value))}
                        className="w-full bg-slate-55 border border-slate-250 rounded-lg px-2.5 py-2 font-medium text-slate-800 outline-none appearance-none pr-8 cursor-pointer text-xs"
                      >
                        <option value="0">Toutes les notes</option>
                        <option value="3.5">★ 3.5 ou plus</option>
                        <option value="4.0">★ 4.0 ou plus</option>
                        <option value="4.5">★ 4.5 ou plus</option>
                        <option value="4.8">★ 4.8 ou plus</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
                    </div>
                  </div>

                  {/* Special Occasion */}
                  <div className="space-y-1.5">
                    <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Occasion spéciale</label>
                    <div className="relative">
                      <select
                        value={selectedOccasion}
                        onChange={(e) => {
                          setSelectedOccasion(e.target.value);
                          handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, searchMinRating, searchCategories, e.target.value);
                        }}
                        className="w-full bg-slate-55 border border-slate-250 rounded-lg px-2.5 py-2 font-medium text-slate-800 outline-none appearance-none pr-8 cursor-pointer text-xs"
                      >
                        <option value="Aucune">Aucune occasion</option>
                        <option value="❤️ Dîner romantique">❤️ Dîner romantique</option>
                        <option value="👪 En famille">👪 En famille</option>
                        <option value="👥 Entre amis">👥 Entre amis</option>
                        <option value="💼 Déjeuner professionnel">💼 Déjeuner professionnel</option>
                        <option value="🎂 Anniversaire">🎂 Anniversaire</option>
                        <option value="☕ Café">☕ Café</option>
                        <option value="🍹 Sortie">🍹 Sortie</option>
                        <option value="✨ Gastronomique">✨ Gastronomique</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
                    </div>
                  </div>

                  {/* Budget Level checkboxes */}
                  <div className="space-y-1.5">
                    <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Budget ciblé (F CFA)</label>
                    <div className="flex gap-2 items-center">
                      <div className="relative flex-1">
                        <input
                          type="number"
                          placeholder="Min"
                          value={minPrice}
                          onChange={(e) => {
                            const val = e.target.value === "" ? "" : Number(e.target.value);
                            setMinPrice(val);
                            handleSearch(searchQuery, selectedCity, searchNeighborhood, val, maxPrice, searchMinRating, searchCategories, selectedOccasion);
                          }}
                          className="w-full bg-slate-55 border border-slate-250 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 outline-none text-xs placeholder:text-slate-400"
                        />
                      </div>
                      <span className="text-slate-400 text-xs">—</span>
                      <div className="relative flex-1">
                        <input
                          type="number"
                          placeholder="Max"
                          value={maxPrice}
                          onChange={(e) => {
                            const val = e.target.value === "" ? "" : Number(e.target.value);
                            setMaxPrice(val);
                            handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, val, searchMinRating, searchCategories, selectedOccasion);
                          }}
                          className="w-full bg-slate-55 border border-slate-250 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 outline-none text-xs placeholder:text-slate-400"
                        />
                      </div>
                    </div>
                    <div className="flex gap-1.5 mt-2">
                      {[
                        { label: "≤ 15k F", min: "", max: 15000 },
                        { label: "15k - 30k F", min: 15000, max: 30000 },
                        { label: "≥ 30k F", min: 30000, max: "" }
                      ].map((chip) => {
                        const active = minPrice === chip.min && maxPrice === chip.max;
                        return (
                          <button
                            key={chip.label}
                            onClick={() => {
                              const newMin = (active ? "" : chip.min) as number | "";
                              const newMax = (active ? "" : chip.max) as number | "";
                              setMinPrice(newMin);
                              setMaxPrice(newMax);
                              handleSearch(searchQuery, selectedCity, searchNeighborhood, newMin, newMax, searchMinRating, searchCategories, selectedOccasion);
                            }}
                            className={`flex-1 py-1 rounded-md text-[9px] font-semibold transition-all cursor-pointer border ${
                              active
                                ? "bg-[#C84D30]/10 border-[#C84D30] text-[#C84D30]"
                                : "bg-slate-55 border-slate-200 text-slate-500 hover:border-slate-350"
                            }`}
                          >
                            {chip.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <button type="button" onClick={() => setAdvancedFiltersOpen(value => !value)} className="text-left text-xs font-bold text-[#C84D30]">
                  {advancedFiltersOpen ? "Masquer les filtres avancés" : "Filtres avancés"}
                </button>
                {/* Diet & Payment Options */}
                <div className={`${advancedFiltersOpen ? "" : "hidden"} pt-3 border-t border-slate-100 space-y-2`}>
                  <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Préférences & Paiements</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: 'requireHalal', label: 'Halal', emoji: '🕌' },
                      { key: 'requireVegetarian', label: 'Végétarien', emoji: '🥗' },
                      { key: 'requireVegan', label: 'Vegan', emoji: '🌱' },
                      { key: 'requireCard', label: 'Carte Bancaire', emoji: '💳' },
                      { key: 'requireMobileMoney', label: 'Mobile Money', emoji: '📱' },
                    ].map((pref) => {
                      const active = userProfile[pref.key as keyof UserProfile] === true;
                      return (
                        <button
                          key={pref.key}
                          onClick={() => {
                            const newProfile = { ...userProfile, [pref.key]: !active };
                            setUserProfile(newProfile);
                            handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, searchMinRating, searchCategories, selectedOccasion, newProfile);
                          }}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-semibold transition-all border cursor-pointer ${
                            active
                              ? "bg-green-50 border-green-200 text-green-700"
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-350"
                          }`}
                        >
                          <span>{pref.emoji}</span>
                          <span>{pref.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Categories strip */}
                <div className={`${advancedFiltersOpen ? "" : "hidden"} pt-3 border-t border-slate-100 space-y-3`}>
                  <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-3 items-end">
                    <label className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">Distance maximale
                      <select disabled={!userLocation} value={searchMaxDistance} onChange={e => setSearchMaxDistance(Number(e.target.value))} className="mt-1 block w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs text-slate-800 disabled:opacity-50">
                        {[2,5,10,15,25,50].map(distance => <option key={distance} value={distance}>{distance} km</option>)}
                      </select>
                    </label>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-500 mb-1.5">Équipements et services confirmés</label>
                      <div className="flex flex-wrap gap-2">
                        {[
                          ['wifi','Wi-Fi'],['parking','Parking'],['climatisation','Climatisation'],['terrasse','Terrasse'],
                          ['livraison','Livraison'],['vente_a_emporter','À emporter'],['reservation','Réservation']
                        ].map(([key,label]) => {
                          const active = requiredFeatures.includes(key);
                          return <button key={key} onClick={() => setRequiredFeatures(active ? requiredFeatures.filter(value => value !== key) : [...requiredFeatures, key])}
                            className={`px-2.5 py-1.5 rounded-full border text-[10px] font-semibold ${active ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>{label}</button>;
                        })}
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400">Un critère inconnu n’est jamais considéré comme satisfait. {!userLocation && "Autorisez la position pour appliquer un rayon de distance."}</p>
                </div>

                {/* Categories strip */}
                <div className={`${advancedFiltersOpen ? "" : "hidden"} pt-3 border-t border-slate-100 space-y-2`}>
                  <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Styles culinaires</label>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES_LIST.map((cat) => {
                      const active = searchCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          onClick={() => {
                            const updated = active
                              ? searchCategories.filter(c => c !== cat)
                              : [...searchCategories, cat];
                            setSearchCategories(updated);
                            handleSearch(searchQuery, selectedCity, searchNeighborhood, minPrice, maxPrice, searchMinRating, updated, selectedOccasion);
                          }}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-poppins font-medium transition-all cursor-pointer ${
                            active
                              ? "bg-[#C84D30]/10 border-[#C84D30]/30 text-[#C84D30] font-semibold"
                              : "bg-slate-55 border-slate-200 text-slate-500 hover:border-slate-350"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {activeCriteria.length > 0 && (
                <div className="bg-white border border-slate-200/60 rounded-2xl p-3.5 shadow-sm" aria-label="Critères actifs">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <p className="text-[10px] uppercase tracking-wider font-poppins font-bold text-slate-500">Critères compris et appliqués</p>
                    <button onClick={handleResetFilters} className="text-[10px] font-semibold text-[#C84D30] hover:underline">Tout effacer</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeCriteria.map(criterion => (
                      <button key={criterion.key} onClick={criterion.remove} title={`Retirer ${criterion.label}`} className="inline-flex items-center gap-1.5 rounded-full border border-[#C84D30]/25 bg-[#C84D30]/5 px-2.5 py-1.5 text-[10px] font-semibold text-[#9f3b24] hover:bg-[#C84D30]/10">
                        <span>{criterion.label}</span><X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chatbot & Map Split Pane */}
              <div className="grid grid-cols-1 gap-4">
                <button type="button" onClick={() => setConciergeOpen(value => !value)} className="justify-self-start rounded-xl border border-[#C84D30]/20 bg-white px-4 py-2 text-xs font-bold text-[#C84D30]">
                  <MessageSquare className="inline w-4 h-4 mr-1" />{conciergeOpen ? "Fermer le concierge" : "Demander au concierge"}
                </button>
                {/* Chatbot Column (1/3 span) */}
                {conciergeOpen && <div className="bg-white border border-slate-200/50 rounded-2xl p-4 shadow-sm flex flex-col h-[340px] max-w-xl">
                  <h4 className="font-poppins font-bold text-sm text-[#1E1B18] border-b border-slate-100 pb-2 mb-2.5 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-[#C84D30]" />
                    Concierge Intelligent O'gust
                  </h4>
                  
                  {/* Messages container */}
                  <div className="flex-1 overflow-y-auto space-y-3 p-1.5">
                    {chatHistory.map((msg, idx) => (
                      <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[90%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-[#C84D30] text-white'
                            : 'bg-slate-50 border border-slate-200 text-slate-750 font-sans whitespace-pre-line'
                        }`}>
                          {msg.content}
                        </div>
                      </div>
                    ))}
                    {loadingChat && (
                      <div className="flex justify-start">
                        <div className="bg-slate-50 border border-slate-200 text-slate-500 rounded-xl px-3 py-2 text-xs flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-[#C84D30] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                          <span className="w-1.5 h-1.5 bg-[#C84D30] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                          <span className="w-1.5 h-1.5 bg-[#C84D30] rounded-full animate-bounce"></span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>


                  {/* Send Input */}
                  <div className="flex items-center gap-2 border-t border-slate-100 pt-2.5 mt-1.5">
                    <input
                      ref={chatInputRef}
                      type="text"
                      placeholder="Discuter avec le concierge..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                      className="flex-1 bg-slate-55 border border-slate-200 rounded-lg px-2.5 py-2 text-xs outline-none focus:border-[#C84D30] transition-colors"
                    />
                    <button
                      aria-label="Envoyer le message au concierge"
                      onClick={() => handleSendChatMessage()}
                      disabled={loadingChat || !chatInput.trim()}
                      className="bg-[#C84D30] hover:bg-[#b03f26] text-white p-2 rounded-lg transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>}

                {/* Map & Results Column (2/3 span) */}
                <div className="flex flex-col gap-4">
                  {/* Map area */}
                  <div className="bg-white border border-slate-200/50 rounded-2xl overflow-hidden shadow-sm h-[320px] relative">
                    <div id="react-map" style={{ width: "100%", height: "100%", zIndex: 1 }} />
                  </div>

                  {/* Metrics & Performance Strip */}
                  {false && searchMetrics && (
                    <div className="bg-white border border-slate-200/50 rounded-xl p-3.5 flex flex-wrap items-center justify-between text-[10px] text-slate-500 font-mono shadow-sm gap-2">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-slate-400" /> Latence: <b>{searchMetrics.latencyMs} ms</b></span>
                      <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-slate-400" /> Moteur: <b>{searchMetrics.aiTriggered ? "RAG Vectoriel Gemini" : "Index local"}</b></span>
                      <span className="flex items-center gap-1"><Gauge className="w-3 h-3 text-slate-400" /> nDCG@5: <b>{metricLabel(searchMetrics.ndcgScore)}</b></span>
                      <span className="flex items-center gap-1"><Percent className="w-3 h-3 text-slate-400" /> Diversité@5: <b>{searchMetrics.diversityAtK == null ? "À évaluer" : `${(searchMetrics.diversityAtK * 100).toFixed(1)}%`}</b></span>
                    </div>
                  )}

                  {/* Search results list */}
                  <div className="space-y-3.5">
                    {searchError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">{searchError}</div>}
                    {searchNotice && (
                      <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                        <strong>Aucun résultat exact.</strong> {searchNotice}
                      </div>
                    )}
                    {loading ? (
                      <div role="status" className="bg-white border border-slate-200/50 rounded-xl h-24 animate-pulse flex items-center justify-center text-xs text-slate-500">Recherche des restaurants proposant ce plat…</div>
                    ) : restaurants.length === 0 ? (
                      <div className="text-center py-8 px-5 bg-white border border-slate-200/50 rounded-xl space-y-3">
                        <div className="w-10 h-10 mx-auto rounded-full bg-amber-50 text-amber-700 flex items-center justify-center"><Search className="w-4.5 h-4.5" /></div>
                        <div><p className="text-sm font-poppins font-bold text-slate-700">Aucun restaurant vérifié ne propose actuellement ce plat dans cette zone.</p><p className="text-xs text-slate-400 mt-1">Élargissez la recherche ou consultez séparément les résultats à confirmer.</p></div>
                        <div className="flex flex-wrap justify-center gap-2">
                          <button onClick={() => { setSearchMaxDistance(Math.min(50, searchMaxDistance + 10)); setTimeout(() => void handleSearch(), 0); }} className="rounded-full border border-amber-200 px-3 py-1.5 text-[10px] font-semibold">Élargir la distance</button>
                          <button onClick={() => { setMaxPrice(""); setTimeout(() => void handleSearch(), 0); }} className="rounded-full border border-amber-200 px-3 py-1.5 text-[10px] font-semibold">Retirer le budget</button>
                          <button onClick={() => { setSearchCommune(""); setTimeout(() => void handleSearch(), 0); }} className="rounded-full border border-amber-200 px-3 py-1.5 text-[10px] font-semibold">Commune voisine</button>
                          {resultGroups.probable.length > 0 && <button onClick={() => { setVisibleResultGroup("probable"); setRestaurants(resultGroups.probable); }} className="rounded-full bg-[#C84D30] px-3 py-1.5 text-[10px] font-semibold text-white">Résultats à confirmer ({resultGroups.probable.length})</button>}
                          {resultGroups.leads.length > 0 && <button onClick={() => { setVisibleResultGroup("leads"); setRestaurants(resultGroups.leads); }} className="rounded-full border border-slate-300 px-3 py-1.5 text-[10px] font-semibold">Pistes à vérifier ({resultGroups.leads.length})</button>}
                          <button onClick={() => setConciergeOpen(true)} className="rounded-full border border-slate-300 px-3 py-1.5 text-[10px] font-semibold">Demander à l’assistant</button>
                          <button onClick={() => showToast("Alerte enregistrée sur cet appareil.")} className="rounded-full border border-slate-300 px-3 py-1.5 text-[10px] font-semibold">Créer une alerte</button>
                        </div>
                        {activeCriteria.length > 0 && <div className="flex flex-wrap justify-center gap-2 pt-1">
                          {activeCriteria.slice(0, 6).map(criterion => <button key={`empty-${criterion.key}`} onClick={criterion.remove} className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-semibold text-amber-800 hover:bg-amber-100">Retirer « {criterion.label} »</button>)}
                        </div>}
                        {activeCriteria.length === 0 && <button onClick={() => { setSearchQuery(""); void handleSearch(""); }} className="text-xs font-semibold text-[#C84D30] hover:underline">Afficher les restaurants disponibles</button>}
                      </div>
                    ) : (<>
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3">
                        <strong className="text-xs text-slate-800">{visibleResultGroup === "confirmed" ? "Résultats confirmés" : visibleResultGroup === "probable" ? "Résultats probablement pertinents — à confirmer" : "Pistes à vérifier"}</strong>
                        <div className="flex gap-3">
                          {resultGroups.confirmed.length > 0 && <button onClick={() => { setVisibleResultGroup("confirmed"); setRestaurants(resultGroups.confirmed); }} className="text-[10px] font-semibold text-emerald-700">Confirmés ({resultGroups.confirmed.length})</button>}
                          {resultGroups.probable.length > 0 && <button onClick={() => { setVisibleResultGroup("probable"); setRestaurants(resultGroups.probable); }} className="text-[10px] font-semibold text-amber-700">À confirmer ({resultGroups.probable.length})</button>}
                          {resultGroups.leads.length > 0 && <button onClick={() => { setVisibleResultGroup("leads"); setRestaurants(resultGroups.leads); }} className="text-[10px] font-semibold text-slate-600">Pistes ({resultGroups.leads.length})</button>}
                        </div>
                      </div>
                      {restaurants.map((r) => {
                        const isFav = favIds.includes(r.id);
                        const dataConfidence = r.data_confidence ?? r.breakdown?.donnees ?? 0;
                        const confidenceLabel = dataConfidence >= 80 ? "Confirmé et très pertinent" : dataConfidence >= 60 ? "Pertinent" : dataConfidence >= 40 ? "À confirmer" : "Piste à vérifier";
                        
                        // Find matching plat if searchPlat is defined
                        let matchingPlat = null;
                        if (searchPlat && r.menu) {
                          matchingPlat = r.menu.find((p: any) => p.nom.toLowerCase().includes(searchPlat.toLowerCase()));
                        }

                        return (
                          <div
                            key={r.id}
                            data-testid="restaurant-result"
                            data-restaurant-id={r.id}
                            className="bg-white border border-slate-200/50 hover:border-[#C84D30]/20 rounded-xl p-4 flex flex-col md:flex-row gap-4 shadow-sm hover:shadow transition-all cursor-pointer group"
                            onClick={() => {
                              const marker = mapMarkers.find((item: any) => item._restaurantId === r.id);
                              if (marker) {
                                mapInstance?.setView(marker.getLatLng(), Math.max(mapInstance?.getZoom?.() || 12, 14));
                                marker.openPopup();
                              }
                            }}
                          >
                            <div className="w-full md:w-44 h-36 md:h-auto rounded-lg overflow-hidden bg-slate-100 shrink-0 relative">
                              <img src={matchingPlat?.photoUrl || r.image_url || "/assets/restaurant-placeholder.svg"} alt={matchingPlat ? `${matchingPlat.nom} chez ${r.name}` : r.name} className="w-full h-full object-cover" />
                              {!matchingPlat?.photoUrl && r.photo_count === 0 && <span className="absolute inset-x-2 bottom-2 rounded bg-black/65 px-2 py-1 text-center text-[9px] text-white">Photo bientôt disponible</span>}
                            </div>
                            <div className="flex-1 flex flex-col justify-between">
                              <div>
                                <div className="flex items-start justify-between">
                                  <div>
                                    {matchingPlat ? (
                                      <>
                                        <h4 className="font-poppins font-bold text-lg text-[#1E1B18] group-hover:text-[#C84D30] transition-colors leading-tight">
                                          {matchingPlat.nom}
                                        </h4>
                                        <h5 className="font-poppins font-medium text-xs text-slate-500 mt-0.5">Chez {r.name}</h5>
                                      </>
                                    ) : (
                                      <h5 className="font-poppins font-bold text-[#1E1B18] text-base group-hover:text-[#C84D30] transition-colors">{r.name}</h5>
                                    )}
                                  </div>
                                  <div className="flex flex-col items-end gap-1 shrink-0">
                                    <span className="font-poppins font-bold text-[#C84D30] text-sm bg-[#C84D30]/5 px-2 py-1 rounded-md border border-[#C84D30]/10">
                                      {matchingPlat
                                        ? (matchingPlat.prixActuel == null ? "Prix à confirmer" : `${matchingPlat.prixActuel.toLocaleString("fr-FR")} FCFA`)
                                        : formatBudget(r.price_level)}
                                    </span>
                                    <span title={r.missing_fields?.length ? `Informations manquantes : ${r.missing_fields.join(', ')}` : "Fiche bien renseignée"} className={`text-[9px] font-bold px-2 py-1 rounded-md border ${dataConfidence >= 70 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : dataConfidence >= 45 ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-slate-100 text-slate-600 border-slate-200"}`}>
                                      {confidenceLabel} · {dataConfidence}%
                                    </span>
                                  </div>
                                </div>
                                
                                <div className="flex flex-wrap items-center gap-2 mt-2">
                                  <span className="text-[11px] text-slate-600 flex items-center gap-1 font-medium">
                                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {r.quartier || r.commune || r.city}
                                  </span>
                                  {r.distance_km !== undefined && (
                                    <span className="text-[11px] font-mono text-[#B45309] bg-[#B45309]/10 px-1.5 py-0.5 rounded">
                                      À {r.distance_km} km
                                    </span>
                                  )}
                                  <span title={r.opening_status_reason || "Statut non déterminé"} className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider border ${r.open_now === true ? "bg-green-100 text-green-700 border-green-200" : r.open_now === false ? "bg-red-50 text-red-700 border-red-200" : "bg-slate-100 text-slate-500 border-slate-200"}`}>
                                    {r.open_now === true ? "Ouvert maintenant" : r.open_now === false ? "Fermé" : (r.horaires ? "Ouverture à confirmer" : "Horaires inconnus")}
                                  </span>
                                </div>

                                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-500">
                                  <span>{r.address || "Adresse partielle"}</span>
                                  <span>Point de repère à confirmer</span>
                                  {r.distance_km !== undefined && <span>≈ {Math.max(5, Math.round(r.distance_km * 3))} min en voiture</span>}
                                  <span>{r.review_count > 0 ? `${r.stars}/5 · ${r.review_count} avis` : "Aucun avis pour le moment"}</span>
                                </div>
                                
                                {matchingPlat && (
                                  <div className="mt-3 bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5">
                                        <div className={`w-2 h-2 rounded-full ${['DISPONIBLE', 'CONFIRME_AUJOURDHUI'].includes(matchingPlat.disponibilite) ? 'bg-green-500' : 'bg-amber-500'}`} />
                                        <span className="text-[11px] font-bold text-slate-700">
                                          {availabilityLabel(matchingPlat.disponibilite)}
                                        </span>
                                      </div>
                                      <span className="text-[9px] text-slate-400 italic">
                                        {confirmationLabel(matchingPlat.derniereConfirmation)}
                                      </span>
                                    </div>
                                  </div>
                                )}
                              </div>
                              
                              <div className="flex flex-col xl:flex-row xl:justify-between xl:items-center gap-3 mt-3 pt-3 border-t border-slate-100">
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    disabled={!r.telephone}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (r.telephone) {
                                        void recordExternalReservation(r.id, matchingPlat?.id, "phone");
                                        window.location.href = `tel:${String(r.telephone).replace(/[^\d+]/g, '')}`;
                                      }
                                    }}
                                    className="flex items-center gap-1.5 text-[10px] font-bold bg-blue-50 text-blue-700 px-2.5 py-1.5 rounded-lg border border-blue-100 disabled:opacity-40 disabled:cursor-not-allowed"
                                  >
                                    Appeler
                                  </button>
                                  <button
                                    disabled={!r.whatsapp && !r.telephone}
                                    onClick={async (e) => {
                                      e.stopPropagation();
                                      const phone = r.whatsapp || r.telephone;
                                      if (!phone) {
                                        showToast("Aucun contact WhatsApp vérifié pour cet établissement.");
                                        return;
                                      }
                                      const text = matchingPlat 
                                        ? `Bonjour, je souhaite venir aujourd'hui. Le ${matchingPlat.nom} est-il toujours disponible et à quel prix s'il vous plaît ?` 
                                        : `Bonjour, avez-vous une table de disponible aujourd'hui ?`;
                                      await recordExternalReservation(r.id, matchingPlat?.id, "whatsapp");
                                      window.open(`https://wa.me/${String(phone).replace(/[^\d]/g, '')}?text=${encodeURIComponent(text)}`, '_blank');
                                    }}
                                    className="flex items-center gap-1.5 text-[10px] font-bold bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 px-2.5 py-1.5 rounded-lg transition-colors border border-[#25D366]/20 disabled:opacity-40 disabled:cursor-not-allowed"
                                  >
                                    WhatsApp
                                  </button>
                                  <button
                                    disabled={!Number.isFinite(Number(r.latitude)) || !Number.isFinite(Number(r.longitude))}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (!Number.isFinite(Number(r.latitude)) || !Number.isFinite(Number(r.longitude))) { showToast("Coordonnées indisponibles pour cet établissement."); return; }
                                      if (window.confirm("Nous vous conseillons de confirmer la disponibilité du plat avant de vous déplacer. Ouvrir l’itinéraire ?")) {
                                        window.open(`https://www.google.com/maps/dir/?api=1&destination=${r.latitude},${r.longitude}`, '_blank');
                                      }
                                    }}
                                    className="flex items-center gap-1.5 text-[10px] font-bold bg-[#1E1B18]/5 text-[#1E1B18] hover:bg-[#1E1B18]/10 px-2.5 py-1.5 rounded-lg transition-colors border border-slate-200 disabled:opacity-40"
                                  >
                                    <MapPin className="w-3 h-3" /> Itinéraire
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); void reportIncorrectData(r, matchingPlat?.id); }}
                                    className="flex items-center gap-1.5 text-[10px] font-bold bg-amber-50 text-amber-800 px-2.5 py-1.5 rounded-lg border border-amber-100"
                                  >
                                    Signaler
                                  </button>
                                  <button onClick={(e) => { e.stopPropagation(); setSelectedRestaurantId(r.id); setActiveTab("details"); }}
                                    className="text-[10px] font-bold bg-slate-50 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200">Détails</button>
                                  <button onClick={(e) => { e.stopPropagation(); handleToggleFavorite(r.id, r.name); }}
                                    className="text-[10px] font-bold bg-rose-50 text-rose-700 px-2.5 py-1.5 rounded-lg border border-rose-100">{isFav ? "Retirer des favoris" : "Favoris"}</button>
                                  <button onClick={(e) => { e.stopPropagation(); setCompareId1(r.id); setActiveTab("compare"); }}
                                    className="text-[10px] font-bold bg-violet-50 text-violet-700 px-2.5 py-1.5 rounded-lg border border-violet-100">Comparer</button>
                                </div>
                                <div className="flex items-center gap-3">
                                  {r.match_score && (
                                    <span title="Pertinence ajustée selon la complétude des informations" className="text-[#B45309] font-bold text-xs">Pertinence {r.match_score}% · {matchLabel(r.match_score)}</span>
                                  )}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleFavorite(r.id, r.name);
                                    }}
                                    className="text-slate-400 hover:text-[#C84D30] cursor-pointer"
                                  >
                                    <Heart className={`w-4.5 h-4.5 ${isFav ? "fill-[#C84D30] text-[#C84D30]" : ""}`} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}</>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* --- DETAILS TAB --- */}
          {activeTab === "details" && !selectedRestaurant && (
            <div className="flex flex-col items-center justify-center h-96 text-slate-500 bg-white rounded-2xl border border-slate-200 shadow-sm mt-8 animate-fadeIn">
              <Sparkles className="w-12 h-12 text-[#C84D30]/40 mb-4" />
              <p className="text-lg font-poppins font-medium text-slate-600">Aucun restaurant sélectionné</p>
              <p className="text-sm mt-2 text-center max-w-md">
                Retournez à l'Accueil ou lancez une Recherche pour choisir une table et découvrir l'avis détaillé de notre Concierge.
              </p>
              <button onClick={() => setActiveTab("home")} className="mt-6 bg-[#1E1B18] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#C84D30] transition-colors">
                Retour à l'Accueil
              </button>
            </div>
          )}

          {activeTab === "details" && selectedRestaurant && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
              id="details_view"
            >
              {/* Cover showcase */}
              <div className="bg-white border border-slate-200/50 rounded-2xl overflow-hidden shadow-sm">
                <div className="h-64 relative bg-slate-100">
                  <img src={selectedRestaurant.image_url} alt={selectedRestaurant.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B18]/60 via-transparent to-transparent" />
                  
                  {/* Floating Content Over Cover */}
                  <div className="absolute bottom-5 left-5 text-white">
                    <span className="bg-[#C84D30] text-white text-[9px] font-poppins font-bold tracking-wider uppercase px-2.5 py-1 rounded-md">
                      Cuisine {selectedRestaurant.categories[0]}
                    </span>
                    <h3 className="text-2.5xl font-poppins font-bold tracking-tight mt-2 text-white">{selectedRestaurant.name}</h3>
                    <p className="text-xs text-slate-200 flex items-center gap-1 mt-1 font-sans">
                      <MapPin className="w-3.5 h-3.5 text-slate-300" /> {selectedRestaurant.address}, {selectedRestaurant.city}
                    </p>
                    <p className="text-[9px] text-slate-200 mt-1">
                      Source : {selectedRestaurant.sources?.[0]?.name || selectedRestaurant.source || "Non renseignée"} · {selectedRestaurant.verification_status === "unverified" ? "non vérifié" : "vérifié"}
                    </p>
                  </div>

                  {/* Affinity Score Box */}
                  <div className="absolute bottom-5 right-5 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-[#B45309]/30 shadow-sm text-center">
                    <p className="text-[9px] font-poppins font-bold text-slate-400 uppercase tracking-wider">Pertinence ajustée</p>
                    <h4 className="text-xl font-poppins font-bold text-[#B45309]">
                      {selectedRestaurant.match_score != null ? `${selectedRestaurant.match_score}%` : "Non calculée"}
                    </h4>
                  </div>
                </div>

                {/* KPI Metrics Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 bg-white text-center p-5 text-xs text-slate-650">
                  <div className="py-1">
                    <span className="text-[9px] font-poppins font-bold text-slate-400 uppercase tracking-wider block mb-1">Note</span>
                    {selectedRestaurant.review_count > 0 && selectedRestaurant.stars > 0 ? <div className="flex items-center justify-center gap-1 text-slate-800"><Star className="w-4 h-4 text-[#B45309] fill-[#B45309]" /><strong className="text-base font-bold text-[#1E1B18]">{selectedRestaurant.stars}</strong><span className="text-[10px] text-slate-400">/ 5</span></div> : <strong className="text-xs text-slate-400">Non disponible</strong>}
                  </div>
                  <div className="py-1 pt-3 sm:pt-1">
                    <span className="text-[9px] font-poppins font-bold text-slate-400 uppercase tracking-wider block mb-1">Rapport Q/P</span>
                    <strong className="text-base font-bold text-[#C84D30]">
                      {selectedRestaurant.review_count > 0 && selectedRestaurant.stars > 0 && selectedRestaurant.avg_price ? `${(selectedRestaurant.stars / (selectedRestaurant.avg_price / 10000)).toFixed(1)} / 5` : "Non calculé"}
                    </strong>
                  </div>
                  <div className="py-1 pt-3 sm:pt-1">
                    <span className="text-[9px] font-poppins font-bold text-slate-400 uppercase tracking-wider block mb-1">Prix moyen</span>
                    <strong className="text-base font-bold text-[#1E1B18]">{selectedRestaurant.avg_price ? formatPrice(selectedRestaurant.avg_price) : "Non renseigné"}</strong>
                  </div>
                  <div className="py-1 pt-3 sm:pt-1">
                    <span className="text-[9px] font-poppins font-bold text-slate-400 uppercase tracking-wider block mb-1">Budget Max</span>
                    <strong className="text-base font-bold text-slate-500">
                      {maxPrice !== "" ? formatPrice(maxPrice) : "Non défini"}
                    </strong>
                  </div>
                  <div className="py-1 pt-3 sm:pt-1">
                    <span className="text-[9px] font-poppins font-bold text-slate-400 uppercase tracking-wider block mb-1">Solde Estimé</span>
                    <strong className={`text-base font-bold ${maxPrice !== "" && selectedRestaurant.avg_price && maxPrice - selectedRestaurant.avg_price < 0 ? "text-rose-600 animate-pulse" : "text-slate-500"}`}>
                      {maxPrice !== "" && selectedRestaurant.avg_price ? formatPrice(maxPrice - selectedRestaurant.avg_price) : "Non calculé"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Dynamic Affinity Score Breakdown details */}
              {selectedRestaurant.breakdown && (
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-[10px] font-poppins font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#C84D30]" />
                    Décomposition du score de pertinence O'gust
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-5">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <span>Cuisine</span>
                        <span className="text-[#C84D30] font-bold">{selectedRestaurant.breakdown.cuisine}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-105 rounded-full overflow-hidden">
                        <div style={{ width: `${selectedRestaurant.breakdown.cuisine}%` }} className="h-full bg-[#C84D30] rounded-full animate-slideRight" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <span>Budget</span>
                        <span className="text-[#C84D30] font-bold">{selectedRestaurant.breakdown.budget}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-105 rounded-full overflow-hidden">
                        <div style={{ width: `${selectedRestaurant.breakdown.budget}%` }} className="h-full bg-[#C84D30] rounded-full animate-slideRight" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <span>Distance</span>
                        <span className="text-[#C84D30] font-bold">{selectedRestaurant.breakdown.distance}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-105 rounded-full overflow-hidden">
                        <div style={{ width: `${selectedRestaurant.breakdown.distance}%` }} className="h-full bg-[#C84D30] rounded-full animate-slideRight" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <span>Avis & Note</span>
                        <span className="text-[#C84D30] font-bold">{selectedRestaurant.breakdown.avis}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-105 rounded-full overflow-hidden">
                        <div style={{ width: `${selectedRestaurant.breakdown.avis}%` }} className="h-full bg-[#C84D30] rounded-full animate-slideRight" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <span>Qualité des données</span>
                        <span className="text-[#C84D30] font-bold">{selectedRestaurant.breakdown.donnees ?? 0}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-105 rounded-full overflow-hidden">
                        <div style={{ width: `${selectedRestaurant.breakdown.donnees ?? 0}%` }} className="h-full bg-[#C84D30] rounded-full animate-slideRight" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Carte & Spécialités Culinaires */}
              {selectedRestaurant.specialties && selectedRestaurant.specialties.length > 0 && (
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="text-sm font-poppins font-bold text-[#1E1B18] flex items-center gap-1.5 border-b border-slate-100 pb-3">
                    <Sparkles className="w-4 h-4 text-[#C84D30]" />
                    Spécialités & Signature du Chef
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedRestaurant.specialties.map((spec, index) => (
                      <div 
                        key={index}
                        className="bg-[#FAF8F5] p-4 rounded-xl border border-slate-200/40 hover:border-[#C84D30]/20 transition-all flex flex-col justify-between group"
                      >
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-poppins font-bold text-slate-800 text-sm group-hover:text-[#C84D30] transition-colors">{spec.name}</h4>
                            <span className="text-[#C84D30] font-mono font-bold text-xs shrink-0 whitespace-nowrap">
                              {formatPrice(spec.price)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                            {spec.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Plan de sortie affiché uniquement avec des lieux proches sourcés. */}
              {getNearbyOutlets(selectedRestaurant).length > 0 && <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-poppins font-bold text-[#1E1B18] flex items-center gap-1.5 border-b border-slate-100 pb-3">
                  <MapPin className="w-4 h-4 text-[#C84D30]" />
                  🗺️ Plan de sortie O'gust (Activités proches)
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                  Notre concierge a sélectionné pour vous ces adresses de confiance situées à proximité immédiate de <b>{selectedRestaurant.name}</b> :
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-[#FAF8F5] p-3 rounded-lg border border-slate-200/40 text-center space-y-1">
                    <span className="text-[10px] font-poppins font-bold text-slate-400 uppercase tracking-wider block">Dîner</span>
                    <h5 className="font-poppins font-bold text-xs text-slate-800 truncate">{selectedRestaurant.name}</h5>
                    <p className="text-[10px] text-[#C84D30] font-medium font-sans">Point de départ</p>
                  </div>
                  {getNearbyOutlets(selectedRestaurant).map((out, idx) => (
                    <div key={idx} className="bg-[#FAF8F5] p-3 rounded-lg border border-slate-200/40 hover:border-[#C84D30]/20 transition-all text-center space-y-1">
                      <span className="text-[10px] font-poppins font-bold text-slate-400 uppercase tracking-wider block">{out.type}</span>
                      <h5 className="font-poppins font-bold text-xs text-slate-800 truncate">{out.name}</h5>
                      <p className="text-[10px] text-slate-500 font-medium font-sans">À {out.distance}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-amber-50 border border-amber-200/40 p-3 rounded-xl flex items-start gap-2.5 text-xs text-slate-650">
                  <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="font-sans">Les étapes complémentaires ne sont affichées que lorsqu'une source géolocalisée fiable est disponible.</p>
                </div>
              </div>}

              {/* Sentiments Card & Feedback Loop */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Sentiment analysis graph */}
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm md:col-span-2">
                  <h3 className="text-sm font-poppins font-bold text-[#1E1B18] mb-3 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-[#C84D30]" />
                    Analyse des sentiments des avis vérifiés
                  </h3>
                  
                  {loadingSentiment ? (
                    <div className="h-20 bg-slate-50 animate-pulse rounded-lg" />
                  ) : sentimentData?.available !== false ? (
                    <div className="space-y-4">
                      {/* Tricolore Progress bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-mono text-slate-500">
                          <span>Positif ({sentimentData.positif_pct}%)</span>
                          <span>Neutre ({sentimentData.neutre_pct}%)</span>
                          <span>Négatif ({sentimentData.negatif_pct}%)</span>
                        </div>
                        <div className="h-3.5 rounded-full overflow-hidden flex bg-slate-100">
                          <div style={{ width: `${sentimentData.positif_pct}%` }} className="bg-emerald-600 h-full" title="Positif" />
                          <div style={{ width: `${sentimentData.neutre_pct}%` }} className="bg-amber-400 h-full" title="Neutre" />
                          <div style={{ width: `${sentimentData.negatif_pct}%` }} className="bg-rose-600 h-full" title="Négatif" />
                        </div>
                      </div>

                      {/* Summary feedback buttons */}
                      <div className="border-t border-slate-100 pt-3.5 flex items-center justify-between text-xs text-slate-500">
                        <span>Avez-vous aimé cette recommandation ?</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSendFeedback(selectedRestaurant.id, true)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-600 hover:text-emerald-600 transition-colors bg-white cursor-pointer font-semibold"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" /> Oui
                          </button>
                          <button
                            onClick={() => handleSendFeedback(selectedRestaurant.id, false)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-rose-600 hover:text-rose-600 transition-colors bg-white cursor-pointer font-semibold"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" /> Non
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">Données de sentiment non disponibles.</p>
                  )}
                </div>

                {/* Synthesis points */}
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-poppins font-bold text-[#1E1B18] flex items-center gap-1.5 mb-3">
                    <Award className="w-4 h-4 text-[#B45309]" />
                    L'Avis d'O'gust Concierge
                  </h3>

                  {loadingSummary ? (
                    <div className="space-y-3 animate-pulse h-20" />
                  ) : aiSummary ? (
                    <div className="space-y-3 text-[11px] leading-relaxed">
                      <p className="font-medium text-slate-750 italic bg-[#FAF8F5] p-3 rounded-lg border border-slate-200/40">
                        🔮 "{translatedSynthesis || (aiSummary.synthèse_magique ? String(aiSummary.synthèse_magique) : 'Une belle découverte recommandée par O\'gust.')}"
                      </p>
                      
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <span className="font-bold text-emerald-600 block mb-1">✓ Points Forts</span>
                          <ul className="space-y-0.5 text-slate-500">
                            {(Array.isArray(aiSummary.points_forts) ? aiSummary.points_forts : typeof aiSummary.points_forts === 'string' ? [aiSummary.points_forts] : []).slice(0, 2).map((p, i) => <li key={i}>• {p}</li>)}
                          </ul>
                        </div>
                        <div className="flex-1">
                          <span className="font-bold text-rose-500 block mb-1">✗ Points Faibles</span>
                          <ul className="space-y-0.5 text-slate-500">
                            {(Array.isArray(aiSummary.points_faibles) ? aiSummary.points_faibles : typeof aiSummary.points_faibles === 'string' ? [aiSummary.points_faibles] : []).slice(0, 2).map((p, i) => <li key={i}>• {p}</li>)}
                          </ul>
                        </div>
                      </div>
                      
                      {/* WhatsApp Reservation Button CTA */}
                      {(selectedRestaurant.whatsapp || selectedRestaurant.telephone) && <div className="mt-4 pt-3 border-t border-slate-100 text-center">
                        <button
                          onClick={async () => {
                            await recordExternalReservation(selectedRestaurant.id, undefined, "whatsapp");
                            window.open(`https://wa.me/${String(selectedRestaurant.whatsapp || selectedRestaurant.telephone).replace(/[^\d]/g, '')}`, "_blank");
                          }}
                          className="w-full inline-flex justify-center items-center gap-2 bg-[#25D366] hover:bg-[#1DA851] text-white font-poppins font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
                        >
                          <MessageSquare className="w-4 h-4" /> Réserver via WhatsApp
                        </button>
                      </div>}
                    </div>
                  ) : null}
                </div>
              </div>

              {/* RAG Section */}
              <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                  <h3 className="text-sm font-poppins font-bold text-[#1E1B18] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#C84D30]" />
                    Pourquoi cette adresse ?
                  </h3>
                  <button
                    onClick={() => speakRecommendation((translatedRag || ragExplanation).replaceAll("**", ""))}
                    className="flex items-center gap-1 text-[10px] font-semibold text-[#C84D30] hover:text-[#b03f26] border border-[#C84D30]/20 px-2.5 py-1 rounded-md transition-all cursor-pointer bg-white"
                  >
                    {isPlayingTTS ? "⏹️ Arrêter l'écoute" : "🔊 Écouter la recommandation"}
                  </button>
                </div>

                {loadingExplanation ? (
                  <div className="space-y-2 animate-pulse py-2">
                    <div className="h-3 bg-slate-100 w-full rounded" />
                    <div className="h-3 bg-slate-100 w-11/12 rounded" />
                  </div>
                ) : (
                  <div className="text-xs text-slate-650 leading-relaxed border-l-2 border-[#C84D30] pl-3.5 italic font-sans py-0.5">
                    {(translatedRag || ragExplanation).replaceAll("**", "")}
                  </div>
                )}
              </div>

              {/* Similar Restaurants Showcase */}
              {similarRestaurants.length > 0 && (
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-poppins font-bold text-[#1E1B18] mb-4 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-[#C84D30]" />
                    {t("similarTables")}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {similarRestaurants.map((sim) => (
                      <div
                        key={sim.id}
                        onClick={() => setSelectedRestaurantId(sim.id)}
                        className="bg-slate-50 border border-slate-200/50 hover:border-[#C84D30]/20 rounded-xl overflow-hidden hover:shadow-sm transition-all cursor-pointer flex flex-col h-full group animate-fadeIn"
                      >
                        <div className="h-24 overflow-hidden bg-slate-100">
                          <img src={sim.image_url} alt={sim.name} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300" />
                        </div>
                        <div className="p-3 flex-1 flex flex-col justify-between">
                          <div>
                            <h4 className="font-poppins font-bold text-[#1E1B18] group-hover:text-[#C84D30] transition-colors text-xs line-clamp-1">{sim.name}</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">{sim.address}</p>
                          </div>
                          <div className="flex items-center justify-between mt-2.5 text-[11px]">
                            <span className="text-[#B45309] font-bold flex items-center gap-0.5">
                              <Star className="w-3 h-3 fill-[#B45309] text-[#B45309]" /> {sim.stars}
                            </span>
                            <span className="font-mono text-[#C84D30]">{formatBudget(sim.price_level)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Favorites Save CTA */}
              <div className="flex items-center gap-3">
                <button
                  aria-label={favIds.includes(selectedRestaurant.id) ? t("removeFromFavorites") : t("addToFavorites")}
                  onClick={() => handleToggleFavorite(selectedRestaurant.id, selectedRestaurant.name)}
                  className={`px-5 py-2.5 rounded-lg text-xs font-poppins font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                    favIds.includes(selectedRestaurant.id)
                      ? "bg-slate-150 hover:bg-slate-200 text-slate-700 border border-slate-200"
                      : "bg-[#C84D30] hover:bg-[#b03f26] text-white shadow-sm"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${favIds.includes(selectedRestaurant.id) ? "fill-[#C84D30] text-[#C84D30]" : ""}`} />
                  {favIds.includes(selectedRestaurant.id) ? t("removeFromFavorites") : t("addToFavorites")}
                </button>

                <button
                  onClick={() => {
                    setCompareId1(selectedRestaurant.id);
                    setActiveTab("compare");
                    setCompareMode("restaurants");
                  }}
                  className="bg-white hover:bg-[#FAF8F5] border border-slate-200 text-slate-750 px-5 py-2.5 rounded-lg text-xs font-poppins font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeftRight className="w-4 h-4 text-slate-400" />
                  {t("compareThis")}
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === "compare" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
              id="compare_view"
            >
              {/* Tab Mode Toggle */}
              <div className="flex justify-center">
                <div className="bg-slate-55 p-1 rounded-xl flex gap-1 border border-slate-200">
                  <button
                    onClick={() => setCompareMode("restaurants")}
                    className={`px-4 py-2 rounded-lg text-xs font-poppins font-semibold transition-all cursor-pointer ${
                      compareMode === "restaurants"
                        ? "bg-white text-[#C84D30] shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Comparer 2 Restaurants
                  </button>
                  <button
                    onClick={() => setCompareMode("profiles")}
                    className={`px-4 py-2 rounded-lg text-xs font-poppins font-semibold transition-all cursor-pointer ${
                      compareMode === "profiles"
                        ? "bg-white text-[#C84D30] shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Comparer 2 Profils IA
                  </button>
                </div>
              </div>

              {compareMode === "restaurants" ? (
                <>
                  {/* Restaurant Comparison Selection */}
                  <div className="bg-white border border-slate-200/50 rounded-xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-poppins font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Restaurant A
                      </label>
                      <div className="relative">
                        <select
                          value={compareId1}
                          onChange={(e) => setCompareId1(e.target.value)}
                          className="w-full bg-slate-55 border border-slate-250 rounded-lg px-3.5 py-2.5 font-semibold text-xs text-slate-800 outline-none appearance-none pr-8 cursor-pointer"
                        >
                          <option value="">Sélectionnez un restaurant</option>
                          {restaurants.map(r => (
                            <option key={r.id} value={r.id}>{r.name} ({r.city})</option>
                          ))}
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3.5 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-poppins font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Restaurant B
                      </label>
                      <div className="relative">
                        <select
                          value={compareId2}
                          onChange={(e) => setCompareId2(e.target.value)}
                          className="w-full bg-slate-55 border border-slate-250 rounded-lg px-3.5 py-2.5 font-semibold text-xs text-slate-800 outline-none appearance-none pr-8 cursor-pointer"
                        >
                          <option value="">Sélectionnez un restaurant</option>
                          {restaurants.map(r => (
                            <option key={r.id} value={r.id}>{r.name} ({r.city})</option>
                          ))}
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3.5 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Side-by-side comparison matrix */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Restaurant 1 */}
                    {(() => {
                      const r1 = restaurants.find(r => r.id === compareId1);
                      if (!r1) return (
                        <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-5 shadow-sm flex flex-col items-center justify-center min-h-[300px] text-slate-400">
                          <p className="text-xs font-medium">Veuillez sélectionner le premier restaurant</p>
                        </div>
                      );
                      return (
                        <div className="bg-white border border-slate-200/50 rounded-2xl p-5 space-y-4 shadow-sm animate-fadeIn">
                          <div className="flex items-center gap-3">
                            <img src={r1.image_url} alt={r1.name} className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-100" />
                            <div>
                              <span className="text-[8px] font-poppins font-bold text-[#C84D30] bg-[#C84D30]/5 px-2 py-0.5 rounded">
                                {r1.categories[0]}
                              </span>
                              <h4 className="font-poppins font-bold text-sm text-slate-800 mt-0.5">{r1.name}</h4>
                              <p className="text-[10px] text-slate-400">{r1.address}, {r1.city}</p>
                            </div>
                          </div>
                          <div className="space-y-2 text-xs border-t border-slate-100 pt-3.5">
                            <div className="flex justify-between"><span>Note globale:</span><b>{ratingLabel(r1)}</b></div>
                            <div className="flex justify-between"><span>Avis:</span><b>{r1.review_count} contributions</b></div>
                            <div className="flex justify-between"><span>Budget:</span><b>{formatBudget(r1.price_level)}</b></div>
                            <div className="flex justify-between"><span>Popularité:</span><b>{r1.popularity_score}%</b></div>
                            <div className="flex justify-between"><span>Fraîcheur:</span><b>{r1.freshness_score}%</b></div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Restaurant 2 */}
                    {(() => {
                      const r2 = restaurants.find(r => r.id === compareId2);
                      if (!r2) return (
                        <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-5 shadow-sm flex flex-col items-center justify-center min-h-[300px] text-slate-400">
                          <p className="text-xs font-medium">Veuillez sélectionner le second restaurant</p>
                        </div>
                      );
                      return (
                        <div className="bg-white border border-slate-200/50 rounded-2xl p-5 space-y-4 shadow-sm animate-fadeIn">
                          <div className="flex items-center gap-3">
                            <img src={r2.image_url} alt={r2.name} className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-100" />
                            <div>
                              <span className="text-[8px] font-poppins font-bold text-[#C84D30] bg-[#C84D30]/5 px-2 py-0.5 rounded">
                                {r2.categories[0]}
                              </span>
                              <h4 className="font-poppins font-bold text-sm text-slate-800 mt-0.5">{r2.name}</h4>
                              <p className="text-[10px] text-slate-400">{r2.address}, {r2.city}</p>
                            </div>
                          </div>
                          <div className="space-y-2 text-xs border-t border-slate-100 pt-3.5">
                            <div className="flex justify-between"><span>Note globale:</span><b>{ratingLabel(r2)}</b></div>
                            <div className="flex justify-between"><span>Avis:</span><b>{r2.review_count} contributions</b></div>
                            <div className="flex justify-between"><span>Budget:</span><b>{formatBudget(r2.price_level)}</b></div>
                            <div className="flex justify-between"><span>Popularité:</span><b>{r2.popularity_score}%</b></div>
                            <div className="flex justify-between"><span>Fraîcheur:</span><b>{r2.freshness_score}%</b></div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </>
              ) : (
                /* Profile comparison mode */
                <div className="space-y-4 bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm">
                  <div className="flex gap-4 items-center">
                    <label className="text-xs font-bold text-slate-700">Choisir un profil comparatif de démonstration :</label>
                    <select
                      value={selectedPresetIndex}
                      onChange={(e) => setSelectedPresetIndex(parseInt(e.target.value))}
                      className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs outline-none cursor-pointer font-semibold text-[#C84D30]"
                    >
                      {PROFILE_PRESETS.map((p, idx) => (
                        <option key={idx} value={idx}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  {loadingComparison ? (
                    <div className="h-40 bg-slate-50 animate-pulse rounded-xl" />
                  ) : profileComparisonData ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3.5 border-t border-slate-100">
                      <div>
                        <h5 className="font-poppins font-bold text-xs text-slate-800 mb-2">Suggestions pour {userProfile.name} :</h5>
                        <ul className="space-y-1.5">
                          {profileComparisonData.recs1.slice(0, 3).map((r, i) => (
                            <li key={i} className="text-xs font-semibold text-slate-650 bg-slate-50 p-2 rounded border border-slate-200/40 flex justify-between">
                              <span>{r.name}</span>
                              <span className="text-[#B45309]">{r.match_score}%</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-poppins font-bold text-xs text-slate-800 mb-2">Suggestions pour {PROFILE_PRESETS[selectedPresetIndex].name} :</h5>
                        <ul className="space-y-1.5">
                          {profileComparisonData.recs2.slice(0, 3).map((r, i) => (
                            <li key={i} className="text-xs font-semibold text-slate-650 bg-slate-50 p-2 rounded border border-slate-200/40 flex justify-between">
                              <span>{r.name}</span>
                              <span className="text-[#B45309]">{r.match_score}%</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "favorites" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5"
              id="favorites_view"
            >
              {favoritesList.length === 0 ? (
                <div className="col-span-full text-center py-10 bg-white border border-slate-200/50 rounded-2xl">
                  <p className="text-xs text-slate-400">Vous n'avez pas encore enregistré d'établissements favoris.</p>
                </div>
              ) : (
                favoritesList.map((fav) => (
                  <div
                    key={fav.id}
                    onClick={() => {
                      setSelectedRestaurantId(fav.id);
                      setActiveTab("details");
                    }}
                    className="bg-white border border-slate-200/50 hover:border-[#C84D30]/25 rounded-2xl overflow-hidden shadow-sm hover:shadow transition-all cursor-pointer flex flex-col h-full group animate-fadeIn"
                  >
                    <div className="h-32 overflow-hidden bg-slate-100">
                      <img src={fav.image_url} alt={fav.name} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300" />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-poppins font-bold text-slate-800 text-sm group-hover:text-[#C84D30] transition-colors leading-tight line-clamp-1">{fav.name}</h4>
                        <p className="text-[10px] text-slate-450 mt-1 flex items-center gap-0.5"><MapPin className="w-3 h-3 text-slate-400" /> {fav.address}</p>
                      </div>
                      <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-100 text-xs">
                        <span className="text-[#B45309] font-bold flex items-center gap-0.5">
                          <Star className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]" /> {fav.stars}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleFavorite(fav.id, fav.name);
                          }}
                          className="text-[#C84D30] hover:text-[#b03f26] text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                        >
                          Retirer
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {activeTab === "dashboard" && dashboardStats && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
              id="dashboard_view"
            >
              {/* Asymmetry Layout Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Activity bar chart */}
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm">
                  <h4 className="font-poppins font-bold text-[#1E1B18] text-sm mb-4 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-[#C84D30]" />
                    {t("activity")}
                  </h4>

                  <div className="h-40 flex items-end justify-between gap-3 pt-4 border-b border-slate-100 pb-2">
                    {dashboardStats.weeklyActivity.map((act) => (
                      <div key={act.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[9px] font-mono text-slate-400">{act.count}</span>
                        <div
                          style={{ height: `${act.count * 10}px` }}
                          className="w-full max-w-[20px] bg-gradient-to-t from-[#C84D30] to-[#D4AF37] hover:opacity-90 rounded-t transition-all duration-200 cursor-pointer border border-slate-200/40"
                        />
                        <span className="text-[9px] font-poppins font-bold text-slate-500">{act.day}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cuisine Interest bar progress chart */}
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm">
                  <h4 className="font-poppins font-bold text-[#1E1B18] text-sm mb-4 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#B45309]" />
                    {t("popularStyles")}
                  </h4>

                  <div className="space-y-3.5">
                    {dashboardStats.cuisineInterest.map((c) => (
                      <div key={c.name} className="space-y-1 animate-fadeIn">
                        <div className="flex justify-between text-xs font-medium text-slate-700">
                          <span>{c.name}</span>
                          <span className="text-[#C84D30] font-bold">{c.percentage}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${c.percentage}%` }}
                            className="h-full bg-[#C84D30] rounded-full animate-slideRight"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Technical Performance indicators */}
              {dashboardStats.performanceMetrics && (
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm">
                  <h4 className="font-poppins font-bold text-[#1E1B18] text-sm mb-4 flex items-center gap-2">
                    <Gauge className="w-4.5 h-4.5 text-[#C84D30]" />
                    {t("technicalIndicators")}
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                      <Zap className="w-5 h-5 text-[#C84D30] mx-auto mb-1.5" />
                      <span className="text-[8px] font-poppins font-bold text-slate-400 block uppercase tracking-wider">{t("latency")}</span>
                      <strong className="text-sm font-bold text-[#1E1B18]">{metricLabel(dashboardStats.performanceMetrics.avgLatencyMs, " ms")}</strong>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                      <Percent className="w-5 h-5 text-[#C84D30] mx-auto mb-1.5" />
                      <span className="text-[8px] font-poppins font-bold text-slate-400 block uppercase tracking-wider">NDCG@5</span>
                      <strong className="text-sm font-bold text-[#1E1B18]">{metricLabel(dashboardStats.performanceMetrics.ndcgScore)}</strong>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                      <Check className="w-5 h-5 text-[#2E7D32] mx-auto mb-1.5" />
                      <span className="text-[8px] font-poppins font-bold text-slate-400 block uppercase tracking-wider">Diversité@5</span>
                      <strong className="text-sm font-bold text-[#1E1B18]">{metricLabel(dashboardStats.performanceMetrics.diversityScore)}</strong>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                      <Clock className="w-5 h-5 text-[#C84D30] mx-auto mb-1.5" />
                      <span className="text-[8px] font-poppins font-bold text-slate-400 block uppercase tracking-wider">Couverture catalogue</span>
                      <strong className="text-sm font-bold text-[#1E1B18]">{metricLabel(dashboardStats.performanceMetrics.coverageScore)}</strong>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "profile" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
              id="profile_view"
            >
              {/* Profile Config Form */}
              <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-5 animate-fadeIn">
                <div className="flex items-center gap-4 pb-4 border-b border-slate-105">
                  <div className="w-12 h-12 rounded-full bg-[#C84D30]/5 text-[#C84D30] border border-[#C84D30]/20 flex items-center justify-center font-poppins font-bold text-sm shrink-0">
                    {getInitials(userProfile.name)}
                  </div>
                  <div>
                    <h4 className="font-poppins font-bold text-[#1E1B18] text-sm">{userProfile.name}</h4>
                    <p className="text-[10px] text-slate-400 font-medium uppercase font-mono tracking-wider">Membre Gourmet Conciergerie</p>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-slate-400 text-[9px] font-poppins font-bold uppercase tracking-wider mb-1">
                      {t("fullName")}
                    </label>
                    <input
                      type="text"
                      value={userProfile.name}
                      onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                      className="w-full bg-slate-55 border border-slate-250 focus:border-[#C84D30] focus:ring-1 focus:ring-[#C84D30]/10 text-slate-800 rounded-lg px-3 py-2 text-xs outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[9px] font-poppins font-bold uppercase tracking-wider mb-1">
                      {t("emailAddress")}
                    </label>
                    <input
                      type="email"
                      value={userProfile.email}
                      onChange={(e) => setUserProfile({ ...userProfile, email: e.target.value })}
                      className="w-full bg-slate-55 border border-slate-250 focus:border-[#C84D30] focus:ring-1 focus:ring-[#C84D30]/10 text-slate-800 rounded-lg px-3 py-2 text-xs outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[9px] font-poppins font-bold uppercase tracking-wider mb-1">
                      {t("searchCity")}
                    </label>
                    <div className="relative">
                      <select
                        value={userProfile.city}
                        onChange={(e) => setUserProfile({ ...userProfile, city: e.target.value })}
                        className="w-full bg-slate-55 border border-slate-250 focus:border-[#C84D30] focus:ring-1 focus:ring-[#C84D30]/10 text-slate-800 rounded-lg px-3 py-2 text-xs outline-none appearance-none pr-8 cursor-pointer"
                      >
                        <option value="Abidjan">Abidjan</option>
                        <option value="Assinie">Assinie</option>
                        <option value="Yamoussoukro">Yamoussoukro</option>
                        <option value="San Pedro">San Pedro</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
                    </div>
                  </div>

                  <div className="col-span-1 sm:col-span-2">
                    <label className="block text-slate-400 text-[9px] font-poppins font-bold uppercase tracking-wider mb-2">
                      Intervalle de Budget Préféré (F CFA)
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="text-[9px] text-slate-400 block mb-1">Minimum (F CFA)</span>
                        <input
                          type="number"
                          placeholder="Ex: 10000"
                          value={userProfile.minPrice !== undefined ? userProfile.minPrice : ""}
                          onChange={(e) => setUserProfile({ ...userProfile, minPrice: e.target.value === "" ? undefined : Number(e.target.value) })}
                          className="w-full bg-slate-55 border border-slate-250 focus:border-[#C84D30] focus:ring-1 focus:ring-[#C84D30]/10 text-slate-800 rounded-lg px-3 py-2 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block mb-1">Maximum (F CFA)</span>
                        <input
                          type="number"
                          placeholder="Ex: 30000"
                          value={userProfile.maxPrice !== undefined ? userProfile.maxPrice : ""}
                          onChange={(e) => setUserProfile({ ...userProfile, maxPrice: e.target.value === "" ? undefined : Number(e.target.value) })}
                          className="w-full bg-slate-55 border border-slate-250 focus:border-[#C84D30] focus:ring-1 focus:ring-[#C84D30]/10 text-slate-800 rounded-lg px-3 py-2 text-xs outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[9px] font-poppins font-bold uppercase tracking-wider mb-1">
                      <span className="text-slate-400">{t("maxDistance")}</span>
                      <span className="text-[#C84D30] font-semibold">{userProfile.maxDistance} km</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="30"
                      value={userProfile.maxDistance}
                      onChange={(e) => setUserProfile({ ...userProfile, maxDistance: parseInt(e.target.value) })}
                      className="w-full accent-[#C84D30] bg-slate-100 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>

                <button
                  onClick={saveProfilePreferences}
                  className="w-full bg-[#C84D30] hover:bg-[#b03f26] text-white font-poppins font-semibold text-xs py-2.5 rounded-lg transition-all shadow-sm cursor-pointer"
                >
                  {t("savePreferences")}
                </button>
              </div>

              {/* Preferences List (Right column) */}
              <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-5 animate-fadeIn">
                <div>
                  <h4 className="font-poppins font-bold text-slate-700 text-xs mb-1">💡 {t("preferencesTitle")}</h4>
                  <p className="text-[11px] text-slate-400 mb-3">
                    {t("preferencesSubtitle")}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES_LIST.map((cat) => {
                      const active = userProfile.preferences.includes(cat);
                      return (
                        <button
                          key={cat}
                          onClick={() => {
                            const updated = active
                              ? userProfile.preferences.filter(p => p !== cat)
                              : [...userProfile.preferences, cat];
                            setUserProfile({ ...userProfile, preferences: updated });
                          }}
                          className={`text-[11px] px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                            active
                              ? "bg-[#C84D30]/5 border-[#C84D30]/25 text-[#C84D30] font-semibold"
                              : "bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-350"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h4 className="font-poppins font-bold text-slate-700 text-xs mb-3 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-slate-400" />
                    {t("historyTitle")}
                  </h4>

                  <div className="space-y-2.5">
                    {dashboardStats?.searchHistory && dashboardStats.searchHistory.length > 0 ? (
                      dashboardStats.searchHistory.map((hist, idx) => (
                        <div key={idx} className="flex justify-between text-xs border-b border-slate-55 pb-2">
                          <span className="font-medium text-slate-700">"{hist.query}"</span>
                          <span className="text-slate-400 font-mono text-[9px] shrink-0">{hist.timestamp}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">{t("noHistory")}</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "manage" && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div>
                  <h3 className="font-poppins font-bold text-[#1E1B18]">Accès sécurisé</h3>
                  <p className="text-xs text-slate-500 mt-1">La clé n’est conservée qu’en mémoire pendant cette session.</p>
                </div>
                <input type="password" value={adminKey} onChange={e => setAdminKey(e.target.value)} placeholder="Clé de gestion"
                  autoComplete="off" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#C84D30]" />
                <div className="flex gap-2">
                  <input value={managementQuery} onChange={e => setManagementQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && void searchManagementRestaurants()}
                    placeholder="Nom du restaurant ou ville" className="min-w-0 flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#C84D30]" />
                  <button onClick={() => void searchManagementRestaurants()} className="bg-[#C84D30] text-white rounded-lg px-3 text-xs font-bold">Rechercher</button>
                </div>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {managementRestaurants.map(restaurant => (
                    <button key={restaurant.id} onClick={() => void loadManagementItems(restaurant)}
                      className={`w-full text-left rounded-lg border p-3 ${managementRestaurant?.id === restaurant.id ? "border-[#C84D30] bg-[#C84D30]/5" : "border-slate-100 hover:border-slate-300"}`}>
                      <span className="block text-sm font-bold text-slate-800">{restaurant.name}</span>
                      <span className="text-[10px] text-slate-500">{[restaurant.quartier, restaurant.commune, restaurant.city].filter(Boolean).join(" · ")}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5">
                <div>
                  <h3 className="font-poppins font-bold text-[#1E1B18]">{managementRestaurant ? `Menu — ${managementRestaurant.name}` : "Sélectionnez un restaurant"}</h3>
                  <p className="text-xs text-amber-700 mt-1">Ne saisissez que des informations confirmées. Chaque action est horodatée et attribuée à l’administration O’gust.</p>
                </div>
                {managementRestaurant && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#FAF8F5] border border-slate-100 rounded-xl p-4">
                      <label className="text-xs text-slate-600">Nom du plat
                        <input value={dishForm.name} onChange={e => setDishForm({ ...dishForm, name: e.target.value })} placeholder="Ex. poulet flambé" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 bg-white" />
                      </label>
                      <label className="text-xs text-slate-600">Prix en FCFA
                        <input type="number" min="0" value={dishForm.price} onChange={e => setDishForm({ ...dishForm, price: e.target.value })} placeholder="6500" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 bg-white" />
                      </label>
                      <label className="text-xs text-slate-600">Disponibilité
                        <select value={dishForm.status} onChange={e => setDishForm({ ...dishForm, status: e.target.value })} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 bg-white">
                          {['A_CONFIRMER','DISPONIBLE','CONFIRME_AUJOURDHUI','PROBABLEMENT_DISPONIBLE','INDISPONIBLE','EPUISE'].map(status => <option key={status}>{status}</option>)}
                        </select>
                      </label>
                      <label className="text-xs text-slate-600">Préparation (minutes)
                        <input type="number" min="0" value={dishForm.preparationMinutes} onChange={e => setDishForm({ ...dishForm, preparationMinutes: e.target.value })} placeholder="25" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 bg-white" />
                      </label>
                      <label className="md:col-span-2 text-xs text-slate-600">Note de confirmation
                        <textarea value={dishForm.notes} onChange={e => setDishForm({ ...dishForm, notes: e.target.value })} rows={2} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 bg-white" />
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={dishForm.limitedQuantity} onChange={e => setDishForm({ ...dishForm, limitedQuantity: e.target.checked })} /> Quantité limitée</label>
                      <button onClick={() => void saveManagedDish()} className="md:justify-self-end bg-[#1E1B18] text-white rounded-lg px-5 py-2 text-xs font-bold">Enregistrer le plat</button>
                    </div>
                    <div className="space-y-2">
                      {managementItems.length === 0 ? <p className="text-xs text-slate-400">Aucun plat réel enregistré pour ce restaurant.</p> : managementItems.map(item => (
                        <div key={item.id} className="border border-slate-100 rounded-xl p-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div><strong className="text-sm text-slate-800">{item.name}</strong><p className="text-[10px] text-slate-500">{item.price_xof == null ? "Prix à confirmer" : `${Number(item.price_xof).toLocaleString('fr-FR')} FCFA`} · {item.availability_status} · {item.last_confirmed_at ? new Date(item.last_confirmed_at).toLocaleString('fr-CI') : 'non confirmé'}</p></div>
                          <div className="flex flex-wrap gap-1.5">
                            {['CONFIRME_AUJOURDHUI','EPUISE','INDISPONIBLE'].map(status => <button key={status} onClick={() => void updateManagedAvailability(item.id, status)} className="border border-slate-200 rounded-md px-2 py-1 text-[9px] font-bold hover:border-[#C84D30]">{status.replaceAll('_',' ')}</button>)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-slate-100 pt-5 space-y-3">
                      <div>
                        <h4 className="font-poppins font-bold text-sm text-slate-800">Photos vérifiées</h4>
                        <p className="text-[10px] text-slate-500">Une photo n’est publiée qu’avec son lien d’origine et sa licence ou autorisation.</p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#FAF8F5] border border-slate-100 rounded-xl p-4">
                        <label className="text-xs text-slate-600">URL directe de l’image
                          <input type="url" value={photoForm.url} onChange={e => setPhotoForm({ ...photoForm, url: e.target.value })} placeholder="https://…/photo.jpg" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 bg-white" />
                        </label>
                        <label className="text-xs text-slate-600">Page source vérifiable
                          <input type="url" value={photoForm.sourceUrl} onChange={e => setPhotoForm({ ...photoForm, sourceUrl: e.target.value })} placeholder="https://…" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 bg-white" />
                        </label>
                        <label className="text-xs text-slate-600">Auteur
                          <input value={photoForm.authorName} onChange={e => setPhotoForm({ ...photoForm, authorName: e.target.value })} placeholder="Nom du photographe ou établissement" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 bg-white" />
                        </label>
                        <label className="text-xs text-slate-600">Licence ou autorisation
                          <input value={photoForm.licenseName} onChange={e => setPhotoForm({ ...photoForm, licenseName: e.target.value })} placeholder="Ex. CC BY-SA 4.0 / autorisation du propriétaire" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 bg-white" />
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={photoForm.isPrimary} onChange={e => setPhotoForm({ ...photoForm, isPrimary: e.target.checked })} /> Photo principale</label>
                        <button onClick={() => void saveManagedPhoto()} className="md:justify-self-end bg-[#1E1B18] text-white rounded-lg px-5 py-2 text-xs font-bold">Enregistrer la photo</button>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {managementPhotos.map(photo => <a key={photo.id} href={photo.source_url} target="_blank" rel="noreferrer" className="border border-slate-100 rounded-lg overflow-hidden bg-white">
                          <img src={photo.url} alt="Photo sourcée du restaurant" className="w-full h-20 object-cover" onError={e => { e.currentTarget.src = "/assets/restaurant-placeholder.svg"; }} />
                          <span className="block p-1.5 text-[9px] text-slate-500 truncate">{photo.license_name}{photo.is_primary ? " · principale" : ""}</span>
                        </a>)}
                      </div>
                    </div>
                  </>
                )}
              </section>
              <section className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div><h3 className="font-poppins font-bold text-[#1E1B18]">Modération des signalements</h3><p className="text-xs text-slate-500">Chaque décision conserve son statut, sa note et sa date de résolution.</p></div>
                  <div className="flex gap-2">
                    <select value={reportStatusFilter} onChange={e => setReportStatusFilter(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-xs bg-white">
                      <option value="pending">En attente</option><option value="reviewing">En cours</option><option value="accepted">Acceptés</option><option value="rejected">Rejetés</option><option value="all">Tous</option>
                    </select>
                    <button onClick={() => void loadManagementReports(reportStatusFilter)} className="bg-[#C84D30] text-white rounded-lg px-4 py-2 text-xs font-bold">Charger</button>
                  </div>
                </div>
                {managementReports.length === 0 ? <p className="text-xs text-slate-400">Aucun signalement chargé pour ce statut.</p> : <div className="space-y-3">
                  {managementReports.map(report => <div key={report.id} className="border border-slate-100 rounded-xl p-3 grid grid-cols-1 lg:grid-cols-[1fr_1fr_auto] gap-3 items-center">
                    <div><strong className="text-sm text-slate-800">{report.restaurant_name}</strong><p className="text-[10px] text-slate-500">{report.reason.replaceAll('_', ' ')} · {new Date(report.created_at).toLocaleString('fr-CI')} · {report.status}</p>{report.comment && <p className="text-xs text-slate-600 mt-1">{report.comment}</p>}</div>
                    <textarea value={reportNotes[report.id] ?? report.resolution_note ?? ""} onChange={e => setReportNotes({ ...reportNotes, [report.id]: e.target.value })} placeholder="Note de vérification obligatoire pour accepter ou rejeter" rows={2} className="border border-slate-200 rounded-lg px-3 py-2 text-xs" />
                    <div className="flex lg:flex-col gap-1.5">
                      <button onClick={() => void moderateReport(report.id, "reviewing")} className="border border-amber-300 text-amber-700 rounded-md px-2 py-1 text-[10px] font-bold">Examiner</button>
                      <button onClick={() => void moderateReport(report.id, "accepted")} className="border border-emerald-300 text-emerald-700 rounded-md px-2 py-1 text-[10px] font-bold">Accepter</button>
                      <button onClick={() => void moderateReport(report.id, "rejected")} className="border border-rose-300 text-rose-700 rounded-md px-2 py-1 text-[10px] font-bold">Rejeter</button>
                    </div>
                  </div>)}
                </div>}
              </section>
              <section className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div><h3 className="font-poppins font-bold text-[#1E1B18]">Demandes de réservation</h3><p className="text-xs text-slate-500">Une demande interne n’est pas une réservation confirmée tant que son statut reste « requested ».</p></div>
                  <div className="flex gap-2">
                    <select value={reservationStatusFilter} onChange={e => setReservationStatusFilter(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-xs bg-white">
                      <option value="requested">Demandées</option><option value="confirmed">Confirmées</option><option value="declined">Refusées</option><option value="cancelled">Annulées</option><option value="all">Toutes</option>
                    </select>
                    <button onClick={() => void loadManagementReservations(reservationStatusFilter)} className="bg-[#C84D30] text-white rounded-lg px-4 py-2 text-xs font-bold">Charger</button>
                  </div>
                </div>
                {managementReservations.length === 0 ? <p className="text-xs text-slate-400">Aucune demande chargée pour ce statut.</p> : <div className="space-y-3">
                  {managementReservations.map(reservation => <div key={reservation.id} className="border border-slate-100 rounded-xl p-3 grid grid-cols-1 lg:grid-cols-[1fr_1fr_auto] gap-3 items-center">
                    <div><strong className="text-sm text-slate-800">{reservation.restaurant_name}</strong><p className="text-[10px] text-slate-500">{reservation.party_size ? `${reservation.party_size} personne(s) · ` : ""}{reservation.planned_for ? new Date(reservation.planned_for).toLocaleString('fr-CI') : "date non précisée"} · {reservation.channel} · {reservation.status}</p></div>
                    <textarea value={reservationNotes[reservation.id] ?? reservation.management_note ?? ""} onChange={e => setReservationNotes({ ...reservationNotes, [reservation.id]: e.target.value })} placeholder="Note de traitement obligatoire" rows={2} className="border border-slate-200 rounded-lg px-3 py-2 text-xs" />
                    <div className="flex lg:flex-col gap-1.5">
                      <button onClick={() => void manageReservation(reservation.id, "confirmed")} className="border border-emerald-300 text-emerald-700 rounded-md px-2 py-1 text-[10px] font-bold">Confirmer</button>
                      <button onClick={() => void manageReservation(reservation.id, "declined")} className="border border-rose-300 text-rose-700 rounded-md px-2 py-1 text-[10px] font-bold">Refuser</button>
                      <button onClick={() => void manageReservation(reservation.id, "cancelled")} className="border border-slate-300 text-slate-600 rounded-md px-2 py-1 text-[10px] font-bold">Annuler</button>
                    </div>
                  </div>)}
                </div>}
              </section>
            </motion.div>
          )}

          {activeTab === "top" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-8 animate-fadeIn"
              id="top_view"
            >
              {/* Cover Banner */}
              <div className="bg-[#1D1916] border border-slate-800 rounded-2xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <Trophy className="w-48 h-48 text-[#C84D30]" />
                </div>
                <div className="relative z-10">
                  <span className="bg-[#C84D30] text-white text-[9px] font-poppins font-bold tracking-wider uppercase px-2.5 py-1 rounded-md">
                    Palmarès O'gust Club
                  </span>
                  <h3 className="text-xl md:text-2xl font-poppins font-bold tracking-tight text-white flex items-center gap-2 mt-3">
                    Le Guide d'Exception de Côte d'Ivoire
                  </h3>
                  <p className="text-xs text-slate-400 max-w-lg mt-2 font-sans">
                    Découvrez les tables les plus prestigieuses, les plus populaires, et les véritables pépites locales sélectionnées par nos gourmets.
                  </p>
                </div>
              </div>

              {/* Rankings Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. Best Rated */}
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="font-poppins font-bold text-sm text-[#1E1B18] flex items-center gap-1.5 border-b border-slate-105 pb-2">
                    🏆 Top des Tables les mieux notées
                  </h4>
                  <div className="space-y-3">
                    {restaurants.every(r => r.review_count === 0 || r.stars <= 0) && (
                      <p className="text-xs text-slate-400 italic">Aucune note vérifiée disponible pour le moment.</p>
                    )}
                    {restaurants.filter(r => r.review_count > 0 && r.stars > 0).sort((a,b) => b.stars - a.stars).slice(0, 5).map((r, i) => (
                      <div key={r.id} onClick={() => { setSelectedRestaurantId(r.id); setActiveTab("details"); }} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-all cursor-pointer">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-[#C84D30]/10 text-[#C84D30] font-bold text-xs flex items-center justify-center font-mono">#{i+1}</span>
                          <div>
                            <h5 className="font-poppins font-bold text-xs text-slate-800">{r.name}</h5>
                            <p className="text-[10px] text-slate-400 font-sans">{r.city} • {r.address}</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#B45309] flex items-center gap-0.5 font-mono">{ratingLabel(r)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Most Popular */}
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="font-poppins font-bold text-sm text-[#1E1B18] flex items-center gap-1.5 border-b border-slate-105 pb-2">
                    Établissements récemment référencés
                  </h4>
                  <div className="space-y-3">
                    {[...restaurants].sort((a,b) => b.popularity_score - a.popularity_score).slice(0, 5).map((r, i) => (
                      <div key={r.id} onClick={() => { setSelectedRestaurantId(r.id); setActiveTab("details"); }} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-all cursor-pointer">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-[#C84D30]/10 text-[#C84D30] font-bold text-xs flex items-center justify-center font-mono">#{i+1}</span>
                          <div>
                            <h5 className="font-poppins font-bold text-xs text-slate-800">{r.name}</h5>
                            <p className="text-[10px] text-slate-400 font-sans">{r.city} • {r.address}</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-sans">Source OSM</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Authentic Ivorian & African */}
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="font-poppins font-bold text-sm text-[#1E1B18] flex items-center gap-1.5 border-b border-slate-105 pb-2">
                    🍲 Pépites Culinaires Ivoiriennes & Africaines
                  </h4>
                  <div className="space-y-3">
                    {restaurants.filter(r => r.categories.some(c => ["Ivoirien", "Africain", "Garba", "Maquis", "Sénégalais"].includes(c))).slice(0, 5).map((r, i) => (
                      <div key={r.id} onClick={() => { setSelectedRestaurantId(r.id); setActiveTab("details"); }} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-all cursor-pointer">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-center font-mono">#{i+1}</span>
                          <div>
                            <h5 className="font-poppins font-bold text-xs text-slate-800">{r.name}</h5>
                            <p className="text-[10px] text-slate-400 font-sans">{r.city} • {r.address}</p>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#C84D30] font-medium font-sans">{r.categories.find(c => ["Ivoirien", "Africain", "Garba", "Maquis", "Sénégalais"].includes(c)) || r.categories[0]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Best by Commune (Abidjan) */}
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="font-poppins font-bold text-sm text-[#1E1B18] flex items-center gap-1.5 border-b border-slate-105 pb-2">
                    📍 Les meilleurs par Zone / Commune
                  </h4>
                  <div className="space-y-3">
                    {["Plateau", "Cocody", "Marcory", "Treichville"].map((zone) => {
                      const bestInZone = restaurants
                        .filter(r => (r.commune || "").toLowerCase() === zone.toLowerCase() || (zone === "Marcory" && (r.commune || "").toLowerCase() === "zone 4"))
                        .sort((a,b) => b.stars - a.stars)[0];
                      if (!bestInZone) return null;
                      return (
                        <div key={zone} onClick={() => { setSelectedRestaurantId(bestInZone.id); setActiveTab("details"); }} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-all cursor-pointer">
                          <div className="flex items-center gap-3">
                            <span className="w-16 text-[10px] font-mono tracking-wider uppercase font-semibold text-slate-500">{zone}</span>
                            <div>
                              <h5 className="font-poppins font-bold text-xs text-slate-800">{bestInZone.name}</h5>
                              <p className="text-[9px] text-slate-400 font-sans">{ratingLabel(bestInZone)}{bestInZone.review_count > 0 ? ` (${bestInZone.review_count} avis)` : ""}</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-650 bg-slate-105 px-2 py-0.5 rounded-full">{bestInZone.price_level.replace(/\$/g, "F")}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {activeTab === "tourist" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-6 animate-fadeIn"
              id="tourist_view"
            >
              {/* Banner */}
              <div className="bg-[#1D1916] border border-slate-800 rounded-2xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <Map className="w-48 h-48 text-[#C84D30]" />
                </div>
                <div className="relative z-10">
                  <span className="bg-[#C84D30] text-white text-[9px] font-poppins font-bold tracking-wider uppercase px-2.5 py-1 rounded-md">
                    Générateur d'itinéraires IA
                  </span>
                  <h3 className="text-xl md:text-2xl font-poppins font-bold tracking-tight text-white flex items-center gap-2 mt-3">
                    Carnet de Voyage Gastronomique
                  </h3>
                  <p className="text-xs text-slate-400 max-w-lg mt-2 font-sans">
                    Planifiez vos sorties et repas jour après jour. Notre IA s'occupe de concevoir l'itinéraire idéal selon votre budget.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form parameters */}
                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4 h-fit">
                  <h4 className="font-poppins font-bold text-sm text-[#1E1B18] border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    ⚙️ Paramètres du séjour
                  </h4>
                  
                  <div className="space-y-1.5">
                    <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Ville de destination</label>
                    <select
                      value={touristCity}
                      onChange={(e) => setTouristCity(e.target.value)}
                      className="w-full bg-slate-55 border border-slate-250 rounded-lg px-2.5 py-2 font-medium text-slate-800 outline-none text-xs cursor-pointer focus:border-[#C84D30] transition-colors"
                    >
                      <option value="Abidjan">Abidjan (Plateau, Zone 4, Cocody, Treichville)</option>
                      <option value="Yamoussoukro">Yamoussoukro (Basilique, Lac aux caïmans)</option>
                      <option value="San Pedro">San Pedro (Port, Plages sauvages)</option>
                      <option value="Assinie">Assinie (Plages privées, Lagune)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Durée du séjour</label>
                    <select
                      value={touristDuration}
                      onChange={(e) => setTouristDuration(e.target.value)}
                      className="w-full bg-slate-55 border border-slate-250 rounded-lg px-2.5 py-2 font-medium text-slate-800 outline-none text-xs cursor-pointer focus:border-[#C84D30] transition-colors"
                    >
                      <option value="1">1 jour (Séjour express)</option>
                      <option value="3">3 jours (Week-end découverte)</option>
                      <option value="7">7 jours (Immersion complète)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-slate-500 font-poppins font-semibold text-[10px] uppercase tracking-wider">Budget global (F CFA)</label>
                    <input
                      type="number"
                      placeholder="Ex: 100000"
                      value={touristBudget}
                      onChange={(e) => setTouristBudget(e.target.value)}
                      className="w-full bg-slate-55 border border-slate-250 rounded-lg px-2.5 py-2 font-medium text-slate-800 outline-none text-xs focus:border-[#C84D30] transition-colors"
                    />
                  </div>

                  <button
                    onClick={handleGenerateTouristItinerary}
                    disabled={loadingTourist}
                    className="w-full bg-[#C84D30] hover:bg-[#b03f26] text-white text-xs font-semibold py-2.5 rounded-lg transition-all shadow-sm cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    {loadingTourist ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Génération...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Générer mon carnet
                      </>
                    )}
                  </button>
                </div>

                {/* Itinerary result */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                  {/* Map area */}
                  <div className="bg-white border border-slate-200/50 rounded-2xl overflow-hidden shadow-sm h-[300px] relative no-print">
                    <div id="tourist-map" style={{ width: "100%", height: "100%", zIndex: 1 }} />
                  </div>

                  <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm min-h-[400px] flex flex-col justify-between">
                    <div className="space-y-4">
                      <h4 className="font-poppins font-bold text-sm text-[#1E1B18] border-b border-slate-100 pb-2 mb-4 flex items-center gap-1.5">
                        📖 Carnet de route personnalisé
                      </h4>
                      
                      {loadingTourist ? (
                        <div className="space-y-4 animate-pulse py-8">
                          <div className="h-4 bg-slate-100 w-3/4 rounded" />
                          <div className="h-3 bg-slate-100 w-full rounded" />
                          <div className="h-3 bg-slate-100 w-5/6 rounded" />
                          <div className="h-3 bg-slate-100 w-11/12 rounded" />
                          <div className="h-4 bg-slate-100 w-1/2 rounded pt-4" />
                          <div className="h-3 bg-slate-100 w-full rounded" />
                        </div>
                      ) : touristItinerary ? (
                        <div className="space-y-4">
                          <div id="print-area" className="prose prose-sm text-slate-700 max-w-none text-xs leading-relaxed font-sans whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-200/60 shadow-inner">
                            {touristItinerary}
                          </div>
                          <div className="flex flex-wrap gap-2.5 pt-2 no-print">
                            <button
                              onClick={() => {
                                const text = encodeURIComponent(touristItinerary);
                                window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
                              }}
                              className="bg-[#25D366] hover:bg-[#20BA56] text-white font-poppins font-bold text-xs px-4 py-2 rounded-xl shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              Partager sur WhatsApp
                            </button>
                            <button
                              onClick={() => {
                                window.print();
                              }}
                              className="bg-slate-800 hover:bg-slate-700 text-white font-poppins font-bold text-xs px-4 py-2 rounded-xl shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              Imprimer / Télécharger en PDF
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-16 text-slate-400 space-y-2">
                          <Map className="w-12 h-12 mx-auto text-slate-350 stroke-1" />
                          <p className="text-xs font-sans">Renseignez vos préférences à gauche et cliquez sur "Générer mon carnet".</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </main>
      </div>

      {/* Premium Dark Footer matching the luxury theme */}
      <motion.footer 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="bg-[#1E1B18] text-slate-300 border-t border-slate-800 shadow-inner mt-12 w-full shrink-0 relative z-30" 
        id="app_premium_footer"
      >
        <div className="max-w-7xl mx-auto px-6 py-12">
          {/* Main columns grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {/* Column 1: Brand Info */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg overflow-hidden shadow-sm border border-slate-700/60 flex items-center justify-center bg-slate-800">
                  <img src="/assets/logo.png" alt="O'gust Logo" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-base font-poppins font-bold tracking-tight text-white">
                    O'gust <span className="text-xs text-[#D4AF37] bg-[#D4AF37]/10 px-2 py-0.5 rounded-full font-semibold">Club</span>
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase font-semibold">Conciergerie Gastronomique</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 font-sans max-w-sm leading-relaxed italic">
                « Trouvez le restaurant idéal grâce à l'Intelligence Artificielle. »
              </p>
              <div className="space-y-2 text-xs text-slate-300 font-sans pt-2">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#D4AF37]" />
                  <a href="mailto:contact@ogust.club" className="hover:text-[#D4AF37] transition-colors">contact@ogust.club</a>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#D4AF37]" />
                  <span>Abidjan, Côte d'Ivoire</span>
                </div>
              </div>
            </div>

            {/* Column 2: Navigation */}
            <div className="space-y-3.5">
              <h4 className="text-[10px] font-poppins font-bold uppercase tracking-widest text-[#D4AF37]">Navigation</h4>
              <ul className="space-y-2 text-xs text-slate-400 font-sans">
                <li>
                  <button 
                    onClick={() => setActiveTab("home")} 
                    className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer text-left transform inline-block"
                  >
                    Accueil
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => { setActiveTab("search"); handleResetFilters(); }} 
                    className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer text-left transform inline-block"
                  >
                    Recherche
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => setActiveTab("favorites")} 
                    className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer text-left transform inline-block"
                  >
                    Favoris
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => setActiveTab("profile")} 
                    className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer text-left transform inline-block"
                  >
                    Historique & Profil
                  </button>
                </li>
                <li><a href="/about.html" className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 transform inline-block">À propos</a></li>
                <li><a href="/faq.html" className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 transform inline-block">FAQ</a></li>
                <li><a href="mailto:contact@ogust.club" className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 transform inline-block">Contact</a></li>
              </ul>
            </div>

            {/* Column 3: Fonctionnalités */}
            <div className="space-y-3.5">
              <h4 className="text-[10px] font-poppins font-bold uppercase tracking-widest text-[#D4AF37]">Fonctionnalités</h4>
              <ul className="space-y-2 text-xs text-slate-400 font-sans">
                <li><button onClick={() => setActiveTab("home")} className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer">Recommandations IA</button></li>
                <li><button onClick={() => setActiveTab("search")} className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer">Recherche intelligente</button></li>
                <li><button onClick={() => setActiveTab("search")} className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer">Carte interactive</button></li>
                <li><button onClick={() => setActiveTab("details")} className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer">Analyse des sentiments</button></li>
                <li><button onClick={() => setActiveTab("details")} className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer">Résumé des avis</button></li>
                <li><button onClick={() => setActiveTab("details")} className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer">Traduction automatique</button></li>
                <li><button onClick={() => setActiveTab("compare")} className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 cursor-pointer">Comparaison de restaurants</button></li>
              </ul>
            </div>

            {/* Column 4: Support */}
            <div className="space-y-3.5">
              <h4 className="text-[10px] font-poppins font-bold uppercase tracking-widest text-[#D4AF37]">Support</h4>
              <ul className="space-y-2 text-xs text-slate-400 font-sans">
                <li><a href="mailto:contact@ogust.club?subject=Aide%20Ogust" className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 transform inline-block">Centre d'aide</a></li>
                <li><a href="/privacy.html" className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 transform inline-block">Politique de confidentialité</a></li>
                <li><a href="/terms.html" className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 transform inline-block">Conditions d'utilisation</a></li>
                <li><a href="mailto:contact@ogust.club?subject=Signalement%20Ogust" className="hover:text-[#D4AF37] hover:translate-x-1 transition-all duration-200 transform inline-block">Signaler un problème</a></li>
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-slate-800 my-8" />

          {/* Bottom block */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            {/* Social networks & Back to top */}
            <div className="flex flex-wrap items-center gap-4">
              {/* Social Icons */}
              <span className="text-[10px] text-slate-500">Réseaux sociaux officiels à venir</span>

              {/* Back to top button */}
              <button
                onClick={() => {
                  const scrollContainer = document.getElementById("screen_stage") || window;
                  scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 hover:border-[#D4AF37] hover:bg-[#D4AF37]/10 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] transition-all cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                Retour en haut
              </button>
            </div>

            {/* Copyright text */}
            <div className="text-slate-500 font-mono text-[9px] text-center sm:text-right leading-relaxed">
              <p>© 2026 O'gust Club — Tous droits réservés.</p>
              <p>Développé dans le cadre d'un projet d'Intelligence Artificielle.</p>
              <p>© OpenStreetMap contributors — ODbL 1.0.</p>
            </div>
          </div>
        </div>
      </motion.footer>

      {/* Glossary Modal Dialog */}
      <AnimatePresence>
        {isGlossaryOpen && (
          <div className="fixed inset-0 bg-[#1E1B18]/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-3xl h-[550px] flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="bg-[#1E1B18] text-white p-4 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#C84D30]" />
                  <div>
                    <h3 className="font-poppins font-bold text-sm tracking-tight">Dictionnaire Culinaire O'gust</h3>
                    <p className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">L'Art de Vivre et la Gastronomie Ivoirienne</p>
                  </div>
                </div>
                <button
                  aria-label="Fermer le dictionnaire"
                  onClick={() => {
                    setIsGlossaryOpen(false);
                    setSelectedGlossaryTerm(null);
                  }}
                  className="w-7 h-7 rounded-lg hover:bg-white/10 text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body Grid */}
              <div className="flex-1 flex overflow-hidden">
                {/* Sidebar list of terms */}
                <div className="w-1/3 border-r border-slate-100 flex flex-col overflow-y-auto p-3 space-y-1.5 shrink-0 bg-slate-50">
                  <div className="relative mb-2 shrink-0">
                    <input
                      type="text"
                      placeholder="Rechercher un plat..."
                      value={glossarySearchQuery}
                      onChange={(e) => setGlossarySearchQuery(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 font-medium text-slate-800 outline-none text-xs"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  </div>

                  {GLOSSARY_TERMS.filter(item =>
                    item.term.toLowerCase().includes(glossarySearchQuery.toLowerCase())
                  ).map((item) => (
                    <button
                      key={item.term}
                      onClick={() => setSelectedGlossaryTerm(item)}
                      className={`w-full text-left px-3 py-2 rounded-lg font-poppins text-xs font-semibold transition-all cursor-pointer ${
                        selectedGlossaryTerm?.term === item.term
                          ? "bg-[#C84D30] text-white"
                          : "text-slate-700 hover:bg-slate-200/50"
                      }`}
                    >
                      {item.term}
                    </button>
                  ))}
                </div>

                {/* Details view */}
                <div className="flex-1 p-0 overflow-y-auto relative bg-slate-50">
                  {selectedGlossaryTerm ? (
                    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500">
                      
                      {/* Header sans image */}
                      <div className="bg-[#1E1B18] p-6 shrink-0 relative overflow-hidden">
                        <div className="absolute -top-12 -right-12 opacity-5">
                           <BookOpen className="w-48 h-48 text-white" />
                        </div>
                        <h4 className="font-poppins font-extrabold text-white text-3xl leading-tight relative z-10">
                          {selectedGlossaryTerm.term}
                        </h4>
                        {selectedGlossaryTerm.pronunciation && (
                          <span className="font-mono text-[#D4AF37] text-sm font-medium mt-1 block relative z-10">
                            [{selectedGlossaryTerm.pronunciation}]
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-6 space-y-6">
                        <p className="text-[13px] text-slate-700 leading-relaxed font-medium bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                          {selectedGlossaryTerm.description}
                        </p>

                        <div className="space-y-3">
                          <span className="text-[10px] font-poppins font-bold text-slate-400 uppercase tracking-widest block">Ingrédients Clés</span>
                          <div className="flex flex-wrap gap-2">
                            {selectedGlossaryTerm.ingredients.map(ing => (
                              <span key={ing} className="text-[10px] font-poppins font-bold bg-white text-[#C84D30] border border-[#C84D30]/20 shadow-sm px-2.5 py-1 rounded-md">
                                {ing}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-[#1E1B18] to-slate-900 rounded-xl p-5 shadow-lg border border-slate-700/50 relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-4 opacity-5">
                             <Sparkles className="w-24 h-24 text-white" />
                          </div>
                          <div className="flex items-center gap-2 mb-3 relative z-10">
                            <div className="w-7 h-7 rounded-full bg-[#D4AF37]/20 flex items-center justify-center">
                               <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                            </div>
                            <span className="font-poppins font-bold text-[10px] uppercase tracking-widest text-[#D4AF37]">
                              Conseils de Dégustation
                            </span>
                          </div>
                          <p className="text-white/90 font-medium italic text-xs leading-relaxed relative z-10">
                            "{selectedGlossaryTerm.tips}"
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col justify-center items-center text-slate-400 space-y-2 text-center p-8">
                      <BookOpen className="w-10 h-10 stroke-1 text-slate-300" />
                      <p className="text-xs font-sans">Sélectionnez un plat typique dans la liste pour découvrir son histoire, ses secrets de préparation et comment le déguster.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
