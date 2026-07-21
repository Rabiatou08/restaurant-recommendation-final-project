import os
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def generate_synthetic_yelp_data(output_dir="data"):
    """
    Génère un sous-ensemble réaliste synthétique de données de style Yelp
    pour garantir que le projet est immédiatement exécutable hors ligne.
    """
    os.makedirs(output_dir, exist_ok=True)
    
    # 1. Générer les restaurants
    restaurants_data = [
        {
            "yelp_id": "rest_1", "name": "La Trattoria Moderna", "address": "12 Via della Conciliazione",
            "city": "Rome", "state": "Lazio", "postal_code": "00193", "latitude": 41.9026, "longitude": 12.4663,
            "stars": 4.8, "review_count": 256, "is_open": True, "categories": "Italien, Pâtes, Romantique", "price_level": "$$$"
        },
        {
            "yelp_id": "rest_2", "name": "Le Petit Sommelier", "address": "49 Avenue du Maine",
            "city": "Paris", "state": "Île-de-France", "postal_code": "75014", "latitude": 48.8412, "longitude": 2.3214,
            "stars": 4.8, "review_count": 120, "is_open": True, "categories": "Bistro Français, Vins, Terroir", "price_level": "$$$"
        },
        {
            "yelp_id": "rest_3", "name": "Kintsugi Sushi", "address": "8 Rue de la Charité",
            "city": "Lyon", "state": "Auvergne-Rhône-Alpes", "postal_code": "69002", "latitude": 45.7534, "longitude": 4.8321,
            "stars": 4.9, "review_count": 184, "is_open": True, "categories": "Japonais, Sushi, Omokase, Traditionnel", "price_level": "$$$$"
        },
        {
            "yelp_id": "rest_4", "name": "Osteria Bianca", "address": "14 Rue de la République",
            "city": "Marseille", "state": "Provence-Alpes-Côte d'Azur", "postal_code": "13001", "latitude": 43.2965, "longitude": 5.3698,
            "stars": 4.7, "review_count": 98, "is_open": True, "categories": "Italien, Moderne, Trattoria", "price_level": "$$"
        },
        {
            "yelp_id": "rest_5", "name": "Le Gourmet Artisanal", "address": "10 Rue Mercière",
            "city": "Lyon", "state": "Auvergne-Rhône-Alpes", "postal_code": "69002", "latitude": 45.7612, "longitude": 4.8329,
            "stars": 4.8, "review_count": 256, "is_open": True, "categories": "Burger, Burger Premium, Américain, Local", "price_level": "$$$"
        },
        {
            "yelp_id": "rest_6", "name": "L'Olivier Bleu", "address": "28 Rue Saint-Ferréol",
            "city": "Marseille", "state": "Provence-Alpes-Côte d'Azur", "postal_code": "13001", "latitude": 43.2941, "longitude": 5.3742,
            "stars": 4.6, "review_count": 124, "is_open": True, "categories": "Méditerranéen, Végétarien, Grillades", "price_level": "$$"
        },
        {
            "yelp_id": "rest_7", "name": "The Smokehouse", "address": "78 Avenue des Champs-Élysées",
            "city": "Paris", "state": "Île-de-France", "postal_code": "75008", "latitude": 48.8712, "longitude": 2.3045,
            "stars": 4.2, "review_count": 312, "is_open": True, "categories": "Américain, Grillades, BBQ", "price_level": "$$"
        }
    ]
    
    # Remplir pour avoir 20 restaurants
    for i in range(8, 31):
        city = ["Paris", "Lyon", "Marseille", "Rome"][i % 4]
        lat = 48.8566 + np.random.uniform(-0.05, 0.05) if city == "Paris" else 45.75 + np.random.uniform(-0.05, 0.05)
        lon = 2.3522 + np.random.uniform(-0.05, 0.05) if city == "Paris" else 4.83 + np.random.uniform(-0.05, 0.05)
        price = ["$", "$$", "$$$", "$$$$"][i % 4]
        cats = ["Africain, Traditionnel", "Asiatique, Ramen, Nouilles", "Café, Brunch", "Fast-food, Tex-Mex", "Pâtisserie, Dessert, Salon de thé"][i % 5]
        restaurants_data.append({
            "yelp_id": f"rest_{i}",
            "name": f"Gourmet Spot {i}",
            "address": f"{i} Rue de la Gastronomie",
            "city": city,
            "state": "Region",
            "postal_code": "00000",
            "latitude": float(lat),
            "longitude": float(lon),
            "stars": float(np.round(np.random.uniform(3.5, 5.0), 1)),
            "review_count": int(np.random.randint(15, 200)),
            "is_open": True,
            "categories": cats,
            "price_level": price
        })
        
    df_rest = pd.DataFrame(restaurants_data)
    df_rest.to_csv(os.path.join(output_dir, "yelp_academic_dataset_business.csv"), index=False)
    
    # 2. Générer les avis associés
    reviews_data = []
    review_templates = [
        "Une expérience tout simplement magique ! Les plats sont d'une finesse incroyable, particulièrement les pâtes fraîches à la truffe.",
        "Excellent rapport qualité-prix. Service attentionné et souriant, le cadre est chaleureux et intime, idéal pour un dîner romantique.",
        "Cuisine savoureuse et très originale. La présentation est digne d'un étoilé, avec des saveurs explosives en bouche !",
        "Un de mes endroits préférés en ville. Ambiance feutrée, cocktail création fabuleux, et des ingrédients bio d'une grande fraîcheur.",
        "Très bon service mais le temps d'attente à l'entrée était un peu long le samedi soir. Néanmoins la cuisine vaut le détour !",
        "Cadre moderne chic et épuré. Les sushis traditionnels sont d'une précision chirurgicale, un vrai délice de connaisseur.",
        "Le burger signature est incroyable, le fromage local fondu et le pain artisanal font toute la différence !"
    ]
    
    review_id_counter = 1
    for _, rest in df_rest.iterrows():
        # Générer 5 avis par restaurant pour le RAG
        for j in range(5):
            stars = np.round(np.clip(rest["stars"] + np.random.uniform(-0.5, 0.5), 1.0, 5.0), 0)
            text = review_templates[(rest["id"] + j) % len(review_templates)]
            created = datetime.now() - timedelta(days=int(np.random.randint(1, 365)))
            reviews_data.append({
                "review_id": f"rev_{review_id_counter}",
                "user_id": f"user_{np.random.randint(1, 100)}",
                "business_id": rest["yelp_id"],
                "stars": float(stars),
                "text": text,
                "date": created.strftime("%Y-%m-%d %H:%M:%S")
            })
            review_id_counter += 1
            
    df_reviews = pd.DataFrame(reviews_data)
    df_reviews.to_csv(os.path.join(output_dir, "yelp_academic_dataset_review.csv"), index=False)
    
    print(f"Génération de {len(df_rest)} restaurants et {len(df_reviews)} avis terminée avec succès.")

