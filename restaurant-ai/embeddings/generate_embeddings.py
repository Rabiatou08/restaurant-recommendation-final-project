import os
import pickle
import pandas as pd
import numpy as np
from sentence_transformers import SentenceTransformer

# On essaie d'importer faiss, sinon on utilise un fallback basé sur numpy
try:
    import faiss
    FAISS_AVAILABLE = True
except ImportError:
    FAISS_AVAILABLE = False
    print("FAISS n'est pas disponible dans cet environnement. Fallback sémantique avec NumPy configuré.")

from restaurant_ai.config.settings import settings

class EmbeddingEngine:
    def __init__(self, model_name: str = settings.EMBEDDING_MODEL_NAME):
        """
        Initialise le modèle d'embeddings SentenceTransformers.
        """
        print(f"Chargement du modèle de phrase sémantique : {model_name}...")
        self.model = SentenceTransformer(model_name)
        self.embeddings_dir = settings.EMBEDDINGS_DIR
        os.makedirs(self.embeddings_dir, exist_ok=True)
        
        self.index = None
        self.reviews_df = None
        self.embeddings = None

    def generate_and_save_embeddings(self, df_reviews: pd.DataFrame):
        """
        Génère les embeddings de tous les avis et crée l'index de recherche sémantique (FAISS).
        """
        print(f"Génération des embeddings pour {len(df_reviews)} avis...")
        # On extrait le texte des avis
        texts = df_reviews["text"].tolist()
        
        # Encodage sémantique
        self.embeddings = self.model.encode(texts, show_progress_bar=True, convert_to_numpy=True)
        
        # Sauvegarde des embeddings et du dataframe associé
        self.reviews_df = df_reviews.copy()
        
        with open(os.path.join(self.embeddings_dir, "reviews_df.pkl"), "wb") as f:
            pickle.dump(self.reviews_df, f)
            
        np.save(os.path.join(self.embeddings_dir, "embeddings.npy"), self.embeddings)
        
        # Création et sauvegarde de l'index FAISS
        self.build_faiss_index()
        
        print("Embeddings et index FAISS sauvegardés avec succès.")

    def build_faiss_index(self):
        """
        Construit l'index FAISS à partir des embeddings actuels.
        """
        if self.embeddings is None:
            raise ValueError("Aucun embedding disponible pour construire l'index.")
            
        dimension = self.embeddings.shape[1]
        
        if FAISS_AVAILABLE:
            # Créer l'index L2 plat (distance euclidienne)
            self.index = faiss.IndexFlatL2(dimension)
            # Ajouter les vecteurs à l'index
            self.index.add(self.embeddings.astype('float32'))
            
            # Sauvegarde de l'index
            faiss.write_index(self.index, os.path.join(self.embeddings_dir, "reviews.index"))
            print("Index FAISS natif créé.")
        else:
            # Fallback simple basé sur Numpy (sauvegardé implicitement via generate_and_save_embeddings)
            print("Index sémantique NumPy créé.")

    def load_index(self) -> bool:
        """
        Charge l'index et les données d'embeddings depuis le disque.
        """
        df_path = os.path.join(self.embeddings_dir, "reviews_df.pkl")
        emb_path = os.path.join(self.embeddings_dir, "embeddings.npy")
        index_path = os.path.join(self.embeddings_dir, "reviews.index")
        
        if not os.path.exists(df_path) or not os.path.exists(emb_path):
            print("Fichiers d'embeddings introuvables. L'index doit être généré d'abord.")
            return False
            
        with open(df_path, "rb") as f:
            self.reviews_df = pickle.load(f)
            
        self.embeddings = np.load(emb_path)
        
        if FAISS_AVAILABLE and os.path.exists(index_path):
            self.index = faiss.read_index(index_path)
            print("Index FAISS natif chargé avec succès.")
        else:
            print("Embeddings NumPy chargés pour fallback de recherche sémantique.")
            
        return True

    def semantic_search(self, query: str, top_k: int = 5):
        """
        Recherche sémantique de similarité de phrase.
        Retourne les avis les plus proches et les restaurants associés.
        """
        if self.reviews_df is None or (self.index is None and not FAISS_AVAILABLE and self.embeddings is None):
            loaded = self.load_index()
            if not loaded:
                return []
                
        # 1. Calculer le vecteur d'embedding de la requête
        query_vector = self.model.encode([query], convert_to_numpy=True).astype('float32')
        
        # 2. Exécuter la recherche sémantique
        if FAISS_AVAILABLE and self.index is not None:
            distances, indices = self.index.search(query_vector, top_k)
            # indices est une matrice, on prend la première ligne
            match_indices = indices[0]
            scores = distances[0]
        else:
            # Fallback sémantique avec NumPy (cosinus/distance euclidienne sur vecteur plat)
            # Distance euclidienne manuelle
            diff = self.embeddings - query_vector
            scores = np.linalg.norm(diff, axis=1)
            match_indices = np.argsort(scores)[:top_k]
            scores = scores[match_indices]
            
        # 3. Formater les résultats
        results = []
        for idx, score in zip(match_indices, scores):
            if idx == -1 or idx >= len(self.reviews_df):
                continue
            row = self.reviews_df.iloc[idx]
            results.append({
                "review_id": row["review_id"],
                "restaurant_yelp_id": row["business_id"],
                "text": row["text"],
                "stars": row["stars"],
                "score": float(np.round(score, 4))
            })
            
        return results

if __name__ == "__main__":
    # Test unitaire rapide
    import pandas as pd
    from restaurant_ai.preprocessing.prep_data import prepare_and_clean_data
    
    df_rest, df_reviews = prepare_and_clean_data()
    engine = EmbeddingEngine()
    engine.generate_and_save_embeddings(df_reviews)
    
    # Tester la recherche
    res = engine.semantic_search("restaurant calme et romantique", top_k=2)
    print("\nTest de recherche sémantique :")
    for r in res:
        print(f"- Restaurant ID: {r['restaurant_yelp_id']} | Note: {r['stars']}* | Text: {r['text'][:100]}...")
