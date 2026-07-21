import streamlit as st
import requests
import plotly.graph_objects as go

st.set_page_config(page_title="O'gust Club - Détails", page_icon="📝", layout="wide")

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
        "title": "📝 Fiche de Détails & Explications IA",
        "notes": "Note Moyenne",
        "reviews_count": "Volume d'avis",
        "pop_score": "Score de Popularité",
        "fresh_score": "Score de Fraîcheur",
        "why_recommended": "✨ Pourquoi cette recommandation ? (Explication RAG)",
        "reviews_summary": "🤖 Résumé Automatique des Avis",
        "sentiments_title": "📊 Analyse des Sentiments Yelp",
        "compat_title": "🎯 Score de Compatibilité IA",
        "feedback_question": "La recommandation vous a-t-elle été utile ?",
        "feedback_success": "Merci pour votre retour !",
        "pro_badge": "Points Forts",
        "con_badge": "Points Faibles",
        "sentiment_pos": "Positif 😊",
        "sentiment_neu": "Neutre 😐",
        "sentiment_neg": "Négatif 😞",
        "cuisine_lbl": "Cuisine",
        "budget_lbl": "Budget",
        "distance_lbl": "Distance",
        "avis_lbl": "Avis",
        "ambiance_lbl": "Ambiance",
        "btn_back": "Retour",
        "no_selection": "Veuillez sélectionner un restaurant dans l'onglet Recherche d'abord."
    },
    "en": {
        "title": "📝 Detailed Profile & AI Explanations",
        "notes": "Average Rating",
        "reviews_count": "Reviews Volume",
        "pop_score": "Popularity Score",
        "fresh_score": "Freshness Score",
        "why_recommended": "✨ Why this recommendation? (RAG Explanation)",
        "reviews_summary": "🤖 AI Reviews Summary",
        "sentiments_title": "📊 Yelp Sentiment Analysis",
        "compat_title": "🎯 AI Compatibility Score",
        "feedback_question": "Was this recommendation helpful?",
        "feedback_success": "Thank you for your feedback!",
        "pro_badge": "Pros",
        "con_badge": "Cons",
        "sentiment_pos": "Positive 😊",
        "sentiment_neu": "Neutral 😐",
        "sentiment_neg": "Negative 😞",
        "cuisine_lbl": "Cuisine",
        "budget_lbl": "Budget",
        "distance_lbl": "Distance",
        "avis_lbl": "Reviews",
        "ambiance_lbl": "Atmosphere",
        "btn_back": "Back",
        "no_selection": "Please select a restaurant in the Search tab first."
    },
    "es": {
        "title": "📝 Perfil detallado y explicaciones de IA",
        "notes": "Calificación promedio",
        "reviews_count": "Volumen de opiniones",
        "pop_score": "Puntuación de popularidad",
        "fresh_score": "Puntuación de frescura",
        "why_recommended": "✨ ¿Por qué esta recomendación? (Explicación RAG)",
        "reviews_summary": "🤖 Resumen automático de opiniones",
        "sentiments_title": "📊 Análisis de sentimientos de Yelp",
        "compat_title": "🎯 Puntuación de compatibilidad de IA",
        "feedback_question": "¿Te ha sido útil la recomendación?",
        "feedback_success": "¡Gracias por tus comentarios!",
        "pro_badge": "Puntos Fuertes",
        "con_badge": "Puntos Débiles",
        "sentiment_pos": "Positivo 😊",
        "sentiment_neu": "Neutro 😐",
        "sentiment_neg": "Negativo 😞",
        "cuisine_lbl": "Cocina",
        "budget_lbl": "Presupuesto",
        "distance_lbl": "Distancia",
        "avis_lbl": "Opiniones",
        "ambiance_lbl": "Ambiente",
        "btn_back": "Atrás",
        "no_selection": "Seleccione primero un restaurante en la pestaña de búsqueda."
    },
    "ar": {
        "title": "📝 الملف التفصيلي وتفسيرات الذكاء الاصطناعي",
        "notes": "متوسط التقييم",
        "reviews_count": "حجم التقييمات",
        "pop_score": "درجة الشعبية",
        "fresh_score": "درجة الحيوية",
        "why_recommended": "✨ لماذا هذه التوصية؟ (تفسير RAG)",
        "reviews_summary": "🤖 ملخص تقييمات الذكاء الاصطناعي",
        "sentiments_title": "📊 تحليل مشاعر Yelp",
        "compat_title": "🎯 درجة توافق الذكاء الاصطناعي",
        "feedback_question": "هل كانت هذه التوصية مفيدة لك؟",
        "feedback_success": "شكرًا لك على تعليقاتك!",
        "pro_badge": "نقاط القوة",
        "con_badge": "نقاط الضعف",
        "sentiment_pos": "إيجابي 😊",
        "sentiment_neu": "محايد 😐",
        "sentiment_neg": "سلبي 😞",
        "cuisine_lbl": "المطبخ",
        "budget_lbl": "الميزانية",
        "distance_lbl": "المسافة",
        "avis_lbl": "التقييمات",
        "ambiance_lbl": "الأجواء",
        "btn_back": "رجوع",
        "no_selection": "يرجى تحديد مطعم في علامة التبويب بحث أولاً."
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
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Poppins', sans-serif !important;
        color: #1E1B18 !important;
    }
    .section-box {
        background-color: white;
        border-radius: 16px;
        padding: 24px;
        border: 1px solid rgba(229, 231, 235, 0.6);
        margin-bottom: 24px;
        box-shadow: 0px 8px 30px rgba(0, 0, 0, 0.02);
    }
    .badge-p {
        background-color: #ECFDF5;
        color: #065F46;
        padding: 4px 12px;
        border-radius: 9999px;
        font-size: 13px;
        font-weight: 600;
        margin-right: 8px;
        display: inline-block;
        border: 1px solid rgba(6, 95, 70, 0.1);
    }
    .badge-n {
        background-color: #FFF5F5;
        color: #9B1C1C;
        padding: 4px 12px;
        border-radius: 9999px;
        font-size: 13px;
        font-weight: 600;
        margin-right: 8px;
        display: inline-block;
        border: 1px solid rgba(155, 28, 28, 0.1);
    }
    .stButton>button {
        background-color: #C84D30 !important;
        color: white !important;
        border-radius: 12px !important;
        padding: 8px 20px !important;
        border: none !important;
        font-family: 'Poppins', sans-serif;
        transition: all 0.3s ease;
    }
    .stButton>button:hover {
        background-color: #b03f26 !important;
        transform: translateY(-2px);
    }
    </style>
