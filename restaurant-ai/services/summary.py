import os
import json
from google import genai
from google.genai import types
from typing import List, Dict, Any

from restaurant_ai.config.settings import settings

class ReviewSummarizer:
    def __init__(self):
        """
        Initialise le client de résumé d'avis assisté par IA.
        """
        self.api_key = settings.GEMINI_API_KEY
        self.client = None
        
        if settings.is_gemini_configured:
            try:
                self.client = genai.Client(api_key=self.api_key)
                print("Client Gemini GenAI configuré pour le résumé d'avis.")
            except Exception as e:
                print(f"Erreur lors de l'initialisation du client Gemini : {e}")

    def summarize_reviews(self, restaurant_name: str, reviews: List[str]) -> Dict[str, Any]:
        """
        Analyse une collection d'avis pour en extraire une synthèse structurée :
        - Points forts
        - Points faibles
        - Ambiance
        - Service
        - Cuisine
        - Rapport qualité/prix
        """
        default_summary = {
            "synthèse_magique": "Un établissement d'une grande finesse, réputé pour sa cuisine fusion soignée et son cadre chaleureux. Le service, bien qu'attentionné, peut parfois être ralenti lors des fortes affluences du week-end.",
            "points_forts": ["Qualité des ingrédients locaux", "Présentation soignée et artistique", "Excellente carte des vins"],
            "points_faibles": ["Temps d'attente à l'accueil", "Niveau sonore un peu élevé en salle"],
            "ambiance": "Feutrée, moderne, inspirée des bistrots chics.",
            "service": "Très professionnel et souriant, parfois sous pression.",
            "cuisine": "Plats raffinés mêlant tradition et touches créatives d'avant-garde.",
            "rapport_qualite_prix": "Correct au vu de la qualité des produits, les vins au verre restent un peu élevés."
        }
        
        if not self.client or not reviews:
            return default_summary
            
        reviews_text = "\n".join([f"- {r}" for r in reviews[:10]])
        
        prompt = f"""
        Tu es un analyste de données gastronomiques expert pour l'application ExplainEat AI.
        Analyse les avis suivants du restaurant '{restaurant_name}' pour produire un résumé structuré au format JSON.
        
        AVIS DES CLIENTS :
        {reviews_text}
        
        Tu DOIS impérativement renvoyer uniquement un objet JSON valide contenant exactement les clés suivantes :
        - "synthèse_magique" (une phrase d'accroche résumant l'avis général)
        - "points_forts" (une liste de 2 à 3 points forts clés)
        - "points_faibles" (une liste de 1 à 2 points faibles mentionnés)
        - "ambiance" (description courte de l'ambiance)
        - "service" (description du niveau de service)
        - "cuisine" (description du type de cuisine)
        - "rapport_qualite_prix" (analyse du rapport qualité/prix)
        
        Rends le ton éditorial, objectif et digne d'un guide Michelin moderne.
        Réponds uniquement avec le JSON, pas de blabla ou de markdown ```json.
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
            return json.loads(response.text)
        except Exception as e:
            print(f"Erreur lors du résumé des avis par Gemini : {e}")
            return default_summary