def prepare_and_clean_data(input_dir="data", output_dir="data"):
    """
    Fonction principale de nettoyage et de préparation.
    Traite les valeurs manquantes, supprime les doublons, et enregistre en CSV et Parquet.
    """
    business_file = os.path.join(input_dir, "yelp_academic_dataset_business.csv")
    review_file = os.path.join(input_dir, "yelp_academic_dataset_review.csv")
    
    # Générer des données d'exemple si les fichiers Yelp réels ne sont pas présents
    if not os.path.exists(business_file) or not os.path.exists(review_file):
        print("Fichiers Yelp introuvables. Génération d'un jeu de données synthétique pour le prototype...")
        generate_synthetic_yelp_data(input_dir)
        
    print("Chargement des données pour nettoyage...")
    df_rest = pd.read_csv(business_file)
    df_reviews = pd.read_csv(review_file)
    
    # 1. Nettoyage des restaurants
    print("Nettoyage des restaurants...")
    df_rest = df_rest.drop_duplicates(subset=["yelp_id"])
    df_rest["stars"] = df_rest["stars"].fillna(df_rest["stars"].median())
    df_rest["review_count"] = df_rest["review_count"].fillna(0).astype(int)
    df_rest["categories"] = df_rest["categories"].fillna("Restaurant")
    df_rest["price_level"] = df_rest["price_level"].fillna("$$")
    
    # Filtre de sécurité : ne garder que les restaurants
    # Dans Yelp, on filtre sur les catégories contenant 'Food', 'Restaurants', etc.
    # Ici, nous avons déjà des restaurants.
    
    # 2. Nettoyage des avis
    print("Nettoyage des avis...")
    df_reviews = df_reviews.drop_duplicates(subset=["review_id"])
    df_reviews = df_reviews.dropna(subset=["text"])
    df_reviews["stars"] = df_reviews["stars"].astype(float)
    df_reviews["date"] = pd.to_datetime(df_reviews["date"])
    
    # Enregistrer les fichiers nettoyés en CSV et Parquet
    os.makedirs(output_dir, exist_ok=True)
    
    df_rest.to_csv(os.path.join(output_dir, "cleaned_restaurants.csv"), index=False)
    df_rest.to_parquet(os.path.join(output_dir, "cleaned_restaurants.parquet"), index=False)
    
    df_reviews.to_csv(os.path.join(output_dir, "cleaned_reviews.csv"), index=False)
    df_reviews.to_parquet(os.path.join(output_dir, "cleaned_reviews.parquet"), index=False)
    
    print(f"Nettoyage terminé. Données prêtes dans '{output_dir}'.")
    return df_rest, df_reviews

if __name__ == "__main__":
    prepare_and_clean_data()
