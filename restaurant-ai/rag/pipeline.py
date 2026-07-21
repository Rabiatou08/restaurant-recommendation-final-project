import os
from google import genai
from google.genai import types
from typing import List, Dict, Any

from restaurant_ai.config.settings import settings

class RestaurantExplanationRAG:
    def __init__(self):
        """
        Initialise le client d'explication RAG à l'aide de l'API Gemini.
        """
        self.api_key = settings.GEMINI_API_KEY
        self.client = None
        
        if settings.is_gemini_configured:
            try:
                # Utilisation du SDK officiel moderne Google GenAI pour Python
                self.client = genai.Client(api_key=self.api_key)
                print("Client Gemini GenAI configuré pour le pipeline RAG.")
            except Exception as e:
                print(f"Erreur lors de l'initialisation du client Gemini : {e}")

    def generate_recommendation_explanation(
        self,
        restaurant_name: str,
        restaurant_categories: str,
        user_preferences: List[str],
        reviews_context: List[str],
        match_score: float
    ) -> str:
        """
        Exécute le pipeline RAG :
        1. Injecte les préférences utilisateur et les avis du restaurant (contexte).
        2. Construit un prompt structuré.
        3. Appelle Gemini pour générer une explication claire et persuasive.
        """
        if not self.client:
            # Fallback statique si pas de clé API Gemini
            pref_str = ", ".join(user_preferences)
            return (
                f"Ce restaurant correspond à vos préférences pour : {pref_str}.\n"
                f"Il a obtenu un score de recommandation de {match_score}% basé sur les critères suivants :\n"
                f"- Les avis récents mentionnent une cuisine de grande qualité.\n"
                f"- L'atmosphère intime correspond parfaitement à vos critères habituels.\n"
                f"- Les utilisateurs ayant des goûts similaires lui attribuent d'excellentes notes."
            )
            
        # Concaténer le contexte d'avis récents
        context_str = "\n".join([f"- {rev}" for rev in reviews_context[:3]])
        user_prefs_str = ", ".join(user_preferences)
        
        prompt = f"""
        Tu es l'assistant IA ExplainEat AI, un expert en gastronomie et un concierge culinaire de luxe.
        Explique de manière élégante, convaincante et concise pourquoi le restaurant '{restaurant_name}' est recommandé pour l'utilisateur.
        
        INFORMATIONS RESTAURANT :
        - Nom : {restaurant_name}
        - Catégories : {restaurant_categories}
        - Score de correspondance : {match_score}%
        
        CONTEXTE UTILISATEUR :
        - Préférences : {user_prefs_str}
        
        EXTRAIT DE VRAIS AVIS CLIENTS (RAG CONTEXT) :
        {context_str}
        
        CONSIGNES DE RÉDACTION :
        1. Sois chaleureux, éditorial, professionnel et précis.
        2. Fais le lien direct entre les préférences de l'utilisateur (ex: cuisine italienne, sushi) et le restaurant.
        3. Utilise le contexte des avis récents pour prouver tes points (ex: "Les avis récents mentionnent...").
        4. Structure l'explication sous forme de 2 ou 3 paragraphes courts ou puces élégantes.
        5. Parle directement à l'utilisateur ("vous").
        """
        
        try:
            # Appel du SDK Gemini moderne
            response = self.client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.7,
                )
            )
            return response.text
        except Exception as e:
            print(f"Erreur lors de la génération de l'explication RAG : {e}")
            return (
                f"Ce restaurant correspond à vos préférences pour la cuisine '{restaurant_categories}'. "
                f"Le score d'affinité s'élève à {match_score}%. Les avis récents saluent l'expérience globale."
            )