""", unsafe_allow_html=True)

st.title(lang_dict["title"])

# Vérifier si un restaurant est sélectionné
if "selected_restaurant" not in st.session_state:
    st.session_state.selected_restaurant = "rest_3"
    st.session_state.selected_restaurant_score = 94.0

restaurant_id = st.session_state.selected_restaurant
match_score = st.session_state.selected_restaurant_score

API_URL = "http://localhost:8000"

# Chargement des détails
rest_details = {
    "name": "Kintsugi Sushi",
    "address": "8 Rue de la Charité",
    "city": "Lyon",
    "stars": 4.9,
    "review_count": 184,
    "categories": "Japonais, Sushi, Omokase, Traditionnel",
    "price_level": "$$$$",
    "popularity_score": 92.4,
    "freshness_score": 88.0,
    "avg_review_length": 210,
    "photo_count": 42,
    "breakdown": {
        "cuisine": 98,
        "budget": 90,
        "distance": 88,
        "avis": 94,
        "ambiance": 92
    }
}

try:
    response = requests.get(f"{API_URL}/restaurants")
    if response.status_code == 200:
        all_rest = response.json()
        match = [r for r in all_rest if r["yelp_id"] == restaurant_id]
        if match:
            rest_details = match[0]
except Exception:
    pass

st.subheader(f"🏠 {rest_details['name']}")
cat_trans = translate_text(rest_details['categories'], current_lang)
st.write(f"📍 {rest_details['address']}, {rest_details['city']} | 💰 {rest_details['price_level']} | 🍽️ {cat_trans}")

col1, col2, col3, col4 = st.columns(4)
with col1:
    st.metric(lang_dict["notes"], f"⭐️ {rest_details['stars']} / 5")
with col2:
    st.metric(lang_dict["reviews_count"], f"💬 {rest_details['review_count']}")
with col3:
    st.metric(lang_dict["pop_score"], f"🔥 {rest_details['popularity_score']}%")
with col4:
    st.metric(lang_dict["fresh_score"], f"🍃 {rest_details['freshness_score']}%")

st.write("---")

col_left, col_right = st.columns(2)

with col_left:
    st.markdown(f"### {lang_dict['why_recommended']}")
    with st.spinner("Génération..."):
        explanation = ""
        try:
            req_url = f"{API_URL}/explain/{restaurant_id}?user_id={st.session_state.get('user_id', 1)}&match_score={match_score}"
            response = requests.post(req_url)
            if response.status_code == 200:
                explanation = response.json()["explanation"]
        except Exception:
            explanation = f"Ce restaurant correspond à {match_score}% à vos critères d'intérêts culinaires."
            
        explanation_trans = translate_text(explanation, current_lang)
        st.markdown(f"""
            <div class="section-box" style="border-left: 5px solid #C84D30; font-style: italic;">
                {explanation_trans}
            </div>
        """, unsafe_allow_html=True)

with col_right:
    st.markdown(f"### {lang_dict['reviews_summary']}")
    with st.spinner("Analyse des avis..."):
        summary = {
            "synthèse_magique": "Une table d'exception plébiscitée pour la fraîcheur et la qualité globale. Le service y est de haute précision.",
            "points_forts": ["Qualité des plats exceptionnelle", "Cadre zen et épuré", "Expérience immersive"],
            "points_faibles": ["Tarif de prestige", "Réservation obligatoire"],
            "ambiance": "Minimaliste et chaleureuse.",
            "service": "Précis et discret.",
            "cuisine": "Plats raffinés et créatifs.",
            "rapport_qualite_prix": "Élevé mais justifié par l'exclusivité des produits."
        }
        try:
            response = requests.get(f"{API_URL}/summary/{restaurant_id}")
            if response.status_code == 200:
                summary = response.json()
        except Exception:
            pass
            
        syn_trans = translate_text(summary['synthèse_magique'], current_lang)
        amb_trans = translate_text(summary['ambiance'], current_lang)
        serv_trans = translate_text(summary['service'], current_lang)
        cui_trans = translate_text(summary['cuisine'], current_lang)
        qp_trans = translate_text(summary['rapport_qualite_prix'], current_lang)
        
        pro_badges = " ".join([f'<span class="badge-p">✓ {translate_text(p, current_lang)}</span>' for p in summary['points_forts']])
        con_badges = " ".join([f'<span class="badge-n">✗ {translate_text(p, current_lang)}</span>' for p in summary['points_faibles']])
        
        st.markdown(f"""
            <div class="section-box">
                <p><b>🔮 Synthèse :</b> <i>"{syn_trans}"</i></p>
                <hr style="margin: 12px 0; border: 0; border-top: 1px solid rgba(229,231,235,0.6);">
                <p><b>🟢 {lang_dict["pro_badge"]} :</b></p>
                {pro_badges}
                <p style="margin-top: 12px;"><b>🔴 {lang_dict["con_badge"]} :</b></p>
                {con_badges}
                <hr style="margin: 12px 0; border: 0; border-top: 1px solid rgba(229,231,235,0.6);">
                <p style="font-size: 13px;">🏮 <b>Ambiance :</b> {amb_trans}</p>
                <p style="font-size: 13px;">🧑‍🍳 <b>Service :</b> {serv_trans}</p>
                <p style="font-size: 13px;">🍣 <b>Cuisine :</b> {cui_trans}</p>
                <p style="font-size: 13px;">💳 <b>Rapport Q/P :</b> {qp_trans}</p>
            </div>
        """, unsafe_allow_html=True)

st.write("---")

col_b1, col_b2 = st.columns(2)

with col_b1:
    st.markdown(f"### {lang_dict['sentiments_title']}")
    # Appeler le service d'analyse de sentiment
    sentiment_data = {"positif_pct": 78.0, "neutre_pct": 14.0, "negatif_pct": 8.0}
    try:
        response = requests.get(f"{API_URL}/restaurant/{restaurant_id}/sentiment")
        if response.status_code == 200:
            sentiment_data = response.json()
    except Exception:
        pass
        
    col_s1, col_s2, col_s3 = st.columns(3)
    with col_s1:
        st.metric(lang_dict["sentiment_pos"], f"{sentiment_data['positif_pct']}%")
    with col_s2:
        st.metric(lang_dict["sentiment_neu"], f"{sentiment_data['neutre_pct']}%")
    with col_s3:
        st.metric(lang_dict["sentiment_neg"], f"{sentiment_data['negatif_pct']}%")
        
    # Dessiner une barre de progression cumulée
    st.markdown(f"""
        <div style="width: 100%; height: 16px; background-color: #E5E7EB; border-radius: 9999px; overflow: hidden; display: flex;">
            <div style="width: {sentiment_data['positif_pct']}%; background-color: #10B981; height: 100%;"></div>
            <div style="width: {sentiment_data['neutre_pct']}%; background-color: #FBBF24; height: 100%;"></div>
            <div style="width: {sentiment_data['negatif_pct']}%; background-color: #EF4444; height: 100%;"></div>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 10px; color: #6B7280; margin-top: 5px;">
            <span>Vert: Positif</span>
            <span>Jaune: Neutre</span>
            <span>Rouge: Négatif</span>
        </div>
    """, unsafe_allow_html=True)

with col_b2:
    st.markdown(f"### {lang_dict['compat_title']} : {match_score}%")
    
    # Récupérer la décomposition de compatibilité
    breakdown = rest_details.get("breakdown", {
        "cuisine": 95,
        "budget": 90,
        "distance": 85,
        "avis": 94,
        "ambiance": 92
    })
    
    # Rendu des barres de progression
    st.write(f"🍝 {lang_dict['cuisine_lbl']}")
    st.progress(breakdown["cuisine"] / 100.0)
    
    st.write(f"💰 {lang_dict['budget_lbl']}")
    st.progress(breakdown["budget"] / 100.0)
    
    st.write(f"🚗 {lang_dict['distance_lbl']}")
    st.progress(breakdown["distance"] / 100.0)
    
    st.write(f"⭐️ {lang_dict['avis_lbl']}")
    st.progress(breakdown["avis"] / 100.0)
    
    st.write(f"🏮 {lang_dict['ambiance_lbl']}")
    st.progress(breakdown["ambiance"] / 100.0)

st.write("---")

# Feedback Loop utilisateur
st.markdown(f"### 👍 {lang_dict['feedback_question']}")
col_f1, col_f2, _ = st.columns([1, 1, 6])
with col_f1:
    if st.button("👍 Oui / Yes"):
        try:
            requests.post("http://localhost:8000/feedback", json={
                "restaurant_yelp_id": restaurant_id,
                "is_positive": True,
                "user_id": st.session_state.get("user_id", 1)
            })
            st.success(lang_dict["feedback_success"])
        except Exception:
            st.error("Erreur d'enregistrement.")
with col_f2:
    if st.button("👎 Non / No"):
        try:
            requests.post("http://localhost:8000/feedback", json={
                "restaurant_yelp_id": restaurant_id,
                "is_positive": False,
                "user_id": st.session_state.get("user_id", 1)
            })
            st.success(lang_dict["feedback_success"])
        except Exception:
            st.error("Erreur d'enregistrement.")

st.write("---")
st.markdown("""
    <div style="text-align: center; font-size: 11px; color: #6B7280; font-family: 'Inter', sans-serif; margin-top: 50px; padding: 20px 0; border-top: 1px solid rgba(229,231,235,0.6);">
        © 2026 <b>O'gust Club</b>. Assistant intelligent de découverte de restaurants explicable. <br>
        Auteur : <b>Rabiatou Ouedraogo</b> | Formation : Intelligence Artificielle & Machine Learning - Sira Labs / Developers Institute
    </div>
""", unsafe_allow_html=True)

