import pandas as pd
import numpy as np
from datetime import datetime

def haversine_distance(lat1, lon1, lat2, lon2):
    """
    Calcule la distance en kilomètres entre deux points de coordonnées GPS (latitude, longitude).
    """
    R = 6371.0 # Rayon de la Terre en km
    
    phi1 = np.radians(lat1)
    phi2 = np.radians(lat2)
    delta_phi = np.radians(lat2 - lat1)
    delta_lambda = np.radians(lon2 - lon1)
    
    a = np.sin(delta_phi / 2.0)**2 + np.cos(phi1) * np.cos(phi2) * np.sin(delta_lambda / 2.0)**2
    c = 2.0 * np.arctan2(np.sqrt(a), np.sqrt(1.0 - a))
    
    return R * c

def engineer_features(df_rest: pd.DataFrame, df_reviews: pd.DataFrame) -> pd.DataFrame:
    """
    Ajoute des features calculées et optimisées au dataframe des restaurants.
    Calcule :
    - Nombre d'avis
    - Note moyenne
    - Popularité (score basé sur la note et le volume)
    - Ancienneté (années depuis le premier avis)
    - Catégorie principale
    - Prix (numérique 1 à 4)
    - Nombre de photos (simulé)
    - Longueur moyenne des avis
    - Score de fraîcheur (pondération temporelle des avis récents)
    """
    print("Ingénierie des variables (Feature Engineering)...")
    
    # Copier pour éviter les avertissements SettingWithCopy
    df = df_rest.copy()
    
    # 1. Nombre d'avis (review_count) et Note moyenne (stars) sont déjà dans Yelp
    # On recalcule par sécurité ou on valide depuis df_reviews
    
    # 2. Popularité
    # Formule combinant le nombre d'avis et la note moyenne log-pondérée
    # Un restaurant avec 4.5* et 1000 avis est plus populaire qu'un restaurant avec 5* et 2 avis.
    df["popularity_score"] = df["stars"] * np.log1p(df["review_count"])
    df["popularity_score"] = (df["popularity_score"] - df["popularity_score"].min()) / (df["popularity_score"].max() - df["popularity_score"].min() + 1e-6)
    df["popularity_score"] = np.round(df["popularity_score"] * 100, 1) # Score sur 100
    
    # 3. Prix numérique
    price_map = {"$": 1, "$$": 2, "$$$": 3, "$$$$": 4}
    df["price_numeric"] = df["price_level"].map(price_map).fillna(2)
    
    # 4. Nombre de photos (simulé de façon déterministe basé sur l'id et le nombre d'avis)
    # Dans Yelp réel, on joindrait avec yelp_academic_dataset_photo.json
    np.random.seed(42)
    df["photo_count"] = df["review_count"].apply(lambda x: int(np.clip(x * np.random.uniform(0.1, 0.4), 1, 50)))
    
    # 5. Calculs basés sur les avis (df_reviews)
    df_reviews["date"] = pd.to_datetime(df_reviews["date"])
    now = pd.to_datetime(datetime.now())
    
    # Agrégation par restaurant
    stats = []
    for y_id, group in df_reviews.groupby("business_id"):
        # Longueur moyenne des avis
        avg_len = group["text"].str.len().mean()
        
        # Ancienneté (années depuis le premier avis)
        min_date = group["date"].min()
        seniority = max((now - min_date).days / 365.25, 0.1)
        
        # Score de fraîcheur
        # Plus un avis est récent, plus il contribue au score (décroissance exponentielle)
        # fraîcheur = moyenne( exp( - lambda * jours_ancienneté ) )
        days_ago = (now - group["date"]).dt.days
        freshness = np.mean(np.exp(-days_ago / 90)) # Lambda de 90 jours (3 mois de demi-vie)
        
        stats.append({
            "yelp_id": y_id,
            "avg_review_length": float(np.round(avg_len, 1)),
            "seniority_years": float(np.round(seniority, 2)),
            "freshness_score": float(np.round(freshness * 100, 1)) # Score sur 100
        })
        
    df_stats = pd.DataFrame(stats)
    
    # Fusionner les statistiques calculées
    df = pd.merge(df, df_stats, on="yelp_id", how="left")
    
    # Valeurs par défaut pour les restaurants sans avis dans le sous-ensemble
    df["avg_review_length"] = df["avg_review_length"].fillna(120.0)
    df["seniority_years"] = df["seniority_years"].fillna(1.0)
    df["freshness_score"] = df["freshness_score"].fillna(20.0)
    
    # 6. Catégorie principale (première mentionnée)
    df["main_category"] = df["categories"].apply(lambda x: str(x).split(",")[0].strip())
    
    print("Feature Engineering terminé avec succès.")
    return df

if __name__ == "__main__":
    from restaurant_ai.preprocessing.prep_data import prepare_and_clean_data
    df_rest, df_reviews = prepare_and_clean_data()
    df_featured = engineer_features(df_rest, df_reviews)
    print(df_featured[["name", "popularity_score", "freshness_score", "photo_count"]].head())
