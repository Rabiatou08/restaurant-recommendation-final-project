import streamlit as st
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import requests

st.set_page_config(page_title="O'gust Club - Dashboard", page_icon="📈", layout="wide")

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
        "title": "📈 Tableau de Bord Analytique",
        "subtitle": "Visualisez vos statistiques d'utilisation, l'activité de recherche culinaire et l'intérêt par catégorie.",
        "kpi_searches": "Recherches Sémantiques Effectuées",
        "kpi_favs": "Établissements Favoris",
        "kpi_reliability": "Indice de Fiabilité IA Recommandation",
        "weekly_title": "📅 Fréquence d'activité hebdomadaire",
        "chart_reqs": "Volume de requêtes par jour",
        "lbl_day": "Jour de la semaine",
        "lbl_count": "Nombre de requêtes sémantiques",
        "top_title": "🔥 Top 5 des restaurants recommandés par popularité",
        "chart_pop": "Scores de popularité et notes moyennes",
        "lbl_spot": "Établissement",
        "lbl_pop": "Popularité (%)",
        "lbl_note": "Note ⭐️",
        "pie_title": "🍕 Répartition de vos Intérêts Culinaires",
        "pie_desc": "Centres d'intérêt culinaires selon vos préférences et favoris",
        "history_title": "📜 Historique de vos Consultations"
    },
    "en": {
        "title": "📈 Analytical Dashboard",
        "subtitle": "Visualize your usage statistics, culinary search activity, and category interest.",
        "kpi_searches": "Semantic Searches Run",
        "kpi_favs": "Saved Favorites",
        "kpi_reliability": "AI Recommendation Reliability Index",
        "weekly_title": "📅 Weekly Activity Frequency",
        "chart_reqs": "Queries volume per day",
        "lbl_day": "Day of the week",
        "lbl_count": "Number of semantic requests",
        "top_title": "🔥 Top 5 recommended restaurants by popularity",
        "chart_pop": "Popularity scores and average ratings",
        "lbl_spot": "Establishment",
        "lbl_pop": "Popularity (%)",
        "lbl_note": "Rating ⭐️",
        "pie_title": "🍕 Distribution of your Culinary Interests",
        "pie_desc": "Culinary centers of interest according to your preferences and favorites",
        "history_title": "📜 Recent Search History"
    },
    "es": {
        "title": "📈 Tablero analítico",
        "subtitle": "Visualice sus estadísticas de uso, la actividad de búsqueda culinaria y el interés por categoría.",
        "kpi_searches": "Búsquedas semánticas realizadas",
        "kpi_favs": "Establecimientos favoritos",
        "kpi_reliability": "Índice de confiabilidad de la recomendación de IA",
        "weekly_title": "📅 Frecuencia de actividad semanal",
        "chart_reqs": "Volumen de consultas por día",
        "lbl_day": "Día de la semana",
        "lbl_count": "Número de solicitudes semánticas",
        "top_title": "🔥 Los 5 mejores restaurantes recomendados por popularidad",
        "chart_pop": "Puntuaciones de popularidad y valoraciones medias",
        "lbl_spot": "Establecimiento",
        "lbl_pop": "Popularidad (%)",
        "lbl_note": "Calificación ⭐️",
        "pie_title": "🍕 Distribución de tus intereses culinarios",
        "pie_desc": "Centros culinarios de interés según sus preferencias y favoritos",
        "history_title": "📜 Historial de búsqueda reciente"
    },
    "ar": {
        "title": "📈 لوحة معلومات تحليلية",
        "subtitle": "تصور إحصاءات الاستخدام، ونشاط البحث عن الطهي، والاهتمام بالفئة.",
        "kpi_searches": "عمليات البحث الدلالية التي تم إجراؤها",
        "kpi_favs": "المطاعم المفضلة",
        "kpi_reliability": "مؤشر موثوقية توصية الذكاء الاصطناعي",
        "weekly_title": "📅 تكرار النشاط الأسبوعي",
        "chart_reqs": "حجم الاستفسارات في اليوم",
        "lbl_day": "يوم الأسبوع",
        "lbl_count": "عدد الطلبات الدلالية",
        "top_title": "🔥 أفضل 5 مطاعم موصى بها من حيث الشعبية",
        "chart_pop": "درجات الشعبية ومتوسط التقييمات",
        "lbl_spot": "المطعم",
        "lbl_pop": "الشعبية (%)",
        "lbl_note": "التقييم ⭐️",
        "pie_title": "🍕 توزيع اهتماماتك بالطهي",
        "pie_desc": "مراكز اهتمام الطهي بناءً على تفضيلاتك ومفضلتك",
        "history_title": "📜 سجل البحث الأخير"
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
    </style>
""", unsafe_allow_html=True)

st.title(lang_dict["title"])
st.write(lang_dict["subtitle"])

API_URL = "http://localhost:8000"

stats = {
    "searches_count": 28,
    "favorites_count": 5,
    "ai_reliability": 98.4,
    "favorite_categories": ["Japonais", "Italien", "Méditerranéen"],
    "popular_spots": [
        {"name": "Kintsugi Sushi", "score": 92.4, "stars": 4.9},
        {"name": "Le Gourmet Artisanal", "score": 89.0, "stars": 4.8},
        {"name": "La Trattoria Moderna", "score": 85.0, "stars": 4.8},
        {"name": "Le Petit Sommelier", "score": 78.0, "stars": 4.8},
        {"name": "Osteria Bianca", "score": 68.0, "stars": 4.7}
    ],
    "search_frequency": [
        {"day": "Lundi", "count": 5},
        {"day": "Mardi", "count": 8},
        {"day": "Mercredi", "count": 14},
        {"day": "Jeudi", "count": 6},
        {"day": "Vendredi", "count": 10},
        {"day": "Samedi", "count": 18},
        {"day": "Dimanche", "count": 4}
    ]
}

try:
    response = requests.get(f"{API_URL}/dashboard/{st.session_state.get('user_id', 1)}")
    if response.status_code == 200:
        stats = response.json()
except Exception:
    pass

# Cartes KPI
col1, col2, col3 = st.columns(3)
with col1:
    st.metric(lang_dict["kpi_searches"], stats["searches_count"], "+4")
with col2:
    st.metric(lang_dict["kpi_favs"], stats["favorites_count"], "+1")
with col3:
    st.metric(lang_dict["kpi_reliability"], f"{stats['ai_reliability']}%")

st.write("---")

col_left, col_right = st.columns(2)

with col_left:
    st.markdown(f"### {lang_dict['weekly_title']}")
    # Traduire les jours si besoin
    df_freq = pd.DataFrame(stats["search_frequency"])
    df_freq["day_trans"] = df_freq["day"].apply(lambda d: translate_text(d, current_lang))
    
    fig_freq = px.line(
        df_freq, x="day_trans", y="count", markers=True, 
        title=lang_dict["chart_reqs"], 
        labels={"day_trans": lang_dict["lbl_day"], "count": lang_dict["lbl_count"]},
        color_discrete_sequence=["#C84D30"] # Ligne couleur Terracotta
    )
    fig_freq.update_layout(plot_bgcolor="rgba(0,0,0,0)", paper_bgcolor="rgba(0,0,0,0)", font_family="Poppins")
    st.plotly_chart(fig_freq, use_container_width=True)

with col_right:
    st.markdown(f"### {lang_dict['top_title']}")
    df_spots = pd.DataFrame(stats["popular_spots"])
    fig_spots = px.bar(
        df_spots, x="name", y="score", color="stars", 
        title=lang_dict["chart_pop"],
        labels={"name": lang_dict["lbl_spot"], "score": lang_dict["lbl_pop"], "stars": lang_dict["lbl_note"]},
        color_continuous_scale=["#FAF8F5", "#C84D30"] # Dégradé Terracotta
    )
    fig_spots.update_layout(plot_bgcolor="rgba(0,0,0,0)", paper_bgcolor="rgba(0,0,0,0)", font_family="Poppins")
    st.plotly_chart(fig_spots, use_container_width=True)

st.write("---")

# Section des intérêts culinaires (Camembert/Pie Chart)
st.markdown(f"### {lang_dict['pie_title']}")
categories = ["Italien", "Japonais", "Français", "Américain", "Espagnol", "Mexicain"]
categories_trans = [translate_text(c, current_lang) for c in categories]
values = [35, 25, 15, 12, 8, 5]

fig_pie = px.pie(
    values=values, names=categories_trans, 
    title=lang_dict["pie_desc"], 
    hole=0.4,
    color_discrete_sequence=["#C84D30", "#B45309", "#E5E7EB", "#FAF8F5", "#2D2A26"] # Palette Terracotta / Ambre
)
fig_pie.update_layout(paper_bgcolor="rgba(0,0,0,0)", font_family="Poppins")
st.plotly_chart(fig_pie, use_container_width=True)

st.write("---")

# Historique
st.markdown(f"### {lang_dict['history_title']}")
try:
    res_hist = requests.get(f"{API_URL}/history/{st.session_state.get('user_id', 1)}")
    if res_hist.status_code == 200:
        history_list = res_hist.json()
        for item in history_list[:5]:
            st.markdown(f"- **\"{item['query']}\"** - *{item['created_at']}*")
except Exception:
    st.info("Aucun historique disponible ou FastAPI déconnecté.")

st.write("---")
st.markdown("""
    <div style="text-align: center; font-size: 11px; color: #6B7280; font-family: 'Inter', sans-serif; margin-top: 50px; padding: 20px 0; border-top: 1px solid rgba(229,231,235,0.6);">
        © 2026 <b>O'gust Club</b>. Assistant intelligent de découverte de restaurants explicable. <br>
        Auteur : <b>Rabiatou Ouedraogo</b> | Formation : Intelligence Artificielle & Machine Learning - Sira Labs / Developers Institute
    </div>
""", unsafe_allow_html=True)

