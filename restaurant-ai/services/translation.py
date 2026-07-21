import os
from google import genai
from google.genai import types
from restaurant_ai.config.settings import settings

class Translator:
    def __init__(self):
        """
        Initialise le client de traduction sémantique assisté par IA.
        """
        self.api_key = settings.GEMINI_API_KEY
        self.client = None
        
        if settings.is_gemini_configured:
            try:
                self.client = genai.Client(api_key=self.api_key)
                print("Client Gemini GenAI configuré pour le service de traduction.")
            except Exception as e:
                print(f"Erreur lors de l'initialisation du client Gemini dans Translator : {e}")

    def translate_text(self, text: str, target_lang: str) -> str:
        """
        Traduit le texte fourni vers la langue demandée ('fr', 'en', 'es', 'ar').
        Détecte automatiquement la langue source et traduit de manière naturelle.
        """
        if not text or not target_lang:
            return text
            
        # Normaliser le code de langue
        lang_mapping = {
            "fr": "Français",
            "en": "Anglais (English)",
            "es": "Espagnol (Español)",
            "ar": "Arabe (العربية)"
        }
        
        target_name = lang_mapping.get(target_lang.lower(), target_lang)
        
        # Si le client n'est pas configuré, on fait un fallback simple
        if not self.client:
            return text
            
        prompt = f"""
        Tu es un traducteur expert professionnel.
        Traduis le texte suivant en {target_name}.
        Garde le même ton, le même style éditorial et les mêmes balises/structures (comme le format JSON ou les puces si présents).
        Ne rajoute aucune introduction ou conclusion, réponds uniquement avec la traduction exacte.
        
        TEXTE À TRADUIRE :
        {text}
        """
        
        try:
            response = self.client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.1
                )
            )
            translated = response.text.strip()
            return translated if translated else text
        except Exception as e:
            print(f"Erreur lors de la traduction par Gemini : {e}")
            return text
