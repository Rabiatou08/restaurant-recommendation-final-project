import os
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

class Settings:
    PROJECT_NAME: str = "ExplainEat AI - Assistant Intelligent de Découverte de Restaurants Explicable"
    VERSION: str = "1.0.0"
    
    # Configuration Base de Données
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./restaurant_ai.db")
    
    # Clé API Gemini
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    
    # Configuration du modèle d'Embeddings
    EMBEDDING_MODEL_NAME: str = "all-MiniLM-L6-v2"
    
    # Chemins des données
    DATA_DIR: str = os.getenv("DATA_DIR", "data")
    EMBEDDINGS_DIR: str = os.getenv("EMBEDDINGS_DIR", "embeddings")
    
    @property
    def is_gemini_configured(self) -> bool:
        return len(self.GEMINI_API_KEY) > 0 and self.GEMINI_API_KEY != "MY_GEMINI_API_KEY"

settings = Settings()
