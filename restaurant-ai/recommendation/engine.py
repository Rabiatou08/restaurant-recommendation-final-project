import pandas as pd
import numpy as np
from typing import List, Dict, Any

from restaurant_ai.embeddings.generate_embeddings import EmbeddingEngine
from restaurant_ai.preprocessing.feature_engineering import haversine_distance
from restaurant_ai.services.sentiment import SentimentAnalyzer

class RestaurantRecommendationEngine:
    def __init__(self):
        """
        Initialise l'engin de recommandation hybride enrichi.
        """
        self.emb_engine = EmbeddingEngine()
        self.sentiment_analyzer = SentimentAnalyzer()
        
    def _compute_local_sentiment(self, reviews: List[str]) -> float:
        """
        Calcule rapidement le pourcentage d'avis positifs pour un restaurant (de 0.0 à 1.0).
        """
        if not reviews:
            return 0.75 # Valeur par défaut
            
        pos_words = ["bon", "excellent", "parfait", "délicieux", "adore", "super", "incroyable", "sympa", "merveilleux", "fraîcheur", "tendre", "finesse", "top"]
        neg_words = ["mauvais", "attente", "long", "bruit", "bruyant", "cher", "déçu", "lent", "froid", "bof", "dommage", "pire"]
        
        pos_count = 0
        for r in reviews:
            lower_r = r.lower()
            p_hits = sum(1 for w in pos_words if w in lower_r)
            n_hits = sum(1 for w in neg_words if w in lower_r)
            if p_hits >= n_hits:
                pos_count += 1
                
        return pos_count / len(reviews)

    def recommend_restaurants(
        self,
        df_rest: pd.DataFrame,
        user_profile: Dict[str, Any],
        query: str = "",
        user_lat: float = None,
        user_lon: float = None,
        occasion: str = "",
        top_n: int = 5,
        db_session = None
    ) -> List[Dict[str, Any]]:
        """
        Calcule les scores hybrides en intégrant :
        - Les préférences culinaires de l'utilisateur (Content-Based)
        - Le filtrage collaboratif simulé par rapport aux favoris
        - Le feedback utilisateur passé (thumbs 👍 / 👎)
        - L'occasion sélectionnée (Romantique, Famille, etc.)
        - L'analyse des sentiments des avis clients
        - La distance géographique
        """
        df = df_rest.copy()
        n_items = len(df)
        
        # 1. Ajustement des préférences en fonction des feedbacks historiques (👍/👎)
        pref_cats = list(user_profile.get("favorite_categories", []))
        liked_yelp_ids = []
        disliked_yelp_ids = []
        
        if db_session and "user_id" in user_profile:
            from restaurant_ai.database import models
            u_feedbacks = db_session.query(models.Feedback).filter(models.Feedback.user_id == user_profile["user_id"]).all()
            for fb in u_feedbacks:
                # Récupérer l'identifiant yelp du restaurant concerné
                rest_obj = db_session.query(models.Restaurant).filter(models.Restaurant.id == fb.restaurant_id).first()
                if rest_obj:
                    if fb.is_positive:
                        liked_yelp_ids.append(rest_obj.yelp_id)
                        # Booster les catégories appréciées
                        for cat in rest_obj.categories.split(","):
                            cat_clean = cat.strip()
                            if cat_clean not in pref_cats:
                                pref_cats.append(cat_clean)
                    else:
                        disliked_yelp_ids.append(rest_obj.yelp_id)
        
        # 2. Calcul du score Content-Based (Similitude de catégories)
        content_scores = np.zeros(n_items)
        for idx, row in df.iterrows():
            matches = 0
            row_cats = [c.strip().lower() for c in str(row["categories"]).split(",")]
            for p_cat in pref_cats:
                if p_cat.lower() in row_cats:
                    matches += 1
            content_scores[idx] = matches / max(1, len(pref_cats))

        # 3. Calcul du score d'Occasion
        occasion_scores = np.zeros(n_items)
        occasion_mapping = {
            "❤️ Dîner romantique": ["romantique", "fine dining", "japonais", "sushi", "intime"],
            "👨👩👧 En famille": ["convivial", "famille", "burger", "pizzas", "traditionnel", "chaleureux"],
            "👥 Entre amis": ["grillades", "bbq", "burger", "convivial", "vins", "ambiance"],
            "💼 Déjeuner professionnel": ["bistro français", "traditionnel", "sain", "calme"],
            "🎂 Anniversaire": ["gastronomique", "dessert", "romantique", "fête"],
            "☕ Café": ["café", "brunch", "dessert", "salon de thé"],
            "🍹 Sortie": ["vins", "grillades", "bar", "ambiance"],
            "🍽️ Gastronomique": ["gastronomique", "omakase", "fine dining", "sushi"]
        }
        
        if occasion in occasion_mapping:
            occ_keywords = occasion_mapping[occasion]
            for idx, row in df.iterrows():
                row_text = (str(row["name"]) + " " + str(row["categories"])).lower()
                matches = sum(1 for kw in occ_keywords if kw in row_text)
                occasion_scores[idx] = min(1.0, matches / 2.0)

        # 4. Calcul du score de Sentiment
        sentiment_scores = np.zeros(n_items)
        for idx, row in df.iterrows():
            # Si en base de données, on va chercher les vrais avis pour calculer le sentiment local
            if db_session:
                from restaurant_ai.database import models
                db_rest = db_session.query(models.Restaurant).filter(models.Restaurant.yelp_id == row["yelp_id"]).first()
                if db_rest and db_rest.reviews:
                    sentiment_scores[idx] = self._compute_local_sentiment([rev.text for rev in db_rest.reviews])
                    continue
            # Fallback par défaut
            sentiment_scores[idx] = 0.80 if row["stars"] >= 4.5 else 0.70

        # 5. Calcul de la distance géodésique
        distances = []
        max_dist = user_profile.get("max_distance_km", 15.0)
        for idx, row in df.iterrows():
            if user_lat is not None and user_lon is not None and pd.notna(row["latitude"]) and pd.notna(row["longitude"]):
                dist = haversine_distance(user_lat, user_lon, row["latitude"], row["longitude"])
                distances.append(dist)
            else:
                distances.append(None)
        df["distance_km"] = distances

        # 6. Score de budget
        budget_scores = np.zeros(n_items)
        pref_budget = user_profile.get("preferred_price", "$$")
        for idx, row in df.iterrows():
            diff = abs(len(row["price_level"]) - len(pref_budget))
            if diff == 0:
                budget_scores[idx] = 1.0
            elif diff == 1:
                budget_scores[idx] = 0.7
            else:
                budget_scores[idx] = 0.4

        # 7. Combinaison Hybride pondérée
        # Poids : Content (20%), Occasion (15%), Sentiment (20%), Budget (15%), Popularité (20%), Dist (10%)
        final_scores = np.zeros(n_items)
        for idx, row in df.iterrows():
            # Pénalité directe si le restaurant a reçu un thumbs-down par l'utilisateur
            feedback_penalty = 0.0
            if row["yelp_id"] in disliked_yelp_ids:
                feedback_penalty = -0.3
                
            # Bonus si thumbs-up
            feedback_bonus = 0.0
            if row["yelp_id"] in liked_yelp_ids:
                feedback_bonus = 0.15
                
            dist_val = 0.5
            dist = df.loc[idx, "distance_km"]
            if dist is not None:
                dist_val = max(0.0, 1.0 - (dist / max_dist))
                
            pop_score = float(row["popularity_score"]) / 100.0
            
            final_scores[idx] = (
                0.20 * content_scores[idx] +
                0.15 * occasion_scores[idx] +
                0.20 * sentiment_scores[idx] +
                0.15 * budget_scores[idx] +
                0.20 * pop_score +
                0.10 * dist_val +
                feedback_penalty +
                feedback_bonus
            )
            final_scores[idx] = np.clip(final_scores[idx], 0.0, 1.0)

        df["recommendation_score"] = np.round(final_scores * 100, 1)
        df_ranked = df.sort_values(by="recommendation_score", ascending=False)
        
        # Formater les résultats
        recommendations = []
        for _, row in df_ranked.head(top_n).iterrows():
            idx = df[df["yelp_id"] == row["yelp_id"]].index[0]
            
            # Calcul des sous-scores de compatibilité individuels pour le radar/breakdown
            cuisine_pct = int(content_scores[idx] * 100)
            budget_pct = int(budget_scores[idx] * 100)
            
            dist = df.loc[idx, "distance_km"]
            distance_pct = 100
            if dist is not None:
                distance_pct = int(max(0, 100 - (dist / max_dist) * 100))
                
            avis_pct = int(sentiment_scores[idx] * 100)
            
            # Ambiance / Occasion score
            ambiance_pct = 80
            if occasion:
                ambiance_pct = int(occasion_scores[idx] * 100) if occasion_scores[idx] > 0 else 70
                
            # Garantir des valeurs minimales réalistes
            cuisine_pct = max(40, cuisine_pct)
            budget_pct = max(50, budget_pct)
            distance_pct = max(30, distance_pct)
            avis_pct = max(45, avis_pct)
            ambiance_pct = max(60, ambiance_pct)

            recommendations.append({
                "yelp_id": row["yelp_id"],
                "name": row["name"],
                "address": row["address"],
                "city": row["city"],
                "stars": row["stars"],
                "review_count": row["review_count"],
                "categories": row["categories"],
                "price_level": row["price_level"],
                "latitude": row["latitude"],
                "longitude": row["longitude"],
                "distance_km": float(np.round(dist, 2)) if dist is not None else None,
                "popularity_score": row["popularity_score"],
                "freshness_score": row["freshness_score"],
                "match_score": row["recommendation_score"],
                "breakdown": {
                    "cuisine": cuisine_pct,
                    "budget": budget_pct,
                    "distance": distance_pct,
                    "avis": avis_pct,
                    "ambiance": ambiance_pct
                }
            })
            
        return recommendations
