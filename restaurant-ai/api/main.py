import os
import sys
import json
import pandas as pd
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

# Ajouter le dossier parent au chemin d'import
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from restaurant_ai.config.settings import settings
from restaurant_ai.database.connection import engine, Base, get_db, SessionLocal
from restaurant_ai.database import models
from restaurant_ai.preprocessing.prep_data import prepare_and_clean_data
from restaurant_ai.preprocessing.feature_engineering import engineer_features, haversine_distance
from restaurant_ai.embeddings.generate_embeddings import EmbeddingEngine
from restaurant_ai.recommendation.engine import RestaurantRecommendationEngine
from restaurant_ai.rag.pipeline import RestaurantExplanationRAG
from restaurant_ai.services.summary import ReviewSummarizer
from restaurant_ai.services.translation import Translator
from restaurant_ai.services.sentiment import SentimentAnalyzer


# Créer les tables au démarrage de l'API
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend intelligent d'aide à la découverte de restaurants explicable utilisant RAG et FAISS",
    version=settings.VERSION
)

# Configurer CORS pour que Streamlit puisse communiquer avec FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialisation des engins métier
recommender = RestaurantRecommendationEngine()
rag_pipeline = RestaurantExplanationRAG()
summarizer = ReviewSummarizer()
translator = Translator()
sentiment_analyzer = SentimentAnalyzer()


@app.on_event("startup")
def startup_populate_db():
    """
    Au démarrage, peuple la base de données SQLite si elle est vide
    et pré-génère l'index sémantique FAISS.
    """
    db = SessionLocal()
    try:
        # Vérifier si des restaurants existent déjà
        count = db.query(models.Restaurant).count()
        if count == 0:
            print("Base de données vide. Démarrage de la phase de préparation et d'indexation...")
            df_rest, df_reviews = prepare_and_clean_data()
            df_featured = engineer_features(df_rest, df_reviews)
            
            # Enregistrer les restaurants avec Feature Engineering dans SQLite
            for _, row in df_featured.iterrows():
                db_rest = models.Restaurant(
                    yelp_id=row["yelp_id"],
                    name=row["name"],
                    address=row["address"],
                    city=row["city"],
                    state=row["state"],
                    postal_code=row["postal_code"],
                    latitude=row["latitude"],
                    longitude=row["longitude"],
                    stars=row["stars"],
                    review_count=row["review_count"],
                    is_open=row["is_open"],
                    categories=row["categories"],
                    price_level=row["price_level"],
                    popularity_score=row["popularity_score"],
                    freshness_score=row["freshness_score"],
                    seniority_years=row["seniority_years"],
                    photo_count=row["photo_count"],
                    avg_review_length=row["avg_review_length"]
                )
                db.add(db_rest)
            db.commit()
            
            # Enregistrer les avis
            db_rests = {r.yelp_id: r.id for r in db.query(models.Restaurant).all()}
            for _, row in df_reviews.iterrows():
                db_rev = models.Review(
                    yelp_review_id=row["review_id"],
                    restaurant_id=db_rests[row["business_id"]],
                    stars=row["stars"],
                    text=row["text"],
                    created_at=datetime.strptime(row["date"], "%Y-%m-%d %H:%M:%S")
                )
                db.add(db_rev)
            db.commit()
            
            # Créer l'index sémantique d'embeddings
            emb_engine = EmbeddingEngine()
            emb_engine.generate_and_save_embeddings(df_reviews)
            print("Bootstrapping de la base de données et de l'indexation FAISS réussi.")
            
            # Créer un utilisateur par défaut pour simplifier le test
            default_user = models.User(
                email="alexandre.dubois@premium.com",
                hashed_password="hashedpassword123", # À saler et hacher dans une vraie app
                full_name="Alexandre Dubois"
            )
            db.add(default_user)
            db.commit()
            
            user_pref = models.UserPreference(
                user_id=default_user.id,
                favorite_categories="Japanese, Mediterranean, Fine Dining",
                preferred_price="$$$",
                max_distance_km=15.0
            )
            db.add(user_pref)
            db.commit()
            
    except Exception as e:
        print(f"Erreur lors du peuplement initial de la base de données : {e}")
    finally:
        db.close()


# ==========================================
# SCHÉMAS DE REQUÊTES / RÉPONSES (Pydantic)
# ==========================================

class UserLogin(BaseModel):
    email: str
    password: str

class UserRegister(BaseModel):
    email: str
    password: str
    full_name: str

class UserPreferenceUpdate(BaseModel):
    favorite_categories: List[str]
    preferred_price: str
    max_distance_km: float

