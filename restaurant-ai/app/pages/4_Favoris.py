import streamlit as st
import requests

st.set_page_config(page_title="O'gust Club - Favoris", page_icon="❤️", layout="wide")

# Traduction dynamique via l'API
def translate_text(text: str, target_lang: str) -> str:
    if not text or target_lang == "fr":
        return text
    try:
        response = requests.post("http://localhost:8000/translate", json={"text": text, "target_lang": target_lang})
        if response.status_code == 200:
            return response.json().get("translated_text", text)
    except Exception:
        pass
    return text

# Dictionnaire de traduction locale
LANG_MAP = {
    "fr": {
        "title": "❤️ Vos Restaurants Favoris",
        "subtitle": "Retrouvez ici tous les établissements culinaires que vous avez sauvegardés.",
        "no_favs": "Vous n'avez pas encore de favoris enregistrés. Explorez de nouveaux restaurants et ajoutez-les d'un clic !",
        "demo_warn": "Mode hors-ligne ou serveur non démarré. Affichage de vos favoris démo :"
    },
    "en": {
        "title": "❤️ Your Favorite Restaurants",
        "subtitle": "Find all your saved culinary spots here.",
        "no_favs": "No favorites saved yet. Explore new restaurants and add them with one click!",
        "demo_warn": "Offline mode or server not running. Showing demo favorites:"
    },
    "es": {
        "title": "❤️ Tus restaurantes favoritos",
        "subtitle": "Encuentra aquí todos los lugares culinarios que has guardado.",
        "no_favs": "Aún no tienes favoritos guardados. ¡Explora nuevos restaurantes y agrégalos con un clic!",
        "demo_warn": "Modo sin conexión o servidor no iniciado. Mostrando favoritos de demostración:"
    },
    "ar": {
        "title": "❤️ مطاعمك المفضلة",
        "subtitle": "ابحث عن جميع أماكن الطهي المحفوظة هنا.",
        "no_favs": "لا توجد مطاعم مفضلة محفوظة بعد. استكشف مطاعم جديدة وأضفها بنقرة واحدة!",
        "demo_warn": "وضع عدم الاتصال أو الخادم لا يعمل. عرض المطاعم التجريبية المفضلة:"
    }
}

current_lang = st.session_state.get("lang", "fr")
lang_dict = LANG_MAP.get(current_lang, LANG_MAP["fr"])

# Style personnalisé Terracotta & Crème Alabastre
st.markdown("""
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');
    
    html, body, [class*="css"] {
        font-family: 'Inter', sans-serif;
        background-color: #FAF8F5 !important;
        color: #2D2A26 !important;
    }
    .stApp {
        background-color: #FAF8F5 !important;
    }
    h1, h2, h3, h4, h5 {
        font-family: 'Poppins', sans-serif !important;
        color: #1E1B18 !important;
    }
    .fav-card {
        background-color: white;
        border-radius: 16px;
        padding: 20px;
        border: 1px solid rgba(229, 231, 235, 0.6);
        margin-bottom: 16px;
        box-shadow: 0px 8px 30px rgba(0, 0, 0, 0.02);
    }
    </style>
""", unsafe_allow_html=True)

st.title(lang_dict["title"])
st.write(lang_dict["subtitle"])

API_URL = "http://localhost:8000"

try:
    response = requests.get(f"{API_URL}/favorites/{st.session_state.get('user_id', 1)}")
    if response.status_code == 200:
        favorites = response.json()
        
        if not favorites:
            st.info(lang_dict["no_favs"])
        else:
            for f in favorites:
                cat_trans = translate_text(f['categories'], current_lang)
                st.markdown(f"""
                    <div class="fav-card">
                        <h3>❤️ {f['name']}</h3>
                        <p style="color: #6B7280;">📍 {f['city']} | 💰 {f['price_level']}</p>
                        <p>⭐️ <b>{f['stars']}</b> / 5 | 🔥 Popularité {f['popularity_score']}%</p>
                        <p style="font-size: 13px; color: #4B5563;">🍽️ {cat_trans}</p>
                    </div>
                """, unsafe_allow_html=True)
    else:
        st.error("Erreur de communication avec le serveur backend.")
except Exception:
    st.warning(lang_dict["demo_warn"])
    
    col1, col2 = st.columns(2)
    with col1:
        st.markdown(f"""
            <div class="fav-card">
                <h3>❤️ Kintsugi Sushi</h3>
                <p style="color: #6B7280;">📍 Lyon | 💰 $$$$</p>
                <p>⭐️ <b>4.9</b> / 5 | 🔥 Popularité 92.4%</p>
                <p style="font-size: 13px; color: #4B5563;">🍽️ {translate_text("Japonais, Sushi, Omokase", current_lang)}</p>
            </div>
        """, unsafe_allow_html=True)
    with col2:
        st.markdown(f"""
            <div class="fav-card">
                <h3>❤️ La Trattoria Moderna</h3>
                <p style="color: #6B7280;">📍 Rome | 💰 $$$</p>
                <p>⭐️ <b>4.8</b> / 5 | 🔥 Popularité 85.0%</p>
                <p style="font-size: 13px; color: #4B5563;">🍽️ {translate_text("Italien, Pâtes, Romantique", current_lang)}</p>
            </div>
        """, unsafe_allow_html=True)

st.write("---")
st.markdown("""
    <div style="text-align: center; font-size: 11px; color: #6B7280; font-family: 'Inter', sans-serif; margin-top: 50px; padding: 20px 0; border-top: 1px solid rgba(229,231,235,0.6);">
        © 2026 <b>O'gust Club</b>. Assistant intelligent de découverte de restaurants explicable. <br>
        Auteur : <b>Rabiatou Ouedraogo</b> | Formation : Intelligence Artificielle & Machine Learning - Sira Labs / Developers Institute
    </div>
""", unsafe_allow_html=True)

