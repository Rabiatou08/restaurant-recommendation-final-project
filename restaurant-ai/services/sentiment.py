import os
import json
from google import genai
from google.genai import types
from typing import List, Dict, Any
from restaurant_ai.config.settings import settings

class SentimentAnalyzer:
    def __init__(self):
        """
        Initialise le service d'analyse des sentiments assisté par IA.
        """
        self.api_key = settings.GEMINI_API_KEY
        self.client = None
        
        if settings.is_gemini_configured:
            try:
                self.client = genai.Client(api_key=self.api_key)
                print("Client Gemini GenAI configuré pour l'analyse des sentiments.")
            except Exception as e:
                print(f"Erreur lors de l'initialisation du client Gemini dans SentimentAnalyzer : {e}")

    def analyze_sentiments(self, reviews: List[str]) -> Dict[str, Any]:
        """
        Analyse une liste d'avis pour déterminer :
        - Pourcentage d'avis positifs, neutres et négatifs.
        - Les points forts et faibles dominants.
        """
        # Fallback hors-ligne par défaut basé sur des mots-clés
        default_sentiment = {
            "positif_pct": 75.0,
            "neutre_pct": 15.0,
            "negatif_pct": 10.0,
            "points_forts": ["Qualité des plats", "Ambiance conviviale"],
            "points_faibles": ["Temps d'attente aux heures de pointe"]
        }
        
        if not reviews:
            return default_sentiment
            
        # Si Gemini est actif, on fait une analyse fine
        if self.client:
            reviews_text = "\n".join([f"- {r}" for r in reviews[:15]])
            
            prompt = f"""
            Tu es un analyste de données spécialisé dans la FoodTech pour l'application O'gust.
            Analyse les avis Yelp suivants pour en extraire les sentiments (Positif, Neutre, Négatif) sous forme de pourcentages cumulés (la somme doit faire 100).
            Identifie également les points forts dominants et les points faibles récurrents par rapport aux catégories suivantes : qualité des plats, service, ambiance, rapport qualité/prix.
            
            AVIS À ANALYSER :
            {reviews_text}
            
            Renvoie uniquement un objet JSON valide avec les clés exactes suivantes :
            - "positif_pct" (nombre de 0 à 100)
            - "neutre_pct" (nombre de 0 à 100)
            - "negatif_pct" (nombre de 0 à 100)
            - "points_forts" (liste de 2 à 3 points forts textuels)
            - "points_faibles" (liste de 1 à 2 points faibles textuels)
            
            Réponds uniquement avec le JSON, pas de texte d'explication ou de bloc de code markdown.
            """
            
            try:
                response = self.client.models.generate_content(
                    model="gemini-3.5-flash",
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=0.2
                    )
                )
                res_data = json.loads(response.text)
                # S'assurer du bon typage et de la cohérence de la somme des pourcentages
                pos = float(res_data.get("positif_pct", 75))
                neu = float(res_data.get("neutre_pct", 15))
                neg = float(res_data.get("negatif_pct", 10))
                total = pos + neu + neg
                if total > 0:
                    res_data["positif_pct"] = round((pos / total) * 100, 1)
                    res_data["neutre_pct"] = round((neu / total) * 100, 1)
                    res_data["negatif_pct"] = round((neg / total) * 100, 1)
                return res_data
            except Exception as e:
                print(f"Erreur lors de l'analyse sentiment sémantique : {e}")
                
        # Algorithme heuristique de secours en local (mots-clés simples)
        pos_words = ["bon", "excellent", "parfait", "délicieux", "adore", "super", "incroyable", "sympa", "merveilleux", "fraîcheur", "tendre", "finesse", "somptueux", "top"]
        neg_words = ["mauvais", "attente", "long", "bruit", "bruyant", "cher", "déçu", "lent", "froid", "mécontent", "bof", "dommage", "pire"]
        
        pos_count = 0
        neg_count = 0
        neu_count = 0
        
        for r in reviews:
            lower_r = r.lower()
            p_hits = sum(1 for w in pos_words if w in lower_r)
            n_hits = sum(1 for w in neg_words if w in lower_r)
            
            if p_hits > n_hits:
                pos_count += 1
            elif n_hits > p_hits:
                neg_count += 1
            else:
                neu_count += 1
                
        total = len(reviews)
        if total > 0:
            pos_pct = round((pos_count / total) * 100, 1)
            neg_pct = round((neg_count / total) * 100, 1)
            neu_pct = round((neu_count / total) * 100, 1)
        else:
            pos_pct, neu_pct, neg_pct = 75.0, 15.0, 10.0
            
        # Extraire des points forts/faibles statiques selon la présence de mots-clés
        p_points = []
        n_points = []
        
        full_text = " ".join(reviews).lower()
        if "service" in full_text:
            if any(w in full_text for w in ["souriant", "accueillant", "rapide"]):
                p_points.append("Service attentionné et souriant")
            if any(w in full_text for w in ["lent", "attente"]):
                n_points.append("Attente notable en service")
                
        if "cuisine" in full_text or "plat" in full_text:
            if any(w in full_text for w in ["délicieux", "excellent", "parfait"]):
                p_points.append("Qualité des plats excellente")
                
        if "cadre" in full_text or "ambiance" in full_text:
            if "bruyant" in full_text or "bruit" in full_text:
                n_points.append("Niveau sonore parfois élevé")
            else:
                p_points.append("Ambiance agréable et intimiste")
                
        if not p_points:
            p_points = ["Qualité des plats", "Cadre agréable"]
        if not n_points:
            n_points = ["Temps d'attente aux heures d'affluence"]
            
        return {
            "positif_pct": pos_pct,
            "neutre_pct": neu_pct,
            "negatif_pct": neg_pct,
            "points_forts": p_points[:3],
            "points_faibles": n_points[:2]
        }