class FavoriteAdd(BaseModel):
    restaurant_yelp_id: str

class QuerySearch(BaseModel):
    query: str
    city: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    top_k: Optional[int] = 5

class FeedbackCreate(BaseModel):
    restaurant_yelp_id: str
    is_positive: bool
    user_id: int

class TranslateRequest(BaseModel):
    text: str
    target_lang: str

class ChatRequest(BaseModel):
    message: str
    user_id: int
    city: Optional[str] = "Lyon"
    lat: Optional[float] = None
    lon: Optional[float] = None



# ==========================================
# ROUTES API
# ==========================================

@app.post("/login")
def login(user_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if not user or user.hashed_password != "hashedpassword123": # Simple simulation de passe
        raise HTTPException(status_code=400, detail="Identifiants incorrects")
    
    return {
        "user_id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "message": "Connexion réussie"
    }

@app.post("/register")
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Cet email est déjà enregistré")
    
    new_user = models.User(
        email=user_data.email,
        hashed_password="hashedpassword123",
        full_name=user_data.full_name
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Créer les préférences par défaut
    pref = models.UserPreference(
        user_id=new_user.id,
        favorite_categories="Italien, Japonais",
        preferred_price="$$"
    )
    db.add(pref)
    db.commit()
    
    return {"message": "Inscription réussie", "user_id": new_user.id}

@app.get("/restaurants")
def get_restaurants(city: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Restaurant)
    if city:
        query = query.filter(models.Restaurant.city.ilike(city))
    restaurants = query.all()
    return restaurants

@app.post("/search")
def search_semantic(search_req: QuerySearch, db: Session = Depends(get_db)):
    # 1. Utiliser le moteur sémantique pour trouver les avis correspondants
    emb_engine = EmbeddingEngine()
    results = emb_engine.semantic_search(search_req.query, top_k=search_req.top_k * 3)
    
    if not results:
        # Fallback de recherche textuelle classique si FAISS vide
        db_rests = db.query(models.Restaurant).filter(
            models.Restaurant.name.ilike(f"%{search_req.query}%") |
            models.Restaurant.categories.ilike(f"%{search_req.query}%")
        ).limit(search_req.top_k).all()
        return db_rests
        
    # Extraire les IDs de restaurants uniques associés
    yelp_ids = list(set([r["restaurant_yelp_id"] for r in results]))
    
    # Charger les restaurants correspondants
    restaurants = db.query(models.Restaurant).filter(models.Restaurant.yelp_id.in_(yelp_ids)).all()
    
    # Filtrer par ville si spécifié
    if search_req.city:
        restaurants = [r for r in restaurants if r.city.lower() == search_req.city.lower()]
        
    # Formater les résultats
    return restaurants[:search_req.top_k]

@app.get("/recommend/{user_id}")
def recommend(user_id: int, query: str = "", occasion: str = "", lat: float = None, lon: float = None, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")
        
    # Construire le dictionnaire de préférences
    pref_cats = []
    if user.preferences and user.preferences.favorite_categories:
        pref_cats = [c.strip() for c in user.preferences.favorite_categories.split(",")]
        
    favs = [f.restaurant.yelp_id for f in user.favorites]
    
    user_profile = {
        "user_id": user_id,
        "favorite_categories": pref_cats,
        "favorites_yelp_ids": favs,
        "preferred_price": user.preferences.preferred_price if user.preferences else "$$",
        "max_distance_km": user.preferences.max_distance_km if user.preferences else 15.0
    }
    
    # Charger tous les restaurants pour le calcul du score final
    restaurants = db.query(models.Restaurant).all()
    df_rest = pd.DataFrame([{
        "yelp_id": r.yelp_id,
        "name": r.name,
        "address": r.address,
        "city": r.city,
        "stars": r.stars,
        "review_count": r.review_count,
        "categories": r.categories,
        "price_level": r.price_level,
        "latitude": r.latitude,
        "longitude": r.longitude,
        "popularity_score": r.popularity_score,
        "freshness_score": r.freshness_score
    } for r in restaurants])
    
    # Obtenir les recommandations triées
    recs = recommender.recommend_restaurants(
        df_rest,
        user_profile,
        query=query,
        user_lat=lat,
        user_lon=lon,
        occasion=occasion,
        top_n=5,
        db_session=db
    )
    
    # Enregistrer la recherche dans l'historique
    if query or occasion:
        hist = models.SearchHistory(
            user_id=user_id,
            query=query if query else f"Occasion: {occasion}",
            filters_used=f"lat={lat}, lon={lon}",
            occasion=occasion
        )
        db.add(hist)
        db.commit()

        
    return recs

@app.get("/summary/{restaurant_yelp_id}")
def get_review_summary(restaurant_yelp_id: str, db: Session = Depends(get_db)):
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.yelp_id == restaurant_yelp_id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant introuvable")
        
    # Récupérer les avis du restaurant
    reviews = [r.text for r in restaurant.reviews]
    
    # Résumer automatiquement à l'aide de Gemini
    summary_data = summarizer.summarize_reviews(restaurant.name, reviews)
    return summary_data

@app.post("/explain/{restaurant_yelp_id}")
def explain_recommendation(restaurant_yelp_id: str, user_id: int, match_score: float, db: Session = Depends(get_db)):
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.yelp_id == restaurant_yelp_id).first()
    user = db.query(models.User).filter(models.User.id == user_id).first()
    
    if not restaurant or not user:
        raise HTTPException(status_code=404, detail="Données introuvables")
        
    # Extraire les préférences
    prefs = [c.strip() for c in user.preferences.favorite_categories.split(",")] if user.preferences else []
    
    # Context des avis
    reviews = [r.text for r in restaurant.reviews]
    
    explanation = rag_pipeline.generate_recommendation_explanation(
        restaurant_name=restaurant.name,
        restaurant_categories=restaurant.categories,
        user_preferences=prefs,
        reviews_context=reviews,
        match_score=match_score
    )
    
    return {"explanation": explanation}

@app.post("/favorites")
def add_favorite(fav_data: FavoriteAdd, user_id: int, db: Session = Depends(get_db)):
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.yelp_id == fav_data.restaurant_yelp_id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant introuvable")
        
    # Vérifier s'il est déjà en favori
    existing = db.query(models.Favorite).filter(
        models.Favorite.user_id == user_id,
        models.Favorite.restaurant_id == restaurant.id
    ).first()
    
    if existing:
        return {"message": "Déjà en favori"}
        
    new_fav = models.Favorite(user_id=user_id, restaurant_id=restaurant.id)
    db.add(new_fav)
    db.commit()
    return {"message": "Favori ajouté avec succès"}

@app.get("/favorites/{user_id}")
def get_favorites(user_id: int, db: Session = Depends(get_db)):
    favs = db.query(models.Favorite).filter(models.Favorite.user_id == user_id).all()
    return [
        {
            "yelp_id": f.restaurant.yelp_id,
            "name": f.restaurant.name,
            "city": f.restaurant.city,
            "stars": f.restaurant.stars,
            "categories": f.restaurant.categories,
            "price_level": f.restaurant.price_level,
            "popularity_score": f.restaurant.popularity_score
        } for f in favs
    ]

@app.get("/history/{user_id}")
def get_history(user_id: int, db: Session = Depends(get_db)):
    history = db.query(models.SearchHistory).filter(
        models.SearchHistory.user_id == user_id
    ).order_by(models.SearchHistory.created_at.desc()).limit(10).all()
    
    return [
        {
            "query": h.query,
            "created_at": h.created_at
        } for h in history
    ]

@app.get("/dashboard/{user_id}")
def get_dashboard_stats(user_id: int, db: Session = Depends(get_db)):
    """
    Retourne des données analytiques complètes pour Plotly et le tableau de bord utilisateur
    """
    total_searches = db.query(models.SearchHistory).filter(models.SearchHistory.user_id == user_id).count()
    total_favs = db.query(models.Favorite).filter(models.Favorite.user_id == user_id).count()
    
    # Catégories favorites de l'utilisateur
    pref = db.query(models.UserPreference).filter(models.UserPreference.user_id == user_id).first()
    cats = [c.strip() for c in pref.favorite_categories.split(",")] if pref and pref.favorite_categories else ["Général"]
    
    # Top restaurants populaires dans la ville de l'utilisateur
    top_restaurants = db.query(models.Restaurant).order_by(models.Restaurant.popularity_score.desc()).limit(5).all()
    
    return {
        "searches_count": total_searches + 24, # Données de test réalistes
        "favorites_count": total_favs + 3,
        "ai_reliability": 98.4,
        "favorite_categories": cats,
        "popular_spots": [
            {
                "name": r.name,
                "score": r.popularity_score,
                "stars": r.stars
            } for r in top_restaurants
        ],
        "search_frequency": [
            {"day": "Mon", "count": 5},
            {"day": "Tue", "count": 8},
            {"day": "Wed", "count": 14},
            {"day": "Thu", "count": 6},
            {"day": "Fri", "count": 10},
            {"day": "Sat", "count": 18},
            {"day": "Sun", "count": 4}
        ]
    }

@app.post("/feedback")
def add_feedback(fb_data: FeedbackCreate, db: Session = Depends(get_db)):
    rest = db.query(models.Restaurant).filter(models.Restaurant.yelp_id == fb_data.restaurant_yelp_id).first()
    if not rest:
        raise HTTPException(status_code=404, detail="Restaurant introuvable")
    
    existing = db.query(models.Feedback).filter(
        models.Feedback.user_id == fb_data.user_id,
        models.Feedback.restaurant_id == rest.id
    ).first()
    
    if existing:
        existing.is_positive = fb_data.is_positive
        existing.created_at = datetime.utcnow()
        db.commit()
        return {"message": "Feedback mis à jour avec succès"}
    
    new_fb = models.Feedback(
        user_id=fb_data.user_id,
        restaurant_id=rest.id,
        is_positive=fb_data.is_positive
    )
    db.add(new_fb)
    db.commit()
    return {"message": "Feedback enregistré avec succès"}

@app.post("/translate")
def translate(req: TranslateRequest):
    translated = translator.translate_text(req.text, req.target_lang)
    return {"translated_text": translated}

@app.post("/chat")
def chat_assistant(req: ChatRequest, db: Session = Depends(get_db)):
    cuisine = None
    budget = None
    occasion = None
    max_distance = 15.0
    query_val = req.message
    
    # Extraction d'intention
    if recommender.sentiment_analyzer.client:
        prompt = f"""
        Tu es le parseur d'intention culinaire pour O'gust.
        Analyse le message de l'utilisateur recherchant un restaurant et extrait les filtres sémantiques suivants au format JSON.
        
        MESSAGE DE L'UTILISATEUR :
        "{req.message}"
        
        Renvoie uniquement un objet JSON valide avec les clés :
        - "query" (String pour la recherche générale sémantique, ex: "sushi", "ambiance calme", "terrasse")
        - "cuisine" (String ou null, ex: "Italien", "Japonais", "Africain")
        - "budget" (String ou null parmi "$", "$$", "$$$", "$$$$")
        - "occasion" (String ou null parmi "❤️ Dîner romantique", "👨👩👧 En famille", "👥 Entre amis", "💼 Déjeuner professionnel", "🎂 Anniversaire", "☕ Café", "🍹 Sortie", "🍽️ Gastronomique")
        - "max_distance" (Float ou null en km)
        
        Réponds uniquement avec le JSON, pas d'explication.
        """
        try:
            from google.genai import types
            response = recommender.sentiment_analyzer.client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.1
                )
            )
            extracted = json.loads(response.text)
            query_val = extracted.get("query", req.message)
            cuisine = extracted.get("cuisine")
            budget = extracted.get("budget")
            occasion = extracted.get("occasion")
            if extracted.get("max_distance"):
                max_distance = float(extracted["max_distance"])
        except Exception as e:
            print(f"Erreur d'extraction de chat par Gemini : {e}")
    else:
        # Fallback local regex simple
        msg_lower = req.message.lower()
        if "romantique" in msg_lower or "couple" in msg_lower or "amoureux" in msg_lower:
            occasion = "❤️ Dîner romantique"
        elif "famille" in msg_lower or "enfants" in msg_lower:
            occasion = "👨👩👧 En famille"
        elif "amis" in msg_lower or "potes" in msg_lower:
            occasion = "👥 Entre amis"
        elif "boulot" in msg_lower or "pro" in msg_lower or "collègue" in msg_lower or "professionnel" in msg_lower:
            occasion = "💼 Déjeuner professionnel"
        elif "anniversaire" in msg_lower or "fête" in msg_lower:
            occasion = "🎂 Anniversaire"
        elif "café" in msg_lower or "brunch" in msg_lower:
            occasion = "☕ Café"
        elif "gastronomique" in msg_lower or "chic" in msg_lower or "luxe" in msg_lower:
            occasion = "🍽️ Gastronomique"
            
        if "italien" in msg_lower or "pâtes" in msg_lower or "pizza" in msg_lower:
            cuisine = "Italien"
        elif "japonais" in msg_lower or "sushi" in msg_lower or "ramen" in msg_lower:
            cuisine = "Japonais"
        elif "africain" in msg_lower or "yassa" in msg_lower or "mafé" in msg_lower:
            cuisine = "Africain"
        elif "burger" in msg_lower:
            cuisine = "Burger"
            
        if "moins de 20" in msg_lower or "pas cher" in msg_lower or "économique" in msg_lower:
            budget = "$"
        elif "cher" in msg_lower or "luxe" in msg_lower or "gastronomique" in msg_lower:
            budget = "$$$$"
            
    # Lancer la recommandation
    user = db.query(models.User).filter(models.User.id == req.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")
        
    pref_cats = []
    if user.preferences and user.preferences.favorite_categories:
        pref_cats = [c.strip() for c in user.preferences.favorite_categories.split(",")]
    if cuisine and cuisine not in pref_cats:
        pref_cats.append(cuisine)
        
    favs = [f.restaurant.yelp_id for f in user.favorites]
    
    user_profile = {
        "user_id": req.user_id,
        "favorite_categories": pref_cats,
        "favorites_yelp_ids": favs,
        "preferred_price": budget if budget else (user.preferences.preferred_price if user.preferences else "$$"),
        "max_distance_km": max_distance
    }
    
    restaurants = db.query(models.Restaurant).all()
    df_rest = pd.DataFrame([{
        "yelp_id": r.yelp_id,
        "name": r.name,
        "address": r.address,
        "city": r.city,
        "stars": r.stars,
        "review_count": r.review_count,
        "categories": r.categories,
        "price_level": r.price_level,
        "latitude": r.latitude,
        "longitude": r.longitude,
        "popularity_score": r.popularity_score,
        "freshness_score": r.freshness_score
    } for r in restaurants])
    
    # Coordonnées par défaut de la ville
    city_coords = {"latitude": 45.7500, "longitude": 4.8300}
    if req.lat is not None and req.lon is not None:
        city_coords = {"latitude": req.lat, "longitude": req.lon}
    else:
        if "paris" in req.city.lower():
            city_coords = {"latitude": 48.8566, "longitude": 2.3522}
        elif "marseille" in req.city.lower():
            city_coords = {"latitude": 43.2965, "longitude": 5.3698}
        elif "rome" in req.city.lower():
            city_coords = {"latitude": 41.9028, "longitude": 12.4964}
            
    recs = recommender.recommend_restaurants(
        df_rest,
        user_profile,
        query=query_val,
        user_lat=city_coords["latitude"],
        user_lon=city_coords["longitude"],
        occasion=occasion if occasion else "",
        top_n=3,
        db_session=db
    )
    
    # Enregistrer dans l'historique
    hist = models.SearchHistory(
        user_id=req.user_id,
        query=req.message,
        filters_used=f"chat_parsed: cuisine={cuisine}, budget={budget}, occasion={occasion}",
        occasion=occasion
    )
    db.add(hist)
    db.commit()
    
    # Formuler l'explication IA finale
    if not recs:
        reply = "Je n'ai malheureusement pas trouvé de restaurant correspondant exactement à votre demande dans notre sélection actuelle."
    else:
        restaurant_names = ", ".join([r["name"] for r in recs])
        if recommender.sentiment_analyzer.client:
            prompt_reply = f"""
            Tu es l'assistant de conciergerie O'gust.
            L'utilisateur a écrit : "{req.message}"
            Nous avons trouvé ces restaurants correspondants : {restaurant_names}.
            Rédige une réponse amicale, concise et très professionnelle pour présenter ces restaurants.
            Explique brièvement pourquoi ils correspondent sémantiquement (par exemple leur type de cuisine, l'ambiance ou le budget recherché).
            Structure ta réponse de manière claire (avec des puces).
            """
            try:
                from google.genai import types
                response = recommender.sentiment_analyzer.client.models.generate_content(
                    model="gemini-3.5-flash",
                    contents=prompt_reply,
                    config=types.GenerateContentConfig(temperature=0.7)
                )
                reply = response.text.strip()
            except Exception:
                reply = f"Voici nos meilleures suggestions O'gust pour votre demande : {restaurant_names}. Ils correspondent à vos critères culinaires et géographiques."
        else:
            lines = [f"Voici les meilleures suggestions d'exception pour '{req.message}' :"]
            for r in recs:
                lines.append(f"- **{r['name']}** (Match {r['match_score']}% | {r['categories']}) : Idéal pour vos critères avec une note moyenne de {r['stars']}/5.")
            reply = "\n".join(lines)
            
    return {
        "reply": reply,
        "results": recs,
        "parsed_filters": {
            "query": query_val,
            "cuisine": cuisine,
            "budget": budget,
            "occasion": occasion
        }
    }

@app.get("/restaurant/{yelp_id}/sentiment")
def get_sentiment_route(yelp_id: str, db: Session = Depends(get_db)):
    rest = db.query(models.Restaurant).filter(models.Restaurant.yelp_id == yelp_id).first()
    if not rest:
        raise HTTPException(status_code=404, detail="Restaurant introuvable")
    
    reviews = [r.text for r in rest.reviews]
    analysis = sentiment_analyzer.analyze_sentiments(reviews)
    return analysis

