import streamlit as st
import pandas as pd
import requests

st.set_page_config(page_title="O'gust Club - Comparateur", page_icon="⚖️", layout="wide")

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
        "title": "⚖️ Comparateur de Restaurants Intelligent",
        "subtitle": "Comparez deux établissements pour faire le meilleur choix culinaire.",
        "sel1": "Sélectionnez le premier restaurant",
        "sel2": "Sélectionnez le deuxième restaurant",
        "notes": "Note Moyenne",
        "reviews": "Volume d'avis",
        "budget": "Budget",
        "pop": "Score de Popularité",
        "fresh": "Score de Fraîcheur",
        "insight_title": "🤖 Analyse Comparative de l'IA (Smart Insight)",
        "concl": "En comparant {n1} et {n2}, voici les conclusions de notre modèle :"
    },
    "en": {
        "title": "⚖️ Smart Restaurant Comparator",
        "subtitle": "Compare two venues to make the best culinary choice.",
        "sel1": "Select the first restaurant",
        "sel2": "Select the second restaurant",
        "notes": "Average Rating",
        "reviews": "Reviews Volume",
        "budget": "Budget",
        "pop": "Popularity Score",
        "fresh": "Freshness Score",
        "insight_title": "🤖 AI Comparative Analysis (Smart Insight)",
        "concl": "Comparing {n1} and {n2}, here are our model findings:"
    },
    "es": {
        "title": "⚖️ Comparador de restaurantes inteligente",
        "subtitle": "Compare dos establecimientos para tomar la mejor decisión culinaria.",
        "sel1": "Seleccione el primer restaurante",
        "sel2": "Seleccione el segundo restaurante",
        "notes": "Calificación promedio",
        "reviews": "Volumen de opiniones",
        "budget": "Presupuesto",
        "pop": "Puntuación de popularidad",
        "fresh": "Puntuación de frescura",
        "insight_title": "🤖 Análisis comparativo de IA (Smart Insight)",
        "concl": "Al comparar {n1} y {n2}, estas son las conclusiones de nuestro modelo:"
    },
    "ar": {
        "title": "⚖️ مقارن المطاعم الذكي",
        "subtitle": "قارن بين مطعمين لاتخاذ القرار الأفضل لتناول الطعام.",
        "sel1": "اختر المطعم الأول",
        "sel2": "اختر المطعم الثاني",
        "notes": "متوسط التقييم",
        "reviews": "حجم التقييمات",
        "budget": "الميزانية",
        "pop": "درجة الشعبية",
        "fresh": "درجة الحيوية",
        "insight_title": "🤖 التحليل المقارن للذكاء الاصطناعي (رؤية ذكية)",
        "concl": "مقارنة بين {n1} و {n2}، إليك ما وجده نموذجنا:"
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
    .stButton>button {
        background-color: #C84D30 !important;
        color: white !important;
        border-radius: 12px !important;
        padding: 8px 20px !important;
        border: none !important;
        font-family: 'Poppins', sans-serif;
    }
    </style>
""", unsafe_allow_html=True)

st.title(lang_dict["title"])
st.write(lang_dict["subtitle"])

API_URL = "http://localhost:8000"

restaurants = [
    {"yelp_id": "rest_1", "name": "La Trattoria Moderna", "city": "Rome", "stars": 4.8, "review_count": 256, "price_level": "$$$", "categories": "Italien, Pâtes, Romantique", "popularity_score": 85.0, "freshness_score": 80.0},
    {"yelp_id": "rest_2", "name": "Le Petit Sommelier", "city": "Paris", "stars": 4.8, "review_count": 120, "price_level": "$$$", "categories": "Bistro Français, Vins, Terroir", "popularity_score": 78.0, "freshness_score": 75.0},
    {"yelp_id": "rest_3", "name": "Kintsugi Sushi", "city": "Lyon", "stars": 4.9, "review_count": 184, "price_level": "$$$$", "categories": "Japonais, Sushi, Omokase, Traditionnel", "popularity_score": 92.4, "freshness_score": 88.0},
    {"yelp_id": "rest_4", "name": "Osteria Bianca", "city": "Marseille", "stars": 4.7, "review_count": 98, "price_level": "$$", "categories": "Italien, Moderne, Trattoria", "popularity_score": 68.0, "freshness_score": 72.0},
    {"yelp_id": "rest_5", "name": "Le Gourmet Artisanal", "city": "Lyon", "stars": 4.8, "review_count": 256, "price_level": "$$$", "categories": "Burger, Burger Premium, Américain, Local", "popularity_score": 89.0, "freshness_score": 92.0}
]

try:
    response = requests.get(f"{API_URL}/restaurants")
    if response.status_code == 200:
        restaurants = response.json()
except Exception:
    pass

names_map = {r["name"]: r for r in restaurants}
names_list = list(names_map.keys())

col_sel1, col_sel2 = st.columns(2)
with col_sel1:
    choice1 = st.selectbox(lang_dict["sel1"], names_list, index=0)
with col_sel2:
    choice2 = st.selectbox(lang_dict["sel2"], names_list, index=min(1, len(names_list)-1))

r1 = names_map[choice1]
r2 = names_map[choice2]

st.write("---")

col_comp1, col_comp2 = st.columns(2)

with col_comp1:
    st.markdown(f"### 🥇 {r1['name']}")
    st.write(f"📍 {r1.get('address', '')}, {r1['city']}")
    st.write(f"🍽️ {translate_text(r1['categories'], current_lang)}")
    
    st.metric(lang_dict["notes"], f"⭐️ {r1['stars']} / 5")
    st.metric(lang_dict["reviews"], f"💬 {r1['review_count']}")
    st.metric(lang_dict["budget"], r1['price_level'])
    st.metric(lang_dict["pop"], f"🔥 {r1.get('popularity_score', 0.0)}%")
    st.metric(lang_dict["fresh"], f"🍃 {r1.get('freshness_score', 0.0)}%")

with col_comp2:
    st.markdown(f"### 🥈 {r2['name']}")
    st.write(f"📍 {r2.get('address', '')}, {r2['city']}")
    st.write(f"🍽️ {translate_text(r2['categories'], current_lang)}")
    
    st.metric(lang_dict["notes"], f"⭐️ {r2['stars']} / 5")
    st.metric(lang_dict["reviews"], f"💬 {r2['review_count']}")
    st.metric(lang_dict["budget"], r2['price_level'])
    st.metric(lang_dict["pop"], f"🔥 {r2.get('popularity_score', 0.0)}%")
    st.metric(lang_dict["fresh"], f"🍃 {r2.get('freshness_score', 0.0)}%")

st.write("---")

st.markdown(f"### {lang_dict['insight_title']}")
with st.spinner("Comparaison..."):
    # Analyse comparative
    concl_str = lang_dict["concl"].format(n1=r1['name'], n2=r2['name'])
    insight = f"""
    {concl_str}
    
    - **Positionnement culinaire :** *{r1['name']}* se concentre sur l'univers de style **{translate_text(r1['categories'], current_lang)}**, alors que *{r2['name']}* offre une expérience axée sur **{translate_text(r2['categories'], current_lang)}**.
    - **Engagement de la communauté :** *{r1['name']}* affiche une note de **{r1['stars']}** basée sur **{r1['review_count']}** avis, contre **{r2['stars']}** ({r2['review_count']} avis) pour son concurrent.
    - **Rapport de popularité :** Le score d'attractivité favorise **{r1['name'] if r1.get('popularity_score', 0) > r2.get('popularity_score', 0) else r2['name']}** de **{abs(r1.get('popularity_score', 0) - r2.get('popularity_score', 0)):.1f}%**.
    """
    
    insight_trans = translate_text(insight, current_lang)
    st.info(insight_trans)

st.write("---")
st.markdown("""
    <div style="text-align: center; font-size: 11px; color: #6B7280; font-family: 'Inter', sans-serif; margin-top: 50px; padding: 20px 0; border-top: 1px solid rgba(229,231,235,0.6);">
        © 2026 <b>O'gust Club</b>. Assistant intelligent de découverte de restaurants explicable. <br>
        Auteur : <b>Rabiatou Ouedraogo</b> | Formation : Intelligence Artificielle & Machine Learning - Sira Labs / Developers Institute
    </div>
""", unsafe_allow_html=True)

